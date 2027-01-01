# Summer Existence Proof 🌻

_Interactive Summer Soundscape Experience_

## Overview

"Summer Existence Proof" (夏の存在証明) is an interactive web artwork that allows users to reconstruct their personal impressions of summer by adjusting environmental sounds. Experience and create your unique summer atmosphere through intuitive audio mixing.

## 🎵 Features

- **8 Summer Sounds** - From cicadas and waves to a festival and shaved ice
- **Real-time Audio Mixing** - Play the sounds together and adjust the volume of each one
- **Seamless Loops** - Every sound repeats without a gap
- **Responsive Design** - Works on desktop, tablet, and mobile devices

## 🚀 Live Demo

Visit the experience: [summer-soundscape.github.io](https://your-username.github.io/summer-soundscape/)

## 🛠 Tech Stack

- **Frontend**: TypeScript, HTML and CSS, without a framework
- **Audio**: Web Audio API
- **Build**: Vite+ (Vite, Oxlint, Oxfmt, tsrs, Vitest), Playwright
- **Deploy**: GitHub Pages

## 🔧 Development

### Prerequisites

- Node.js 26 (pinned in `mise.toml`)
- pnpm

### Setup

```bash
# Clone the repository
git clone https://github.com/your-username/summer-soundscape.git
cd summer-soundscape

# Install dependencies
pnpm install

# Start development server
pnpm dev
```

### Commands

```bash
pnpm dev          # Start development server
pnpm build        # Build for production
pnpm serve        # Preview production build
pnpm check        # Check formatting, lint and types
pnpm test         # Unit tests
pnpm test:e2e     # Build, then test in Chromium and WebKit
pnpm format       # Format code with Oxfmt
pnpm lint         # Lint code with Oxlint
```

## 🎨 Sounds

- **Cicadas** (蝉)
- **Waves** (波)
- **Thunderstorm** (雷雨)
- **Festival** (祭)
- **Wind chimes** (風鈴)
- **Pool** (プール)
- **Airplane** (飛行機)
- **Shaved ice** (かき氷)

## 🏗 Project Structure

```
index.html          # Page structure, including the dialogs
src/
├── main.ts         # State, rendering and events
├── audio.ts        # Playback with the Web Audio API
├── audio.test.ts   # Unit test
├── sounds.ts       # List of sounds
├── sounds/         # Audio files
├── style.css
└── logo.svg
public/             # Background photo and favicon
tests/              # Browser tests (Playwright)
```

## 🎯 Usage

1. **Play a sound** - Press its name or play button. The file loads on first play
2. **Mix your summer** - Combine sounds and adjust the volume of each with its slider
3. **Start over** - はじめから stops every sound and resets the volumes

## 🔊 Audio Technical Details

- **Format**: MP3, 128 kbps
- **Playback**: Decoded in the browser and played with the Web Audio API, all 8 sounds at once if desired
- **Looping**: Loops of up to 45 seconds, with the end crossfaded into the start

## 🎨 Design Philosophy

This project explores the relationship between sound and memory, allowing users to:

- **Reconstruct** personal summer experiences
- **Discover** new atmospheric combinations
- **Reflect** on cultural and personal associations with seasonal sounds

## 🤝 Contributing

This is an artistic research project. If you're interested in contributing or have ideas for sound additions, please open an issue or reach out.

## 📄 License

MIT License - Feel free to use this project as inspiration for your own audio experiments.

## 🙏 Credits

- **Audio Sources**: [List will be updated with actual sources]
- **Inspiration**: The universal human experience of summer nostalgia
- **Technical**: Built with modern web technologies for accessibility and performance

## 📞 Contact

Created for HCI research and artistic exploration.

---

_Experience your summer. Prove its existence through sound._
