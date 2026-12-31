/**
 * Solidifying Steel Strand (outer shell + inner liquid crater core driven by Lagrangian slices),
 * Instanced Guide Rolls & Split-Roll Bearings rotating at exact strand surface speed,
 * Modular Curved/Straightener/Horizontal Segments with Hydraulic Clamping Cylinders & Exploded mode,
 * Secondary Spray Cooling Nozzles, Headers & Steam/Water Particles.
 */
import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { componentOpacity, useSimStore } from '../../store/useSimStore'
import { pathPoint } from '../../sim/geometry'
import { shellAt, sliceAt } from '../../sim/engine'
import { crispLathe, GROUND_Y, HotSteel, Ind, Molten, Parts, plantDims, useParts, type PaintName, type V3 } from '../kit'
import { steelColor, thermalHeatmapColor } from '../materials'
import { softSprite } from '../fx'

const STRAND_SAMPLES = 96

/** Build a curved ribbon/box mesh along s0..s1 with variable thickness and vertex colors. */
function updateRibbonGeometry(
  geo: THREE.BufferGeometry,
  samples: number,
  getPt: (i: number) => {
    x: number
    y: number
    nx: number
    ny: number
    halfT: number
    halfW: number
    color: THREE.Color
  },
  cutFrontHalf: boolean,
) {
  // 4-sided cross-section per station (or open front in longitudinalSection)
  const posAttr = geo.getAttribute('position') as THREE.BufferAttribute
  const colAttr = geo.getAttribute('color') as THREE.BufferAttribute
  const pos = posAttr.array as Float32Array
  const col = colAttr.array as Float32Array
  // 4 vertices per ring: 0=(+n, +z), 1=(-n, +z), 2=(-n, -z), 3=(+n, -z)
  for (let i = 0; i < samples; i++) {
    const p = getPt(i)
    const zFront = cutFrontHalf ? 0.0 : p.halfW
    const zBack = -p.halfW
    const ring: [number, number, number][] = [
      [p.x + p.nx * p.halfT, p.y + p.ny * p.halfT, zFront],
      [p.x - p.nx * p.halfT, p.y - p.ny * p.halfT, zFront],
      [p.x - p.nx * p.halfT, p.y - p.ny * p.halfT, zBack],
      [p.x + p.nx * p.halfT, p.y + p.ny * p.halfT, zBack],
    ]
    for (let k = 0; k < 4; k++) {
      const idx = (i * 4 + k) * 3
      pos[idx] = ring[k][0]
      pos[idx + 1] = ring[k][1]
      pos[idx + 2] = ring[k][2]
      col[idx] = p.color.r
      col[idx + 1] = p.color.g
      col[idx + 2] = p.color.b
    }
  }
  posAttr.needsUpdate = true
  colAttr.needsUpdate = true
  geo.computeVertexNormals()
  geo.computeBoundingSphere()
}

function createRibbonGeometry(samples: number): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry()
  const verts = samples * 4
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(verts * 3), 3))
  geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(verts * 3), 3))
  const indices: number[] = []
  for (let i = 0; i < samples - 1; i++) {
    const a = i * 4
    const b = (i + 1) * 4
    for (let k = 0; k < 4; k++) {
      const k2 = (k + 1) % 4
      indices.push(a + k, b + k, b + k2)
      indices.push(a + k, b + k2, a + k2)
    }
  }
  geo.setIndex(indices)
  return geo
}

export function StrandAndCooling() {
  const ctx = useSimStore((s) => s.ctx)
  const selectComponent = useSimStore((s) => s.selectComponent)
  const selected = useSimStore((s) => s.selectedComponent)
  const globalT = useSimStore((s) => s.globalTransparency)
  const compT = useSimStore((s) => s.componentTransparency)
  const shellTransparency = useSimStore((s) => s.strandShellTransparency)
  const inspectionMode = useSimStore((s) => s.inspectionMode)
  const sectionS = useSimStore((s) => s.sectionS)
  const explodeFactor = useSimStore((s) => s.explodeFactor)
  const quality = useSimStore((s) => s.quality)

  const c = ctx.cfg
  const L = ctx.layout
  const g = L.geom
  const d = plantDims(ctx)
  const { wM, thM, segSpan, driveZ } = d
  const strandOffsets = useMemo(() => d.offsets, [d.offsets.length, d.offsets[0]]) // eslint-disable-line react-hooks/exhaustive-deps

  const opSeg = componentOpacity({ globalTransparency: globalT, componentTransparency: compT }, 'segments')
  const shellOpacity = Math.max(0.14, 1 - shellTransparency / 100)
  const isLongitudinal = inspectionMode === 'longitudinalSection'
  const isTempMode = inspectionMode === 'temperature'
  const isWaterMode = inspectionMode === 'waterFlow'
  const isExplodedSeg = inspectionMode === 'explodedSegment' ? Math.max(0.2, explodeFactor) : 0
  const isMaintenance = inspectionMode === 'maintenance'

  const shellGeo = useMemo(() => createRibbonGeometry(STRAND_SAMPLES), [])
  const coreGeo = useMemo(() => createRibbonGeometry(STRAND_SAMPLES), [])
  useEffect(() => {
    return () => {
      shellGeo.dispose()
      coreGeo.dispose()
    }
  }, [shellGeo, coreGeo])

  // Instanced rolls (inner + outer for every rollPair across all strands)
  const rollCount = L.rolls.length * 2 * strandOffsets.length
  const rollInstRef = useRef<THREE.InstancedMesh>(null)
  const bearingInstRef = useRef<THREE.InstancedMesh>(null)
  const nozzleInstRef = useRef<THREE.InstancedMesh>(null)
  const sprayRef = useRef<THREE.Points>(null)
  const steamRef = useRef<THREE.Points>(null)

  const rollMeta = useMemo(() => {
    const list: { x: number; y: number; z: number; angle: number; r: number; len: number; inner: boolean; seg: number; driven: boolean; s: number }[] = []
    for (const zOff of strandOffsets) {
      for (const rp of L.rolls) {
        const pt = pathPoint(g, rp.s)
        // (-ty, tx) points to the inner radius of the arc, i.e. upwards on the horizontal part
        const nx = -pt.ty
        const ny = pt.tx
        const r = rp.diameter / 2
        const off = thM / 2 + r + 0.015
        const len = wM + 0.28
        list.push({ x: pt.x + nx * off, y: pt.y + ny * off, z: zOff, angle: pt.angle, r, len, inner: true, seg: rp.segment, driven: rp.driven, s: rp.s })
        list.push({ x: pt.x - nx * off, y: pt.y - ny * off, z: zOff, angle: pt.angle, r, len, inner: false, seg: rp.segment, driven: rp.driven, s: rp.s })
      }
    }
    return list
  }, [L.rolls, g, thM, wM, strandOffsets])

  // Spray nozzles placed between rolls in spray zones 1..6
  const nozzleMeta = useMemo(() => {
    const pts: { x: number; y: number; z: number; nx: number; ny: number; s: number; inner: boolean }[] = []
    const stepS = quality === 'low' ? 1.8 : 1.05
    for (let s = c.mouldLengthM + 0.4; s < c.supportedLengthM - 0.5; s += stepS) {
      const pt = pathPoint(g, s)
      const nx = -pt.ty
      const ny = pt.tx
      for (const side of [-1, 1]) {
        for (const zOff of strandOffsets)
          for (const f of wM > 0.6 ? [-0.36, -0.12, 0.12, 0.36] : [0])
            pts.push({
              x: pt.x + nx * side * (thM / 2 + 0.3),
              y: pt.y + ny * side * (thM / 2 + 0.3),
              z: zOff + f * wM,
              nx: -nx * side,
              ny: -ny * side,
              s,
              inner: side < 0,
            })
      }
    }
    return pts
  }, [c.mouldLengthM, c.supportedLengthM, g, thM, wM, strandOffsets, quality])

  const particleCount = quality === 'low' ? 200 : quality === 'medium' ? 600 : 1200
  const steamCount = quality === 'low' ? 0 : quality === 'medium' ? 36 : 70
  const sprayPos = useMemo(() => new Float32Array(particleCount * 3), [particleCount])
  const steamPos = useMemo(() => new Float32Array(steamCount * 3), [steamCount])
  const dummyObj = useMemo(() => new THREE.Object3D(), [])
  const tmpCol = useMemo(() => new THREE.Color(), [])
  const coreCol = useMemo(() => new THREE.Color('#ffaa22'), [])
  const rollSpinRef = useRef(0)

  // Static placement of nozzles & bearings
  useEffect(() => {
    if (nozzleInstRef.current) {
      nozzleMeta.forEach((n, i) => {
        dummyObj.position.set(n.x, n.y, n.z)
        dummyObj.rotation.set(0, 0, Math.atan2(n.ny, n.nx) - Math.PI / 2)
        dummyObj.scale.set(1, 1, 1)
        dummyObj.updateMatrix()
        nozzleInstRef.current!.setMatrixAt(i, dummyObj.matrix)
      })
      nozzleInstRef.current.instanceMatrix.needsUpdate = true
    }
    if (bearingInstRef.current) {
      let bi = 0
      for (const rm of rollMeta) {
        const pt = pathPoint(g, rm.s)
        const out = rm.inner ? 1 : -1 // away from the strand
        for (const f of [-0.5, -0.17, 0.17, 0.5]) {
          const end = Math.abs(f) === 0.5
          const back = end ? 0.25 : 0.75
          dummyObj.position.set(rm.x - pt.ty * out * rm.r * back, rm.y + pt.tx * out * rm.r * back, rm.z + f * rm.len + Math.sign(f) * (end ? 0.07 : 0))
          dummyObj.rotation.set(0, 0, rm.angle)
          dummyObj.scale.set(rm.r * (end ? 2.1 : 1.3), rm.r * 1.5, end ? 0.13 : 0.075)
          dummyObj.updateMatrix()
          bearingInstRef.current.setMatrixAt(bi++, dummyObj.matrix)
        }
      }
      bearingInstRef.current.instanceMatrix.needsUpdate = true
    }
  }, [nozzleMeta, rollMeta, dummyObj, g])

  useFrame((_, realDt) => {
    const { sim, ctx: curCtx, paused, timeScale, slowMotion } = useSimStore.getState()
    const half = curCtx.half
    const sStart = Math.max(0, sim.fillTop)
    const sEnd = Math.max(sStart + 0.1, sim.strandEndS)
    const span = sEnd - sStart

    // 1. Update solid shell & liquid core procedural geometries from authoritative slices
    updateRibbonGeometry(
      shellGeo,
      STRAND_SAMPLES,
      (i) => {
        const s = sStart + (i / (STRAND_SAMPLES - 1)) * span
        const pt = pathPoint(curCtx.layout.geom, s)
        const sl = sliceAt(sim, s)
        const Ts = sl ? sl.Ts : 950
        const col = isTempMode ? thermalHeatmapColor(Ts, tmpCol) : steelColor(Ts, tmpCol)
        return { x: pt.x, y: pt.y, nx: -pt.ty, ny: pt.tx, halfT: thM / 2, halfW: wM / 2, color: col }
      },
      isLongitudinal,
    )

    const metEnd = Math.min(sEnd, sim.metLength ?? sEnd)
    const coreSpan = Math.max(0.05, metEnd - sStart)
    updateRibbonGeometry(
      coreGeo,
      STRAND_SAMPLES,
      (i) => {
        const s = sStart + (i / (STRAND_SAMPLES - 1)) * coreSpan
        const pt = pathPoint(curCtx.layout.geom, s)
        const e = shellAt(sim, curCtx, s) ?? half
        const liqFrac = Math.max(0.01, (half - e) / half)
        const halfT = Math.max(0.004, (thM / 2) * liqFrac)
        const halfW = Math.max(0.02, (wM / 2) * (0.2 + 0.8 * liqFrac))
        return { x: pt.x, y: pt.y, nx: -pt.ty, ny: pt.tx, halfT, halfW, color: coreCol }
      },
      false,
    )

    // 2. Rotate instanced guide rolls at exact surface speed equal to strand
    if (!paused) {
      const effScale = slowMotion ? 0.15 : timeScale
      rollSpinRef.current += (sim.speed / 60) * Math.min(0.08, realDt) * effScale
    }
    if (rollInstRef.current) {
      const explodeSegIdx = Math.min(L.segments.length - 1, 3)
      for (let i = 0; i < rollMeta.length; i++) {
        const rm = rollMeta[i]
        const spin = rollSpinRef.current / rm.r * (rm.inner ? 1 : -1)
        const ex = rm.seg === explodeSegIdx ? isExplodedSeg * 0.9 * (rm.inner ? 1 : -1) : 0
        const pt = pathPoint(g, rm.s)
        const nx = -pt.ty
        const ny = pt.tx
        dummyObj.position.set(rm.x + nx * ex, rm.y + ny * ex, rm.z)
        dummyObj.rotation.set(Math.PI / 2, 0, 0)
        dummyObj.rotateY(spin)
        dummyObj.scale.set(rm.r, rm.len, rm.r)
        dummyObj.updateMatrix()
        rollInstRef.current.setMatrixAt(i, dummyObj.matrix)
      }
      rollInstRef.current.instanceMatrix.needsUpdate = true
    }

    // 3. Spray droplets fan out from the nozzles onto the strand; steam drifts up to the hood
    const spraying = sim.speed > 0.05 || sim.op === 'steadyCasting' || isWaterMode
    if (sprayRef.current) {
      sprayRef.current.visible = spraying && nozzleMeta.length > 0
      if (sprayRef.current.visible) {
        for (let i = 0; i < particleCount; i++) {
          const nm = nozzleMeta[i % nozzleMeta.length]
          const phase = (sim.t * 2.2 + i * 0.137) % 1
          const spread = (((i * 7919) % 100) / 100 - 0.5) * 0.42 * phase
          const dist = 0.04 + phase * 0.26
          sprayPos[i * 3] = nm.x + nm.nx * dist
          sprayPos[i * 3 + 1] = nm.y + nm.ny * dist
          sprayPos[i * 3 + 2] = nm.z + spread
        }
        sprayRef.current.geometry.attributes.position.needsUpdate = true
      }
    }
    if (steamRef.current) {
      steamRef.current.visible = spraying
      for (let i = 0; i < steamCount; i++) {
        const f = ((i * 0.618) % 1) * 0.92 + 0.04
        const pt = pathPoint(g, c.mouldLengthM + 1 + f * (g.arcEndS - 1))
        const phase = (sim.t * 0.09 + i * 0.391) % 1
        steamPos[i * 3] = pt.x - pt.ty * 0.6 + Math.sin(i * 2.4 + phase * 3) * 0.5 + phase * 0.8
        steamPos[i * 3 + 1] = pt.y + 0.4 + phase * 3.2
        steamPos[i * 3 + 2] = ((((i * 7919) % 97) / 97) - 0.5) * (segSpan + 0.4)
      }
      steamRef.current.geometry.attributes.position.needsUpdate = true
    }
  })

  // Cross-section inspection disc geometry at `sectionS`
  const crossPt = pathPoint(g, Math.min(c.supportedLengthM + 8, Math.max(0.2, sectionS)))
  const crossShellMm = shellAt(useSimStore.getState().sim, ctx, sectionS) ?? ctx.half
  const crossLiqFrac = Math.max(0, (ctx.half - crossShellMm) / ctx.half)

  // Split roll: three barrels on one axis with slim necks at the intermediate bearings (unit size)
  const rollGeo = useMemo(() => {
    const pts: [number, number][] = [
      [0.01, -0.56], [0.45, -0.56], [0.45, -0.5], [0.96, -0.5], [1, -0.49], [1, -0.2], [0.55, -0.195], [0.55, -0.145], [1, -0.14],
      [1, 0.14], [0.55, 0.145], [0.55, 0.195], [1, 0.2], [1, 0.49], [0.96, 0.5], [0.45, 0.5], [0.45, 0.56], [0.01, 0.56],
    ]
    return crispLathe(pts, quality === 'low' ? 12 : 20)
  }, [quality])
  useEffect(() => () => rollGeo.dispose(), [rollGeo])

  // Curved support girders ("banana beams") carrying the segments, posts, and cooling water mains
  const support = useParts(
    (m) => {
      const sA = c.mouldLengthM + 1.6
      const sB = c.supportedLengthM + 0.2
      const at = (s: number, off: number, z: number): V3 => {
        const pt = pathPoint(g, s)
        return [pt.x + pt.ty * off, pt.y - pt.tx * off, z] // off > 0: outer radius / below
      }
      const n = Math.ceil((sB - sA) / 0.7)
      const beamZ = [-(segSpan / 2 + 0.12), segSpan / 2 + 0.12]
      const drives = [driveZ]
      const run = (z: number, off: number, h: number, w: number) => {
        for (let i = 0; i < n; i++) {
          const a = sA + ((sB - sA) * i) / n
          const b = sA + ((sB - sA) * (i + 1)) / n + 0.02
          for (const e of [-1, 1]) m('green').bar(at(a, off + (e * h) / 2, z), at(b, off + (e * h) / 2, z), w, 0.05)
          m('green').bar(at(a, off, z), at(b, off, z), 0.04, h)
          m('green').bar(at(a, off - h / 2, z), at(a, off + h / 2, z), w * 0.85, 0.03)
        }
      }
      const off = thM / 2 + 0.86
      for (const z of beamZ) run(z, off, 0.42, 0.3)
      for (const z of drives) run(z, thM / 2 + 0.72, 0.3, 0.42)
      for (let s = g.verticalM + 1.2; s < sB; s += 3.1) {
        for (const z of [...beamZ, ...drives]) {
          const p = at(s, off + 0.2, z)
          if (p[1] - GROUND_Y > 0.7) {
            m('green').beam([p[0], GROUND_Y + 0.3, z], [p[0], p[1], z], 0.36, 0.3, 0.03)
            m('concrete').box(p[0], GROUND_Y + 0.15, z, 0.8, 0.3, 0.8)
          } else m('concrete').box(p[0], (GROUND_Y + p[1]) / 2, z, 0.8, Math.max(0.1, p[1] - GROUND_Y), 0.6)
        }
      }
      // Two water mains following the strand on the operator side, with a branch to every segment
      const mains = [-(thM / 2 + 0.98), -(thM / 2 + 1.16)]
      const zM = segSpan / 2 + 0.1
      mains.forEach((o, k) => {
        const pts: V3[] = []
        for (let i = 0; i <= n; i++) pts.push(at(sA + ((sB - sA) * i) / n, o, zM + k * 0.05))
        m(k ? 'galv' : 'water').pipe(pts, k ? 0.045 : 0.075, 10)
      })
      for (const seg of L.segments) {
        if (seg.kind === 'foot') continue
        const mid = (seg.s0 + seg.s1) / 2
        m('water').pipe([at(mid, mains[0], zM), at(mid, -(thM / 2 + 0.62), zM), at(mid, -(thM / 2 + 0.62), zM - 0.2)], 0.04, 8)
      }
      // Steam exhaust hood on the inner radius with duct to the rear wall
      const hx = g.radiusM * 0.55
      const hy = g.meniscusY * 0.7
      m('galv').extrudeZ([[-1.7, 0], [1.7, 0], [0.7, 1.1], [-0.7, 1.1]], segSpan + 0.4, hx, hy, 0, [[-1.62, 0.02], [1.62, 0.02], [0.62, 1.04], [-0.62, 1.04]])
      m('galv').box(hx, hy + 1.5, 0, 1.4, 0.9, 1.4).box(hx, hy + 1.6, -(d.hallZ / 2), 1.1, 0.8, d.hallZ - 1)
      for (let z = -2; z > -d.hallZ + 1; z -= 1.6) m('galv').box(hx, hy + 1.6, z, 1.2, 0.9, 0.05)
      for (const s of [-1, 1]) m('dark').rod([hx + s * 0.6, hy + 1.9, 0.5], [hx + s * 0.6, d.deckY - 0.3, 0.5], 0.03)
    },
    [L, thM, segSpan, driveZ, g, c.mouldLengthM, c.supportedLengthM],
  )

  const sprite = softSprite()

  return (
    <group>
      {/* SOLIDIFYING STRAND (multi-strand supported via cloned offset groups) */}
      {strandOffsets.map((zOff, idx) => (
        <group
          key={idx}
          position={[0, 0, zOff]}
          onClick={(e) => {
            e.stopPropagation()
            selectComponent('strand')
          }}
        >
          {/* Outer solidifying shell */}
          <mesh geometry={shellGeo} renderOrder={2}>
            <HotSteel
              vertexColors
              glow={isTempMode ? 0.7 : 1.25}
              transparent={shellOpacity < 0.98}
              opacity={shellOpacity}
              depthWrite={shellOpacity >= 0.98}
              side={isLongitudinal ? THREE.DoubleSide : THREE.FrontSide}
            />
          </mesh>
          {/* Inner liquid crater core (stays bright and solid inside translucent shell!) */}
          <mesh geometry={coreGeo} renderOrder={1}>
            <Molten glow={2.4} />
          </mesh>
        </group>
      ))}

      {/* CROSS-SECTION RING INDICATOR when inspectionMode === 'crossSection' */}
      {inspectionMode === 'crossSection' && (
        <group position={[crossPt.x, crossPt.y, 0]} rotation={[0, 0, crossPt.angle]}>
          <mesh>
            <boxGeometry args={[thM + 0.14, 0.06, wM + 0.16]} />
            <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={1.6} transparent opacity={0.45} />
          </mesh>
          {crossLiqFrac > 0.02 && (
            <mesh>
              <boxGeometry args={[thM * crossLiqFrac, 0.09, wM * (0.2 + 0.8 * crossLiqFrac)]} />
              <meshStandardMaterial color="#fef08a" emissive="#f97316" emissiveIntensity={2.2} />
            </mesh>
          )}
        </group>
      )}

      {/* INSTANCED SPLIT GUIDE ROLLS */}
      <instancedMesh
        key={`rolls-${rollCount}`}
        ref={rollInstRef}
        args={[rollGeo, undefined, rollCount]}
        castShadow
        receiveShadow
        frustumCulled={false}
        onClick={(e) => {
          e.stopPropagation()
          selectComponent('segments')
        }}
      >
        <Ind p="steel" color="#a9a39d" roughness={0.42} hl={selected === 'segments'} />
      </instancedMesh>

      {/* INSTANCED ROLL BEARING BLOCKS (ends + intermediate) */}
      <instancedMesh key={`bearings-${rollCount}`} ref={bearingInstRef} args={[undefined, undefined, rollCount * 4]} castShadow receiveShadow frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <Ind p="machine" color={isMaintenance ? '#f59e0b' : '#6d7478'} />
      </instancedMesh>

      {/* SUPPORT GIRDERS, PIPING, HOOD */}
      <Parts parts={support} op={Math.max(0.12, isLongitudinal ? 0.25 : opSeg)} tint={isWaterMode ? { water: '#0ea5e9' } : undefined} />

      {/* MODULAR SEGMENT FRAMES & HYDRAULIC CLAMPING CYLINDERS */}
      <group
        onClick={(e) => {
          e.stopPropagation()
          selectComponent('segments')
        }}
      >
        {L.segments.map((seg) => {
          const faults = useSimStore.getState().sim.faults
          const fault =
            (faults.includes('hydLoss') && seg.index === 8 % L.segments.length) || (faults.includes('rollGap') && seg.index === 4 % L.segments.length)
          const pt = pathPoint(g, (seg.s0 + seg.s1) / 2)
          return (
            <group key={seg.index} position={[pt.x, pt.y, 0]} rotation={[0, 0, pt.angle]}>
              <SegmentFrame
                len={Math.max(0.6, seg.s1 - seg.s0 + seg.pitch * 0.35)}
                rows={seg.rollPairs.length}
                span={segSpan}
                thM={thM}
                ex={seg.index === Math.min(L.segments.length - 1, 3) ? isExplodedSeg * 1.4 : 0}
                foot={seg.kind === 'foot'}
                op={isLongitudinal ? 0.16 : opSeg}
                hl={selected === 'segments'}
                tint={fault ? { machine: '#dc2626', blue: '#ef4444' } : isMaintenance ? { blue: '#38bdf8' } : seg.kind === 'straightener' ? { machine: '#8d9296' } : undefined}
              />
            </group>
          )
        })}
      </group>

      {/* SECONDARY COOLING: NOZZLES, WATER DROPLETS, STEAM */}
      <group
        onClick={(e) => {
          e.stopPropagation()
          selectComponent('sprays')
        }}
      >
        <instancedMesh key={`nozzles-${nozzleMeta.length}`} ref={nozzleInstRef} args={[undefined, undefined, Math.max(1, nozzleMeta.length)]} frustumCulled={false}>
          <cylinderGeometry args={[0.014, 0.034, 0.13, 10]} />
          <Ind p="brass" emissive={isWaterMode ? '#0ea5e9' : '#000'} emissiveIntensity={isWaterMode ? 0.9 : 0} />
        </instancedMesh>
      </group>
      <points key={`spray-${particleCount}`} ref={sprayRef} frustumCulled={false} raycast={() => null}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[sprayPos, 3]} />
        </bufferGeometry>
        <pointsMaterial map={sprite} color={isWaterMode ? '#38bdf8' : '#e4f2f8'} size={isWaterMode ? 0.11 : 0.075} transparent opacity={isWaterMode ? 0.9 : 0.5} depthWrite={false} />
      </points>
      {steamCount > 0 && (
        <points key={`steam-${steamCount}`} ref={steamRef} frustumCulled={false} raycast={() => null}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[steamPos, 3]} />
          </bufferGeometry>
          <pointsMaterial map={sprite} color="#f2f5f6" size={2.6} transparent opacity={0.085} depthWrite={false} />
        </points>
      )}
    </group>
  )
}

interface SegmentFrameProps {
  len: number
  rows: number
  span: number
  thM: number
  ex: number
  foot: boolean
  op: number
  hl: boolean
  tint?: Partial<Record<PaintName, string>>
}

/**
 * One strand guide segment: welded inner and outer frame (side beams + a cross beam behind every
 * roll), four tie rods with clamping cylinders, spray headers and lifting lugs.
 * Local axes: x = strand normal (+x is the inner radius / top), y = casting direction, z = across.
 */
function SegmentFrame({ len, rows, span, thM, ex, foot, op, hl, tint }: SegmentFrameProps) {
  const parts = useParts(
    (m) => {
      const zSide = span / 2 - 0.12
      for (const side of foot ? [-1] : [-1, 1]) {
        const x = side * (thM / 2 + 0.47 + ex)
        const f = m('machine')
        for (const s of [-1, 1]) {
          f.rbox(x, 0, s * zSide, 0.26, len, 0.16, 0.02)
          f.box(x + side * 0.14, 0, s * zSide, 0.03, len, 0.24)
        }
        const n = Math.max(2, rows)
        for (let i = 0; i < n; i++) {
          const y = -len / 2 + (len * (i + 0.5)) / n
          f.box(x + side * 0.02, y, 0, 0.2, 0.05, span - 0.3)
          f.box(x + side * 0.13, y, 0, 0.025, 0.14, span - 0.3)
          // Spray header between the rolls
          if (i < n - 1) m('galv').cyl(side * (thM / 2 + 0.36 + ex), y + len / n / 2, 0, 0.022, span - 0.35, 'z', 8)
        }
        for (const z of [-0.17, 0.17]) f.box(x + side * 0.03, 0, z * span, 0.2, len * 0.96, 0.03)
      }
      if (foot) return
      for (const yl of [-len * 0.36, len * 0.36])
        for (const s of [-1, 1]) {
          const z = s * zSide
          const xi = thM / 2 + 0.62 + ex * 1.05
          m('steel').cyl(-ex * 0.02, yl, z, 0.042, thM + 1.1 + ex * 2.1, 'x', 14)
          m('dark').cyl(xi + 0.03, yl, z, 0.15, 0.06, 'x', 24)
          m('blue').cyl(xi + 0.17, yl, z, 0.115, 0.26, 'x', 24)
          m('dark').cyl(xi + 0.32, yl, z, 0.125, 0.05, 'x', 24)
          m('steel').bolts(xi + 0.35, yl, z, 0.085, 6, 'x', 0.016)
          m('steel').cyl(-(thM / 2 + 0.66 + ex), yl, z, 0.075, 0.07, 'x', 6)
          m('rubber').pipe([[xi + 0.17, yl, z - s * 0.11], [xi + 0.2, yl * 0.6, z - s * 0.24], [xi - 0.02, yl * 0.25, z - s * 0.24]], 0.016, 6)
        }
      for (const s of [-1, 1]) m('yellow').torus(thM / 2 + 0.68 + ex, 0, s * span * 0.25, 0.075, 0.02, 'z', 14)
    },
    [len, rows, span, thM, ex, foot],
  )
  return <Parts parts={parts} op={op} hl={hl} tint={tint} />
}
