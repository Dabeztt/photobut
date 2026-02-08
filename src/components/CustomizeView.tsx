import { useEffect, useState, useRef, useCallback } from 'react'
import { motion } from 'framer-motion'
import { Frame, Palette, X, ChevronRight, Camera } from 'lucide-react'
import { useCamera } from '../hooks/useCamera'
import { FRAMES, type PhotoMode, type FrameData } from '../data/frames'
import { FILTERS, type FilterPreset } from '../data/filters'
import { CANVAS_SIZES, getStripLayout, getCollageLayout, drawFrameDecorations } from '../utils/canvasRenderer'

interface CustomizeViewProps {
  mode: PhotoMode
  onConfirm: (frame: FrameData | null, filter: FilterPreset) => void
  onBack: () => void
}

const PHOTO_COUNTS: Record<PhotoMode, number> = {
  strip: 4,
  single: 1,
  collage: 4,
}

export function CustomizeView({ mode, onConfirm, onBack }: CustomizeViewProps) {
  const { videoRef, isReady, startCamera, stopCamera } = useCamera()
  const previewRef = useRef<HTMLCanvasElement>(null)
  const rafRef = useRef<number>(0)
  const [selectedFrame, setSelectedFrame] = useState<FrameData | null>(null)
  const [selectedFilter, setSelectedFilter] = useState<FilterPreset>(FILTERS[0])
  const availableFrames = FRAMES.filter((f) => f.type === mode)
  const targetCount = PHOTO_COUNTS[mode]

  useEffect(() => {
    startCamera()
    return () => stopCamera()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Draw live video directly onto canvas — no data URL conversion
  const renderPreview = useCallback(() => {
    const canvas = previewRef.current
    const video = videoRef.current
    if (!canvas || !video || !isReady || video.videoWidth === 0) {
      rafRef.current = requestAnimationFrame(renderPreview)
      return
    }

    const ctx = canvas.getContext('2d')!
    const size = CANVAS_SIZES[mode]
    canvas.width = size.width
    canvas.height = size.height

    // White background
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    // Apply filter
    if (selectedFilter.css !== 'none') {
      ctx.filter = selectedFilter.css
    }

    const vw = video.videoWidth
    const vh = video.videoHeight

    // Draw video into each photo slot
    if (mode === 'strip') {
      const { pad, gap, photoW, photoH } = getStripLayout(canvas.width, canvas.height, targetCount)
      for (let i = 0; i < targetCount; i++) {
        const y = pad + i * (photoH + gap)
        const scale = Math.max(photoW / vw, photoH / vh)
        const sW = photoW / scale
        const sH = photoH / scale
        const sx = (vw - sW) / 2
        const sy = (vh - sH) / 2
        ctx.save()
        ctx.beginPath()
        ctx.roundRect(pad, y, photoW, photoH, 8)
        ctx.clip()
        // Mirror the video
        ctx.translate(pad + photoW, y)
        ctx.scale(-1, 1)
        ctx.drawImage(video, sx, sy, sW, sH, 0, 0, photoW, photoH)
        ctx.restore()
      }
    } else if (mode === 'single') {
      const scale = Math.max(canvas.width / vw, canvas.height / vh)
      const sW = canvas.width / scale
      const sH = canvas.height / scale
      const sx = (vw - sW) / 2
      const sy = (vh - sH) / 2
      ctx.save()
      ctx.translate(canvas.width, 0)
      ctx.scale(-1, 1)
      ctx.drawImage(video, sx, sy, sW, sH, 0, 0, canvas.width, canvas.height)
      ctx.restore()
    } else {
      const { pad, gap, cellW, cellH, cols } = getCollageLayout(canvas.width, canvas.height, targetCount)
      for (let i = 0; i < targetCount; i++) {
        const col = i % cols
        const row = Math.floor(i / cols)
        const x = pad + col * (cellW + gap)
        const y = pad + row * (cellH + gap)
        const scale = Math.max(cellW / vw, cellH / vh)
        const sW = cellW / scale
        const sH = cellH / scale
        const sxc = (vw - sW) / 2
        const syc = (vh - sH) / 2
        ctx.save()
        ctx.beginPath()
        ctx.roundRect(x, y, cellW, cellH, 8)
        ctx.clip()
        ctx.translate(x + cellW, y)
        ctx.scale(-1, 1)
        ctx.drawImage(video, sxc, syc, sW, sH, 0, 0, cellW, cellH)
        ctx.restore()
      }
    }

    // Reset filter before drawing frame decorations
    ctx.filter = 'none'

    // Draw frame decorations on top
    if (selectedFrame) {
      drawFrameDecorations(ctx, canvas.width, canvas.height, selectedFrame.id, targetCount)
    }

    rafRef.current = requestAnimationFrame(renderPreview)
  }, [isReady, videoRef, mode, selectedFrame, selectedFilter, targetCount])

  useEffect(() => {
    rafRef.current = requestAnimationFrame(renderPreview)
    return () => cancelAnimationFrame(rafRef.current)
  }, [renderPreview])

  return (
    <div className="customize-view">
      {/* Left: Live preview canvas */}
      <div className="customize-preview-area">
        <motion.div
          className="customize-preview-wrapper"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
        >
          <canvas ref={previewRef} className="customize-canvas" />
        </motion.div>

        {/* Hidden video element for camera */}
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          style={{ position: 'absolute', width: 1, height: 1, opacity: 0, pointerEvents: 'none' }}
        />
      </div>

      {/* Right: Frame & Filter picker */}
      <motion.div
        className="customize-sidebar"
        initial={{ x: 60, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
      >
        <div className="customize-sidebar-header">
          <h2 className="customize-title">Customize</h2>
          <p className="customize-subtitle">Chọn frame & filter, xem preview trực tiếp</p>
        </div>

        <section className="editor-section">
          <h3><Frame size={18} /> Frame</h3>
          <div className="frame-grid">
            <motion.button
              className={`frame-option ${!selectedFrame ? 'active' : ''}`}
              onClick={() => setSelectedFrame(null)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <span className="frame-none"><X /></span>
              <span>None</span>
            </motion.button>
            {availableFrames.map((frame) => (
              <motion.button
                key={frame.id}
                className={`frame-option ${selectedFrame?.id === frame.id ? 'active' : ''}`}
                onClick={() => setSelectedFrame(frame)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <img className="frame-thumb" src={frame.src} alt={frame.name} />
                <span>{frame.name}</span>
              </motion.button>
            ))}
          </div>
        </section>

        <section className="editor-section">
          <h3><Palette size={18} /> Filter</h3>
          <div className="studio-filter-list">
            {FILTERS.map((filter) => (
              <motion.button
                key={filter.id}
                className={`studio-filter-btn ${selectedFilter.id === filter.id ? 'active' : ''}`}
                onClick={() => setSelectedFilter(filter)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {filter.name}
              </motion.button>
            ))}
          </div>
        </section>

        <div className="customize-actions">
          <motion.button
            className="btn-secondary"
            onClick={onBack}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
          >
            Back
          </motion.button>
          <motion.button
            className="btn-start-capture"
            onClick={() => onConfirm(selectedFrame, selectedFilter)}
            whileHover={{ y: -3, scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
          >
            <Camera size={20} /> Start Capture <ChevronRight size={18} />
          </motion.button>
        </div>
      </motion.div>
    </div>
  )
}
