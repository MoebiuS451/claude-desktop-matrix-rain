import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { RAIN_BODY, RAIN_STYLE_AUTO, RAIN_STYLE_DARK, RAIN_STYLE_LIGHT, rainScene } from './scene'

// Two looks, one per mode of the app. Dark: phosphor green on black, set in mono.
// Light "Ink": navy ink on off-white paper, headings in serif. With `mode` on auto
// (the default) the mod follows the app's mode; dark or light forces one.
type Hex = `#${string}`
type Mode = 'auto' | 'dark' | 'light'

const DARK = {
  roles: { accent: '#3dff8f', danger: '#ff5f5f', success: '#a6e22e', warning: '#e6c34a', pro: '#5ec8ff' },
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
}
const DARK_GLASS: Hex = '#020805'
const DARK_USER = { bg: '#0b1f12' as Hex, border: '#1f6b38' as Hex }
const DARK_ASSISTANT: Hex = '#050d08'
const DARK_TOOL = { color: '#9ddcab' as Hex, bg: '#07110a' as Hex }

// The rain writes in ink (navy head, teal trail that dries into the paper); a cold
// cache turns it violet. In light mode surface-2 and surface-3 must match.
const LIGHT = {
  roles: { accent: '#1b797e', danger: '#b3362c', success: '#2f7d4f', warning: '#946112', pro: '#5a4fa0' },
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
}
const LIGHT_GLASS: Hex = '#f3efe6'
const LIGHT_USER = { bg: '#e3edee' as Hex, border: '#9cc4c5' as Hex }
const LIGHT_ASSISTANT: Hex = '#f9f6ef'
const LIGHT_TOOL = { color: '#33465f' as Hex, bg: '#f1ece1' as Hex }

// Glass opacity over the rain, [dark, light]; auto takes their mean (one untinted glass).
const VEIL: Record<string, [number, number]> = {
  transparent: [0.4, 0.3],
  clear: [0.55, 0.42],
  normal: [0.7, 0.55],
  frosted: [0.82, 0.72],
}

function themeOf(mode: Mode, veil: [number, number]): { base: ThemeSetArgs; look: ThemeSetArgs; problems: string[] } {
  if (mode === 'auto') {
    const { theme, problems } = makeColors({ label: 'Matrix Rain · Digital rain / Ink', dark: DARK, light: LIGHT })
    // Message colors that differ by mode, added after makeColors (it does not take them)
    const t = theme as unknown as { inputs: { light?: Record<string, string>; dark?: Record<string, string> } }
    const colors = {
      ...theme,
      inputs: {
        ...t.inputs,
        light: { ...t.inputs.light, 'bg-user-message': LIGHT_USER.bg, 'bg-assistant-message': LIGHT_ASSISTANT },
        dark: { ...t.inputs.dark, 'bg-user-message': DARK_USER.bg, 'bg-assistant-message': DARK_ASSISTANT },
      },
    } as unknown as ThemeSetArgs['colors']
    // The glass follows the app's mode untinted (a tint is one raw color)
    const base: ThemeSetArgs = {
      colors,
      backdrop: { scene: 'matrix-rain', glass: { blur: 5, opacity: (veil[0] + veil[1]) / 2 } },
    }
    const look: ThemeSetArgs = {
      ...base,
      // One style for both modes: the mono text of the dark look, no raw colors
      style: {
        Text: { fontFamily: ['mono'] },
        UserMessage: { backgroundColor: 'bg-user-message', radius: 5, padding: 12 },
        AssistantMessage: { backgroundColor: 'bg-assistant-message', radius: 5, padding: 12 },
        ToolUse: { color: 'text-secondary', backgroundColor: 'surface-1', radius: 5, paddingX: 8 },
      },
    }
    return { base, look, problems }
  }
  if (mode === 'dark') {
    const { theme, problems } = makeColors({ label: 'Matrix Rain · Digital rain', only: 'dark', dark: DARK })
    const base: ThemeSetArgs = {
      colors: theme,
      overrideColorScheme: 'dark',
      backdrop: { scene: 'matrix-rain', glass: { blur: 6, tint: DARK_GLASS, opacity: veil[0] } },
    }
    const look: ThemeSetArgs = {
      ...base,
      style: {
        Text: { fontFamily: ['mono'] },
        UserMessage: { backgroundColor: DARK_USER.bg, borderColor: DARK_USER.border, borderWidth: 1, radius: 4, padding: 12 },
        AssistantMessage: { backgroundColor: DARK_ASSISTANT, radius: 4, padding: 12 },
        ToolUse: { color: DARK_TOOL.color, backgroundColor: DARK_TOOL.bg, radius: 4, paddingX: 8 },
      },
    }
    return { base, look, problems }
  }
  const { theme, problems } = makeColors({ label: 'Matrix Rain · Ink', only: 'light', light: LIGHT })
  const base: ThemeSetArgs = {
    colors: theme,
    overrideColorScheme: 'light',
    backdrop: { scene: 'matrix-rain', glass: { blur: 4, tint: LIGHT_GLASS, opacity: veil[1] } },
  }
  const look: ThemeSetArgs = {
    ...base,
    style: {
      Heading: { fontFamily: ['serif'], fontWeight: 'semibold', color: '#13233a' },
      UserMessage: { backgroundColor: LIGHT_USER.bg, borderColor: LIGHT_USER.border, borderWidth: 1, radius: 6, padding: 12 },
      AssistantMessage: { backgroundColor: LIGHT_ASSISTANT, radius: 6, padding: 12 },
      ToolUse: { color: LIGHT_TOOL.color, backgroundColor: LIGHT_TOOL.bg, radius: 6, paddingX: 8 },
    },
  }
  return { base, look, problems }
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

  // The settings, overridden by /matrix-rain (kept in the store across sessions):
  // a mod loaded for a session has no settings page, and the command lets anyone
  // try every look without reinstalling.
  const CHOICES: Record<string, readonly string[]> = {
    mode: ['auto', 'dark', 'light'],
    density: Object.keys(DENSITY),
    speed: Object.keys(SPEED),
    trail: Object.keys(TRAIL),
    glow: Object.keys(GLOW),
    veil: Object.keys(VEIL),
    pointer: ['on', 'off'],
    gauge: ['on', 'off'],
  }
  let tune: Record<string, string> = {}
  // Preview only, never stored: force the cold cache, or a context fill (0 to 1.2)
  let coldForce: number | undefined
  let fillForce: number | undefined
  const opt = (k: string): unknown => tune[k] ?? options[k]
  const isOn = (k: string) => opt(k) !== false && opt(k) !== 'off'

  // The mode: the command's, else the dialog's `mode`; a `theme` saved before 0.7
  // (dark or light) still forces its mode while `mode` stays on auto.
  const modeOf = (): Mode => {
    const m = opt('mode')
    if (m === 'dark' || m === 'light') {
      return m
    }
    if (tune.mode === undefined && (options.theme === 'dark' || options.theme === 'light')) {
      return options.theme
    }
    return 'auto'
  }

  let mode: Mode = 'auto'
  let gaugeOn = true
  let problems: string[] = []
  let base: ThemeSetArgs = {}
  let look: ThemeSetArgs = {}
  let scene = rainScene(RAIN_STYLE_AUTO, RAIN_BODY)
  let tuning = { colw: 5, speed: 1, trail: 1, glow: 1, react: 1, gauge: 1 }
  const rebuild = () => {
    mode = modeOf()
    const veilKey = opt('veil')
    const t = themeOf(mode, (typeof veilKey === 'string' && VEIL[veilKey]) || (VEIL.normal as [number, number]))
    base = t.base
    look = t.look
    problems = t.problems
    gaugeOn = isOn('gauge')
    scene = rainScene(mode === 'dark' ? RAIN_STYLE_DARK : mode === 'light' ? RAIN_STYLE_LIGHT : RAIN_STYLE_AUTO, RAIN_BODY)
    tuning = {
      colw: pickNum(DENSITY, opt('density'), 5),
      speed: pickNum(SPEED, opt('speed'), 1),
      trail: pickNum(TRAIL, opt('trail'), 1),
      glow: pickNum(GLOW, opt('glow'), 1),
      react: isOn('pointer') ? 1 : 0,
      gauge: gaugeOn ? 1 : 0,
    }
  }
  rebuild()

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

  on('session.measure', async ($, e, next) => {
    if (gaugeOn && e.changed.includes('context') && (await measure(() => $.session.model(), e.context))) {
      $.ui.invalidate('ui.render')
    }
    return next(e)
  })

  on('session.start', async ($, e, next) => {
    try {
      const saved = await $.store.get('tune')
      if (saved && typeof saved === 'object') {
        tune = saved as Record<string, string>
        rebuild()
      }
      await $.command.register({
        name: 'matrix-rain',
        description: 'Change the rain now: /matrix-rain <setting> <value>, /matrix-rain reset, /matrix-rain with nothing lists them.',
      })
    } catch (error) {
      $.ui.log(String(error))
    }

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

    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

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

  // /matrix-rain: lists the settings, sets one (kept), resets them; `cold` and
  // `fill` preview the cold cache and the context gauge (this session only).
  on('command.run', { command: 'matrix-rain' }, async ($, e) => {
    const [key = '', value = ''] = e.args.trim().toLowerCase().split(/\s+/)
    const shown = (k: string) => {
      const v = k === 'mode' ? modeOf() : opt(k)
      return v === true ? 'on' : v === false ? 'off' : String(v ?? '(default)')
    }
    const show = () =>
      Object.entries(CHOICES)
        .map(([k, vs]) => `${k}: ${shown(k)}  [${vs.join(', ')}]`)
        .concat([
          `cold: ${coldForce === undefined ? 'auto' : coldForce ? 'on' : 'off'}  [auto, on, off]`,
          `fill: ${fillForce ?? 'auto'}  [auto, 0 to 1.2; 1 = the relaunch threshold]`,
        ])
        .join('\n')
    let text: string
    if (key === '') {
      text = `Matrix Rain settings (/matrix-rain <setting> <value>, /matrix-rain reset):\n${show()}`
    } else if (key === 'reset') {
      tune = {}
      coldForce = undefined
      fillForce = undefined
      text = 'Back to the plugin settings.'
    } else if (key === 'cold') {
      coldForce = value === 'on' ? 1 : value === 'off' ? 0 : undefined
      text = `Cold cache: ${value === 'on' || value === 'off' ? value : 'auto'}.`
    } else if (key === 'fill') {
      const n = Number(value)
      fillForce = value === 'auto' || value === '' || !Number.isFinite(n) ? undefined : Math.min(Math.max(n, 0), 1.2)
      text = fillForce === undefined ? 'Context gauge: live.' : `Context gauge at ${Math.round(fillForce * 100)}% of the relaunch threshold.`
    } else if (CHOICES[key]?.includes(value)) {
      tune = { ...tune, [key]: value }
      text = `${key}: ${value}.`
    } else {
      return {
        text: `Unknown: ${key} ${value}. ${key in CHOICES ? `Values: ${CHOICES[key]?.join(', ')}.` : `Settings: ${Object.keys(CHOICES).join(', ')}, cold, fill, reset.`}`,
      }
    }
    rebuild()
    try {
      await $.store.set('tune', tune)
      await $.theme.set(look)
    } catch (error) {
      $.ui.log(String(error))
    }
    $.ui.invalidate('ui.render')
    return { text }
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }

    const { Shader, Svg } = $.ui.resolve(e)
    // `state`: +1 cold cache, +2 light forced, +4 dark forced. On auto the shader
    // reads the mode off the still picture's left edge (its ground follows the app).
    const state = (coldForce ?? cold) + (mode === 'light' ? 2 : 0) + (mode === 'dark' ? 4 : 0)

    // The shader plays on desktop; the Svg shows alone with reduced motion, or
    // when the shader is refused.
    return (
      <Shader module="./rain-shader.ts" values={{ ...tuning, fill: fillForce ?? fill, state }}>
        <Svg source={scene} alt="Columns of glyphs that light up as they fall, then fade" isInteractive />
      </Shader>
    )
  })
}
