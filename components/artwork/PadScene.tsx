import { useEffect, useRef } from 'react'

type Brush = CanvasRenderingContext2D
function polygon(c: Brush, color: string, ...points: number[]) {
  c.fillStyle = color
  c.beginPath()
  for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1])
  c.closePath()
  c.fill()
}
function mountains(c: Brush) {
  // Back ridge and shaded peaks framing the central valley.
  polygon(
    c,
    '#68265e',
    0,
    80,
    0,
    43,
    62,
    65,
    99,
    42,
    148,
    73,
    178,
    58,
    229,
    80,
    263,
    80,
    310,
    60,
    339,
    69,
    394,
    36,
    448,
    70,
    480,
    40,
    480,
    80,
  )
  for (const [x, y, width] of [
    [27, 26, 103],
    [456, 18, 112],
    [144, 48, 83],
    [326, 52, 77],
    [72, 58, 61],
    [424, 61, 75],
  ]) {
    const facing = x < 240 ? 1 : -1
    polygon(c, '#211337', x - width, 80, x, y, x + width, 80)
    const edge = x + width * facing
    polygon(
      c,
      '#843172',
      x,
      y,
      edge,
      80,
      x + width * 0.22 * facing,
      80,
      x + width * 0.36 * facing,
      y + (80 - y) * 0.63,
      x + width * 0.17 * facing,
      y + (80 - y) * 0.47,
      x + width * 0.23 * facing,
      y + (80 - y) * 0.36,
    )
    polygon(c, '#d05290', x, y, edge, 80, edge - width * 0.11 * facing, 80)
  }
  const haze = c.createLinearGradient(0, 68, 0, 82)
  haze.addColorStop(0, '#ef489900')
  haze.addColorStop(1, '#ef4899b0')
  c.fillStyle = haze
  c.fillRect(0, 68, 480, 14)
}
function drive(c: Brush, t: number) {
  const sky = c.createLinearGradient(0, 0, 0, 82)
  ;['#16132f', '#432268', '#b13a85', '#ff8969'].forEach((color, i) =>
    sky.addColorStop(i / 3, color),
  )
  c.fillStyle = sky
  c.fillRect(0, 0, 480, 82)
  for (let i = 1; i < 85; i++) {
    c.fillStyle = i % 4 ? '#ecdfff87' : '#fff'
    c.fillRect((i * 79.7) % 480, (i * i * 13.9) % 44, 1, 1)
  }
  c.save()
  c.beginPath()
  c.arc(240, 68, 56, 0, Math.PI * 2)
  c.clip()
  const sun = c.createLinearGradient(0, 12, 0, 84)
  sun.addColorStop(0, '#fff69c')
  sun.addColorStop(0.5, '#ff9965')
  sun.addColorStop(1, '#ff337b')
  c.fillStyle = sun
  c.fillRect(184, 12, 112, 17)
  for (let i = 0; i < 9; i++) c.fillRect(184, 30 + i * 6, 112, 5 - i * 0.35)
  c.restore()
  c.fillStyle = '#221638'
  c.fillRect(0, 80, 480, 64)
  mountains(c)
  // Project a square lattice with a single vanishing point.
  for (let i = -40; i <= 40; i++) {
    const x = 240 + i * 54
    polygon(c, '#a460ba', 240, 80, x - 0.6, 144, x + 0.6, 144)
  }
  for (let row = 0; row < 16; row++) {
    const depth = 1 + (row + 1 - ((t * 1.9) % 1)) * 0.52
    const y = 64 / depth
    c.fillStyle = '#cf71ad'
    c.fillRect(0, 80 + y, 480, 0.35 + y / 64)
  }
}
function deathbat(c: Brush, t: number, image: HTMLImageElement) {
  c.clearRect(0, 0, 480, 144)
  if (!image.naturalWidth) return
  const beat = Math.sin(t * 4.4)
  c.save()
  const scale = 0.17 * (1 - 0.38 * Math.exp(-5 * t))
  c.translate(920 * scale, 72 - 3 * beat)
  c.scale(scale, scale)
  // Shear each wing about its attachment, keeping the skull rigid.
  for (const side of [-1, 1]) {
    c.save()
    c.translate(side * 240, 0)
    c.transform(1, side * (beat * 0.19 - 0.04), 0, 1, 0, 0)
    const x = side < 0 ? -720 : 0
    c.drawImage(image, side < 0 ? 0 : 1200, 0, 720, 1080, x, -540, 720, 1080)
    c.restore()
  }
  c.drawImage(image, 719, 0, 482, 1080, -241, -540, 482, 1080)
  c.restore()
}
const colors = ['#9be0d0', '#f698c9', '#ffcd79', '#ada3ff']
const sequence = [
  1, 4, 2, 8, 0, 5, 2, 0, 8, 4, 1, 2, 0, 10, 0, 4, 2, 1, 0, 8, 5, 0, 2, 4, 8, 0,
  1, 4, 0, 2, 9, 0,
]
function circle(
  c: Brush,
  x: number,
  y: number,
  r: number,
  color: string,
  ring = false,
) {
  c.beginPath()
  c.arc(x, y, r, 0, 2 * Math.PI)
  if (ring) {
    c.strokeStyle = color
    c.lineWidth = 2
    c.stroke()
  } else {
    c.fillStyle = color
    c.fill()
  }
}
function rhythm(c: Brush, t: number) {
  const half = 5.6,
    phase = t % half
  function track(horizontal: boolean) {
    c.fillStyle = '#181527'
    c.fillRect(0, 0, 480, 144)
    if (horizontal) {
      c.fillStyle = '#302840'
      c.fillRect(0, 46, 480, 52)
      circle(c, 82, 72, 20, '#efeafa', true)
    } else
      for (let lane = 0; lane < 4; lane++) {
        const x = 240 + (lane - 1.5) * 68
        const top = 240 + (lane - 1.5) * 16
        polygon(c, '#302840', top - 7, 0, top + 7, 0, x + 31, 115, x - 31, 115)
        c.fillStyle = colors[lane]
        c.fillRect(x - 31, 115, 62, 3)
      }
    const step = 0.175
    for (let n = Math.floor(t / step) - 1; n <= Math.ceil(t / step) + 10; n++) {
      const mask = sequence[(n + 32) % 32],
        left = n * step - t
      if (!mask || left < -0.17) continue
      const hit = Math.max(0, -left / 0.17)
      const pulse = Math.sin(Math.PI * hit)
      if (horizontal) {
        // Simultaneous lane hits become two-handed drum notes.
        const large = (mask & (mask - 1)) !== 0
        const color = mask & 1 || mask === 4 ? colors[1] : colors[3]
        const radius = large ? 18 : 11
        if (hit) circle(c, 82, 72, 20 + 7 * pulse, color, true)
        c.globalAlpha = 1 - hit ** 3
        circle(c, 82 + Math.max(0, left) * 270, 72, radius + 5 * pulse, color)
        c.globalAlpha = 1
      } else if (left <= 1.1) {
        for (let lane = 0; lane < 4; lane++) {
          if (!(mask & (1 << lane))) continue
          const progress = 1 - Math.max(0, left) / 1.1
          const width = 12 + 40 * progress
          const x = 240 + (lane - 1.5) * (16 + 52 * progress)
          c.fillStyle = colors[lane]
          if (left > 0) c.fillRect(x - width / 2, 115 * progress - 8, width, 8)
          else {
            c.globalAlpha = 1 - hit
            c.fillRect(x - 31, 112, 62, 7)
            circle(c, x, 115, 6 + 18 * hit, colors[lane], true)
            c.globalAlpha = 1
          }
        }
      }
    }
  }
  const horizontal = Math.floor(t / half) % 2 === 1
  if (phase < 0.32 && t >= half) {
    track(!horizontal)
    const edge = (540 * phase) / 0.32
    c.save()
    c.beginPath()
    c.moveTo(0, 0)
    c.lineTo(edge, 0)
    c.lineTo(edge - 60, 144)
    c.lineTo(0, 144)
    c.clip()
    track(horizontal)
    c.restore()
    polygon(c, '#efa4c9', edge, 0, edge + 4, 0, edge - 56, 144, edge - 60, 144)
  } else track(horizontal)
}
function indie(c: Brush, t: number, image: HTMLImageElement) {
  c.save()
  c.scale(2, 2)
  const sky = c.createLinearGradient(0, 0, 0, 72)
  sky.addColorStop(0, '#211b42')
  sky.addColorStop(1, '#81507e')
  c.fillStyle = sky
  c.fillRect(0, 0, 240, 72)
  circle(c, 211, 17, 13, '#ffdcad')
  circle(c, 216, 13, 12, '#322349')
  for (let i = 1; i < 48; i++) {
    c.fillStyle = Math.sin(i + t * 3) > 0 ? '#fff3cd' : '#bca6d1'
    c.fillRect((i * 73) % 240, (i * i * 13) % 66, 1, 1)
  }
  for (const side of [-1, 1]) {
    for (let j = 0; j < 10; j++) {
      const x = side < 0 ? j * 7 : 233 - j * 7
      const y = Math.floor(10 + j * 4 + 8 * Math.sin(j * 2 + side))
      c.fillStyle = '#38254f'
      c.fillRect(x, y, 7, 72)
      c.fillStyle = '#211c39'
      c.fillRect(x, y + 14, 7, 72)
    }
  }
  for (const [left, top, width] of [
    [0, 57, 66],
    [89, 43, 39],
    [170, 42, 70],
  ]) {
    c.fillStyle = '#16142e'
    c.fillRect(left, top, width, 72 - top)
    c.fillStyle = '#674d91'
    c.fillRect(left, top, width, 5)
    c.fillStyle = '#8de1dc'
    c.fillRect(left, top, width, 2)
    for (let i = 1; i < width - 4; i += 6) {
      c.fillStyle = '#443566'
      c.fillRect(left + i, top + 5, 4, 2 + (i % 7))
    }
  }
  for (let x = 170; x < 211; x += 8) {
    polygon(c, '#ff7394', x, 42, x + 4, 33, x + 8, 42)
    polygon(c, '#fff2c8', x, 42, x + 4, 33, x + 4, 38)
  }
  const phase = t % 3.6
  const progress = (start: number, duration: number) =>
    Math.min(1, Math.max(0, (phase - start) / duration))
  const jump = progress(0.62, 0.72)
  const dash = progress(1.74, 0.22)
  const fall = progress(1.96, 0.36)
  const x =
    22 +
    34 * progress(0.16, 0.46) +
    46 * jump +
    15 * progress(1.45, 0.29) +
    56 * dash +
    13 * fall
  const y =
    57 - 14 * jump - 68 * jump * (1 - jump) - 24 * dash + 14 * fall * fall
  const dead = phase >= 2.32
  if (dead) {
    const spawn = phase > 2.95
    const r = spawn ? 1 - progress(3.02, 0.42) : progress(2.32, 0.53)
    c.globalAlpha = 1 - r
    for (let i = 0; i < 12; i++) {
      const angle = (i * Math.PI) / 6 + r * 0.5
      c.fillStyle = i % 2 ? '#ff91b5' : '#fff2ca'
      c.fillRect(
        Math.round((spawn ? 22 : 186) + Math.cos(angle) * 25 * r),
        Math.round((spawn ? 50 : 26) + Math.sin(angle) * 25 * r),
        3,
        3,
      )
    }
    c.globalAlpha = 1
    if (phase < 3.44) {
      c.restore()
      return
    }
  }
  if (dash > 0 && fall < 1) {
    for (let i = 1; i <= 5; i++) {
      const d = dash * (1 - i * 0.16)
      c.globalAlpha = (1 - fall) * (1 - i * 0.15)
      c.fillStyle = '#83faff'
      c.fillRect(Math.round(112 + 56 * d), Math.round(32 - 24 * d), 10, 9)
    }
    c.globalAlpha = 1
  }
  c.translate(dead ? 22 : Math.round(x), dead ? 57 : Math.round(y))
  if (image.naturalWidth) {
    const running =
      (phase > 0.16 && phase < 0.62) || (phase > 1.45 && phase < 1.74)
    const spent = dash > 0 && !dead
    let frame = 0
    if (running) frame = [1, 2, 3, 4][Math.floor(t * 14) % 4]
    else if (jump > 0 && jump < 1) frame = jump < 0.5 ? 5 : 7
    else if (spent) frame = fall === 0 ? 6 : 7
    else if (phase >= 1.34 && phase <= 1.45) frame = 8

    // Each body frame is foot-aligned. Anchor the flowing hair to its head.
    const headX = [0, 2, 0, 1, 0, 2, 3, 0, 1][frame]
    const headY = frame === 6 ? -10 : frame === 0 || frame === 2 ? -12 : -11
    const hair = spent ? '#58ceff' : '#ae3432'
    const shade = spent ? '#246dce' : '#772c27'
    const edge = '#160f21'
    const drift = frame === 6 ? 2 : running || frame === 5 ? 1 : 0
    c.translate(headX, headY)
    // Short tapered lock tucked behind the shoulder.
    c.fillStyle = edge
    c.fillRect(-5, -1, 4, 6)
    c.fillRect(-6 - drift, 3, 4 + drift, 3)
    c.fillRect(-6 - drift, 5, 3, 2)
    c.fillStyle = hair
    c.fillRect(-4, -1, 3, 5)
    c.fillRect(-5 - drift, 3, 3 + drift, 2)
    c.fillRect(-5 - drift, 5, 1, 1)
    c.translate(-headX, -headY)
    c.imageSmoothingEnabled = false
    c.drawImage(image, frame * 16, 0, 16, 16, -8, -16, 16, 16)
    c.translate(headX, headY)
    c.fillStyle = edge
    c.fillRect(-2, -4, 5, 1)
    c.fillRect(-3, -3, 7, 2)
    c.fillRect(-4, -2, 9, 2)
    c.fillRect(4, 0, 1, 3)
    c.fillRect(3, 2, 1, 1)
    c.fillStyle = '#d49b6b'
    c.fillRect(-2, 0, 5, 2)
    c.fillStyle = '#ffe0ab'
    c.fillRect(-2, 1, 5, 1)
    c.fillRect(-1, 2, 3, 1)
    c.fillStyle = shade
    c.fillRect(-2, -3, 5, 2)
    c.fillRect(-3, -2, 7, 2)
    c.fillStyle = hair
    c.fillRect(-1, -3, 3, 1)
    c.fillRect(-3, -2, 6, 2)
    c.fillRect(-4, -1, 4, 1)
    c.fillRect(-4, 0, 2, 3)
    c.fillRect(2, -1, 2, 1)
  }
  c.restore()
}
function cards(c: Brush, t: number) {
  c.clearRect(0, 0, 480, 144)

  for (let i = -2; i <= 2; i++) {
    c.save()
    const phase = (t + 2.24 - (i + 2) * 0.047) % 2.24
    const progress = Math.max(
      0,
      Math.min(1, phase / 0.72, (1.94 - phase) / 0.62),
    )
    const spread = progress ** 2 * (3 - 2 * progress)
    const lift = Math.sin(progress * Math.PI)
    c.translate(
      148 + i * 48 * spread,
      72 + Math.abs(i) * 6 * spread - 12 * lift,
    )
    c.rotate(i * (0.19 * spread + 0.075 * lift))
    const color = ['#a7e2d5', '#e4adff', '#ffbf96', '#a5bafa', '#ff9ac0'][i + 2]
    c.fillStyle = '#242032'
    c.strokeStyle = color
    c.lineWidth = 2
    c.beginPath()
    c.roundRect(-31, -44, 62, 88, 5)
    c.fill()
    c.stroke()
    c.lineWidth = 1
    c.strokeRect(-26, -39, 52, 78)
    circle(c, 0, 0, 19, color, true)
    polygon(c, color, 0, -27, 5, -5, 17, 0, 5, 5, 0, 27, -5, 5, -17, 0, -5, -5)
    circle(c, -19, -32, 2, color)
    circle(c, 19, 32, 2, color)
    c.restore()
  }
}
function diamond(c: Brush, t: number) {
  c.translate(94, 69 + 3 * Math.sin(t * 2))
  const edge = '#b6b1fb'
  polygon(c, '#302a49', -57, -13, -32, -43, 32, -43, 57, -13, 0, 52)
  c.strokeStyle = edge
  c.lineWidth = 3
  c.lineJoin = 'round'
  c.stroke()
  c.beginPath()
  c.moveTo(-57, -13)
  c.lineTo(57, -13)
  c.moveTo(-32, -43)
  c.lineTo(-21, -13)
  c.lineTo(0, 52)
  c.lineTo(21, -13)
  c.lineTo(32, -43)
  c.moveTo(-21, -13)
  c.lineTo(0, -43)
  c.lineTo(21, -13)
  c.lineWidth = 2
  c.stroke()
  c.save()
  c.beginPath()
  c.moveTo(-54, -13)
  c.lineTo(-31, -41)
  c.lineTo(31, -41)
  c.lineTo(54, -13)
  c.lineTo(0, 49)
  c.clip()
  const sweep = ((t * 100) % 260) - 130
  polygon(
    c,
    '#c2edff44',
    sweep,
    -50,
    sweep + 14,
    -50,
    sweep - 28,
    55,
    sweep - 42,
    55,
  )
  c.restore()
  for (const [x, y] of [
    [-80, -27],
    [76, 15],
    [96, -12],
    [-62, 32],
  ]) {
    const r = 5 + 4 * Math.sin(t * 3 + x)
    polygon(
      c,
      '#d5faff',
      x,
      y - r,
      x + 1,
      y - 1,
      x + r,
      y,
      x + 1,
      y + 1,
      x,
      y + r,
      x - 1,
      y + 1,
      x - r,
      y,
      x - 1,
      y - 1,
    )
  }
}
function otama(c: Brush, t: number) {
  const beat = (1 - Math.cos(t * 8)) / 2
  const cycle = (t * 4) / Math.PI
  for (const side of [-1, 1]) {
    const age = ((cycle + (side === 1 ? 1 : 0)) % 2) / 2
    c.save()
    c.translate(151 + age * 126, 95 - age * 61)
    c.rotate(side * 0.19)
    c.globalAlpha = Math.sin(Math.PI * age) ** 0.8
    c.fillStyle = side === 1 ? colors[1] : colors[0]
    c.font = 'italic 750 25px Figtree, sans-serif'
    c.textAlign = 'center'
    c.fillText('wah', 0, 0)
    c.restore()
  }
  c.translate(70, 109 - 3 * beat)
  c.rotate(0.12 * Math.sin(t * 4))
  c.fillStyle = '#faf5e8'
  c.beginPath()
  c.moveTo(-6, 0)
  c.lineTo(-6, -86)
  c.bezierCurveTo(-6, -121, 25, -79, 38, -99)
  c.bezierCurveTo(36, -68, 16, -86, 6, -82)
  c.lineTo(6, 0)
  c.fill()
  c.fillStyle = '#211d2a'
  c.fillRect(-3, -78, 6, 50)
  c.fillStyle = '#ffa3ca'
  c.fillRect(-7, -57 + 18 * Math.sin(t * 3), 14, 4)
  circle(c, 0, 0, 29, '#faf5e8')
  for (const side of [-1, 1]) {
    circle(c, 14 * side, -7, 2.6, '#211d2a')
    for (let i = 0; i < 3; i++) {
      c.beginPath()
      c.strokeStyle = colors[i]
      c.lineWidth = 2
      c.arc(
        0,
        0,
        39 + i * 9 + beat * 6,
        side === 1 ? -0.32 : Math.PI - 0.32,
        side === 1 ? 0.32 : Math.PI + 0.32,
      )
      c.stroke()
    }
  }
  c.beginPath()
  c.ellipse(0, 7, 13, 1 + 8 * beat, 0, 0, Math.PI * 2)
  c.fillStyle = '#211d2a'
  c.fill()
}
function panel(
  c: Brush,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  outline = false,
) {
  c.beginPath()
  c.roundRect(x, y, w, h, 3)
  if (outline) {
    c.strokeStyle = color
    c.lineWidth = 1.4
    c.stroke()
  } else {
    c.fillStyle = color
    c.fill()
  }
}
function cinema(c: Brush, t: number, image: HTMLImageElement) {
  if (!image.naturalWidth) return
  const surge = Math.max(0, Math.cos(t * 1.8)) ** 8
  const frame = new Path2D('M0 24L352 3L310 120L0 142Z')
  c.save()
  c.clip(frame)
  c.translate(166, 78)
  const scale = 0.43 + 0.025 * surge
  c.scale(scale, scale)
  c.translate(-465, -515)
  c.drawImage(image, 0, 0, 902, 1208)
  c.globalCompositeOperation = 'screen'
  for (const [x, y] of [
    [362, 502],
    [576, 529],
  ]) {
    const radius = 39 + 43 * surge
    const light = c.createRadialGradient(x, y, 0, x, y, radius)
    light.addColorStop(0, '#4cffffaa')
    light.addColorStop(0.4, '#00caff88')
    light.addColorStop(1, '#008cff00')
    c.fillStyle = light
    c.fillRect(x - radius, y - radius, radius * 2, radius * 2)
    const width = 29 + 125 * surge
    polygon(c, '#caffff', x - width, y, x, y - 2, x + width, y, x, y + 2)
  }
  c.restore()
  c.save()
  c.globalCompositeOperation = 'screen'
  for (let i = 0; i < 25; i++) {
    const p = (t * 0.38 + i * 0.173) % 1
    const x = ((i * 137) % 345) + p * 46
    const y = 139 - p * 132 - x * 0.05
    c.globalAlpha = Math.sin(Math.PI * p) * 0.9
    circle(c, x, y, 0.7 + (i % 3) * 0.55, i % 2 ? '#f6a8ff' : '#b9eeff')
  }
  for (const x of [5, 263]) {
    const shift = 10 * Math.sin(2 * t + x)
    c.globalAlpha = 0.55 + surge * 0.4
    c.shadowColor = '#b22aff'
    c.shadowBlur = 12
    polygon(
      c,
      '#fa93ff',
      x,
      141,
      x + 55 + shift,
      70,
      x + 134,
      1,
      x + 62 + shift,
      71,
    )
  }
  c.restore()
}
function wishlist(c: Brush, t: number) {
  c.translate(126, 72 + 1.6 * Math.sin(t * 1.8))
  const ink = '#eeeaf5',
    mint = '#62efbb',
    dark = '#16161d'
  const outline = [
    -78, -64, 78, -64, 88, -54, 88, 54, 78, 64, -78, 64, -88, 54, -88, -54,
  ]
  polygon(c, dark, ...outline)
  c.strokeStyle = '#a69eb5'
  c.lineWidth = 1.6
  c.stroke()
  c.font = 'bold 7px monospace'
  c.textAlign = 'center'
  c.fillStyle = ink
  c.fillText('KASTLE 2', -25, -39)
  c.fillText('ALCHEMIST', 29, -39)
  c.fillStyle = mint
  c.fillText('BASTL', -25, -48)
  for (let i = 0; i < 4; i++)
    circle(c, 22 + i * 5, -50, 2 + Math.sin(i + t * 3), mint, true)
  for (const x of [-70, 70, 0]) {
    const ys = x === 0 ? [-13] : [-43, 0, 43]
    for (const y of ys) {
      circle(c, x, y, 8, ink, true)
      circle(c, x, y, 6, '#30303a')
      const a = -1.8 + Math.sin(t * 1.3 + x + y) * 1.5
      c.beginPath()
      c.moveTo(x + 3 * Math.cos(a), y + 3 * Math.sin(a))
      c.lineTo(x + 7 * Math.cos(a), y + 7 * Math.sin(a))
      c.strokeStyle = ink
      c.stroke()
    }
  }
  for (const [x, y] of [
    [-28, -20],
    [30, -20],
    [-28, 1],
    [30, 1],
    [0, 12],
    [-28, 24],
    [30, 24],
    [-10, 44],
    [11, 44],
  ]) {
    panel(c, x - 7, y - 5, 14, 10, '#646372', true)
    for (const dx of [-4, 0, 4])
      for (const dy of [-2, 2]) circle(c, x + dx, y + dy, 1.3, '#a7a3b4')
  }
  for (const [i, x] of [-28, 30].entries()) {
    const side = Math.sign(x)
    c.strokeStyle = colors[i]
    c.lineWidth = 2.5
    c.beginPath()
    c.moveTo(x, -20)
    const bend = side * (146 + 5 * Math.sin(t * 2 + i))
    c.bezierCurveTo(bend, -67, bend, 66, x, 24)
    c.stroke()
    for (const y of [-20, 24]) circle(c, x, y, 3, colors[i])
  }
}
const scenes = [
  deathbat,
  drive,
  rhythm,
  indie,
  cards,
  diamond,
  otama,
  cinema,
  wishlist,
]
export default function PadScene({ pad }: { pad: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current,
      ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const image = new Image()
    let frame = 0,
      visible = false
    const start = () => {
      cancelAnimationFrame(frame)
      if (!visible || document.hidden) return
      const begin = performance.now()
      const draw = (now: number) => {
        const t = reduced.matches ? 2 : (now - begin) / 1000
        ctx.setTransform(2, 0, 0, 2, 0, 0)
        ctx.clearRect(0, 0, 480, 144)
        ctx.save()
        scenes[pad](ctx, t, image)
        ctx.restore()
        if (!reduced.matches) frame = requestAnimationFrame(draw)
      }
      draw(begin)
    }
    const asset = { 0: '/a7x.png', 3: '/indie.png', 7: '/gojo.png' }[pad]
    if (asset) {
      image.onload = start
      image.src = asset
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      start()
    })
    observer.observe(canvas)
    reduced.addEventListener('change', start)
    document.addEventListener('visibilitychange', start)
    return () => {
      image.onload = null
      observer.disconnect()
      cancelAnimationFrame(frame)
      reduced.removeEventListener('change', start)
      document.removeEventListener('visibilitychange', start)
    }
  }, [pad])
  return <canvas ref={ref} width={960} height={288} aria-hidden="true" />
}
