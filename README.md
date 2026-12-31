<div align="center">

# ⚡ PIXEL PULSE RUSH
### *Neon 8-Bit Chiptune Arcade Rhythm Game × YouTube Playables SDK × Apple Liquid Glass × TypeSafe™ System One AI*

[![Play Live on GitHub Pages](https://img.shields.io/badge/PLAY_LIVE-GitHub_Pages-22c55e?style=for-the-badge&logo=github&logoColor=white)](https://rrkpublisher56955.github.io/Pixel-Pulse-Rush/)
[![YouTube Playables SDK](https://img.shields.io/badge/YouTube_Playables-SDK_v1_Ready-FF0000?style=for-the-badge&logo=youtube&logoColor=white)](https://developers.google.com/youtube/gaming/playables)
[![React 19](https://img.shields.io/badge/React-19.2-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8.0-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![TailwindCSS v4](https://img.shields.io/badge/Tailwind_CSS-v4.2-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![TanStack Router](https://img.shields.io/badge/TanStack_Router-v1.170-FF4154?style=for-the-badge&logo=tanstack&logoColor=white)](https://tanstack.com/router)
[![Apple Design](https://img.shields.io/badge/Apple_Design-Liquid_Glass-0071E3?style=for-the-badge&logo=apple&logoColor=white)](https://developer.apple.com/design/)
[![TypeSafe AI](https://img.shields.io/badge/TypeSafe™_AI-System_One_Jev-8A2BE2?style=for-the-badge)](https://typesafe.ai)

<br/>

## 🕹️ [▶ PLAY LIVE ON GITHUB PAGES NOW](https://rrkpublisher56955.github.io/Pixel-Pulse-Rush/) 🕹️

<p align="center">
  <b>Pixel Pulse Rush</b> is an ultra-fast 4-lane <b>arcade rhythm game</b> built for <b>YouTube Playables</b> and the open web—featuring procedural Web Audio chiptune synthesis, Apple's <b>Liquid Glass design system</b>, a tactile <b>4-lane arcade push-button deck</b>, beat timing drift correction, cloud save retry telemetry, and real-time cognitive rhythm evaluation powered by <b>TypeSafe™ System One models</b>.
</p>

[🚀 Play Live](https://rrkpublisher56955.github.io/Pixel-Pulse-Rush/) • [📺 YouTube Playables SDK](#-youtube-playables-sdk-integration) • [🎮 Controls](#-gameplay--controls) • [🕹️ Arcade Cabinet](#-physical-arcade-push-button-deck--cabinet) • [🌌 8K VFX Engine](#-8k-ultra-realistic-graphics-engine--vfx) • [🧠 TypeSafe AI](#-typesafe-ai-system-one-architecture) • [🛠️ Getting Started](#-getting-started)

---

</div>

<br/>

## 🌟 Highlights

- **📺 YouTube Playables SDK v1 Certified Architecture**: Loads `https://www.youtube.com/game_api/v1` before all game modules, signals `firstFrameReady()` → `gameReady()` in strict order, synchronizes audio/pause/resume/language/cloud-save/leaderboards/ads, and degrades gracefully outside Playables.
- **🕹️ Dedicated Arcade Game Viewport**: Zero browser scrolling (`overflow: hidden`), one-tap fullscreen arcade mode, multi-touch pinch/zoom suppression, and zero-latency pointer input.
- **🎮 Physical 4-Lane Arcade Push-Button Deck**: Tactile mechanical push buttons (`D`, `F`, `J`, `K`) beneath each lane with spring plunge animations, neon LED underglow, and haptic vibration feedback.
- **🔊 Procedural Audio & UI Sound FX**: 100% Web Audio API chiptune melody, bass, and percussion synthesis with real-time 32-band FFT aurora waveform and synchronized UI sound effects.
- **💎 Apple Liquid Glass Aesthetic**: Multi-layered frosted glass vibrancy (`backdrop-blur-32px saturate-200%`), hairline specular reflections, and iOS-style segmented difficulty controls.
- **🌌 8K Canvas Graphics Engine**: Multi-pass laser voltage hitline, 3D cylindrical note capsules with glass specular sheens, gravity-driven particle sparks, and shockwave ripples.
- **🧠 TypeSafe™ System One Intelligence**: Evaluates timing jitter, panic spirals, and flow state across `Score`, `Noul`, and `Choice` primitives.
- **⏱️ Beat Timing Drift Correction**: Reconciles Web Audio clock drift after tab or Playables pause events so notes never desync on resume.
- **📊 Cloud Save Retry & Diagnostics**: Full-jitter exponential backoff queue, cross-session retry analytics, and one-tap debug JSON export (` ` ` key or `?debug=1`).

---

## 📺 YouTube Playables SDK Integration

Every required and recommended [YouTube Playables SDK](https://developers.google.com/youtube/gaming/playables/reference/sdk) hook is implemented in [`src/lib/ytgame.ts`](src/lib/ytgame.ts), [`src/routes/__root.tsx`](src/routes/__root.tsx), [`scripts/export-static.mjs`](scripts/export-static.mjs), and [`src/components/PixelPulseRush.tsx`](src/components/PixelPulseRush.tsx):

| Category | SDK API | Implementation in Pixel Pulse Rush |
| :--- | :--- | :--- |
| **SDK Script Order** | `<script src="https://www.youtube.com/game_api/v1">` | Injected at the top of `<head>` **before** any modulepreload or game script; verified automatically by `npm run export:static`. |
| **Lifecycle** | `ytgame.game.firstFrameReady()` & `gameReady()` | Idempotent once-guards; `firstFrameReady()` fires on initial canvas frame paint, followed strictly by `gameReady()` when the interactive menu renders. |
| **Environment** | `ytgame.IN_PLAYABLES_ENV` & `ytgame.SDK_VERSION` | Forked behavior for cloud saves, ads, and diagnostics; runs cleanly as a no-op locally and on GitHub Pages. |
| **Audio Sync** | `ytgame.system.isAudioEnabled()` & `onAudioEnabledChange()` | Initializes and dynamically updates **both** the chiptune `AudioContext` master gain and UI SFX context immediately when YouTube toggles sound. |
| **Pause / Resume** | `ytgame.system.onPause()` & `onResume()` | Coordinated with `document.visibilitychange`; mutes audio, pauses gameplay/calibration, persists high scores before eviction, and applies drift correction on resume. |
| **Cloud Save** | `ytgame.game.loadData()` & `saveData()` | Versioned JSON envelope (`v2`) with v1 migration, UTF-16 well-formedness & 3 MiB limit validation, and full-jitter exponential backoff retry queue. |
| **Locale** | `ytgame.system.getLanguage()` | Fetches BCP-47 tag on startup and `onResume` for `document.documentElement.lang` and `Intl.NumberFormat` score formatting (never stored in cloud save). |
| **Leaderboards** | `ytgame.engagement.sendScore({ value })` | Reports clamped safe-integer overall high score (`0 .. Number.MAX_SAFE_INTEGER`) aligned with in-game personal bests. |
| **Health Telemetry** | `ytgame.health.logError()` & `logWarning()` | Reports uncaught errors, unhandled rejections, and cloud-save/ad warnings when inside Playables. |
| **Monetization** | `ytgame.ads.requestInterstitialAd()` & `requestRewardedAd()` | Interstitials gated to natural breakpoints (90s cooldown, once per run); opt-in rewarded ad (`score-bonus-500`) grants `+500 PTS` on Game Over with audio gating. |
| **Content Deep-Link** | `ytgame.engagement.openYTContent()` | Typed wrapper supporting `ContentType.VIDEO` and `ContentType.PLAYABLE`. |

### CSP & Relative Asset Compliance
- All asset and icon references in static builds use relative paths (`./assets/...`, `./favicon.ico`) so the bundle runs identically on GitHub Pages subpaths (`/Pixel-Pulse-Rush/`) and inside the YouTube Playables sandboxed iframe.
- Zero `alert()`, `prompt()`, or unapproved outbound network fetches; all gameplay, audio synthesis, and TypeSafe evaluation run 100% client-side.

---

## 🕹️ Physical Arcade Push-Button Deck & Cabinet

```
┌─────────────────────────────────────────────────────────────┐
│                 ARCADE TOP HUD (Apple Glass)                │
│  [🎮] PIXEL PULSE RUSH · 130 BPM    SCORE 12,850 · 24x [⛶]   │
├─────────────────────────────────────────────────────────────┤
│  LANE 1 (Pink) │ LANE 2 (Cyan) │ LANE 3 (Yellow)│LANE 4(Grn)│
│                │               │                │           │
│   ╭────────╮   │               │                │           │
│   │ 3D NOTE│ ◄─┼─ Cylindrical Gradient + Specular Glass Sheen│
│   ╰────────╯   │               │   ╭────────╮   │           │
│                │               │   │ 3D NOTE│   │           │
│   ✦ * ˚ ✦      │               │   ╰────────╯   │           │
│ (Embers/Sparks)│               │                │           │
├────────────────┴───────────────┴────────────────┴───────────┤
│ ═══════════════ LASER VOLTAGE HITLINE ══════════════════════│
│    [ 10px Soft Aura ] + [ 3px Beam ] + [ 1px Razor Core ]    │
│            ◎ Shockwave Luminous Expanding Ripples            │
├─────────────────────────────────────────────────────────────┤
│  ▲ Audio-Reactive Luminescent Aurora Waveform (FFT Bins)   │
└─────────────────────────────────────────────────────────────┘
┌──────────────┬──────────────┬──────────────┬────────────────┐
│   [ D ]      │   [ F ]      │   [ J ]      │    [ K ]       │
│  LANE 1 PINK │ LANE 2 CYAN  │ LANE 3 YELLOW│  LANE 4 GREEN  │
│ (LED DECK)   │ (LED DECK)   │ (LED DECK)   │  (LED DECK)    │
└──────────────┴──────────────┴──────────────┴────────────────┘
```

---

## 🌌 8K Ultra-Realistic Graphics Engine & VFX

- **3D Cylindrical Note Capsules**: Rounded capsules with overhead specular highlight, saturated neon core, and pulsing bloom.
- **Multi-Pass Laser Voltage Hitline**: 10px ambient aura + 3px electric beam + 1px razor core with interactive lane receptor flashes.
- **Particle Physics & Shockwaves**: Gravity-affected sparks (`vy += 0.14`, drag `0.97`), expanding elliptical ripples, and 28-spark firework bursts every 10x combo.
- **32-Band FFT Aurora Wave**: Real-time frequency-reactive Bezier wave rendered behind the lane highway.

---

## 🧠 TypeSafe™ System One Architecture

```mermaid
flowchart TD
    subgraph Client ["Game Runtime & Telemetry"]
        A["Lane Taps & Key Presses (D, F, J, K)"] --> B["Timing Offset Calculation Δt (ms)"]
        B --> C["Telemetry Window Buffer (Jitter, Streak, Bias)"]
    end

    subgraph TypeSafe ["TypeSafe™ System One Evaluation Engine"]
        C --> D{"State Packaging"}
        D --> E1["Score Primitive: Rhythm Precision Grade (1 to 4)"]
        D --> E2["Noul Primitive: Is Panic Spiral? (0.0 .. 1.0)"]
        D --> E3["Noul Primitive: Flow State Active? (0.0 .. 1.0)"]
        D --> E4["Choice Primitive: Player Archetype"]
        D --> E5["Choice Primitive: Adaptive Routing Action"]
    end

    subgraph Interventions ["Adaptive Runtime Routing"]
        E5 -->|"throttle_recovery"| R1["Tempo Cushion · Recovery Guidance"]
        E5 -->|"tempo_boost"| R2["Tempo Accelerate · Flow Harmonics"]
        E5 -->|"fever_rush"| R3["Neon Fever Burst"]
        E5 -->|"maintain_groove"| R4["Cadence Harmonized"]
    end
```

---

## 🎮 Gameplay & Controls

| Input | Desktop | Mobile / Touch | Action |
| :---: | :---: | :---: | :--- |
| **Lane 1** | <kbd>D</kbd> | Tap Lane 1 / Push Button | Hit pink lane notes |
| **Lane 2** | <kbd>F</kbd> | Tap Lane 2 / Push Button | Hit cyan lane notes |
| **Lane 3** | <kbd>J</kbd> | Tap Lane 3 / Push Button | Hit yellow lane notes |
| **Lane 4** | <kbd>K</kbd> | Tap Lane 4 / Push Button | Hit green lane notes |
| **Start / Restart** | <kbd>SPACE</kbd> | Press Start Button | Launch procedural track run |
| **Pause / Resume** | <kbd>ESC</kbd> or <kbd>P</kbd> | Tap Pause Button | Toggle game pause |
| **Fullscreen** | <kbd>F11</kbd> | Tap ⛶ Icon in Top HUD | Toggle Fullscreen Arcade Cabinet |
| **Debug Overlay** | <kbd>`</kbd> (Backtick) | `?debug=1` query param | SDK status, cloud queue, analytics & JSON export |

### Audio Latency Calibration
Tap **CALIBRATE** on the start screen and tap along to 8 metronome beats to measure and persist your hardware audio offset (`-150ms` to `+150ms`).

---

## 📁 Repository Structure

```text
Pixel-Pulse-Rush/
├── public/favicon.ico                      # Game icon
├── scripts/export-static.mjs               # Static export + Playables SDK <head> order verifier
├── src/
│   ├── components/
│   │   ├── PixelPulseRush.tsx              # Game loop, 8K canvas, push-button deck, SDK lifecycle
│   │   └── TypeSafeNeuralInspector.tsx     # TypeSafe System One evaluation drawer
│   ├── lib/
│   │   ├── ytgame.ts                       # Full YouTube Playables SDK v1 wrapper
│   │   ├── cloud-save-analytics.ts         # Cross-session retry telemetry & ring buffer
│   │   ├── typesafe-ai-routing.ts          # Rhythm telemetry & cognitive evaluation
│   │   └── lovable-error-reporting.ts      # Error boundary helper
│   ├── routes/
│   │   ├── __root.tsx                      # Root HTML shell with YouTube Playables SDK
│   │   └── index.tsx                       # Entry route
│   ├── router.tsx                          # TanStack Router with dynamic GitHub Pages basepath
│   └── styles.css                          # Apple Liquid Glass & arcade cabinet CSS
└── .github/workflows/deploy.yml            # Auto-deploy dist/ to gh-pages on push to main
```

---

## 🚀 Live GitHub Pages & Playables Testing

- **Live Play URL:** [https://rrkpublisher56955.github.io/Pixel-Pulse-Rush/](https://rrkpublisher56955.github.io/Pixel-Pulse-Rush/)
- **Automated CI:** Every push to `main` runs `.github/workflows/deploy.yml` (`npm run build && npm run export:static`) and deploys `dist/` to `gh-pages`.
- **Playables Test Suite:** Use the [YouTube Playables Test Suite](https://developers.google.com/youtube/gaming/playables/test_suite) with either a zip of `dist/` or the local server URL (`http://localhost:4173`) to validate SDK lifecycle, audio mute, pause/resume, cloud save, and ads.

---

## 🛠️ Getting Started

```bash
# Clone repository
git clone https://github.com/rrkpublisher56955/Pixel-Pulse-Rush.git
cd Pixel-Pulse-Rush

# Install dependencies
npm install --legacy-peer-deps

# Start local dev server
npm run dev

# Build and generate static Playables / GitHub Pages bundle in dist/
npm run deploy

# Preview the exported static bundle locally
npx vite preview --outDir dist
```

---

## 📜 License & Credits

Built by [rrkpublisher56955](https://github.com/rrkpublisher56955) · Powered by **YouTube Playables SDK v1**, **React 19**, **TanStack Router**, **Tailwind CSS v4**, and the **Web Audio API**.
