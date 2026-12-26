/**
 * Pure engineering formulas used by the whole simulator (sections 22-25 and 33 of the brief).
 * Units are written in every function name or comment. All functions reject NaN,
 * negative dimensions and divisions by zero by throwing an InputError, so that the UI can
 * show a clear message instead of a wrong number.
 */

export const G = 9.81 // m/s2

export class InputError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'InputError'
  }
}

/** Throws if a value is not a finite number. */
export function finite(name: string, v: number): number {
  if (typeof v !== 'number' || !Number.isFinite(v)) throw new InputError(`${name} must be a finite number`)
  return v
}
/** Throws if a value is not finite and > 0. */
export function positive(name: string, v: number): number {
  finite(name, v)
  if (v <= 0) throw new InputError(`${name} must be greater than zero`)
  return v
}
/** Throws if a value is not finite and >= 0. */
export function nonNegative(name: string, v: number): number {
  finite(name, v)
  if (v < 0) throw new InputError(`${name} must not be negative`)
  return v
}

// ---------------------------------------------------------------- 22 PRODUCTION
/** Throughput in t/min. width, thickness in m, speed in m/min, density in kg/m3. */
export function throughputTPerMin(widthM: number, thicknessM: number, speedMPerMin: number, densityKgM3: number): number {
  positive('width', widthM)
  positive('thickness', thicknessM)
  nonNegative('casting speed', speedMPerMin)
  positive('density', densityKgM3)
  return (widthM * thicknessM * speedMPerMin * densityKgM3) / 1000
}
/** Throughput of a round section in t/min. */
export function throughputRoundTPerMin(diameterM: number, speedMPerMin: number, densityKgM3: number): number {
  positive('diameter', diameterM)
  nonNegative('casting speed', speedMPerMin)
  positive('density', densityKgM3)
  return ((Math.PI * diameterM * diameterM) / 4) * speedMPerMin * densityKgM3 / 1000
}
/** Time in min to empty a mass (t) at a throughput (t/min). */
export function timeForMassMin(massT: number, throughputTMin: number): number {
  nonNegative('mass', massT)
  positive('throughput', throughputTMin)
  return massT / throughputTMin
}
export const ladleCastingTimeMin = timeForMassMin
export const tundishBufferTimeMin = timeForMassMin
/** Slab mass in t. */
export function slabMassT(lengthM: number, widthM: number, thicknessM: number, densityKgM3: number): number {
  positive('slab length', lengthM)
  positive('width', widthM)
  positive('thickness', thicknessM)
  positive('density', densityKgM3)
  return (lengthM * widthM * thicknessM * densityKgM3) / 1000
}
/** Cutting interval in min. */
export function cuttingIntervalMin(slabLengthM: number, speedMPerMin: number): number {
  positive('slab length', slabLengthM)
  positive('casting speed', speedMPerMin)
  return slabLengthM / speedMPerMin
}

// ---------------------------------------------------------------- 23 SOLIDIFICATION
/** Shell thickness in mm: e = K * sqrt(t). K in mm/min^0.5, t in min. */
export function shellThicknessMm(K: number, timeMin: number): number {
  positive('K', K)
  nonNegative('time', timeMin)
  return K * Math.sqrt(timeMin)
}
/** Complete solidification time in min. */
export function solidificationTimeMin(halfThicknessMm: number, K: number): number {
  positive('half thickness', halfThicknessMm)
  positive('K', K)
  return (halfThicknessMm / K) ** 2
}
/** Metallurgical length in m. */
export function metallurgicalLengthM(solidTimeMin: number, speedMPerMin: number): number {
  nonNegative('solidification time', solidTimeMin)
  nonNegative('casting speed', speedMPerMin)
  return solidTimeMin * speedMPerMin
}
/** Maximum casting speed so that the strand is solid at the end of the supported length, m/min. */
export function maxCastingSpeedMPerMin(supportedLengthM: number, solidTimeMin: number): number {
  positive('supported length', supportedLengthM)
  positive('solidification time', solidTimeMin)
  return supportedLengthM / solidTimeMin
}
export interface SteelChemistry {
  C: number
  Si: number
  Mn: number
  P: number
  S: number
}
/** Simplified empirical liquidus temperature in degrees C, contents in mass-%. */
export function liquidusC(c: SteelChemistry): number {
  for (const [k, v] of Object.entries(c)) nonNegative(k, v)
  return 1536 - 78 * c.C - 7.6 * c.Si - 4.9 * c.Mn - 34 * c.P - 30 * c.S
}
export function superheatK(tundishC: number, liquidus: number): number {
  finite('tundish temperature', tundishC)
  finite('liquidus', liquidus)
  return tundishC - liquidus
}
/** One-point straightening strain at the solidification front, as a fraction (not %). */
export function straighteningStrain(halfThicknessMm: number, shellMm: number, radiusM: number): number {
  positive('half thickness', halfThicknessMm)
  nonNegative('shell', shellMm)
  positive('radius', radiusM)
  return Math.max(0, halfThicknessMm - shellMm) / (radiusM * 1000)
}

// ---------------------------------------------------------------- 24 MOULD, COOLING, PRESSURE
export function mouldContactAreaM2(widthM: number, thicknessM: number, effectiveLengthM: number): number {
  positive('width', widthM)
  positive('thickness', thicknessM)
  positive('mould length', effectiveLengthM)
  return 2 * (widthM + thicknessM) * effectiveLengthM
}
/** Heat in MW = heat flux (MW/m2) x area (m2). */
export function mouldHeatMW(heatFluxMWm2: number, areaM2: number): number {
  nonNegative('heat flux', heatFluxMWm2)
  positive('area', areaM2)
  return heatFluxMWm2 * areaM2
}
/** Water temperature rise in K. heat in kW, mass flow in kg/s, cp 4.18 kJ/kgK. */
export function waterTempRiseK(heatKW: number, massFlowKgS: number): number {
  nonNegative('heat', heatKW)
  positive('water mass flow', massFlowKgS)
  return heatKW / (4.18 * massFlowKgS)
}
/** m3/h -> kg/s */
export function m3hToKgS(m3h: number, densityKgM3 = 1000): number {
  nonNegative('flow', m3h)
  return (m3h * densityKgM3) / 3600
}
/** Maximum mould speed in mm/min. stroke in mm (total), frequency in 1/min. */
export function oscMaxSpeedMmPerMin(strokeMm: number, freqPerMin: number): number {
  nonNegative('stroke', strokeMm)
  nonNegative('frequency', freqPerMin)
  return Math.PI * strokeMm * freqPerMin
}
/**
 * Negative strip time in s. Returns null when the casting speed is higher than the maximum
 * mould speed: then there is "no negative strip" (not an error).
 */
export function negativeStripTimeS(strokeMm: number, freqPerMin: number, castingSpeedMmPerMin: number): number | null {
  positive('stroke', strokeMm)
  positive('frequency', freqPerMin)
  nonNegative('casting speed', castingSpeedMmPerMin)
  const vmax = oscMaxSpeedMmPerMin(strokeMm, freqPerMin)
  const ratio = castingSpeedMmPerMin / vmax
  if (ratio >= 1) return null
  return (60 / (Math.PI * freqPerMin)) * Math.acos(ratio)
}
export function oscCycleTimeS(freqPerMin: number): number {
  positive('frequency', freqPerMin)
  return 60 / freqPerMin
}
/** Oscillation mark distance in mm (casting speed in mm/min). */
export function oscMarkPitchMm(castingSpeedMmPerMin: number, freqPerMin: number): number {
  nonNegative('casting speed', castingSpeedMmPerMin)
  positive('frequency', freqPerMin)
  return castingSpeedMmPerMin / freqPerMin
}
/** Negative strip ratio (vmax - vc)/vc, informative. */
export function negativeStripRatio(strokeMm: number, freqPerMin: number, castingSpeedMmPerMin: number): number | null {
  if (castingSpeedMmPerMin <= 0) return null
  return (oscMaxSpeedMmPerMin(strokeMm, freqPerMin) - castingSpeedMmPerMin) / castingSpeedMmPerMin
}
/** Ferrostatic pressure in Pa. */
export function ferrostaticPressurePa(liquidDensity: number, heightBelowMeniscusM: number): number {
  positive('liquid density', liquidDensity)
  nonNegative('height', heightBelowMeniscusM)
  return liquidDensity * G * heightBelowMeniscusM
}
/** Conservative force on one roll pair in N (shell ignored). */
export function rollPairForceN(pressurePa: number, rollPitchM: number, strandWidthM: number): number {
  nonNegative('pressure', pressurePa)
  positive('roll pitch', rollPitchM)
  positive('width', strandWidthM)
  return pressurePa * rollPitchM * strandWidthM
}
/** Hydraulic cylinder pressure in bar to hold a force with n cylinders of given bore (mm). */
export function cylinderPressureBar(forceN: number, nCylinders: number, boreMm: number): number {
  nonNegative('force', forceN)
  positive('number of cylinders', nCylinders)
  positive('bore', boreMm)
  const area = nCylinders * Math.PI * (boreMm / 1000) ** 2 / 4
  return forceN / area / 1e5
}
/** Spray water in m3/h = specific water (L/kg) x throughput (t/min). */
export function sprayWaterM3h(specificLPerKg: number, throughputTMin: number): number {
  nonNegative('specific water', specificLPerKg)
  nonNegative('throughput', throughputTMin)
  return (specificLPerKg * throughputTMin * 1000 * 60) / 1000
}
/** Theoretical outflow velocity from a level in m/s. */
export function torricelliVelocity(levelM: number): number {
  nonNegative('level', levelM)
  return Math.sqrt(2 * G * levelM)
}
/** Nozzle flow in m3/s. area m2. */
export function nozzleFlowM3s(cd: number, areaM2: number, levelM: number): number {
  positive('discharge coefficient', cd)
  nonNegative('area', areaM2)
  return cd * areaM2 * torricelliVelocity(levelM)
}
/** Required nozzle opening (m2) to pass a volume flow (m3/s). */
export function requiredOpeningM2(flowM3s: number, cd: number, levelM: number): number {
  nonNegative('flow', flowM3s)
  positive('discharge coefficient', cd)
  positive('level', levelM)
  return flowM3s / (cd * torricelliVelocity(levelM))
}
export function circleDiameterFromAreaMm(areaMm2: number): number {
  nonNegative('area', areaMm2)
  return Math.sqrt((4 * areaMm2) / Math.PI)
}

// ---------------------------------------------------------------- 25 DRIVES
/** Roll speed in rpm. */
export function rollSpeedRpm(castingSpeedMPerMin: number, rollDiameterM: number): number {
  nonNegative('casting speed', castingSpeedMPerMin)
  positive('roll diameter', rollDiameterM)
  return castingSpeedMPerMin / (Math.PI * rollDiameterM)
}
/** Planetary stage ratio with fixed ring: 1 + Zring/Zsun. */
export function planetaryRatio(zSun: number, zRing: number): number {
  positive('sun teeth', zSun)
  positive('ring teeth', zRing)
  return 1 + zRing / zSun
}
export function gearPairRatio(zDriver: number, zDriven: number): number {
  positive('driver teeth', zDriver)
  positive('driven teeth', zDriven)
  return zDriven / zDriver
}
export function motorSpeedRpm(rollRpm: number, totalRatio: number): number {
  nonNegative('roll speed', rollRpm)
  positive('ratio', totalRatio)
  return rollRpm * totalRatio
}
export function forcePerRollKN(totalForceKN: number, nDrives: number): number {
  nonNegative('withdrawal force', totalForceKN)
  if (!Number.isInteger(nDrives) || nDrives <= 0) throw new InputError('number of active drives must be a positive integer')
  return totalForceKN / nDrives
}
/** Roll torque in kNm (force kN, diameter m). */
export function rollTorqueKNm(forceKN: number, rollDiameterM: number): number {
  nonNegative('force', forceKN)
  positive('roll diameter', rollDiameterM)
  return forceKN * (rollDiameterM / 2)
}
/** Motor torque in Nm from roll torque in kNm. */
export function motorTorqueNm(rollTorqueKNmValue: number, ratio: number, efficiency: number): number {
  nonNegative('roll torque', rollTorqueKNmValue)
  positive('ratio', ratio)
  positive('efficiency', efficiency)
  if (efficiency > 1) throw new InputError('efficiency must not exceed 1')
  return (rollTorqueKNmValue * 1000) / (ratio * efficiency)
}
/** Power in kW from torque Nm and speed rpm. */
export function powerKW(torqueNm: number, rpm: number): number {
  finite('torque', torqueNm)
  finite('speed', rpm)
  return (torqueNm * rpm * 2 * Math.PI) / 60 / 1000
}
/** Rated torque in Nm from rated power kW and rated speed rpm. */
export function ratedTorqueNm(powerKWValue: number, rpm: number): number {
  positive('rated power', powerKWValue)
  positive('rated speed', rpm)
  return (powerKWValue * 1000) / ((rpm * 2 * Math.PI) / 60)
}
export function torqueReserve(ratedNm: number, requiredNm: number): number {
  positive('rated torque', ratedNm)
  if (requiredNm <= 0) return Infinity
  return ratedNm / requiredNm
}
/** Casting speed (m/min) reached at a given motor speed. */
export function castingSpeedAtMotorRpm(motorRpm: number, ratio: number, rollDiameterM: number): number {
  nonNegative('motor speed', motorRpm)
  positive('ratio', ratio)
  positive('roll diameter', rollDiameterM)
  return (motorRpm / ratio) * Math.PI * rollDiameterM
}

// ---------------------------------------------------------------- CUTTING, TURRET
/** Torch cutting time in min: each torch cuts its own share of the width. */
export function cuttingTimeMin(cutLengthPerTorchMm: number, torchSpeedMmPerMin: number): number {
  positive('cut length per torch', cutLengthPerTorchMm)
  positive('torch speed', torchSpeedMmPerMin)
  return cutLengthPerTorchMm / torchSpeedMmPerMin
}
export function cutterTravelM(cutTimeMin: number, castingSpeedMPerMin: number): number {
  nonNegative('cutting time', cutTimeMin)
  nonNegative('casting speed', castingSpeedMPerMin)
  return cutTimeMin * castingSpeedMPerMin
}
/** Overturning moment in MNm for a one-sided load (t) at a radius (m). */
export function overturningMomentMNm(massT: number, radiusM: number): number {
  nonNegative('mass', massT)
  nonNegative('radius', radiusM)
  return (massT * 1000 * G * radiusM) / 1e6
}
/** Time in s for a rotation (deg) at a constant speed (rpm), without acceleration. */
export function rotationTimeS(angleDeg: number, rpm: number): number {
  nonNegative('angle', angleDeg)
  positive('speed', rpm)
  return (angleDeg / 360) * (60 / rpm)
}

// ---------------------------------------------------------------- 33 HEAT BALANCE
export interface HeatInput {
  superheatK: number
  cpLiquid: number // kJ/kgK
  latentHeat: number // kJ/kg
  cpSolid: number // kJ/kgK
  solidusOrLiquidusC: number
  dischargeC: number
}
/** Specific heat to remove in kJ/kg. */
export function specificHeatToRemove(h: HeatInput): number {
  nonNegative('superheat', h.superheatK)
  return h.superheatK * h.cpLiquid + h.latentHeat + h.cpSolid * (h.solidusOrLiquidusC - h.dischargeC)
}
/** Heat flow in MW from specific heat (kJ/kg) and throughput (t/min). */
export function heatFlowMW(specificKJkg: number, throughputTMin: number): number {
  nonNegative('specific heat', specificKJkg)
  nonNegative('throughput', throughputTMin)
  return (specificKJkg * throughputTMin * 1000) / 60 / 1000
}

// ---------------------------------------------------------------- GEOMETRY OF THE CURVED STRAND
export function quarterArcLengthM(radiusM: number): number {
  positive('radius', radiusM)
  return (Math.PI / 2) * radiusM
}
