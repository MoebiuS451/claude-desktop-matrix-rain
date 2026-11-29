import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { RAIN_SCENE, RAIN_SCENE_LIGHT } from './scene'

// Phosphor-green terminal: dark theme only.
const { theme, problems } = makeColors({
  label: 'Digital rain',
  only: 'dark',
  roles: { accent: '#3dff8f', danger: '#ff5f5f', success: '#a6e22e', warning: '#e6c34a', pro: '#5ec8ff' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#040a06',
        'surface-1': '#07110a',
        'surface-2': '#0a170e',
        'surface-3': '#0d1c12',
        'text-primary': '#d2f7da',
        'text-secondary': '#9ddcab',
        'text-muted': '#76b986',
      },
    },
  },
})

const BASE: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'matrix-rain', glass: { blur: 6, tint: '#020805', opacity: 0.7 } },
}

const LOOK: ThemeSetArgs = {
  ...BASE,
  style: {
    Text: { fontFamily: ['mono'] },
    UserMessage: { backgroundColor: '#0b1f12', borderColor: '#1f6b38', borderWidth: 1, radius: 4, padding: 12 },
    AssistantMessage: { backgroundColor: '#050d08', radius: 4, padding: 12 },
    ToolUse: { color: '#9ddcab', backgroundColor: '#07110a', radius: 4, paddingX: 8 },
  },
}

// Light "Ink" theme: navy ink on off-white paper. The rain writes in ink (navy
// head, teal trail that dries into the paper); a cold cache turns it violet. The
// surfaces are paper-tinted and the text is navy.
const INK = makeColors({
  label: 'Ink',
  only: 'light',
  roles: { accent: '#1b797e', danger: '#b3362c', success: '#2f7d4f', warning: '#946112', pro: '#5a4fa0' },
  light: {
    git: {
      added: '#24603b',
      removed: '#a12e27',
      modified: '#6e510e',
      merged: '#463b88',
      closed: '#8c2c26',
      conflicting: '#7f430b',
      draft: '#4f5a68',
    },
    gray: {
      anchors: {
        'surface-0': '#ece6d9',
        'surface-1': '#f3efe6',
        'surface-2': '#f9f6ef',
        'surface-3': '#f9f6ef',
        'text-primary': '#13233a',
        'text-secondary': '#33465f',
        'text-muted': '#54647a',
      },
    },
  },
})

const BASE_LIGHT: ThemeSetArgs = {
  colors: INK.theme,
  backdrop: { scene: 'matrix-rain', glass: { blur: 4, tint: '#f3efe6', opacity: 0.55 } },
}

const LOOK_LIGHT: ThemeSetArgs = {
  ...BASE_LIGHT,
  style: {
    Heading: { fontFamily: ['serif'], fontWeight: 'semibold', color: '#13233a' },
    UserMessage: { backgroundColor: '#e3edee', borderColor: '#9cc4c5', borderWidth: 1, radius: 6, padding: 12 },
    AssistantMessage: { backgroundColor: '#f9f6ef', radius: 6, padding: 12 },
    ToolUse: { color: '#33465f', backgroundColor: '#f1ece1', radius: 6, paddingX: 8 },
  },
}

// 5 pt is the shader's minimum (the colw bound in rain-shader.ts).
const DENSITY: Record<string, number> = { 'very-dense': 5, dense: 7, normal: 9, wide: 13 }
const SPEED: Record<string, number> = { slow: 0.7, normal: 1, fast: 1.4 }
const TRAIL: Record<string, number> = { short: 0.6, normal: 1, long: 1.6 }
const GLOW: Record<string, number> = { none: 0, soft: 0.6, normal: 1, strong: 1.6 }

// The thread's relaunch threshold (roll-thread doctrine), not the whole window:
// Opus ~250K, Sonnet ~200K, Haiku 70%; any other model 75% of the window.
function relaunchAt(model: string, window: number): number {
  const m = model.toLowerCase()
  const at = m.includes('opus') ? 250_000 : m.includes('sonnet') ? 200_000 : m.includes('haiku') ? window * 0.7 : window * 0.75
  return Math.max(Math.min(at, window), 1)
}

export const register: Register = (on, options) => {
  const pickNum = (table: Record<string, number>, key: unknown, fallback: number) =>
    typeof key === 'string' ? (table[key] ?? fallback) : fallback

  const gaugeOn = options.gauge !== false
  const light = options.theme === 'light'
  const look = light ? LOOK_LIGHT : LOOK
  const base = light ? BASE_LIGHT : BASE
  const colorProblems = light ? INK.problems : problems

  const colw = pickNum(DENSITY, options.density, 5)

  const tuning = {
    colw,
    speed: pickNum(SPEED, options.speed, 1),
    trail: pickNum(TRAIL, options.trail, 1),
    glow: pickNum(GLOW, options.glow, 1),
    react: options.pointer === false ? 0 : 1,
    gauge: gaugeOn ? 1 : 0,
  }

  // Fill against the relaunch threshold: 0 to 1, then 1 to 1.2 past it.
  // No figure before the first reply or right after a compaction: 0.
  let fill = 0

  const measure = async (
    model: () => Promise<string>,
    ctx: { tokens?: number; window: number },
  ): Promise<boolean> => {
    const next = ctx.tokens === undefined ? 0 : Math.min(ctx.tokens / relaunchAt(await model(), ctx.window), 1.2)
    const moved = Math.abs(next - fill) > 0.004
    fill = next
    return moved
  }

  // Cold cache: no main-thread request for the cache's lifetime (1 h in the
  // sessions observed). The rain then turns cyan. The last request's time is
  // kept per session in `$.store`, so a thread reopened after a long pause shows
  // cold at once.
  const CACHE_TTL = 3_600_000
  const KEEP = 3 * 86_400_000
  let lastAt: number | undefined
  let cold = 0
  // True when the cache state changed (the drawing must be redone).
  const flip = (next: number): boolean => {
    const moved = next !== cold
    cold = next
    return moved
  }

  on('turn.step', async function* ($, e, next) {
    if (e.agentId === undefined) {
      lastAt = await $.clock.now()
      if (flip(0)) {
        $.ui.invalidate('ui.render')
      }
      try {
        await $.store.set(`last:${await $.session.id()}`, lastAt)
      } catch (error) {
        $.ui.log(String(error), { to: 'debug' })
      }
    }
    return yield* next(e)
  })

  // A resumed or forked thread: the app says how long since its last reply,
  // even when it ran before the mod was installed.
  on('classic.SessionStart', async ($, e, next) => {
    const r = await next(e)
    try {
      if ((e.source === 'resume' || e.source === 'fork') && typeof e.seconds_since_last_response === 'number') {
        const now = await $.clock.now()
        lastAt = now - e.seconds_since_last_response * 1000
        if (flip(now - lastAt > CACHE_TTL ? 1 : 0)) {
          $.ui.invalidate('ui.render')
        }
      }
    } catch (error) {
      $.ui.log(String(error), { to: 'debug' })
    }
    return r
  }).catch(($, e, next) => next(e))

  if (gaugeOn) {
    on('session.measure', async ($, e, next) => {
      if (e.changed.includes('context') && (await measure(() => $.session.model(), e.context))) {
        $.ui.invalidate('ui.render')
      }
      return next(e)
    })
  }

  on('session.start', async ($, e, next) => {
    if (gaugeOn) {
      try {
        await measure(() => $.session.model(), (await $.session.usage()).context)
      } catch (error) {
        $.ui.log(String(error))
      }
    }

    try {
      const now = await $.clock.now()
      const stored = await $.store.get(`last:${await $.session.id()}`)
      if (lastAt === undefined && typeof stored === 'number') {
        lastAt = stored
      }
      // A thread the mod never saw a request in (older than the mod, or last used
      // with another version) and that the app did not announce as resumed: its
      // transcript's last write is its last activity. Only the file's time is read.
      if (lastAt === undefined) {
        try {
          const { transcriptPath } = await $.session.info()
          if (typeof transcriptPath === 'string' && transcriptPath !== '') {
            lastAt = (await $.fs.stat(transcriptPath)).mtimeMs
          }
        } catch (error) {
          $.ui.log(String(error), { to: 'debug' })
        }
      }
      // Housekeeping: forget sessions with no request for three days.
      for (const key of await $.store.keys()) {
        const at = key.startsWith('last:') ? await $.store.get(key) : undefined
        if (typeof at === 'number' && now - at > KEEP) {
          await $.store.delete(key)
        }
      }
      const check = async () => {
        if (lastAt !== undefined) {
          if (flip((await $.clock.now()) - lastAt > CACHE_TTL ? 1 : 0)) {
            $.ui.invalidate('ui.render')
          }
        }
      }
      await check()
      $.clock.every(30_000, () => void check())
    } catch (error) {
      $.ui.log(String(error))
    }

    const unpainted = colorProblems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }

    let set
    try {
      set = await $.theme.set(look)
    } catch (error) {
      // A build without `style`, or a refused value: theme without message restyling.
      $.ui.log(String(error))
      set = await $.theme.set(base)
    }

    if (!set.isDrawn) {
      $.ui.status(set.reason)
    }

    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }

    const { Shader, Svg } = $.ui.resolve(e)

    // The shader plays on desktop; the Svg takes over on mobile, with reduced
    // motion, or when the shader is refused.
    return (
      <Shader module="./rain-shader.ts" values={{ ...tuning, fill, state: cold + (light ? 2 : 0) }}>
        {light ? (
          <Svg source={RAIN_SCENE_LIGHT} alt="Columns of blue-ink glyphs that write themselves, then fade" isInteractive />
        ) : (
          <Svg source={RAIN_SCENE} alt="Columns of green glyphs that light up and fade out" isInteractive />
        )}
      </Shader>
    )
  })
}
