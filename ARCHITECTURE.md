# Software Architecture

The **Industrial Continuous Casting Machine 3D Simulator** separates physics, calculations, configuration, localization, 3D geometry, and UI into modular, reusable TypeScript packages driven by **one authoritative simulation state**.

---

## 1. Directory Layout

```text
src/
├── sim/
│   ├── calc/
│   │   ├── formulas.ts       # Pure validated engineering formulas (Sections 22–25, 33)
│   │   ├── gearbox.ts        # Multi-stage bevel/planetary/helical Willis kinematics & mesh Hz
│   │   └── design.ts         # Static design calculation bundle for calculators & configurator
│   ├── config.ts             # Caster Types A–E, steel grades, gearbox options, compatibility checks
│   ├── geometry.ts           # Strand path (vertical -> quarter arc -> horizontal), zones, roll layout
│   ├── faults.ts             # Catalogue of 17 industrial faults
│   ├── engine.ts             # Authoritative fixed-step (DT = 0.1 s) simulation & Lagrangian strand slices
│   ├── monitoring.ts         # Synthetic vibration waveform, FFT spectrum + mesh markers, oil wear trend
│   ├── io.ts                 # JSON export/import schema (ready for hot rolling mill simulator)
│   ├── components.ts         # 20 selectable 3D components, camera presets, inspection modes
│   └── __tests__/            # Automated Vitest numerical validation & engine integration tests
├── store/
│   └── useSimStore.ts        # Single authoritative Zustand store & fixed-step accumulator
├── i18n/
│   ├── translations.ts       # Complete EN/DE strings for UI, components, faults, alarms, defects, checklist
│   ├── lessons.ts            # 28 structured bilingual lessons with formulas, examples & quizzes
│   └── glossary.ts           # 30-term EN/DE metallurgical & mechanical glossary
├── scene/
│   ├── materials.ts          # Incandescent/thermal/torque colors, flicker-free shells, procedural gear generator
│   ├── CasterScene.tsx       # R3F Canvas, industrial lighting, OrbitControls, Steel Tour, MediaRecorder video
│   └── modules/              # Reusable plant sub-assemblies (Section 38)
│       ├── StructureAndAux.tsx
│       ├── LadleTurret.tsx
│       ├── TundishAndMould.tsx
│       ├── StrandAndCooling.tsx
│       ├── DrivesAndGearbox.tsx
│       └── ExitArea.tsx
└── ui/
    ├── TopBar.tsx            # Caster types, playback, transparency, video recording, camera, language
    ├── LeftPanel.tsx         # Machine tree, Configurator + Sales checklist, Academy + Glossary, Faults
    ├── RightPanel.tsx        # Inspector + Gearbox table, Calculators, HMI, Monitoring, Quality, Maintenance, About
    └── BottomPanel.tsx       # Trends, Strand Temp/Shell profile, Alarms, Interlocks, Slabs & Balance
```

---

## 2. Authoritative State & Performance Architecture
- **Fixed Timestep (`DT = 0.1 s`):** `useSimStore.advanceFrame(realDt)` accumulates elapsed frame time scaled by `timeScale` / `slowMotion` and calls `step(sim, ctx, DT)` strictly in fixed 0.1 s increments — independent of monitor refresh rate.
- **Zero-React-Overhead 3D Loop:** Inside React Three Fiber `useFrame`, all 3D meshes read `useSimStore.getState().sim` directly without triggering React re-renders. React panels update at a throttled ~8 Hz (`tick` counter).
- **Lagrangian Strand Slices:** Every 0.2 m slice integrates its own solidification history (`Δe² = K²·Δt`) and surface/core temperatures. Speed ramps and spray adjustments travel physically down the strand.
- **Instancing & Disposal:** Guide rolls, roll bearing blocks, spray nozzles, spray particles, and run-out table rollers use `THREE.InstancedMesh`. Procedural `BufferGeometry` and `ExtrudeGeometry` objects are explicitly `.dispose()`d on unmount.

---

## 3. Future Plant Integration (JSON Interface)
`exportSimulationJson` emits schema `industrial-continuous-caster-3d/v1` containing:
- Full caster `config`
- Live `production` KPIs and mass balance verification
- `energy` breakdown (total, mould, spray MW)
- Detailed `slabs` list (ID, length, width, thickness, mass, average temperature, steel grade, skew, storage status) ready to feed directly into a **Hot Rolling Mill 3D Simulator**
- Machine `condition` summary (operating state, active faults, failed drives, max gearbox oil temperature, minimum drive health)
