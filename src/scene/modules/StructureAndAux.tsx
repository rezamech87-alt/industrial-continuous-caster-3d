/**
 * Steel plant structure, casting platform, walkways, stairs, railings,
 * hydraulic station, lubrication skid, cooling water plant + elevated emergency tank,
 * control pulpit + electrical room, and 1.75 m scale person silhouette.
 */
import { useMemo } from 'react'
import { Edges } from '@react-three/drei'
import { componentOpacity, useSimStore } from '../../store/useSimStore'
import { shellMatProps } from '../materials'

export function StructureAndAux() {
  const ctx = useSimStore((s) => s.ctx)
  const selectComponent = useSimStore((s) => s.selectComponent)
  const selected = useSimStore((s) => s.selectedComponent)
  const globalT = useSimStore((s) => s.globalTransparency)
  const compT = useSimStore((s) => s.componentTransparency)
  const showScalePerson = useSimStore((s) => s.showScalePerson)
  const inspectionMode = useSimStore((s) => s.inspectionMode)

  const g = ctx.layout.geom
  const deckY = g.meniscusY + 0.1
  const runoutEndX = g.radiusM + Math.max(20, ctx.layout.runoutEndS - g.arcEndS)

  const opStruct = componentOpacity({ globalTransparency: globalT, componentTransparency: compT }, 'structure')
  const opHyd = componentOpacity({ globalTransparency: globalT, componentTransparency: compT }, 'hydraulics')
  const opWater = componentOpacity({ globalTransparency: globalT, componentTransparency: compT }, 'waterSystem')
  const opPulpit = componentOpacity({ globalTransparency: globalT, componentTransparency: compT }, 'pulpit')

  const columns = useMemo(
    () => [
      [-6, -5.5], [-6, 5.5], [4, -5.5], [4, 5.5], [12, -5.5], [12, 5.5],
      [22, -5.5], [22, 5.5], [34, -5.5], [34, 5.5],
    ],
    [],
  )

  const waterHighlight = inspectionMode === 'waterFlow'

  return (
    <group>
      {/* Heavy industrial floor slab */}
      <mesh position={[runoutEndX * 0.42, -1.65, 0]} receiveShadow>
        <boxGeometry args={[runoutEndX + 26, 0.3, 28]} />
        <meshStandardMaterial color="#181d25" roughness={0.92} metalness={0.12} />
      </mesh>
      {/* Scale flume trench below pass line */}
      <mesh position={[g.radiusM + 10, -1.48, 0]}>
        <boxGeometry args={[34, 0.08, 3.2]} />
        <meshStandardMaterial color={waterHighlight ? '#0284c7' : '#0f2537'} roughness={0.3} metalness={0.2} />
      </mesh>

      {/* 1. STEEL STRUCTURE & CASTING PLATFORM */}
      <group
        onClick={(e) => {
          e.stopPropagation()
          selectComponent('structure')
        }}
      >
        {/* Main H-columns supporting casting floor */}
        {columns.slice(0, 6).map(([x, z], i) => (
          <mesh key={i} position={[x, deckY / 2 - 0.75, z]} castShadow receiveShadow>
            <boxGeometry args={[0.48, deckY + 1.5, 0.48]} />
            <meshStandardMaterial {...shellMatProps(opStruct, selected === 'structure' ? '#64748b' : '#3a4659', 0.65, 0.45)} />
            {opStruct < 0.95 && <Edges color="#94a3b8" />}
          </mesh>
        ))}

        {/* Casting platform deck (split around mould opening at x=0, z=0) */}
        <mesh position={[-4.2, deckY, 0]} receiveShadow castShadow>
          <boxGeometry args={[5.8, 0.32, 11.4]} />
          <meshStandardMaterial {...shellMatProps(opStruct, '#2d3748', 0.5, 0.7)} />
          {opStruct < 0.95 && <Edges color="#64748b" />}
        </mesh>
        <mesh position={[4.5, deckY, 0]} receiveShadow castShadow>
          <boxGeometry args={[6.4, 0.32, 11.4]} />
          <meshStandardMaterial {...shellMatProps(opStruct, '#2d3748', 0.5, 0.7)} />
          {opStruct < 0.95 && <Edges color="#64748b" />}
        </mesh>
        <mesh position={[0, deckY, -4.1]} receiveShadow>
          <boxGeometry args={[2.8, 0.32, 3.2]} />
          <meshStandardMaterial {...shellMatProps(opStruct, '#2d3748', 0.5, 0.7)} />
        </mesh>
        <mesh position={[0, deckY, 4.1]} receiveShadow>
          <boxGeometry args={[2.8, 0.32, 3.2]} />
          <meshStandardMaterial {...shellMatProps(opStruct, '#2d3748', 0.5, 0.7)} />
        </mesh>

        {/* Safety railings along casting platform */}
        {[5.55, -5.55].map((z, idx) => (
          <group key={idx}>
            <mesh position={[0.4, deckY + 1.05, z]}>
              <boxGeometry args={[14.8, 0.06, 0.06]} />
              <meshStandardMaterial color="#eab308" roughness={0.4} metalness={0.3} />
            </mesh>
            <mesh position={[0.4, deckY + 0.55, z]}>
              <boxGeometry args={[14.8, 0.04, 0.04]} />
              <meshStandardMaterial color="#ca8a04" roughness={0.5} metalness={0.3} />
            </mesh>
          </group>
        ))}

        {/* Access stairs from ground level to casting platform */}
        <group position={[9.2, 0, 5.2]}>
          {Array.from({ length: 18 }).map((_, i) => {
            const frac = (i + 1) / 18
            return (
              <mesh key={i} position={[frac * 5.2, -1.3 + frac * (deckY + 1.3), 0]}>
                <boxGeometry args={[0.32, 0.06, 1.1]} />
                <meshStandardMaterial color="#475569" roughness={0.7} metalness={0.5} />
              </mesh>
            )
          })}
          {/* Stair stringer */}
          <mesh position={[2.6, deckY * 0.45 - 0.65, 0.55]} rotation={[0, 0, Math.atan2(deckY + 1.3, 5.2)]}>
            <boxGeometry args={[Math.hypot(5.2, deckY + 1.3), 0.16, 0.08]} />
            <meshStandardMaterial color="#eab308" roughness={0.5} />
          </mesh>
        </group>

        {/* Maintenance walkway along drive station */}
        <mesh position={[g.radiusM + 6, -0.4, -5.6]} receiveShadow>
          <boxGeometry args={[16, 0.15, 1.8]} />
          <meshStandardMaterial color="#334155" roughness={0.8} metalness={0.4} />
        </mesh>
      </group>

      {/* 19a. HYDRAULIC & LUBRICATION STATION */}
      <group
        position={[g.radiusM + 10, -1.5, -8.4]}
        onClick={(e) => {
          e.stopPropagation()
          selectComponent('hydraulics')
        }}
      >
        {/* Main HFC hydraulic reservoir */}
        <mesh position={[0, 1.1, 0]} castShadow>
          <boxGeometry args={[4.2, 1.8, 2.2]} />
          <meshStandardMaterial {...shellMatProps(opHyd, selected === 'hydraulics' ? '#0284c7' : '#1e3a5f', 0.45, 0.5)} />
          <Edges color="#38bdf8" />
        </mesh>
        {/* Two hydraulic pumps + motors */}
        {[-1.1, 1.1].map((x, i) => (
          <mesh key={i} position={[x, 2.35, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.32, 0.32, 1.0, 16]} />
            <meshStandardMaterial color="#3b82f6" metalness={0.5} roughness={0.4} />
          </mesh>
        ))}
        {/* Nitrogen accumulators */}
        {[-1.6, -1.0, -0.4].map((x, i) => (
          <mesh key={i} position={[x, 1.6, 1.4]} castShadow>
            <cylinderGeometry args={[0.18, 0.18, 2.1, 14]} />
            <meshStandardMaterial color="#dc2626" metalness={0.35} roughness={0.45} />
          </mesh>
        ))}
        {/* Automatic central grease lubrication unit */}
        <mesh position={[3.2, 0.9, 0.2]} castShadow>
          <cylinderGeometry args={[0.55, 0.55, 1.6, 16]} />
          <meshStandardMaterial color="#d97706" metalness={0.4} roughness={0.45} />
        </mesh>
      </group>

      {/* 19b. COOLING WATER PUMPS, SCALE PIT & ELEVATED EMERGENCY WATER TANK */}
      <group
        position={[g.radiusM + 20, -1.5, -8.5]}
        onClick={(e) => {
          e.stopPropagation()
          selectComponent('waterSystem')
        }}
      >
        {/* Mould closed-circuit pump skid & heat exchanger */}
        <mesh position={[-2.2, 0.9, 0]} castShadow>
          <boxGeometry args={[3.4, 1.6, 2.0]} />
          <meshStandardMaterial {...shellMatProps(opWater, waterHighlight ? '#0ea5e9' : '#0369a1', 0.35, 0.4)} />
          <Edges color="#7dd3fc" />
        </mesh>
        {/* Open spray water scale settling pit */}
        <mesh position={[2.2, 0.35, 0.2]}>
          <boxGeometry args={[3.8, 0.7, 2.6]} />
          <meshStandardMaterial color="#1e293b" roughness={0.8} />
        </mesh>
        <mesh position={[2.2, 0.72, 0.2]}>
          <boxGeometry args={[3.4, 0.08, 2.2]} />
          <meshStandardMaterial color="#0284c7" roughness={0.2} metalness={0.1} emissive={waterHighlight ? '#0284c7' : '#000000'} emissiveIntensity={waterHighlight ? 0.6 : 0} />
        </mesh>
        {/* Elevated gravity emergency water tank tower */}
        <group position={[6.2, 0, -0.5]}>
          {[[-1.1, -1.1], [1.1, -1.1], [-1.1, 1.1], [1.1, 1.1]].map(([lx, lz], i) => (
            <mesh key={i} position={[lx, (deckY + 4) / 2, lz]}>
              <cylinderGeometry args={[0.14, 0.14, deckY + 4, 10]} />
              <meshStandardMaterial color="#475569" metalness={0.6} roughness={0.5} />
            </mesh>
          ))}
          <mesh position={[0, deckY + 5.8, 0]} castShadow>
            <cylinderGeometry args={[1.9, 1.9, 3.8, 24]} />
            <meshStandardMaterial {...shellMatProps(opWater, waterHighlight ? '#38bdf8' : '#0284c7', 0.3, 0.45)} />
            <Edges color="#bae6fd" />
          </mesh>
          {/* Emergency downcomer pipe */}
          <mesh position={[0, (deckY + 4) / 2, 0]}>
            <cylinderGeometry args={[0.18, 0.18, deckY + 4, 12]} />
            <meshStandardMaterial color="#38bdf8" metalness={0.4} roughness={0.4} />
          </mesh>
        </group>
      </group>

      {/* 20. CONTROL PULPIT & ELECTRICAL VFD ROOM */}
      <group
        position={[4.6, deckY + 0.16, 4.3]}
        onClick={(e) => {
          e.stopPropagation()
          selectComponent('pulpit')
        }}
      >
        {/* Operator pulpit cabin overlooking mould */}
        <mesh position={[0, 1.45, 0]} castShadow>
          <boxGeometry args={[4.4, 2.7, 2.6]} />
          <meshStandardMaterial {...shellMatProps(opPulpit, selected === 'pulpit' ? '#64748b' : '#334155', 0.4, 0.6)} />
          <Edges color="#94a3b8" />
        </mesh>
        {/* Angled panoramic observation window */}
        <mesh position={[-1.0, 1.75, -1.32]}>
          <boxGeometry args={[3.4, 1.25, 0.08]} />
          <meshStandardMaterial color="#38bdf8" transparent opacity={0.35} metalness={0.9} roughness={0.1} />
        </mesh>
        {/* Illuminated HMI consoles inside pulpit */}
        <mesh position={[-0.6, 1.0, -0.7]}>
          <boxGeometry args={[2.6, 0.9, 0.7]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
        {[-1.3, -0.4, 0.5].map((x, i) => (
          <mesh key={i} position={[x, 1.65, -0.8]}>
            <boxGeometry args={[0.62, 0.38, 0.06]} />
            <meshStandardMaterial color="#0ea5e9" emissive="#0ea5e9" emissiveIntensity={0.65} />
          </mesh>
        ))}
        {/* Electrical / VFD cabinet room beside pulpit */}
        <mesh position={[4.5, 1.6, 0.4]} castShadow>
          <boxGeometry args={[4.2, 3.0, 3.4]} />
          <meshStandardMaterial {...shellMatProps(opPulpit, '#263142', 0.5, 0.55)} />
          <Edges color="#64748b" />
        </mesh>
      </group>

      {/* 1.75 m SCALE PERSON SILHOUETTE on casting floor & ground level */}
      {showScalePerson && (
        <group>
          <ScalePerson position={[2.8, deckY + 0.16, 3.1]} />
          <ScalePerson position={[g.radiusM + 5.5, -1.5, 3.8]} />
        </group>
      )}
    </group>
  )
}

function ScalePerson({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Boots/legs */}
      <mesh position={[-0.1, 0.44, 0]}>
        <cylinderGeometry args={[0.065, 0.06, 0.88, 10]} />
        <meshStandardMaterial color="#64748b" roughness={0.8} />
      </mesh>
      <mesh position={[0.1, 0.44, 0]}>
        <cylinderGeometry args={[0.065, 0.06, 0.88, 10]} />
        <meshStandardMaterial color="#64748b" roughness={0.8} />
      </mesh>
      {/* Torso with reflective hi-vis vest */}
      <mesh position={[0, 1.16, 0]}>
        <cylinderGeometry args={[0.18, 0.15, 0.6, 12]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.6} />
      </mesh>
      {/* Head + safety helmet */}
      <mesh position={[0, 1.6, 0]}>
        <sphereGeometry args={[0.12, 12, 12]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.7} />
      </mesh>
      <mesh position={[0, 1.68, 0]}>
        <sphereGeometry args={[0.14, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
        <meshStandardMaterial color="#facc15" roughness={0.35} />
      </mesh>
    </group>
  )
}
