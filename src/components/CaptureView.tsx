import { useEffect, useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CameraOff, Zap, RotateCcw } from 'lucide-react'
import { useCamera } from '../hooks/useCamera'
import { useCountdown } from '../hooks/useCountdown'
import type { PhotoMode } from '../data/frames'

interface CaptureViewProps {
  mode: PhotoMode
  onPhotosReady: (photos: string[]) => void
  onBack: () => void
}

const PHOTO_COUNTS: Record<PhotoMode, number> = {
  strip: 4,
  single: 1,
  collage: 4,
}

export function CaptureView({ mode, onPhotosReady, onBack }: CaptureViewProps) {
  const { videoRef, isReady, error, startCamera, stopCamera, capturePhoto } = useCamera()
  const { count, isActive, start: startCountdown } = useCountdown(3)
  const [photos, setPhotos] = useState<string[]>([])
  const [flash, setFlash] = useState(false)
  const targetCount = PHOTO_COUNTS[mode]

  useEffect(() => {
    startCamera()
    return () => stopCamera()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleCapture = useCallback(async () => {
    if (isActive) return
    await startCountdown()
    setFlash(true)
    setTimeout(() => setFlash(false), 200)
    const photo = capturePhoto()
    if (photo) {
      const updated = [...photos, photo]
      setPhotos(updated)
      if (updated.length >= targetCount) {
        setTimeout(() => onPhotosReady(updated), 400)
      }
    }
  }, [isActive, startCountdown, capturePhoto, photos, targetCount, onPhotosReady])

  const handleAutoCapture = useCallback(async () => {
    if (isActive) return
    const allPhotos: string[] = []
    for (let i = 0; i < targetCount; i++) {
      await startCountdown()
      setFlash(true)
      await new Promise((r) => setTimeout(r, 200))
      setFlash(false)
      const photo = capturePhoto()
      if (photo) {
        allPhotos.push(photo)
        setPhotos([...allPhotos])
      }
      if (i < targetCount - 1) {
        await new Promise((r) => setTimeout(r, 500))
      }
    }
    if (allPhotos.length >= targetCount) {
      setTimeout(() => onPhotosReady(allPhotos), 400)
    }
  }, [isActive, startCountdown, capturePhoto, targetCount, onPhotosReady])

  if (error) {
    return (
      <motion.div
        className="camera-error"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 24 }}
      >
        <span className="error-icon"><CameraOff /></span>
        <h3>Camera Access Required</h3>
        <p>{error}</p>
        <motion.button className="btn-primary" onClick={startCamera} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
          <RotateCcw size={16} /> Try Again
        </motion.button>
        <motion.button className="btn-secondary" onClick={onBack} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
          Go Back
        </motion.button>
      </motion.div>
    )
  }

  return (
    <div className="capture-view">
      <motion.div
        className="capture-camera-container"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
      >
        <video
          ref={videoRef}
          className="camera-video"
          autoPlay
          playsInline
          muted
        />

        <AnimatePresence>
          {count !== null && (
            <motion.div
              className="countdown-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.span
                className="countdown-number"
                key={count}
                initial={{ scale: 0.2, opacity: 0, rotate: -15 }}
                animate={{ scale: 1, opacity: 1, rotate: 0 }}
                exit={{ scale: 1.5, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 400, damping: 15 }}
              >
                {count}
              </motion.span>
            </motion.div>
          )}
        </AnimatePresence>

        {flash && <div className="flash-overlay" />}

        <div className="camera-hud">
          <div className="photo-counter">
            {photos.length} / {targetCount}
          </div>
        </div>
      </motion.div>

      {/* Thumbnails */}
      <div className="photo-thumbnails">
        {Array.from({ length: targetCount }).map((_, i) => (
          <motion.div
            key={i}
            className={`thumbnail-slot ${photos[i] ? 'filled' : ''}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08, type: 'spring', stiffness: 300, damping: 24 }}
          >
            {photos[i] ? (
              <motion.img
                src={photos[i]}
                alt={`Photo ${i + 1}`}
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 400, damping: 20 }}
              />
            ) : (
              <span className="thumbnail-placeholder">{i + 1}</span>
            )}
          </motion.div>
        ))}
      </div>

      {/* Capture controls */}
      <motion.div
        className="camera-controls"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.4 }}
      >
        {isReady && photos.length < targetCount && (
          <>
            <motion.button
              className="btn-capture btn-capture-large"
              onClick={handleCapture}
              disabled={isActive}
              title="Take one photo"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <span className="capture-ring" />
            </motion.button>
            {targetCount > 1 && (
              <motion.button
                className="btn-auto-capture"
                onClick={handleAutoCapture}
                disabled={isActive}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Zap /> Auto ({targetCount} shots)
              </motion.button>
            )}
          </>
        )}
      </motion.div>
    </div>
  )
}
