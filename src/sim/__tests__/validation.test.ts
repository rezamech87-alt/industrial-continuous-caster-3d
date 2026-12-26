/**
 * Mandatory numerical validation tests (sections 32, 33 and 40).
 * Every single formula and expected value from the brief is verified here.
 */
import { describe, expect, it } from 'vitest'
import * as F from '../calc/formulas'
import { design } from '../calc/design'
import { solveGearbox, totalRatio } from '../calc/gearbox'
import { checkCompatibility, defaultConfig, isBlocked } from '../config'

describe('Section 32 — Mandatory Numerical Validation', () => {
  it('PRODUCTION TEST', () => {
    const cfg = defaultConfig('A')
    const d = design(cfg, 1.4)
    expect(d.throughputTMin).toBeCloseTo(4.019, 3)
    expect(d.throughputTH).toBeCloseTo(241.1, 1)
    expect(d.ladleTimeMin).toBeCloseTo(44.8, 1)
    expect(d.bufferTimeMin).toBeCloseTo(8.71, 2)
    expect(d.slabMassT).toBeCloseTo(28.70, 2)
    expect(d.cutIntervalMin).toBeCloseTo(7.14, 2)
  })

  it('SOLIDIFICATION TEST (1.4 m/min and 1.8 m/min overspeed)', () => {
    const cfg = defaultConfig('A')
    const d = design(cfg, 1.4)
    expect(d.solidTimeMin).toBeCloseTo(18.14, 2)
    expect(d.metLengthM).toBeCloseTo(25.40, 2)
    expect(d.shellAtMouldExitMm).toBeCloseTo(20.4, 1)
    expect(d.maxSpeed).toBeCloseTo(1.764, 3)

    const dFast = design(cfg, 1.8)
    expect(dFast.metLengthM).toBeCloseTo(32.65, 2)
    expect(dFast.metLengthM).toBeGreaterThan(cfg.supportedLengthM)
  })

  it('STRAIGHTENING TEST', () => {
    const cfg = defaultConfig('A')
    const d = design(cfg, 1.4)
    expect(d.arcLengthM).toBeCloseTo(15.71, 2)
    expect(d.arcEndS).toBeCloseTo(18.21, 2)
    expect(d.shellAtStraightenerMm).toBeCloseTo(97.4, 1)
    expect(d.strainPct).toBeCloseTo(0.176, 3)
    expect(d.solidEndBeyondArcM).toBeCloseTo(7.19, 2)
  })

  it('STEEL TEST', () => {
    const liq = F.liquidusC({ C: 0.16, Si: 0.20, Mn: 0.80, P: 0.015, S: 0.008 })
    expect(liq).toBeCloseTo(1517.3, 1)
    expect(F.superheatK(1542, liq)).toBeCloseTo(24.7, 1)
  })

  it('MOULD TEST', () => {
    const cfg = defaultConfig('A')
    const d = design(cfg, 1.4)
    expect(d.mouldAreaM2).toBeCloseTo(2.928, 3)
    expect(d.mouldHeatMW).toBeCloseTo(4.392, 3)
    expect(d.mouldWaterRiseK).toBeCloseTo(9.46, 2)
  })

  it('OSCILLATION TEST (and no-negative-strip handling)', () => {
    const cfg = defaultConfig('A')
    const d = design(cfg, 1.4)
    expect(d.oscVmaxMMin).toBeCloseTo(3.016, 3)
    expect(d.nstS).not.toBeNull()
    expect(d.nstS!).toBeCloseTo(0.130, 3)
    expect(d.oscCycleS).toBeCloseTo(0.375, 3)
    expect(d.markPitchMm).toBeCloseTo(8.75, 2)

    // Section 40: casting speed > max oscillation speed returns null ("no negative strip"), not NaN/throw
    expect(F.negativeStripTimeS(6, 160, 3500)).toBeNull()
  })

  it('PRESSURE AND CLAMPING TEST', () => {
    const p1 = F.ferrostaticPressurePa(7000, 0.8) / 1e5
    const p2 = F.ferrostaticPressurePa(7000, 12.5) / 1e5
    expect(p1).toBeCloseTo(0.549, 3)
    expect(p2).toBeCloseTo(8.584, 3)
    const fPair = F.rollPairForceN(p2 * 1e5, 0.3, 1.6) / 1000
    expect(fPair).toBeCloseTo(412, 0)
    const fSeg = fPair * 6
    expect(fSeg).toBeCloseTo(2472, 0)
    const cylBar = F.cylinderPressureBar(fSeg * 1000, 4, 200)
    expect(cylBar).toBeCloseTo(196.7, 1)
  })

  it('NOZZLE TEST', () => {
    const qM3s = (4.019 * 1000) / 60 / 7000
    expect(qM3s * 1000).toBeCloseTo(9.57, 2)
    expect(F.torricelliVelocity(1.0)).toBeCloseTo(4.43, 2)
    const openMm2 = F.requiredOpeningM2(qM3s, 0.6, 1.0) * 1e6
    expect(openMm2).toBeCloseTo(3600, -1)
    expect(F.circleDiameterFromAreaMm(openMm2)).toBeCloseTo(67.7, 1)
  })

  it('DRIVE TEST & GEARBOX KINEMATICS', () => {
    const cfg = defaultConfig('A')
    const d = design(cfg, 1.4)
    expect(d.rollRpm).toBeCloseTo(1.485, 3)
    expect(F.planetaryRatio(18, 90)).toBe(6)
    expect(totalRatio('bevelPlanetary')).toBe(702)
    expect(d.gearRatio).toBe(702)
    expect(d.motorRpm).toBeCloseTo(1042.8, 1)
    expect(d.forcePerRollKN).toBeCloseTo(60, 2)
    expect(d.rollTorqueKNm).toBeCloseTo(9.0, 2)
    expect(d.motorTorqueNm).toBeCloseTo(14.25, 2)
    expect(d.motorPowerKW).toBeCloseTo(1.556, 3)
    expect(d.ratedTorqueNm).toBeCloseTo(35.4, 1)
    expect(d.reserve).toBeCloseTo(2.48, 2)
    expect(d.speedAtRatedRpm).toBeCloseTo(1.99, 2)

    // Verify rotation directions & Willis equation across all 4 stages
    const gb = solveGearbox('bevelPlanetary', 1042.8, 14.25)
    expect(gb.stages).toHaveLength(4)
    expect(gb.stages[0].ratio).toBe(3.25)
    expect(gb.stages[1].ratio).toBe(6)
    // Planetary carrier turns same sign as sun; planets spin opposite to sun relative to carrier
    expect(gb.stages[1].outRpm).toBeGreaterThan(0)
    expect(gb.stages[1].planetRelRpm!).toBeLessThan(0)
    expect(gb.outRpm).toBeCloseTo(1.485, 3)
    expect(gb.outTorqueNm).toBeCloseTo(9000, -1)
  })

  it('CUTTING TEST', () => {
    const cfg = defaultConfig('A')
    const d = design(cfg, 1.4)
    expect(d.cutTimeMin).toBeCloseTo(2.0, 2)
    expect(d.cutterTravelM).toBeCloseTo(2.8, 2)
  })

  it('OTHER TESTS (Spray water, turret overturning moment, half turn)', () => {
    expect(F.sprayWaterM3h(0.9, 4.019)).toBeCloseTo(217, 0)
    expect(F.overturningMomentMNm(260, 5)).toBeCloseTo(12.75, 2)
    expect(F.rotationTimeS(180, 1)).toBeCloseTo(30, 2)
  })

  it('SECTION 33 HEAT BALANCE REFERENCE', () => {
    const q = F.specificHeatToRemove({
      superheatK: 25,
      cpLiquid: 0.8,
      latentHeat: 270,
      cpSolid: 0.68,
      solidusOrLiquidusC: 1517,
      dischargeC: 900,
    })
    expect(q).toBeCloseTo(709.6, 1)
    const mw = F.heatFlowMW(q, 4.019)
    expect(mw).toBeCloseTo(47.5, 1)
    expect((4.392 / mw) * 100).toBeCloseTo(9.2, 1)
  })
})

describe('Section 40 — Input Guards & Compatibility Checks', () => {
  it('rejects NaN, zero divisions and negative dimensions', () => {
    expect(() => F.throughputTPerMin(NaN, 0.23, 1.4, 7800)).toThrow(F.InputError)
    expect(() => F.throughputTPerMin(-1.6, 0.23, 1.4, 7800)).toThrow(F.InputError)
    expect(() => F.rollSpeedRpm(1.4, 0)).toThrow(F.InputError)
    expect(() => F.cuttingIntervalMin(10, 0)).toThrow(F.InputError)
    expect(() => F.motorTorqueNm(9, 702, 1.2)).toThrow(F.InputError)
    expect(() => F.forcePerRollKN(1200, 0)).toThrow(F.InputError)
  })

  it('blocks incompatible caster configurations', () => {
    const thin = defaultConfig('E')
    expect(isBlocked(thin)).toBe(false)
    thin.flowControl = 'slidegate'
    expect(isBlocked(thin)).toBe(true)
    expect(checkCompatibility(thin).some((m) => m.key === 'thinSlabSlideGate')).toBe(true)

    const smallR = defaultConfig('A')
    smallR.radiusM = 2
    expect(isBlocked(smallR)).toBe(true)
  })
})
