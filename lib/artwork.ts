export const patterns = {
  horizon: {
    title: 'Vector Horizon',
    hint: 'Move to alter the terrain',
    inspiration: 'Code · procedural terrain',
  },
  signal: {
    title: 'Oscillograph',
    hint: 'Move to bend the waves',
    inspiration: 'Music · phase-shifted waves',
  },
  pixel: {
    title: 'Pixel Drift',
    hint: 'Move to influence the pixels',
    inspiration: 'Games · a drifting pixel field',
  },
}
export type Pattern = keyof typeof patterns
export type Pointer = { x: number; y: number }
export const patternKeys = Object.keys(patterns) as Pattern[]
/** Choose a fresh composition without repeating the last one in this tab. */
export function pickPattern(previous: string | null): Pattern {
  const available = patternKeys.filter((pattern) => pattern !== previous)
  return available[Math.floor(Math.random() * available.length)]
}
/** Frame-rate-independent easing, with no jump when the pointer leaves. */
export function easePointer(
  current: Pointer,
  target: Pointer,
  dt: number,
): Pointer {
  const mix = 1 - Math.exp(-dt / 0.16)
  const ease = (from: number, to: number) =>
    Math.abs(to - from) < 0.001 ? to : from + (to - from) * mix
  return { x: ease(current.x, target.x), y: ease(current.y, target.y) }
}
export function makeSeed() {
  return Math.floor(Math.random() * 2147483647) || 1
}
export function createGeometry(seed: number) {
  const r = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return seed / 4294967296
  }
  return {
    phase: r() * Math.PI * 2,
    freq: 1.5 + r() * 1.8,
    tilt: r() * 0.6 - 0.3,
    stars: Array.from({ length: 65 }, () => [r(), r(), r()]),
    cells: Array.from({ length: 60 }, () => [r(), r(), r()]),
  }
}
export function drawArtwork(
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  mode: Pattern,
  geo: ReturnType<typeof createGeometry>,
  pointer: Pointer,
  time: number,
  theme: 'light' | 'dark',
) {
  const W = 600,
    H = 440
  const dark = theme === 'dark'
  // The artwork is transparent. These are ink colors, not a separate UI theme.
  const C = dark
    ? {
        purple: '#aa94d3',
        pink: '#eca2c8',
        salmon: '#ffd0a3',
        blue: '#8abce0',
        aqua: '#a2dbde',
        grid: '#a69ac7',
        sun: ['#ffd0a5', '#f395aa', '#a875c4'],
        pixels: ['#8276ba', '#b29ad8', '#ee99bd', '#ffc096', '#97d4da'],
      }
    : {
        purple: '#68518e',
        pink: '#a03d6d',
        salmon: '#d56f55',
        blue: '#42799b',
        aqua: '#358b96',
        grid: '#8d7aab',
        sun: ['#eda36c', '#df7b92', '#aa6caa'],
        pixels: ['#69568f', '#9471ad', '#bf5e87', '#d78a61', '#458a99'],
      }
  function clear() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const x = Math.max(1, Math.round(canvas.clientWidth * dpr)),
      y = Math.max(1, Math.round(canvas.clientHeight * dpr))
    if (canvas.width !== x || canvas.height !== y) {
      canvas.width = x
      canvas.height = y
    }
    ctx.setTransform(x / W, 0, 0, y / H, 0, 0)
    ctx.clearRect(0, 0, W, H)
  }
  function strokePath(
    points: number[][],
    color: string | CanvasGradient,
    width: number,
    alpha = 1,
  ) {
    ctx.beginPath()
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.globalAlpha = alpha
    ctx.stroke()
    ctx.globalAlpha = 1
  }
  function grid(step = 30, a = 0.12) {
    ctx.lineWidth = 0.6
    for (let x = 15; x < W; x += step)
      strokePath(
        [
          [x, 0],
          [x, H],
        ],
        C.grid,
        0.7,
        a,
      )
    for (let y = 15; y < H; y += step)
      strokePath(
        [
          [0, y],
          [W, y],
        ],
        C.grid,
        0.7,
        a,
      )
  }
  function sparkle(
    x: number,
    y: number,
    scale: number,
    color: string,
    alpha: number,
  ) {
    ctx.globalAlpha = alpha
    ctx.fillStyle = color
    ctx.fillRect(x, y, scale, scale)
    ctx.globalAlpha = 1
  }
  function horizon() {
    const horizonY = 222,
      shift = pointer.x - 0.5,
      lift = pointer.y - 0.5
    for (const [x, y, z] of geo.stars) {
      if (y < 0.52 && z > 0.37)
        sparkle(
          x * W,
          y * H,
          z > 0.88 ? 2.3 : 1.1,
          z > 0.8 ? C.pink : C.blue,
          0.12 + z * 0.42,
        )
    }
    // Segmented sun, with transparent gaps so it belongs to the page itself.
    const sx = 330 + shift * 24,
      sy = 142 + lift * 11,
      sr = 108
    ctx.save()
    ctx.beginPath()
    ctx.arc(sx, sy, sr, 0, Math.PI * 2)
    ctx.clip()
    const g = ctx.createLinearGradient(0, sy - sr, 0, sy + sr)
    g.addColorStop(0, C.sun[0])
    g.addColorStop(0.54, C.sun[1])
    g.addColorStop(1, C.sun[2])
    ctx.fillStyle = g
    let start = sy - sr
    for (let i = 0; i < 6; i++) {
      const y = sy + sr * 0.02 + i * 16
      ctx.fillRect(sx - sr, start, sr * 2, y - start)
      start = y + 2.5 + i * 1.7
    }
    ctx.fillRect(sx - sr, start, sr * 2, Math.max(0, sy + sr - start))
    ctx.restore()
    const rows = 25,
      cols = 54
    const surface = (x: number, z: number) => {
      const p = z + 0.025
      const scale = 0.44 + p * 0.85
      const xx = 300 + x * 270 * scale + shift * 45 * z
      const amp = 17 + z * 55
      const wave =
        Math.sin(x * geo.freq * 3.1 + z * 7 + geo.phase + time * 0.68) +
        0.35 * Math.sin(x * 7 - z * 7 + geo.phase + time * 0.27)
      const envelope = 0.25 + 0.75 * Math.pow(Math.abs(x), 0.95)
      const yy =
        horizonY +
        Math.pow(z, 1.45) * 211 +
        wave * amp * envelope -
        lift * 35 * Math.sin(z * Math.PI)
      return [xx, yy]
    }
    for (let j = 0; j < rows; j++) {
      const z = j / (rows - 1)
      const pts = Array.from({ length: cols + 1 }, (_, i) =>
        surface(-1.28 + (i / cols) * 2.56, z),
      )
      strokePath(
        pts,
        j % 4 === 0 ? C.pink : C.purple,
        j % 4 === 0 ? 1.35 : 0.88,
        (0.37 + z * 0.58) * (dark ? 0.88 : 1),
      )
    }
    for (let i = 0; i < cols; i += 2) {
      const x = -1.28 + (i / cols) * 2.56,
        pts = Array.from({ length: rows }, (_, j) => surface(x, j / (rows - 1)))
      strokePath(
        pts,
        i % 8 === 0 ? C.pink : C.purple,
        i % 8 === 0 ? 1.15 : 0.8,
        dark ? 0.54 : 0.68,
      )
    }
  }
  function signal() {
    grid(29, 0.095)
    const cx = 300,
      cy = 220,
      xoff = pointer.x - 0.5,
      yoff = pointer.y - 0.5
    const tau = Math.PI * 2
    // Multiple phase-shifted signals form a coherent, spatial waveform.
    const gradient = ctx.createLinearGradient(86, 110, 524, 320)
    gradient.addColorStop(0, C.aqua)
    gradient.addColorStop(0.5, C.purple)
    gradient.addColorStop(1, C.pink)
    for (let k = 0; k < 29; k++) {
      const u = k / 28,
        pts: number[][] = [],
        phase = geo.phase * 0.45 + u * 1.5 + time * 0.19
      const rx = 231 - u * 53,
        ry = 167 - u * 28
      for (let j = 0; j <= 360; j++) {
        const q = (j / 360) * tau
        const t = q + phase
        const baseX = Math.sin(3 * q + phase) * rx,
          baseY = Math.sin(2 * q + phase * 0.72) * ry
        const twist = geo.tilt + xoff * 0.38
        const x =
          cx +
          baseX * Math.cos(twist) -
          baseY * Math.sin(twist) +
          12 * Math.sin(t * 5 + u * 2)
        const y =
          cy +
          baseX * Math.sin(twist) * 0.55 +
          baseY * Math.cos(twist) +
          yoff * 30 * Math.cos(t * 3)
        pts.push([x, y])
      }
      strokePath(
        pts,
        gradient,
        k % 6 === 0 ? 1.6 : 0.86,
        k % 6 === 0 ? 0.92 : 0.56,
      )
    }
    for (let i = 0; i < 12; i++) {
      const p = geo.stars[i]
      sparkle(
        55 + p[0] * 490,
        42 + p[1] * 356,
        p[2] > 0.7 ? 3 : 2,
        p[2] > 0.5 ? C.pink : C.aqua,
        0.62,
      )
    }
    strokePath(
      [
        [300, 23],
        [300, 417],
      ],
      C.blue,
      0.7,
      0.11,
    )
    strokePath(
      [
        [25, 220],
        [575, 220],
      ],
      C.blue,
      0.7,
      0.11,
    )
  }
  function pixel() {
    const cell = 16,
      cols = 34,
      rows = 23,
      ox = 28,
      oy = 36
    const shift = pointer.x - 0.5,
      lift = pointer.y - 0.5
    const palette = C.pixels
    for (let i = 0; i < cols; i++)
      for (let j = 0; j < rows; j++) {
        const x = ox + i * cell,
          y = oy + j * cell
        ctx.strokeStyle = C.grid
        ctx.globalAlpha = 0.075
        ctx.lineWidth = 0.7
        ctx.strokeRect(x, y, 12, 12)
        ctx.globalAlpha = 1
        const u = i / (cols - 1),
          v = j / (rows - 1)
        const waveA =
          0.5 +
          0.21 * Math.sin(u * 7.2 + geo.phase + time * 0.57) +
          0.1 * Math.cos(u * 17 - geo.phase + time * 0.32) +
          lift * 0.23
        const waveB =
          0.5 -
          0.19 * Math.sin(u * 7.2 + geo.phase + time * 0.57) -
          0.07 * Math.cos(u * 15 - geo.phase) +
          shift * 0.16
        const dist = Math.min(Math.abs(v - waveA), Math.abs(v - waveB))
        const envelope = Math.sin(Math.PI * u)
        const strength = 0.13 * envelope + 0.025
        const noise =
          0.5 + 0.5 * Math.sin(i * 17.192 + j * 29.37 + geo.phase * 20)
        if (dist < strength && noise > 0.2) {
          const d = 1 - dist / strength,
            idx = Math.min(4, Math.floor((u * 0.74 + noise * 0.26) * 5))
          // Pixels fade in/out at the threshold instead of abruptly appearing.
          const edge = Math.min(1, d * 3.5)
          ctx.fillStyle = palette[idx]
          ctx.globalAlpha = edge * edge * (3 - 2 * edge) * (0.31 + d * 0.68)
          const size = 7 + d * 5
          ctx.fillRect(x + (12 - size) / 2, y + (12 - size) / 2, size, size)
          ctx.globalAlpha = 1
        }
      }
    for (const [a, b, c] of geo.cells.slice(0, 21)) {
      const i = Math.floor(a * cols),
        j = Math.floor(b * rows)
      if (c > 0.63)
        sparkle(
          ox + i * cell + 4,
          oy + j * cell + 4,
          c > 0.9 ? 4 : 2,
          c > 0.87 ? C.salmon : C.aqua,
          0.29 + c * 0.35,
        )
    }
  }
  clear()
  ;({ horizon, signal, pixel }[mode]())
  // Fade the geometry towards the edges, so there is no rectangular frame.
  ctx.save()
  ctx.globalCompositeOperation = 'destination-in'
  for (const axis of ['horizontal', 'vertical']) {
    const horizontal = axis === 'horizontal'
    const mask = ctx.createLinearGradient(
      0,
      0,
      horizontal ? W : 0,
      horizontal ? 0 : H,
    )
    mask.addColorStop(0, 'transparent')
    mask.addColorStop(horizontal ? 0.12 : 0.1, '#000')
    mask.addColorStop(horizontal ? 0.88 : 0.84, '#000')
    mask.addColorStop(1, 'transparent')
    ctx.fillStyle = mask
    ctx.fillRect(0, 0, W, H)
  }
  ctx.restore()
}
