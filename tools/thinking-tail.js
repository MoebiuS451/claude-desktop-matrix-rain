// ---- Claude at work (tools/make-thinking.py) ----
// The turn is simulated here: `mind` as the mod sends it (0 idle, 1 thinking or
// tools, 0.55 writing, 2 for 300 ms at a tool call), glided as the app does, and
// the shader's `work` texel run in JavaScript (seconds of work, since the answer).
const $ = id => document.getElementById(id)
let tt = num('t0', 40), last = performance.now(), cur = [-999, -999], inside = 0, pressAt = -9
const inPanel = e => e.target.closest && e.target.closest('#panel')
addEventListener('pointermove', e => { if (inPanel(e)) { inside = 0; return } cur = [e.clientX, H - e.clientY]; inside = 1 })
addEventListener('pointerdown', e => { if (inPanel(e)) return; cur = [e.clientX, H - e.clientY]; inside = 1; pressAt = tt })
document.documentElement.addEventListener('pointerleave', () => { inside = 0 })
let resizing; addEventListener('resize', () => { clearTimeout(resizing); resizing = setTimeout(() => location.reload(), 400) })

const S = { phase: 0, knockUntil: -1, mind: 0, demo: true, clock: 0, since: 0, ans: 99, busy: false }
const PHASES = ['idle', 'thinking', 'writing']
const tool = () => { S.phase = 1; S.knockUntil = tt + 0.3 }
// 36 s, as /desktop-matrix-rain think demo: thinking from 0 s, tool calls at 6,
// 10, 10.6 and 16 s, writing from 21 s, the answer at 27 s, idle to 36 s
const DEMO = [[0, () => (S.phase = 1)], [6, tool], [10, tool], [10.6, tool], [16, tool], [21, () => (S.phase = 2)], [27, () => (S.phase = 0)]]
function demoStep(dt) {
  const a = S.clock, b = (S.clock + dt) % 36
  for (const [at, fn] of DEMO) if (b >= a ? at > a && at <= b : at > a || at <= b) fn()
  if (a === 0) DEMO[0][1]()
  S.clock = b
}
const setLight = l => { U.state = (l ? 2 : 4); document.body.classList.toggle('light', l) }
$('light').checked = Q.get('mode') === 'light'
setLight($('light').checked)

const loop = (now) => {
  const dt = Math.min((now - last) / 1000, 0.05); last = now
  if (!document.hidden) {
    tt += dt
    if (S.demo) demoStep(dt)
    const target = tt < S.knockUntil ? 2 : [0, 1, 0.55][S.phase]
    S.mind += (target - S.mind) * (1 - Math.exp(-dt / 0.08))
    const m = S.mind
    const busy = S.busy ? m > 0.2 : m > 0.3
    const starting = busy && !S.busy, ending = !busy && S.busy
    S.since = starting ? 0 : S.since + (busy ? dt : 0)
    S.ans = ending ? 0 : Math.min(S.ans + dt, 99)
    S.busy = busy
    U.mind = m; U.since = S.since; U.ansAge = S.ans
    $('st').textContent = `${PHASES[S.phase]}${tt < S.knockUntil ? ' + tool call' : ''} · mind ${m.toFixed(2)} · work ${S.since.toFixed(0)} s`
    const age = tt - pressAt
    step({ time: tt, ptr: [cur[0], cur[1], age, age < 1.5 ? 1 : 0], live: inside })
  }
  requestAnimationFrame(loop)
}
const stopDemo = () => { S.demo = false; $('demo').textContent = 'Demo, 36 s: stopped' }
$('demo').onclick = () => { S.demo = !S.demo; S.clock = 0; $('demo').textContent = S.demo ? 'Demo, 36 s: running' : 'Demo, 36 s: stopped' }
$('bThink').onclick = () => { stopDemo(); S.phase = 1 }
$('bTool').onclick = () => { stopDemo(); tool() }
$('bWrite').onclick = () => { stopDemo(); S.phase = 2 }
$('bAnswer').onclick = () => { stopDemo(); S.phase = 0 }
$('light').onchange = () => setLight($('light').checked)
requestAnimationFrame(loop)
