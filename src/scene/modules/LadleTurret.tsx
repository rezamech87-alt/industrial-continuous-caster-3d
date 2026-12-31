/**
 * Ladle turret (pedestal, slewing bearing with gear ring, main + emergency drive, two forked arms
 * with lift cylinders) and two steel ladles (shell, refractory lining, live steel level, slide gate,
 * shroud). Driven by the authoritative `sim.turretAngle`, `sim.ladles` and `sim.ladleFlowTMin`.
 */
import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { componentOpacity, useSimStore } from '../../store/useSimStore'
import { ARM_R, GROUND_Y, Ind, Molten, Parts, plantDims, TURRET_X, useParts } from '../kit'
import { createGearGeometry } from '../materials'

export function LadleTurret() {
  const ctx = useSimStore((s) => s.ctx)
  const selectComponent = useSimStore((s) => s.selectComponent)
  const selected = useSimStore((s) => s.selectedComponent)
  const globalT = useSimStore((s) => s.globalTransparency)
  const compT = useSimStore((s) => s.componentTransparency)

  const { deckY } = plantDims(ctx)
  const ladleBaseY = deckY + 4.35

  const rotorRef = useRef<THREE.Group>(null)
  const steelRefs = useRef<(THREE.Group | null)[]>([])
  const shroudRefs = useRef<(THREE.Group | null)[]>([])
  const gateRefs = useRef<(THREE.Mesh | null)[]>([])
  const streamRef = useRef<THREE.Mesh>(null)

  const opLadle = componentOpacity({ globalTransparency: globalT, componentTransparency: compT }, 'ladle')

  useFrame(() => {
    const { sim, ctx: curCtx } = useSimStore.getState()
    if (rotorRef.current) rotorRef.current.rotation.y = THREE.MathUtils.degToRad(sim.turretAngle)
    const maxT = Math.max(1, curCtx.cfg.ladleT)
    for (let i = 0; i < 2; i++) {
      const m = steelRefs.current[i]
      if (m) {
        m.scale.y = Math.max(0.02, Math.min(1, sim.ladles[i].steelT / maxT))
        m.visible = sim.ladles[i].steelT > 0.5
      }
      // The shroud is fitted only while the ladle stands in casting position
      const sh = shroudRefs.current[i]
      if (sh) sh.visible = sim.ladleOnTundish === i && sim.turretRpm === 0
      const gm = gateRefs.current[i]
      if (gm) gm.position.x = 0.12 + (sim.ladleOnTundish === i ? sim.ladleGate : 0) * 0.22
    }
    if (streamRef.current) {
      streamRef.current.visible = sim.ladleFlowTMin > 0.05 && sim.turretRpm === 0
      const pulse = 0.92 + 0.14 * Math.sin(sim.t * 14)
      streamRef.current.scale.set(pulse, 1, pulse)
    }
  })

  const base = useParts(
    (m) => {
      const h = deckY + 2.7 - GROUND_Y
      m('concrete').cyl(0, GROUND_Y + 0.35, 0, 2.7, 0.7, 'y', 40)
      m('green').lathe([[2.2, 0.7], [2.2, 0.85], [1.75, 0.95], [1.5, 2], [1.45, h - 1], [1.85, h - 0.15], [1.95, h - 0.15], [1.95, h], [0.5, h]], 0, GROUND_Y, 0, 'y', 44)
      // Vertical stiffeners, head and foot bolting
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2
        m('green').box(Math.cos(a) * 1.72, GROUND_Y + 1.35, Math.sin(a) * 1.72, 0.5, 1, 0.05, 0, -a, 0)
        m('green').box(Math.cos(a) * 1.66, GROUND_Y + h - 0.55, Math.sin(a) * 1.66, 0.42, 0.8, 0.05, 0, -a, 0)
      }
      m('steel').bolts(0, GROUND_Y + 0.88, 0, 2.05, 24, 'y', 0.05)
      m('steel').cyl(0, deckY + 2.76, 0, 1.92, 0.12, 'y', 48)
      m('galv').ladder(-1.72, 0, GROUND_Y + 0.7, deckY + 2.5)
      // Main slewing drive: motor, brake, planetary gearbox
      m('green').box(2.25, deckY + 2.05, 0.6, 1.1, 0.08, 0.9)
      m('dark').cyl(2.4, deckY + 1.55, 0.6, 0.3, 0.9, 'y', 24).cyl(2.4, deckY + 1.95, 0.6, 0.38, 0.1, 'y', 24)
      m('steel').cyl(2.4, deckY + 2.4, 0.6, 0.1, 0.6)
      m('red').cyl(2.4, deckY + 1.02, 0.6, 0.24, 0.14, 'y', 20)
      m('blue').cyl(2.4, deckY + 0.6, 0.6, 0.25, 0.7, 'y', 24)
      for (let i = 0; i < 20; i++) m('blue').box(2.4 + Math.cos(i * 0.314) * 0.26, deckY + 0.62, 0.6 + Math.sin(i * 0.314) * 0.26, 0.05, 0.6, 0.012, 0, -i * 0.314, 0)
      // Emergency drive (air motor) on the other side
      m('green').box(-2.1, deckY + 2.05, 1.1, 1.1, 0.08, 0.8)
      m('red').cyl(-2.2, deckY + 1.6, 1.1, 0.24, 0.8, 'y', 20).rbox(-2.2, deckY + 1.1, 1.1, 0.42, 0.34, 0.42)
      m('steel').cyl(-2.2, deckY + 2.4, 1.1, 0.1, 0.6)
    },
    [deckY],
  )
  const gear = useMemo(() => createGearGeometry(110, 2.02, 0.2, 1.6), [])
  useEffect(() => () => gear.dispose(), [gear])

  // Rotor: y = 0 at ladle base level. Forks carry the ladle trunnions at y = 2.25.
  const rotor = useParts(
    (m) => {
      const o = m('orange')
      o.cyl(0, -1.3, 0, 1.95, 0.3, 'y', 44)
      o.lathe([[1.75, -1.15], [1.5, -0.6], [1.45, 1.6], [1.55, 1.75], [0.02, 1.75]], 0, 0, 0, 'y', 40)
      m('steel').bolts(0, -1.12, 0, 1.85, 28, 'y', 0.045)
      for (const s of [-1, 1]) {
        // Cross head and two fork beams per arm, tapering to the tip, clear of the ladle shell
        o.rbox(s * 1.75, 0.55, 0, 0.9, 1.9, 4.5, 0.06)
        for (const z of [-2.12, 2.12]) {
          const x0 = 1.4
          const x1 = ARM_R + 0.75
          const outline: [number, number][] = [[x0, -0.4], [x1, 0.85], [x1, 1.5], [x0, 1.5]]
          o.extrudeZ(s > 0 ? outline : outline.map(([x, y]) => [-x, y]), 0.34, 0, 0, z)
          for (const x of [2.5, 3.4, 4.3]) o.box(s * x, 1.02 - (x < 3 ? 0.2 : 0.05), z + Math.sign(z) * 0.19, 0.05, x < 3 ? 1.2 : 0.8, 0.06)
          // Lift cylinder, load cell and trunnion saddle
          m('dark').cyl(s * ARM_R, 1.15, z, 0.2, 0.75, 'y', 20)
          m('chrome').cyl(s * ARM_R, 1.68, z, 0.13, 0.36, 'y', 20)
          m('dark').rbox(s * ARM_R, 1.9, z, 0.75, 0.16, 0.42, 0.03)
          m('dark').box(s * ARM_R - 0.32, 2.12, z, 0.14, 0.4, 0.4).box(s * ARM_R + 0.32, 2.12, z, 0.14, 0.4, 0.4)
          m('galv').pipe([[s * 1.6, 1.58, z], [s * (ARM_R - 0.35), 1.58, z], [s * (ARM_R - 0.35), 1.2, z]], 0.03, 6)
        }
      }
      // Top platform and cover manipulator mast
      m('grey').cyl(0, 1.8, 0, 1.7, 0.06, 'y', 32)
      m('yellow').torus(0, 2.9, 0, 1.65, 0.025).torus(0, 2.4, 0, 1.65, 0.02)
      for (let i = 0; i < 12; i++) m('yellow').rod([Math.cos(i * 0.5236) * 1.65, 1.8, Math.sin(i * 0.5236) * 1.65], [Math.cos(i * 0.5236) * 1.65, 2.9, Math.sin(i * 0.5236) * 1.65], 0.022, 6)
      m('dark').cyl(0, 3.2, 0, 0.28, 2.8, 'y', 20)
      m('dark').beam([0, 4.7, 0], [ARM_R, 4.7, 0], 0.32, 0.2)
      m('dark').rod([ARM_R, 4.7, 0], [ARM_R, 4.15, 0], 0.06)
    },
    [],
  )
  const lid = useParts(
    (m) => {
      m('scale').lathe([[1.72, 3.74], [1.72, 3.86], [1.3, 4.05], [0.02, 4.18]], 0, 0, 0, 'y', 36)
      for (let i = 0; i < 6; i++) m('scale').box(Math.cos(i * 1.047) * 0.85, 4.12, Math.sin(i * 1.047) * 0.85, 1.4, 0.09, 0.05, 0, -i * 1.047, 0)
    },
    [],
  )
  const ladle = useParts(
    (m) => {
      const l = m('ladle')
      l.lathe([[0.02, -0.02], [1.38, -0.02], [1.44, 0.06], [1.67, 3.66], [1.8, 3.66], [1.8, 3.74], [1.55, 3.74]], 0, 0, 0, 'y', 48)
      m('refractory').lathe([[1.55, 3.74], [1.46, 3.7], [1.27, 0.24], [0.02, 0.24]], 0, 0, 0, 'y', 48)
      // Stiffening belts and vertical ribs
      for (const y of [0.55, 1.75, 2.7]) {
        const r = 1.44 + (0.23 * (y - 0.06)) / 3.6
        l.lathe([[r, y - 0.1], [r + 0.13, y - 0.08], [r + 0.13, y + 0.08], [r, y + 0.1]], 0, 0, 0, 'y', 48)
      }
      for (let i = 0; i < 16; i++) {
        const a = ((i + 0.5) / 16) * Math.PI * 2
        l.box(Math.cos(a) * 1.6, 2.2, Math.sin(a) * 1.6, 0.1, 0.85, 0.04, 0, -a, 0)
      }
      // Trunnions with forged blocks
      for (const s of [-1, 1]) {
        l.rbox(0, 2.25, s * 1.68, 0.95, 1.05, 0.22, 0.05)
        m('steel').cyl(0, 2.25, s * 2.02, 0.21, 0.72, 'z', 24)
        m('dark').cyl(0, 2.25, s * 2.38, 0.29, 0.07, 'z', 24)
        l.box(s * 0.95, -0.16, 0.75, 0.2, 0.32, 0.2).box(s * 0.95, -0.16, -0.75, 0.2, 0.32, 0.2)
      }
      // Slide gate frame with cylinder, collector nozzle
      m('dark').rbox(0, -0.12, 0, 0.95, 0.2, 0.62, 0.03).cyl(0.95, -0.14, 0, 0.09, 0.75, 'x', 16)
      m('steel').cyl(0.55, -0.14, 0, 0.04, 0.3, 'x', 12)
      m('refractory').cyl(0, -0.34, 0, 0.13, 0.28, 'y', 20)
    },
    [],
  )

  return (
    <group position={[TURRET_X, 0, 0]}>
      <group
        onClick={(e) => {
          e.stopPropagation()
          selectComponent('turret')
        }}
      >
        <Parts parts={base} hl={selected === 'turret'} />
        <mesh geometry={gear} position={[0, deckY + 2.92, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <Ind p="steel" />
        </mesh>
      </group>

      <group ref={rotorRef} position={[0, ladleBaseY, 0]}>
        <group
          onClick={(e) => {
            e.stopPropagation()
            selectComponent('turret')
          }}
        >
          <Parts parts={rotor} hl={selected === 'turret'} />
        </group>

        {/* Index 0 at +ARM_R (over the tundish when turretAngle = 0), index 1 at -ARM_R */}
        {[0, 1].map((idx) => (
          <group
            key={idx}
            position={[idx === 0 ? ARM_R : -ARM_R, 0.05, 0]}
            onClick={(e) => {
              e.stopPropagation()
              selectComponent('ladle')
            }}
          >
            <Parts parts={ladle} op={opLadle} hl={selected === 'ladle'} />
            {idx === 0 && <Parts parts={lid} op={opLadle} />}
            {/* Steel bath; scaled from the ladle floor. Slag crust floats on top. */}
            <group position={[0, 0.25, 0]}>
              <group
                ref={(el) => {
                  steelRefs.current[idx] = el
                }}
              >
                <mesh position={[0, 1.45, 0]}>
                  <cylinderGeometry args={[1.41, 1.25, 2.9, 32]} />
                  <Molten />
                </mesh>
              </group>
            </group>
            <mesh
              ref={(el) => {
                gateRefs.current[idx] = el
              }}
              position={[0.12, -0.24, 0]}
              castShadow
            >
              <boxGeometry args={[0.7, 0.08, 0.42]} />
              <Ind p="red" />
            </mesh>
            <group
              ref={(el) => {
                shroudRefs.current[idx] = el
              }}
            >
              <mesh position={[0, -1.3, 0]} castShadow>
                <cylinderGeometry args={[0.15, 0.13, 1.75, 20]} />
                <Ind p="refractory" op={opLadle} />
              </mesh>
              <mesh position={[0, -0.5, 0]}>
                <cylinderGeometry args={[0.2, 0.2, 0.12, 20]} />
                <Ind p="dark" />
              </mesh>
            </group>
          </group>
        ))}
      </group>

      {/* Steel stream from the ladle in casting position into the tundish */}
      <mesh ref={streamRef} position={[ARM_R, ladleBaseY - 1.45, 0]}>
        <cylinderGeometry args={[0.075, 0.065, 1.9, 14]} />
        <Molten glow={3.5} />
      </mesh>
    </group>
  )
}
