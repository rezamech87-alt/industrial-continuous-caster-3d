/**
 * Withdrawal & Straightening Drives (20 drives with VFD motor, brake, coupling,
 * gearbox, cardan shaft) + High-Detail Hero Bevel-Planetary Gearbox (12/39 bevel +
 * 3 planetary stages 18/36/90 × 3 planets) with external, transparent, cutaway,
 * exploded, torque-flow, and slow-motion modes (sections 16 & 17).
 */
import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { componentOpacity, useSimStore } from '../../store/useSimStore'
import { pathPoint } from '../../sim/geometry'
import { GROUND_Y, Ind, Parts, plantDims, useParts } from '../kit'
import { createGearGeometry, torqueColor } from '../materials'

export function DrivesAndGearbox() {
  const ctx = useSimStore((s) => s.ctx)
  const selectComponent = useSimStore((s) => s.selectComponent)
  const setSelectedDrive = useSimStore((s) => s.setSelectedDrive)
  const selectedDrive = useSimStore((s) => s.selectedDrive)
  const globalT = useSimStore((s) => s.globalTransparency)
  const compT = useSimStore((s) => s.componentTransparency)
  const inspectionMode = useSimStore((s) => s.inspectionMode)
  const gearboxView = useSimStore((s) => s.gearboxView)
  const gearboxSlowMo = useSimStore((s) => s.gearboxSlowMo)
  const explodeFactor = useSimStore((s) => s.explodeFactor)

  const c = ctx.cfg
  const L = ctx.layout
  const g = L.geom
  const { thM, strandHalf, driveZ, heroZ } = plantDims(ctx)

  const opDrive = componentOpacity({ globalTransparency: globalT, componentTransparency: compT }, 'drives')
  const opGearbox = componentOpacity({ globalTransparency: globalT, componentTransparency: compT }, 'gearbox')
  const isTorqueMode = inspectionMode === 'torqueFlow'

  // Pre-compute station transforms for all 20 driven rolls
  const stations = useMemo(() => {
    return L.drives.map((d) => {
      const rp = L.rolls[d.rollIndex]
      const pt = pathPoint(g, d.s)
      const nx = -pt.ty
      const ny = pt.tx
      const off = thM / 2 + rp.diameter / 2 + 0.015
      // Driven roll center (lower/outer-radius roll)
      const rx = pt.x - nx * off
      const ry = pt.y - ny * off
      return { index: d.index, rx, ry, angle: pt.angle, s: d.s }
    })
  }, [L.drives, L.rolls, g, thM])

  const cardanRefs = useRef<(THREE.Group | null)[]>([])
  const torqueGlowRefs = useRef<(THREE.MeshStandardMaterial | null)[]>([])
  const tmpCol = useMemo(() => new THREE.Color(), [])

  useFrame(() => {
    const { sim, ctx: curCtx } = useSimStore.getState()
    for (let i = 0; i < stations.length; i++) {
      const d = sim.drives[i]
      if (!d) continue
      const cg = cardanRefs.current[i]
      if (cg) cg.rotation.z = d.rollAngle
      const mat = torqueGlowRefs.current[i]
      if (mat) {
        if (isTorqueMode || d.failed) {
          const load = d.motorTorqueNm / Math.max(1, curCtx.ratedNm)
          torqueColor(load, d.failed, tmpCol)
          mat.color.copy(tmpCol)
          mat.emissive.copy(tmpCol)
          mat.emissiveIntensity = d.failed ? 1.8 : 0.6 + load * 1.4
        } else {
          mat.color.set('#8d959a')
          mat.emissive.set('#000000')
          mat.emissiveIntensity = 0
        }
      }
    }
  })

  const rollEnd = strandHalf + 0.24
  const cardanLen = Math.abs(driveZ) - 0.36 - rollEnd
  const isHelical = c.gearbox === 'helicalBevel'

  // One drive unit, shared by all stations. Output shaft along +z, motor along +x.
  const drive = useParts(
    (m) => {
      const b = m('blue')
      if (isHelical) {
        b.rbox(0, -0.02, 0, 0.5, 0.46, 0.62, 0.04)
        for (const z of [-0.2, 0, 0.2]) b.box(0, -0.02, z, 0.53, 0.42, 0.025)
      } else {
        // Planetary housing: stepped ring-gear casings with bolted flanges
        b.lathe([[0.02, -0.3], [0.2, -0.3], [0.21, -0.12], [0.25, -0.12], [0.25, -0.08], [0.215, -0.08], [0.215, 0.06], [0.25, 0.06], [0.25, 0.1], [0.2, 0.1], [0.19, 0.24], [0.12, 0.31], [0.02, 0.31]], 0, 0, 0, 'z', 32)
        m('steel').bolts(0, 0, -0.07, 0.232, 14, 'z', 0.011).bolts(0, 0, 0.11, 0.232, 14, 'z', 0.011)
      }
      b.rbox(0.12, 0, -0.2, 0.34, 0.3, 0.26, 0.04) // bevel input casing
      b.box(0, -0.24, 0, 0.5, 0.05, 0.5)
      for (const x of [-0.2, 0.2]) for (const z of [-0.2, 0.2]) m('steel').cyl(x, -0.205, z, 0.022, 0.03, 'y', 6)
      m('dark').cyl(0.32, 0, -0.24, 0.13, 0.07, 'x', 24)
      m('red').cyl(0.4, 0, -0.24, 0.155, 0.09, 'x', 24) // holding brake
      b.motor(0.72, 0, -0.24, 0.17, 0.54, 'x')
      m('dark').cyl(1.0, 0, -0.24, 0.13, 0.02, 'x', 20)
      m('dark').box(0.72, -0.2, -0.24, 0.36, 0.06, 0.32).box(0.35, -0.29, -0.12, 1.15, 0.05, 0.55)
      m('steel').cyl(0, 0, 0.36, 0.075, 0.12, 'z', 24)
      // Reflective heat shield towards the strand, with shaft opening
      const o: [number, number][] = [[-0.32, -0.26], [0.4, -0.26], [0.4, 0.34], [-0.32, 0.34]]
      const hole: [number, number][] = Array.from({ length: 16 }, (_, i) => [Math.cos(-i * 0.3927) * 0.11, Math.sin(-i * 0.3927) * 0.11])
      m('galv').extrudeZ(o, 0.012, 0, 0, 0.42, hole)
    },
    [isHelical],
  )
  const cardanJoints = useParts(
    (m) => {
      const e = cardanLen / 2
      for (const s of [-1, 1]) {
        m('machine').cyl(0, 0, s * (e - 0.02), 0.1, 0.04, 'z', 24)
        m('steel').bolts(0, 0, s * (e - 0.05), 0.08, 8, 'z', 0.01)
        for (const k of [-1, 1]) {
          m('machine').rbox(k * 0.058, 0, s * (e - 0.1), 0.034, 0.09, 0.14, 0.012)
          m('machine').rbox(0, k * 0.058, s * (e - 0.17), 0.09, 0.034, 0.14, 0.012)
        }
        m('steel').cyl(0, 0, s * (e - 0.135), 0.02, 0.16, 'x', 12).cyl(0, 0, s * (e - 0.135), 0.02, 0.16, 'y', 12)
        m('machine').cyl(0, 0, s * (e - 0.25), 0.07, 0.05, 'z', 20)
      }
      m('machine').cyl(0, 0, -cardanLen * 0.12, 0.066, cardanLen * 0.22, 'z', 20)
    },
    [cardanLen],
  )

  const heroPos: [number, number, number] = [g.radiusM + 4.0, 0.35, heroZ]

  return (
    <group>
      {/* ALL WITHDRAWAL DRIVES (VFD motor + brake + gearbox + cardan shaft) */}
      {stations.map((st, i) => {
        const isSel = selectedDrive === i
        return (
          <group
            key={st.index}
            position={[st.rx, st.ry, 0]}
            onClick={(e) => {
              e.stopPropagation()
              setSelectedDrive(i)
              selectComponent('drives')
            }}
          >
            <group
              ref={(el) => {
                cardanRefs.current[i] = el
              }}
              position={[0, 0, -(rollEnd + cardanLen / 2)]}
              onClick={(e) => {
                e.stopPropagation()
                setSelectedDrive(i)
                selectComponent('cardan')
              }}
            >
              <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
                <cylinderGeometry args={[0.052, 0.052, Math.max(0.1, cardanLen - 0.48), 20]} />
                <meshStandardMaterial
                  ref={(el) => {
                    torqueGlowRefs.current[i] = el
                  }}
                  color="#8d959a"
                  metalness={0.7}
                  roughness={0.4}
                />
              </mesh>
              <Parts parts={cardanJoints} />
            </group>
            <group position={[0, 0, driveZ]}>
              <Parts parts={drive} op={opDrive} tint={isSel ? { blue: '#f97316' } : undefined} />
            </group>
          </group>
        )
      })}

      {/* HERO GEARBOX on a display stand beside the drive line */}
      <HeroPlanetaryGearbox
        position={heroPos}
        selectedDrive={selectedDrive}
        opGearbox={opGearbox}
        gearboxView={inspectionMode === 'explodedGearbox' ? 'exploded' : gearboxView}
        explodeFactor={inspectionMode === 'explodedGearbox' ? Math.max(0.45, explodeFactor) : gearboxView === 'exploded' ? 0.75 : 0}
        slowMo={gearboxSlowMo}
        torqueFlow={isTorqueMode}
        onSelect={() => selectComponent('gearbox')}
      />
    </group>
  )
}

interface HeroProps {
  position: [number, number, number]
  selectedDrive: number
  opGearbox: number
  gearboxView: 'external' | 'transparent' | 'section' | 'exploded'
  explodeFactor: number
  slowMo: boolean
  torqueFlow: boolean
  onSelect: () => void
}

function HeroPlanetaryGearbox({
  position,
  selectedDrive,
  opGearbox,
  gearboxView,
  explodeFactor,
  slowMo,
  torqueFlow,
  onSelect,
}: HeroProps) {
  // Procedural toothed geometries (disposed on unmount)
  const geos = useMemo(() => {
    const sun = createGearGeometry(18, 0.11, 0.14, 0.045, false)
    const planet = createGearGeometry(36, 0.22, 0.135, 0.055, false)
    const ring = createGearGeometry(90, 0.55, 0.16, 0, true)
    const bevelWheel = createGearGeometry(39, 0.36, 0.09, 0.08, false)
    const bevelPinion = createGearGeometry(12, 0.11, 0.12, 0.04, false)
    return { sun, planet, ring, bevelWheel, bevelPinion }
  }, [])

  useEffect(() => {
    return () => {
      Object.values(geos).forEach((g) => g.dispose())
    }
  }, [geos])

  // Stage animation refs
  const bevelPinionRef = useRef<THREE.Mesh>(null)
  const bevelWheelRef = useRef<THREE.Mesh>(null)
  const stageRefs = useRef<
    { sun: THREE.Mesh | null; carrier: THREE.Group | null; planets: (THREE.Mesh | null)[] }[]
  >([
    { sun: null, carrier: null, planets: [null, null, null] },
    { sun: null, carrier: null, planets: [null, null, null] },
    { sun: null, carrier: null, planets: [null, null, null] },
  ])
  const outputFlangeRef = useRef<THREE.Group>(null)
  const visMotorAngleRef = useRef(0)

  useFrame((_, realDt) => {
    const { sim, paused, timeScale, slowMotion } = useSimStore.getState()
    const d = sim.drives[selectedDrive] ?? sim.drives[0]
    if (!d) return
    if (!paused && !d.failed) {
      const effScale = (slowMotion ? 0.15 : timeScale) * (slowMo ? 0.12 : 1)
      // Motor angular velocity rad/s
      const omegaMotor = (d.motorRpm * 2 * Math.PI) / 60
      visMotorAngleRef.current += omegaMotor * Math.min(0.06, realDt) * effScale
    }
    const aMotor = visMotorAngleRef.current
    const aBevelOut = aMotor / (39 / 12) // 3.25

    if (bevelPinionRef.current) bevelPinionRef.current.rotation.z = aMotor
    if (bevelWheelRef.current) bevelWheelRef.current.rotation.z = aBevelOut

    // 3 identical planetary stages: each i = 1 + 90/18 = 6; planet rel = -(sun - carrier) * (18/36)
    let aSun = aBevelOut
    for (let st = 0; st < 3; st++) {
      const aCar = aSun / 6
      const aPlanetRel = -((aSun - aCar) * (18 / 36))
      const ref = stageRefs.current[st]
      if (ref.sun) ref.sun.rotation.z = aSun
      if (ref.carrier) ref.carrier.rotation.z = aCar
      for (let p = 0; p < 3; p++) {
        const pm = ref.planets[p]
        if (pm) pm.rotation.z = aPlanetRel
      }
      aSun = aCar
    }
    if (outputFlangeRef.current) outputFlangeRef.current.rotation.z = aSun
  })

  const ex = explodeFactor
  const housingOpacity =
    gearboxView === 'external'
      ? Math.min(1, opGearbox)
      : gearboxView === 'transparent'
        ? 0.22
        : gearboxView === 'section'
          ? 0.92
          : 0.18
  const cutArc = gearboxView === 'section' ? Math.PI * 1.15 : Math.PI * 2
  const gearMetalCol = torqueFlow ? '#fb923c' : undefined
  const planetCol = torqueFlow ? '#f97316' : '#d3a552'

  const stand = useParts(
    (m) => {
      const floor = GROUND_Y - position[1]
      m('concrete').box(0.35, floor + 0.15, 0, 3, 0.3, 2.9)
      for (const z of [-0.75, 0.75]) {
        m('green').beam([-0.7, -0.9, z], [1.6, -0.9, z], 0.24, 0.2)
        for (const x of [-0.6, 1.5]) m('green').beam([x, floor + 0.3, z], [x, -1, z], 0.2, 0.2)
        m('machine').box(0, -0.74, z, 1.15, 0.08, 0.22).box(-0.38, -0.62, z, 0.05, 0.25, 0.2).box(0.38, -0.62, z, 0.05, 0.25, 0.2)
      }
      for (const x of [-0.6, 1.5]) m('green').beam([x, -1.08, -0.75], [x, -1.08, 0.75], 0.18, 0.16)
      m('yellow').box(0.35, floor + 0.31, 1.42, 3, 0.02, 0.06).box(0.35, floor + 0.31, -1.42, 3, 0.02, 0.06)
    },
    [position[1]],
  )
  // In section view, turn the opening towards the gearbox camera (up and downstream)
  const isSection = gearboxView === 'section'
  const housing = useParts(
    (m) => {
      const pts: [number, number][] = [[0.3, -0.98], [0.64, -0.98], [0.7, -0.92], [0.7, -0.6], [0.8, -0.6], [0.8, -0.5], [0.7, -0.5]]
      for (const z of [-0.13, 0.29, 0.71]) pts.push([0.7, z - 0.05], [0.8, z - 0.05], [0.8, z + 0.05], [0.7, z + 0.05])
      pts.push([0.66, 0.84], [0.3, 0.9], [0.24, 0.9], [0.24, 0.84], [0.62, 0.78], [0.65, 0.7], [0.65, -0.9], [0.3, -0.92], [0.3, -0.98])
      m('blue').lathe(pts, 0, 0, 0, 'z', 64, cutArc)
    },
    [cutArc],
  )
  const inputUnit = useParts(
    (m) => {
      // Local z runs outwards along the motor axis
      m('steel').cyl(0, 0, 0.25, 0.045, 0.5, 'z', 20)
      m('blue').lathe([[0.1, 0.24], [0.2, 0.24], [0.22, 0.4], [0.3, 0.42], [0.3, 0.47], [0.1, 0.47]], 0, 0, 0, 'z', 32)
      m('red').cyl(0, 0, 0.54, 0.24, 0.13, 'z', 32)
      m('steel').bolts(0, 0, 0.61, 0.2, 8, 'z', 0.016)
      m('blue').motor(0, 0, 1.03, 0.27, 0.78, 'z')
      m('dark').cyl(0, 0, 1.43, 0.2, 0.02, 'z', 24)
    },
    [],
  )
  const output = useParts(
    (m) => {
      m('steel').cyl(0, 0, 0, 0.16, 0.34, 'z', 32).bolts(0, 0, 0.23, 0.26, 10, 'z', 0.028)
      m('machine').cyl(0, 0, 0.18, 0.32, 0.07, 'z', 40)
      m('rubber').torus(0, 0, -0.04, 0.2, 0.035, 'z', 32)
    },
    [],
  )

  return (
    <group
      position={position}
      onClick={(e) => {
        e.stopPropagation()
        onSelect()
      }}
    >
      <Parts parts={stand} />
      {/* Cylindrical housing (external, transparent, cutaway, exploded) */}
      <group position={[0, 0, -ex * 0.45]} rotation={[0, 0, isSection ? -2.71 : 0]}>
        <Parts parts={housing} op={housingOpacity} />
      </group>

      {/* Translucent Amber Oil Sump Level inside bottom of gearbox */}
      <mesh position={[0, -0.44, -0.05]}>
        <boxGeometry args={[1.02, 0.26, 1.62]} />
        <meshStandardMaterial color="#d97706" emissive="#92400e" emissiveIntensity={0.35} transparent opacity={0.42} depthWrite={false} />
      </mesh>

      {/* Optional water cooling coil around the housing */}
      {[-0.32, -0.26, 0.05, 0.11, 0.47, 0.53].map((z) => (
        <mesh key={z} position={[0, 0, z]} rotation={[0, 0, isSection ? -4.285 : 0]}>
          <torusGeometry args={[0.725, 0.022, 10, 48, cutArc]} />
          <Ind p="copper" />
        </mesh>
      ))}

      {/* Reflective heat shield on the strand-facing side */}
      <mesh position={[0, 0, 1.12 + ex * 0.8]}>
        <ringGeometry args={[0.36, 0.86, 48]} />
        <Ind p="galv" side={THREE.DoubleSide} op={gearboxView === 'external' ? 1 : 0.35} />
      </mesh>

      {/* INPUT BEVEL STAGE (12 / 39 teeth, 90° right-angle drive from VFD motor) */}
      <group position={[0, 0, -0.78 - ex * 0.7]}>
        {/* Bevel Wheel (39 teeth, Z axis) */}
        <mesh ref={bevelWheelRef} geometry={geos.bevelWheel}>
          <Ind p="steel" color={gearMetalCol} emissive={torqueFlow ? '#ea580c' : '#000'} emissiveIntensity={torqueFlow ? 0.5 : 0} />
        </mesh>
        {/* Bevel Pinion (12 teeth, X axis — 90° right-angle input) */}
        <group position={[0.42 + ex * 0.55, 0, -0.08]} rotation={[0, Math.PI / 2, 0]}>
          <mesh ref={bevelPinionRef} geometry={geos.bevelPinion}>
            <meshStandardMaterial color="#d3a552" emissive={torqueFlow ? '#f97316' : '#000'} emissiveIntensity={torqueFlow ? 0.7 : 0} metalness={0.9} roughness={0.26} />
          </mesh>
          {/* Input shaft, coupling, holding brake and VFD motor */}
          <Parts parts={inputUnit} />
        </group>
      </group>

      {/* THREE PLANETARY STAGES IN SERIES (Sun 18, 3 Planets 36, Fixed Ring 90) */}
      {[0, 1, 2].map((stIdx) => {
        const zBase = -0.34 + stIdx * 0.42 + (stIdx - 1) * ex * 0.45
        const orbitR = 0.33 // pitchR_sun (0.11) + pitchR_planet (0.22) = 0.33 exact meshing!
        return (
          <group key={stIdx} position={[0, 0, zBase]}>
            {/* Fixed Internal Ring Gear (90 teeth) */}
            <mesh geometry={geos.ring}>
              <meshStandardMaterial
                color="#8f989e"
                metalness={0.75}
                roughness={0.35}
                transparent={gearboxView === 'transparent'}
                opacity={gearboxView === 'transparent' ? 0.45 : 1}
              />
            </mesh>
            {/* Central Sun Gear (18 teeth) */}
            <mesh
              ref={(el) => {
                stageRefs.current[stIdx].sun = el
              }}
              geometry={geos.sun}
            >
              <meshStandardMaterial
                color={torqueFlow ? '#fde047' : '#e2e8f0'}
                emissive={torqueFlow ? '#f97316' : '#000'}
                emissiveIntensity={torqueFlow ? 0.55 + stIdx * 0.2 : 0}
                metalness={0.85}
                roughness={0.22}
              />
            </mesh>
            {/* Rotating Planet Carrier with 3 Meshed Planet Gears (36 teeth each) */}
            <group
              ref={(el) => {
                stageRefs.current[stIdx].carrier = el
              }}
            >
              {[0, 1, 2].map((pIdx) => {
                const ang = (pIdx * Math.PI * 2) / 3
                const px = Math.cos(ang) * orbitR
                const py = Math.sin(ang) * orbitR
                return (
                  <group key={pIdx} position={[px, py, 0]}>
                    <mesh
                      ref={(el) => {
                        stageRefs.current[stIdx].planets[pIdx] = el
                      }}
                      geometry={geos.planet}
                    >
                      <meshStandardMaterial
                        color={planetCol}
                        emissive={torqueFlow ? '#ea580c' : '#000'}
                        emissiveIntensity={torqueFlow ? 0.45 + stIdx * 0.22 : 0}
                        metalness={0.82}
                        roughness={0.26}
                      />
                    </mesh>
                    {/* Planet needle/roller bearing pin */}
                    <mesh rotation={[Math.PI / 2, 0, 0]}>
                      <cylinderGeometry args={[0.048, 0.048, 0.2, 12]} />
                      <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.18} />
                    </mesh>
                  </group>
                )
              })}
              {/* Carrier web connecting the 3 planet pins */}
              <mesh position={[0, 0, 0.11]}>
                <torusGeometry args={[orbitR, 0.032, 8, 24]} />
                <meshStandardMaterial color="#64748b" metalness={0.7} roughness={0.35} />
              </mesh>
            </group>
          </group>
        )
      })}

      {/* OUTPUT SHAFT, ROLLER BEARING, LIP SEAL & CARDAN FLANGE */}
      <group ref={outputFlangeRef} position={[0, 0, 0.82 + ex * 0.65]}>
        <Parts parts={output} tint={torqueFlow ? { machine: '#f97316' } : undefined} />
      </group>
    </group>
  )
}
