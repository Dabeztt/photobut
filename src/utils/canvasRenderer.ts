import type { PhotoMode, FrameData } from '../data/frames'
import type { FilterPreset } from '../data/filters'

export const CANVAS_SIZES = {
  strip: { width: 600, height: 1800 },
  single: { width: 800, height: 800 },
  collage: { width: 1200, height: 800 },
}

export function getStripLayout(w: number, h: number, count: number) {
  const pad = 24
  const gap = 16
  const photoW = w - pad * 2
  const photoH = (h - pad * 2 - gap * (count - 1)) / count
  return { pad, gap, photoW, photoH }
}

export function getCollageLayout(w: number, h: number, count: number) {
  const cols = 2
  const rows = Math.ceil(count / cols)
  const pad = 14
  const gap = 10
  const cellW = (w - pad * 2 - gap * (cols - 1)) / cols
  const cellH = (h - pad * 2 - gap * (rows - 1)) / rows
  return { cols, rows, pad, gap, cellW, cellH }
}

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

export async function renderComposite(
  canvas: HTMLCanvasElement,
  photos: string[],
  mode: PhotoMode,
  frame: FrameData | null,
  filter: FilterPreset
) {
  if (photos.length === 0) return

  const ctx = canvas.getContext('2d')!
  const config = CANVAS_SIZES[mode]
  canvas.width = config.width
  canvas.height = config.height

  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  if (filter.css !== 'none') {
    ctx.filter = filter.css
  }

  const images = await Promise.all(photos.map(loadImage))

  images.forEach((img, i) => {
    if (mode === 'strip') {
      const { pad, gap, photoW, photoH } = getStripLayout(canvas.width, canvas.height, photos.length)
      const y = pad + i * (photoH + gap)
      const scale = Math.max(photoW / img.width, photoH / img.height)
      const sW = photoW / scale
      const sH = photoH / scale
      const sx = (img.width - sW) / 2
      const sy = (img.height - sH) / 2
      ctx.save()
      ctx.beginPath()
      ctx.roundRect(pad, y, photoW, photoH, 8)
      ctx.clip()
      ctx.drawImage(img, sx, sy, sW, sH, pad, y, photoW, photoH)
      ctx.restore()
    } else if (mode === 'single') {
      const scale = Math.max(canvas.width / img.width, canvas.height / img.height)
      const sW = canvas.width / scale
      const sH = canvas.height / scale
      const sx = (img.width - sW) / 2
      const sy = (img.height - sH) / 2
      ctx.drawImage(img, sx, sy, sW, sH, 0, 0, canvas.width, canvas.height)
    } else {
      const { pad, gap, cellW, cellH, cols } = getCollageLayout(canvas.width, canvas.height, photos.length)
      const col = i % cols
      const row = Math.floor(i / cols)
      const x = pad + col * (cellW + gap)
      const y = pad + row * (cellH + gap)
      const scale = Math.max(cellW / img.width, cellH / img.height)
      const sW = cellW / scale
      const sH = cellH / scale
      const sxc = (img.width - sW) / 2
      const syc = (img.height - sH) / 2
      ctx.save()
      ctx.beginPath()
      ctx.roundRect(x, y, cellW, cellH, 8)
      ctx.clip()
      ctx.drawImage(img, sxc, syc, sW, sH, x, y, cellW, cellH)
      ctx.restore()
    }
  })

  ctx.filter = 'none'

  if (frame) {
    drawFrameDecorations(ctx, canvas.width, canvas.height, frame.id, photos.length)
  }
}

export function drawFrameDecorations(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  frameId: string,
  photoCount: number
) {
  ctx.save()

  if (frameId === 'strip-classic') {
    const { pad, gap, photoW, photoH } = getStripLayout(w, h, photoCount)
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, w, h)
    for (let i = 0; i < photoCount; i++) {
      const y = pad + i * (photoH + gap)
      ctx.clearRect(pad, y, photoW, photoH)
    }
    for (let i = 0; i < photoCount; i++) {
      const y = pad + i * (photoH + gap)
      ctx.strokeStyle = '#e0e0e0'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.roundRect(pad, y, photoW, photoH, 6)
      ctx.stroke()
    }
    const bottomY = h - 24
    ctx.fillStyle = '#888888'
    ctx.font = 'italic 20px Georgia, serif'
    ctx.textAlign = 'center'
    ctx.fillText('Photo Booth', w / 2, bottomY)
    ctx.fillStyle = '#ff6b6b'
    ctx.beginPath()
    ctx.arc(w / 2 - 70, bottomY - 4, 4, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#00f5d4'
    ctx.beginPath()
    ctx.arc(w / 2 + 70, bottomY - 4, 4, 0, Math.PI * 2)
    ctx.fill()

  } else if (frameId === 'strip-party') {
    const { pad, gap, photoH } = getStripLayout(w, h, photoCount)
    ctx.shadowColor = '#ff6b6b'
    ctx.shadowBlur = 12
    ctx.strokeStyle = '#ff6b6b'
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.roundRect(4, 4, w - 8, h - 8, 14)
    ctx.stroke()
    ctx.shadowColor = '#00f5d4'
    ctx.shadowBlur = 8
    ctx.strokeStyle = '#00f5d4'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(12, 12, w - 24, h - 24, 10)
    ctx.stroke()
    ctx.shadowBlur = 0
    const colors = ['#ff6b6b', '#00f5d4', '#fee440', '#ff6b6b']
    for (let i = 0; i < photoCount; i++) {
      const y = pad + i * (photoH + gap)
      const color = colors[i % colors.length]
      ctx.shadowColor = color
      ctx.shadowBlur = 6
      ctx.strokeStyle = color
      ctx.lineWidth = 2.5
      ctx.beginPath()
      ctx.roundRect(pad - 2, y - 2, w - pad * 2 + 4, photoH + 4, 8)
      ctx.stroke()
    }
    ctx.shadowBlur = 0
    const sparkles = ['✦', '★', '✧', '✦', '★']
    const sparkleColors = ['#fee440', '#ff6b6b', '#00f5d4', '#fee440', '#ff6b6b']
    for (let i = 0; i < photoCount - 1; i++) {
      const y = pad + (i + 1) * (photoH + gap) - gap / 2
      ctx.font = '16px sans-serif'
      ctx.fillStyle = sparkleColors[i]
      ctx.textAlign = 'left'
      ctx.fillText(sparkles[i], pad, y + 5)
      ctx.textAlign = 'right'
      ctx.fillText(sparkles[i + 1], w - pad, y + 5)
    }
    ctx.fillStyle = 'rgba(0,0,0,0.5)'
    const pillW = 200, pillH = 32
    const pillX = (w - pillW) / 2, pillY = h - 50
    ctx.beginPath()
    ctx.roundRect(pillX, pillY, pillW, pillH, 16)
    ctx.fill()
    ctx.shadowColor = '#ff6b6b'
    ctx.shadowBlur = 8
    ctx.fillStyle = '#ff6b6b'
    ctx.font = 'bold 18px Arial Black, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('✦ PARTY TIME ✦', w / 2, pillY + 22)
    ctx.shadowBlur = 0

  } else if (frameId === 'strip-vintage') {
    const { pad, gap, photoH } = getStripLayout(w, h, photoCount)
    const edgeW = 30
    ctx.fillStyle = '#2a1f0e'
    ctx.fillRect(0, 0, edgeW, h)
    ctx.fillRect(w - edgeW, 0, edgeW, h)
    ctx.fillRect(0, 0, w, pad - 4)
    ctx.fillRect(0, h - pad + 4, w, pad - 4)
    for (let i = 1; i < photoCount; i++) {
      const y = pad + i * (photoH + gap) - gap
      ctx.fillRect(0, y, w, gap)
    }
    ctx.fillStyle = '#1a1208'
    for (let sy = 10; sy < h - 20; sy += 28) {
      ctx.fillRect(6, sy, 13, 9)
      ctx.fillRect(w - 19, sy, 13, 9)
    }
    ctx.fillStyle = '#c9a96e'
    ctx.globalAlpha = 0.7
    ctx.font = '10px Courier New, monospace'
    ctx.textAlign = 'left'
    for (let i = 0; i < photoCount; i++) {
      const y = pad + (i + 1) * (photoH + gap) - gap - 6
      ctx.fillText(`0${i + 1}A`, edgeW + 4, y)
    }
    ctx.globalAlpha = 1
    ctx.fillStyle = '#c9a96e'
    ctx.globalAlpha = 0.9
    ctx.font = 'italic 16px Georgia, serif'
    ctx.textAlign = 'center'
    ctx.fillText('— vintage memories —', w / 2, h - 8)
    ctx.globalAlpha = 1

  } else if (frameId === 'single-elegant') {
    const grad = ctx.createLinearGradient(0, 0, w, h)
    grad.addColorStop(0, '#e8d5a3')
    grad.addColorStop(0.5, '#c9a96e')
    grad.addColorStop(1, '#a8893a')
    ctx.strokeStyle = grad
    ctx.lineWidth = 6
    ctx.beginPath()
    ctx.roundRect(8, 8, w - 16, h - 16, 4)
    ctx.stroke()
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(20, 20, w - 40, h - 40, 2)
    ctx.stroke()
    const corners = [
      { cx: 38, cy: 38, dx: 78, dy: 38, ex: 38, ey: 78 },
      { cx: w - 38, cy: 38, dx: w - 78, dy: 38, ex: w - 38, ey: 78 },
      { cx: 38, cy: h - 38, dx: 78, dy: h - 38, ex: 38, ey: h - 78 },
      { cx: w - 38, cy: h - 38, dx: w - 78, dy: h - 38, ex: w - 38, ey: h - 78 },
    ]
    corners.forEach(({ cx, cy, dx, dy, ex, ey }) => {
      ctx.strokeStyle = '#c9a96e'
      ctx.lineWidth = 2.5
      ctx.beginPath()
      ctx.moveTo(dx, dy)
      ctx.quadraticCurveTo(cx, cy, ex, ey)
      ctx.stroke()
      ctx.fillStyle = '#c9a96e'
      ctx.beginPath()
      ctx.arc(cx, cy, 3, 0, Math.PI * 2)
      ctx.fill()
    })
    const drawDiamond = (x: number, y: number, size: number) => {
      ctx.fillStyle = '#c9a96e'
      ctx.globalAlpha = 0.7
      ctx.beginPath()
      ctx.moveTo(x, y - size)
      ctx.lineTo(x + size, y)
      ctx.lineTo(x, y + size)
      ctx.lineTo(x - size, y)
      ctx.closePath()
      ctx.fill()
      ctx.globalAlpha = 1
    }
    drawDiamond(w / 2, 14, 7)
    drawDiamond(w / 2, h - 14, 7)
    drawDiamond(14, h / 2, 7)
    drawDiamond(w - 14, h / 2, 7)
    ctx.fillStyle = '#c9a96e'
    ctx.font = '13px Georgia, serif'
    ctx.textAlign = 'center'
    ctx.letterSpacing = '6px'
    ctx.fillText('❖  E L E G A N T  ❖', w / 2, h - 6)

  } else if (frameId === 'single-cute') {
    ctx.strokeStyle = '#ff8fab'
    ctx.lineWidth = 4
    ctx.setLineDash([14, 8])
    ctx.beginPath()
    ctx.roundRect(12, 12, w - 24, h - 24, 20)
    ctx.stroke()
    ctx.setLineDash([])
    const hearts = ['💕', '💗', '💖', '🩷']
    ctx.font = '20px sans-serif'
    for (let i = 0; i < 6; i++) ctx.fillText(hearts[i % hearts.length], 50 + i * 130, 32)
    for (let i = 0; i < 6; i++) ctx.fillText(hearts[(i + 2) % hearts.length], 40 + i * 130, h - 10)
    for (let i = 0; i < 4; i++) ctx.fillText(hearts[i % hearts.length], 2, 120 + i * 170)
    for (let i = 0; i < 4; i++) ctx.fillText(hearts[(i + 1) % hearts.length], w - 26, 140 + i * 160)
    ctx.fillStyle = '#ff6b9d'
    ctx.font = '600 18px Comic Sans MS, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('♡ with love ♡', w / 2, h - 20)

  } else if (frameId === 'single-holiday') {
    ctx.strokeStyle = '#00c9a7'
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.roundRect(10, 10, w - 20, h - 20, 12)
    ctx.stroke()
    const emojis = ['⭐', '🎄', '✨', '❄️', '🌟', '🎁', '🔔']
    ctx.font = '22px sans-serif'
    for (let i = 0; i < 7; i++) ctx.fillText(emojis[i], 30 + i * 110, 32)
    for (let i = 0; i < 6; i++) ctx.fillText(emojis[(i + 3) % emojis.length], 50 + i * 130, h - 8)
    for (let i = 0; i < 4; i++) ctx.fillText(emojis[i * 2 % emojis.length], 2, 130 + i * 170)
    for (let i = 0; i < 4; i++) ctx.fillText(emojis[(i * 2 + 1) % emojis.length], w - 28, 160 + i * 160)
    ctx.fillStyle = '#ffd700'
    ctx.font = 'bold 18px Arial, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('🌟 Happy Holidays 🌟', w / 2, h - 16)

  } else if (frameId === 'collage-grid') {
    ctx.shadowColor = '#00f5d4'
    ctx.shadowBlur = 8
    ctx.strokeStyle = '#00f5d4'
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.roundRect(4, 4, w - 8, h - 8, 14)
    ctx.stroke()
    ctx.shadowBlur = 0
    const { pad, gap, cellW, cellH, cols, rows } = getCollageLayout(w, h, photoCount)
    ctx.strokeStyle = '#00f5d4'
    ctx.lineWidth = 2
    ctx.globalAlpha = 0.5
    for (let c = 1; c < cols; c++) {
      const x = pad + c * (cellW + gap) - gap / 2
      ctx.beginPath(); ctx.moveTo(x, 14); ctx.lineTo(x, h - 14); ctx.stroke()
    }
    for (let r = 1; r < rows; r++) {
      const y = pad + r * (cellH + gap) - gap / 2
      ctx.beginPath(); ctx.moveTo(14, y); ctx.lineTo(w - 14, y); ctx.stroke()
    }
    ctx.globalAlpha = 1
    ctx.fillStyle = '#00f5d4'
    ctx.globalAlpha = 0.7
    ctx.beginPath()
    ctx.arc(w / 2, h / 2, 4, 0, Math.PI * 2)
    ctx.fill()
    ctx.globalAlpha = 1
    ctx.fillStyle = 'rgba(0,0,0,0.5)'
    ctx.beginPath()
    ctx.roundRect(w / 2 - 60, h - 36, 120, 26, 13)
    ctx.fill()
    ctx.shadowColor = '#00f5d4'
    ctx.shadowBlur = 6
    ctx.fillStyle = '#00f5d4'
    ctx.font = 'bold 12px Arial Black, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('COLLAGE', w / 2, h - 18)
    ctx.shadowBlur = 0

  } else if (frameId === 'collage-scatter') {
    ctx.strokeStyle = '#fee440'
    ctx.lineWidth = 5
    ctx.setLineDash([18, 10])
    ctx.beginPath()
    ctx.roundRect(8, 8, w - 16, h - 16, 16)
    ctx.stroke()
    ctx.setLineDash([])
    const pops = ['💥', '⚡', '🔥', '✨', '💫']
    ctx.font = '26px sans-serif'
    for (let i = 0; i < 5; i++) ctx.fillText(pops[i], 6, 60 + i * 150)
    for (let i = 0; i < 5; i++) ctx.fillText(pops[(i + 2) % pops.length], w - 34, 100 + i * 150)
    for (let i = 0; i < 4; i++) ctx.fillText(pops[i], 180 + i * 260, 36)
    for (let i = 0; i < 4; i++) ctx.fillText(pops[(i + 1) % pops.length], 140 + i * 280, h - 6)
    ctx.fillStyle = '#fee440'
    ctx.font = '900 20px Impact, Arial Black, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('POP ART!', w / 2, h - 16)
  }

  ctx.restore()
}
