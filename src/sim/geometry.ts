/**
 * Geometry of the strand path and machine layout (shared by the simulation and the 3D scene).
 * Coordinates: x = casting direction (horizontal), y = up, z = across the strand (width).
 * The meniscus is at x = 0, y = verticalM + radiusM. The pass line (horizontal part) is y = 0.
 */
import type { CasterConfig } from './config'
import { CASTER_TYPES } from './config'

export interface PathPoint {
  x: number
  y: number
  /** unit tangent in the casting direction */
  tx: number
  ty: number
  /** angle of the tangent measured from -y (0 = vertically down, PI/2 = horizontal) */
  angle: number
}

export interface PathGeom {
  verticalM: number
  radiusM: number
  arcM: number
  arcEndS: number
  meniscusY: number
}

export function pathGeom(c: Pick<CasterConfig, 'verticalM' | 'radiusM'>): PathGeom {
  const arcM = (Math.PI / 2) * c.radiusM
  return { verticalM: c.verticalM, radiusM: c.radiusM, arcM, arcEndS: c.verticalM + arcM, meniscusY: c.verticalM + c.radiusM }
}

/** Point on the strand centre line at distance s (m) below the meniscus (negative s = above). */
export function pathPoint(g: PathGeom, s: number): PathPoint {
  const H = g.meniscusY
  if (s <= g.verticalM) return { x: 0, y: H - s, tx: 0, ty: -1, angle: 0 }
  if (s <= g.arcEndS) {
    const phi = (s - g.verticalM) / g.radiusM
    return {
      x: g.radiusM - g.radiusM * Math.cos(phi),
      y: H - g.verticalM - g.radiusM * Math.sin(phi),
      tx: Math.sin(phi),
      ty: -Math.cos(phi),
      angle: phi,
    }
  }
  return { x: g.radiusM + (s - g.arcEndS), y: 0, tx: 1, ty: 0, angle: Math.PI / 2 }
}

/** Height of a point below the meniscus in m (for ferrostatic pressure). */
export function depthBelowMeniscus(g: PathGeom, s: number): number {
  return g.meniscusY - pathPoint(g, s).y
}

export type ZoneId = 'mould' | 'z1' | 'z2' | 'z3' | 'z4' | 'z5' | 'z6' | 'air'

export interface Zone {
  id: ZoneId
  s0: number
  s1: number
  waterShare: number // share of total spray water
}

/** Spray cooling zones. Shares are illustrative assumptions. */
export function zones(c: CasterConfig): Zone[] {
  const g = pathGeom(c)
  const Lm = c.mouldLengthM + 0.1
  const sup = c.supportedLengthM
  const a = g.arcEndS
  const z1End = Math.max(Lm + 0.6, Math.min(g.verticalM, Lm + 1.9))
  const arcSpan = a - z1End
  return [
    { id: 'mould', s0: 0, s1: Lm, waterShare: 0 },
    { id: 'z1', s0: Lm, s1: z1End, waterShare: 0.25 },
    { id: 'z2', s0: z1End, s1: z1End + arcSpan * 0.3, waterShare: 0.22 },
    { id: 'z3', s0: z1End + arcSpan * 0.3, s1: z1End + arcSpan * 0.65, waterShare: 0.2 },
    { id: 'z4', s0: z1End + arcSpan * 0.65, s1: a, waterShare: 0.15 },
    { id: 'z5', s0: a, s1: a + (sup - a) * 0.4, waterShare: 0.1 },
    { id: 'z6', s0: a + (sup - a) * 0.4, s1: sup, waterShare: 0.08 },
    { id: 'air', s0: sup, s1: 1e9, waterShare: 0 },
  ]
}

export function zoneIndexAt(zs: Zone[], s: number): number {
  for (let i = 0; i < zs.length; i++) if (s < zs[i].s1) return i
  return zs.length - 1
}

export interface RollPair {
  index: number
  s: number
  diameter: number
  segment: number
  driven: boolean
  driveIndex: number // -1 if not driven
}

export interface Segment {
  index: number
  s0: number
  s1: number
  kind: 'foot' | 'bender' | 'arc' | 'straightener' | 'horizontal'
  rollPairs: number[]
  pitch: number
}

export interface Layout {
  geom: PathGeom
  rolls: RollPair[]
  segments: Segment[]
  drives: { index: number; rollIndex: number; s: number }[]
  cutterHomeS: number
  cutterRangeM: number
  runoutEndS: number
  dummyLengthM: number
  dummyParkS: number
}

/** Procedural roll and segment layout for the selected configuration. */
export function buildLayout(c: CasterConfig): Layout {
  const g = pathGeom(c)
  const t = CASTER_TYPES[c.type]
  const sup = c.supportedLengthM
  const rolls: RollPair[] = []
  const segments: Segment[] = []
  const isSlab = t.shape === 'rect' && c.widthMm > 600
  let s = c.mouldLengthM + 0.15
  let segIdx = 0
  // foot rolls
  const footPitch = isSlab ? 0.2 : 0.35
  const footCount = isSlab ? 4 : 2
  const foot: Segment = { index: segIdx++, s0: s, s1: s, kind: 'foot', rollPairs: [], pitch: footPitch }
  for (let i = 0; i < footCount; i++) {
    rolls.push({ index: rolls.length, s, diameter: c.rollDiameterM * 0.55, segment: foot.index, driven: false, driveIndex: -1 })
    foot.rollPairs.push(rolls.length - 1)
    s += footPitch
  }
  foot.s1 = s
  segments.push(foot)
  // segments: 6 roll pairs (slab) / sparse pinch stands (billet/bloom/round)
  const pairsPerSeg = isSlab ? 6 : 3
  while (s < sup - 0.05) {
    const pitch = isSlab ? Math.min(0.45, 0.2 + 0.0075 * s) : Math.min(1.4, 0.6 + 0.03 * s)
    const kind: Segment['kind'] = s < g.verticalM ? 'bender' : s < g.arcEndS - 0.5 ? 'arc' : s < g.arcEndS + 4 ? 'straightener' : 'horizontal'
    const seg: Segment = { index: segIdx++, s0: s, s1: s, kind, rollPairs: [], pitch }
    for (let i = 0; i < pairsPerSeg && s < sup - 0.05; i++) {
      const dia = Math.min(c.rollDiameterM, c.rollDiameterM * (0.7 + 0.012 * s))
      rolls.push({ index: rolls.length, s, diameter: dia, segment: seg.index, driven: false, driveIndex: -1 })
      seg.rollPairs.push(rolls.length - 1)
      s += pitch
    }
    seg.s1 = s - pitch * 0.5
    segments.push(seg)
  }
  // drives: evenly spaced from the end of the bending zone to the end of the supported length
  const nd = Math.max(1, Math.round(c.drives))
  const candidates = rolls.filter((r) => r.s > Math.min(g.verticalM, 2.5))
  const drives: Layout['drives'] = []
  for (let i = 0; i < nd; i++) {
    const idx = Math.round((i + 0.5) * (candidates.length / nd) - 0.5)
    const r = candidates[Math.min(candidates.length - 1, Math.max(0, idx))]
    if (r.driven) continue
    r.driven = true
    r.diameter = c.rollDiameterM
    r.driveIndex = drives.length
    drives.push({ index: drives.length, rollIndex: r.index, s: r.s })
  }
  const cutterHomeS = sup + 3
  return {
    geom: g,
    rolls,
    segments,
    drives,
    cutterHomeS,
    cutterRangeM: 6,
    runoutEndS: cutterHomeS + Math.max(30, c.slabLengthM * 2.2),
    dummyLengthM: sup + 2.5,
    dummyParkS: cutterHomeS + 4,
  }
}
