# Engineering Reference & Verified Calculation Model

This document summarizes the engineering formulas implemented in `src/sim/calc/formulas.ts`, `src/sim/calc/gearbox.ts`, and `src/sim/calc/design.ts`, together with the verified Type A reference case (1,600 × 230 mm slab at 1.4 m/min).

---

## 1. Production & Mass Balance (Sections 22 & 33)
- **Throughput:** $\dot{m} = W \cdot d \cdot v_c \cdot \rho / 1000$
  - Type A: $1.6 \times 0.23 \times 1.4 \times 7800 / 1000 = \mathbf{4.019\text{ t/min}}$ (**241.1 t/h**).
- **Ladle casting time:** $180 / 4.019 = \mathbf{44.8\text{ min}}$.
- **Tundish buffer time:** $35 / 4.019 = \mathbf{8.71\text{ min}}$.
- **Slab mass (10 m):** $10 \times 1.6 \times 0.23 \times 7.8 = \mathbf{28.70\text{ t}}$.
- **Cutting interval:** $10 / 1.4 = \mathbf{7.14\text{ min}}$.
- **Mass conservation:** At every timestep,
  $$m_{\text{ladle}} + m_{\text{tundish}} + m_{\text{strand}} + m_{\text{slabs}} + m_{\text{scrap}} = m_{\text{charged}}$$
  Verified automatically to $< 10^{-3}\text{ t}$ across steady casting, slab cutting, and cold starts.

## 2. Solidification, Liquidus & Straightening (Section 23)
- **Shell thickness:** $e(t) = K\sqrt{t}$. At mould exit ($0.8 / 1.4 = 0.571\text{ min}$, $K = 27$): $e = \mathbf{20.4\text{ mm}}$.
- **Complete solidification time:** $t_{\text{sol}} = (115 / 27)^2 = \mathbf{18.14\text{ min}}$.
- **Metallurgical length:** $L_{\text{met}} = 18.14 \times 1.4 = \mathbf{25.40\text{ m}}$.
- **Maximum casting speed (32 m supported):** $v_{\max} = 32 / 18.14 = \mathbf{1.764\text{ m/min}}$. At $1.8\text{ m/min}$, $L_{\text{met}} = \mathbf{32.65\text{ m}} > 32\text{ m}$ (overspeed alarm).
- **Straightening geometry ($L_{\text{vert}} = 2.5\text{ m}$, $R = 10\text{ m}$):**
  - Quarter-arc length $= \frac{\pi}{2}\cdot 10 = \mathbf{15.71\text{ m}}$, arc end at $s = \mathbf{18.21\text{ m}}$.
  - Shell at arc end $= \mathbf{97.4\text{ mm}}$; one-point straightening strain $= (115 - 97.4)/10000 = \mathbf{0.176\%}$.
  - Crater ends $25.40 - 18.21 = \mathbf{7.19\text{ m}}$ into the horizontal section.
- **Liquidus temperature (0.16 C, 0.20 Si, 0.80 Mn, 0.015 P, 0.008 S):**
  $$T_{\text{liq}} = 1536 - 78(0.16) - 7.6(0.20) - 4.9(0.80) - 34(0.015) - 30(0.008) = \mathbf{1517.3^\circ\text{C}}$$
  At 1,542 °C tundish temperature, superheat $= \mathbf{24.7\text{ K}}$.

## 3. Mould, Oscillation, Pressure & Nozzle (Section 24)
- **Mould heat:** Contact area $= 2(1.6 + 0.23)\cdot 0.8 = \mathbf{2.928\text{ m}^2}$; at 1.5 MW/m² → $\mathbf{4.392\text{ MW}}$.
- **Mould water $\Delta T$ (400 m³/h = 111.11 kg/s):** $4392 / (4.18 \times 111.11) = \mathbf{9.46\text{ K}}$.
- **Oscillation (6 mm total stroke, 160 cpm, 1.4 m/min):**
  - $v_{\max} = \pi \cdot 6 \cdot 160 = \mathbf{3.016\text{ m/min}}$, cycle $= \mathbf{0.375\text{ s}}$, mark pitch $= \mathbf{8.75\text{ mm}}$.
  - Negative strip time $t_N = \frac{60}{\pi \cdot 160}\arccos(1.4 / 3.016) = \mathbf{0.130\text{ s}}$.
  - If $v_c \ge v_{\max}$, the calculator cleanly displays **"No negative strip"** rather than throwing an error.
- **Ferrostatic pressure ($\rho_{\text{liq}} = 7000\text{ kg/m}^3$):**
  - At 0.8 m: **0.549 bar**; at 12.5 m: **8.584 bar**.
  - Conservative roll-pair force (0.3 m pitch × 1.6 m width): **412 kN**; 6-roll segment: **2,472 kN**; 4 cylinders × Ø 200 mm: **196.7 bar**.
- **Nozzle flow (1.0 m head, $C_d = 0.6$):** $Q = \mathbf{9.57\text{ L/s}}$, $v = \sqrt{2gh} = \mathbf{4.43\text{ m/s}}$, required opening $= \mathbf{3600\text{ mm}^2}$ ($\varnothing\ \mathbf{67.7\text{ mm}}$).
- **Spray water (0.9 L/kg):** $\mathbf{217\text{ m}^3/\text{h}}$.

## 4. Withdrawal Drives & Bevel-Planetary Gearbox (Sections 16, 17 & 25)
- **Roll speed (Ø 300 mm at 1.4 m/min):** $n_{\text{roll}} = 1.4 / (\pi \cdot 0.3) = \mathbf{1.485\text{ rpm}}$.
- **Gearbox ratio:**
  - Bevel stage: $39 / 12 = 3.25$
  - Each planetary stage (sun 18, 3 planets 36, fixed ring 90): $i_p = 1 + 90/18 = 6$
  - Total ratio: $i_{\text{total}} = 3.25 \times 6^3 = \mathbf{702}$.
- **Motor speed:** $1.485 \times 702 = \mathbf{1042.8\text{ rpm}}$ (at 1,485 rpm rated speed, casting speed reaches **1.99 m/min**).
- **Force & torque (1,200 kN across 20 drives, $\eta = 0.90$):**
  - Force per roll $= \mathbf{60\text{ kN}}$; roll torque $= 60 \times 0.15 = \mathbf{9.0\text{ kNm}}$.
  - Motor torque $= 9000 / (702 \times 0.90) = \mathbf{14.25\text{ Nm}}$; shaft power $= \mathbf{1.556\text{ kW}}$.
  - Rated 5.5 kW @ 1,485 rpm motor torque $= \mathbf{35.4\text{ Nm}}$ → torque reserve $= \mathbf{2.48\times}$.
- **Characteristic FFT frequencies (at 1,042.8 rpm):**
  - Motor 1×: **17.4 Hz** · Bevel mesh: **208.6 Hz** · Planet 1 mesh: **80.2 Hz** · Planet 2 mesh: **13.4 Hz** · Planet 3 mesh: **2.23 Hz**.

## 5. Torch Cutting, Turret & Heat Balance
- **Torch cutting (2 torches × 800 mm at 400 mm/min):** $t_{\text{cut}} = \mathbf{2.0\text{ min}}$, synchronized travel $= \mathbf{2.8\text{ m}}$.
- **Ladle turret (260 t at 5 m one-sided):** $M = \mathbf{12.75\text{ MNm}}$; 180° swing at 1 rpm $= \mathbf{30\text{ s}}$.
- **Heat balance:** $25 \times 0.8 + 270 + 0.68 \times (1517 - 900) = \mathbf{709.6\text{ kJ/kg}} \rightarrow \mathbf{47.5\text{ MW}}$ total (mould share $\approx \mathbf{9.2\%}$).
