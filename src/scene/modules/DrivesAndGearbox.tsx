/**
 * Withdrawal & Straightening Drives (20 drives with VFD motor, brake, coupling,
 * gearbox, cardan shaft) + High-Detail Hero Bevel-Planetary Gearbox (12/39 bevel +
 * 3 planetary stages 18/36/90 × 3 planets) with external, transparent, cutaway,
 * exploded, torque-flow, and slow-motion modes (sections 16 & 17).
 */
import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Edges } from '@react-three/drei'
import * as THREE from 'three'
import { componentOpacity, useSimStore } from '../../store/useSimStore'
import { pathPoint } from '../../sim/geometry'
import { createGearGeometry, shellMatProps, torqueColor } from '../materials'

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
  const wM = c.widthMm / 1000
  const thM = c.thicknessMm / 1000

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
      const rx = pt.x + nx * off
      const ry = pt.y + ny * off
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
          mat.color.set('#334155')
          mat.emissive.set('#000000')
          mat.emissiveIntensity = 0
        }
      }
    }
  })

  const driveZ = -(wM / 2 + 1.55)
  const cardanLen = Math.abs(driveZ) - (wM / 2 + 0.2)

  // Hero Gearbox Showcase placed cleanly at the straightener drive station (matches camera preset 'gearbox')
  const heroPos: [number, number, number] = [g.radiusM + 4.0, 0.35, -3.2]

  return (
    <group>
      {/* ALL WITHDRAWAL DRIVES (VFD Motor + Brake + Coupling + Gearbox + Cardan Shaft) */}
      {stations.map((st, i) => {
        const isSel = selectedDrive === i
        const isHelical = c.gearbox === 'helicalBevel'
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
            {/* Cardan shaft bridging spray chamber wall to gearbox output */}
            <group
              ref={(el) => {
                cardanRefs.current[i] = el
              }}
              position={[0, 0, -(wM / 2 + 0.2 + cardanLen / 2)]}
              onClick={(e) => {
                e.stopPropagation()
                setSelectedDrive(i)
                selectComponent('cardan')
              }}
            >
              <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
                <cylinderGeometry args={[0.065, 0.065, cardanLen, 10]} />
                <meshStandardMaterial
                  ref={(el) => {
                    torqueGlowRefs.current[i] = el
                  }}
                  color="#64748b"
                  metalness={0.8}
                  roughness={0.3}
                />
              </mesh>
              {/* Universal joint yokes at both ends */}
              <mesh position={[0, 0, cardanLen / 2 - 0.08]}>
                <boxGeometry args={[0.16, 0.16, 0.16]} />
                <meshStandardMaterial color="#f59e0b" metalness={0.7} roughness={0.35} />
              </mesh>
              <mesh position={[0, 0, -(cardanLen / 2 - 0.08)]}>
                <boxGeometry args={[0.16, 0.16, 0.16]} />
                <meshStandardMaterial color="#f59e0b" metalness={0.7} roughness={0.35} />
              </mesh>
            </group>

            {/* Drive station unit outside the hot zone */}
            <group position={[0, 0, driveZ]}>
              {/* Gearbox housing (cylindrical bevel-planetary OR rectangular helical-bevel) */}
              {isHelical ? (
                <mesh castShadow>
                  <boxGeometry args={[0.52, 0.42, 0.72]} />
                  <meshStandardMaterial {...shellMatProps(opDrive, isSel ? '#f97316' : '#1e3a5f', 0.6, 0.42)} />
                  {opDrive < 0.95 && <Edges color="#94a3b8" />}
                </mesh>
              ) : (
                <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
                  <cylinderGeometry args={[0.24, 0.24, 0.72, 18]} />
                  <meshStandardMaterial {...shellMatProps(opDrive, isSel ? '#f97316' : '#1e3a5f', 0.6, 0.42)} />
                  {opDrive < 0.95 && <Edges color="#94a3b8" />}
                </mesh>
              )}

              {/* Reflective heat shield facing strand */}
              <mesh position={[0, 0, 0.42]}>
                <boxGeometry args={[0.58, 0.56, 0.03]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.22} />
              </mesh>

              {/* Right-angle bevel input, elastic coupling, holding brake & finned VFD motor */}
              <group position={[0.46, 0, -0.24]}>
                {/* Elastic coupling + brake disc */}
                <mesh position={[-0.14, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.14, 0.14, 0.12, 14]} />
                  <meshStandardMaterial color="#dc2626" metalness={0.55} roughness={0.4} />
                </mesh>
                {/* VFD induction motor */}
                <mesh position={[0.24, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
                  <cylinderGeometry args={[0.18, 0.18, 0.52, 16]} />
                  <meshStandardMaterial {...shellMatProps(opDrive, isSel ? '#fb923c' : '#2563eb', 0.55, 0.4)} />
                </mesh>
                {/* Motor terminal box */}
                <mesh position={[0.22, 0.2, 0]}>
                  <boxGeometry args={[0.14, 0.1, 0.14]} />
                  <meshStandardMaterial color="#1d4ed8" metalness={0.5} roughness={0.45} />
                </mesh>
              </group>
            </group>
          </group>
        )
      })}

      {/* HERO DETAILED BEVEL-PLANETARY GEARBOX (12/39 bevel + 3 planetary stages 18/36/90 × 3 planets) */}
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
  const gearMetalCol = torqueFlow ? '#fb923c' : '#cbd5e1'
  const planetCol = torqueFlow ? '#f97316' : '#f59e0b'
  const ringCol = '#475569'

  return (
    <group
      position={position}
      onClick={(e) => {
        e.stopPropagation()
        onSelect()
      }}
    >
      {/* Heavy pedestal base frame */}
      <mesh position={[0, -0.82, 0]} castShadow>
        <boxGeometry args={[1.45, 0.22, 2.3]} />
        <meshStandardMaterial color="#1f2937" metalness={0.65} roughness={0.5} />
      </mesh>

      {/* Main Cylindrical Gearbox Housing (supports external, transparent, cutaway, exploded) */}
      <mesh position={[0, 0, -0.05 - ex * 0.45]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.72, 0.72, 1.85, 32, 1, false, 0, cutArc]} />
        <meshStandardMaterial
          {...shellMatProps(housingOpacity, '#1e3a5f', 0.62, 0.42)}
          side={gearboxView === 'section' ? THREE.DoubleSide : THREE.FrontSide}
        />
        <Edges color="#60a5fa" />
      </mesh>

      {/* Translucent Amber Oil Sump Level inside bottom of gearbox */}
      <mesh position={[0, -0.44, -0.05]}>
        <boxGeometry args={[1.02, 0.26, 1.62]} />
        <meshStandardMaterial color="#d97706" emissive="#92400e" emissiveIntensity={0.35} transparent opacity={0.42} depthWrite={false} />
      </mesh>

      {/* Optional Water Cooling Coil around outer housing */}
      {[-0.55, -0.25, 0.05, 0.35].map((z, i) => (
        <mesh key={i} position={[0, 0, z]}>
          <torusGeometry args={[0.76, 0.025, 8, 28]} />
          <meshStandardMaterial color="#38bdf8" metalness={0.5} roughness={0.35} />
        </mesh>
      ))}

      {/* Reflective Heat Shield on hot strand-facing (+Z) side */}
      <mesh position={[0, 0, 1.05 + ex * 0.8]}>
        <boxGeometry args={[1.35, 1.35, 0.04]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.92} roughness={0.18} />
      </mesh>

      {/* INPUT BEVEL STAGE (12 / 39 teeth, 90° right-angle drive from VFD motor) */}
      <group position={[0, 0, -0.78 - ex * 0.7]}>
        {/* Bevel Wheel (39 teeth, Z axis) */}
        <mesh ref={bevelWheelRef} geometry={geos.bevelWheel}>
          <meshStandardMaterial color={gearMetalCol} emissive={torqueFlow ? '#ea580c' : '#000'} emissiveIntensity={torqueFlow ? 0.5 : 0} metalness={0.82} roughness={0.28} />
        </mesh>
        {/* Bevel Pinion (12 teeth, X axis — 90° right-angle input) */}
        <group position={[0.42 + ex * 0.55, 0, -0.08]} rotation={[0, Math.PI / 2, 0]}>
          <mesh ref={bevelPinionRef} geometry={geos.bevelPinion}>
            <meshStandardMaterial color="#f59e0b" emissive={torqueFlow ? '#f97316' : '#000'} emissiveIntensity={torqueFlow ? 0.7 : 0} metalness={0.82} roughness={0.26} />
          </mesh>
          {/* Input shaft, elastic coupling, holding brake & VFD motor */}
          <mesh position={[0, 0, 0.32]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.045, 0.045, 0.65, 12]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.22} />
          </mesh>
          {/* Holding Brake */}
          <mesh position={[0, 0, 0.45]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.17, 0.17, 0.12, 18]} />
            <meshStandardMaterial color="#dc2626" metalness={0.5} roughness={0.4} />
          </mesh>
          {/* VFD Motor */}
          <mesh position={[0, 0, 0.88]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.24, 0.24, 0.62, 20]} />
            <meshStandardMaterial color="#2563eb" metalness={0.55} roughness={0.38} />
          </mesh>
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
                color={ringCol}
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
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.16, 0.16, 0.34, 20]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.88} roughness={0.22} />
        </mesh>
        {/* Heavy output flange with 6 bolt holes/bolts */}
        <mesh position={[0, 0, 0.18]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.32, 0.32, 0.07, 24]} />
          <meshStandardMaterial color={torqueFlow ? '#f97316' : '#94a3b8'} metalness={0.8} roughness={0.28} />
        </mesh>
        {/* Labyrinth shaft seal ring */}
        <mesh position={[0, 0, -0.04]}>
          <torusGeometry args={[0.2, 0.035, 8, 24]} />
          <meshStandardMaterial color="#0ea5e9" roughness={0.5} />
        </mesh>
      </group>
    </group>
  )
}
