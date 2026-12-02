// Digital rain on the GPU: a fixed grid, white heads that write as they fall, a
// trail that fades in place, a glow, columns that part under the pointer, and a
// ripple of light on each click. While Claude works, every column glows and
// breathes, more and more the longer the turn runs; each tool call blips the glow;
// the answer sends the click's ripple out from the prompt box. Settings come from
// the mod through `values`.
import {
  abs, buffer, clamp, composer, dot, dt, exp, first, floor, int, length, max, min, mix, mod, picture, pointers,
  scene, shader, sin, size, smoothstep, sqrt, step, table, time, unsigned, values, vec2, vec3, vec4,
} from 'claude-code/shader'
import type { Buffer, int as Int, vec2 as V2 } from 'claude-code/shader'

const v = values({
  colw: [5, 16],    // column width, in points
  speed: [0.4, 2],  // multiplicateur de vitesse de chute
  trail: [0.4, 2],  // trail length multiplier
  glow: [0, 2],     // glow strength
  fill: [0, 1.2],   // fill against the relaunch threshold (1 = threshold)
  // +1 cold cache (cyan rain, violet in light); +2 light forced; +4 dark forced;
  // +8 react to the pointer and clicks; +16 context gauge (the live line at the bottom)
  state: [0, 31],
  // Claude at work: 0 idle, 1 thinking or calling tools, 0.55 writing, 2 for 300 ms
  // at a tool call (the app glides between them)
  mind: [0, 2],
})

// Claude at work, one texel: seconds of work in this turn, seconds since the
// answer, 1 while busy. Busy past 0.3, idle again under 0.2 (the glide from
// writing to idle crosses once).
const work: Buffer = buffer({ size: [1, 1], float: 32, filter: 'nearest' }, () => {
  const st = vec4(work.at(vec2(0, 0)))
  const h = dt > 0 ? min(dt, 0.1) : 0.033
  const busy = st.z > 0.5 ? (v.mind > 0.2 ? 1 : 0) : v.mind > 0.3 ? 1 : 0
  const starting = busy > 0.5 && st.z < 0.5 ? 1 : 0
  const ending = busy < 0.5 && st.z > 0.5 ? 1 : 0
  const since = starting > 0.5 ? 0 : st.x + h * busy
  const ans = ending > 0.5 ? 0 : min(st.y + h, 99)
  return first ? vec4(0, 99, 0, 0) : vec4(since, ans, busy, 0)
})

// Glyph strokes in a 0..1 box (y up): x1, y1, x2, y2
const SEG = table([
  [0.0, 1.0, 1.0, 1.0],
  [0.0, 0.5, 1.0, 0.5],
  [0.0, 0.0, 1.0, 0.0],
  [0.0, 0.5, 0.0, 1.0],
  [0.0, 0.0, 0.0, 0.5],
  [1.0, 0.5, 1.0, 1.0],
  [1.0, 0.0, 1.0, 0.5],
  [0.5, 0.0, 0.5, 1.0],
  [0.0, 0.0, 1.0, 1.0],
  [1.0, 1.0, 0.4, 0.5],
  [0.5, 0.5, 0.1, 0.0],
  [0.5, 1.0, 0.5, 0.7],
])

function hash(n: Int): Int {
  let x = int(n)
  x = int(x ^ (x >>> 16))
  x = int(x * 73244475)
  x = int(x ^ (x >>> 16))
  x = int(x * 73244475)
  x = int(x ^ (x >>> 16))
  return x
}

function rnd(n: Int): number {
  return unsigned(hash(n)) / 4294967296
}

// Distance from a point to a segment, in points
function seg(p: V2, a: V2, b: V2): number {
  const pa = vec2(p - a)
  const ba = vec2(b - a)
  const t = clamp(dot(pa, ba) / max(dot(ba, ba), 0.0001), 0, 1)
  return length(vec2(pa - ba * t))
}

const rain = picture(px => {
  // At most 8 values per shader: cold cache and mode share `state`. On auto the
  // mode is read off the still picture under the shader: its ground, bare along
  // the left edge, turns to paper when the app shows light (scene.ts).
  const coldOn = mod(floor(v.state), 2)
  const lightForced = mod(floor(v.state / 2), 2)
  const darkForced = mod(floor(v.state / 4), 2)
  const react = mod(floor(v.state / 8), 2)
  const gauge = mod(floor(v.state / 16), 2)
  const lightOn = clamp(max(lightForced, step(0.5, scene.sample(vec2(0.002, 0.5)).r)) - darkForced, 0, 1)
  const cw = max(v.colw, 5)
  const ch = cw * 1.18

  // Pointer warp: columns part, a click sends a ripple
  let push = 0
  let wave = 0
  for (const ptr of pointers) {
    const d = vec2(px.point - ptr.at)
    const r2 = dot(d, d)
    const live = (1 - clamp(ptr.gone, 0, 1)) * react
    const f = exp(-r2 / 12100) * live
    push = push + (d.x / (abs(d.x) + 6)) * 34 * f
    if (ptr.down > 0.5 && ptr.age < 1) {
      const ring = (sqrt(r2) - ptr.age * 340) / 9
      wave = wave + exp(-ring * ring) * (1 - ptr.age) * react
    }
  }
  // Claude at work: the intensity rises with the turn's length to a cap at 30 s
  // (half while writing); a tool call blips the glow; the answer is the click's
  // ripple, wider, from the prompt box
  const wk = vec4(work.at(vec2(0, 0)))
  const think = clamp(v.mind, 0, 1)
  const knock = clamp(v.mind - 1, 0, 1)
  const effort = think * (0.35 + 0.65 * min(wk.x / 30, 1))
  const breath = 0.85 + 0.15 * sin(time * 2.2)
  const ansAge = wk.y
  if (ansAge < 2.6) {
    const box = composer.z - composer.x > 0.05 ? (composer.x + composer.z) * 0.5 : 0.5
    const da = vec2(px.point - vec2(box * size.x, size.y * 0.1))
    const ring = (length(da) - ansAge * 620) / 16
    wave = wave + exp(-ring * ring) * (1 - ansAge / 2.6) * 1.3
  }
  const qx = px.point.x - push
  const qy = px.point.y

  const col = floor(max(qx, 0) / cw)
  const row = floor(max(size.y - qy, 0) / ch)
  const rows = size.y / ch + 1
  const ci = int(col)

  // Gauge: a live line at the very bottom, where the rain lands. It fills in as
  // the context fills: 15% of its cells when empty, all of them at the threshold.
  // At the relaunch threshold (red) a second, half-dense line appears above it and
  // fills in past the threshold.
  const lineRow = floor(max(size.y - ch * 0.5, 0) / ch)
  const two = v.fill >= 1 ? 1 : 0
  const topRow = lineRow - two
  const upper = row < lineRow ? 1 : 0
  const lowDens = clamp(v.fill, 0, 1)
  const upDens = clamp(0.35 + (v.fill - 1) / 0.2 * 0.65, 0, 1)
  const dens = mix(0.15, 1, upper > 0.5 ? upDens : lowDens)
  const present = rnd(int(ci * 6007 + int(row) * 31 + 17)) < dens ? 1 : 0
  const onLine = gauge * (row >= topRow && row <= lineRow ? 1 : 0)
  const below = gauge * (row > lineRow ? 1 : 0)
  const lineY = size.y - (lineRow + 1) * ch

  // Two streams per column, each with its own speed, pause and trail
  let lit = 0
  let head = 0
  let splash = 0
  for (const salt of [0, 1]) {
    const k = int(ci * 4 + salt * 7919)
    const speed = (7 + 12 * rnd(int(k + 1))) * v.speed
    const loop = rows * (1.3 + 2.2 * rnd(int(k + 2)))
    const trail = (6 + 20 * rnd(int(k + 3))) * v.trail
    const start = rnd(int(k + 4)) * loop
    const h = mod(time * speed + start, loop)
    const a = mod(h - row, loop)
    lit = max(lit, exp(-a / max(trail, 1)))
    head = max(head, a < 1 ? 1 : 0)
    // A flash when the head reaches the line, fading over ~2 rows of time
    splash = max(splash, exp(-mod(h - topRow, loop) / 2.5))
  }

  // The cell's glyph; one cell in ten changes now and then, all of them on the line
  const cell = int(ci * 7919 + int(row) * 2903)
  const mutates = max(rnd(int(cell + 11)) < 0.1 ? 1 : 0, onLine)
  const tick = floor(time * (0.4 + rnd(int(cell + 12)))) * mutates
  const g = hash(int(cell + int(tick) * 104729))

  let lx = qx - col * cw
  const ly = qy - (size.y - (row + 1) * ch)
  if ((g & 65536) !== 0) {
    lx = cw - lx
  }
  const p = vec2(lx, ly)

  // The glyph's box in the cell
  const gx = cw * 0.19
  const gw = cw * 0.62
  const gy = ch * 0.13
  const gh = ch * 0.74

  let d = 99
  for (const n of [0, 1, 2, 3]) {
    const pick = mod(unsigned((g >>> int(n * 4)) & 15), 12)
    const s = SEG.at(pick)
    const a = vec2(gx + s.x * gw, gy + s.y * gh)
    const b = vec2(gx + s.z * gw, gy + s.w * gh)
    const use = n < 3 || (g & 131072) !== 0 ? 1 : 0
    d = min(d, use > 0.5 ? seg(p, a, b) : 99)
  }

  const stroke = cw * 0.055
  const ink = smoothstep(stroke + 0.6, stroke, d)
  // Claude at work lights every glyph a little (amb), widens the glow (hal) and
  // brightens the trails (lift); the gauge line keeps its own glow
  const amb = 0.13 * effort * breath + knock * 0.22
  const hal = 1 + 1.6 * effort * breath + knock * 1.5
  const lift = 1 + 0.6 * effort
  const halo0 = exp(-d * 6 / cw) * v.glow
  const halo = halo0 * hal
  const bright = min(lit * lift + wave * 0.9, 1.6)

  const green = vec3(0.1, 1.0, 0.36)
  const white = vec3(0.86, 1.0, 0.9)
  // Pluie verte cache chaud, cyan cache froid ; la ligne de jauge garde ses couleurs.
  const cyan = vec3(0.1, 0.85, 1.0)
  const rainHue = vec3(mix(green, cyan, coldOn))
  const tint = vec3(mix(rainHue, white, head))

  const bg = vec3(0.004, 0.016, 0.008)
  const glyph = vec3(tint * (ink + halo * (0.35 + head * 0.5)) * bright + tint * (ink + halo * 0.3) * amb)

  // Line: green under 60% of the threshold, amber up to it, red past it, with a
  // slow pulse (~4 s) once past. Each fall ends on it with a flash; a soft glow
  // spills below the line.
  const fl = v.fill
  const amber = vec3(1.0, 0.86, 0.22)
  const red = vec3(1.0, 0.26, 0.2)
  const gaugeTint = vec3(mix(vec3(mix(green, amber, smoothstep(0.55, 0.65, fl))), red, smoothstep(0.95, 1.0, fl)))
  const pulse = fl >= 1 ? 0.85 + 0.15 * sin(time * 1.6) : 1
  // The end-of-fall flash only touches the top line
  const hit = splash * (row === topRow ? 1 : 0)
  const lineTint = vec3(mix(gaugeTint, white, hit * 0.5))
  const lineBright = (0.35 * present + hit * 1.1) * pulse
  const lineGlyph = vec3(lineTint * (ink + halo0 * (0.4 + hit * 0.8)) * lineBright)
  const floorGlow = below * exp(-max(lineY - qy, 0) / (ch * 1.5)) * 0.08 * pulse

  const dark = vec3(bg + vec3(mix(glyph, lineGlyph, onLine)) * (1 - below) + gaugeTint * floorGlow)

  // Light "Ink" theme: the head is a drop of navy ink that writes its cell, the
  // trail dries to teal and sinks into the paper. Cold cache: violet ink. The glow
  // becomes a slight ink bleed. Same geometry as the dark theme.
  const paper = vec3(0.945, 0.925, 0.882)
  const navy = vec3(0.059, 0.165, 0.267)
  const teal = vec3(0.106, 0.475, 0.494)
  const violet = vec3(0.353, 0.31, 0.627)
  const inkHue = vec3(mix(teal, violet, coldOn))
  const inkTint = vec3(mix(inkHue, navy, head))
  const rainA = clamp((ink + halo * (0.2 + head * 0.3)) * bright + (ink + halo * 0.2) * amb, 0, 1) * 0.78
  const lGreen = vec3(0.184, 0.49, 0.31)
  const lAmber = vec3(0.659, 0.435, 0.078)
  const lRed = vec3(0.702, 0.212, 0.173)
  const lGauge = vec3(mix(vec3(mix(lGreen, lAmber, smoothstep(0.55, 0.65, fl))), lRed, smoothstep(0.95, 1.0, fl)))
  const lLine = vec3(mix(lGauge, navy, hit * 0.5))
  const lineA = clamp((ink + halo0 * (0.25 + hit * 0.5)) * lineBright, 0, 1) * 0.85
  const lTint = vec3(mix(inkTint, lLine, onLine))
  const lA = mix(rainA, lineA, onLine) * (1 - below)
  const lit2 = vec3(mix(paper, lTint, lA))
  const clear = vec3(mix(lit2, lGauge, floorGlow * 1.5))

  return vec4(mix(dark, clear, lightOn), 1)
})

export default shader({ fps: 30, passes: [work, rain] })
