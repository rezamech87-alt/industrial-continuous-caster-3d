/**
 * Steel plant hall: concrete floor, clad walls with daylight strips, lattice columns, roof trusses,
 * hi-bay lamps and the ladle crane. Walls and roof are single-sided planes facing inwards, so the
 * camera always looks through the wall in front of it ("doll's house" view).
 */
import { useMemo } from 'react'
import * as THREE from 'three'
import concreteUrl from '../../assets/env/concrete.jpg'
import corrugatedUrl from '../../assets/env/corrugated_nor.jpg'
import { useSimStore } from '../../store/useSimStore'
import { GROUND_Y, Parts, plantDims, useParts } from '../kit'

function tiled(url: string, x: number, y: number, srgb: boolean) {
  const t = new THREE.TextureLoader().load(url)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(x, y)
  t.anisotropy = 8
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  return t
}

function Wall({ w, h, pos, ry }: { w: number; h: number; pos: [number, number, number]; ry: number }) {
  const nor = useMemo(() => tiled(corrugatedUrl, w / 3, h / 3, false), [w, h])
  const strips = [0.36, 0.78]
  return (
    <group position={pos} rotation={[0, ry, 0]}>
      <mesh receiveShadow>
        <planeGeometry args={[w, h]} />
        <meshStandardMaterial color="#b4bcbd" normalMap={nor} normalScale={new THREE.Vector2(0.9, 0.9)} roughness={0.65} metalness={0.15} />
      </mesh>
      {/* Concrete plinth wall */}
      <mesh position={[0, -h / 2 + 1.5, 0.12]}>
        <planeGeometry args={[w, 3]} />
        <meshStandardMaterial color="#8d8b86" roughness={0.95} />
      </mesh>
      {/* Translucent daylight strips */}
      {strips.map((f) => (
        <mesh key={f} position={[0, -h / 2 + h * f, 0.06]}>
          <planeGeometry args={[w, 1.7]} />
          <meshStandardMaterial color="#dcebf2" emissive="#dcecf5" emissiveIntensity={0.32} normalMap={nor} roughness={0.4} />
        </mesh>
      ))}
    </group>
  )
}

export function Hall() {
  const ctx = useSimStore((s) => s.ctx)
  const d = plantDims(ctx)
  const { hallX0: x0, hallX1: x1, hallZ: hz, craneY, roofY } = d
  const w = x1 - x0
  const cx = (x0 + x1) / 2
  const h = roofY - GROUND_Y
  const floorTex = useMemo(() => tiled(concreteUrl, w / 7, (hz * 2) / 7, true), [w, hz])

  const bays = Math.max(3, Math.round(w / 11))
  const parts = useParts(
    (m) => {
      const bz = -hz + 0.9
      for (let i = 0; i <= bays; i++) {
        const x = x0 + 0.6 + ((w - 1.2) * i) / bays
        // Lattice column (rear row only: the front row is cut away for the view)
        m('green').beam([x - 0.55, GROUND_Y, bz], [x - 0.55, craneY - 0.8, bz], 0.5, 0.36)
        m('green').beam([x + 0.55, GROUND_Y, bz], [x + 0.55, craneY - 0.8, bz], 0.5, 0.36)
        for (let y = GROUND_Y + 0.6, k = 0; y < craneY - 2.2; y += 1.3, k++) {
          const s = k % 2 ? 1 : -1
          m('green').bar([x - 0.5 * s, y, bz + 0.2], [x + 0.5 * s, y + 1.3, bz + 0.2], 0.09, 0.05)
        }
        m('green').beam([x, craneY - 0.8, bz - 0.4], [x, roofY - 1.9, bz - 0.4], 0.5, 0.36)
        m('concrete').box(x, GROUND_Y + 0.25, bz, 2, 0.5, 1.1)
        // Roof truss
        const yb = roofY - 2.4
        m('grey').beam([x, yb, -hz], [x, yb, hz], 0.3, 0.25)
        m('grey').beam([x, roofY - 0.5, -hz], [x, roofY - 0.5, hz], 0.3, 0.25)
        const n = 12
        for (let k = 0; k < n; k++) {
          const za = -hz + (2 * hz * k) / n
          const zb = za + (2 * hz) / n
          m('grey').bar([x, k % 2 ? yb : roofY - 0.5, za], [x, k % 2 ? roofY - 0.5 : yb, zb], 0.11)
        }
      }
      // Crane runway girders
      for (const z of [-hz + 1.3, hz - 1.3]) {
        m('green').beam([x0, craneY - 0.35, z], [x1, craneY - 0.35, z], 1.1, 0.55)
        m('steel').box(cx, craneY + 0.27, z, w, 0.12, 0.08)
      }
      for (let y = 4; y < craneY - 2; y += 3.2) m('grey').beam([x0, y, -hz + 0.25], [x1, y, -hz + 0.25], 0.2, 0.12)
      // Double-girder ladle crane with trolley, ropes and lamella hook beam
      const crX = d.cutterX - 9
      for (const s of [-1, 1]) {
        m('yellow').rbox(crX + s * 1.6, craneY + 1.3, 0, 0.8, 1.7, 2 * hz - 2.2, 0.05)
        m('yellow').rbox(crX, craneY + 0.75, s * (hz - 1.3), 5.4, 0.7, 0.6, 0.06)
        m('dark').cyl(crX + 2.2, craneY + 0.5, s * (hz - 1.3), 0.32, 0.2, 'z').cyl(crX - 2.2, craneY + 0.5, s * (hz - 1.3), 0.32, 0.2, 'z')
        m('yellow').rail([crX + s * 2.1, craneY + 2.15, -hz + 2], [crX + s * 2.1, craneY + 2.15, hz - 2])
      }
      m('dark').rbox(crX, craneY + 2.55, -4, 4, 0.7, 3.4)
      m('steel').cyl(crX, craneY + 3.2, -4, 0.55, 2.6, 'z', 24)
      m('blue').motor(crX + 1.2, craneY + 3.2, -4.3, 0.35, 1.1, 'z')
      const hookY = craneY - 3.5
      for (const [dx, dz] of [[-0.25, -1.3], [0.25, -1.3], [-0.25, 1.3], [0.25, 1.3]]) m('dark').rod([crX + dx, hookY + 0.5, -4 + dz], [crX + dx, craneY + 2.6, -4 + dz], 0.03, 5)
      m('yellow').rbox(crX, hookY + 0.3, -4, 0.7, 0.8, 4.4, 0.08)
      for (const s of [-1, 1]) {
        m('dark').box(crX, hookY - 1, -4 + s * 1.95, 0.35, 2.2, 0.16)
        m('dark').torus(crX, hookY - 2.3, -4 + s * 1.95, 0.3, 0.1, 'z', 20)
      }
      // Painted walkway lines on the floor
      for (const z of [7, 8.6]) m('yellow').box(cx, GROUND_Y + 0.006, z, w - 2, 0.01, 0.12)
    },
    [w, x0, x1, hz, craneY, roofY, d.cutterX, bays],
  )
  const lampParts = useParts(
    (m) => {
      for (let i = 0; i < bays; i++)
        for (const z of [-10, -3.5, 3.5, 10]) m('white').cyl(x0 + (w * (i + 0.5)) / bays, roofY - 2.7, z, 0.45, 0.12)
    },
    [bays, w, x0, roofY],
  )

  return (
    <group>
      <mesh position={[cx, GROUND_Y - 0.001, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[w, hz * 2]} />
        <meshStandardMaterial map={floorTex} color="#ffffff" roughness={0.8} metalness={0} envMapIntensity={0.8} />
      </mesh>
      <Wall w={w} h={h} pos={[cx, GROUND_Y + h / 2, -hz]} ry={0} />
      <Wall w={w} h={h} pos={[cx, GROUND_Y + h / 2, hz]} ry={Math.PI} />
      <Wall w={hz * 2} h={h} pos={[x0, GROUND_Y + h / 2, 0]} ry={Math.PI / 2} />
      <Wall w={hz * 2} h={h} pos={[x1, GROUND_Y + h / 2, 0]} ry={-Math.PI / 2} />
      <mesh position={[cx, roofY, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[w, hz * 2]} />
        <meshStandardMaterial color="#8f989b" roughness={0.8} />
      </mesh>
      {/* Hall steel casts no shadow: the roof lights are treated as large and diffuse */}
      <Parts parts={parts} shadow={false} />
      <mesh geometry={lampParts.white}>
        <meshStandardMaterial color="#ffffff" emissive="#fff6e6" emissiveIntensity={3} />
      </mesh>
    </group>
  )
}
