export interface FilterPreset {
  id: string
  name: string
  css: string
  emoji: string
}

export const FILTERS: FilterPreset[] = [
  { id: 'original', name: 'Original', css: 'none', emoji: '📷' },
  { id: 'bw', name: 'B&W', css: 'grayscale(100%)', emoji: '⬛' },
  { id: 'sepia', name: 'Sepia', css: 'sepia(80%)', emoji: '🟤' },
  { id: 'vintage', name: 'Vintage', css: 'sepia(40%) contrast(90%) brightness(90%) saturate(80%)', emoji: '📼' },
  { id: 'warm', name: 'Warm', css: 'sepia(20%) saturate(140%) brightness(105%) hue-rotate(-10deg)', emoji: '🔥' },
  { id: 'cool', name: 'Cool', css: 'saturate(90%) brightness(105%) hue-rotate(20deg)', emoji: '❄️' },
  { id: 'contrast', name: 'Contrast', css: 'contrast(140%) brightness(95%)', emoji: '🌗' },
  { id: 'bright', name: 'Bright', css: 'brightness(120%) saturate(110%)', emoji: '☀️' },
  { id: 'fade', name: 'Fade', css: 'contrast(80%) brightness(110%) saturate(70%)', emoji: '🌫️' },
  { id: 'dramatic', name: 'Dramatic', css: 'contrast(150%) brightness(90%) saturate(120%)', emoji: '🎭' },
]
