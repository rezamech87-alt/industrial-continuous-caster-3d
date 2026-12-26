# Simulation Assumptions & Modeling Boundaries

> **Educational simulator. Not for equipment selection, safety design or real caster operation.**

This document transparently records every engineering simplification and illustrative assumption used in the **Industrial Continuous Casting Machine 3D Simulator**.

---

## 1. Geometry & Machine Types (Types A–E)
- **Coordinate System:** Horizontal casting direction = $+X$, vertical upward = $+Y$, strand width = $Z$. The horizontal pass line lies at $Y = 0$; meniscus height is $Y = L_{\text{vert}} + R$.
- **Type A (Default Slab Caster):** 1 strand, 1,600 × 230 mm, 2.5 m vertical section, 10.0 m quarter-circle radius, 32.0 m supported length, 0.8 m effective mould length, 20 driven rolls (Ø 300 mm), 180 t ladle, 35 t usable tundish steel, 10 m slab length.
- **Types B–E:** Representative educational dimensions, strand counts, radii, supported lengths, speeds, and $K$-factors chosen to contrast billets (6× 150×150 mm), blooms (4× 300×250 mm), rounds (4× Ø 200 mm), and thin slabs (1× 1,500×60 mm).
- **Compatibility Blocks:** Thin-slab funnel moulds (Type E) block tundish slide gates; minimum machine radius is enforced at $R \ge 30 \times \text{thickness}$; supported length must be at least $L_{\text{vert}} + \frac{\pi}{2}R$.

## 2. Solidification & Thermal Model
- **Lagrangian Strand Slices:** The strand is discretized into slices every 0.2 m. Each slice carries its own squared shell thickness $e^2$, surface temperature $T_s$, center temperature $T_c$, and residence age. Speed changes therefore travel naturally through the machine.
- **Simplified Spray Cooling:** Six zones compute an illustrative surface heat transfer coefficient $h = (150 + 350 \cdot \text{flux}^{0.55}) \cdot f_{\text{airMist}}$. Surface temperature relaxes toward a 1D conductive-convective equilibrium across the solid shell ($k_{\text{steel}} = 30\text{ W/mK}$).
- **Corner Temperature:** Approximated from zone surface temperature minus a nozzle-dependent corner drop (smaller for air-mist than hydraulic water nozzles). Used strictly as an educational warning for the 700–900 °C low-ductility trough.
- **Heat Balance Reference:** Uses $c_{p,\text{liq}} = 0.8\text{ kJ/kgK}$, latent heat $270\text{ kJ/kg}$, $c_{p,\text{sol}} = 0.68\text{ kJ/kgK}$, and 900 °C reference discharge temperature.

## 3. Withdrawal Drives & Bevel-Planetary Gearbox
- **Original Gearbox Design:** Input bevel stage 12/39 ($i = 3.25$) followed by three identical planetary stages with sun $Z_s = 18$, three planets $Z_p = 36$, and fixed internal ring $Z_r = 90$ ($i = 6$ each), giving exact total ratio $i = 702$ and assumed overall efficiency $\eta = 0.90$.
- **Alternative Helical-Bevel Gearbox:** Illustrative 4-stage bevel + 3 helical stages ($i \approx 647$, $\eta = 0.92$).
- **Load Sharing:** Linear VFD speed-droop redistribution (default 5 % droop) with an iterative 150 % motor torque limit clamp and small 0.6 Nm no-load drag torque.
- **Dummy Bar Start:** Withdrawal resistance scales by 1.6× while the dummy bar head is attached to demonstrate peak start-up torque demand.
- **Gearbox Oil Temperature:** First-order thermal lag driven by ambient temperature, radiant proximity, gear power loss $(1-\eta)P$, and active faults.

## 4. Hydraulics, Interlocks & Faults
- **Clamping Force:** Roll-pair force conservatively ignores shell bending resistance ($F = p \cdot \text{pitch} \cdot W$). Each slab segment has 6 roll pairs clamped by four Ø 200 mm hydraulic cylinders fed at 250 bar nominal.
- **Interlocks & Virtual Protection:** Purely educational PLC-style logic demonstrating why plants slow down for stickers, low mould water, overspeed, or hot oil. Never a substitute for SIL-rated safety engineering.
- **Condition Monitoring:** Waveforms, FFT amplitudes, and 240-hour iron wear trends are synthetic signals anchored to exact mathematical mesh frequencies (`motor 1×`, `bevel mesh`, `planet 1/2/3 mesh`) so engineers can see how gear/cardan/oil faults appear in spectra.
