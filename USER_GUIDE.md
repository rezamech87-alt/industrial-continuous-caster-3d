# User Guide — Industrial Continuous Casting Machine 3D Simulator

Welcome! This guide is written for mechanical engineers, maintenance engineers, sales engineers, plant personnel, and students.

---

## 1. Quick Start
- **Rotate / Pan / Zoom 3D View:** Left-drag to orbit, right-drag to pan, scroll wheel to zoom.
- **Select Any Component:** Click directly on any part of the 3D machine (or pick it in the **Machine** tree on the left) to read its function, construction, engineering importance, and live numbers in the **Inspector** panel on the right.
- **Switch Language:** Click **EN / DE** in the top-right corner at any time to switch the entire application between English and German.

## 2. Inspecting Inside the Machine (Transparency, Cutaways & Gearbox)
- **Transparent View:** Click **Transparent View** in the top bar (or drag the whole-machine, selected-component, and strand-shell sliders on the left) to make steel frames, tundish, copper mould jackets, and gearbox housings see-through while the molten steel, liquid core, rolls, and gears stay solid and keep moving.
- **Bevel-Planetary Gearbox Focus:** Choose **Planetary Gearbox** in the Camera menu (or click **Focus** inside the Inspector panel). Switch between **External**, **Transparent**, **Cutaway**, and **Exploded** views, and enable **Gearbox Slow Motion** to watch the 12/39 bevel stage and three 18/36/90 planetary stages mesh while the table displays true speeds and torques.
- **Inspection Modes (Top Bar):**
  - *Longitudinal Section* — cuts open the strand lengthwise to show shell growth and the tapering liquid crater.
  - *Strand Cross-Section* — slides a glowing slice plane to any distance `s` along the strand.
  - *Exploded Mould / Segment / Gearbox* — separates plates, cylinders, rolls, and gear stages.
  - *Torque Flow / Water Flow / Temperature Color / Maintenance Anatomy / Breakout Teaching / Slab Quality 3D*.

## 3. Running Operations, Cold Starts & Video Recording
- **Steady Casting vs. Cold Start:** The simulator launches in steady casting (Type A, 1,600 × 230 mm at 1.4 m/min). Click **Cold Start** in the top bar, then open **HMI & Ops** on the right and click **1. Set Ready → 2. Start Sequence** (set speed to **20×** in the top bar) to watch dummy-bar insertion, sealing, ladle opening, mould filling, high-torque start-up withdrawal, dummy decoupling, and torch cutting!
- **Demo Ladle Change:** Click **Demo Ladle Change** in **HMI & Ops** to watch the ladle turret rotate 180° while the tundish keeps casting continuously.
- **Record Video & Steel Tour:** Click **Steel Tour** for an automatic camera fly-through from ladle to slab yard, and click **Record Video** / **Stop Recording** to save a `.webm` video file directly from your browser.

## 4. Faults, Condition Monitoring & Configurator
- **Faults Tab (Left):** Toggle any of the 17 faults (e.g., *Sticker breakout warning*, *One withdrawal drive failed*, *Unequal load sharing*, *Planetary gear tooth damage*, *Casting speed too high*). Toggle **Virtual Protective Response** ON or OFF to compare automatic mitigation vs. unmitigated consequences.
- **Monitoring Tab (Right):** Inspect the live 20-drive torque distribution bar chart, vibration waveform, FFT spectrum (with motor 1×, bevel mesh, and planetary mesh markers), and oil wear particle trend.
- **Configurator Tab (Left):** Switch between Types A–E, adjust dimensions, drives, flow control, oscillator, and gearbox, check compatibility blocks, review the **Technical Sales Inquiry Checklist**, or export/import JSON data.

> **Reminder:** Educational simulator. Not for equipment selection, safety design or real caster operation.
