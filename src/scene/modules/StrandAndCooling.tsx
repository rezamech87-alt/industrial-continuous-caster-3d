/**
 * Solidifying Steel Strand (outer shell + inner liquid crater core driven by Lagrangian slices),
 * Instanced Guide Rolls & Split-Roll Bearings rotating at exact strand surface speed,
 * Modular Curved/Straightener/Horizontal Segments with Hydraulic Clamping Cylinders & Exploded mode,
 * Secondary Spray Cooling Nozzles, Headers & Steam/Water Particles.
 */
import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Edges } from '@react-three/drei'
import * as THREE from 'three'
import { componentOpacity, useSimStore } from '../../store/useSimStore'
import { CASTER_TYPES } from '../../sim/config'
import { pathPoint } from '../../sim/geometry'
import { shellAt, sliceAt } from '../../sim/engine'
import { shellMatProps, steelColor, thermalHeatmapColor } from '../materials'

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
  const tSpec = CASTER_TYPES[c.type]
  const wM = c.widthMm / 1000
  const thM = tSpec.shape === 'round' ? wM : c.thicknessMm / 1000

  const opSeg = componentOpacity({ globalTransparency: globalT, componentTransparency: compT }, 'segments')
  const shellOpacity = Math.max(0.14, 1 - shellTransparency / 100)
  const isLongitudinal = inspectionMode === 'longitudinalSection'
  const isTempMode = inspectionMode === 'temperature'
  const isWaterMode = inspectionMode === 'waterFlow'
  const isExplodedSeg = inspectionMode === 'explodedSegment' ? Math.max(0.2, explodeFactor) : 0
  const isMaintenance = inspectionMode === 'maintenance'

  // Strand Z offsets for multi-strand casters
  const strandOffsets = useMemo(() => {
    const n = c.strands
    if (n <= 1) return [0]
    const pitch = tSpec.strandPitchM || 1.3
    return Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * pitch)
  }, [c.strands, tSpec.strandPitchM])

  const shellGeo = useMemo(() => createRibbonGeometry(STRAND_SAMPLES), [])
  const coreGeo = useMemo(() => createRibbonGeometry(STRAND_SAMPLES), [])
  useEffect(() => {
    return () => {
      shellGeo.dispose()
      coreGeo.dispose()
    }
  }, [shellGeo, coreGeo])

  // Instanced rolls (upper + lower for every rollPair across all strands)
  const rollCount = L.rolls.length * 2 * strandOffsets.length
  const rollInstRef = useRef<THREE.InstancedMesh>(null)
  const bearingInstRef = useRef<THREE.InstancedMesh>(null)
  const nozzleInstRef = useRef<THREE.InstancedMesh>(null)
  const sprayParticleRef = useRef<THREE.InstancedMesh>(null)

  const rollMeta = useMemo(() => {
    const list: { x: number; y: number; z: number; angle: number; r: number; len: number; upper: boolean; seg: number; driven: boolean; s: number }[] = []
    for (const zOff of strandOffsets) {
      for (const rp of L.rolls) {
        const pt = pathPoint(g, rp.s)
        // Outward normal to the strand in XY plane: (-ty, tx) points toward outer radius / -y
        const nx = -pt.ty
        const ny = pt.tx
        const r = rp.diameter / 2
        const off = thM / 2 + r + 0.015
        const len = wM + 0.28
        list.push({ x: pt.x + nx * off, y: pt.y + ny * off, z: zOff, angle: pt.angle, r, len, upper: false, seg: rp.segment, driven: rp.driven, s: rp.s })
        list.push({ x: pt.x - nx * off, y: pt.y - ny * off, z: zOff, angle: pt.angle, r, len, upper: true, seg: rp.segment, driven: rp.driven, s: rp.s })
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
        pts.push({
          x: pt.x + nx * side * (thM / 2 + 0.34),
          y: pt.y + ny * side * (thM / 2 + 0.34),
          z: 0,
          nx: -nx * side,
          ny: -ny * side,
          s,
          inner: side < 0,
        })
      }
    }
    return pts
  }, [c.mouldLengthM, c.supportedLengthM, g, thM, quality])

  const particleCount = quality === 'low' ? 60 : quality === 'medium' ? 120 : 180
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
        for (const side of [-1, 1]) {
          dummyObj.position.set(rm.x, rm.y, rm.z + side * (rm.len / 2 + 0.08))
          dummyObj.rotation.set(0, 0, rm.angle)
          dummyObj.scale.set(rm.r * 1.4, rm.r * 1.4, 0.14)
          dummyObj.updateMatrix()
          bearingInstRef.current.setMatrixAt(bi++, dummyObj.matrix)
        }
      }
      bearingInstRef.current.instanceMatrix.needsUpdate = true
    }
  }, [nozzleMeta, rollMeta, dummyObj])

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
        const spin = rollSpinRef.current / rm.r * (rm.upper ? -1 : 1)
        const ex = rm.seg === explodeSegIdx ? isExplodedSeg * 0.9 * (rm.upper ? -1 : 1) : 0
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

    // 3. Animate spray water & mist particles (capped count for smooth FPS)
    if (sprayParticleRef.current && nozzleMeta.length > 0) {
      const spraying = sim.speed > 0.05 || sim.op === 'steadyCasting' || isWaterMode
      for (let i = 0; i < particleCount; i++) {
        if (!spraying) {
          dummyObj.scale.setScalar(0)
          dummyObj.updateMatrix()
          sprayParticleRef.current.setMatrixAt(i, dummyObj.matrix)
          continue
        }
        const nm = nozzleMeta[i % nozzleMeta.length]
        const phase = (sim.t * 2.2 + i * 0.137) % 1
        const spreadZ = ((i * 7919) % 100 / 100 - 0.5) * wM * 0.9
        const dist = 0.04 + phase * 0.34
        dummyObj.position.set(nm.x + nm.nx * dist, nm.y + nm.ny * dist, nm.z + spreadZ)
        const sz = (0.025 + phase * 0.045) * (isWaterMode ? 1.8 : 1.0)
        dummyObj.scale.setScalar(sz)
        dummyObj.updateMatrix()
        sprayParticleRef.current.setMatrixAt(i, dummyObj.matrix)
      }
      sprayParticleRef.current.instanceMatrix.needsUpdate = true
    }
  })

  // Cross-section inspection disc geometry at `sectionS`
  const crossPt = pathPoint(g, Math.min(c.supportedLengthM + 8, Math.max(0.2, sectionS)))
  const crossShellMm = shellAt(useSimStore.getState().sim, ctx, sectionS) ?? ctx.half
  const crossLiqFrac = Math.max(0, (ctx.half - crossShellMm) / ctx.half)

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
            <meshStandardMaterial
              vertexColors
              emissive="#ff4d00"
              emissiveIntensity={isTempMode ? 0.25 : 0.42}
              roughness={0.5}
              metalness={0.25}
              transparent={shellOpacity < 0.98}
              opacity={shellOpacity}
              depthWrite={shellOpacity >= 0.98}
              side={isLongitudinal ? THREE.DoubleSide : THREE.FrontSide}
            />
          </mesh>
          {/* Inner liquid crater core (stays bright and solid inside translucent shell!) */}
          <mesh geometry={coreGeo} renderOrder={1}>
            <meshStandardMaterial color="#fff1a8" emissive="#ff8c00" emissiveIntensity={2.1} roughness={0.2} />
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

      {/* INSTANCED GUIDE ROLLS */}
      <instancedMesh
        ref={rollInstRef}
        args={[undefined, undefined, rollCount]}
        castShadow
        receiveShadow
        onClick={(e) => {
          e.stopPropagation()
          selectComponent('segments')
        }}
      >
        <cylinderGeometry args={[1, 1, 1, 16]} />
        <meshStandardMaterial
          color={selected === 'segments' ? '#94a3b8' : '#7b8794'}
          metalness={0.82}
          roughness={0.28}
        />
      </instancedMesh>

      {/* INSTANCED ROLL BEARING BLOCKS */}
      <instancedMesh ref={bearingInstRef} args={[undefined, undefined, rollCount * 2]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color={isMaintenance ? '#f59e0b' : '#3b4758'} metalness={0.55} roughness={0.45} />
      </instancedMesh>

      {/* MODULAR SEGMENT FRAMES & HYDRAULIC CLAMPING CYLINDERS */}
      <group
        onClick={(e) => {
          e.stopPropagation()
          selectComponent('segments')
        }}
      >
        {L.segments.map((seg) => {
          const midS = (seg.s0 + seg.s1) / 2
          const len = Math.max(0.6, seg.s1 - seg.s0 + seg.pitch * 0.6)
          const pt = pathPoint(g, midS)
          const spanZ = Math.max(wM + 0.72, strandOffsets.length * (tSpec.strandPitchM || 1.4) + 0.5)
          const ex = seg.index === Math.min(L.segments.length - 1, 3) ? isExplodedSeg * 1.4 : 0
          const isFaultSeg =
            (useSimStore.getState().sim.faults.includes('hydLoss') && seg.index === 8 % L.segments.length) ||
            (useSimStore.getState().sim.faults.includes('rollGap') && seg.index === 4 % L.segments.length)
          const frameCol = isFaultSeg
            ? '#dc2626'
            : seg.kind === 'straightener'
              ? '#475569'
              : seg.kind === 'foot'
                ? '#64748b'
                : '#334155'

          return (
            <group key={seg.index} position={[pt.x, pt.y, 0]} rotation={[0, 0, pt.angle]}>
              {/* Outer-radius lower frame beam */}
              <mesh position={[thM / 2 + 0.44 + ex, 0, 0]} castShadow>
                <boxGeometry args={[0.22, len, spanZ]} />
                <meshStandardMaterial {...shellMatProps(isLongitudinal ? 0.16 : opSeg, frameCol, 0.58, 0.48)} />
                <Edges color={isFaultSeg ? '#fca5a5' : '#64748b'} />
              </mesh>
              {/* Inner-radius upper frame beam */}
              <mesh position={[-(thM / 2 + 0.44 + ex), 0, 0]} castShadow>
                <boxGeometry args={[0.22, len, spanZ]} />
                <meshStandardMaterial {...shellMatProps(isLongitudinal ? 0.16 : opSeg, frameCol, 0.58, 0.48)} />
                <Edges color={isFaultSeg ? '#fca5a5' : '#64748b'} />
              </mesh>
              {/* 4 Hydraulic Clamping Cylinders & Tie Rods per segment */}
              {seg.kind !== 'foot' &&
                [-len * 0.34, len * 0.34].map((yl, yi) =>
                  [-spanZ * 0.44, spanZ * 0.44].map((zl, zi) => (
                    <group key={`${yi}-${zi}`} position={[0, yl, zl]}>
                      {/* Tie rod */}
                      <mesh rotation={[0, 0, Math.PI / 2]}>
                        <cylinderGeometry args={[0.045, 0.045, thM + 1.15 + ex * 1.4, 8]} />
                        <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.25} />
                      </mesh>
                      {/* Clamping hydraulic cylinder on inner-radius frame */}
                      <mesh position={[-(thM / 2 + 0.72 + ex * 1.6), 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                        <cylinderGeometry args={[0.11, 0.11, 0.42, 12]} />
                        <meshStandardMaterial color={isFaultSeg ? '#ef4444' : isMaintenance ? '#38bdf8' : '#0284c7'} metalness={0.5} roughness={0.35} />
                      </mesh>
                    </group>
                  )),
                )}
            </group>
          )
        })}
      </group>

      {/* SECONDARY SPRAY COOLING HEADERS, INSTANCED NOZZLES & PARTICLES */}
      <group
        onClick={(e) => {
          e.stopPropagation()
          selectComponent('sprays')
        }}
      >
        <instancedMesh ref={nozzleInstRef} args={[undefined, undefined, Math.max(1, nozzleMeta.length)]}>
          <coneGeometry args={[0.055, 0.14, 8]} />
          <meshStandardMaterial color={isWaterMode ? '#38bdf8' : '#0284c7'} emissive={isWaterMode ? '#0ea5e9' : '#000'} emissiveIntensity={isWaterMode ? 0.9 : 0} />
        </instancedMesh>

        <instancedMesh ref={sprayParticleRef} args={[undefined, undefined, particleCount]}>
          <sphereGeometry args={[1, 6, 6]} />
          <meshStandardMaterial color="#7dd3fc" emissive="#38bdf8" emissiveIntensity={isWaterMode ? 1.1 : 0.4} transparent opacity={isWaterMode ? 0.65 : 0.35} depthWrite={false} />
        </instancedMesh>

        {/* Steam exhaust hood above bending/spray chamber */}
        <mesh position={[g.radiusM * 0.4, g.meniscusY * 0.65, 0]}>
          <boxGeometry args={[3.2, 1.1, wM + 1.8]} />
          <meshStandardMaterial {...shellMatProps(Math.min(0.45, opSeg), '#334155', 0.4, 0.7)} />
        </mesh>
      </group>
    </group>
  )
}
