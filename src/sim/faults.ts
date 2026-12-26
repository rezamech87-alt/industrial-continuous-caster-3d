/** Fault catalogue (section 29). Texts are in the i18n content files. */
export type FaultId =
  | 'sticker'
  | 'clogging'
  | 'levelFluct'
  | 'lowMouldWater'
  | 'oscFault'
  | 'blockedSpray'
  | 'rollGap'
  | 'seizedRoll'
  | 'hydLoss'
  | 'driveFailed'
  | 'unequalLoad'
  | 'planetDamage'
  | 'oilOverheat'
  | 'cardanWear'
  | 'turretBearing'
  | 'torchFault'
  | 'overspeed'

export interface FaultDef {
  id: FaultId
  component: string // component id in the 3D scene
  /** index of the affected drive / segment / zone when relevant */
  target?: number
}

export const FAULTS: FaultDef[] = [
  { id: 'sticker', component: 'mould' },
  { id: 'clogging', component: 'sen' },
  { id: 'levelFluct', component: 'mould' },
  { id: 'lowMouldWater', component: 'mould' },
  { id: 'oscFault', component: 'oscillator' },
  { id: 'blockedSpray', component: 'sprays', target: 3 },
  { id: 'rollGap', component: 'segments', target: 4 },
  { id: 'seizedRoll', component: 'segments', target: 6 },
  { id: 'hydLoss', component: 'segments', target: 8 },
  { id: 'driveFailed', component: 'drives', target: 7 },
  { id: 'unequalLoad', component: 'drives', target: 4 },
  { id: 'planetDamage', component: 'gearbox', target: 12 },
  { id: 'oilOverheat', component: 'gearbox', target: 15 },
  { id: 'cardanWear', component: 'cardan', target: 9 },
  { id: 'turretBearing', component: 'turret' },
  { id: 'torchFault', component: 'cutter' },
  { id: 'overspeed', component: 'strand' },
]

export const FAULT_IDS = FAULTS.map((f) => f.id)

export function faultDef(id: FaultId): FaultDef {
  return FAULTS.find((f) => f.id === id)!
}
