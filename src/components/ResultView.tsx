import { useRef, useEffect, useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import { Download, RefreshCw, ArrowLeft } from 'lucide-react'
import type { PhotoMode, FrameData } from '../data/frames'
import type { FilterPreset } from '../data/filters'
import { renderComposite } from '../utils/canvasRenderer'
import { downloadImage } from '../utils/exportImage'

interface ResultViewProps {
  mode: PhotoMode
  photos: string[]
  frame: FrameData | null
  filter: FilterPreset
  onRetake: () => void
  onBack: () => void
}

export function ResultView({ mode, photos, frame, filter, onRetake, onBack }: ResultViewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isExporting, setIsExporting] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (canvas && photos.length > 0) {
      renderComposite(canvas, photos, mode, frame, filter)
    }
  }, [photos, mode, frame, filter])

  const handleDownload = useCallback(async () => {
    setIsExporting(true)
    try {
      const exportCanvas = document.createElement('canvas')
      await renderComposite(exportCanvas, photos, mode, frame, filter)
      const dataUrl = exportCanvas.toDataURL('image/png', 1.0)
      const timestamp = new Date().toISOString().slice(0, 19).replace(/[:-]/g, '')
      downloadImage(dataUrl, `photobooth_${mode}_${timestamp}.png`)
    } finally {
      setIsExporting(false)
    }
  }, [photos, mode, frame, filter])

  return (
    <div className="result-view">
      <motion.div
        className="result-preview"
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 20 }}
      >
        <canvas ref={canvasRef} className="result-canvas" />
      </motion.div>

      <motion.div
        className="result-actions"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.4 }}
      >
        <motion.button
          className="btn-download btn-download-large"
          onClick={handleDownload}
          disabled={isExporting}
          whileHover={{ y: -4, scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
        >
          <Download /> {isExporting ? 'Saving...' : 'Download Photo'}
        </motion.button>

        <div className="result-secondary-actions">
          <motion.button
            className="btn-retake"
            onClick={onRetake}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
          >
            <RefreshCw size={16} /> Retake
          </motion.button>
          <motion.button
            className="btn-secondary"
            onClick={onBack}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
          >
            <ArrowLeft size={16} /> Home
          </motion.button>
        </div>
      </motion.div>
    </div>
  )
}
