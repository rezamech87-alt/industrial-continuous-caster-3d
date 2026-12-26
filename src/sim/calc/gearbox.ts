/**
 * Gearbox kinematics: speed, direction and torque of every stage (section 17).
 * Sign convention: positive = counter-clockwise when looking at the shaft from the
 * motor side (input) or from the output flange side (after the bevel stage).
 */
import { GEARBOXES, type GearboxType, type GearStage } from '../config'
import { gearPairRatio, planetaryRatio } from './formulas'

export interface StageResult {
  index: number
  kind: GearStage['kind']
  ratio: number
  inRpm: number // signed
  outRpm: number // signed
  inTorqueNm: number
  outTorqueNm: number
  /** planetary only */
  planetAbsRpm?: number
  planetRelRpm?: number
  carrierRpm?: number
  torquePerPlanetNm?: number
  /** tooth mesh frequency in Hz */
  meshHz: number
}

export interface GearboxResult {
  type: GearboxType
  totalRatio: number
  efficiency: number
  stages: StageResult[]
  outRpm: number
  outTorqueNm: number
}

export function stageRatio(st: GearStage): number {
  if (st.kind === 'planetary') return planetaryRatio(st.z1, st.z3 ?? 0)
  return gearPairRatio(st.z1, st.z2)
}

export function totalRatio(type: GearboxType): number {
  return GEARBOXES[type].stages.reduce((p, s) => p * stageRatio(s), 1)
}

/**
 * Solve the gearbox for a given signed motor speed and motor torque.
 * - Bevel stage: the axis turns 90 degrees; we keep the sign (viewed from the output side the
 *   wheel turns in the direction defined by the geometry, here taken as positive).
 * - Helical external pair: the direction reverses.
 * - Planetary with fixed ring: carrier turns in the same direction as the sun,
 *   planets spin in the opposite direction (Willis equation).
 */
export function solveGearbox(type: GearboxType, motorRpm: number, motorTorqueNm: number): GearboxResult {
  const gb = GEARBOXES[type]
  const n = gb.stages.length
  const etaStage = Math.pow(gb.efficiency, 1 / n)
  let rpm = motorRpm
  let torque = motorTorqueNm
  const stages: StageResult[] = []
  gb.stages.forEach((st, i) => {
    const ratio = stageRatio(st)
    let out: number
    let meshHz: number
    const r: Partial<StageResult> = {}
    if (st.kind === 'planetary') {
      const zs = st.z1
      const zp = st.z2
      const zr = st.z3 ?? 0
      const ws = rpm
      const wc = ws / ratio
      const wp = wc - ((ws - wc) * zs) / zp
      out = wc
      r.planetAbsRpm = wp
      r.planetRelRpm = wp - wc
      r.carrierRpm = wc
      r.torquePerPlanetNm = (torque * etaStage * ratio) / (st.planets ?? 3)
      meshHz = (Math.abs(ws - wc) * zs) / 60 // = zr * |wc| / 60
      void zr
    } else if (st.kind === 'bevel') {
      out = rpm / ratio
      meshHz = (Math.abs(rpm) * st.z1) / 60
    } else {
      out = -rpm / ratio
      meshHz = (Math.abs(rpm) * st.z1) / 60
    }
    const outT = torque * ratio * etaStage
    stages.push({ index: i, kind: st.kind, ratio, inRpm: rpm, outRpm: out, inTorqueNm: torque, outTorqueNm: outT, meshHz, ...r })
    rpm = out
    torque = outT
  })
  return { type, totalRatio: totalRatio(type), efficiency: gb.efficiency, stages, outRpm: rpm, outTorqueNm: torque }
}
