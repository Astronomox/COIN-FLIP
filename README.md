# COIN-FLIP

A WebGL coin flip PWA. Heads or Tails, true 50/50, works offline.

![React](https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-000000?style=flat-square&logo=three.js&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-5A0FC8?style=flat-square&logo=pwa&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)

---

## What it does

- 3D coin rendered with WebGL via Three.js. Real cylinder geometry, metallic blue material, canvas-painted faces
- Physics-style flip animation: ballistic arc, 8 to 12 tumbles, cubic ease-out, damped bounce on landing
- Camera shake and particle burst on impact
- Flip by clicking the coin, hitting the button, or pressing Space
- Tracks heads/tails stats, percentage bar, and a dot trail of the last 24 flips
- Fully installable PWA. Works offline after first load

---

## Stack

- React 19
- Vite
- Three.js (WebGL renderer, geometry, lighting, shadow maps)
- vite-plugin-pwa + Workbox (service worker, offline cache, manifest)

---

## Getting Started

```bash
git clone https://github.com/Astronomox/COIN-FLIP.git
cd COIN-FLIP
pnpm install
pnpm dev
```

Production build:

```bash
pnpm build
pnpm preview
```

PWA install prompt appears in the browser on `preview` or any HTTPS deployment. Not on `dev`.

---

## Project Structure

```
src/
└── App.jsx        # Everything: Three.js scene, physics loop, UI

public/
├── pwa-192.png
├── pwa-512.png
├── pwa-512-maskable.png
└── apple-touch-icon.png

vite.config.js     # Vite + PWA plugin config
index.html         # Meta tags, theme-color, apple-touch-icon link
```

---

## Deploy

Drag the `dist/` folder to [Vercel](https://vercel.com) or [Netlify](https://netlify.com). No environment variables needed.

---

Built by [Astronomox](https://github.com/Astronomox)
