/**
 * Design calculation: all static outputs for a configuration at a casting speed
 * (sections 22-25, 33, 34). Used by the calculator panels, the configurator and as the
 * nominal reference of the dynamic simulation.
 */
import { CASTER_TYPES, GEARBOXES, halfThicknessMm, sectionAreaM2, type CasterConfig } from '../config'
import * as F from './formulas'
import { totalRatio } from './gearbox'
import { pathGeom } from '../geometry'

export interface DesignResult {
  areaM2: number
  throughputTMin: number
  throughputTH: number
  ladleTimeMin: number
  bufferTimeMin: number
  slabMassT: number
  cutIntervalMin: number
  solidTimeMin: number
  metLengthM: number
  maxSpeed: number
  shellAtMouldExitMm: number
  arcLengthM: number
  arcEndS: number
  shellAtStraightenerMm: number
  strainPct: number
  solidEndBeyondArcM: number
  liquidusC: number
  superheatK: number
  mouldAreaM2: number
  mouldHeatMW: number
  mouldWaterRiseK: number
  oscVmaxMMin: number
  nstS: number | null
  oscCycleS: number
  markPitchMm: number
  ferroMouldExitBar: number
  ferroBottomBar: number
  rollPairForceKN: number
  segmentForceKN: number
  cylinderBar: number
  sprayWaterM3h: number
  nozzleFlowLs: number
  nozzleVelocity: number
  nozzleOpeningMm2: number
  nozzleDiameterMm: number
  rollRpm: number
  gearRatio: number
  motorRpm: number
  forcePerRollKN: number
  rollTorqueKNm: number
  motorTorqueNm: number
  motorPowerKW: number
  ratedTorqueNm: number
  reserve: number
  speedAtRatedRpm: number
  cutTimeMin: number
  cutterTravelM: number
  specificHeatKJkg: number
  heatFlowMW: number
  mouldShare: number
  overturningMNm: number
  turretHalfTurnS: number
  ok: boolean
}

export const CP_LIQUID = 0.8
export const LATENT = 270
export const CP_SOLID = 0.68
export const DISCHARGE_C = 900

export function design(c: CasterConfig, speed = c.castSpeed): DesignResult {
  const shape = CASTER_TYPES[c.type].shape
  const area = sectionAreaM2(c)
  const w = c.widthMm / 1000
  const th = c.thicknessMm / 1000
  const tp = shape === 'round' ? F.throughputRoundTPerMin(w, speed, c.density) : F.throughputTPerMin(w, th, speed, c.density)
  const tpSafe = Math.max(tp, 1e-9)
  const half = halfThicknessMm(c)
  const solid = F.solidificationTimeMin(half, c.K)
  const g = pathGeom(c)
  const speedSafe = Math.max(speed, 1e-9)
  const shellArcEnd = Math.min(half, F.shellThicknessMm(c.K, g.arcEndS / speedSafe))
  const liq = F.liquidusC(c.chem)
  const perim = shape === 'round' ? Math.PI * w : 2 * (w + th)
  const mouldArea = perim * c.mouldLengthM
  const heat = F.mouldHeatMW(c.heatFluxMWm2, mouldArea)
  const rise = F.waterTempRiseK(heat * 1000, F.m3hToKgS(c.mouldWaterM3h))
  const nst = speed > 0 ? F.negativeStripTimeS(c.oscStrokeMm, c.oscFreq, speed * 1000) : null
  const pBottom = F.ferrostaticPressurePa(c.liquidDensity, g.meniscusY)
  const pitch = 0.3
  const rollF = F.rollPairForceN(pBottom, pitch, shape === 'round' ? w : w)
  const segF = rollF * 6
  const nozzleQ = (tp * 1000) / 60 / c.liquidDensity
  const opening = F.requiredOpeningM2(nozzleQ, 0.6, 1.0)
  const ratio = totalRatio(c.gearbox)
  const eta = GEARBOXES[c.gearbox].efficiency
  const rollRpm = F.rollSpeedRpm(speed, c.rollDiameterM)
  const motorRpm = F.motorSpeedRpm(rollRpm, ratio)
  const fRoll = F.forcePerRollKN(c.withdrawalForceKN, Math.round(c.drives))
  const rollT = F.rollTorqueKNm(fRoll, c.rollDiameterM)
  const motT = F.motorTorqueNm(rollT, ratio, eta)
  const rated = F.ratedTorqueNm(c.motorRatedKW, c.motorRatedRpm)
  const cutPerTorch = shape === 'round' ? c.widthMm / 2 : c.widthMm / 2
  const cutT = F.cuttingTimeMin(cutPerTorch, c.torchSpeedMmMin)
  const sh = F.specificHeatToRemove({ superheatK: Math.max(0, c.tundishTempC - liq), cpLiquid: CP_LIQUID, latentHeat: LATENT, cpSolid: CP_SOLID, solidusOrLiquidusC: liq, dischargeC: DISCHARGE_C })
  const hf = F.heatFlowMW(sh, tp)
  return {
    areaM2: area,
    throughputTMin: tp,
    throughputTH: tp * 60,
    ladleTimeMin: c.ladleT / tpSafe,
    bufferTimeMin: c.tundishUsableT / tpSafe,
    slabMassT: shape === 'round' ? area * c.slabLengthM * c.density / 1000 : F.slabMassT(c.slabLengthM, w, th, c.density),
    cutIntervalMin: speed > 0 ? F.cuttingIntervalMin(c.slabLengthM, speed) : Infinity,
    solidTimeMin: solid,
    metLengthM: F.metallurgicalLengthM(solid, speed),
    maxSpeed: F.maxCastingSpeedMPerMin(c.supportedLengthM, solid),
    shellAtMouldExitMm: Math.min(half, F.shellThicknessMm(c.K, c.mouldLengthM / speedSafe)),
    arcLengthM: g.arcM,
    arcEndS: g.arcEndS,
    shellAtStraightenerMm: shellArcEnd,
    strainPct: F.straighteningStrain(half, shellArcEnd, c.radiusM) * 100,
    solidEndBeyondArcM: F.metallurgicalLengthM(solid, speed) - g.arcEndS,
    liquidusC: liq,
    superheatK: F.superheatK(c.tundishTempC, liq),
    mouldAreaM2: mouldArea,
    mouldHeatMW: heat,
    mouldWaterRiseK: rise,
    oscVmaxMMin: F.oscMaxSpeedMmPerMin(c.oscStrokeMm, c.oscFreq) / 1000,
    nstS: nst,
    oscCycleS: F.oscCycleTimeS(c.oscFreq),
    markPitchMm: F.oscMarkPitchMm(speed * 1000, c.oscFreq),
    ferroMouldExitBar: F.ferrostaticPressurePa(c.liquidDensity, c.mouldLengthM) / 1e5,
    ferroBottomBar: pBottom / 1e5,
    rollPairForceKN: rollF / 1000,
    segmentForceKN: segF / 1000,
    cylinderBar: F.cylinderPressureBar(segF, 4, 200),
    sprayWaterM3h: F.sprayWaterM3h(c.specificWater, tp),
    nozzleFlowLs: nozzleQ * 1000,
    nozzleVelocity: F.torricelliVelocity(1.0),
    nozzleOpeningMm2: opening * 1e6,
    nozzleDiameterMm: F.circleDiameterFromAreaMm(opening * 1e6),
    rollRpm,
    gearRatio: ratio,
    motorRpm,
    forcePerRollKN: fRoll,
    rollTorqueKNm: rollT,
    motorTorqueNm: motT,
    motorPowerKW: F.powerKW(motT, motorRpm),
    ratedTorqueNm: rated,
    reserve: F.torqueReserve(rated, motT),
    speedAtRatedRpm: F.castingSpeedAtMotorRpm(c.motorRatedRpm, ratio, c.rollDiameterM),
    cutTimeMin: cutT,
    cutterTravelM: F.cutterTravelM(cutT, speed),
    specificHeatKJkg: sh,
    heatFlowMW: hf,
    mouldShare: hf > 0 ? heat / hf : 0,
    overturningMNm: F.overturningMomentMNm(c.ladleT + 80, 5),
    turretHalfTurnS: F.rotationTimeS(180, 1),
    ok: true,
  }
}
