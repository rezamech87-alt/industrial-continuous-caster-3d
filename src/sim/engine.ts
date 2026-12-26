/**
 * The authoritative dynamic simulation (sections 26, 29, 33, 37).
 * - One state object, advanced only by step() with a fixed timestep (DT seconds).
 * - The 3D scene and all panels read this state; nothing is animated on its own.
 * - Shell thickness follows the history of every strand slice (Lagrangian slices),
 *   so speed changes travel through the machine correctly.
 */
import { CASTER_TYPES, GEARBOXES, halfThicknessMm, sectionAreaM2, type CasterConfig } from './config'
import { buildLayout, depthBelowMeniscus, zoneIndexAt, zones, type Layout, type Zone } from './geometry'
import { solveGearbox, totalRatio } from './calc/gearbox'
import { liquidusC, ratedTorqueNm, torricelliVelocity, G } from './calc/formulas'
import { design } from './calc/design'
import type { FaultId } from './faults'

export const DT = 0.1 // s, fixed simulation timestep
export const SLICE_DX = 0.2 // m between strand slices

export type OpState =
  | 'maintenance'
  | 'ready'
  | 'dummyInsertion'
  | 'dummyInPosition'
  | 'mouldSealed'
  | 'ladleOpen'
  | 'tundishFilling'
  | 'startCasting'
  | 'speedRamp'
  | 'steadyCasting'
  | 'ladleChange'
  | 'endOfCasting'
  | 'strandWithdrawal'
  | 'emergencyStop'

export const OP_STATES: OpState[] = [
  'maintenance', 'ready', 'dummyInsertion', 'dummyInPosition', 'mouldSealed', 'ladleOpen', 'tundishFilling',
  'startCasting', 'speedRamp', 'steadyCasting', 'ladleChange', 'endOfCasting', 'strandWithdrawal', 'emergencyStop',
]

export interface Slice {
  s: number // position below meniscus, m
  e2: number // shell thickness squared, mm2
  Ts: number // surface temperature, C
  Tc: number // centre temperature, C
  age: number // min since meniscus
}

export interface Slab {
  id: number
  lengthM: number
  massT: number
  crop: boolean
  s: number // position of the slab head along the path (m)
  skewMm: number
  tempC: number
  marked: boolean
  stored: boolean
  stackIndex: number
}

export interface DriveState {
  index: number
  s: number
  failed: boolean
  inContact: boolean
  forceKN: number
  rollTorqueKNm: number
  motorTorqueNm: number
  motorRpm: number
  rollRpm: number
  currentPct: number
  powerKW: number
  oilC: number
  brake: boolean
  health: number // 0..1
  rollAngle: number // rad, integrated roll rotation
  motorAngle: number // rad, integrated motor rotation (for slow motion display)
  speedRefOffset: number
  torqueLimited: boolean
}

export interface SegmentState {
  index: number
  requiredBar: number
  pressureBar: number
  liquidCore: boolean
  softReduction: boolean
  gapErrorMm: number
}

export interface ZoneState {
  id: Zone['id']
  innerMult: number
  outerMult: number
  flowM3h: number
  h: number
  surfaceC: number
  cornerC: number
}

export interface AlarmEntry {
  id: string
  level: 'info' | 'warn' | 'alarm'
  t: number
  params?: Record<string, string | number>
}

export interface TrendSample {
  t: number
  speed: number
  mouldLevel: number
  tundishT: number
  ladleT: number
  metLength: number
  shellExit: number
  torqueAvg: number
  torqueMax: number
  oilMax: number
  mouldDT: number
  stopper: number
  superheat: number
}

export interface SimState {
  t: number
  op: OpState
  opTimer: number
  speed: number // m/min actual
  speedRef: number // m/min target
  protection: boolean
  protectiveAction: string | null
  protectiveTimer: number
  castLength: number
  slices: Slice[]
  fillTop: number // m below meniscus of the liquid level during mould filling (0 = meniscus)
  strandEndS: number // lower end of the strand (dummy head or last cut)
  dummy: { state: 'parked' | 'inserting' | 'inMould' | 'attached' | 'toStorage'; headS: number }
  ladles: { steelT: number; state: 'full' | 'casting' | 'empty' | 'away'; openedMass: number }[]
  ladleOnTundish: 0 | 1
  turretAngle: number // deg
  turretTarget: number
  turretRpm: number
  ladlesUsed: number
  ladleGate: number // 0..1
  ladleFlowTMin: number
  tundishT: number // t steel
  tundishTempC: number
  tundishLevelM: number
  stopper: number // 0..1 opening
  clog: number // 0..1
  mouldFlowTMin: number
  mouldLevelMm: number
  mouldWaterM3h: number
  mouldHeatMW: number
  mouldDT: number
  thermocouples: number[] // rows x cols
  tcRows: number
  tcCols: number
  sticker: { active: boolean; y: number; x: number; spread: number; detected: boolean; healTimer: number; cooldown: number }
  breakout: boolean
  oscPhase: number
  oscFreq: number
  oscStroke: number
  oscRunning: boolean
  zones: ZoneState[]
  drives: DriveState[]
  requiredForceKN: number
  segments: SegmentState[]
  hydSystemBar: number
  greaseCycles: number
  emergencyTankPct: number
  cutter: { state: 'home' | 'clamped' | 'returning'; pos: number; progress: number; cutS: number; travel: number; torches: number; skewMm: number }
  slabs: Slab[]
  slabCounter: number
  scrapT: number
  cutLengthM: number
  totalChargedT: number
  metLength: number | null
  liquidAtEnd: boolean
  faults: FaultId[]
  alarms: AlarmEntry[]
  alarmLog: AlarmEntry[]
  trends: TrendSample[]
  trendTimer: number
  rng: number
  energy: { mouldMW: number; sprayMW: number; totalMW: number }
  interlocks: Record<InterlockId, boolean>
  stepCount: number
}

export type InterlockId = 'mouldWater' | 'sprayWater' | 'oscillator' | 'drives' | 'hydraulics' | 'emergencyWater'
export const INTERLOCKS: InterlockId[] = ['mouldWater', 'sprayWater', 'oscillator', 'drives', 'hydraulics', 'emergencyWater']

export interface SimContext {
  cfg: CasterConfig
  layout: Layout
  zones: Zone[]
  ratio: number
  eta: number
  ratedNm: number
  area: number
  half: number
  liquidus: number
  refSpeed: number
  tundishArea: number
  heelT: number
}

export function makeContext(cfg: CasterConfig): SimContext {
  const layout = buildLayout(cfg)
  const ratio = totalRatio(cfg.gearbox)
  const heelT = cfg.tundishUsableT * 0.25
  return {
    cfg,
    layout,
    zones: zones(cfg),
    ratio,
    eta: GEARBOXES[cfg.gearbox].efficiency,
    ratedNm: ratedTorqueNm(cfg.motorRatedKW, cfg.motorRatedRpm),
    area: sectionAreaM2(cfg),
    half: halfThicknessMm(cfg),
    liquidus: liquidusC(cfg.chem),
    refSpeed: CASTER_TYPES[cfg.type].defaultSpeed,
    tundishArea: (cfg.tundishUsableT + heelT) * 1000 / (cfg.liquidDensity * 1.1),
    heelT,
  }
}

// ------------------------------------------------------------------ helpers
function rand(st: SimState): number {
  // deterministic LCG so that tests are repeatable
  st.rng = (st.rng * 1664525 + 1013904223) % 4294967296
  return st.rng / 4294967296
}
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
export const has = (st: SimState, f: FaultId) => st.faults.includes(f)
export function massPerMeterT(ctx: SimContext): number {
  return (ctx.area * ctx.cfg.density) / 1000
}
export function strandLengthM(st: SimState): number {
  return Math.max(0, st.strandEndS - st.fillTop)
}
export function strandMassT(st: SimState, ctx: SimContext): number {
  return strandLengthM(st) * massPerMeterT(ctx)
}
export function slabsMassT(st: SimState): number {
  return st.slabs.reduce((p, s) => p + (s.crop ? 0 : s.massT), 0)
}
export function inventoryT(st: SimState, ctx: SimContext): number {
  const ladle = st.ladles.reduce((p, l) => p + (l.openedMass > 0 ? l.steelT : 0), 0)
  return ladle + st.tundishT + strandMassT(st, ctx) + slabsMassT(st) + st.scrapT
}
/** Mass balance error in t (should be ~0). */
export function massBalanceErrorT(st: SimState, ctx: SimContext): number {
  return st.totalChargedT - inventoryT(st, ctx)
}

function newDrives(ctx: SimContext, ambient: number): DriveState[] {
  return ctx.layout.drives.map((d) => ({
    index: d.index, s: d.s, failed: false, inContact: false, forceKN: 0, rollTorqueKNm: 0, motorTorqueNm: 0, motorRpm: 0, rollRpm: 0,
    currentPct: 0, powerKW: 0, oilC: ambient + 10, brake: true, health: 1, rollAngle: 0, motorAngle: 0, speedRefOffset: 0, torqueLimited: false,
  }))
}

function newZones(ctx: SimContext): ZoneState[] {
  return ctx.zones.map((z) => ({ id: z.id, innerMult: 1, outerMult: 1, flowM3h: 0, h: 0, surfaceC: 1100, cornerC: 1000 }))
}

/** Create a state. mode "steady" starts directly in steady casting with a fully developed strand. */
export function createState(ctx: SimContext, mode: 'steady' | 'maintenance' = 'steady'): SimState {
  const c = ctx.cfg
  const L = ctx.layout
  const st: SimState = {
    t: 0, op: 'maintenance', opTimer: 0, speed: 0, speedRef: c.castSpeed, protection: true, protectiveAction: null, protectiveTimer: 0,
    castLength: 0, slices: [], fillTop: 0, strandEndS: 0, dummy: { state: 'parked', headS: L.dummyParkS },
    ladles: [
      { steelT: c.ladleT, state: 'full', openedMass: 0 },
      { steelT: c.ladleT, state: 'full', openedMass: 0 },
    ],
    ladleOnTundish: 0, turretAngle: 0, turretTarget: 0, turretRpm: 0, ladlesUsed: 0, ladleGate: 0, ladleFlowTMin: 0,
    tundishT: 0, tundishTempC: c.tundishTempC, tundishLevelM: 0, stopper: 0, clog: 0, mouldFlowTMin: 0, mouldLevelMm: 0,
    mouldWaterM3h: c.mouldWaterM3h, mouldHeatMW: 0, mouldDT: 0, thermocouples: [], tcRows: 3, tcCols: 10,
    sticker: { active: false, y: 0, x: 0, spread: 0.05, detected: false, healTimer: 0, cooldown: 0 }, breakout: false,
    oscPhase: 0, oscFreq: c.oscFreq, oscStroke: c.oscStrokeMm, oscRunning: false,
    zones: newZones(ctx), drives: newDrives(ctx, c.ambientC), requiredForceKN: 0, segments: [], hydSystemBar: 250, greaseCycles: 0, emergencyTankPct: 100,
    cutter: { state: 'home', pos: L.cutterHomeS, progress: 0, cutS: 0, travel: 0, torches: 2, skewMm: 0 },
    slabs: [], slabCounter: 0, scrapT: 0, cutLengthM: 0, totalChargedT: 0, metLength: null, liquidAtEnd: false,
    faults: [], alarms: [], alarmLog: [], trends: [], trendTimer: 0, rng: 12345, energy: { mouldMW: 0, sprayMW: 0, totalMW: 0 },
    interlocks: { mouldWater: true, sprayWater: true, oscillator: true, drives: true, hydraulics: true, emergencyWater: true }, stepCount: 0,
  }
  st.thermocouples = new Array(st.tcRows * st.tcCols * 2).fill(40)
  st.segments = L.segments.map((s) => ({ index: s.index, requiredBar: 0, pressureBar: st.hydSystemBar, liquidCore: false, softReduction: false, gapErrorMm: 0 }))
  if (mode === 'maintenance') {
    st.tundishTempC = c.tundishTempC
    return st
  }
  // ---- steady casting initialisation
  const v = c.castSpeed
  st.op = 'steadyCasting'
  st.speed = v
  st.oscRunning = true
  st.ladles[0].state = 'casting'
  st.ladles[0].openedMass = c.ladleT
  st.ladles[0].steelT = c.ladleT * 0.7
  st.ladlesUsed = 1
  st.tundishT = c.tundishUsableT * 0.95 + ctx.heelT
  st.ladleGate = 0.5
  st.dummy = { state: 'parked', headS: L.dummyParkS }
  // strand from meniscus to a little before the cutter's next cut
  const end = L.cutterHomeS + c.slabLengthM * 0.55
  st.strandEndS = end
  st.fillTop = 0
  for (let s = end; s >= 0; s -= SLICE_DX) {
    const age = s / v
    st.slices.push({ s, e2: c.K * c.K * age, Ts: 1100, Tc: ctx.liquidus, age })
  }
  st.slices.sort((a, b) => a.s - b.s)
  st.castLength = end
  st.slabCounter = 0
  // initial inventory (steel already cast from ladle 1 before t = 0 is outside the system boundary)
  st.ladles[0].openedMass = st.ladles[0].steelT
  st.totalChargedT = st.ladles[0].steelT + st.tundishT + strandMassT(st, ctx)
  // warm up the temperature field without growing the shell
  for (let i = 0; i < 200; i++) thermalStep(st, ctx, 0.05, false)
  updateDrives(st, ctx, DT)
  for (const d of st.drives) d.oilC = c.ambientC + 22
  st.interlocks = computeInterlocks(st, ctx)
  return st
}

// ------------------------------------------------------------------ commands
export type Command = 'toReady' | 'toMaintenance' | 'startSequence' | 'endCast' | 'estop' | 'reset' | 'clearAlarms'

export function command(st: SimState, ctx: SimContext, cmd: Command): boolean {
  switch (cmd) {
    case 'toReady':
      if (st.op !== 'maintenance') return false
      if (!allInterlocks(st)) return false
      setOp(st, 'ready')
      return true
    case 'toMaintenance':
      if (st.op !== 'ready') return false
      setOp(st, 'maintenance')
      return true
    case 'startSequence':
      if (st.op !== 'ready' || !allInterlocks(st)) return false
      st.dummy.state = 'inserting'
      setOp(st, 'dummyInsertion')
      return true
    case 'endCast':
      if (!['steadyCasting', 'speedRamp', 'ladleChange'].includes(st.op)) return false
      for (const l of st.ladles) if (l.state === 'casting') l.state = 'empty'
      st.ladleGate = 0
      setOp(st, 'endOfCasting')
      return true
    case 'estop':
      if (st.op === 'maintenance' || st.op === 'ready') return false
      setOp(st, 'emergencyStop')
      st.ladleGate = 0
      st.stopper = 0
      return true
    case 'reset':
      if (st.op !== 'emergencyStop') return false
      if (strandLengthM(st) > 0.01) {
        // tundish steel above the heel is drained to the emergency box; book as scrap
        setOp(st, 'strandWithdrawal')
      } else setOp(st, 'ready')
      st.breakout = false
      return true
    case 'clearAlarms':
      st.alarmLog = []
      return true
  }
  void ctx
  return false
}

function setOp(st: SimState, op: OpState) {
  st.op = op
  st.opTimer = 0
}

export function allInterlocks(st: SimState): boolean {
  return INTERLOCKS.every((k) => st.interlocks[k])
}

function computeInterlocks(st: SimState, ctx: SimContext): Record<InterlockId, boolean> {
  const c = ctx.cfg
  const req = st.requiredForceKN
  const cap = availableForceKN(st, ctx)
  return {
    mouldWater: st.mouldWaterM3h >= 0.85 * c.mouldWaterM3h,
    sprayWater: true,
    oscillator: !has(st, 'oscFault'),
    drives: cap >= Math.max(req, c.withdrawalForceKN * 0.6) * 1.1,
    hydraulics: !has(st, 'hydLoss'),
    emergencyWater: st.emergencyTankPct >= 90,
  }
}

function availableForceKN(st: SimState, ctx: SimContext): number {
  const c = ctx.cfg
  const fMax = (ctx.ratedNm * 1.5 * ctx.ratio * ctx.eta) / (c.rollDiameterM / 2) / 1000
  return st.drives.filter((d) => !d.failed).length * fMax
}

// ------------------------------------------------------------------ main step
export function step(st: SimState, ctx: SimContext, dt = DT): void {
  const c = ctx.cfg
  st.t += dt
  st.opTimer += dt
  st.stepCount++
  const dtMin = dt / 60
  const mpm = massPerMeterT(ctx)

  // ---------------- fault side effects on parameters
  st.mouldWaterM3h = c.mouldWaterM3h * (has(st, 'lowMouldWater') ? 0.7 : 1)
  st.oscRunning = !has(st, 'oscFault') && castingActive(st)
  for (const d of st.drives) {
    d.failed = has(st, 'driveFailed') && d.index === 7 % st.drives.length
    d.speedRefOffset = has(st, 'unequalLoad') && d.index === 4 % st.drives.length ? 0.02 : 0
  }
  st.clog = has(st, 'clogging') ? Math.min(0.75, st.clog + dt / 600) : Math.max(0, st.clog - dt / 60)

  // ---------------- speed reference and protective responses
  let target = c.castSpeed
  if (has(st, 'overspeed')) target = c.type === 'A' ? 1.8 : design(c).maxSpeed * 1.05
  st.speedRef = target
  protective(st, ctx, dt)

  // ---------------- operating state machine
  let v = st.speed
  const accel = 0.4 // m/min per min
  switch (st.op) {
    case 'maintenance':
    case 'ready':
      v = 0
      break
    case 'dummyInsertion': {
      v = 0
      const insSpeed = 8 // m/min
      st.dummy.headS = Math.max(c.mouldLengthM - 0.1, st.dummy.headS - insSpeed * dtMin)
      if (st.dummy.headS <= c.mouldLengthM - 0.1 + 1e-9) {
        st.dummy.state = 'inMould'
        st.strandEndS = st.dummy.headS
        st.fillTop = st.dummy.headS
        setOp(st, 'dummyInPosition')
      }
      break
    }
    case 'dummyInPosition':
      v = 0
      if (st.opTimer > 8) setOp(st, 'mouldSealed')
      break
    case 'mouldSealed':
      v = 0
      if (st.opTimer > 15) {
        // bring a full ladle on the turret into casting position
        const l = st.ladles[st.ladleOnTundish]
        l.state = 'casting'
        l.openedMass = l.steelT
        st.totalChargedT += l.steelT
        st.ladlesUsed++
        setOp(st, 'ladleOpen')
      }
      break
    case 'ladleOpen':
      v = 0
      if (st.opTimer > 6) setOp(st, 'tundishFilling')
      break
    case 'tundishFilling':
      v = 0
      if (st.tundishT >= ctx.heelT + c.tundishUsableT * 0.6) {
        if (allInterlocks(st)) setOp(st, 'startCasting')
      }
      break
    case 'startCasting':
      v = 0
      if (st.fillTop <= 0 && st.opTimer > 20) {
        st.dummy.state = 'attached'
        v = 0.25
        setOp(st, 'speedRamp')
      }
      break
    case 'speedRamp':
    case 'steadyCasting':
    case 'ladleChange': {
      const tgt = st.protectiveAction ? protectiveSpeed(st, ctx) : st.speedRef
      v = v < tgt ? Math.min(tgt, v + accel * dtMin * (st.op === 'speedRamp' ? 1 : 2)) : Math.max(tgt, v - 3 * dtMin * 2)
      if (st.op === 'speedRamp' && Math.abs(v - st.speedRef) < 1e-6) setOp(st, 'steadyCasting')
      break
    }
    case 'endOfCasting': {
      // cast the tundish down to the heel, then close the stopper and withdraw the strand
      const tgt = Math.min(st.speedRef, 0.8 * c.castSpeed + 0.2)
      v = v > tgt ? Math.max(tgt, v - 1 * dtMin) : Math.min(tgt, v + accel * dtMin)
      if (st.tundishT <= ctx.heelT + 0.01) {
        setOp(st, 'strandWithdrawal')
      }
      break
    }
    case 'strandWithdrawal':
      v = Math.min(c.castSpeed * 1.5 + 0.5, v + 2 * dtMin)
      break
    case 'emergencyStop':
      v = Math.max(0, v - 6 * dtMin)
      break
  }

  // ---------------- steel flows (ladle -> tundish -> mould)
  const inflowMould = mouldInflowTMin(st, ctx, v)
  // stopper / slide gate from required flow and tundish level
  st.tundishLevelM = (st.tundishT * 1000) / (c.liquidDensity * ctx.tundishArea)
  const maxArea = (Math.PI * 0.075 ** 2) / 4 * (1 - st.clog)
  const qReq = (inflowMould * 1000) / 60 / c.liquidDensity
  const vel = torricelliVelocity(Math.max(0.05, st.tundishLevelM))
  const reqArea = qReq / (0.6 * vel)
  st.stopper = inflowMould > 0 ? clamp(reqArea / Math.max(1e-6, maxArea), 0, 1) : 0
  const maxFlowTMin = 0.6 * maxArea * vel * c.liquidDensity * 60 / 1000
  let mouldFlow = Math.min(inflowMould, maxFlowTMin, Math.max(0, st.tundishT) / dtMin)
  if (st.op === 'endOfCasting') mouldFlow = Math.min(mouldFlow, Math.max(0, st.tundishT - ctx.heelT) / dtMin)
  if (st.op === 'strandWithdrawal' || st.op === 'emergencyStop') mouldFlow = 0
  st.mouldFlowTMin = mouldFlow

  // if the flow is limited (clogging, empty tundish), the casting speed must follow (mould level control)
  if (castingMoving(st) && inflowMould > 1e-9 && mouldFlow < inflowMould - 1e-9) {
    v = (v * mouldFlow) / inflowMould
  }

  // ladle -> tundish
  const ladle = st.ladles[st.ladleOnTundish]
  const targetT = ctx.heelT + c.tundishUsableT * 0.95
  let ladleFlow = 0
  if (ladle.state === 'casting' && (st.op !== 'emergencyStop')) {
    const fillMax = Math.max(2 * design(c).throughputTMin, 3)
    const ctrl = mouldFlow + (targetT - st.tundishT) * 0.5
    ladleFlow = clamp(ctrl, 0, fillMax)
    ladleFlow = Math.min(ladleFlow, ladle.steelT / dtMin)
  }
  st.ladleGate = ladle.state === 'casting' ? clamp(ladleFlow / Math.max(1, 2 * design(c).throughputTMin), 0, 1) : 0
  st.ladleFlowTMin = ladleFlow
  ladle.steelT -= ladleFlow * dtMin
  st.tundishT += (ladleFlow - mouldFlow) * dtMin
  if (ladle.steelT <= 1e-6 && ladle.state === 'casting') {
    ladle.steelT = 0
    ladle.state = 'empty'
    if (['steadyCasting', 'speedRamp', 'ladleChange'].includes(st.op)) {
      if (st.ladlesUsed < c.ladlesInSequence) {
        setOp(st, 'ladleChange')
        st.turretTarget = (st.turretTarget + 180) % 360
      } else setOp(st, 'endOfCasting')
    }
  }
  turretStep(st, ctx, dt)

  // tundish temperature (simple drift during each ladle)
  const used = ladle.openedMass > 0 ? 1 - ladle.steelT / ladle.openedMass : 0
  st.tundishTempC = c.tundishTempC + 4 - 8 * used

  // ---------------- strand movement (mass conserving)
  st.speed = Math.max(0, v)
  const ds = st.speed * dtMin
  if (ds > 0) {
    for (const sl of st.slices) sl.s += ds
    st.strandEndS += ds
    st.castLength += ds
    if (st.dummy.state === 'attached') st.dummy.headS = st.strandEndS
  }
  // top of the liquid steel: it stays at the meniscus when supply = withdrawal,
  // rises while the mould fills, and moves down when no steel is supplied (tail out)
  if (strandLengthM(st) > 0 || st.op === 'startCasting') {
    st.fillTop = clamp(st.fillTop + ds - (mouldFlow * dtMin) / mpm, 0, st.strandEndS)
  }
  while (st.slices.length && st.slices[0].s < st.fillTop - 1e-9) st.slices.shift()
  // new slices at the top of the liquid (meniscus or rising fill level)
  const top = st.fillTop
  const topSlice = st.slices.length ? st.slices[0].s : st.strandEndS
  if (strandLengthM(st) > 0 && topSlice - top >= SLICE_DX) {
    const n = Math.floor((topSlice - top) / SLICE_DX)
    for (let i = 1; i <= n; i++) st.slices.unshift({ s: topSlice - i * SLICE_DX, e2: 0, Ts: ctx.liquidus, Tc: ctx.liquidus, age: 0 })
  }
  if (st.slices.length === 0 && strandLengthM(st) > 0) {
    st.slices.push({ s: st.strandEndS, e2: 0, Ts: ctx.liquidus, Tc: ctx.liquidus, age: 0 })
  }

  // ---------------- dummy bar separation and storage
  if (st.dummy.state === 'attached' && st.dummy.headS >= c.supportedLengthM + 0.8) {
    st.dummy.state = 'toStorage'
  }
  if (st.dummy.state === 'toStorage') {
    st.dummy.headS += 14 * dtMin
    if (st.dummy.headS >= ctx.layout.dummyParkS) {
      st.dummy.headS = ctx.layout.dummyParkS
      st.dummy.state = 'parked'
    }
  }

  thermalStep(st, ctx, dtMin)
  oscillationStep(st, ctx, dt)
  mouldStep(st, ctx, dt)
  updateDrives(st, ctx, dt)
  hydraulicsStep(st, ctx)
  cutterStep(st, ctx, dt)
  slabsStep(st, ctx, dt)

  // end of strand withdrawal
  if (st.op === 'strandWithdrawal' && strandLengthM(st) <= 1e-6) {
    st.slices = []
    if (st.tundishT > 0) {
      // the tundish heel is dumped (skull / scrap)
      st.scrapT += st.tundishT
      st.tundishT = 0
    }
    setOp(st, 'ready')
    st.ladlesUsed = 0
    for (const l of st.ladles) {
      if (l.state !== 'full') {
        st.scrapT += l.steelT
        l.steelT = 0
      }
    }
    // fresh ladles for a new sequence
    for (const l of st.ladles) {
      if (l.steelT === 0) {
        l.steelT = c.ladleT
        l.state = 'full'
        l.openedMass = 0
      }
    }
  }

  st.interlocks = computeInterlocks(st, ctx)
  alarmsStep(st, ctx)
  st.trendTimer += dt
  if (st.trendTimer >= 2) {
    st.trendTimer = 0
    pushTrend(st, ctx)
  }
}

export function castingActive(st: SimState): boolean {
  return ['startCasting', 'speedRamp', 'steadyCasting', 'ladleChange', 'endOfCasting'].includes(st.op)
}
function castingMoving(st: SimState): boolean {
  return ['speedRamp', 'steadyCasting', 'ladleChange', 'endOfCasting'].includes(st.op)
}

function mouldInflowTMin(st: SimState, ctx: SimContext, v: number): number {
  if (st.op === 'startCasting') return st.fillTop > 0 ? Math.max(0.6, 0.5 * design(ctx.cfg).throughputTMin) : 0
  if (castingMoving(st)) return v * massPerMeterT(ctx)
  return 0
}

function protectiveSpeed(st: SimState, ctx: SimContext): number {
  const c = ctx.cfg
  switch (st.protectiveAction) {
    case 'stickerSlow':
      return 0.15 * c.castSpeed + 0.05
    case 'mouldWaterSlow':
    case 'oscSlow':
      return 0.5 * c.castSpeed
    case 'overspeedLimit':
      return design(c).maxSpeed * 0.97
    case 'tundishLow':
      return 0.6 * c.castSpeed
    case 'hydSlow':
      return 0.7 * c.castSpeed
    case 'oilSlow':
      return 0.8 * c.castSpeed
    default:
      return st.speedRef
  }
}

function protective(st: SimState, ctx: SimContext, dt: number) {
  if (!castingActive(st)) {
    st.protectiveAction = null
    return
  }
  let action: string | null = null
  if (st.protection) {
    if (st.sticker.detected) action = 'stickerSlow'
    else if (has(st, 'lowMouldWater')) action = 'mouldWaterSlow'
    else if (has(st, 'oscFault')) action = 'oscSlow'
    else if (has(st, 'hydLoss')) action = 'hydSlow'
    else if (has(st, 'overspeed') && st.speedRef > design(ctx.cfg).maxSpeed) action = 'overspeedLimit'
    else if (st.op === 'ladleChange' && st.tundishT < ctx.heelT + ctx.cfg.tundishUsableT * 0.25) action = 'tundishLow'
    else if (st.drives.some((d) => d.oilC > 85)) action = 'oilSlow'
  }
  st.protectiveAction = action
  st.protectiveTimer = action ? st.protectiveTimer + dt : 0
}

function turretStep(st: SimState, ctx: SimContext, dt: number) {
  const c = ctx.cfg
  const rpmMax = has(st, 'turretBearing') ? 0.7 : 1
  const diff = ((st.turretTarget - st.turretAngle + 540) % 360) - 180
  if (Math.abs(diff) > 0.01) {
    st.turretRpm = rpmMax
    const dAng = Math.min(Math.abs(diff), rpmMax * 6 * dt) // 1 rpm = 6 deg/s
    st.turretAngle = (st.turretAngle + Math.sign(diff) * dAng + 360) % 360
  } else {
    st.turretRpm = 0
    if (st.op === 'ladleChange') {
      const newIdx = (Math.round(st.turretAngle / 180) % 2) as 0 | 1
      if (st.ladleOnTundish !== newIdx) {
        st.ladleOnTundish = newIdx
        st.opTimer = 0
      }
      const l = st.ladles[st.ladleOnTundish]
      if (l.state === 'full' && st.opTimer > 20) {
        l.state = 'casting'
        l.openedMass = l.steelT
        st.totalChargedT += l.steelT
        st.ladlesUsed++
        setOp(st, 'steadyCasting')
      }
    }
  }
  // the crane replaces the empty ladle on the back arm with a full one after a while
  const back = st.ladles[1 - st.ladleOnTundish]
  if (back.state === 'empty' && st.turretRpm === 0 && st.ladlesUsed < c.ladlesInSequence) {
    back.state = 'away'
    back.openedMass = 0
  } else if (back.state === 'away') {
    back.steelT = c.ladleT
    back.state = 'full'
  }
}

// ------------------------------------------------------------------ thermal / solidification
const K_STEEL = 30 // W/mK, illustrative effective conductivity

export function zoneWaterM3h(ctx: SimContext, st: SimState, zi: number, speed: number): { inner: number; outer: number } {
  const z = ctx.zones[zi]
  const zs = st.zones[zi]
  const tp = Math.max(0.2 * ctx.cfg.castSpeed, speed) * massPerMeterT(ctx) // t/min
  const total = (ctx.cfg.specificWater * z.waterShare * tp * 1000 * 60) / 1000 // m3/h
  let outer = zs.outerMult
  if (has(st, 'blockedSpray') && zi === 3) outer *= 0.3
  return { inner: (total / 2) * zs.innerMult, outer: (total / 2) * outer }
}

function thermalStep(st: SimState, ctx: SimContext, dtMin: number, growShell = true) {
  const c = ctx.cfg
  const half = ctx.half
  const w = c.widthMm / 1000
  const th = CASTER_TYPES[c.type].shape === 'round' ? w : c.thicknessMm / 1000
  const perim = CASTER_TYPES[c.type].shape === 'round' ? Math.PI * w : 2 * (w + th)
  const tl = ctx.liquidus
  const sh = Math.max(0, st.tundishTempC - tl)
  // zone heat transfer coefficients
  const hz: number[] = []
  const kz: number[] = []
  ctx.zones.forEach((z, i) => {
    const zs = st.zones[i]
    if (z.id === 'mould') {
      zs.h = 0
      hz.push(0)
      kz.push(c.K * (has(st, 'lowMouldWater') ? 0.95 : 1))
      return
    }
    if (z.id === 'air') {
      zs.h = 130
      zs.flowM3h = 0
      hz.push(130)
      kz.push(c.K)
      return
    }
    const wq = zoneWaterM3h(ctx, st, i, st.speed)
    zs.flowM3h = wq.inner + wq.outer
    const len = Math.max(0.1, Math.min(z.s1, c.supportedLengthM) - z.s0)
    const flux = ((zs.flowM3h * 1000) / 3600) / (perim * len) // L/m2s
    const air = c.airMist ? 1.2 : 1
    const h = (150 + 350 * Math.pow(flux, 0.55)) * air
    zs.h = h
    hz.push(h)
    const outerEffective = zs.outerMult * (has(st, 'blockedSpray') && i === 3 ? 0.3 : 1)
    const mult = (zs.innerMult + outerEffective) / 2
    kz.push(c.K * (1 + 0.12 * (Math.min(1.5, mult) - 1)))
  })
  const zs = ctx.zones
  for (const sl of st.slices) {
    if (sl.s < st.fillTop - 1e-9) continue
    const zi = zoneIndexAt(zs, sl.s)
    const K = kz[zi]
    if (growShell) sl.age += dtMin
    const halfSq = half * half
    if (growShell && sl.e2 < halfSq) sl.e2 = Math.min(halfSq, sl.e2 + K * K * dtMin)
    const e = Math.sqrt(sl.e2)
    const solid = sl.e2 >= halfSq - 1e-9
    if (!solid) sl.Tc = tl + sh * Math.exp(-sl.age / 3)
    else sl.Tc = Math.max(600, sl.Tc - ((sl.Tc - sl.Ts) / 10) * dtMin - 4 * dtMin)
    const eM = Math.max(0.002, e / 1000)
    if (zs[zi].id === 'mould') {
      const q = c.heatFluxMWm2 * 1e6
      sl.Ts = Math.max(950, tl - (q * eM) / (2 * K_STEEL))
    } else {
      const h = hz[zi]
      const a = (h * eM) / (2 * K_STEEL)
      const tIn = solid ? sl.Tc : tl
      const tEq = (tIn + a * 30) / (1 + a)
      sl.Ts += (tEq - sl.Ts) * Math.min(1, dtMin / 0.3)
    }
  }
  // zone summary temperatures (for the HMI)
  ctx.zones.forEach((z, i) => {
    const mid = (z.s0 + Math.min(z.s1, z.s0 + 12)) / 2
    const sl = sliceAt(st, mid)
    const zsI = st.zones[i]
    if (sl) {
      zsI.surfaceC = sl.Ts
      const corner = (c.airMist ? 55 : 95) * Math.min(1.6, (zsI.innerMult + zsI.outerMult) / 2)
      zsI.cornerC = sl.Ts - (z.id === 'mould' ? 60 : corner) - 0
    }
  })
  // metallurgical length
  let met: number | null = null
  for (const sl of st.slices) {
    if (sl.e2 >= half * half - 1e-6) {
      met = sl.s
      break
    }
  }
  st.metLength = met
  const last = st.slices[st.slices.length - 1]
  st.liquidAtEnd = !!last && last.e2 < half * half - 1e-6
}

/** Interpolated slice at position s (nearest slice). */
export function sliceAt(st: SimState, s: number): Slice | null {
  const arr = st.slices
  if (!arr.length) return null
  if (s < arr[0].s - SLICE_DX || s > arr[arr.length - 1].s + SLICE_DX) return null
  let lo = 0
  let hi = arr.length - 1
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1
    if (arr[mid].s < s) lo = mid
    else hi = mid
  }
  return Math.abs(arr[lo].s - s) < Math.abs(arr[hi].s - s) ? arr[lo] : arr[hi]
}

/** Shell thickness in mm at s (interpolated). */
export function shellAt(st: SimState, ctx: SimContext, s: number): number | null {
  const arr = st.slices
  if (!arr.length || s < arr[0].s - 1e-6 || s > arr[arr.length - 1].s + 1e-6) return null
  let i = 0
  while (i < arr.length - 1 && arr[i + 1].s < s) i++
  const a = arr[i]
  const b = arr[Math.min(arr.length - 1, i + 1)]
  const f = b.s === a.s ? 0 : clamp((s - a.s) / (b.s - a.s), 0, 1)
  return Math.min(ctx.half, Math.sqrt(a.e2) * (1 - f) + Math.sqrt(b.e2) * f)
}

// ------------------------------------------------------------------ oscillation and mould
function oscillationStep(st: SimState, ctx: SimContext, dt: number) {
  const c = ctx.cfg
  const f = c.oscFreqAuto ? clamp(c.oscFreq * (0.5 + 0.5 * (st.speed / ctx.refSpeed)), 40, 400) : c.oscFreq
  st.oscFreq = st.oscRunning ? f : 0
  st.oscStroke = st.oscRunning ? c.oscStrokeMm : 0
  if (st.oscRunning) st.oscPhase = (st.oscPhase + (2 * Math.PI * f * dt) / 60) % (2 * Math.PI)
}

function mouldStep(st: SimState, ctx: SimContext, dt: number) {
  const c = ctx.cfg
  const d = design(c)
  const active = castingActive(st) && st.op !== 'startCasting' ? 1 : st.op === 'startCasting' ? 0.4 : 0
  const q = c.heatFluxMWm2 * Math.sqrt(Math.max(0.05, st.speed / ctx.refSpeed)) * active
  st.mouldHeatMW = q * d.mouldAreaM2
  const mdot = (st.mouldWaterM3h * 1000) / 3600
  st.mouldDT = (st.mouldHeatMW * 1000) / (4.18 * Math.max(1, mdot))
  // mould level (deviation from set point in mm)
  const noise = (rand(st) - 0.5) * 1.2
  let lvl = noise * active
  if (has(st, 'levelFluct')) lvl += 7 * Math.sin(st.t * 0.6) + (rand(st) - 0.5) * 5
  if (st.clog > 0.2) lvl += (rand(st) - 0.5) * 6 * st.clog
  st.mouldLevelMm += (lvl - st.mouldLevelMm) * Math.min(1, dt * 2)
  // sticker model
  const sk = st.sticker
  sk.cooldown = Math.max(0, sk.cooldown - dt)
  if (has(st, 'sticker') && castingActive(st) && !sk.active && sk.cooldown <= 0 && st.speed > 0.2) {
    sk.active = true
    sk.y = 0.05
    sk.x = 0.3 + rand(st) * 0.4
    sk.spread = 0.04
    sk.detected = false
    sk.healTimer = 0
  }
  if (sk.active) {
    if (!sk.detected) {
      sk.y += (0.45 * st.speed * dt) / 60 // the tear moves slower than the strand
      sk.spread += 0.003 * dt
    } else {
      sk.healTimer += dt
      if (sk.healTimer > 40) {
        sk.active = false
        sk.detected = false
        sk.cooldown = 240
      }
    }
    if (sk.y > c.mouldLengthM && !sk.detected) {
      // shell left the mould with a tear: breakout (teaching view)
      st.breakout = true
      sk.active = false
      sk.cooldown = 1e9
      st.alarmLog.push({ id: 'breakout', level: 'alarm', t: st.t })
      setOp(st, 'emergencyStop')
    }
  }
  // thermocouples: 3 rows (100/250/400 mm below meniscus) x 10 columns x 2 wide faces
  const rows = [0.1, 0.25, 0.4]
  const base = [150, 135, 118]
  for (let f = 0; f < 2; f++)
    for (let r = 0; r < st.tcRows; r++)
      for (let k = 0; k < st.tcCols; k++) {
        const i = f * st.tcRows * st.tcCols + r * st.tcCols + k
        const x = (k + 0.5) / st.tcCols
        let T = 35 + (base[r] - 35) * (q / Math.max(0.1, c.heatFluxMWm2)) + (rand(st) - 0.5) * 2
        if (sk.active && f === 0) {
          const dy = (rows[r] - sk.y) / 0.06
          const dx = (x - sk.x) / Math.max(0.03, sk.spread * 3)
          T += (sk.detected ? 25 * Math.max(0, 1 - sk.healTimer / 40) : 40) * Math.exp(-dy * dy - dx * dx)
        }
        if (has(st, 'lowMouldWater')) T += 12
        st.thermocouples[i] += (T - st.thermocouples[i]) * Math.min(1, dt * 1.5)
      }
  // detection: a row-2 thermocouple rises well above its base after the row-1 thermocouple above it
  if (sk.active && !sk.detected && st.protection) {
    for (let k = 0; k < st.tcCols; k++) {
      const up = st.thermocouples[k]
      const lo = st.thermocouples[st.tcCols + k]
      if (lo - base[1] * (q / Math.max(0.1, c.heatFluxMWm2)) > 15 && up < lo + 10 && sk.y > 0.22) {
        sk.detected = true
        st.alarmLog.push({ id: 'stickerDetected', level: 'alarm', t: st.t })
        break
      }
    }
  }
}

// ------------------------------------------------------------------ drives (section 16 and 25)
export function requiredWithdrawalForceKN(st: SimState, ctx: SimContext): number {
  const c = ctx.cfg
  if (st.speed <= 0 && !castingActive(st) && st.op !== 'strandWithdrawal') return 0
  const inGuide = clamp((Math.min(st.strandEndS, c.supportedLengthM) - st.fillTop) / c.supportedLengthM, 0, 1)
  let f = c.withdrawalForceKN * (0.2 + 0.8 * inGuide)
  if (st.dummy.state === 'attached') f *= 1.6 // dummy bar start: higher torque (head friction, cold strand bending)
  if (has(st, 'seizedRoll')) f *= 1.15
  if (has(st, 'rollGap')) f *= 1.05
  if (has(st, 'hydLoss')) f *= 0.97
  if (st.op === 'emergencyStop' && st.speed <= 0) f *= 0.5
  return f
}

export function updateDrives(st: SimState, ctx: SimContext, dt: number) {
  const c = ctx.cfg
  const r = c.rollDiameterM / 2
  const F = requiredWithdrawalForceKN(st, ctx)
  st.requiredForceKN = F
  const rollRpm = st.speed / (Math.PI * c.rollDiameterM)
  const motorRpm = rollRpm * ctx.ratio
  const fLimit = (ctx.ratedNm * 1.5 * ctx.ratio * ctx.eta) / r / 1000 // kN per roll at 150 % torque
  const fRated = (ctx.ratedNm * ctx.ratio * ctx.eta) / r / 1000
  // which drives touch the strand or the dummy bar
  const lower = st.dummy.state === 'attached' || st.dummy.state === 'inMould' ? Math.max(st.strandEndS, st.dummy.headS + ctx.layout.dummyLengthM) : st.strandEndS
  for (const d of st.drives) d.inContact = !d.failed && d.s >= st.fillTop && d.s <= lower
  const active = st.drives.filter((d) => d.inContact)
  // droop load sharing: F_i = F/n + K (delta_i - mean delta), K = rated roll force / droop
  const droop = c.droopPct / 100
  const Kd = fRated / droop
  let remaining = F
  let free = [...active]
  const forces = new Map<number, number>()
  // iterative redistribution with the torque limit
  for (let it = 0; it < 6 && free.length; it++) {
    const meanOff = free.reduce((p, d) => p + d.speedRefOffset + rollWearOffset(st, d), 0) / free.length
    const share = remaining / free.length
    let saturated = false
    for (const d of free) {
      const off = d.speedRefOffset + rollWearOffset(st, d) - meanOff
      forces.set(d.index, Math.max(0, share + Kd * off))
    }
    const next: DriveState[] = []
    for (const d of free) {
      const fi = forces.get(d.index)!
      if (fi > fLimit) {
        forces.set(d.index, fLimit)
        remaining -= fLimit
        saturated = true
      } else next.push(d)
    }
    if (!saturated) break
    free = next
    remaining = Math.max(0, remaining)
  }
  const totalProvided = active.reduce((p, d) => p + (forces.get(d.index) ?? 0), 0)
  // if the drives cannot provide the force, the strand stops (alarm)
  if (F > 0 && totalProvided < F * 0.999 && st.speed > 0) {
    st.speed = Math.max(0, st.speed - 0.5 * (dt / 60))
  }
  const T = st.t
  for (const d of st.drives) {
    const fi = d.inContact ? forces.get(d.index) ?? 0 : 0
    d.forceKN = fi
    d.rollTorqueKNm = fi * r
    d.motorTorqueNm = (fi * r * 1000) / (ctx.ratio * ctx.eta) + (d.failed ? 0 : 0.6) // + no-load drag torque
    let ripple = 0
    if (has(st, 'cardanWear') && d.index === 9 % st.drives.length) ripple = 0.12 * Math.sin(T * 2 * Math.PI * (rollRpm / 60) * 2)
    d.motorTorqueNm *= 1 + ripple
    d.torqueLimited = fi >= fLimit * 0.999
    d.rollRpm = d.failed ? 0 : rollRpm * (d.inContact || st.speed > 0 ? 1 : 0)
    d.motorRpm = d.failed ? 0 : motorRpm // rigid strand: same surface speed
    d.powerKW = (d.motorTorqueNm * d.motorRpm * 2 * Math.PI) / 60 / 1000
    d.currentPct = d.failed ? 0 : 30 + 70 * (d.motorTorqueNm / ctx.ratedNm)
    d.brake = st.speed <= 1e-6 || d.failed
    // integrate rotation (roll angle from the strand surface speed: no slip)
    if (!d.failed) {
      d.rollAngle += (st.speed / 60 / r) * dt
      d.motorAngle += ((motorRpm * 2 * Math.PI) / 60) * dt
    }
    // gearbox oil temperature: ambient + radiant heat + losses (illustrative)
    const lossKW = d.powerKW * (1 - ctx.eta) + (d.motorRpm > 1 ? 0.12 : 0)
    let target = c.ambientC + 12 + lossKW * 40 + (d.s < c.supportedLengthM ? 8 : 0)
    if (has(st, 'oilOverheat') && d.index === 15 % st.drives.length) target += 55
    if (has(st, 'planetDamage') && d.index === 12 % st.drives.length) target += 8
    d.oilC += (target - d.oilC) * Math.min(1, dt / 120)
    d.health = 1
    if (has(st, 'planetDamage') && d.index === 12 % st.drives.length) d.health = 0.45
    if (has(st, 'oilOverheat') && d.index === 15 % st.drives.length) d.health = 0.55
    if (has(st, 'cardanWear') && d.index === 9 % st.drives.length) d.health = 0.6
    if (d.failed) d.health = 0
  }
}

/** Worn roll: smaller diameter -> under droop control it carries less load. */
function rollWearOffset(st: SimState, d: DriveState): number {
  if (has(st, 'rollGap') && d.index === 3 % st.drives.length) return -0.01
  return 0
}

// ------------------------------------------------------------------ hydraulics
function hydraulicsStep(st: SimState, ctx: SimContext) {
  const c = ctx.cfg
  const L = ctx.layout
  const w = c.widthMm / 1000
  const area4 = 4 * (Math.PI * 0.2 ** 2) / 4
  for (const seg of st.segments) {
    const g = L.segments[seg.index]
    const mid = (g.s0 + g.s1) / 2
    const shell = shellAt(st, ctx, mid)
    const liquid = shell !== null && shell < ctx.half - 0.5
    const depth = depthBelowMeniscus(L.geom, mid)
    const p = c.liquidDensity * G * depth
    const F = liquid ? p * g.pitch * g.rollPairs.length * w : p * g.pitch * g.rollPairs.length * w * 0.15
    seg.requiredBar = F / area4 / 1e5
    seg.liquidCore = liquid
    const fs = shell !== null ? shell / ctx.half : 0
    seg.softReduction = liquid && fs > 0.7
    seg.pressureBar = has(st, 'hydLoss') && seg.index === 8 % st.segments.length ? 60 : st.hydSystemBar
    seg.gapErrorMm = 0
    if (has(st, 'hydLoss') && seg.index === 8 % st.segments.length) seg.gapErrorMm = seg.requiredBar > seg.pressureBar ? 1.2 : 0.2
    if (has(st, 'rollGap') && seg.index === 4 % st.segments.length) seg.gapErrorMm = 1.5
  }
  st.greaseCycles += castingActive(st) ? DT / 600 : 0
}

// ------------------------------------------------------------------ torch cutting (section 19)
export function cutTimeS(st: SimState, ctx: SimContext): number {
  const c = ctx.cfg
  const torches = has(st, 'torchFault') ? 1 : 2
  const cutPerTorch = c.widthMm / torches
  return (cutPerTorch / c.torchSpeedMmMin) * 60
}

function cutterStep(st: SimState, ctx: SimContext, dt: number) {
  const c = ctx.cfg
  const L = ctx.layout
  const cu = st.cutter
  const dtMin = dt / 60
  cu.torches = has(st, 'torchFault') ? 1 : 2
  const strandFree = st.dummy.state !== 'attached'
  switch (cu.state) {
    case 'home': {
      if (!strandFree) break
      const cropDone = st.slabCounter > 0
      const lengthBeyond = st.strandEndS - L.cutterHomeS
      const want = cropDone ? c.slabLengthM : 0.5
      const tailCut = st.op === 'strandWithdrawal' && st.fillTop > L.cutterHomeS - 0.2
      if (lengthBeyond >= want || (tailCut && st.strandEndS > st.fillTop + 0.05)) {
        cu.state = 'clamped'
        cu.progress = 0
        cu.cutS = tailCut ? Math.max(st.fillTop, L.cutterHomeS) : L.cutterHomeS
        cu.travel = 0
        cu.skewMm = 0
      }
      break
    }
    case 'clamped': {
      // the cutting machine moves with the strand: speed = strand speed (or wrong if synchronism is lost)
      const sync = has(st, 'torchFault') ? 1.04 : 1
      const vCut = st.speed * sync
      cu.pos += vCut * dtMin
      cu.travel += vCut * dtMin
      cu.cutS += st.speed * dtMin
      cu.skewMm += (vCut - st.speed) * dtMin * 1000 * (cu.progress < 1 ? 1 : 0)
      cu.progress += dt / cutTimeS(st, ctx)
      if (cu.progress >= 1 || cu.pos > L.cutterHomeS + L.cutterRangeM) {
        // slab separated
        const len = st.strandEndS - cu.cutS
        if (len > 0.01) {
          const crop = st.slabCounter === 0 && len < 1.0
          const mass = len * massPerMeterT(ctx)
          st.slabCounter++
          const sl = sliceAt(st, (cu.cutS + st.strandEndS) / 2)
          st.slabs.push({ id: st.slabCounter, lengthM: len, massT: mass, crop, s: st.strandEndS, skewMm: Math.abs(cu.skewMm), tempC: sl ? (sl.Ts + sl.Tc) / 2 : 900, marked: false, stored: false, stackIndex: -1 })
          if (crop) st.scrapT += mass
          st.cutLengthM = len
          st.strandEndS = cu.cutS
          st.slices = st.slices.filter((x) => x.s <= st.strandEndS + 1e-9)
          if (st.fillTop >= st.strandEndS - 1e-6) st.fillTop = st.strandEndS
        }
        cu.state = 'returning'
      }
      break
    }
    case 'returning':
      cu.pos = Math.max(L.cutterHomeS, cu.pos - 8 * dtMin)
      if (cu.pos <= L.cutterHomeS) cu.state = 'home'
      break
  }
}

function slabsStep(st: SimState, ctx: SimContext, dt: number) {
  const L = ctx.layout
  const dtMin = dt / 60
  let stack = st.slabs.filter((s) => s.stored).length
  for (const s of st.slabs) {
    if (s.stored) continue
    const tableSpeed = 15 // m/min
    s.s = Math.min(L.runoutEndS, s.s + tableSpeed * dtMin)
    s.tempC = Math.max(300, s.tempC - 2 * dtMin)
    if (s.s >= L.runoutEndS - 4) s.marked = true
    if (s.s >= L.runoutEndS) {
      s.stored = true
      s.stackIndex = stack++
    }
  }
  // limit memory: keep 40 slabs in the list but keep their mass in the balance
  if (st.slabs.length > 40) {
    const old = st.slabs.shift()!
    if (!old.crop) st.totalChargedT -= old.massT // shipped out of the system boundary
  }
}

// ------------------------------------------------------------------ alarms and trends
function alarmsStep(st: SimState, ctx: SimContext) {
  const c = ctx.cfg
  const a: AlarmEntry[] = []
  const add = (id: string, level: AlarmEntry['level'], params?: AlarmEntry['params']) => a.push({ id, level, t: st.t, params })
  const casting = castingActive(st)
  if (casting && Math.abs(st.mouldLevelMm) > 5) add('mouldLevel', Math.abs(st.mouldLevelMm) > 8 ? 'alarm' : 'warn')
  if (st.mouldWaterM3h < 0.85 * c.mouldWaterM3h) add('mouldWaterLow', 'alarm')
  if (st.mouldDT > 12) add('mouldDT', 'warn')
  if (st.stopper > 0.85 && casting) add('stopperHigh', 'warn')
  if (st.clog > 0.3) add('clogging', 'warn')
  if (st.sticker.active && !st.sticker.detected) add('stickerPattern', 'warn')
  if (st.sticker.detected) add('stickerDetected', 'alarm')
  if (st.breakout) add('breakout', 'alarm')
  if (casting && !st.oscRunning && st.op !== 'startCasting') add('oscStopped', 'alarm')
  if (has(st, 'blockedSpray')) add('sprayZoneLow', 'warn', { zone: 3 })
  if (st.metLength !== null && st.metLength > c.supportedLengthM) add('metLength', 'alarm', { len: st.metLength.toFixed(1) })
  if (st.liquidAtEnd && st.strandEndS > c.supportedLengthM && casting) add('liquidAtEnd', 'alarm')
  for (const d of st.drives) {
    if (d.failed) add('driveFailed', 'alarm', { n: d.index + 1 })
    if (d.oilC > 80) add('oilTemp', 'alarm', { n: d.index + 1, T: d.oilC.toFixed(0) })
    if (d.torqueLimited) add('torqueLimit', 'warn', { n: d.index + 1 })
    if (d.health < 0.7 && !d.failed) add('driveHealth', 'warn', { n: d.index + 1 })
  }
  const loaded = st.drives.filter((d) => d.inContact)
  if (loaded.length > 2) {
    const avg = loaded.reduce((p, d) => p + d.motorTorqueNm, 0) / loaded.length
    const mx = Math.max(...loaded.map((d) => d.motorTorqueNm))
    if (mx > avg * 1.25) add('loadSharing', 'warn')
  }
  for (const s of st.segments) if (s.pressureBar < s.requiredBar && s.liquidCore) add('segmentPressure', 'alarm', { n: s.index })
  if (has(st, 'hydLoss')) add('hydPressure', 'warn')
  if (st.turretRpm > 0 && has(st, 'turretBearing')) add('turretBearing', 'warn')
  if (st.cutter.skewMm > 3) add('cutSkew', 'warn', { mm: st.cutter.skewMm.toFixed(0) })
  if (st.cutter.torches < 2) add('torchFailed', 'warn')
  if (casting) {
    for (const z of st.zones) {
      if (z.id === 'z5' && z.cornerC > 700 && z.cornerC < 900) add('cornerDuctility', 'warn', { T: z.cornerC.toFixed(0) })
    }
  }
  if (st.op === 'ladleChange' && st.tundishT < ctx.heelT + c.tundishUsableT * 0.3) add('tundishLow', 'warn')
  if (st.protectiveAction) add('protective_' + st.protectiveAction, 'info')
  if (st.op === 'emergencyStop') add('estop', 'alarm')
  if (!allInterlocks(st) && (st.op === 'ready' || st.op === 'maintenance' || st.op === 'tundishFilling')) add('interlock', 'warn')
  // log new alarms
  const prev = new Set(st.alarms.map((x) => x.id + JSON.stringify(x.params ?? {})))
  for (const x of a) if (!prev.has(x.id + JSON.stringify(x.params ?? {}))) st.alarmLog.push(x)
  if (st.alarmLog.length > 200) st.alarmLog.splice(0, st.alarmLog.length - 200)
  st.alarms = a
  // energy balance (section 33)
  const d = design(c, Math.max(0, st.speed))
  st.energy.totalMW = st.speed > 0 ? d.heatFlowMW : 0
  st.energy.mouldMW = st.mouldHeatMW
  st.energy.sprayMW = Math.max(0, st.energy.totalMW - st.energy.mouldMW)
}

function pushTrend(st: SimState, ctx: SimContext) {
  const loaded = st.drives.filter((d) => d.inContact)
  const avg = loaded.length ? loaded.reduce((p, d) => p + d.motorTorqueNm, 0) / loaded.length : 0
  st.trends.push({
    t: st.t,
    speed: st.speed,
    mouldLevel: st.mouldLevelMm,
    tundishT: st.tundishT,
    ladleT: st.ladles[st.ladleOnTundish].steelT,
    metLength: st.metLength ?? 0,
    shellExit: shellAt(st, ctx, ctx.cfg.mouldLengthM) ?? 0,
    torqueAvg: avg,
    torqueMax: loaded.length ? Math.max(...loaded.map((d) => d.motorTorqueNm)) : 0,
    oilMax: Math.max(...st.drives.map((d) => d.oilC)),
    mouldDT: st.mouldDT,
    stopper: st.stopper * 100,
    superheat: st.tundishTempC - ctx.liquidus,
  })
  if (st.trends.length > 300) st.trends.shift()
}

/** Gearbox solution for one drive (for the gearbox view and the FFT). */
export function driveGearbox(st: SimState, ctx: SimContext, i: number) {
  const d = st.drives[i] ?? st.drives[0]
  return solveGearbox(ctx.cfg.gearbox, d ? d.motorRpm : 0, d ? d.motorTorqueNm : 0)
}
