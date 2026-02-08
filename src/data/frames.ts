export type PhotoMode = 'strip' | 'single' | 'collage'

export interface FrameData {
  id: string
  name: string
  src: string
  type: PhotoMode
}

export const FRAMES: FrameData[] = [
  { id: 'strip-classic', name: 'Classic White', src: '/frames/strip-classic.svg', type: 'strip' },
  { id: 'strip-party', name: 'Party Neon', src: '/frames/strip-party.svg', type: 'strip' },
  { id: 'strip-vintage', name: 'Vintage Film', src: '/frames/strip-vintage.svg', type: 'strip' },
  { id: 'single-elegant', name: 'Elegant Gold', src: '/frames/single-elegant.svg', type: 'single' },
  { id: 'single-cute', name: 'Cute Hearts', src: '/frames/single-cute.svg', type: 'single' },
  { id: 'single-holiday', name: 'Holiday Stars', src: '/frames/single-holiday.svg', type: 'single' },
  { id: 'collage-grid', name: 'Grid Layout', src: '/frames/collage-grid.svg', type: 'collage' },
  { id: 'collage-scatter', name: 'Scatter Pop', src: '/frames/collage-scatter.svg', type: 'collage' },
]
