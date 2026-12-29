import {
  Mesh,
  MeshBasicMaterial,
  OrthographicCamera,
  WebGLRenderer,
} from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

// The supplied edit uses a 400 ms beat, with a break before the drop.
function pose(time: number) {
  const beat = (time - 1.67) / 0.4
  if (beat < 0 || (beat >= 64 && beat < 72) || beat >= 144)
    return { turns: 0, morph: 0, lift: 0 }
  const phrase = beat % 8
  const build = beat >= 48 && beat < 64
  const drop = beat >= 80
  const active = build || drop || phrase < 4
  const turns = build
    ? (beat - 48) * (1 + (beat - 48) / 16)
    : active
    ? phrase * (drop ? 1.5 : 1)
    : 0
  const pulse = Math.sin(Math.PI * (beat % 1)) ** 2
  return { turns, morph: active ? 1 : 0, lift: pulse * (drop ? 0.065 : 0.025) }
}

export async function mountCat(
  canvas: HTMLCanvasElement,
  stage: HTMLCanvasElement,
  beat: HTMLAudioElement,
  signal: AbortSignal,
) {
  const response = await fetch('/oiia.glb', { signal })
  const { scene } = await new GLTFLoader().parseAsync(
    await response.arrayBuffer(),
    '',
  )
  const cat = scene.getObjectByProperty('isMesh', true) as Mesh
  const original = cat.material as MeshBasicMaterial
  const material = new MeshBasicMaterial({
    map: original.map,
    side: original.side,
  })
  material.color.multiplyScalar(1.45)
  cat.material = material
  original.dispose()
  const release = () => {
    material.map?.dispose()
    material.dispose()
    cat.geometry.dispose()
  }
  if (signal.aborted) {
    release()
    return
  }
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true })
  renderer.setSize(960, 960, false)
  const camera = new OrthographicCamera(-0.46, 0.46, 0.46, -0.46, 0.01, 10)
  camera.position.set(0, 0.42, 2)
  camera.lookAt(0, 0.22, 0)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const lights = stage.getContext('2d')
  function draw() {
    if (lights) lightShow(lights, reduced.matches ? 0 : beat.currentTime)
    const { turns, morph, lift } = pose(reduced.matches ? 0 : beat.currentTime)
    scene.rotation.y = turns * Math.PI * 2 + 0.38
    scene.position.y = lift
    if (cat.morphTargetInfluences) cat.morphTargetInfluences[0] = morph
    renderer.render(scene, camera)
  }
  function start() {
    renderer.setAnimationLoop(reduced.matches ? null : draw)
    draw()
  }
  reduced.addEventListener('change', start, { signal })
  start()
  return () => {
    renderer.setAnimationLoop(null)
    release()
    renderer.dispose()
  }
}

// Keep the light cues on the same clock as the model, including after a loop.
function lightShow(c: CanvasRenderingContext2D, time: number) {
  const beat = (time - 1.67) / 0.4
  const pulse = (1 + Math.cos(beat * Math.PI * 2)) / 2
  const clamp = (n: number) => Math.min(1, Math.max(0, n))
  const build = clamp((beat - 32) / 32)
  const blackout = clamp((beat - 64) * 2) - clamp((beat - 72) / 8)
  const drop = clamp((beat - 80) * 3) * clamp((144 - beat) / 4)
  c.clearRect(0, 0, 480, 360)
  c.globalCompositeOperation = 'lighter'
  for (const side of [-1, 1]) {
    const color = side < 0 ? '#ff398c' : '#43bcff'
    const sway = Math.sin((beat * Math.PI) / 4)
    const halo = c.createRadialGradient(
      240 + side * 60,
      180,
      0,
      240 + side * 60,
      180,
      190,
    )
    halo.addColorStop(0, color)
    halo.addColorStop(1, color + '00')
    c.globalAlpha =
      (1 - blackout) *
      (0.14 +
        0.045 * pulse +
        0.12 * build * clamp(64 - beat) +
        drop * (0.22 + 0.14 * pulse))
    c.fillStyle = halo
    c.fillRect(0, 0, 480, 360)
    if (!drop) continue
    c.save()
    c.translate(240 + side * 144, -12)
    c.rotate(side * (0.62 + 0.25 * sway))
    const beam = c.createConicGradient(Math.PI / 2 - Math.PI, 0, 0)
    for (const [offset, alpha] of [
      [0, '00'],
      [0.47, '00'],
      [0.49, '99'],
      [0.5, 'ff'],
      [0.51, '99'],
      [0.53, '00'],
      [1, '00'],
    ] as const)
      beam.addColorStop(offset, color + alpha)
    c.fillStyle = beam
    c.globalAlpha = drop * (0.36 + 0.22 * pulse)
    c.fillRect(-130, 0, 260, 600)
    c.restore()
  }
}
