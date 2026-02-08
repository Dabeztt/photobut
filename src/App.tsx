import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Camera, ChevronLeft } from 'lucide-react'
import { ModeSelector } from './components/ModeSelector'
import { CustomizeView } from './components/CustomizeView'
import { CaptureView } from './components/CaptureView'
import { ResultView } from './components/ResultView'
import type { PhotoMode, FrameData } from './data/frames'
import type { FilterPreset } from './data/filters'
import { FILTERS } from './data/filters'

const pageVariants = {
  initial: { opacity: 0, y: 20, scale: 0.98 },
  animate: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.35, ease: [0.34, 1.56, 0.64, 1] as [number, number, number, number] } },
  exit: { opacity: 0, y: -10, scale: 0.98, transition: { duration: 0.2 } },
}

type Screen = 'home' | 'customize' | 'capture' | 'result'

export default function App() {
  const [screen, setScreen] = useState<Screen>('home')
  const [mode, setMode] = useState<PhotoMode>('strip')
  const [photos, setPhotos] = useState<string[]>([])
  const [selectedFrame, setSelectedFrame] = useState<FrameData | null>(null)
  const [selectedFilter, setSelectedFilter] = useState<FilterPreset>(FILTERS[0])

  const showBack = screen !== 'home'

  return (
    <div className="app">
      <header className="app-header">
        <div className="logo" onClick={() => { setScreen('home'); setPhotos([]) }}>
          <span className="logo-icon"><Camera /></span>
          <h1>PHOTOBOOTH</h1>
        </div>
        {showBack && (
          <motion.button
            className="btn-back"
            onClick={() => {
              if (screen === 'result') { setPhotos([]); setScreen('capture') }
              else if (screen === 'capture') setScreen('customize')
              else if (screen === 'customize') setScreen('home')
            }}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <ChevronLeft /> Back
          </motion.button>
        )}
      </header>

      <main className="app-main">
        <AnimatePresence mode="wait">
          {screen === 'home' && (
            <motion.div key="home" className="page-transition" {...pageVariants}>
              <ModeSelector onSelect={(m: PhotoMode) => { setMode(m); setScreen('customize') }} />
            </motion.div>
          )}
          {screen === 'customize' && (
            <motion.div key="customize" className="page-transition" {...pageVariants}>
              <CustomizeView
                mode={mode}
                onConfirm={(frame: FrameData | null, filter: FilterPreset) => {
                  setSelectedFrame(frame)
                  setSelectedFilter(filter)
                  setScreen('capture')
                }}
                onBack={() => setScreen('home')}
              />
            </motion.div>
          )}
          {screen === 'capture' && (
            <motion.div key="capture" className="page-transition" {...pageVariants}>
              <CaptureView
                mode={mode}
                onPhotosReady={(p: string[]) => { setPhotos(p); setScreen('result') }}
                onBack={() => setScreen('customize')}
              />
            </motion.div>
          )}
          {screen === 'result' && (
            <motion.div key="result" className="page-transition" {...pageVariants}>
              <ResultView
                mode={mode}
                photos={photos}
                frame={selectedFrame}
                filter={selectedFilter}
                onRetake={() => { setPhotos([]); setScreen('capture') }}
                onBack={() => { setPhotos([]); setScreen('home') }}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  )
}
