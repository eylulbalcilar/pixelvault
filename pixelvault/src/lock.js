import { $ } from './items.js'
let ctx,
  master,
  noise,
  enabled = false,
  last = 0
function hit(freq, end, length, volume, delay = 0, kind = 'sine') {
  const start = ctx.currentTime + delay,
    amp = ctx.createGain(),
    filter = ctx.createBiquadFilter()
  const source =
    kind === 'noise' ? ctx.createBufferSource() : ctx.createOscillator()
  if (kind === 'noise') {
    source.buffer = noise
    filter.type = 'bandpass'
    filter.Q.value = 1.6
  } else source.type = kind
  const f = kind === 'noise' ? filter.frequency : source.frequency
  f.setValueAtTime(freq, start)
  f.exponentialRampToValueAtTime(end, start + length)
  amp.gain.setValueAtTime(0.0001, start)
  amp.gain.exponentialRampToValueAtTime(volume, start + 0.003)
  amp.gain.exponentialRampToValueAtTime(0.0001, start + length)
  source.connect(kind === 'noise' ? filter : amp)
  if (kind === 'noise') filter.connect(amp)
  amp.connect(master)
  source.start(start)
  source.stop(start + length)
}
function tick() {
  hit(3700, 1800, 0.049, 0.22, 0, 'noise')
  hit(893, 710, 0.046, 0.045)
}
function bolt(d) {
  hit(1250, 280, 0.22, 0.46, d, 'noise')
  hit(196, 74, 0.16, 0.29, d + 0.068)
  hit(3970, 2100, 0.11, 0.5, d + 0.07, 'noise')
  for (const f of [484, 772, 1255]) hit(f, f * 0.98, 0.29, 0.047, d + 0.072)
}
$('#sound').onclick = async () => {
  if (!ctx) {
    ctx = new AudioContext()
    master = ctx.createGain()
    master.connect(ctx.destination)
    noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
    const a = noise.getChannelData(0)
    for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1
  }
  await ctx.resume()
  enabled = !enabled
  master.gain.setTargetAtTime(enabled ? 0.65 : 0, ctx.currentTime, 0.008)
  $('#sound').classList.toggle('on', enabled)
  $('#sound').setAttribute('aria-pressed', enabled)
  $('#sound span').textContent = enabled ? 'Sound on' : 'Sound off'
  $('#sound').ariaLabel = enabled ? 'Mute vault sounds' : 'Enable vault sounds'
  if (enabled) tick()
}
export function lockSound(p) {
  const prev = last
  last = p
  if (!enabled || prev === p) return
  const cross = (v) => prev < v && p >= v
  if (p < 0.34 && Math.floor(p * 44) !== Math.floor(prev * 44)) tick()
  if (cross(0.29)) {
    bolt(0)
    bolt(0.09)
  }
  if (cross(0.41)) {
    hit(90, 31, 1.15, 0.42)
    hit(220, 780, 1.05, 0.24, 0, 'noise')
    hit(132, 48, 0.85, 0.08, 0, 'triangle')
  }
  if (cross(0.61)) {
    bolt(0)
    hit(104, 30, 0.95, 0.42, 0.06)
    hit(890, 122, 0.78, 0.28, 0.05, 'noise')
  }
  if (prev > 0.32 && p <= 0.32) bolt(0)
}
