# Industrial Continuous Casting Machine 3D Simulator

> **Educational simulator. Not for equipment selection, safety design or real caster operation.**

An interactive, browser-based 3D engineering simulator of a curved slab continuous casting machine — with special focus on **withdrawal & straightening drives** and **bevel-planetary gearboxes** — built with React, TypeScript, Three.js / React Three Fiber, Zustand, Recharts, and Tailwind CSS. Full **English & German** language switch.

---

## Key Features
- **Complete 3D Heavy Steel Plant (Type A Default + Types B–E):** Steel structure & casting platform, twin-arm ladle turret with slewing ring & emergency drive, two ladles with slide gates & shroud, tundish car with dam/weir & stopper rod or slide gate, SEN, water-cooled copper mould & powder/slag layer, servo-hydraulic or electromechanical oscillator, curved & horizontal split-roll segments with hydraulic clamping cylinders, 6-zone spray cooling, 20 withdrawal drives with cardan shafts, detailed 4-stage bevel-planetary gearbox (`i = 702`), dummy bar with storage rack, twin-torch cutting carriage, run-out roller table with individual geared motors, slab yard, hydraulic/lubrication stations, cooling water plant with elevated emergency tank, control pulpit, and scale person.
- **Coherent Fixed-Step Physics:** Single authoritative state (`DT = 0.1 s`) coupling steel mass balance, Lagrangian strand slices (`e = K·√t`), spray cooling, sinusoidal oscillation, droop-controlled multi-drive load sharing, hydraulics, and synchronized torch cutting.
- **Bevel-Planetary Gearbox Inspector:** Original 12/39 bevel + 3× (sun 18 / 3 planets 36 / fixed ring 90) planetary gearbox with external, transparent, cutaway, exploded, torque-flow, and slow-motion modes and exact Willis kinematics.
- **Transparency, Cutaways & Video Recording:** Whole-machine, per-component, and strand-shell transparency sliders, longitudinal & movable cross-section views, exploded assemblies, ladle-to-slab camera tour, and in-browser WebM video recording.
- **17 Industrial Faults & Condition Monitoring:** Live torque sharing bars, vibration waveform, FFT spectrum with motor/bevel/planetary mesh markers, oil wear trend, 3×10 mould thermocouple sticker matrix, and virtual protective responses.
- **Configurator & Engineering Academy:** Types A–E with compatibility checks, technical sales inquiry checklist for withdrawal drives, JSON export/import for hot-rolling-mill integration, 28 bilingual lessons with quizzes, and 30-term EN/DE glossary.

---

## Running Locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (default `http://127.0.0.1:5173`).

### Build & Automated Tests

```bash
npm run build      # TypeScript type-check + production bundle (GitHub Pages ready)
npm test           # Vitest numerical validation (Sections 32 & 33) + engine integration tests
npm run test:e2e   # Playwright browser smoke & visual verification
```

---

## Documentation
- [ENGINEERING.md](./ENGINEERING.md) — Verified formulas & worked reference calculations
- [SIMULATION_ASSUMPTIONS.md](./SIMULATION_ASSUMPTIONS.md) — Modeling boundaries & illustrative assumptions
- [SOURCES.md](./SOURCES.md) — Verified public industrial references vs. assumptions
- [ARCHITECTURE.md](./ARCHITECTURE.md) — Software architecture & JSON integration schema
- [USER_GUIDE.md](./USER_GUIDE.md) — Practical guide for engineers & students
- [PROGRESS.md](./PROGRESS.md) — Completed build steps & test log

---

Developed by Reza Mardani
