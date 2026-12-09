# Terrace-Sluice Clepsydra

A **10-level** 2D hydraulic simulation puzzle game built with **HTML5 Canvas**, **CSS3**, and **Vanilla JavaScript**.

In hillside paddy sluices, you meter bamboo-and-brass **drip siphons**, rotate **45° bronze mirror baffles**, counter dynamic monsoon **obstacles**, and open **wooden sluice gates** at exact Clepsydra target levels before rising **monsoon runoff pressure** breaches the embankments.

---

## Features

- **10 Distinct Progressive Levels**: Each level introduces a new hydraulic layout, objective, and obstacle combination—escalating from calm training terraces to **Level 10: The Ultimate Monsoon**.
- **Graph-Driven Hydraulic Simulation (`WaterPhysics.js`)**: Delta-time-based flow propagation across interconnected stone and wooden channels, dynamic water pressure (`kPa`), rainfall accumulation, channel blockages, reverse currents, moving barriers, vessel leaks, and water-budget accounting.
- **45° Rotating Mirror Panels**: Astrolabe-mounted mirrors rotate exactly `45°` per toggle (`0°`–`315°`) to reroute active streams, featuring gear cooldowns and temporary mechanical jams in advanced stages.
- **10 Progressive Obstacles (`ObstacleManager.js`)**: Blocked channels, broken sluice gates, leaking vessels, sudden monsoon runoff gusts, water-pressure surges, moving flood barriers, mirror malfunctions, overflowing side channels, reverse-flow currents, and limited gate activations.
- **Progression & Star Ratings (`ProgressionManager.js`, `ScoreManager.js`)**: Sequential level unlocking, `localStorage` persistence for best scores & 1–3 star ratings, total completion percentage, and unique completion messages per level.
- **Advanced Color-Coded HUD**: Displays Level, Difficulty, Timer, Score & Star preview, Dynamic Pressure, Rainfall Intensity, all Vessel meters (`1`–`5`), Flow Rate, Mirror angles, Gate statuses, Active Obstacles, and Runoff Pressure with Green/Yellow/Orange/Red warning states.
- **Procedural Web Audio SFX**: Synthesized hydraulic and mechanical sound effects with a mute toggle (`M`).

---

## 10-Level Campaign Overview

| # | Level Name | Difficulty | Key Mechanics & Obstacles |
| --- | --- | --- | --- |
| 1 | Water Flow Training | Easy | 1 source, 1 siphon, 1 vessel (`70% ± 7%`), 1 gate, guided tutorial |
| 2 | Dual Water Channels | Medium | 2 channels, 2 targets (`65%`, `80%`), 3 mirrors, monsoon gusts, Relief Gate |
| 3 | Rotating Mirror Challenge | Medium-Hard | 3 chained mirrors, ordered gate sequence (`#1 → #2`), pressure surges |
| 4 | Monsoon Pressure | Hard | Lower vessel capacity (`88`), dual relief gates, vessel leaks, side overflow |
| 5 | Split-Terrace Challenge | Hard | 3 parallel lanes & terrace heights, moving flood barrier |
| 6 | Reverse Flow Challenge | Very Hard | Periodic reverse-flow cross-currents, strict 3-gate sequence, jammed gates |
| 7 | Storm and Flood | Very Hard | Fluctuating storm rainfall, channel debris blockages, mirror malfunctions |
| 8 | Precision Engineering | Extreme | 4 simultaneous targets (`±3.5%`), limited gate activations (`3` uses), moving barrier |
| 9 | Master Sluice System | Extreme | 5 connected sections, independent capacities (`76–86`), multi-failure cascades |
| 10 | **THE ULTIMATE MONSOON** | Legendary | 5 targets (`±3%`), 6 rotating mirrors, tiered sequence, all 10 obstacle types |

---

## Gameplay Controls

### Keyboard
| Key | Action |
| --- | --- |
| `TAB` / `Shift+TAB` | Cycle between interactive components |
| `←` `↑` `→` `↓` | Navigate spatially between selectable components |
| `SPACE` | Open or close the selected sluice gate |
| `E` | Rotate the selected mirror switch by `+45°` |
| `ENTER` | Activate selected object (Gate / Mirror / Siphon) |
| `ESC` | Pause or resume the game |
| `R` | Restart the current level |
| `M` | Mute / unmute sound effects |

### Mouse & Touch
- **Click / Tap Mirror Switch**: Rotate mirror by `+45°` (or free a jammed mirror)
- **Click / Tap Sluice Gate**: Open or close gate (or repair a jammed gate)
- **Click / Tap Siphon**: Cycle drip rate (`LOW` → `MED` → `HIGH`)
- **Click / Tap Vessel**: Patch active leaks or focus its associated sluice gate
- **Click / Tap Blocked Channel**: Clear debris blockage

---

## Project Structure

```text
terrace-sluice-clepsydra/
├── .gitignore
├── index.html
├── style.css
├── README.md
├── vercel.json
├── assets/
│   ├── images/
│   │   └── emblem.svg
│   └── audio/
│       └── .gitkeep
└── src/
    ├── main.js
    ├── game.js
    ├── renderer.js
    ├── physics.js
    ├── water.js
    ├── controls.js
    ├── levels.js
    ├── ui.js
    ├── audio.js
    ├── entities/
    │   ├── Gate.js
    │   ├── Mirror.js
    │   ├── Vessel.js
    │   └── Siphon.js
    └── systems/
        ├── DifficultyManager.js
        ├── LevelManager.js
        ├── ObstacleManager.js
        ├── ProgressionManager.js
        ├── ScoreManager.js
        └── WaterPhysics.js
```

---

## Running Locally

Because the project uses native ES Modules (`<script type="module">`), serve the directory over a local HTTP server:

```bash
# Option 1: Python 3
python -m http.server 8080

# Option 2: Node.js (npx serve)
npx serve -l 8080 .
```

Then open `http://localhost:8080` in your browser.

---

## GitHub Setup

```bash
git init
git add .
git commit -m "Upgrade Terrace-Sluice Clepsydra to 10-level simulation campaign"
git branch -M main
git remote add origin https://github.com/<your-username>/terrace-sluice-clepsydra.git
git push -u origin main
```

---

## Deployment

### Deploy to Vercel (GitHub Integration or CLI)
1. Push this repository to GitHub.
2. In [Vercel](https://vercel.com), click **Add New Project** and import `terrace-sluice-clepsydra`.
3. Keep Framework Preset as **Other** (no build command required, output directory `.`).
4. Click **Deploy** (or run `npx vercel --prod`).

### Deploy to Render (Static Site)
1. Push the repository to GitHub.
2. In Render Dashboard, select **New +** → **Static Site** and connect `terrace-sluice-clepsydra`.
3. Set **Build Command** to *(blank)* and **Publish Directory** to `.`.
4. Click **Create Static Site**.
