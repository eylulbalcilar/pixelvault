import { lockSound } from './lock.js'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { $ } from './items.js'
const { cos, sin, PI } = Math,
  tau = PI * 2,
  V = T.Vector3
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(36, 1, 0.05, 60)
const renderer = new T.WebGLRenderer({
  powerPreference: 'high-performance',
  antialias: true,
})
$('#stage').append(renderer.domElement)
renderer.toneMapping = T.ACESFilmicToneMapping
renderer.toneMappingExposure = 0.78
const composer = new EffectComposer(
  renderer,
  new T.WebGLRenderTarget(1, 1, {
    type: T.HalfFloatType,
    samples: innerWidth < 760 ? 0 : 4,
  }),
)
composer.addPass(new RenderPass(scene, camera))
const bloom = new UnrealBloomPass(new T.Vector2(512, 512), 0.084, 0.28, 1.15)
composer.addPass(bloom)
composer.addPass(new OutputPass())
function mesh(p, g, m, x = 0, y = 0, z = 0) {
  const o = new T.Mesh(g, m)
  p.add(o)
  o.position.set(x, y, z)
  return o
}
function group(p) {
  const g = new T.Group()
  p.add(g)
  return g
}
function basic(c, i = 1) {
  return new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i) })
}
function metal(c, r = 0.22, m = 0.95) {
  return new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m })
}
const studio = new T.Scene()
studio.background = new T.Color(0.012, 0.014, 0.021)
function panel(x, y, z, w, h, color, power) {
  const o = mesh(
    studio,
    new T.PlaneGeometry(w, h),
    basic(color, power),
    x,
    y,
    z,
  )
  o.lookAt(0, 0, 0)
}
panel(0, 6, 2, 13, 3, 0xeef2ff, 7)
panel(-6, 1, 3, 1.2, 10, 0xffffff, 12)
panel(5, 0, 3, 2, 9, 0xc3d1ff, 6)
panel(1, -5, 1, 12, 0.45, 0xffffff, 9)
panel(-3, -2, -5, 4, 8, 0xbaff2d, 5)
panel(3, 3, -4, 4, 7, 0xe4eeff, 12)
panel(0, 1, 6, 6, 0.35, 0xe3eaff, 2)
const pm = new T.PMREMGenerator(renderer)
scene.environment = pm.fromScene(studio, 0.01).texture
pm.dispose()
scene.background = new T.Color('#08090d')
const root = group(scene),
  dial = group(root),
  core = group(root),
  back = group(root)
const alloy = metal('#a2a6b1', 0.19),
  black = metal('#15171b', 0.32, 0.68),
  rubber = metal('#08090d', 0.54, 0.18),
  chrome = metal('#e5e9f4', 0.095),
  gun = metal('#555762', 0.28),
  lime = basic('#aaff17', 1.62),
  ink = basic('#080a0c'),
  white = basic('#ffffff', 1.45)
const glass = new T.MeshPhysicalMaterial({
  color: 0x101215,
  roughness: 0.2,
  metalness: 0.48,
  clearcoat: 1,
  clearcoatRoughness: 0.13,
})
function ring(p, a, b, z, d, m, r = 0.012) {
  r = Math.min(r, d * 0.48, (b - a) * 0.48)
  const points = []
  for (const [x, y, j] of [
    [b - r, d / 2 - r, 0],
    [a + r, d / 2 - r, 1],
    [a + r, -d / 2 + r, 2],
    [b - r, -d / 2 + r, 3],
  ]) {
    for (let k = 0; k <= 5; k++) {
      const f = ((j + k / 5) * PI) / 2
      points.push(new T.Vector2(x + r * cos(f), y + r * sin(f)))
    }
  }
  points.push(points[0])
  const o = mesh(p, new T.LatheGeometry(points, 240), m, 0, 0, z)
  o.rotation.x = PI / 2
  return o
}
function teeth(p, n, r, z, w, h, d, m, bevel = 0, skip = 0) {
  const geo = bevel
    ? new RoundedBoxGeometry(w, h, d, 2, bevel)
    : new T.BoxGeometry(w, h, d)
  const o = new T.InstancedMesh(geo, m, n),
    dummy = new T.Object3D()
  p.add(o)
  let count = 0
  for (let k = 0; k < n; k++) {
    if (skip && k % skip === 0) continue
    const a = (tau * k) / n
    dummy.position.set(-r * sin(a), r * cos(a), z)
    dummy.rotation.z = a
    dummy.updateMatrix()
    o.setMatrixAt(count++, dummy.matrix)
  }
  o.count = count
}
function print(p, r, z, text, size, color) {
  const c = document.createElement('canvas')
  c.width = c.height = 2048
  const ctx = c.getContext('2d')
  ctx.translate(1024, 1024)
  ctx.fillStyle = color
  ctx.font = 'bold ' + size + 'px Arial'
  ctx.textAlign = 'center'
  for (let i = 0; i < text.length; i++) {
    ctx.fillText(text[i], 0, -910)
    ctx.rotate(tau / text.length)
  }
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  const w = (2 * r * 1024) / 910
  mesh(
    p,
    new T.PlaneGeometry(w, w),
    new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
    0,
    0,
    z,
  )
}
ring(back, 1.08, 2.52, -0.54, 0.7, rubber, 0.1)
ring(back, 2.15, 2.4, -0.17, 0.16, gun, 0.04)
ring(back, 2.32, 2.34, -0.08, 0.04, lime)
teeth(back, 96, 2.49, -0.48, 0.14, 0.24, 0.63, black, 0.03)
ring(back, 2.06, 2.21, -0.05, 0.22, chrome, 0.045)
ring(back, 1.95, 2.1, 0, 0.24, black, 0.05)
ring(back, 1.92, 1.973, 0.125, 0.02, lime)
ring(dial, 1.1, 1.9, 0.05, 0.48, gun, 0.05)
teeth(dial, 240, 1.876, 0.125, 0.031, 0.13, 0.31, alloy, 0.007)
ring(dial, 1.68, 1.858, 0.26, 0.12, chrome, 0.032)
ring(dial, 1.33, 1.79, 0.315, 0.12, black, 0.025)
ring(dial, 1.745, 1.751, 0.379, 0.012, chrome)
teeth(dial, 180, 1.69, 0.383, 0.009, 0.054, 0.008, white, 0, 5)
teeth(dial, 36, 1.665, 0.386, 0.018, 0.105, 0.01, lime)
print(
  dial,
  1.457,
  0.38,
  'PIXELVAULT    +    DIGITAL ASSET STORAGE    +    ETHEREUM    +    PIXELVAULT    +    DIGITAL ASSET STORAGE    +    ETHEREUM    +    ',
  53,
  '#eff0ff',
)
ring(dial, 1.34, 1.408, 0.37, 0.09, alloy, 0.015)
ring(dial, 1.25, 1.345, 0.375, 0.08, rubber)
ring(dial, 1.21, 1.29, 0.408, 0.028, lime)
ring(dial, 1.13, 1.218, 0.42, 0.13, chrome, 0.026)
ring(root, 1.03, 1.14, 0.36, 0.19, rubber)
const bolts = []
for (let j = 0; j < 12; j++) {
  const a = (tau * j) / 12,
    g = group(back)
  g.rotation.z = a
  g.position.set(-2.255 * sin(a), 2.255 * cos(a), -0.08)
  ring(g, 0.002, 0.058, 0, 0.025, rubber)
  ring(g, 0.024, 0.048, 0.012, 0.02, chrome)
  const b = group(root)
  bolts.push(b)
  b.rotation.z = a
  mesh(
    b,
    new RoundedBoxGeometry(0.495, 0.52, 0.18, 4, 0.045),
    alloy,
    0,
    1.16,
    0.19,
  )
}
ring(core, 0.001, 1.09, 0.366, 0.21, glass, 0.08)
ring(core, 1, 1.036, 0.462, 0.02, gun)
ring(core, 0.001, 0.993, 0.47, 0.02, ink)
const pixels = []
for (let y = -26; y <= 26; y++)
  for (let x = -26; x <= 26; x++) {
    if (x * x + y * y > 685) continue
    const j = Math.floor((x + 22) / 4),
      k = Math.floor((20 - y) / 4)
    const on =
      [
        '11111111111',
        '11111111111',
        '11001110011',
        '11001110011',
        '11000000011',
        '11100000111',
        '00110001100',
        '00111111100',
        '00001110000',
        '00001110000',
      ][k]?.[j] === '1'
    pixels.push([x, y, on])
  }
const leds = new T.InstancedMesh(
  new T.BoxGeometry(0.032, 0.032, 0.008),
  basic(0xffffff),
  pixels.length,
)
core.add(leds)
pixels.forEach(([x, y, on], i) => {
  leds.setMatrixAt(
    i,
    new T.Matrix4().makeTranslation(x * 0.037, y * 0.037, 0.484),
  )
  leds.setColorAt(
    i,
    on ? new T.Color(0.59, 1.64, 0.001) : new T.Color(0.013, 0.015, 0.017),
  )
})
const glow = new T.PointLight(0xbaff36, 4, 4)
scene.add(glow)
for (let i = 0; i < 19; i++) {
  ring(root, 1.02, 1.24, -1 - i * 0.46, 0.42, black, 0.06)
  ring(root, 1.015, 1.07, -1 - i * 0.46, 0.024, i % 3 ? alloy : lime)
}
for (let j = 0; j < 23; j++) {
  const a = j * 2.4,
    R = 2.7 + j * 0.19
  const path = new T.CatmullRomCurve3(
    Array.from(
      { length: 20 },
      (_, i) =>
        new V(
          R * cos(a + (i * tau) / 20),
          R * sin(a + (i * tau) / 20),
          -3.8 + (j % 5) * 0.42 + sin(i + a),
        ),
    ),
    true,
  )
  mesh(
    root,
    new T.TubeGeometry(path, 140, 0.085 + (j % 4) * 0.035, 16, true),
    j % 9 === 0 ? metal(0x648917, 0.3, 0.5) : j % 3 ? rubber : black,
  )
}
let pointerX = 0,
  pointerY = 0,
  mobile = false,
  paused = matchMedia('(prefers-reduced-motion: reduce)').matches
let previousHeight = innerHeight
function resize() {
  const delta = scrollY - previousHeight * 1.52
  if (delta >= -2) scrollTo(0, innerHeight * 1.52 + delta)
  previousHeight = innerHeight
  const w = innerWidth,
    h = innerHeight
  mobile = w <= h
  camera.aspect = w / h
  camera.updateProjectionMatrix()
  const ratio = Math.min(devicePixelRatio, 2, Math.sqrt(2950000 / (w * h)))
  renderer.setPixelRatio(ratio)
  renderer.setSize(w, h)
  composer.setSize(Math.round(w * ratio), Math.round(h * ratio))
}
resize()
addEventListener('resize', resize)
addEventListener('pointermove', (e) => {
  pointerX = e.clientX / innerWidth - 0.5
  pointerY = e.clientY / innerHeight - 0.5
})
const clamp = (x) => Math.min(1, Math.max(0, x)),
  ease = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x))
let x = 0,
  y = 0,
  t = 0,
  last = 0,
  progress = 0
let scheduled = false
let lost = false
renderer.domElement.addEventListener('webglcontextlost', () => {
  lost = true
  document.body.classList.add('inside', 'static-view')
  $('section').inert = false
  $('section').removeAttribute('style')
  scrollTo(0, 0)
  $('#open').onclick = () => scrollTo(0, 0)
})
function schedule() {
  if (!scheduled) {
    scheduled = true
    requestAnimationFrame(frame)
  }
}
function frame(now) {
  scheduled = false
  if (lost) return
  const dt = Math.min(0.06, (now - last) / 1000)
  last = now
  const pos = scrollY / innerHeight,
    goal = clamp(pos / 1.53)
  progress += (goal - progress) * (paused ? 1 : 1 - Math.exp(-11 * dt))
  const p = progress
  lockSound(p)
  const inside = p > 0.61
  document.body.classList.toggle('inside', inside)
  $('main').inert = p > 0.26
  $('section').inert = !inside
  if (
    pos > 1.54 &&
    p > 0.999 &&
    $('section').style.transform === 'translateY(0px)' &&
    $('section').style.opacity === '1' &&
    $('section').style.clipPath === 'none'
  )
    return
  if (!paused) {
    t += dt
    x += (pointerX - x) * dt * 4
    y += (pointerY - y) * dt * 4
  }
  const center = 1 - ease(p / 0.48),
    unlock = ease((p - 0.18) / 0.24),
    lift = ease((p - 0.36) / 0.27),
    fly = ease((p - 0.58) / 0.42)
  root.position.set(
    (mobile ? 0.42 : Math.min(2.6, 1.3 * camera.aspect)) * center,
    (mobile ? 1.12 : -0.12) * center,
    0,
  )
  root.rotation.set(
    (-0.27 + 0.07 * sin(t * 0.71) + y * 0.28) * center,
    (-0.29 + 0.14 * cos(t * 0.53) - x * 0.38) * center,
    (-0.32 + 0.048 * sin(t * 0.63)) * center,
    'YXZ',
  )
  camera.position.z =
    (mobile ? Math.max(7, 4.35 / camera.aspect) : 6.72) * center +
    4.8 * (1 - center) -
    fly * 14.45 +
    0.13 * sin(t * 0.83) * center
  dial.rotation.z = 0.19 * sin(t * 0.54) + p * 3.1 + unlock * 1.65
  back.rotation.z = -p * 0.68 + 0.04 * t
  core.position.set(0, lift * 3.5, 0.57 * ease((p - 0.29) / 0.11))
  core.rotation.z = -unlock * PI * 0.5
  bolts.forEach((b, j) => {
    const a = (tau * j) / 12
    b.position.set(-sin(a) * unlock * 0.57, cos(a) * unlock * 0.57, 0)
  })
  glow.position.set(
    root.position.x + sin(t) * 2,
    root.position.y + cos(t) * 2,
    1.2,
  )
  const fade = 1 - ease(p / 0.28)
  $('main').style.opacity = fade
  $('#enter').style.pointerEvents = fade < 0.3 ? 'none' : 'auto'
  $('#copy').style.transform = 'translateY(' + -90 * (1 - fade) + 'px)'
  $('footer').style.opacity = 1 - ease((p - 0.78) / 0.19)
  $('footer').style.visibility = p > 0.97 ? 'hidden' : 'visible'
  $('#meter').textContent =
    String(Math.round(p * 100)).padStart(2, '0') + ' / 100'
  $('#bar').style.setProperty('--progress', p * 100 + '%')
  $('#stage').style.opacity = 1 - ease((p - 0.9) / 0.1)
  const gallery = $('section')
  gallery.style.transform =
    'translateY(' + Math.min(0, scrollY - gallery.offsetTop) + 'px)'
  gallery.style.clipPath =
    p < 0.999
      ? 'circle(' +
        (ease((p - 0.61) / 0.08) *
          (0.98 / Math.max(0.05, 14.54 - fly * 14.45)) *
          innerHeight) /
          0.65 +
        'px at 50% 50vh)'
      : 'none'
  gallery.style.opacity = p > 0.61 ? 1 : 0
  if (p < 0.999) composer.render()
  if ((!paused && p < 0.999) || Math.abs(goal - p) > 0.0005) schedule()
}
addEventListener('scroll', schedule, { passive: true })
addEventListener('resize', schedule)
schedule()
function go(top) {
  scrollTo({ top, behavior: paused ? 'instant' : 'smooth' })
}
$('#home').onclick = () => go(0)
$('#enter').onclick =
  $('#open').onclick =
  $('#scroll').onclick =
    () => go(innerHeight * 1.54)
