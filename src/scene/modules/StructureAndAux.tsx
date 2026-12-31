/**
 * Casting platform with beams, columns, bracing, stair tower and railings; hydraulic and
 * lubrication station; cooling water plant with elevated emergency tank; control pulpit and
 * electrical room; and 1.75 m scale people.
 */
import { componentOpacity, useSimStore } from '../../store/useSimStore'
import { GROUND_Y, Ind, Parts, plantDims, TURRET_X, useParts, type V3 } from '../kit'

export function StructureAndAux() {
  const ctx = useSimStore((s) => s.ctx)
  const selectComponent = useSimStore((s) => s.selectComponent)
  const selected = useSimStore((s) => s.selectedComponent)
  const globalT = useSimStore((s) => s.globalTransparency)
  const compT = useSimStore((s) => s.componentTransparency)
  const showScalePerson = useSimStore((s) => s.showScalePerson)
  const inspectionMode = useSimStore((s) => s.inspectionMode)
  // The mould hangs inside the deck opening: fade the deck steel while looking at it
  const lookingUnderDeck = useSimStore((s) => s.cameraPreset === 'mould' || s.cameraPreset === 'oscillator')

  const g = ctx.layout.geom
  const d = plantDims(ctx)
  const { deckY, openZ, deckHZ } = d
  const op = (id: 'structure' | 'hydraulics' | 'waterSystem' | 'pulpit') =>
    componentOpacity({ globalTransparency: globalT, componentTransparency: compT }, id)
  const waterHighlight = inspectionMode === 'waterFlow'

  const x0 = TURRET_X - 2.9 // deck edge behind the turret
  const x1 = 7.7
  const wingX = 11.8
  const wingZ1 = -deckHZ + 3.4
  const top = deckY + 0.16

  // ------------------------------------------------ casting platform
  const structure = useParts(
    (m) => {
      const plate = m('grey')
      // Deck plates: around the turret pedestal (r = 2.1) and the mould opening
      const t = 0.03
      const slab = (xa: number, xb: number, za: number, zb: number) => plate.box((xa + xb) / 2, top - t / 2, (za + zb) / 2, xb - xa, t, zb - za)
      const ox0 = -1.75
      const ox1 = 1.3
      slab(x0, ox0, 2.1, deckHZ)
      slab(x0, ox0, -deckHZ, -2.1)
      slab(x0, TURRET_X - 2.1, -2.1, 2.1)
      slab(TURRET_X + 2.1, ox0, -2.1, 2.1)
      slab(ox1, x1, -deckHZ, deckHZ)
      slab(ox0, ox1, openZ, deckHZ)
      slab(ox0, ox1, -deckHZ, -openZ)
      slab(x1, wingX, -deckHZ, wingZ1)
      // Main girders and secondary joists under the plate
      const gy = deckY - 0.3
      const green = m('green')
      for (const z of [-deckHZ + 0.25, deckHZ - 0.25]) green.beam([x0, gy, z], [z < 0 ? wingX : x1, gy, z], 0.85, 0.36)
      for (const z of [-openZ - 0.15, openZ + 0.15]) green.beam([x0, gy, z], [x1, gy, z], 0.75, 0.32)
      green.beam([x1, gy, wingZ1 - 0.2], [wingX, gy, wingZ1 - 0.2], 0.6, 0.28)
      for (const x of [x0 + 0.2, TURRET_X + 2.4, ox0 - 0.2, ox1 + 0.2, 4.4, x1 - 0.2]) green.beam([x, gy, -deckHZ], [x, gy, deckHZ], 0.7, 0.3)
      green.beam([wingX - 0.2, gy, -deckHZ], [wingX - 0.2, gy, wingZ1], 0.6, 0.28)
      for (let x = x0 + 1; x < x1; x += 0.95) {
        if (x > ox0 - 0.4 && x < ox1 + 0.4) continue
        for (const s of [-1, 1]) green.beam([x, deckY - 0.02, s * openZ], [x, deckY - 0.02, s * deckHZ], 0.26, 0.13)
      }
      // Kick plate band
      for (const z of [-deckHZ, deckHZ]) m('yellow').box((x0 + x1) / 2, top - 0.08, z, x1 - x0, 0.12, 0.02)

      // Columns on concrete plinths, with base plates and anchor bolts
      const cols: [number, number][] = []
      for (const x of [x0 + 0.4, -2.7, x1 - 0.4]) for (const s of [-1, 1]) cols.push([x, s * (deckHZ - 0.25)])
      cols.push([wingX - 0.3, -deckHZ + 0.25], [wingX - 0.3, Math.min(wingZ1 - 0.2, d.driveZ - 1.3)]) // clear of the drive line
      for (const [x, z] of cols) {
        green.beam([x, GROUND_Y + 0.4, z], [x, gy - 0.4, z], 0.5, 0.42, 0.04)
        m('concrete').box(x, GROUND_Y + 0.18, z, 1.2, 0.36, 1.2)
        m('dark').box(x, GROUND_Y + 0.39, z, 0.8, 0.05, 0.8)
        m('steel').bolts(x, GROUND_Y + 0.44, z, 0.46, 4, 'y', 0.04)
      }
      // X-bracing in the rear bay
      const zb = -deckHZ + 0.25
      const half = (deckY + GROUND_Y) / 2
      for (const [ya, yb] of [[GROUND_Y + 0.6, half], [half, gy - 0.5]]) {
        green.bar([x0 + 0.4, ya, zb], [-2.7, yb, zb], 0.14, 0.1).bar([x0 + 0.4, yb, zb], [-2.7, ya, zb], 0.14, 0.1)
        green.beam([x0 + 0.4, yb, zb], [-2.7, yb, zb], 0.24, 0.14)
      }

      // Railings around the free edges
      const y = m('yellow')
      const stairZ0 = deckHZ - 2.6
      y.rail([x0, top, deckHZ], [x1, top, deckHZ])
      y.rail([x1, top, wingZ1], [x1, top, deckHZ])
      y.rail([x0, top, -deckHZ], [wingX, top, -deckHZ])
      y.rail([wingX, top, -deckHZ], [wingX, top, wingZ1])
      y.rail([x1, top, wingZ1], [wingX, top, wingZ1])
      y.rail([x0, top, -deckHZ], [x0, top, stairZ0])

      // Stair tower: switchback flights, reaching the deck at its edge
      const H = top - GROUND_Y
      const flights = Math.max(2, Math.ceil(H / 3.1 / 2) * 2)
      const rise = H / flights
      const run = 3.4
      const xa = x0 - 1.1 // landing at the deck side
      const xb = xa - run
      const lane = [stairZ0 + 0.7, stairZ0 + 1.9]
      for (let f = 0; f < flights; f++) {
        const up = f % 2 === 1 // odd flights climb towards the deck
        const za = lane[f % 2]
        const y0 = GROUND_Y + f * rise
        const xs = up ? xb : xa
        const xe = up ? xa : xb
        const steps = Math.round(rise / 0.2)
        for (let k = 1; k <= steps; k++) m('galv').box(xs + ((xe - xs) * (k - 0.5)) / steps, y0 + (rise * k) / steps, za, run / steps + 0.03, 0.035, 0.95)
        for (const s of [-0.5, 0.5]) {
          green.bar([xs, y0, za + s], [xe, y0 + rise, za + s], 0.05, 0.26)
          y.rod([xs, y0 + 1, za + s], [xe, y0 + rise + 1, za + s], 0.024, 6)
          y.rod([xs, y0 + 0.55, za + s], [xe, y0 + rise + 0.55, za + s], 0.018, 6)
          for (const q of [0, 0.5, 1]) y.rod([xs + (xe - xs) * q, y0 + rise * q, za + s], [xs + (xe - xs) * q, y0 + rise * q + 1, za + s], 0.022, 6)
        }
        const lx = up ? xa + 0.55 : xb - 0.55
        m('galv').box(lx, y0 + rise - 0.02, (lane[0] + lane[1]) / 2, 1.1, 0.04, 2.3)
        if (!up) y.rail([xb - 1.1, y0 + rise, lane[0] - 0.55], [xb - 1.1, y0 + rise, lane[1] + 0.55])
        else if (f < flights - 1) y.rail([xa + 1.05, y0 + rise, lane[0] - 0.55], [xa + 1.05, y0 + rise, lane[1] + 0.55])
      }
      for (const x of [xb - 1.1, xa + 1.05]) for (const z of [lane[0] - 0.6, lane[1] + 0.6]) green.beam([x, GROUND_Y, z], [x, top - 0.1, z], 0.2, 0.2)

      // Casting floor equipment: slag pot, powder pallets, tool rack, tundish preheater
      m('scale').lathe([[0.02, 0], [0.55, 0.05], [0.95, 0.75], [1.05, 1.15], [0.95, 1.15], [0.85, 0.8], [0.02, 0.2]], 5.6, top, deckHZ - 1.5)
      for (let i = 0; i < 6; i++) m('white').rbox(3.1 + (i % 2) * 0.62, top + 0.27 + Math.floor(i / 2) * 0.22, deckHZ - 1.2, 0.58, 0.2, 0.9, 0.07)
      m('dark').box(3.4, top + 0.08, deckHZ - 1.2, 1.35, 0.15, 1.1)
      for (let i = 0; i < 4; i++) m('steel').rod([-2.2 - i * 0.14, top, deckHZ - 0.35], [-2.2 - i * 0.14, top + 2.4, deckHZ - 0.1], 0.015, 5)
    },
    [deckY, openZ, deckHZ, x0],
  )

  // ------------------------------------------------ scale flume and floor details
  const flume = useParts(
    (m) => {
      const xs = g.radiusM + 1
      const xe = d.runoutX
      m('dark').box((xs + xe) / 2, GROUND_Y + 0.012, 0, xe - xs, 0.02, d.wM + 0.9)
      for (const s of [-1, 1]) m('yellow').box((xs + xe) / 2, GROUND_Y + 0.02, s * (d.wM / 2 + 0.52), xe - xs, 0.02, 0.1)
    },
    [g, d.runoutX, d.wM],
  )

  // ------------------------------------------------ hydraulics
  const hyd = useParts(
    (m) => {
      m('concrete').box(0.6, 0.06, 0, 7.4, 0.12, 3.6)
      m('grey').rbox(0, 1.15, 0, 4.2, 1.5, 1.8, 0.05)
      for (let x = -1.8; x <= 1.8; x += 0.6) m('grey').box(x, 1.15, 0, 0.06, 1.46, 1.92)
      m('dark').box(0, 0.26, 0, 4, 0.28, 1.6)
      m('steel').box(-1.95, 1.15, 0.94, 0.07, 1, 0.04)
      for (const x of [-1.3, 0, 1.3]) {
        m('blue').motor(x, 2.32, 0.1, 0.28, 0.95, 'z')
        m('dark').rbox(x, 2.3, -0.62, 0.32, 0.36, 0.4, 0.05).box(x, 1.96, -0.1, 0.5, 0.12, 1.3)
        m('galv').pipe([[x, 2.3, -0.8], [x, 2.3, -1.15], [x, 0.7, -1.15]], 0.05)
      }
      // Bladder accumulators in a rack
      for (let i = 0; i < 5; i++) {
        const x = -1.7 + i * 0.52
        m('red').lathe([[0.02, 0], [0.12, 0.03], [0.17, 0.15], [0.17, 1.65], [0.12, 1.8], [0.05, 1.86], [0.05, 1.95], [0.01, 1.96]], x, 0.25, 1.4, 'y', 18)
        m('galv').rod([x, 0.12, 1.4], [x, 0.3, 1.4], 0.04)
      }
      m('dark').beam([-2, 1.4, 1.62], [0.7, 1.4, 1.62], 0.14, 0.08).beam([-2, 0.6, 1.62], [0.7, 0.6, 1.62], 0.14, 0.08)
      // Grease unit
      m('orange').cyl(3.2, 0.95, 0.2, 0.5, 1.4, 'y', 24).torus(3.2, 0.5, 0.2, 0.5, 0.03).torus(3.2, 1.3, 0.2, 0.5, 0.03)
      m('dark').cyl(3.2, 1.7, 0.2, 0.2, 0.25)
      m('blue').motor(3.2, 2.05, 0.2, 0.17, 0.6, 'x')
      // Valve stand cabinet and pipe run to the segments
      m('white').rbox(2.05 + 0.9, 1.15, -1.25, 1.2, 2, 0.5, 0.04)
      const run = 8.4 - (d.segSpan / 2 + 1.4)
      for (let i = 0; i < 4; i++) m('galv').pipe([[-2.3 - i * 0.12, 0.7, -0.2], [-2.7 - i * 0.12, 0.7, -0.2], [-2.7 - i * 0.12, 0.2, -0.2], [-2.7 - i * 0.12, 0.2, run]], 0.035, 8)
    },
    [d.segSpan],
  )

  // ------------------------------------------------ cooling water
  const tankY = deckY + 5.4
  const water = useParts(
    (m) => {
      m('concrete').box(-1.8, 0.1, 0, 5.4, 0.2, 3.6)
      // Two centrifugal pump sets
      for (const z of [-0.95, 0.75]) {
        m('dark').box(-2.6, 0.32, z, 2.6, 0.2, 0.7)
        m('blue').motor(-3.15, 0.85, z, 0.34, 1.15, 'x')
        m('yellow').cyl(-2.35, 0.85, z, 0.13, 0.4, 'x')
        m('water').cyl(-1.85, 0.85, z, 0.42, 0.32, 'x', 28).cyl(-1.6, 0.85, z, 0.19, 0.4, 'x').rod([-1.85, 0.95, z + 0.28], [-1.85, 1.9, z + 0.28], 0.14, 14)
        m('water').torus(-1.85, 1.45, z + 0.28, 0.16, 0.05).cyl(-1.42, 0.85, z, 0.29, 0.06, 'x')
      }
      m('water').pipe([[-1.85, 1.95, -0.67], [-1.85, 1.95, 1.03], [-1.85, 1.95, 1.9]], 0.18, 14)
      // Plate heat exchanger
      for (let i = 0; i < 16; i++) m('steel').box(-0.75 + i * 0.05, 1.05, -0.5, 0.025, 1.35, 0.65)
      m('blue').box(-0.9, 1.05, -0.5, 0.12, 1.6, 0.8).box(0.12, 1.05, -0.5, 0.12, 1.6, 0.8)
      for (const s of [-1, 1]) m('steel').rod([-1, 1.05 + s * 0.72, -0.5], [0.3, 1.05 + s * 0.72, -0.5], 0.04)
      // Settling pit walls
      for (const s of [-1, 1]) m('concrete').box(3, 0.4, 0.2 + s * 1.25, 3.8, 0.8, 0.2).box(3 + s * 1.8, 0.4, 0.2, 0.2, 0.8, 2.6)
      m('yellow').rail([1.1, 0.8, 1.55], [4.9, 0.8, 1.55])
      // Emergency tank tower
      const tx = 7.4
      const tz = -0.5
      const b = 1.35
      const ty = tankY - GROUND_Y - 2.1
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        m('green').beam([tx + sx * b, 0, tz + sz * b], [tx + sx * b, ty, tz + sz * b], 0.26, 0.24)
        m('concrete').box(tx + sx * b, 0.15, tz + sz * b, 0.7, 0.3, 0.7)
      }
      const lifts = Math.max(3, Math.round(ty / 3.2))
      for (let i = 0; i < lifts; i++) {
        const ya = (ty * i) / lifts
        const yb = (ty * (i + 1)) / lifts
        for (const s of [-1, 1]) {
          m('green').bar([tx - b, ya, tz + s * b], [tx + b, yb, tz + s * b], 0.07).bar([tx + b, ya, tz + s * b], [tx - b, yb, tz + s * b], 0.07)
          m('green').bar([tx + s * b, ya, tz - b], [tx + s * b, yb, tz + b], 0.07)
          m('green').bar([tx - b, yb, tz + s * b], [tx + b, yb, tz + s * b], 0.1).bar([tx + s * b, yb, tz - b], [tx + s * b, yb, tz + b], 0.1)
        }
      }
      m('water').pipe([[tx, ty + 0.2, tz], [tx, 0.9, tz], [tx - 2, 0.9, tz]], 0.17, 14)
      m('galv').ladder(tx, tz + b + 0.25, 0, ty + 3.8, 'x')
    },
    [tankY],
  )
  const tank = useParts(
    (m) => {
      m('white').lathe([[0.2, 0], [1.4, 0.15], [1.95, 0.55], [1.95, 3.7], [1.5, 4], [0.02, 4.15]], 0, 0, 0, 'y', 40)
      for (const y of [0.9, 1.9, 2.9]) m('white').torus(0, y, 0, 1.95, 0.035, 'y', 40)
      m('galv').torus(0, 4.6, 0, 1.6, 0.025).torus(0, 4.3, 0, 1.6, 0.02)
      for (let i = 0; i < 10; i++) m('galv').rod([Math.cos(i * 0.628) * 1.6, 3.9, Math.sin(i * 0.628) * 1.6], [Math.cos(i * 0.628) * 1.6, 4.6, Math.sin(i * 0.628) * 1.6], 0.02, 5)
    },
    [],
  )

  // ------------------------------------------------ pulpit and electrical room
  const pulpit = useParts(
    (m) => {
      const w = m('white')
      // Pulpit: window band faces the mould (+z)
      w.box(0, 0.55, 0, 4.4, 1.1, 2.6).box(0, 2.62, 0, 4.4, 0.25, 2.6).box(0, 1.8, -1.25, 4.4, 1.5, 0.1).box(2.15, 1.8, 0, 0.1, 1.5, 2.6)
      m('dark').box(0, 2.8, 0.15, 4.8, 0.1, 3.1)
      for (const x of [-2.15, -0.75, 0.7, 2.15]) m('dark').box(x, 1.8, 1.26, 0.08, 1.45, 0.08)
      m('dark').box(-2.16, 1.8, 0, 0.08, 1.45, 0.08)
      m('grey').rbox(1.2, 3.15, -0.5, 1.2, 0.6, 0.8)
      // Electrical room with doors, louvres and cable tray
      w.rbox(4.6, 1.5, 0.1, 4, 3, 2.7, 0.03)
      m('dark').box(4.6, 3.05, 0.1, 4.2, 0.1, 2.9)
      for (const x of [3.3, 4.3, 5.3]) {
        m('grey').box(x, 1.15, 1.47, 0.85, 2.1, 0.04)
        m('dark').box(x + 0.3, 1.1, 1.51, 0.04, 0.16, 0.03)
        for (let k = 0; k < 6; k++) m('dark').box(x, 1.7 + k * 0.05, 1.5, 0.5, 0.018, 0.02)
      }
      m('galv').box(1, 3.35, -0.95, 8.5, 0.08, 0.4)
    },
    [],
  )

  const click = (id: 'structure' | 'hydraulics' | 'waterSystem' | 'pulpit') => (e: { stopPropagation: () => void }) => {
    e.stopPropagation()
    selectComponent(id)
  }

  return (
    <group>
      <Parts parts={flume} tint={waterHighlight ? { dark: '#0284c7' } : undefined} shadow={false} />

      <group onClick={click('structure')}>
        <Parts parts={structure} op={lookingUnderDeck ? Math.min(0.1, op('structure')) : op('structure')} hl={selected === 'structure'} />
      </group>

      <group position={[g.radiusM + 10, GROUND_Y, -8.4 - Math.max(0, d.strandHalf - 0.9)]} onClick={click('hydraulics')}>
        <Parts parts={hyd} op={op('hydraulics')} hl={selected === 'hydraulics'} />
      </group>

      <group position={[g.radiusM + 20, GROUND_Y, -8.5 - Math.max(0, d.strandHalf - 0.9)]} onClick={click('waterSystem')}>
        <Parts parts={water} op={op('waterSystem')} hl={selected === 'waterSystem'} tint={waterHighlight ? { water: '#0ea5e9' } : undefined} />
        <mesh position={[3, 0.62, 0.2]}>
          <boxGeometry args={[3.4, 0.04, 2.3]} />
          <meshStandardMaterial color="#2f6f7d" roughness={0.06} metalness={0.1} emissive="#0284c7" emissiveIntensity={waterHighlight ? 0.6 : 0} />
        </mesh>
        <group position={[7.4, tankY - GROUND_Y - 2.1, -0.5]}>
          <Parts parts={tank} op={op('waterSystem')} hl={selected === 'waterSystem'} tint={waterHighlight ? { white: '#38bdf8' } : { white: '#8fb8cf' }} />
        </group>
      </group>

      <group position={[4.9, top, -deckHZ + 1.65]} onClick={click('pulpit')}>
        <Parts parts={pulpit} op={op('pulpit')} hl={selected === 'pulpit'} />
        <mesh position={[0, 1.8, 1.24]}>
          <boxGeometry args={[4.3, 1.4, 0.03]} />
          <meshStandardMaterial color="#9cc3cf" transparent opacity={0.28} metalness={0.2} roughness={0.04} depthWrite={false} />
        </mesh>
        <mesh position={[-0.2, 1.15, 0.65]} castShadow>
          <boxGeometry args={[3.2, 0.12, 0.7]} />
          <Ind p="dark" />
        </mesh>
        {[-1.4, -0.6, 0.2, 1.0].map((x) => (
          <mesh key={x} position={[x, 1.5, 0.75]}>
            <boxGeometry args={[0.62, 0.38, 0.04]} />
            <meshStandardMaterial color="#0b1b24" emissive="#38bdf8" emissiveIntensity={0.7} />
          </mesh>
        ))}
      </group>

      {showScalePerson && (
        <group>
          <Person position={[2.7, top, 1.9]} turn={-1.7} silver />
          <Person position={[-3.2, top, deckHZ - 1.2]} turn={2.4} silver />
          <Person position={[g.radiusM + 5.5, GROUND_Y, 3.8]} turn={2.8} />
          <Person position={[d.cutterX - 3, GROUND_Y, 4.4]} turn={-2.6} />
        </group>
      )}
    </group>
  )
}

/** 1.75 m worker. `silver` = aluminised heat coat as worn at the mould. */
function Person({ position, turn = 0, silver = false }: { position: V3; turn?: number; silver?: boolean }) {
  const coat = silver ? '#c4cace' : '#ef7d1a'
  const limb = (key: string, x: number, y: number, z: number, r: number, len: number, rot: V3, color: string) => (
    <mesh key={key} position={[x, y, z]} rotation={rot} castShadow>
      <capsuleGeometry args={[r, len, 4, 10]} />
      <meshStandardMaterial color={color} roughness={silver ? 0.4 : 0.8} metalness={silver && color === coat ? 0.6 : 0} />
    </mesh>
  )
  return (
    <group position={position} rotation={[0, turn, 0]}>
      {[-1, 1].map((s) => (
        <group key={s}>
          {limb('leg', s * 0.1, 0.47, 0, 0.075, 0.68, [0, 0, s * 0.03], silver ? coat : '#2c3e55')}
          {limb('arm', s * 0.25, 1.14, 0.04, 0.052, 0.46, [-0.25, 0, s * 0.16], coat)}
          <mesh position={[s * 0.11, 0.05, 0.05]}>
            <boxGeometry args={[0.11, 0.1, 0.28]} />
            <meshStandardMaterial color="#1d1d1f" roughness={0.8} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 1.15, 0]} scale={[1.25, 1, 0.8]} castShadow>
        <capsuleGeometry args={[0.15, silver ? 0.46 : 0.34, 4, 14]} />
        <meshStandardMaterial color={coat} roughness={silver ? 0.4 : 0.8} metalness={silver ? 0.6 : 0} />
      </mesh>
      {!silver && (
        <mesh position={[0, 1.1, 0]} scale={[1.27, 1, 0.82]}>
          <cylinderGeometry args={[0.152, 0.152, 0.06, 16]} />
          <meshStandardMaterial color="#f4f6d0" roughness={0.3} emissive="#f4f6d0" emissiveIntensity={0.2} />
        </mesh>
      )}
      <mesh position={[0, 1.57, 0]}>
        <sphereGeometry args={[0.105, 14, 12]} />
        <meshStandardMaterial color="#c99a7a" roughness={0.7} />
      </mesh>
      <mesh position={[0, 1.61, 0]} castShadow>
        <sphereGeometry args={[0.14, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
        <meshStandardMaterial color={silver ? '#f2f2ee' : '#f7c413'} roughness={0.3} />
      </mesh>
      <mesh position={[0, 1.615, 0.05]}>
        <cylinderGeometry args={[0.16, 0.16, 0.015, 18]} />
        <meshStandardMaterial color={silver ? '#f2f2ee' : '#f7c413'} roughness={0.3} />
      </mesh>
    </group>
  )
}

