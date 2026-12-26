/**
 * Ladle Turret (2 arms, slewing bearing, gear ring, main drive + emergency drive)
 * and Two Steel Ladles (refractory shell, live liquid steel fill level, slide gate, ladle shroud).
 * Directly driven by authoritative `sim.turretAngle`, `sim.ladles`, and `sim.ladleFlowTMin`.
 */
import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Edges } from '@react-three/drei'
import * as THREE from 'three'
import { componentOpacity, useSimStore } from '../../store/useSimStore'
import { shellMatProps } from '../materials'

const ARM_R = 5.0 // m ladle arm radius (matches Section 32 turret test: 5 m)

export function LadleTurret() {
  const ctx = useSimStore((s) => s.ctx)
  const selectComponent = useSimStore((s) => s.selectComponent)
  const selected = useSimStore((s) => s.selectedComponent)
  const globalT = useSimStore((s) => s.globalTransparency)
  const compT = useSimStore((s) => s.componentTransparency)

  const g = ctx.layout.geom
  const deckY = g.meniscusY + 0.1
  const turretBaseX = -ARM_R // so that at angle 0, arm 0 sits directly at x = 0 over the tundish!
  const ladleBaseY = deckY + 4.35

  const rotorRef = useRef<THREE.Group>(null)
  const steel0Ref = useRef<THREE.Mesh>(null)
  const steel1Ref = useRef<THREE.Mesh>(null)
  const streamRef = useRef<THREE.Mesh>(null)
  const gate0Ref = useRef<THREE.Mesh>(null)
  const gate1Ref = useRef<THREE.Mesh>(null)

  const opLadle = componentOpacity({ globalTransparency: globalT, componentTransparency: compT }, 'ladle')

  useFrame(() => {
    const { sim, ctx: curCtx } = useSimStore.getState()
    if (rotorRef.current) {
      rotorRef.current.rotation.y = THREE.MathUtils.degToRad(sim.turretAngle)
    }
    const maxT = Math.max(1, curCtx.cfg.ladleT)
    const refs = [steel0Ref.current, steel1Ref.current]
    const gates = [gate0Ref.current, gate1Ref.current]
    for (let i = 0; i < 2; i++) {
      const m = refs[i]
      if (m) {
        const frac = Math.max(0.02, Math.min(1, sim.ladles[i].steelT / maxT))
        m.scale.y = frac
        m.position.y = 0.25 + frac * 1.45
        m.visible = sim.ladles[i].steelT > 0.5
      }
      const gm = gates[i]
      if (gm) {
        const open = sim.ladleOnTundish === i ? sim.ladleGate : 0
        gm.position.x = 0.25 + open * 0.22
      }
    }
    if (streamRef.current) {
      streamRef.current.visible = sim.ladleFlowTMin > 0.05 && sim.turretRpm === 0
      const pulse = 0.92 + 0.14 * Math.sin(sim.t * 14)
      streamRef.current.scale.set(pulse, 1, pulse)
    }
  })

  return (
    <group position={[turretBaseX, 0, 0]}>
      {/* Central pedestal column from ground up to slewing bearing */}
      <group
        onClick={(e) => {
          e.stopPropagation()
          selectComponent('turret')
        }}
      >
        <mesh position={[0, (deckY + 2.8) / 2 - 0.75, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.55, 1.85, deckY + 4.3, 24]} />
          <meshStandardMaterial color={selected === 'turret' ? '#64748b' : '#3a4556'} metalness={0.6} roughness={0.45} />
        </mesh>

        {/* Slewing bearing & external gear ring */}
        <mesh position={[0, deckY + 2.95, 0]} castShadow>
          <cylinderGeometry args={[1.95, 1.95, 0.52, 32]} />
          <meshStandardMaterial color="#f59e0b" metalness={0.65} roughness={0.35} />
        </mesh>
        <mesh position={[0, deckY + 2.95, 0]}>
          <cylinderGeometry args={[2.05, 2.05, 0.26, 36]} />
          <meshStandardMaterial color="#b45309" metalness={0.75} roughness={0.35} />
        </mesh>

        {/* Main turret drive pinion + gearbox + motor */}
        <group position={[2.25, deckY + 2.4, 0.9]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.35, 0.35, 1.3, 16]} />
            <meshStandardMaterial color="#2563eb" metalness={0.5} roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.85, 0]}>
            <cylinderGeometry args={[0.28, 0.28, 0.55, 16]} />
            <meshStandardMaterial color="#1d4ed8" metalness={0.55} roughness={0.4} />
          </mesh>
        </group>

        {/* Emergency pneumatic / hydraulic turret drive (distinct amber/red housing) */}
        <group position={[-2.2, deckY + 2.45, 0.9]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.28, 0.28, 1.0, 14]} />
            <meshStandardMaterial color="#dc2626" metalness={0.45} roughness={0.4} />
          </mesh>
        </group>
      </group>

      {/* Rotating turret superstructure with 2 cantilever arms + 2 ladles */}
      <group ref={rotorRef} position={[0, ladleBaseY, 0]}>
        {/* Turret hub & twin box-girder arms spanning -ARM_R to +ARM_R */}
        <group
          onClick={(e) => {
            e.stopPropagation()
            selectComponent('turret')
          }}
        >
          <mesh position={[0, -0.5, 0]} castShadow>
            <boxGeometry args={[ARM_R * 2 + 1.6, 1.15, 2.5]} />
            <meshStandardMaterial color={selected === 'turret' ? '#64748b' : '#475569'} metalness={0.55} roughness={0.5} />
          </mesh>
          {/* Lifting hydraulic cylinders on each arm */}
          {[-ARM_R * 0.6, ARM_R * 0.6].map((x, idx) => (
            <mesh key={idx} position={[x, 0.45, 1.35]}>
              <cylinderGeometry args={[0.16, 0.16, 1.4, 12]} />
              <meshStandardMaterial color="#38bdf8" metalness={0.6} roughness={0.3} />
            </mesh>
          ))}
        </group>

        {/* TWO LADLES (Index 0 at +ARM_R -> over tundish when turretAngle = 0; Index 1 at -ARM_R) */}
        {[0, 1].map((idx) => {
          const xPos = idx === 0 ? ARM_R : -ARM_R
          return (
            <group
              key={idx}
              position={[xPos, 0.05, 0]}
              onClick={(e) => {
                e.stopPropagation()
                selectComponent('ladle')
              }}
            >
              {/* Ladle outer steel shell + stiffening ribs */}
              <mesh position={[0, 1.85, 0]} castShadow>
                <cylinderGeometry args={[1.65, 1.42, 3.6, 28, 1, true]} />
                <meshStandardMaterial {...shellMatProps(opLadle, selected === 'ladle' ? '#64748b' : '#3e4756', 0.65, 0.52)} />
                {opLadle < 0.95 && <Edges color="#94a3b8" />}
              </mesh>
              {/* Ladle bottom plate */}
              <mesh position={[0, 0.06, 0]}>
                <cylinderGeometry args={[1.42, 1.42, 0.16, 24]} />
                <meshStandardMaterial {...shellMatProps(opLadle, '#334155', 0.6, 0.55)} />
              </mesh>
              {/* Top rim flange & trunnion pins */}
              <mesh position={[0, 3.65, 0]}>
                <torusGeometry args={[1.66, 0.09, 10, 28]} />
                <meshStandardMaterial color="#525f73" metalness={0.7} roughness={0.4} />
              </mesh>
              <mesh position={[0, 2.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.24, 0.24, 3.7, 14]} />
                <meshStandardMaterial color="#64748b" metalness={0.7} roughness={0.35} />
              </mesh>

              {/* Liquid steel pool inside the ladle (always solid/glowing even in transparent view!) */}
              <mesh ref={idx === 0 ? steel0Ref : steel1Ref} position={[0, 1.7, 0]}>
                <cylinderGeometry args={[1.44, 1.24, 2.9, 24]} />
                <meshStandardMaterial color="#ff9d2e" emissive="#ff6a00" emissiveIntensity={1.6} roughness={0.25} />
              </mesh>

              {/* Bottom slide gate valve */}
              <mesh ref={idx === 0 ? gate0Ref : gate1Ref} position={[0.25, -0.18, 0]}>
                <boxGeometry args={[0.72, 0.22, 0.42]} />
                <meshStandardMaterial color="#dc2626" metalness={0.5} roughness={0.45} />
              </mesh>

              {/* Refractory ladle shroud dipping into tundish */}
              <mesh position={[0, -0.82, 0]}>
                <cylinderGeometry args={[0.14, 0.12, 1.35, 16]} />
                <meshStandardMaterial {...shellMatProps(opLadle, '#9ca3af', 0.15, 0.85)} />
              </mesh>
            </group>
          )
        })}
      </group>

      {/* Live glowing molten steel stream from active ladle into tundish (at x = +ARM_R -> world x = 0) */}
      <mesh ref={streamRef} position={[ARM_R, ladleBaseY - 1.15, 0]}>
        <cylinderGeometry args={[0.075, 0.065, 2.2, 14]} />
        <meshStandardMaterial color="#fff3b0" emissive="#ff8800" emissiveIntensity={2.6} />
      </mesh>
    </group>
  )
}
