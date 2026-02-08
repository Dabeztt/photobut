import { motion } from 'framer-motion'
import { Film, ImageIcon, LayoutGrid } from 'lucide-react'
import type { PhotoMode } from '../data/frames'

interface ModeSelectorProps {
  onSelect: (mode: PhotoMode) => void
}

const MODES = [
  {
    id: 'strip' as PhotoMode,
    title: 'Photo Strip',
    desc: '4 ảnh classic dọc — giống tiệm booth',
    icon: Film,
    count: '4 shots',
  },
  {
    id: 'single' as PhotoMode,
    title: 'Single Frame',
    desc: '1 ảnh với khung trang trí',
    icon: ImageIcon,
    count: '1 shot',
  },
  {
    id: 'collage' as PhotoMode,
    title: 'Collage',
    desc: 'Nhiều ảnh trong 1 layout sáng tạo',
    icon: LayoutGrid,
    count: '2-4 shots',
  },
]

const containerVariants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.12 },
  },
}

const cardVariants = {
  hidden: { opacity: 0, y: 30, scale: 0.9 },
  show: { opacity: 1, y: 0, scale: 1, transition: { type: 'spring' as const, stiffness: 300, damping: 24 } },
}

export function ModeSelector({ onSelect }: ModeSelectorProps) {
  return (
    <div className="mode-selector">
      <motion.div
        className="mode-hero"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
      >
        <h2 className="mode-title">Choose Your Style</h2>
        <p className="mode-subtitle">Chọn kiểu chụp bạn muốn</p>
      </motion.div>

      <motion.div
        className="mode-grid"
        variants={containerVariants}
        initial="hidden"
        animate="show"
      >
        {MODES.map((m) => {
          const Icon = m.icon
          return (
            <motion.button
              key={m.id}
              className="mode-card"
              variants={cardVariants}
              whileHover={{ y: -8, scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onSelect(m.id)}
            >
              <span className="mode-card-icon"><Icon /></span>
              <h3>{m.title}</h3>
              <p>{m.desc}</p>
              <span className="mode-card-badge">{m.count}</span>
            </motion.button>
          )
        })}
      </motion.div>
    </div>
  )
}
