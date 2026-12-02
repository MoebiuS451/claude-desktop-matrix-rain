import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { RAIN_BODY, RAIN_STYLE_AUTO, RAIN_STYLE_DARK, RAIN_STYLE_LIGHT, rainScene } from './scene'

// Three palettes per mode of the app, chosen apart (`night`, `paper`). The rain keeps
// its own colors: green on black in dark mode, navy and teal ink on paper in light.
// With `mode` on auto (the default) the mod follows the app's mode; dark or light
// forces one.
type Hex = `#${string}`
type Mode = 'auto' | 'dark' | 'light'

type Half = {
  label: string
  roles: { accent: Hex; danger: Hex; success: Hex; warning: Hex; pro: Hex }
  git?: Record<string, Hex>
  // surface-0..3, then text primary, secondary, muted
  surfaces: [Hex, Hex, Hex, Hex]
  text: [Hex, Hex, Hex]
  glass: Hex
  user: { bg: Hex; border: Hex }
  assistant: Hex
  tool: { color: Hex; bg: Hex }
}

const NIGHT: Record<string, Half> = {
  // Phosphor (default): green-black surfaces, phosphor text, the rain's own green
  phosphor: {
    label: 'Phosphor',
    roles: { accent: '#3dff8f', danger: '#ff5f5f', success: '#a6e22e', warning: '#e6c34a', pro: '#5ec8ff' },
    surfaces: ['#040a06', '#07110a', '#0a170e', '#0d1c12'],
    text: ['#d2f7da', '#9ddcab', '#76b986'],
    glass: '#020805',
    user: { bg: '#0b1f12', border: '#1f6b38' },
    assistant: '#050d08',
    tool: { color: '#9ddcab', bg: '#07110a' },
  },
  // Operator: neutral graphite and cool white text; the rain is the only green, the
  // accent a quiet mint
  operator: {
    label: 'Operator',
    roles: { accent: '#6ee7a8', danger: '#ff6b6b', success: '#8fd16a', warning: '#e8c35a', pro: '#8fb8ff' },
    surfaces: ['#07090a', '#0c0f11', '#121619', '#181d21'],
    text: ['#e6ebe8', '#a9b2ae', '#87918c'],
    glass: '#07090a',
    user: { bg: '#0f1a14', border: '#2c5a3f' },
    assistant: '#090c0d',
    tool: { color: '#a9b2ae', bg: '#0c0f11' },
  },
  // Amber: a warm monochrome terminal beside the green rain, amber accent
  amber: {
    label: 'Amber',
    roles: { accent: '#ffa94d', danger: '#ff6250', success: '#9fd36a', warning: '#f5d76e', pro: '#c3a6ff' },
    surfaces: ['#0b0805', '#120d08', '#18120b', '#1f170e'],
    text: ['#f5e3c0', '#c9ad80', '#a58d66'],
    glass: '#0b0805',
    user: { bg: '#1d140a', border: '#7a5220' },
    assistant: '#0d0906',
    tool: { color: '#c9ad80', bg: '#120d08' },
  },
}

// In light mode surface-2 and surface-3 must match.
const INK_GIT: Record<string, Hex> = {
  added: '#24603b',
  removed: '#a12e27',
  modified: '#6e510e',
  merged: '#463b88',
  closed: '#8c2c26',
  conflicting: '#7f430b',
  draft: '#4f5a68',
}
const PAPER: Record<string, Half> = {
  // Ink (default): off-white paper, navy text, teal accent, the rain's own inks
  ink: {
    label: 'Ink',
    roles: { accent: '#1b797e', danger: '#b3362c', success: '#2f7d4f', warning: '#946112', pro: '#5a4fa0' },
    git: INK_GIT,
    surfaces: ['#ece6d9', '#f3efe6', '#f9f6ef', '#f9f6ef'],
    text: ['#13233a', '#33465f', '#54647a'],
    glass: '#f3efe6',
    user: { bg: '#e3edee', border: '#9cc4c5' },
    assistant: '#f9f6ef',
    tool: { color: '#33465f', bg: '#f1ece1' },
  },
  // Ledger: pale green ruled paper, green-black text, bottle-green accent
  ledger: {
    label: 'Ledger',
    roles: { accent: '#17694a', danger: '#b3362c', success: '#3f7a1c', warning: '#8a6111', pro: '#5a4fa0' },
    git: INK_GIT,
    surfaces: ['#e4eadf', '#edf1e8', '#f6f8f2', '#f6f8f2'],
    text: ['#14261b', '#34493c', '#52665a'],
    glass: '#edf1e8',
    user: { bg: '#dbe8dc', border: '#8fb59a' },
    assistant: '#f6f8f2',
    tool: { color: '#34493c', bg: '#e9eee3' },
  },
  // Manila: buff folder paper, sepia text, burnt-orange accent
  manila: {
    label: 'Manila',
    roles: { accent: '#9a4a12', danger: '#b0262a', success: '#2f7d4f', warning: '#7f5a0a', pro: '#5a4fa0' },
    git: INK_GIT,
    surfaces: ['#ece0c4', '#f3e9d3', '#f9f3e6', '#f9f3e6'],
    text: ['#2a2014', '#4f412e', '#6a5a44'],
    glass: '#f3e9d3',
    user: { bg: '#ecdcbb', border: '#c49a5e' },
    assistant: '#faf5ea',
    tool: { color: '#4f412e', bg: '#efe4cc' },
  },
}

const half = (h: Half, light: boolean) => ({
  roles: h.roles,
  ...(h.git ? { git: h.git } : {}),
  gray: {
    anchors: {
      'surface-0': h.surfaces[0],
      'surface-1': h.surfaces[1],
      'surface-2': h.surfaces[2],
      'surface-3': light ? h.surfaces[2] : h.surfaces[3],
      'text-primary': h.text[0],
      'text-secondary': h.text[1],
      'text-muted': h.text[2],
    },
  },
})

// Glass opacity over the rain, [dark, light]; auto takes their mean (one untinted glass).
const VEIL: Record<string, [number, number]> = {
  transparent: [0.4, 0.3],
  clear: [0.55, 0.42],
  normal: [0.7, 0.55],
  frosted: [0.82, 0.72],
}

function themeOf(n: Half, l: Half, mode: Mode, veil: [number, number]): { base: ThemeSetArgs; look: ThemeSetArgs; problems: string[] } {
  if (mode === 'auto') {
    const { theme, problems } = makeColors({ label: `Desktop Matrix Rain · ${n.label} / ${l.label}`, dark: half(n, false), light: half(l, true) })
    // Message colors that differ by mode, added after makeColors (it does not take them)
    const t = theme as unknown as { inputs: { light?: Record<string, string>; dark?: Record<string, string> } }
    const colors = {
      ...theme,
      inputs: {
        ...t.inputs,
        light: { ...t.inputs.light, 'bg-user-message': l.user.bg, 'bg-assistant-message': l.assistant },
        dark: { ...t.inputs.dark, 'bg-user-message': n.user.bg, 'bg-assistant-message': n.assistant },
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
    const { theme, problems } = makeColors({ label: `Desktop Matrix Rain · ${n.label}`, only: 'dark', dark: half(n, false) })
    const base: ThemeSetArgs = {
      colors: theme,
      overrideColorScheme: 'dark',
      backdrop: { scene: 'matrix-rain', glass: { blur: 6, tint: n.glass, opacity: veil[0] } },
    }
    const look: ThemeSetArgs = {
      ...base,
      style: {
        Text: { fontFamily: ['mono'] },
        UserMessage: { backgroundColor: n.user.bg, borderColor: n.user.border, borderWidth: 1, radius: 4, padding: 12 },
        AssistantMessage: { backgroundColor: n.assistant, radius: 4, padding: 12 },
        ToolUse: { color: n.tool.color, backgroundColor: n.tool.bg, radius: 4, paddingX: 8 },
      },
    }
    return { base, look, problems }
  }
  const { theme, problems } = makeColors({ label: `Desktop Matrix Rain · ${l.label}`, only: 'light', light: half(l, true) })
  const base: ThemeSetArgs = {
    colors: theme,
    overrideColorScheme: 'light',
    backdrop: { scene: 'matrix-rain', glass: { blur: 4, tint: l.glass, opacity: veil[1] } },
  }
  const look: ThemeSetArgs = {
    ...base,
    style: {
      Heading: { fontFamily: ['serif'], fontWeight: 'semibold', color: l.text[0] },
      UserMessage: { backgroundColor: l.user.bg, borderColor: l.user.border, borderWidth: 1, radius: 6, padding: 12 },
      AssistantMessage: { backgroundColor: l.assistant, radius: 6, padding: 12 },
      ToolUse: { color: l.tool.color, backgroundColor: l.tool.bg, radius: 6, paddingX: 8 },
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

  // The settings, overridden by /desktop-matrix-rain (kept in the store across sessions):
  // a mod loaded for a session has no settings page, and the command lets anyone
  // try every look without reinstalling.
  const CHOICES: Record<string, readonly string[]> = {
    mode: ['auto', 'dark', 'light'],
    night: Object.keys(NIGHT),
    paper: Object.keys(PAPER),
    density: Object.keys(DENSITY),
    speed: Object.keys(SPEED),
    trail: Object.keys(TRAIL),
    glow: Object.keys(GLOW),
    veil: Object.keys(VEIL),
    pointer: ['on', 'off'],
    gauge: ['on', 'off'],
    thinking: ['on', 'off'],
  }
  let tune: Record<string, string> = {}
  // Preview only, never stored: force the cold cache, or a context fill (0 to 1.2)
  let coldForce: number | undefined
  let fillForce: number | undefined
  const opt = (k: string): unknown => tune[k] ?? options[k]
  const isOn = (k: string) => opt(k) !== false && opt(k) !== 'off'

  // The mode: the command's, else the dialog's `mode`
  const modeOf = (): Mode => {
    const m = opt('mode')
    return m === 'dark' || m === 'light' ? m : 'auto'
  }

  let mode: Mode = 'auto'
  let gaugeOn = true
  let problems: string[] = []
  let base: ThemeSetArgs = {}
  let look: ThemeSetArgs = {}
  let scene = rainScene(RAIN_STYLE_AUTO, RAIN_BODY)
  let tuning = { colw: 5, speed: 1, trail: 1, glow: 1 }
  // Fixed switches for `state`: +8 pointer effects, +16 context gauge
  let switches = 24
  const rebuild = () => {
    mode = modeOf()
    const veilKey = opt('veil')
    const nk = opt('night')
    const pk = opt('paper')
    const night = (typeof nk === 'string' && NIGHT[nk]) || (NIGHT.phosphor as Half)
    const paper = (typeof pk === 'string' && PAPER[pk]) || (PAPER.ink as Half)
    const t = themeOf(night, paper, mode, (typeof veilKey === 'string' && VEIL[veilKey]) || (VEIL.normal as [number, number]))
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
    }
    switches = (isOn('pointer') ? 8 : 0) + (gaugeOn ? 16 : 0)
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

  // Claude at work: the phase of the main loop's turn (0 idle, 1 thinking or
  // calling tools, 2 writing text) and a flag raised for 300 ms at each tool call,
  // at most one every 350 ms (no flashing). Only a state is sent; the shader
  // times the glow and the answer's ripple from it.
  let phase = 0
  let knocking = false
  let toolAt = 0
  let phaseForce: number | undefined
  let demo = 0
  const toPhase = (p: number): boolean => {
    const moved = p !== phase
    phase = p
    return moved
  }
  const knockAt = (now: number): boolean => {
    if (now - toolAt < 350) {
      return false
    }
    toolAt = now
    knocking = true
    return true
  }
  const mind = () => (isOn('thinking') || phaseForce !== undefined ? (knocking ? 2 : ([0, 1, 0.55][phaseForce ?? phase] ?? 0)) : 0)

  on('turn.start', async ($, e, next) => {
    if (e.agentId === undefined && isOn('thinking') && toPhase(1)) {
      $.ui.invalidate('ui.render')
    }
    return next(e)
  })
  on('turn.complete', async ($, e, next) => {
    if (e.agentId === undefined && toPhase(0)) {
      $.ui.invalidate('ui.render')
    }
    return next(e)
  })

  on('turn.step', async function* ($, e, next) {
    const main = e.agentId === undefined
    if (main) {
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
    const stream = next(e)
    for (;;) {
      const s = await stream.next()
      if (s.done) {
        return s.value
      }
      if (main && isOn('thinking')) {
        const kind = s.value.kind
        if (kind === 'thinking') {
          if (toPhase(1)) {
            $.ui.invalidate('ui.render')
          }
        } else if (kind === 'text') {
          if (toPhase(2)) {
            $.ui.invalidate('ui.render')
          }
        } else if (kind === 'tool') {
          const knocked = knockAt(await $.clock.now())
          if (toPhase(1) || knocked) {
            $.ui.invalidate('ui.render')
          }
          if (knocked) {
            $.clock.after(300, () => {
              knocking = false
              $.ui.invalidate('ui.render')
            })
          }
        }
      }
      yield s.value
    }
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
        name: 'desktop-matrix-rain',
        description: 'Change the rain now: /desktop-matrix-rain <setting> <value>, /desktop-matrix-rain reset, /desktop-matrix-rain with nothing lists them.',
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

  // /desktop-matrix-rain: lists the settings, sets one (kept), resets them; `cold` and
  // `fill` preview the cold cache and the context gauge (this session only).
  on('command.run', { command: 'desktop-matrix-rain' }, async ($, e) => {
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
          `think: ${phaseForce === undefined ? 'auto' : ['off', 'on', 'writing'][phaseForce]}  [auto, demo, on, tool, answer, off]`,
        ])
        .join('\n')
    let text: string
    if (key === '') {
      text = `Desktop Matrix Rain settings (/desktop-matrix-rain <setting> <value>, /desktop-matrix-rain reset):\n${show()}`
    } else if (key === 'reset') {
      tune = {}
      coldForce = undefined
      fillForce = undefined
      phaseForce = undefined
      demo++
      text = 'Back to the plugin settings.'
    } else if (key === 'cold') {
      coldForce = value === 'on' ? 1 : value === 'off' ? 0 : undefined
      text = `Cold cache: ${value === 'on' || value === 'off' ? value : 'auto'}.`
    } else if (key === 'fill') {
      const n = Number(value)
      fillForce = value === 'auto' || value === '' || !Number.isFinite(n) ? undefined : Math.min(Math.max(n, 0), 1.2)
      text = fillForce === undefined ? 'Context gauge: live.' : `Context gauge at ${Math.round(fillForce * 100)}% of the relaunch threshold.`
    } else if (key === 'think') {
      // Preview of Claude at work, this session only: hold a phase, or one tool call.
      // Only the shader's values change: the theme is not set again (that would
      // restart the scene and empty its buffer).
      if (value === 'demo') {
        // 36 s: thinking from 0 s (the glow rises), tool calls at 6, 10, 10.6 and
        // 16 s, writing from 21 s, the answer at 27 s, live at 36 s. A new demo
        // cancels the last one.
        const run = ++demo
        const at = (sec: number, fn: () => void) =>
          $.clock.after(sec * 1000, () => {
            if (run === demo) {
              fn()
              $.ui.invalidate('ui.render')
            }
          })
        phaseForce = 1
        for (const sec of [6, 10, 10.6, 16]) {
          at(sec, () => {
            toolAt = 0
            knockAt(350)
          })
          at(sec + 0.3, () => (knocking = false))
        }
        at(21, () => (phaseForce = 2))
        at(27, () => (phaseForce = 0))
        at(36, () => (phaseForce = undefined))
      } else if (value === 'tool') {
        phaseForce = 1
        if (knockAt(await $.clock.now())) {
          $.clock.after(300, () => {
            knocking = false
            $.ui.invalidate('ui.render')
          })
        }
      } else {
        demo++
        phaseForce = value === 'on' ? 1 : value === 'answer' || value === 'off' ? 0 : undefined
      }
      text = value === 'demo'
        ? 'Claude at work, 36 s demo: thinking from 0 s, tool calls at 6, 10, 10.6 and 16 s, writing from 21 s, the answer at 27 s, live again at 36 s.'
        : value === 'answer'
          ? 'Claude at work: the answer (after a thinking phase, the ripple leaves the prompt box).'
          : `Claude at work: ${phaseForce === undefined ? 'live' : ['off', 'thinking'][phaseForce]}${value === 'tool' ? ', a tool call' : ''}.`
      $.ui.invalidate('ui.render')
      return { text }
    } else if (CHOICES[key]?.includes(value)) {
      tune = { ...tune, [key]: value }
      text = `${key}: ${value}.`
    } else {
      return {
        text: `Unknown: ${key} ${value}. ${key in CHOICES ? `Values: ${CHOICES[key]?.join(', ')}.` : `Settings: ${Object.keys(CHOICES).join(', ')}, cold, fill, think, reset.`}`,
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
    // `state`: +1 cold cache, +2 light forced, +4 dark forced, +8 pointer, +16 gauge.
    // On auto the shader reads the mode off the still picture's left edge (its
    // ground follows the app).
    const state = (coldForce ?? cold) + (mode === 'light' ? 2 : 0) + (mode === 'dark' ? 4 : 0) + switches

    // The shader plays on desktop; the Svg shows alone with reduced motion, or
    // when the shader is refused.
    return (
      <Shader module="./rain-shader.ts" values={{ ...tuning, fill: fillForce ?? fill, state, mind: mind() }}>
        <Svg source={scene} alt="Columns of glyphs that light up as they fall, then fade" isInteractive />
      </Shader>
    )
  })
}
