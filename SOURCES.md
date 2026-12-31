# Technical Sources & Verification Boundary

This simulator is an independent educational tool. All component labels inside the 3D application and UI are generic with no manufacturer logos or proprietary order codes. This document separates **general verified industrial principles** (from public steelmaking and drive engineering literature) from **illustrative educational assumptions** created specifically for this simulator.

---

## 1. Verified Public Technical Domains & Reference Organizations

Publicly available educational and technical materials from the following organizations and associations inform the physical concepts modeled in this simulator:

### Continuous Casting Machines & Steelmaking Process
- **SMS group**, **Primetals Technologies**, **Danieli** — curved-mould / vertical-bending slab caster architectures, modular crane-exchangeable segments, hydraulic servo oscillators, multi-point straightening, soft reduction, dummy bar systems, twin-torch cutting carriages, and ladle turrets.
- **worldsteel (World Steel Association)** & **Steel Institute VDEh (Stahlinstitut VDEh)** — global continuous casting share (>96 % of crude steel), solidification square-root law ($e = K\sqrt{t}$), empirical liquidus temperature correlations, steelmaking mass/energy balances, and slab quality metallurgy (peritectic shrinkage, low-ductility trough 700–900 °C).

### Gearboxes, Couplings & Drive Technology
- **FLENDER**, **SEW-EURODRIVE**, **RENK** — right-angle bevel-planetary and helical-bevel industrial drive configurations for heavy low-speed high-torque mill/caster applications, planetary torque splitting across 3 planets, thermal dissipation, splash/flood lubrication at low speeds, labyrinth sealing against steam/scale, and individual geared motors on run-out roller tables.
- **Innomotics**, **Siemens**, **ABB** — VFD-fed induction motors for multi-drive withdrawal & straightening rolls, speed-droop torque load sharing across mechanically coupled rolls, holding brakes, forced ventilation (IC416) at low speed, and condition monitoring fundamentals.

### Hydraulics, Lubrication & Bearings
- **Bosch Rexroth**, **HYDAC** — fire-resistant hydraulic fluids (HFC/HFD) in meltshop/caster environments, segment hydraulic clamping cylinders, nitrogen accumulators, servo-hydraulic mould oscillation, and hydraulic filtration/cleanliness (ISO 4406).
- **SKF**, **Schaeffler** — spherical roller bearings in hot roll chocks, grease central lubrication under water/scale exposure, turret slewing bearings under overturning moment, and vibration / oil-wear monitoring challenges at very low rotational speeds (~1–2 rpm).

### Refractories, Flow Control & Spray Cooling
- **Vesuvius**, **RHI Magnesita** — ladle slide gates, argon-sealed ladle shrouds, tundish refractory linings, dams and weirs for inclusion flotation, stopper rods vs. tundish slide gates, submerged entry nozzles (SEN) with zirconia slag bands, and alumina clogging mechanisms.
- **Lechler** — hydraulic water spray nozzles vs. pneumatic air-mist nozzles for secondary cooling zones, turndown ratios, and corner overcooling mitigation.

### 3D surfaces, lighting and appearance
- **Poly Haven** (https://polyhaven.com, all CC0 / public domain), resized and combined in `src/assets/env/`: `industrial_workshop_foundry` (hall reflections), `damaged_concrete_floor`, `concrete_floor_worn_001`, `rusty_metal_02`, `box_profile_metal_sheet`.
- **Wikimedia Commons**, category "Continuous casting" (https://commons.wikimedia.org/wiki/Category:Continuous_casting) - plant photos used only as a visual reference for colours, steelwork and slab appearance. No photo is included in the simulator.
- The 3D machine is an original visual concept for teaching. Its steelwork, supports and drives are not structurally calculated and must not be used for manufacture.

---

## 2. Strictly Verified Formulas vs. Illustrative Assumptions

| Topic | Verified Physics / Standard Engineering Basis | Illustrative Assumption in This Simulator |
|---|---|---|
| Throughput & Mass Balance | Exact conservation of mass ($W \cdot d \cdot v_c \cdot \rho$) | Constant solid density 7,800 kg/m³ and liquid density 7,000 kg/m³ |
| Shell Solidification | Parabolic solidification $e = K\sqrt{t}$ | Constant nominal $K$ per caster type (e.g., 27 mm/min⁰·⁵ for Type A) adjusted ±12 % with spray flow |
| Liquidus Temperature | Empirical alloy correlation ($1536 - 78\text{C} - 7.6\text{Si} - 4.9\text{Mn} - 34\text{P} - 30\text{S}$) | Valid for low-to-medium carbon structural steels; not a CALPHAD phase model |
| Mould Heat & Oscillation | Energy conservation $\Delta T = Q/(c_p \dot{m})$; sinusoidal kinematics $v_{\max}=\pi s f$, $t_N = \frac{60}{\pi f}\arccos(v_c/v_{\max})$ | Uniform average heat flux (1.5 MW/m² nominal) over effective mould area |
| Ferrostatic Pressure | Exact hydrostatics $p = \rho_{\text{liq}} g h$ | Roll-pair force ignores shell stiffness (conservative upper bound) |
| Straightening Strain | Geometric one-point unbending formula $(d/2 - e)/R$ | Real modern slab casters use multi-point continuous straightening |
| Gearbox Kinematics | Exact Willis planetary equation $i = 1 + Z_r/Z_s$ and gear mesh frequency equations | Original non-OEM tooth counts: bevel 12/39, three planetary stages 18/36/90 ($i = 702$); illustrative $\eta = 0.90$ |
| Withdrawal Force & Load Sharing | Rigid torque balance $T_{\text{roll}} = F \cdot r$, linear VFD speed droop | Illustrative 1,200 kN total withdrawal force across 20 drives; dummy-bar start factor 1.6× |
| Condition Monitoring Signals | True characteristic frequencies (1× motor, bevel mesh, planetary stage 1/2/3 mesh) | Synthetic educational waveform amplitudes & iron wear curves coupled to selected faults |

> **Educational Notice:** No OEM catalogue dimensions, proprietary thermal ratings, bearing life calculations, or order codes are reproduced or invented. See `SIMULATION_ASSUMPTIONS.md` for full details.
