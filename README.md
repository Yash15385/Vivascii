# Vivascii — Living ASCII Portrait Web Application

<p align="center">
  <pre align="center">
 _    _  _                               _  _ 
| |  | |(_)                             (_)(_)
| |  | | _ __   __ __ _  ___   ___  _  _  _  _ 
| |/\| || |\ \ / // _` |/ __| / __|| || || || |
\  /\  /| | \ V /| (_| |\__ \| (__ | || || || |
 \/  \/ |_|  \_/  \__,_||___/ \___||_||_||_||_|
  </pre>
  <p align="center">
    <strong>Transform photographs into animated, kinetic ASCII art portraits with intelligent background cutouts, phosphor shimmer, and pure vector exports.</strong>
  </p>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19.x-61dafb?style=for-the-badge&logo=react&logoColor=black" alt="React 19" />
  <img src="https://img.shields.io/badge/Vite-8.x-646cff?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4.x-38bdf8?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/HTML5-Canvas_2D-e34f26?style=for-the-badge&logo=html5&logoColor=white" alt="Canvas 2D" />
  <img src="https://img.shields.io/badge/Export-SVG_Vector-22c55e?style=for-the-badge&logo=svg&logoColor=white" alt="SVG Vector" />
  <img src="https://img.shields.io/badge/Offline-100%25_Client_Side-f59e0b?style=for-the-badge" alt="Offline Ready" />
</p>

---

## 🌟 Overview

**Vivascii** is a modern, high-performance web application that recreates the hypnotic "Living ASCII Portrait" aesthetic. Built on a zero-dependency HTML5 Canvas 2D engine running at 60 FPS, Vivascii transforms any uploaded photo or camera shot into an organic, breathing matrix of ASCII characters.

It features an automatic foreground subject cutout engine, a cinematic photo-to-text reveal wave, 4 retro/cyber terminal themes, custom phrase repeating modes, real-time zoom & pan up to 800%, pure Scalable Vector Graphics (SVG) export with infinite zoom into text/code, and instant zero-backend URL sharing.

---

## ✨ Key Features

### 1. ✂️ Automatic Subject Cutout (Cutout-First Flow)
- **Smart Background Removal**: Built-in [cutoutEngine.js](src/core/cutoutEngine.js) automatically samples boundary colors, corner luminances, and center-weighted saliency to isolate the foreground subject, stripping away distracting walls, ceilings, and room clutter.
- **Cinematic 3-Stage Transformation**:
  1. **Stage 1 (Cutout Photo)**: When a photo is loaded or replayed, the canvas first presents the clean **cutout photograph** of the person on a deep black background.
  2. **Stage 2 (Wave Morph)**: A center-outward ripple sweeps across the photo, melting the pixels into glowing ASCII characters with digital entrance cycling.
  3. **Stage 3 (Living Textual Form)**: Resolves into pure textual living ASCII art with continuous phosphor shimmer.
- **Toggle Control**: One-click `Cutout: ON / OFF` toggle to switch between the isolated subject and the full original photo.

### 2. ⚡ Kinetic 60 FPS Living Animation Engine
- **Center-Outward Reveal Wave**: Animate characters expanding from the facial center outward using Euclidean distance maps combined with organic pseudo-random phase jitter.
- **Entrance Character Cycling**: Newly revealed cells rapidly flicker through glyph densities along the wavefront before locking in, creating an authentic digital materialization effect.
- **Continuous Phosphor Shimmer**: On every animation frame, ~3% of visible cells undergo stochastic glyph perturbations (in ASCII mode) or subtle luminance flickers (in Custom Text mode) to recreate the warmth and life of CRT cathode terminals.

### 3. 🔠 Dual ASCII & Custom Text Repeating Modes
- **Standard ASCII Density Ramp**: Maps pixel brightness ($0–255$) across a 10-tier character density ramp:
  ```
  " .:-=+*#%@"
  ```
- **Custom Text Repeating Mode**: Type any phrase or name (e.g., `"HAPPY BIRTHDAY"`, `"VIVASCII"`, or custom code). The phrase repeats sequentially across visible facial contours while each character's brightness and color are modulated by pixel luminance, keeping facial features instantly recognizable.

### 4. 🎨 4 Distinct Color Modes
- **Classic White**: High-contrast monochrome grayscale glyphs on obsidian black (`#000000`).
- **Matrix Green**: Cyberpunk cathode-ray phosphor green shades with bright highlight bloom.
- **Amber Retro**: Warm vintage terminal amber glow inspired by early CRT monitors.
- **Original Photo Colors**: Renders each ASCII character using its sampled source RGB color values.

### 5. 🔍 Interactive Viewport (Live Zoom & Pan)
- **Mouse Wheel / Trackpad Zoom**: Smoothly zoom in up to **800%** to inspect individual ASCII characters and code structure up close.
- **Click-and-Drag Pan**: Fluidly pan across the portrait when zoomed in (`cursor-grab`).
- **Quick Reset**: Double-click anywhere on the canvas (or click the zoom percentage button) to instantly snap back to 100%.
- **Retina Crispness**: Automatically scales canvas internal resolution with zoom factor, ensuring character glyphs remain razor-sharp at any magnification.

### 6. 📦 Pure Vector SVG & Multi-Format Exports
- **`Download SVG (Vector)`**: Exports a pure, mathematically scalable `.svg` vector file where every single character is an independent vector `<text>` node. Allows **infinite zoom (1,000% – 10,000%+)** in any browser, Figma, or Illustrator with **zero pixelation**, allowing users to clearly inspect the exact characters and code it is built with.
- **`Download PNG (4K)`**: Generates a **2640 × 3344** supersampled Ultra-HD raster snapshot for crisp offline printing and viewing.
- **`Download Webpage (.html)`**: Packages a standalone, offline-ready single `.html` file with embedded grid data and an inline 70-line vanilla JS canvas engine. Runs anywhere without internet access.
- **`Copy Share Link`**: Compresses portrait configuration into a compact URL hash (`#p=...`) using LZ-String. Loading the link opens the portrait directly in **Viewer Mode** with zero server or database setup required.

### 7. 🎛️ Minimalist Glassmorphic Control Dock
- **18px Ultra-Low Collapsed Peek**: When minimized, the dock slides down so only its sleek 18px top rounded rim and grab handle peek out at the bottom edge of the screen.
- **Single-Click Expansion**: Clicking anywhere on the 18px bottom strip instantly slides the full GUI back up.
- **Inactivity Auto-Fadeout**: Automatically fades out all UI elements after **2.8 seconds** of inactivity, leaving the canvas 100% unobstructed. Moving the mouse restores controls instantly.
- **Hover & Focus Guard**: The dock never fades out while hovered or while typing.

---

## ⌨️ Keyboard Shortcuts

| Key | Action | Description |
| :---: | :--- | :--- |
| <kbd>R</kbd> | **Replay Reveal** | Replays the cutout-to-textual reveal wave animation from the beginning |
| <kbd>Space</kbd> | **Replay Reveal** | Alternative shortcut to replay the animation wave |
| <kbd>H</kbd> | **Toggle Controls** | Toggles the bottom dock between expanded view and minimal 18px peek bar |
| <kbd>F</kbd> | **Toggle Fullscreen** | Enters or exits full-screen viewing mode |
| **Double Click** | **Reset Zoom** | Snaps canvas zoom and pan back to 100% centered view |
| **Scroll Wheel** | **Zoom In / Out** | Smoothly scales canvas from 60% up to 800% |

---

## 🏗️ Architecture & Pipeline

```mermaid
flowchart TD
    A[Image Upload / Built-in Sample] --> B[cutoutEngine.js: Subject Cutout]
    B -->|Background Clutter Removed| C[Offscreen Hidden Canvas]
    C --> D[Aspect Ratio Compensation: 0.55]
    D --> E[getImageData: RGB + Perceived Luminance ITU-R BT.601]
    E --> F[gridData Cache: r, g, b, lum, distFromCenter, randOffset]
    
    F --> G{Mapping Engine}
    G -->|Standard ASCII| H1[Density Ramp: ' .:-=+*#%@']
    G -->|Custom Text Mode| H2[Sequential User Phrase Loop]
    
    F --> I{Color Palette}
    I --> J1[Classic White]
    I --> J2[Matrix Green + Bloom]
    I --> J3[Amber Retro]
    I --> J4[Original Photo RGB]
    
    H1 --> K[AsciiCanvas.jsx: 60 FPS Render Loop]
    H2 --> K
    J1 --> K
    J2 --> K
    J3 --> K
    J4 --> K
    
    K --> L1[Stage 1: Cutout Photo Preview]
    L1 --> L2[Stage 2: Center-Outward Dissolve Wave]
    L2 --> L3[Stage 3: 100% Textual Living ASCII + Shimmer]
    
    K --> M1[Interactive Zoom & Pan Engine]
    K --> M2[Export: Pure Vector SVG]
    K --> M3[Export: Ultra-HD 4K PNG]
    K --> M4[Export: Standalone Offline HTML]
    K --> M5[Share: LZ-String URL Hash #p=...]
```

### Mathematical Formulations

1. **Monospace Typography Aspect Ratio Compensation**:
   $$\text{rows} = \text{round}\left(\frac{\text{cols} \times \text{imgHeight}}{\text{imgWidth}} \times 0.55\right)$$
   Compensates for the $\sim 0.55$ width-to-height ratio of monospace glyphs, preventing vertical distortion.

2. **Perceived Luminance (ITU-R BT.601)**:
   $$\text{lum} = 0.299R + 0.587G + 0.114B$$

3. **Euclidean Distance Wavefront**:
   $$\text{dist} = \frac{\sqrt{(x - cx)^2 + (y - cy)^2}}{\sqrt{cx^2 + cy^2}}$$
   $$\text{waveThreshold} = 0.85 \times \text{dist} + 0.15 \times \text{randOffset}$$

---

## 📂 Project Structure

```
d:\CharPic\
├── index.html                   # HTML entry point with JetBrains Mono webfont
├── package.json                 # Project dependencies & npm scripts
├── vite.config.js               # Vite configuration with @tailwindcss/vite
├── tailwind.config.js           # Tailwind configuration
├── README.md                    # Professional project documentation
├── public/
│   ├── favicon.svg              # App icon
│   └── samples/
│       ├── cyber-portrait.jpg   # High-contrast studio lighting portrait
│       ├── reference-portrait.jpg# Reference video portrait preset
│       └── neon-portrait.jpg    # Vibrant cyberpunk profile
└── src/
    ├── main.jsx                 # React root renderer
    ├── App.jsx                  # Main coordinator, shortcuts & idle detection
    ├── index.css                # Global terminal styling & Tailwind directives
    ├── components/
    │   ├── AsciiCanvas.jsx      # 60 FPS Canvas renderer, zoom/pan & reveal loop
    │   ├── ControlBar.jsx       # Minimalist 18px peek dock with grab handle
    │   └── Toast.jsx            # Sleek floating feedback notifications
    ├── core/
    │   ├── asciiEngine.js       # Aspect ratio sampling & gridData generation
    │   ├── cutoutEngine.js      # Automatic background removal & subject isolation
    │   ├── colorThemes.js       # Palettes for Classic, Matrix, Amber, Original
    │   ├── svgExporter.js       # Scalable Vector Graphics & 4K PNG exporter
    │   └── htmlExporter.js      # Standalone offline HTML webpage generator
    └── services/
        └── shareService.js      # LZ-String URL hash fallback + backend hooks
```

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (version 18 or higher recommended)
- `npm`, `pnpm`, or `yarn`

### Installation

1. **Clone or navigate to the repository**:
   ```bash
   cd d:\CharPic
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the local development server**:
   ```bash
   npm run dev
   ```

4. Open your browser and navigate to:
   ```
   http://localhost:5173/
   ```

### Building for Production

Compile the optimized client bundle:
```bash
npm run build
```

Preview the production build locally:
```bash
npm run preview
```

---

## 🔌 Backend Storage Integration (Optional)

By default, Vivascii works **100% client-side** with zero required API keys using lossless LZ-String URL hash compression (`#p=...`).

To connect a remote database for persistent sharing:
1. Create a `.env` file in the project root:
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```
2. In [src/services/shareService.js](src/services/shareService.js), uncomment the database insertion calls inside `savePortrait()` and `loadPortrait()`.

---

## 📄 License

This project is licensed under the [MIT License](LICENSE). Free for personal, artistic, and commercial use.
