/**
 * Configuration model: caster types A-E, flow control, oscillator and gearbox options,
 * plus compatibility checks (section 5 and 34).
 */
import type { SteelChemistry } from './calc/formulas'

export type CasterTypeId = 'A' | 'B' | 'C' | 'D' | 'E'
export type FlowControl = 'stopper' | 'slidegate'
export type OscillatorType = 'hydraulic' | 'electromechanical'
export type GearboxType = 'bevelPlanetary' | 'helicalBevel'
export type SectionShape = 'rect' | 'round'

export interface CasterTypeSpec {
  id: CasterTypeId
  shape: SectionShape
  defaultWidthMm: number // for round: diameter
  defaultThicknessMm: number
  widthRange: [number, number]
  thicknessRange: [number, number]
  strands: number
  strandRange: [number, number]
  speedRange: [number, number] // m/min, illustrative
  defaultSpeed: number
  K: number // solidification factor mm/min^0.5, illustrative
  verticalM: number // straight part below meniscus
  radiusM: number
  supportedLengthM: number
  mouldLengthM: number // effective mould length
  rollDiameterM: number
  drives: number // per strand
  withdrawalForceKN: number // total per strand at full strand, illustrative
  ladleT: number
  tundishUsableT: number
  slabLengthM: number
  strandPitchM: number // distance between strands
}

/** All numbers are illustrative assumptions for teaching, documented in SIMULATION_ASSUMPTIONS.md. */
export const CASTER_TYPES: Record<CasterTypeId, CasterTypeSpec> = {
  A: {
    id: 'A', shape: 'rect', defaultWidthMm: 1600, defaultThicknessMm: 230, widthRange: [900, 2200], thicknessRange: [180, 300],
    strands: 1, strandRange: [1, 2], speedRange: [0.2, 2.2], defaultSpeed: 1.4, K: 27, verticalM: 2.5, radiusM: 10, supportedLengthM: 32,
    mouldLengthM: 0.8, rollDiameterM: 0.3, drives: 20, withdrawalForceKN: 1200, ladleT: 180, tundishUsableT: 35, slabLengthM: 10, strandPitchM: 0,
  },
  B: {
    id: 'B', shape: 'rect', defaultWidthMm: 150, defaultThicknessMm: 150, widthRange: [100, 200], thicknessRange: [100, 200],
    strands: 6, strandRange: [2, 8], speedRange: [0.5, 4.5], defaultSpeed: 2.8, K: 29, verticalM: 0.9, radiusM: 9, supportedLengthM: 18,
    mouldLengthM: 0.8, rollDiameterM: 0.4, drives: 5, withdrawalForceKN: 150, ladleT: 80, tundishUsableT: 18, slabLengthM: 12, strandPitchM: 1.3,
  },
  C: {
    id: 'C', shape: 'rect', defaultWidthMm: 300, defaultThicknessMm: 250, widthRange: [220, 450], thicknessRange: [200, 380],
    strands: 4, strandRange: [1, 6], speedRange: [0.3, 1.6], defaultSpeed: 0.9, K: 28, verticalM: 1.0, radiusM: 14, supportedLengthM: 33,
    mouldLengthM: 0.8, rollDiameterM: 0.4, drives: 8, withdrawalForceKN: 450, ladleT: 120, tundishUsableT: 25, slabLengthM: 8, strandPitchM: 1.6,
  },
  D: {
    id: 'D', shape: 'round', defaultWidthMm: 200, defaultThicknessMm: 200, widthRange: [150, 500], thicknessRange: [150, 500],
    strands: 4, strandRange: [1, 6], speedRange: [0.3, 2.8], defaultSpeed: 1.5, K: 29, verticalM: 0.9, radiusM: 12, supportedLengthM: 28,
    mouldLengthM: 0.8, rollDiameterM: 0.4, drives: 6, withdrawalForceKN: 250, ladleT: 100, tundishUsableT: 22, slabLengthM: 9, strandPitchM: 1.5,
  },
  E: {
    id: 'E', shape: 'rect', defaultWidthMm: 1500, defaultThicknessMm: 60, widthRange: [900, 1900], thicknessRange: [50, 110],
    strands: 1, strandRange: [1, 2], speedRange: [2.0, 6.5], defaultSpeed: 5.0, K: 25, verticalM: 3.5, radiusM: 5, supportedLengthM: 12,
    mouldLengthM: 1.0, rollDiameterM: 0.2, drives: 14, withdrawalForceKN: 500, ladleT: 150, tundishUsableT: 30, slabLengthM: 40, strandPitchM: 0,
  },
}

export interface GearStage {
  kind: 'bevel' | 'helical' | 'planetary'
  z1: number // bevel/helical: driver teeth; planetary: sun teeth
  z2: number // bevel/helical: driven teeth; planetary: planet teeth
  z3?: number // planetary: ring teeth
  planets?: number
}

export const GEARBOXES: Record<GearboxType, { stages: GearStage[]; efficiency: number }> = {
  bevelPlanetary: {
    stages: [
      { kind: 'bevel', z1: 12, z2: 39 },
      { kind: 'planetary', z1: 18, z2: 36, z3: 90, planets: 3 },
      { kind: 'planetary', z1: 18, z2: 36, z3: 90, planets: 3 },
      { kind: 'planetary', z1: 18, z2: 36, z3: 90, planets: 3 },
    ],
    efficiency: 0.9,
  },
  helicalBevel: {
    // Illustrative tooth numbers (assumption), ratio ~ 647
    stages: [
      { kind: 'bevel', z1: 12, z2: 39 },
      { kind: 'helical', z1: 13, z2: 79 },
      { kind: 'helical', z1: 14, z2: 80 },
      { kind: 'helical', z1: 15, z2: 86 },
    ],
    efficiency: 0.92,
  },
}

export interface SteelGrade {
  id: string
  chem: SteelChemistry
}
export const STEEL_GRADES: SteelGrade[] = [
  { id: 'lowCarbon', chem: { C: 0.04, Si: 0.02, Mn: 0.25, P: 0.012, S: 0.008 } },
  { id: 'peritectic', chem: { C: 0.16, Si: 0.2, Mn: 0.8, P: 0.015, S: 0.008 } },
  { id: 'mediumCarbon', chem: { C: 0.45, Si: 0.25, Mn: 0.75, P: 0.015, S: 0.01 } },
  { id: 'hsla', chem: { C: 0.08, Si: 0.3, Mn: 1.5, P: 0.012, S: 0.004 } },
]

export interface CasterConfig {
  type: CasterTypeId
  widthMm: number
  thicknessMm: number
  strands: number
  castSpeed: number // target m/min
  steelGrade: string
  chem: SteelChemistry
  tundishTempC: number
  ladleT: number
  ladlesInSequence: number
  tundishUsableT: number
  radiusM: number
  verticalM: number
  supportedLengthM: number
  mouldLengthM: number
  rollDiameterM: number
  drives: number
  withdrawalForceKN: number
  gearbox: GearboxType
  motorRatedKW: number
  motorRatedRpm: number
  ambientC: number
  slabLengthM: number
  flowControl: FlowControl
  oscillator: OscillatorType
  oscStrokeMm: number
  oscFreq: number // 1/min at reference speed
  oscFreqAuto: boolean // frequency follows casting speed
  K: number
  density: number
  liquidDensity: number
  heatFluxMWm2: number
  mouldWaterM3h: number
  specificWater: number // L/kg total spray
  airMist: boolean
  torchSpeedMmMin: number
  droopPct: number
  slideGateLadle: boolean
}

export function defaultConfig(type: CasterTypeId = 'A'): CasterConfig {
  const t = CASTER_TYPES[type]
  const grade = STEEL_GRADES[1]
  return {
    type,
    widthMm: t.defaultWidthMm,
    thicknessMm: t.defaultThicknessMm,
    strands: t.strands,
    castSpeed: t.defaultSpeed,
    steelGrade: grade.id,
    chem: { ...grade.chem },
    tundishTempC: 1542,
    ladleT: t.ladleT,
    ladlesInSequence: 3,
    tundishUsableT: t.tundishUsableT,
    radiusM: t.radiusM,
    verticalM: t.verticalM,
    supportedLengthM: t.supportedLengthM,
    mouldLengthM: t.mouldLengthM,
    rollDiameterM: t.rollDiameterM,
    drives: t.drives,
    withdrawalForceKN: t.withdrawalForceKN,
    gearbox: 'bevelPlanetary',
    motorRatedKW: type === 'A' ? 5.5 : type === 'E' ? 15 : type === 'B' ? 7.5 : 11,
    motorRatedRpm: 1485,
    ambientC: 35,
    slabLengthM: t.slabLengthM,
    flowControl: 'stopper',
    oscillator: 'hydraulic',
    oscStrokeMm: type === 'E' ? 5 : type === 'B' ? 8 : 6,
    oscFreq: type === 'E' ? 300 : type === 'B' ? 200 : 160,
    oscFreqAuto: false,
    K: t.K,
    density: 7800,
    liquidDensity: 7000,
    heatFluxMWm2: type === 'E' ? 2.6 : type === 'B' ? 2.0 : 1.5,
    mouldWaterM3h: type === 'A' ? 400 : type === 'E' ? 500 : 140,
    specificWater: type === 'B' || type === 'D' ? 1.2 : 0.9,
    airMist: false,
    torchSpeedMmMin: 400,
    droopPct: 5,
    slideGateLadle: true,
  }
}

export type CompatSeverity = 'block' | 'warn' | 'info'
export interface CompatMessage {
  severity: CompatSeverity
  key: string // i18n key under compat.*
  params?: Record<string, string | number>
}

/** Checks a configuration and returns messages. "block" messages prevent applying it. */
export function checkCompatibility(c: CasterConfig): CompatMessage[] {
  const t = CASTER_TYPES[c.type]
  const m: CompatMessage[] = []
  const nums: [string, number][] = [
    ['widthMm', c.widthMm], ['thicknessMm', c.thicknessMm], ['castSpeed', c.castSpeed], ['radiusM', c.radiusM],
    ['supportedLengthM', c.supportedLengthM], ['rollDiameterM', c.rollDiameterM], ['drives', c.drives],
    ['withdrawalForceKN', c.withdrawalForceKN], ['motorRatedRpm', c.motorRatedRpm], ['ladleT', c.ladleT],
    ['motorRatedKW', c.motorRatedKW], ['slabLengthM', c.slabLengthM], ['oscStrokeMm', c.oscStrokeMm], ['oscFreq', c.oscFreq],
  ]
  for (const [k, v] of nums) {
    if (!Number.isFinite(v) || v <= 0) m.push({ severity: 'block', key: 'invalidNumber', params: { field: k } })
  }
  if (m.length) return m
  if (t.shape === 'round') {
    if (c.widthMm < t.widthRange[0] || c.widthMm > t.widthRange[1]) m.push({ severity: 'block', key: 'diameterRange', params: { min: t.widthRange[0], max: t.widthRange[1] } })
  } else {
    if (c.widthMm < t.widthRange[0] || c.widthMm > t.widthRange[1]) m.push({ severity: 'block', key: 'widthRange', params: { min: t.widthRange[0], max: t.widthRange[1] } })
    if (c.thicknessMm < t.thicknessRange[0] || c.thicknessMm > t.thicknessRange[1]) m.push({ severity: 'block', key: 'thicknessRange', params: { min: t.thicknessRange[0], max: t.thicknessRange[1] } })
    if (c.thicknessMm > c.widthMm) m.push({ severity: 'block', key: 'thicknessGtWidth' })
  }
  if (c.strands < t.strandRange[0] || c.strands > t.strandRange[1] || !Number.isInteger(c.strands)) m.push({ severity: 'block', key: 'strandRange', params: { min: t.strandRange[0], max: t.strandRange[1] } })
  if (c.castSpeed > t.speedRange[1] || c.castSpeed < t.speedRange[0]) m.push({ severity: 'warn', key: 'speedRange', params: { min: t.speedRange[0], max: t.speedRange[1] } })
  if (c.type === 'E' && c.flowControl === 'slidegate') m.push({ severity: 'block', key: 'thinSlabSlideGate' })
  if ((c.type === 'B' || c.type === 'D') && c.gearbox === 'bevelPlanetary' && c.strands > 6) m.push({ severity: 'info', key: 'billetGearbox' })
  if (c.type === 'D' && c.widthMm !== c.thicknessMm) m.push({ severity: 'info', key: 'roundSymmetric' })
  if (c.radiusM < (c.thicknessMm / 1000) * 30) m.push({ severity: 'block', key: 'radiusSmall', params: { min: ((c.thicknessMm / 1000) * 30).toFixed(1) } })
  if (c.supportedLengthM < c.verticalM + (Math.PI / 2) * c.radiusM) m.push({ severity: 'block', key: 'supportedShort', params: { min: (c.verticalM + (Math.PI / 2) * c.radiusM).toFixed(1) } })
  if (c.drives < 2) m.push({ severity: 'block', key: 'drivesFew' })
  if (c.tundishTempC < 1450 || c.tundishTempC > 1650) m.push({ severity: 'block', key: 'tundishTemp' })
  if (c.ladlesInSequence < 1 || c.ladlesInSequence > 12) m.push({ severity: 'block', key: 'ladles' })
  if (c.droopPct < 0.5 || c.droopPct > 20) m.push({ severity: 'block', key: 'droop' })
  if (c.oscillator === 'electromechanical' && c.oscFreq > 400) m.push({ severity: 'warn', key: 'emOscFreq' })
  return m
}

export function isBlocked(c: CasterConfig): boolean {
  return checkCompatibility(c).some((x) => x.severity === 'block')
}

/** Strand cross-section area in m2. */
export function sectionAreaM2(c: CasterConfig): number {
  if (CASTER_TYPES[c.type].shape === 'round') return (Math.PI * (c.widthMm / 1000) ** 2) / 4
  return (c.widthMm / 1000) * (c.thicknessMm / 1000)
}
/** Half thickness used for solidification in mm. */
export function halfThicknessMm(c: CasterConfig): number {
  const t = CASTER_TYPES[c.type]
  return t.shape === 'round' ? c.widthMm / 2 : c.thicknessMm / 2
}
