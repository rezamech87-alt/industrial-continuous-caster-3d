/**
 * Exit Area:
 * 15. Dummy Bar (articulated chain, claw head, overhead parking rack)
 * 16. Torch Cutting Machine (traveling carriage, clamps, twin oxy-fuel torches & flames)
 * 17. Run-Out Roller Table (instanced rolls + individual compact geared motors)
 * 18. Cut Slabs, Marking station & Slab Yard stack
 * 21. 3D Slab Quality Defect showcase section (when inspectionMode === 'slabQuality')
 */
import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Edges } from '@react-three/drei'
import * as THREE from 'three'
import { componentOpacity, useSimStore, type DefectId } from '../../store/useSimStore'
import { pathPoint } from '../../sim/geometry'
import { CASTER_TYPES } from '../../sim/config'
import { shellMatProps, steelColor } from '../materials'

export function ExitArea() {
  const ctx = useSimStore((s) => s.ctx)
  const selectComponent = useSimStore((s) => s.selectComponent)
  const selected = useSimStore((s) => s.selectedComponent)
  const globalT = useSimStore((s) => s.globalTransparency)
  const compT = useSimStore((s) => s.componentTransparency)
  const inspectionMode = useSimStore((s) => s.inspectionMode)
  const selectedDefect = useSimStore((s) => s.selectedDefect)
  const tick = useSimStore((s) => s.tick) // subscribe for slab array additions

  const c = ctx.cfg
  const L = ctx.layout
  const g = L.geom
  const tSpec = CASTER_TYPES[c.type]
  const wM = c.widthMm / 1000
  const thM = tSpec.shape === 'round' ? wM : c.thicknessMm / 1000

  const opCutter = componentOpacity({ globalTransparency: globalT, componentTransparency: compT }, 'cutter')

  const cutterRef = useRef<THREE.Group>(null)
  const torchLRef = useRef<THREE.Group>(null)
  const torchRRef = useRef<THREE.Group>(null)
  const flameLRef = useRef<THREE.Mesh>(null)
  const flameRRef = useRef<THREE.Mesh>(null)
  const dummyHeadRef = useRef<THREE.Group>(null)
  const tableRollInstRef = useRef<THREE.InstancedMesh>(null)
  const slabMeshRefs = useRef<(THREE.Mesh | null)[]>([])

  // Run-out table rollers from supportedLengthM to runoutEndS
  const tableRolls = useMemo(() => {
    const arr: number[] = []
    for (let s = c.supportedLengthM + 0.8; s <= L.runoutEndS; s += 1.2) {
      arr.push(g.radiusM + (s - g.arcEndS))
    }
    return arr
  }, [c.supportedLengthM, L.runoutEndS, g])

  const dummyObj = useMemo(() => new THREE.Object3D(), [])
  const tmpCol = useMemo(() => new THREE.Color(), [])
  const tableSpinRef = useRef(0)

  // Initial static placement of table rolls
  useEffect(() => {
    if (!tableRollInstRef.current) return
    tableRolls.forEach((x, i) => {
      dummyObj.position.set(x, -(thM / 2 + 0.17), 0)
      dummyObj.rotation.set(Math.PI / 2, 0, 0)
      dummyObj.scale.set(0.16, wM + 0.45, 0.16)
      dummyObj.updateMatrix()
      tableRollInstRef.current!.setMatrixAt(i, dummyObj.matrix)
    })
    tableRollInstRef.current.instanceMatrix.needsUpdate = true
  }, [tableRolls, thM, wM, dummyObj])

  useFrame((_, realDt) => {
    const { sim, ctx: curCtx, paused, timeScale, slowMotion } = useSimStore.getState()
    const gCur = curCtx.layout.geom
    const cutterX = gCur.radiusM + (sim.cutter.pos - gCur.arcEndS)

    // 1. Torch cutting carriage & twin torches
    if (cutterRef.current) {
      cutterRef.current.position.x = cutterX
    }
    const cutting = sim.cutter.state === 'clamped'
    const prog = cutting ? Math.min(1, sim.cutter.progress) : 0
    if (torchLRef.current) {
      const zL = sim.cutter.torches === 2 ? (wM / 2 + 0.15) * (1 - prog) : (wM / 2 + 0.15) - prog * (wM + 0.3)
      torchLRef.current.position.z = zL
    }
    if (torchRRef.current) {
      const zR = -(wM / 2 + 0.15) * (1 - prog)
      torchRRef.current.position.z = sim.cutter.torches === 2 ? zR : -(wM / 2 + 0.25)
    }
    if (flameLRef.current) flameLRef.current.visible = cutting
    if (flameRRef.current) flameRRef.current.visible = cutting && sim.cutter.torches === 2

    // 2. Dummy bar head along strand path OR parked overhead
    if (dummyHeadRef.current) {
      if (sim.dummy.state === 'parked') {
        const parkX = gCur.radiusM + (curCtx.layout.dummyParkS - gCur.arcEndS)
        dummyHeadRef.current.position.set(parkX, 2.35, 0)
        dummyHeadRef.current.rotation.set(0, 0, Math.PI / 2)
      } else {
        const pt = pathPoint(gCur, sim.dummy.headS)
        dummyHeadRef.current.position.set(pt.x, pt.y, 0)
        dummyHeadRef.current.rotation.set(0, 0, pt.angle)
      }
    }

    // 3. Spin run-out table rollers
    if (!paused && tableRollInstRef.current) {
      const effScale = slowMotion ? 0.15 : timeScale
      tableSpinRef.current += (15 / 60 / 0.16) * Math.min(0.06, realDt) * effScale
      tableRolls.forEach((x, i) => {
        dummyObj.position.set(x, -(thM / 2 + 0.17), 0)
        dummyObj.rotation.set(Math.PI / 2, 0, 0)
        dummyObj.rotateY(tableSpinRef.current)
        dummyObj.scale.set(0.16, wM + 0.45, 0.16)
        dummyObj.updateMatrix()
        tableRollInstRef.current!.setMatrixAt(i, dummyObj.matrix)
      })
      tableRollInstRef.current.instanceMatrix.needsUpdate = true
    }

    // 4. Live positions & temperatures of cut slabs
    sim.slabs.forEach((sl, idx) => {
      const m = slabMeshRefs.current[idx]
      if (!m) return
      if (sl.stored) {
        const yardX = gCur.radiusM + (curCtx.layout.runoutEndS - gCur.arcEndS) + 2.5
        const colIdx = Math.floor(sl.stackIndex / 5)
        const layer = sl.stackIndex % 5
        m.position.set(yardX + colIdx * (sl.lengthM + 0.8), -1.25 + layer * (thM + 0.04), 4.6)
      } else {
        const headX = gCur.radiusM + (sl.s - gCur.arcEndS)
        m.position.set(headX - sl.lengthM / 2, 0, 0)
      }
      const mat = m.material as THREE.MeshStandardMaterial
      steelColor(sl.tempC, tmpCol)
      mat.color.copy(tmpCol)
      mat.emissive.copy(tmpCol)
      mat.emissiveIntensity = sl.tempC > 650 ? 0.45 : 0.05
    })
  })

  const slabs = useSimStore.getState().sim.slabs
  const cutterHomeX = g.radiusM + (L.cutterHomeS - g.arcEndS)
  const runoutEndX = g.radiusM + (L.runoutEndS - g.arcEndS)
  const dummyParkX = g.radiusM + (L.dummyParkS - g.arcEndS)
  void tick

  return (
    <group>
      {/* 15. DUMMY BAR HEAD & OVERHEAD STORAGE RACK */}
      <group
        onClick={(e) => {
          e.stopPropagation()
          selectComponent('dummyBar')
        }}
      >
        <group ref={dummyHeadRef}>
          {/* Dummy bar claw head */}
          <mesh castShadow>
            <boxGeometry args={[thM * 0.92, 0.55, wM * 0.88]} />
            <meshStandardMaterial color={selected === 'dummyBar' ? '#f59e0b' : '#64748b'} metalness={0.75} roughness={0.35} />
          </mesh>
          {/* Articulated steel chain links trailing behind head */}
          {Array.from({ length: 10 }).map((_, i) => (
            <mesh key={i} position={[0, -(0.55 + i * 0.48), 0]}>
              <boxGeometry args={[thM * 0.72, 0.4, wM * 0.65]} />
              <meshStandardMaterial color={i % 2 === 0 ? '#475569' : '#334155'} metalness={0.7} roughness={0.42} />
            </mesh>
          ))}
        </group>

        {/* Overhead dummy bar storage rack structure */}
        <group position={[dummyParkX + 2.5, 2.15, 0]}>
          <mesh>
            <boxGeometry args={[6.5, 0.14, wM + 0.8]} />
            <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.5} />
          </mesh>
          {[-2.8, 2.8].map((x, i) =>
            [-(wM / 2 + 0.45), wM / 2 + 0.45].map((z, j) => (
              <mesh key={`${i}-${j}`} position={[x, -1.8, z]}>
                <boxGeometry args={[0.16, 3.6, 0.16]} />
                <meshStandardMaterial color="#475569" metalness={0.6} roughness={0.5} />
              </mesh>
            )),
          )}
        </group>
      </group>

      {/* 16. TORCH CUTTING MACHINE */}
      <group
        ref={cutterRef}
        position={[cutterHomeX, 0, 0]}
        onClick={(e) => {
          e.stopPropagation()
          selectComponent('cutter')
        }}
      >
        {/* Portal carriage frame riding on side rails */}
        <mesh position={[0, 1.35, 0]} castShadow>
          <boxGeometry args={[1.45, 0.34, wM + 1.8]} />
          <meshStandardMaterial {...shellMatProps(opCutter, selected === 'cutter' ? '#f97316' : '#d97706', 0.45, 0.48)} />
          <Edges color="#fde68a" />
        </mesh>
        {[-(wM / 2 + 0.85), wM / 2 + 0.85].map((z, i) => (
          <mesh key={i} position={[0, 0.35, z]} castShadow>
            <boxGeometry args={[1.4, 2.1, 0.24]} />
            <meshStandardMaterial {...shellMatProps(opCutter, '#b45309', 0.5, 0.5)} />
          </mesh>
        ))}

        {/* Left & Right Traveling Oxy-Fuel Torches */}
        <group ref={torchLRef} position={[0, 0.72, wM / 2 + 0.15]}>
          <mesh>
            <cylinderGeometry args={[0.055, 0.04, 0.85, 10]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.25} />
          </mesh>
          <mesh ref={flameLRef} position={[0, -0.58, 0]} visible={false}>
            <coneGeometry args={[0.11, 0.48, 12]} />
            <meshStandardMaterial color="#ffffff" emissive="#f97316" emissiveIntensity={3.5} transparent opacity={0.92} />
          </mesh>
        </group>
        <group ref={torchRRef} position={[0, 0.72, -(wM / 2 + 0.15)]}>
          <mesh>
            <cylinderGeometry args={[0.055, 0.04, 0.85, 10]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.25} />
          </mesh>
          <mesh ref={flameRRef} position={[0, -0.58, 0]} visible={false}>
            <coneGeometry args={[0.11, 0.48, 12]} />
            <meshStandardMaterial color="#ffffff" emissive="#f97316" emissiveIntensity={3.5} transparent opacity={0.92} />
          </mesh>
        </group>
      </group>

      {/* 17. RUN-OUT ROLLER TABLE & INDIVIDUAL GEARED MOTORS */}
      <group
        onClick={(e) => {
          e.stopPropagation()
          selectComponent('rollerTable')
        }}
      >
        <instancedMesh ref={tableRollInstRef} args={[undefined, undefined, Math.max(1, tableRolls.length)]} castShadow>
          <cylinderGeometry args={[1, 1, 1, 14]} />
          <meshStandardMaterial color={selected === 'rollerTable' ? '#94a3b8' : '#64748b'} metalness={0.8} roughness={0.3} />
        </instancedMesh>
        {/* Table side beams & individual compact geared motors */}
        <mesh position={[(cutterHomeX + runoutEndX) / 2, -0.35, wM / 2 + 0.32]}>
          <boxGeometry args={[runoutEndX - cutterHomeX + 8, 0.35, 0.18]} />
          <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.5} />
        </mesh>
        <mesh position={[(cutterHomeX + runoutEndX) / 2, -0.35, -(wM / 2 + 0.32)]}>
          <boxGeometry args={[runoutEndX - cutterHomeX + 8, 0.35, 0.18]} />
          <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.5} />
        </mesh>
        {tableRolls
          .filter((_, idx) => idx % 2 === 0)
          .map((x, idx) => (
            <mesh key={idx} position={[x, -(thM / 2 + 0.17), -(wM / 2 + 0.62)]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.12, 0.12, 0.42, 10]} />
              <meshStandardMaterial color="#2563eb" metalness={0.55} roughness={0.4} />
            </mesh>
          ))}
      </group>

      {/* 18. CUT SLABS, MARKING MACHINE & SLAB STORAGE YARD */}
      <group
        onClick={(e) => {
          e.stopPropagation()
          selectComponent('slabYard')
        }}
      >
        {/* Slab Marking Robot Arm near end of run-out table */}
        <group position={[runoutEndX - 3.8, -0.4, wM / 2 + 1.15]}>
          <mesh position={[0, 0.7, 0]}>
            <boxGeometry args={[0.6, 1.4, 0.6]} />
            <meshStandardMaterial color="#f59e0b" metalness={0.5} roughness={0.4} />
          </mesh>
          <mesh position={[0, 1.35, -0.5]}>
            <boxGeometry args={[0.18, 0.18, 1.1]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.7} roughness={0.3} />
          </mesh>
        </group>

        {/* Slab Cooling Beds in Storage Yard */}
        <mesh position={[runoutEndX + 2.5, -1.42, 4.6]}>
          <boxGeometry args={[14, 0.16, 4.2]} />
          <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.7} />
        </mesh>

        {/* Live Cut Slabs */}
        {slabs.map((sl, idx) => (
          <mesh
            key={sl.id}
            ref={(el) => {
              slabMeshRefs.current[idx] = el
            }}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[Math.max(0.25, sl.lengthM), thM, wM]} />
            <meshStandardMaterial color="#b91c1c" emissive="#991b1b" emissiveIntensity={0.35} roughness={0.6} metalness={0.35} />
          </mesh>
        ))}
      </group>

      {/* 21. 3D SLAB QUALITY DEFECT SHOWCASE BLOCK (shown beside run-out when inspectionMode === 'slabQuality') */}
      {inspectionMode === 'slabQuality' && (
        <SlabDefectShowcase position={[cutterHomeX + 1.5, 1.8, 3.8]} defect={selectedDefect} />
      )}
    </group>
  )
}

function SlabDefectShowcase({ position, defect }: { position: [number, number, number]; defect: DefectId }) {
  return (
    <group position={position}>
      {/* Reference cut slab sample (1.6 m wide × 0.23 m thick × 1.8 m long) */}
      <mesh castShadow>
        <boxGeometry args={[1.8, 0.34, 1.6]} />
        <meshStandardMaterial color="#475569" metalness={0.55} roughness={0.55} transparent opacity={defect === 'internalCrack' || defect === 'centerSegregation' || defect === 'inclusions' ? 0.35 : 0.95} />
        <Edges color="#94a3b8" />
      </mesh>

      {/* Defect-specific 3D geometry overlay */}
      {defect === 'longitudinalCrack' && (
        <mesh position={[0, 0.18, 0.05]}>
          <boxGeometry args={[1.45, 0.04, 0.04]} />
          <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={2.0} />
        </mesh>
      )}
      {defect === 'transverseCorner' &&
        [-0.5, -0.2, 0.1, 0.4].map((x, i) => (
          <mesh key={i} position={[x, 0.17, 0.77]}>
            <boxGeometry args={[0.035, 0.06, 0.16]} />
            <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={2.0} />
          </mesh>
        ))}
      {defect === 'internalCrack' &&
        [-0.4, 0, 0.4].map((z, i) => (
          <mesh key={i} position={[0, 0.02, z]}>
            <boxGeometry args={[1.2, 0.14, 0.025]} />
            <meshStandardMaterial color="#f97316" emissive="#f97316" emissiveIntensity={2.2} />
          </mesh>
        ))}
      {defect === 'centerSegregation' && (
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[1.76, 0.045, 1.35]} />
          <meshStandardMaterial color="#a855f7" emissive="#9333ea" emissiveIntensity={2.0} />
        </mesh>
      )}
      {defect === 'bulging' && (
        <>
          <mesh position={[0, 0.21, 0]} scale={[1, 0.25, 0.9]}>
            <sphereGeometry args={[0.75, 20, 14]} />
            <meshStandardMaterial color="#f59e0b" emissive="#d97706" emissiveIntensity={1.1} transparent opacity={0.75} />
          </mesh>
          <mesh position={[0, -0.21, 0]} scale={[1, 0.25, 0.9]}>
            <sphereGeometry args={[0.75, 20, 14]} />
            <meshStandardMaterial color="#f59e0b" emissive="#d97706" emissiveIntensity={1.1} transparent opacity={0.75} />
          </mesh>
        </>
      )}
      {defect === 'oscillationMarks' &&
        Array.from({ length: 12 }).map((_, i) => (
          <mesh key={i} position={[-0.78 + i * 0.14, 0.175, 0]}>
            <boxGeometry args={[0.02, 0.025, 1.56]} />
            <meshStandardMaterial color="#fbbf24" emissive="#d97706" emissiveIntensity={1.2} />
          </mesh>
        ))}
      {defect === 'inclusions' &&
        [
          [-0.4, 0.08, -0.3], [-0.1, 0.09, 0.2], [0.25, 0.07, -0.15],
          [0.5, 0.08, 0.35], [-0.55, 0.09, 0.4], [0.1, 0.08, -0.45],
        ].map(([x, y, z], i) => (
          <mesh key={i} position={[x, y, z]}>
            <sphereGeometry args={[0.045, 10, 10]} />
            <meshStandardMaterial color="#fef08a" emissive="#eab308" emissiveIntensity={2.2} />
          </mesh>
        ))}
    </group>
  )
}
