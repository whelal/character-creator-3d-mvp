# Character Creator 3D (No-Build Web MVP)

A tiny, **open-source** 3D character creator built with **Three.js**.

Open `index.html` in a modern browser — no build tools needed.

- JSON-driven categories (sex, head, hair, outfit)
- Seeded randomizer (deterministic)
- Body type sliders (scale on axes as a stand-in for morphs)
- Orbit controls, lighting presets
- PNG snapshot (transparent background)
- Preset save/load (JSON)
- MIT license

> Drop your own **GLB** parts later (base with blendshapes/morph targets, hair meshes, clothing). This MVP uses procedural primitives as placeholders.

## Quick Start

1. Clone or download this repository
2. Start a local HTTP server (required for ES6 modules):
   ```bash
   python -m http.server 8000
   ```
3. Open `http://localhost:8000` in your browser
4. Click "Random" to generate characters or customize manually

## Features

- **No Build Process**: Pure ES6 modules, no compilation needed
- **Three.js Integration**: Custom orbit controls, WebGL rendering
- **Deterministic Generation**: Seeded randomization for reproducible characters
- **JSON-Driven**: Easy to extend with new character parts
- **Interactive Controls**: Real-time customization with instant feedback
- **Export Functionality**: Save character presets and PNG snapshots

## Architecture

Built following the patterns in `.github/copilot-instructions.md` for AI-assisted development.
