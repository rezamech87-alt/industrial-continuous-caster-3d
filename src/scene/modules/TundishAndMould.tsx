/**
 * Tundish Car, Tundish (cover, dam, weir, rising inclusions, stopper rod or slide gate),
 * Submerged Entry Nozzle (SEN), Water-Cooled Copper Mould (wide & narrow plates, water jackets,
 * cooling slots, mould powder/slag layer, double-roll jets, thermocouple grid, exploded mode,
 * breakout teaching tear), and Mould Oscillator (hydraulic cylinders OR electromechanical eccentric).
 */
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Edges } from '@react-three/drei'
import * as THREE from 'three'
import { componentOpacity, useSimStore } from '../../store/useSimStore'
import { CASTER_TYPES } from '../../sim/config'
import { shellMatProps } from '../materials'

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
  const tSpec = CASTER_TYPES[c.type]
  const wM = c.widthMm / 1000
  const thM = tSpec.shape === 'round' ? wM : c.thicknessMm / 1000
  const mouldH = c.mouldLengthM + 0.1
  const tundishY = g.meniscusY + 1.55

  const opTundish = componentOpacity({ globalTransparency: globalT, componentTransparency: compT }, 'tundish')
  const opSen = componentOpacity({ globalTransparency: globalT, componentTransparency: compT }, 'sen')
  const opMould = componentOpacity({ globalTransparency: globalT, componentTransparency: compT }, 'mould')

  const mouldGroupRef = useRef<THREE.Group>(null)
  const tundishSteelRef = useRef<THREE.Mesh>(null)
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

  // Strand Z offsets for multi-strand casters (Types B, C, D)
  const strandOffsets = useMemo(() => {
    const n = c.strands
    if (n <= 1) return [0]
    const pitch = tSpec.strandPitchM || 1.3
    return Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * pitch)
  }, [c.strands, tSpec.strandPitchM])

  const tundishSpanZ = Math.max(3.6, strandOffsets.length * (tSpec.strandPitchM || 1.4) + 1.6)

  useFrame(() => {
    const { sim, ctx: curCtx } = useSimStore.getState()
    // 1. Mould sinusoidal oscillation (with optional 10x exaggeration)
    if (mouldGroupRef.current) {
      const strokeM = (sim.oscStroke / 1000) * (oscExaggerated ? 12 : 1.5)
      const dy = (strokeM / 2) * Math.sin(sim.oscPhase)
      mouldGroupRef.current.position.y = g.meniscusY - mouldH * 0.45 + dy
    }
    if (eccShaftRef.current) {
      eccShaftRef.current.rotation.z = sim.oscPhase
    }
    // 2. Tundish steel pool height
    if (tundishSteelRef.current) {
      const frac = Math.max(0.05, Math.min(1, sim.tundishT / (curCtx.cfg.tundishUsableT + curCtx.heelT)))
      tundishSteelRef.current.scale.y = frac
      tundishSteelRef.current.position.y = 0.14 + frac * 0.56
      tundishSteelRef.current.visible = sim.tundishT > 0.2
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
      mesh.position.x = -1.2 + phase * 2.2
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
        {/* Rail-mounted tundish car portal frame */}
        <mesh position={[0, -0.35, tundishSpanZ / 2 + 0.45]} castShadow>
          <boxGeometry args={[3.4, 0.4, 0.35]} />
          <meshStandardMaterial color="#475569" metalness={0.6} roughness={0.45} />
        </mesh>
        <mesh position={[0, -0.35, -(tundishSpanZ / 2 + 0.45)]} castShadow>
          <boxGeometry args={[3.4, 0.4, 0.35]} />
          <meshStandardMaterial color="#475569" metalness={0.6} roughness={0.45} />
        </mesh>

        {/* Tundish refractory vessel outer shell */}
        <mesh position={[0, 0.65, 0]} castShadow>
          <boxGeometry args={[2.9, 1.35, tundishSpanZ]} />
          <meshStandardMaterial {...shellMatProps(isLongitudinal ? 0.22 : opTundish, selected === 'tundish' ? '#64748b' : '#4b5563', 0.45, 0.65)} />
          <Edges color="#94a3b8" />
        </mesh>
        {/* Tundish insulated cover */}
        <mesh position={[0, 1.38, 0]}>
          <boxGeometry args={[3.0, 0.14, tundishSpanZ + 0.1]} />
          <meshStandardMaterial {...shellMatProps(isLongitudinal ? 0.18 : opTundish, '#334155', 0.5, 0.6)} />
        </mesh>

        {/* Liquid steel pool inside tundish */}
        <mesh ref={tundishSteelRef} position={[0, 0.65, 0]}>
          <boxGeometry args={[2.62, 1.05, tundishSpanZ - 0.32]} />
          <meshStandardMaterial color="#ff9d2e" emissive="#ff6a00" emissiveIntensity={1.55} roughness={0.25} />
        </mesh>
        {/* Basic tundish covering slag layer */}
        <mesh position={[0, 1.18, 0]}>
          <boxGeometry args={[2.6, 0.08, tundishSpanZ - 0.34]} />
          <meshStandardMaterial color="#57534e" roughness={0.95} />
        </mesh>

        {/* Internal refractory weir (from top) and dam (from bottom) */}
        <mesh position={[-0.65, 0.85, 0]}>
          <boxGeometry args={[0.14, 0.72, tundishSpanZ - 0.36]} />
          <meshStandardMaterial color="#d6d3d1" roughness={0.9} />
        </mesh>
        <mesh position={[-0.15, 0.38, 0]}>
          <boxGeometry args={[0.14, 0.56, tundishSpanZ - 0.36]} />
          <meshStandardMaterial color="#e7e5e4" roughness={0.9} />
        </mesh>

        {/* Animated rising non-metallic inclusions floating into slag */}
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

        {/* Stopper rod OR tundish slide gate for each strand */}
        <group ref={stopperRef}>
          {strandOffsets.map((zOff, i) =>
            c.flowControl === 'stopper' ? (
              <group key={i} position={[0, 0, zOff]}>
                <mesh position={[0, 1.15, 0]}>
                  <cylinderGeometry args={[0.065, 0.055, 2.25, 14]} />
                  <meshStandardMaterial color="#e2e8f0" roughness={0.75} />
                </mesh>
                {/* Stopper gooseneck actuator arm */}
                <mesh position={[0.45, 2.15, 0]}>
                  <boxGeometry args={[0.95, 0.12, 0.14]} />
                  <meshStandardMaterial color="#f97316" metalness={0.5} roughness={0.4} />
                </mesh>
              </group>
            ) : (
              <mesh key={i} position={[0, -0.08, zOff]}>
                <boxGeometry args={[0.46, 0.16, 0.34]} />
                <meshStandardMaterial color="#dc2626" metalness={0.5} roughness={0.45} />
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
            <mesh>
              <cylinderGeometry args={[0.085, 0.08, 1.45, 16]} />
              <meshStandardMaterial {...shellMatProps(opSen, selected === 'sen' ? '#cbd5e1' : '#9ca3af', 0.15, 0.85)} />
            </mesh>
            {/* Zirconia slag band at meniscus */}
            <mesh position={[0, -0.52, 0]}>
              <cylinderGeometry args={[0.092, 0.092, 0.22, 16]} />
              <meshStandardMaterial color="#d6d3d1" roughness={0.7} />
            </mesh>
            {/* Double-roll flow visual indicators inside upper mould */}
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
              {/* Wide copper plates (front +X and back -X) */}
              <mesh position={[thM / 2 + 0.035 + ex, 0, 0]} castShadow>
                <boxGeometry args={[0.06, mouldH, wM + 0.16]} />
                <meshStandardMaterial {...shellMatProps(isLongitudinal ? 0.15 : opMould, '#c26d3a', 0.82, 0.3)} />
                <Edges color="#fb923c" />
              </mesh>
              <mesh position={[-(thM / 2 + 0.035 + ex), 0, 0]} castShadow>
                <boxGeometry args={[0.06, mouldH, wM + 0.16]} />
                <meshStandardMaterial {...shellMatProps(opMould, '#c26d3a', 0.82, 0.3)} />
                <Edges color="#fb923c" />
              </mesh>

              {/* Narrow tapered copper plates (+Z and -Z) */}
              <mesh position={[0, 0, wM / 2 + 0.035 + ex]} rotation={[0.015, 0, 0]}>
                <boxGeometry args={[thM + 0.04, mouldH, 0.06]} />
                <meshStandardMaterial {...shellMatProps(isLongitudinal ? 0.15 : opMould, '#b45309', 0.82, 0.3)} />
              </mesh>
              <mesh position={[0, 0, -(wM / 2 + 0.035 + ex)]} rotation={[-0.015, 0, 0]}>
                <boxGeometry args={[thM + 0.04, mouldH, 0.06]} />
                <meshStandardMaterial {...shellMatProps(opMould, '#b45309', 0.82, 0.3)} />
              </mesh>

              {/* Heavy steel water jackets with blue cooling water manifolds */}
              <mesh position={[thM / 2 + 0.22 + ex * 2, 0, 0]} castShadow>
                <boxGeometry args={[0.26, mouldH * 0.94, wM + 0.38]} />
                <meshStandardMaterial {...shellMatProps(isLongitudinal ? 0.12 : opMould, inspectionMode === 'waterFlow' ? '#0284c7' : '#334155', 0.55, 0.5)} />
                <Edges color={inspectionMode === 'waterFlow' ? '#38bdf8' : '#64748b'} />
              </mesh>
              <mesh position={[-(thM / 2 + 0.22 + ex * 2), 0, 0]} castShadow>
                <boxGeometry args={[0.26, mouldH * 0.94, wM + 0.38]} />
                <meshStandardMaterial {...shellMatProps(opMould, inspectionMode === 'waterFlow' ? '#0284c7' : '#334155', 0.55, 0.5)} />
                <Edges color={inspectionMode === 'waterFlow' ? '#38bdf8' : '#64748b'} />
              </mesh>

              {/* Mould powder (dark granular top) & molten slag film */}
              <mesh position={[0, mouldH * 0.46, 0]}>
                <boxGeometry args={[thM * 0.96, 0.04, wM * 0.96]} />
                <meshStandardMaterial color="#3f3f46" roughness={0.95} />
              </mesh>
              <mesh position={[0, mouldH * 0.42, 0]}>
                <boxGeometry args={[thM * 0.97, 0.03, wM * 0.97]} />
                <meshStandardMaterial color="#fbbf24" emissive="#d97706" emissiveIntensity={1.0} roughness={0.3} />
              </mesh>

              {/* Thermocouple dots on wide copper plate (3 rows × 5 visual pins) */}
              {idx === 0 &&
                [0.28, 0.08, -0.12].map((ry, r) =>
                  [-0.6, -0.3, 0, 0.3, 0.6].map((rz, k) => (
                    <mesh key={`${r}-${k}`} position={[thM / 2 + 0.07 + ex, ry, rz * (wM * 0.65)]}>
                      <sphereGeometry args={[0.025, 8, 8]} />
                      <meshStandardMaterial color={isBreakout ? '#ef4444' : '#38bdf8'} emissive={isBreakout ? '#ef4444' : '#0284c7'} emissiveIntensity={1.1} />
                    </mesh>
                  )),
                )}

              {/* Sticker thermal wave spot (visible during sticker fault or breakout teaching view) */}
              {idx === 0 && (
                <mesh ref={stickerSpotRef} visible={false}>
                  <sphereGeometry args={[0.11, 14, 14]} />
                  <meshStandardMaterial color="#fef08a" emissive="#ef4444" emissiveIntensity={2.6} />
                </mesh>
              )}
            </group>
          )
        })}

        {/* Breakout liquid steel escape teaching visual below mould (calm, factual) */}
        <mesh ref={breakoutPlumeRef} position={[thM / 2 + 0.14, -mouldH * 0.65, 0]} visible={false}>
          <coneGeometry args={[0.24, 0.65, 14]} />
          <meshStandardMaterial color="#fde047" emissive="#ff5500" emissiveIntensity={2.8} transparent opacity={0.9} />
        </mesh>
      </group>

      {/* 8. MOULD OSCILLATOR (Hydraulic cylinders OR Electromechanical eccentric drive) */}
      <group
        position={[0, g.meniscusY - mouldH * 0.55, 0]}
        onClick={(e) => {
          e.stopPropagation()
          selectComponent('oscillator')
        }}
      >
        {/* Oscillator lifting table frame */}
        <mesh position={[-1.05, 0, 0]} castShadow>
          <boxGeometry args={[1.4, 0.24, Math.max(2.2, tundishSpanZ * 0.72)]} />
          <meshStandardMaterial color={selected === 'oscillator' ? '#fb923c' : '#475569'} metalness={0.6} roughness={0.45} />
        </mesh>

        {c.oscillator === 'hydraulic' ? (
          /* Servo-hydraulic oscillator cylinders on leaf springs */
          <group position={[-1.5, -0.55, 0]}>
            {[-0.85, 0.85].map((z, i) => (
              <group key={i} position={[0, 0, z]}>
                <mesh castShadow>
                  <cylinderGeometry args={[0.14, 0.14, 1.05, 16]} />
                  <meshStandardMaterial color="#0284c7" metalness={0.55} roughness={0.35} />
                </mesh>
                <mesh position={[0, 0.65, 0]}>
                  <cylinderGeometry args={[0.075, 0.075, 0.5, 14]} />
                  <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.18} />
                </mesh>
              </group>
            ))}
          </group>
        ) : (
          /* Electromechanical oscillator: motor + gearbox + eccentric shaft */
          <group position={[-1.7, -0.45, 0]}>
            <mesh position={[0, 0, 1.35]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.28, 0.28, 0.75, 18]} />
              <meshStandardMaterial color="#2563eb" metalness={0.55} roughness={0.4} />
            </mesh>
            <mesh position={[0, 0, 0.65]}>
              <boxGeometry args={[0.55, 0.55, 0.55]} />
              <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.45} />
            </mesh>
            <mesh ref={eccShaftRef} position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.1, 0.1, 1.9, 14]} />
              <meshStandardMaterial color="#f59e0b" metalness={0.7} roughness={0.3} />
            </mesh>
          </group>
        )}
      </group>
    </group>
  )
}
