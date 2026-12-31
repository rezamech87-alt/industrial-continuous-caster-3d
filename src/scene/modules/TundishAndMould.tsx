/**
 * Tundish Car, Tundish (cover, dam, weir, rising inclusions, stopper rod or slide gate),
 * Submerged Entry Nozzle (SEN), Water-Cooled Copper Mould (wide & narrow plates, water jackets,
 * cooling slots, mould powder/slag layer, double-roll jets, thermocouple grid, exploded mode,
 * breakout teaching tear), and Mould Oscillator (hydraulic cylinders OR electromechanical eccentric).
 */
import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { componentOpacity, useSimStore } from '../../store/useSimStore'
import { Ind, Molten, Parts, plantDims, POUR_X, useParts } from '../kit'

/** Tundish centre: the ladle pours at POUR_X, the nozzles to the mould sit at x = 0. */
const TX = -0.6

export function TundishAndMould() {
  const ctx = useSimStore((s) => s.ctx)
  const selectComponent = useSimStore((s) => s.selectComponent)
  const selected = useSimStore((s) => s.selectedComponent)
  const globalT = useSimStore((s) => s.globalTransparency)
  const compT = useSimStore((s) => s.componentTransparency)
  const inspectionMode = useSimStore((s) => s.inspectionMode)
  const explodeFactor = useSimStore((s) => s.explodeFactor)
  const oscExaggerated = useSimStore((s) => s.oscExaggerated)

  const g = ctx.layout.geom
  const c = ctx.cfg
  const d = plantDims(ctx)
  const { wM, thM, offsets: strandOffsets, tundishSpan: tundishSpanZ, deckY, deckHZ } = d
  const mouldH = c.mouldLengthM + 0.1
  const tundishY = g.meniscusY + 1.55

  const opTundish = componentOpacity({ globalTransparency: globalT, componentTransparency: compT }, 'tundish')
  const opSen = componentOpacity({ globalTransparency: globalT, componentTransparency: compT }, 'sen')
  const opMould = componentOpacity({ globalTransparency: globalT, componentTransparency: compT }, 'mould')

  const mouldGroupRef = useRef<THREE.Group>(null)
  const tundishSteelRef = useRef<THREE.Mesh>(null)
  const slagRef = useRef<THREE.Mesh>(null)
  const stopperRef = useRef<THREE.Group>(null)
  const eccShaftRef = useRef<THREE.Mesh>(null)
  const inclusionRefs = useRef<(THREE.Mesh | null)[]>([])
  const flowArrowLRef = useRef<THREE.Mesh>(null)
  const flowArrowRRef = useRef<THREE.Mesh>(null)
  const stickerSpotRef = useRef<THREE.Mesh>(null)
  const breakoutPlumeRef = useRef<THREE.Mesh>(null)

  const isExplodedMould = inspectionMode === 'explodedMould' ? Math.max(0.15, explodeFactor) : 0
  const isLongitudinal = inspectionMode === 'longitudinalSection'
  const isBreakout = inspectionMode === 'breakout'

  useFrame(() => {
    const { sim, ctx: curCtx } = useSimStore.getState()
    // 1. Mould sinusoidal oscillation (with optional 10x exaggeration)
    if (mouldGroupRef.current) {
      const strokeM = (sim.oscStroke / 1000) * (oscExaggerated ? 12 : 1.5)
      const dy = (strokeM / 2) * Math.sin(sim.oscPhase)
      mouldGroupRef.current.position.y = g.meniscusY - mouldH * 0.45 + dy
    }
    if (eccShaftRef.current) {
      eccShaftRef.current.rotation.y = sim.oscPhase
    }
    // 2. Tundish steel pool height
    if (tundishSteelRef.current) {
      const frac = Math.max(0.05, Math.min(1, sim.tundishT / (curCtx.cfg.tundishUsableT + curCtx.heelT)))
      tundishSteelRef.current.scale.y = frac
      tundishSteelRef.current.position.y = 0.14 + frac * 0.56
      tundishSteelRef.current.visible = sim.tundishT > 0.2
      if (slagRef.current) slagRef.current.position.y = 0.17 + frac * 1.085
    }
    // 3. Stopper rod / slide gate motion
    if (stopperRef.current) {
      if (curCtx.cfg.flowControl === 'stopper') {
        stopperRef.current.position.y = 0.04 + sim.stopper * 0.16
      } else {
        stopperRef.current.position.x = (1 - sim.stopper) * 0.14
      }
    }
    // 4. Floating non-metallic inclusions inside tundish
    for (let i = 0; i < inclusionRefs.current.length; i++) {
      const mesh = inclusionRefs.current[i]
      if (!mesh) continue
      const phase = ((sim.t * 0.18 + i * 0.19) % 1)
      mesh.position.x = POUR_X + 0.1 + phase * 1.6
      mesh.position.y = 0.28 + Math.pow(phase, 0.7) * 0.72 + Math.sin(phase * Math.PI * 3 + i) * 0.05
      mesh.visible = sim.tundishT > 1
    }
    // 5. Double-roll SEN flow indicator pulse
    const flowPulse = 0.5 + 0.5 * Math.sin(sim.t * 6)
    if (flowArrowLRef.current) flowArrowLRef.current.scale.setScalar(0.85 + 0.25 * flowPulse)
    if (flowArrowRRef.current) flowArrowRRef.current.scale.setScalar(0.85 + 0.25 * (1 - flowPulse))
    // 6. Sticker hot spot & breakout teaching plume
    if (stickerSpotRef.current) {
      const show = sim.sticker.active || isBreakout
      stickerSpotRef.current.visible = show
      const yOff = sim.sticker.active ? -sim.sticker.y : -0.35 - ((sim.t * 0.12) % 0.45)
      stickerSpotRef.current.position.set(thM / 2 + 0.04, mouldH * 0.45 + yOff, (sim.sticker.x - 0.5) * wM * 0.7)
    }
    if (breakoutPlumeRef.current) {
      breakoutPlumeRef.current.visible = sim.breakout || (isBreakout && !sim.protection)
    }
  })

  const span = tundishSpanZ
  const car = useParts(
    (m) => {
      // y = 0 is the tundish floor level; the deck is below
      const deck = deckY + 0.16 - tundishY
      const railY = deck + 0.12
      for (const x of [-2.85, 1.65]) {
        m('steel').box(x, deck + 0.06, 0, 0.09, 0.12, deckHZ * 2 - 0.5)
        m('orange').rbox(x, railY + 0.62, 0, 0.42, 0.5, span + 2, 0.04)
        for (const s of [-1, 1]) {
          const z = s * (span / 2 + 0.6)
          m('dark').cyl(x, railY + 0.25, z, 0.25, 0.14, 'x', 28).cyl(x, railY + 0.25, z, 0.29, 0.04, 'x', 28)
          m('orange').rbox(x, railY + 0.42, z, 0.5, 0.35, 0.75, 0.05)
          // Lift cylinder below each tundish lug
          const zl = s * (span / 2 - 0.35)
          m('dark').cyl(x, railY + 0.95, zl, 0.17, 0.5, 'y', 20)
          m('chrome').cyl(x, railY + 1.6, zl, 0.1, 0.8, 'y', 20)
          m('dark').rbox(x, 0.87, zl, 0.45, 0.1, 0.4, 0.03)
        }
        m('yellow').box(x, railY + 0.62, span / 2 + 1.005, 0.43, 0.5, 0.012).box(x, railY + 0.62, -span / 2 - 1.005, 0.43, 0.5, 0.012)
      }
      for (const s of [-1, 1]) m('orange').rbox(TX, railY + 0.62, s * (span / 2 + 0.75), 4.3, 0.4, 0.35, 0.04)
      // Travel drive
      m('blue').motor(1.65, railY + 1.05, span / 2 + 0.55, 0.16, 0.5, 'z')
      m('dark').rbox(1.65, railY + 0.98, span / 2 + 0.2, 0.3, 0.3, 0.25)
    },
    [deckY, deckHZ, span, tundishY],
  )
  const tundishShell = useParts(
    (m) => {
      const half = (y: number, inset: number) => 1.24 + 0.26 * (y / 1.35) - inset
      const outline = (y0: number, inset: number): [number, number][] => [[-half(y0, inset), y0], [half(y0, inset), y0], [half(1.35, inset), 1.35], [-half(1.35, inset), 1.35]]
      const o = m('orange')
      o.extrudeZ(outline(0, 0), span, TX, 0, 0, outline(0.05, 0.05))
      m('refractory').extrudeZ(outline(0.05, 0.05), span - 0.1, TX, 0, 0, outline(0.13, 0.14))
      for (const s of [-1, 1]) {
        o.extrudeZ(outline(0, 0), 0.05, TX, 0, s * (span / 2 - 0.025))
        m('refractory').extrudeZ(outline(0.05, 0.05), 0.1, TX, 0, s * (span / 2 - 0.1))
      }
      // Rim flange, stiffeners and lifting lugs
      for (const s of [-1, 1]) {
        o.box(TX + s * 1.56, 1.32, 0, 0.18, 0.08, span + 0.2)
        o.box(TX, 1.32, s * (span / 2 + 0.06), 3.2, 0.08, 0.14)
        const n = Math.round(span / 0.6)
        for (let i = 0; i <= n; i++) o.box(TX + s * 1.42, 0.68, -span / 2 + (span * i) / n, 0.13, 1.24, 0.04, 0, 0, -s * 0.19)
        for (const x of [-0.8, 0, 0.8]) o.box(TX + x, 0.68, s * (span / 2 + 0.05), 0.04, 1.24, 0.1)
        for (const z of [-1, 1]) {
          // Lug reaching out over the lift cylinder
          const xl = s < 0 ? -2.85 : 1.65
          o.rbox((xl + TX + s * 1.4) / 2, 1.02, z * (span / 2 - 0.35), Math.abs(xl - TX - s * 1.4) + 0.3, 0.2, 0.34, 0.03)
        }
      }
      // Overflow spout
      o.box(TX - 1.75, 1.18, span * 0.2, 0.55, 0.06, 0.4, 0, 0, 0.25)
      // Nozzle holder below every strand
      for (const z of strandOffsets) m('dark').rbox(0, -0.1, z, 0.5, 0.18, 0.4, 0.03)
    },
    [span, strandOffsets.length, strandOffsets[0]],
  )
  const covers = useParts(
    (m) => {
      // Lid panels leave slots for the shroud and stopper rods
      const n = Math.max(3, Math.round(span / 1.2))
      const w = span / n
      for (let i = 0; i < n; i++) {
        const z = -span / 2 + w * (i + 0.5)
        m('scale').rbox(TX - 1.23, 1.41, z, 0.5, 0.1, w - 0.05, 0.02)
        m('scale').rbox(-0.62, 1.41, z, 0.82, 0.1, w - 0.05, 0.02)
        m('scale').rbox(0.52, 1.41, z, 0.72, 0.1, w - 0.05, 0.02)
        if (Math.abs(z) > 0.55) m('scale').rbox(POUR_X, 1.42, z, 0.5, 0.1, w - 0.05, 0.02)
        for (const x of [TX - 1.23, -0.62, 0.55]) m('dark').torus(x, 1.48, z, 0.08, 0.016, 'x', 12)
      }
    },
    [span],
  )
  const steelPool = useParts((m) => m('steel').extrudeZ([[-1.12, -0.525], [1.12, -0.525], [1.32, 0.525], [-1.32, 0.525]], span - 0.32), [span])
  const stopper = useParts(
    (m) => {
      m('refractory').lathe([[0.01, 0], [0.05, 0.03], [0.065, 0.12], [0.065, 1.75], [0.01, 1.75]], 0, 0.05, 0, 'y', 20)
      m('steel').cyl(0, 1.95, 0, 0.03, 0.4)
      m('orange').rbox(0.55, 2.1, 0, 1.3, 0.13, 0.13, 0.02)
      m('chrome').cyl(1.12, 1.75, 0, 0.05, 0.75)
    },
    [],
  )

  // Water jacket for one wide face: x = 0 is the copper side, +x points outwards
  const jacket = useParts(
    (m) => {
      const w = wM + 0.38
      const h = mouldH * 0.94
      m('machine').rbox(0.13, 0, 0, 0.2, h, w, 0.015)
      for (const y of [-0.42, -0.14, 0.14, 0.42]) m('machine').box(0.25, y * h, 0, 0.1, 0.035, w)
      const n = Math.max(2, Math.round(w / 0.32))
      for (let i = 0; i <= n; i++) {
        const z = -w / 2 + 0.05 + ((w - 0.1) * i) / n
        m('machine').box(0.25, 0, z, 0.1, h * 0.86, 0.03)
        if (i < n) for (const y of [-0.28, 0, 0.28]) m('steel').cyl(0.245, y * h, z + (w - 0.1) / n / 2, 0.028, 0.03, 'x', 6)
      }
      // Inlet and outlet water manifolds
      for (const y of [-0.36, 0.34]) {
        m('water').cyl(0.4, y * h, 0, 0.075, w * 0.96, 'z', 18)
        for (const z of [-0.3, 0, 0.3]) m('water').cyl(0.31, y * h, z * w, 0.045, 0.2, 'x', 12)
        m('galv').cyl(0.4, y * h, w * 0.48, 0.105, 0.04, 'z', 18)
      }
    },
    [wM, mouldH],
  )
  // Narrow face support with two width-adjustment spindles; +z points outwards
  const narrow = useParts(
    (m) => {
      m('machine').rbox(0, 0, 0.09, thM + 0.02, mouldH * 0.9, 0.12, 0.012)
      for (const y of [-0.27, 0.27]) {
        m('chrome').cyl(0, y * mouldH, 0.28, 0.035, 0.3, 'z', 16)
        m('dark').rbox(0, y * mouldH, 0.5, 0.17, 0.17, 0.24, 0.03)
        m('blue').cyl(0, y * mouldH, 0.72, 0.065, 0.22, 'z', 18)
      }
    },
    [thM, mouldH],
  )

  const frameZ = d.strandHalf + 0.62
  const osc = useParts(
    (m) => {
      // y = 0 at oscillation table; hung from the platform girders
      const dark = m('dark')
      for (const s of [-1, 1]) {
        m('orange').rbox(-0.55, -0.05, s * frameZ, 2.3, 0.22, 0.24, 0.03)
        for (const y of [-0.22, -0.34]) m('steel').box(-0.75, y, s * frameZ, 1.5, 0.018, 0.16) // leaf springs
        dark.rbox(-1.62, -0.35, s * frameZ, 0.22, 0.5, 0.3, 0.03).rbox(0.2, -0.3, s * frameZ, 0.18, 0.3, 0.3, 0.03)
        dark.beam([-1.8, -0.72, s * frameZ], [0.5, -0.72, s * frameZ], 0.3, 0.24)
      }
      m('orange').rbox(-1.55, -0.05, 0, 0.3, 0.26, frameZ * 2, 0.03)
      const zEnd = d.openZ + 0.1
      dark.beam([-1.5, -1, -zEnd], [-1.5, -1, zEnd], 0.34, 0.24)
      for (const s of [-1, 1]) dark.beam([-1.5, -1, s * zEnd], [-1.5, mouldH * 0.55 - 0.2, s * zEnd], 0.22, 0.2)
    },
    [frameZ, d.openZ, mouldH],
  )
  const oscDrive = useParts(
    (m) => {
      if (c.oscillator === 'hydraulic') {
        for (const s of [-1, 1]) {
          const z = s * Math.min(0.75, frameZ - 0.35)
          m('dark').cyl(0, -0.02, z, 0.13, 0.6, 'y', 24).cyl(0, 0.28, z, 0.16, 0.06, 'y', 24).cyl(0, -0.32, z, 0.17, 0.08, 'y', 24)
          m('chrome').cyl(0, 0.42, z, 0.07, 0.3, 'y', 20)
          m('blue').rbox(-0.22, 0, z, 0.14, 0.3, 0.16, 0.02) // servo valve
          m('rubber').pipe([[-0.28, 0.08, z], [-0.5, 0.05, z], [-0.55, -0.4, z]], 0.022, 8)
          m('rubber').pipe([[-0.28, -0.06, z], [-0.44, -0.08, z], [-0.48, -0.4, z]], 0.022, 8)
        }
      } else {
        m('blue').motor(0, 0, frameZ + 0.95, 0.24, 0.75, 'z')
        m('dark').rbox(0, 0, frameZ + 0.3, 0.5, 0.5, 0.45, 0.05)
        m('red').cyl(0, 0, frameZ + 0.56, 0.15, 0.09, 'z', 20)
        for (const s of [-1, 1]) m('dark').rbox(0, 0.18, s * frameZ * 0.72, 0.16, 0.5, 0.14, 0.03)
      }
    },
    [c.oscillator, frameZ],
  )

  const opLong = (o: number, cut: number) => (isLongitudinal ? cut : o)
  const waterTint = inspectionMode === 'waterFlow' ? { water: '#0ea5e9', machine: '#5aa9cc' } : undefined

  return (
    <group>
      {/* 4. TUNDISH & TUNDISH CAR */}
      <group
        position={[0, tundishY, 0]}
        onClick={(e) => {
          e.stopPropagation()
          selectComponent('tundish')
        }}
      >
        <Parts parts={car} hl={selected === 'tundish'} />
        <Parts parts={tundishShell} op={opLong(opTundish, 0.22)} hl={selected === 'tundish'} />
        <Parts parts={covers} op={opLong(opTundish, 0.18)} />

        <mesh ref={tundishSteelRef} geometry={steelPool.steel} position={[TX, 0.65, 0]}>
          <Molten />
        </mesh>
        <mesh ref={slagRef} position={[TX, 1.18, 0]}>
          <boxGeometry args={[2.56, 0.05, tundishSpanZ - 0.34]} />
          <meshStandardMaterial color="#5a4a42" roughness={0.95} emissive="#ff5a10" emissiveIntensity={0.35} />
        </mesh>

        {/* Refractory weir (from top) and dam (from bottom) between pouring point and nozzles */}
        <mesh position={[-0.78, 0.85, 0]}>
          <boxGeometry args={[0.12, 0.72, tundishSpanZ - 0.36]} />
          <Ind p="refractory" />
        </mesh>
        <mesh position={[-0.42, 0.38, 0]}>
          <boxGeometry args={[0.12, 0.56, tundishSpanZ - 0.36]} />
          <Ind p="refractory" />
        </mesh>

        {/* Non-metallic inclusions rising into the slag */}
        {Array.from({ length: 6 }).map((_, i) => (
          <mesh
            key={i}
            ref={(el) => {
              inclusionRefs.current[i] = el
            }}
            position={[0, 0.5, (i - 2.5) * 0.4]}
          >
            <sphereGeometry args={[0.055, 8, 8]} />
            <meshStandardMaterial color="#fef08a" emissive="#facc15" emissiveIntensity={1.2} />
          </mesh>
        ))}

        {/* Stopper rod OR slide gate for each strand */}
        <group ref={stopperRef}>
          {strandOffsets.map((zOff, i) =>
            c.flowControl === 'stopper' ? (
              <group key={i} position={[0, 0, zOff]}>
                <Parts parts={stopper} />
              </group>
            ) : (
              <mesh key={i} position={[0, -0.22, zOff]} castShadow>
                <boxGeometry args={[0.62, 0.07, 0.34]} />
                <Ind p="red" />
              </mesh>
            ),
          )}
        </group>
      </group>

      {/* 5. SUBMERGED ENTRY NOZZLE (SEN) */}
      <group
        onClick={(e) => {
          e.stopPropagation()
          selectComponent('sen')
        }}
      >
        {strandOffsets.map((zOff, i) => (
          <group key={i} position={[0, g.meniscusY + 0.55, zOff]}>
            <mesh position={[0, 0.06, 0]} castShadow>
              <cylinderGeometry args={[0.095, 0.08, 1.57, 24]} />
              <Ind p="refractory" color="#aeb0ae" op={opSen} hl={selected === 'sen'} />
            </mesh>
            {/* Zirconia slag band at the meniscus */}
            <mesh position={[0, -0.52, 0]}>
              <cylinderGeometry args={[0.092, 0.092, 0.22, 24]} />
              <Ind p="refractory" color="#e9e4d8" />
            </mesh>
            {/* Double-roll flow indicators inside the upper mould */}
            <mesh ref={i === 0 ? flowArrowLRef : undefined} position={[0, -0.68, wM * 0.22]} rotation={[Math.PI / 3, 0, 0]}>
              <coneGeometry args={[0.055, 0.22, 10]} />
              <meshStandardMaterial color="#fde047" emissive="#f97316" emissiveIntensity={1.5} />
            </mesh>
            <mesh ref={i === 0 ? flowArrowRRef : undefined} position={[0, -0.68, -wM * 0.22]} rotation={[-Math.PI / 3, 0, 0]}>
              <coneGeometry args={[0.055, 0.22, 10]} />
              <meshStandardMaterial color="#fde047" emissive="#f97316" emissiveIntensity={1.5} />
            </mesh>
          </group>
        ))}
      </group>

      {/* 6 & 7. WATER-COOLED COPPER MOULD + MOULD POWDER/SLAG + THERMOCOUPLES */}
      <group
        ref={mouldGroupRef}
        position={[0, g.meniscusY - mouldH * 0.45, 0]}
        onClick={(e) => {
          e.stopPropagation()
          selectComponent('mould')
        }}
      >
        {strandOffsets.map((zOff, idx) => {
          const ex = isExplodedMould * 0.65
          return (
            <group key={idx} position={[0, 0, zOff]}>
              {/* Wide copper plates and their water jackets (front +X, back -X) */}
              {[1, -1].map((s) => (
                <group key={s} rotation={[0, s > 0 ? 0 : Math.PI, 0]}>
                  <mesh position={[thM / 2 + 0.035 + ex, 0, 0]} castShadow>
                    <boxGeometry args={[0.06, mouldH, wM + 0.16]} />
                    <Ind p="copper" op={s > 0 ? opLong(opMould, 0.15) : opMould} hl={selected === 'mould'} />
                  </mesh>
                  <group position={[thM / 2 + 0.07 + ex * 2, 0, 0]}>
                    <Parts parts={jacket} op={s > 0 ? opLong(opMould, 0.12) : opMould} tint={waterTint} hl={selected === 'mould'} />
                  </group>
                </group>
              ))}

              {/* Tapered narrow copper plates with adjustment spindles (+Z and -Z) */}
              {[1, -1].map((s) => (
                <group key={s} rotation={[0, s > 0 ? 0 : Math.PI, 0]}>
                  <group position={[0, 0, wM / 2 + 0.035 + ex]} rotation={[0.015, 0, 0]}>
                    <mesh castShadow>
                      <boxGeometry args={[thM + 0.0, mouldH, 0.06]} />
                      <Ind p="copper" op={s > 0 ? opLong(opMould, 0.15) : opMould} />
                    </mesh>
                    {strandOffsets.length === 1 && (
                      <group position={[0, 0, ex * 0.8]}>
                        <Parts parts={narrow} op={s > 0 ? opLong(opMould, 0.15) : opMould} />
                      </group>
                    )}
                  </group>
                </group>
              ))}

              {/* Mould powder (dark granular top) & molten slag film */}
              <mesh position={[0, mouldH * 0.46, 0]}>
                <boxGeometry args={[thM * 0.96, 0.04, wM * 0.96]} />
                <meshStandardMaterial color="#4a4644" roughness={0.95} emissive="#ff4a08" emissiveIntensity={0.25} />
              </mesh>
              <mesh position={[0, mouldH * 0.42, 0]}>
                <boxGeometry args={[thM * 0.97, 0.03, wM * 0.97]} />
                <meshStandardMaterial color="#fbbf24" emissive="#ff8a1e" emissiveIntensity={1.6} roughness={0.3} />
              </mesh>

              {/* Thermocouple heads on the wide copper plate (3 rows x 5 visual pins) */}
              {idx === 0 &&
                [0.28, 0.08, -0.12].map((ry, r) =>
                  [-0.6, -0.3, 0, 0.3, 0.6].map((rz, k) => (
                    <mesh key={`${r}-${k}`} position={[thM / 2 + 0.07 + ex, ry, rz * (wM * 0.65)]}>
                      <sphereGeometry args={[0.025, 8, 8]} />
                      <meshStandardMaterial color={isBreakout ? '#ef4444' : '#38bdf8'} emissive={isBreakout ? '#ef4444' : '#0284c7'} emissiveIntensity={1.1} />
                    </mesh>
                  )),
                )}

              {/* Sticker thermal spot (sticker fault or breakout teaching view) */}
              {idx === 0 && (
                <mesh ref={stickerSpotRef} visible={false}>
                  <sphereGeometry args={[0.11, 14, 14]} />
                  <meshStandardMaterial color="#fef08a" emissive="#ef4444" emissiveIntensity={2.6} />
                </mesh>
              )}
            </group>
          )
        })}

        {/* Breakout teaching visual below the mould */}
        <mesh ref={breakoutPlumeRef} position={[thM / 2 + 0.14, -mouldH * 0.65, 0]} visible={false}>
          <coneGeometry args={[0.24, 0.65, 14]} />
          <meshStandardMaterial color="#fde047" emissive="#ff5500" emissiveIntensity={2.8} transparent opacity={0.9} />
        </mesh>
      </group>

      {/* 8. MOULD OSCILLATOR (hydraulic cylinders OR electromechanical eccentric drive) */}
      <group
        position={[0, g.meniscusY - mouldH * 0.55, 0]}
        onClick={(e) => {
          e.stopPropagation()
          selectComponent('oscillator')
        }}
      >
        <Parts parts={osc} hl={selected === 'oscillator'} />
        <group position={[-1.5, -0.55, 0]}>
          <Parts parts={oscDrive} hl={selected === 'oscillator'} />
          {c.oscillator === 'electromechanical' && (
            <group rotation={[Math.PI / 2, 0, 0]}>
              <mesh ref={eccShaftRef} castShadow>
                <cylinderGeometry args={[0.09, 0.09, frameZ * 1.9, 20]} />
                <Ind p="steel" />
              </mesh>
            </group>
          )}
        </group>
      </group>
    </group>
  )
}
