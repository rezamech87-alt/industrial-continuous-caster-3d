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
import * as THREE from 'three'
import { componentOpacity, useSimStore, type DefectId } from '../../store/useSimStore'
import { pathPoint } from '../../sim/geometry'
import { softSprite } from '../fx'
import { crispLathe, GROUND_Y, HotSteel, Ind, Parts, plantDims, useParts, type V3 } from '../kit'
import { steelColor } from '../materials'

const SPARKS = 160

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
  const { wM, thM, strandHalf } = plantDims(ctx)

  const opCutter = componentOpacity({ globalTransparency: globalT, componentTransparency: compT }, 'cutter')

  const cutterRef = useRef<THREE.Group>(null)
  const torchLRef = useRef<THREE.Group>(null)
  const torchRRef = useRef<THREE.Group>(null)
  const flameLRef = useRef<THREE.Mesh>(null)
  const flameRRef = useRef<THREE.Mesh>(null)
  const sparksRef = useRef<THREE.Points>(null)
  const cutLightRef = useRef<THREE.PointLight>(null)
  const sparkPos = useMemo(() => new Float32Array(SPARKS * 3), [])
  const dummyHeadRef = useRef<THREE.Group>(null)
  const tableRollInstRef = useRef<THREE.InstancedMesh>(null)
  const slabMeshRefs = useRef<(THREE.Mesh | null)[]>([])

  // Run-out table rollers from supportedLengthM to runoutEndS
  const tableRolls = useMemo(() => {
    const arr: number[] = []
    for (let s = c.supportedLengthM + 0.8; s <= L.runoutEndS; s += 0.95) {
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
    if (cutLightRef.current) cutLightRef.current.intensity = cutting ? 7 + 2 * Math.sin(sim.t * 31) : 0
    if (sparksRef.current) {
      sparksRef.current.visible = cutting
      if (cutting) {
        const zL = torchLRef.current?.position.z ?? 0
        const zR = torchRRef.current?.position.z ?? 0
        for (let i = 0; i < SPARKS; i++) {
          const ph = (sim.t * 1.4 + i * 0.0731) % 1
          const a = i * 2.399
          const v = 0.25 + ((i * 7919) % 100) / 130
          sparkPos[i * 3] = Math.cos(a) * v * ph
          sparkPos[i * 3 + 1] = -thM / 2 - 1.35 * ph * ph
          sparkPos[i * 3 + 2] = (sim.cutter.torches === 2 && i % 2 ? zR : zL) + Math.sin(a) * v * ph
        }
        sparksRef.current.geometry.attributes.position.needsUpdate = true
      }
    }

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
      mat.emissiveIntensity = sl.tempC > 550 ? 1.2 : 0
    })
  })

  const slabs = useSimStore.getState().sim.slabs
  const cutterHomeX = g.radiusM + (L.cutterHomeS - g.arcEndS)
  const runoutEndX = g.radiusM + (L.runoutEndS - g.arcEndS)
  const dummyParkX = g.radiusM + (L.dummyParkS - g.arcEndS)
  void tick

  const dummyBar = useParts(
    (m) => {
      const k = m('machine')
      k.rbox(0, 0.05, 0, thM * 0.92, 0.45, wM * 0.88, 0.03)
      m('steel').box(0, 0.3, 0, thM * 0.5, 0.12, wM * 0.8) // claw that keys into the first steel
      const n = Math.max(1, Math.round((wM * 0.65) / 0.22))
      for (let i = 0; i < 10; i++) {
        const y = -(0.55 + i * 0.48)
        for (let j = 0; j < n; j++) {
          const z = -wM * 0.325 + (wM * 0.65 * (j + 0.5)) / n
          k.rbox(0, y + (j % 2 ? 0.08 : -0.08), z, thM * 0.7, 0.5, (wM * 0.65) / n - 0.02, 0.03)
        }
        m('steel').cyl(0, y + 0.24, 0, thM * 0.17, wM * 0.7, 'z', 16)
      }
    },
    [thM, wM],
  )
  const rack = useParts(
    (m) => {
      const zL = strandHalf + 1.35
      for (const z of [-(wM / 2 + 0.2), wM / 2 + 0.2]) m('green').beam([-3.4, 0, z], [3.4, 0, z], 0.24, 0.16)
      for (const x of [-2.8, 0, 2.8]) {
        m('green').beam([x, -0.02, -zL], [x, -0.02, zL], 0.22, 0.18)
        for (const s of [-1, 1]) {
          m('green').beam([x, GROUND_Y - 2.05, s * zL], [x, 0, s * zL], 0.24, 0.22)
          m('concrete').box(x, GROUND_Y - 1.95, s * zL, 0.6, 0.2, 0.6)
          m('green').bar([x, -0.7, s * zL], [x, -0.1, s * (zL - 0.6)], 0.08)
        }
      }
      for (let x = -3; x <= 3; x += 1) m('steel').cyl(x, 0.13, 0, 0.06, wM + 0.36, 'z', 14)
    },
    [wM, strandHalf],
  )
  const cutter = useParts(
    (m) => {
      const zL = strandHalf + 0.85
      const o = m('orange')
      for (const x of [-0.45, 0.45]) o.rbox(x, 1.42, 0, 0.3, 0.42, zL * 2 + 0.3, 0.03)
      for (const s of [-1, 1]) {
        const z = s * zL
        o.rbox(0, 1.42, z, 1.5, 0.42, 0.34, 0.03)
        for (const x of [-0.55, 0.55]) o.rbox(x, 0.45, z, 0.3, 1.6, 0.26, 0.03)
        o.rbox(0, -0.32, z, 1.7, 0.26, 0.3, 0.03)
        for (const x of [-0.6, 0.6]) m('dark').cyl(x, -0.5, z, 0.17, 0.13, 'z', 24)
        for (let i = 0; i < 5; i++) m('dark').box(-0.68 + i * 0.34, -0.32, z + s * 0.155, 0.1, 0.26, 0.005, 0, 0, 0.5)
        // Strand clamp arm with cylinder, upstream of the cut
        o.bar([-0.9, 1.35, s * (wM / 2 + 0.3)], [-0.9, 0.05, s * (wM / 2 + 0.12)], 0.14, 0.12)
        m('chrome').rod([-0.62, 1.15, s * (wM / 2 + 0.5)], [-0.85, 0.75, s * (wM / 2 + 0.24)], 0.03)
        m('dark').box(-0.9, 0, s * (wM / 2 + 0.07), 0.22, 0.2, 0.1)
      }
      // Torch cross rails, drive, gas hoses, walkway
      for (const y of [1.12, 1.22]) m('steel').cyl(0, y, 0, 0.03, zL * 2 - 0.3, 'z', 12)
      m('blue').motor(0.2, 1.78, zL - 0.4, 0.13, 0.42, 'z')
      m('white').rbox(-0.3, 1.8, -zL + 0.45, 0.6, 0.35, 0.7, 0.03)
      m('rubber').pipe([[0.05, 1.68, -zL + 0.6], [0.05, 1.72, 0], [0.05, 1.68, zL - 0.7]], 0.028, 8)
    },
    [wM, strandHalf],
  )
  const torch = useParts(
    (m) => {
      m('dark').rbox(0, 0.45, 0, 0.3, 0.22, 0.24, 0.03)
      m('brass').cyl(0, 0, 0, 0.032, 0.72, 'y', 14).cyl(0, -0.4, 0, 0.035, 0.1, 'y', 14, 0.02)
      for (const x of [-0.05, 0.05]) m('steel').cyl(x, 0.1, 0, 0.012, 0.6, 'y', 8)
      m('red').pipe([[0.05, 0.4, 0], [0.12, 0.7, 0], [0.05, 0.95, 0]], 0.014, 6)
      m('blue').pipe([[-0.05, 0.4, 0], [-0.12, 0.7, 0], [-0.05, 0.95, 0]], 0.014, 6)
    },
    [],
  )
  const rollY = -(thM / 2 + 0.17)
  const table = useParts(
    (m) => {
      const xa = tableRolls[0] - 0.5
      const xb = runoutEndX + 0.6
      const zF = strandHalf + 0.32
      for (const s of [-1, 1]) {
        m('green').beam([xa, rollY - 0.28, s * zF], [xb, rollY - 0.28, s * zF], 0.36, 0.22)
        for (let x = xa + 0.4; x < xb; x += 2.85) {
          m('green').beam([x, GROUND_Y + 0.1, s * zF], [x, rollY - 0.44, s * zF], 0.22, 0.2)
          m('concrete').box(x, GROUND_Y + 0.06, s * zF, 0.5, 0.12, 0.5)
          if (s > 0) m('green').beam([x, rollY - 0.62, -zF], [x, rollY - 0.62, zF], 0.16, 0.12)
        }
        for (const x of tableRolls) {
          m('machine').rbox(x, rollY - 0.03, s * zF, 0.26, 0.17, 0.15, 0.04)
          m('steel').cyl(x, rollY, s * zF, 0.045, 0.3, 'z', 14)
        }
        // Rail beam for the torch cutter
        const zR = s * (strandHalf + 0.85)
        const ra = cutterHomeX - 1.3
        const rb = cutterHomeX + L.cutterRangeM + 1.6
        m('green').beam([ra, -0.92, zR], [rb, -0.92, zR], 0.36, 0.24)
        m('steel').box((ra + rb) / 2, -0.7, zR, rb - ra, 0.07, 0.08)
        for (let x = ra + 0.3; x < rb; x += 2.2) m('green').beam([x, GROUND_Y, zR], [x, -1.1, zR], 0.2, 0.2)
      }
      // One geared motor on every second roll, on the drive side
      tableRolls.forEach((x, i) => {
        if (i % 2) return
        const z = -(strandHalf + 0.62)
        m('blue').rbox(x, rollY, z + 0.02, 0.24, 0.27, 0.2, 0.03).motor(x, rollY, z - 0.3, 0.095, 0.36, 'z')
      })
    },
    [tableRolls, rollY, strandHalf, cutterHomeX, runoutEndX, L.cutterRangeM],
  )
  const tableRollGeo = useMemo(() => {
    // Disc-type table roll: keeps contact with the hot slab small
    const p: [number, number][] = [[0.01, -0.5], [0.6, -0.5]]
    const n = 6
    for (let i = 0; i < n; i++) {
      const c0 = -0.42 + (0.84 * i) / (n - 1)
      p.push([0.68, c0 - 0.05], [1, c0 - 0.04], [1, c0 + 0.04], [0.68, c0 + 0.05])
    }
    p.push([0.6, 0.5], [0.01, 0.5])
    return crispLathe(p, 20)
  }, [])
  useEffect(() => () => tableRollGeo.dispose(), [tableRollGeo])

  const yardX = runoutEndX + 2.5
  const yard = useParts(
    (m) => {
      m('concrete').box(yardX + 0.5, GROUND_Y + 0.02, 4.6, 14, 0.04, 4.4)
      for (const z of [2.55, 6.65]) m('yellow').box(yardX + 0.5, GROUND_Y + 0.05, z, 14, 0.02, 0.12)
      for (let x = -5.5; x <= 6.5; x += 2) m('scale').box(yardX + x, GROUND_Y + 0.02 + (0.25 - thM / 2) / 2, 4.6, 0.25, Math.max(0.04, 0.23 - thM / 2), wM + 0.4)
      // End stop
      for (const s of [-1, 1]) m('red').rbox(runoutEndX + 0.9, -0.1, s * wM * 0.3, 0.35, 0.7, 0.3, 0.04)
      m('dark').rbox(runoutEndX + 1.3, -0.7, 0, 0.5, 1.6, wM + 0.5, 0.05)
      // Slab marking robot: base, column, two arms, marking head
      const rx = runoutEndX - 3.8
      const rz = strandHalf + 1.35
      m('concrete').box(rx, GROUND_Y + 0.2, rz, 0.9, 0.4, 0.9)
      m('dark').cyl(rx, GROUND_Y + 0.5, rz, 0.3, 0.2, 'y', 28)
      m('orange').cyl(rx, GROUND_Y + 0.85, rz, 0.24, 0.55, 'y', 28).rbox(rx, GROUND_Y + 1.25, rz, 0.42, 0.42, 0.36, 0.08)
      m('orange').bar([rx, GROUND_Y + 1.3, rz], [rx - 0.1, GROUND_Y + 2.35, rz + 0.25], 0.2, 0.24)
      m('dark').cyl(rx - 0.1, GROUND_Y + 2.35, rz + 0.25, 0.17, 0.32, 'x', 24)
      m('orange').bar([rx - 0.1, GROUND_Y + 2.35, rz + 0.25], [rx - 0.1, GROUND_Y + 2.15, rz - 0.75], 0.16, 0.18)
      m('white').rbox(rx - 0.1, GROUND_Y + 2.03, rz - 0.85, 0.16, 0.3, 0.16, 0.03)
    },
    [yardX, runoutEndX, thM, wM, strandHalf],
  )

  const torches: [React.RefObject<THREE.Group | null>, React.RefObject<THREE.Mesh | null>, number][] = [
    [torchLRef, flameLRef, 1],
    [torchRRef, flameRRef, -1],
  ]

  return (
    <group>
      {/* 15. DUMMY BAR & OVERHEAD STORAGE RACK */}
      <group
        onClick={(e) => {
          e.stopPropagation()
          selectComponent('dummyBar')
        }}
      >
        <group ref={dummyHeadRef}>
          <Parts parts={dummyBar} hl={selected === 'dummyBar'} />
        </group>
        <group position={[dummyParkX + 2.5, 2.05, 0]}>
          <Parts parts={rack} />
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
        <Parts parts={cutter} op={opCutter} hl={selected === 'cutter'} />
        {torches.map(([tRef, fRef, s]) => (
          <group key={s} ref={tRef} position={[0, 0.72, s * (wM / 2 + 0.15)]}>
            <Parts parts={torch} />
            <mesh ref={fRef} position={[0, -0.62, 0]} rotation={[Math.PI, 0, 0]} visible={false}>
              <coneGeometry args={[0.035, 0.5, 14]} />
              <meshStandardMaterial color="#cfe6ff" emissive="#8fc4ff" emissiveIntensity={3} transparent opacity={0.92} />
            </mesh>
          </group>
        ))}
        <pointLight ref={cutLightRef} position={[0, 0.35, 0]} intensity={0} distance={9} color="#ffb060" />
        <points ref={sparksRef} visible={false} frustumCulled={false} raycast={() => null}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[sparkPos, 3]} />
          </bufferGeometry>
          <pointsMaterial map={softSprite()} color={[5, 2.6, 0.8]} size={0.06} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
        </points>
      </group>

      {/* 17. RUN-OUT ROLLER TABLE & INDIVIDUAL GEARED MOTORS */}
      <group
        onClick={(e) => {
          e.stopPropagation()
          selectComponent('rollerTable')
        }}
      >
        <instancedMesh key={tableRolls.length} ref={tableRollInstRef} args={[tableRollGeo, undefined, Math.max(1, tableRolls.length)]} castShadow receiveShadow frustumCulled={false}>
          <Ind p="steel" color="#98938e" roughness={0.45} hl={selected === 'rollerTable'} />
        </instancedMesh>
        <Parts parts={table} hl={selected === 'rollerTable'} />
      </group>

      {/* 18. CUT SLABS, MARKING ROBOT & SLAB YARD */}
      <group
        onClick={(e) => {
          e.stopPropagation()
          selectComponent('slabYard')
        }}
      >
        <Parts parts={yard} hl={selected === 'slabYard'} />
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
            <HotSteel color="#b91c1c" />
            {sl.stored && <SlabMark id={Number(sl.id) || idx} pos={[Math.max(0.25, sl.lengthM) / 2 + 0.004, 0, 0]} h={thM} />}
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

/** Painted slab number on the end face, as sprayed by the marking robot. */
function SlabMark({ id, pos, h }: { id: number; pos: V3; h: number }) {
  const tex = useMemo(() => {
    const cv = document.createElement('canvas')
    cv.width = 256
    cv.height = 64
    const c2 = cv.getContext('2d')
    if (c2) {
      c2.fillStyle = '#f4d24a'
      c2.font = 'bold 54px monospace'
      c2.textAlign = 'center'
      c2.textBaseline = 'middle'
      c2.fillText(`558 ${String(100 + (id % 900))}`, 128, 34)
    }
    const t = new THREE.CanvasTexture(cv)
    t.colorSpace = THREE.SRGBColorSpace
    return t
  }, [id])
  useEffect(() => () => tex.dispose(), [tex])
  return (
    <mesh position={pos} rotation={[0, Math.PI / 2, 0]}>
      <planeGeometry args={[h * 3, h * 0.75]} />
      <meshStandardMaterial map={tex} transparent roughness={0.8} polygonOffset polygonOffsetFactor={-2} />
    </mesh>
  )
}

function SlabDefectShowcase({ position, defect }: { position: [number, number, number]; defect: DefectId }) {
  return (
    <group position={position}>
      {/* Reference cut slab sample (1.6 m wide × 0.23 m thick × 1.8 m long) */}
      <mesh castShadow>
        <boxGeometry args={[1.8, 0.34, 1.6]} />
        <meshStandardMaterial color="#475569" metalness={0.55} roughness={0.55} transparent opacity={defect === 'internalCrack' || defect === 'centerSegregation' || defect === 'inclusions' ? 0.35 : 0.95} />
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
