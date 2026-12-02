# Photo Booth (`photobut`)

A web-based Photo Booth application built with React, TypeScript, and Vite. Capture photos directly from your webcam, apply frames and filters, and download the final composition.

## Features

- **3 Photo Modes:** Photo Strip, Single Photo, and Collage
- **Custom Frames:** 8 built-in SVG frames tailored to each mode
- **Filter Presets:** 10 real-time filter presets (Original, B&W, Sepia, Vintage, Warm, Cool, Contrast, Bright, Fade, Dramatic)
- **Webcam Capture:** Live camera preview with countdown timer and retake support
- **Export:** Client-side canvas rendering with instant image download

## Tech Stack

- [React 19](https://react.dev/) & [TypeScript](https://www.typescriptlang.org/)
- [Vite 6](https://vite.dev/)
- [Framer Motion](https://motion.dev/)
- [Lucide React](https://lucide.dev/)

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open the local URL shown in your terminal and allow camera access in your browser.

### Production Build

```bash
npm run build
npm run preview
```

## Project Structure

```text
├── public/
│   ├── favicon.svg
│   └── frames/          # SVG overlay frames
├── src/
│   ├── components/      # ModeSelector, CustomizeView, CaptureView, ResultView
│   ├── data/            # Frame and filter definitions
│   ├── hooks/           # useCamera, useCountdown
│   ├── utils/           # Canvas renderer and image export helpers
│   ├── App.tsx
│   └── main.tsx
├── index.html
├── package.json
└── vite.config.ts
```
