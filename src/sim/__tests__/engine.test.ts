/**
 * Integration tests for the dynamic simulation engine, mass balance, torch synchronism,
 * roll-strand speed equality, faults, interlocks, JSON import/export, and EN/DE completeness.
 */
import { describe, expect, it } from 'vitest'
import { defaultConfig, type CasterTypeId } from '../config'
import { command, createState, DT, makeContext, massBalanceErrorT, shellAt, step } from '../engine'
import { FAULT_IDS } from '../faults'
import { computeMonitoring } from '../monitoring'
import { exportSimulationJson, importSimulationJson } from '../io'
import { ALARM_LABELS, CASTER_TYPE_INFO, COMPONENT_INFO, DEFECT_INFO, FAULT_INFO, INTERLOCK_LABELS, OP_STATE_LABELS, UI } from '../../i18n/translations'
import { LESSONS } from '../../i18n/lessons'
import { GLOSSARY } from '../../i18n/glossary'

describe('Simulation Engine Integrity', () => {
  it('conserves steel mass across steady casting, cutting, and ladle change', () => {
    const ctx = makeContext(defaultConfig('A'))
    const st = createState(ctx, 'steady')
    expect(Math.abs(massBalanceErrorT(st, ctx))).toBeLessThan(1e-6)
    // Run 600 s (10 minutes) of steady casting — cuts at least one slab
    for (let i = 0; i < 6000; i++) step(st, ctx, DT)
    expect(st.slabs.length).toBeGreaterThanOrEqual(1)
    expect(Math.abs(massBalanceErrorT(st, ctx))).toBeLessThan(1e-3)
  })

  it('maintains equal surface speed of driven rolls and strand', () => {
    const cfg = defaultConfig('A')
    const ctx = makeContext(cfg)
    const st = createState(ctx, 'steady')
    for (let i = 0; i < 100; i++) step(st, ctx, DT)
    for (const d of st.drives) {
      const rollSurfaceMMin = d.rollRpm * Math.PI * cfg.rollDiameterM
      expect(rollSurfaceMMin).toBeCloseTo(st.speed, 4)
    }
  })

  it('propagates shell thickness along Lagrangian slices and reacts to speed changes', () => {
    const cfg = defaultConfig('A')
    const ctx = makeContext(cfg)
    const st = createState(ctx, 'steady')
    const exitSteady = shellAt(st, ctx, cfg.mouldLengthM)!
    expect(exitSteady).toBeCloseTo(20.4, 0)
    // Speed up to 1.8 m/min without protection -> metallurgical length > 32 m warning
    st.protection = false
    st.faults.push('overspeed')
    for (let i = 0; i < 15000; i++) step(st, ctx, DT)
    expect(st.alarms.some((a) => a.id === 'metLength' || a.id === 'liquidAtEnd')).toBe(true)
  })

  it('keeps torch cut straight when synchronized and detects skew on torchFault', () => {
    const ctx = makeContext(defaultConfig('A'))
    const st = createState(ctx, 'steady')
    // Run until first normal slab is cut (cut interval 7.14 min + 2 min cut time)
    for (let i = 0; i < 8000 && st.slabs.length < 2; i++) step(st, ctx, DT)
    expect(st.slabs.length).toBeGreaterThanOrEqual(2)
    expect(st.slabs[1].skewMm).toBeLessThan(0.1)

    // Now inject torchFault and wait for next cut
    st.faults.push('torchFault')
    const before = st.slabs.length
    for (let i = 0; i < 9000 && st.slabs.length === before; i++) step(st, ctx, DT)
    expect(st.slabs.length).toBeGreaterThan(before)
    expect(st.slabs[st.slabs.length - 1].skewMm).toBeGreaterThan(50)
  })

  it('redistributes drive torque when one withdrawal drive fails', () => {
    const ctx = makeContext(defaultConfig('A'))
    const st = createState(ctx, 'steady')
    step(st, ctx, DT)
    const normalForce = st.drives[0].forceKN
    st.faults.push('driveFailed')
    step(st, ctx, DT)
    const failed = st.drives.find((d) => d.failed)
    expect(failed).toBeDefined()
    expect(failed!.forceKN).toBe(0)
    const healthyForce = st.drives[0].forceKN
    expect(healthyForce).toBeGreaterThan(normalForce * 1.04)
  })

  it('runs cold start sequence with dummy bar, interlocks, and higher start-up torque', () => {
    const ctx = makeContext(defaultConfig('A'))
    const st = createState(ctx, 'maintenance')
    expect(command(st, ctx, 'toReady')).toBe(true)
    expect(st.op).toBe('ready')
    expect(command(st, ctx, 'startSequence')).toBe(true)
    expect(st.op).toBe('dummyInsertion')
    let sawAttached = false
    let peakDummyForce = 0
    for (let i = 0; i < 8000; i++) {
      step(st, ctx, DT)
      if (st.dummy.state === 'attached') {
        sawAttached = true
        peakDummyForce = Math.max(peakDummyForce, st.requiredForceKN)
      }
      if (st.op === 'steadyCasting' && st.dummy.state === 'parked') break
    }
    expect(sawAttached).toBe(true)
    expect(peakDummyForce).toBeGreaterThan(ctx.cfg.withdrawalForceKN * 0.4)
    expect(Math.abs(massBalanceErrorT(st, ctx))).toBeLessThan(1e-2)
  })

  it('reacts cleanly to all 17 faults without producing NaN', () => {
    for (const f of FAULT_IDS) {
      const ctx = makeContext(defaultConfig('A'))
      const st = createState(ctx, 'steady')
      st.faults.push(f)
      for (let i = 0; i < 60; i++) step(st, ctx, DT)
      expect(Number.isFinite(st.speed)).toBe(true)
      expect(Number.isFinite(st.mouldDT)).toBe(true)
      const mon = computeMonitoring(st, ctx, 12)
      expect(Number.isFinite(mon.rmsMmS)).toBe(true)
      expect(mon.fft.length).toBeGreaterThan(50)
    }
  })

  it('supports all 5 caster types A–E without error', () => {
    const types: CasterTypeId[] = ['A', 'B', 'C', 'D', 'E']
    for (const tp of types) {
      const ctx = makeContext(defaultConfig(tp))
      const st = createState(ctx, 'steady')
      for (let i = 0; i < 100; i++) step(st, ctx, DT)
      expect(st.speed).toBeGreaterThan(0)
      expect(Math.abs(massBalanceErrorT(st, ctx))).toBeLessThan(1e-3)
    }
  })

  it('round-trips JSON export and import cleanly', () => {
    const ctx = makeContext(defaultConfig('C'))
    const st = createState(ctx, 'steady')
    for (let i = 0; i < 50; i++) step(st, ctx, DT)
    const json = exportSimulationJson(st, ctx)
    const parsed = importSimulationJson(json)
    expect(parsed.ok).toBe(true)
    expect(parsed.config?.type).toBe('C')
    expect(parsed.config?.widthMm).toBe(300)
    // Reject invalid JSON
    expect(importSimulationJson('{bad').ok).toBe(false)
  })
})

describe('Bilingual EN/DE Completeness', () => {
  it('has non-empty EN and DE strings for all UI, components, faults, lessons and 30 glossary terms', () => {
    for (const [, val] of Object.entries(UI)) {
      expect(val.en.length).toBeGreaterThan(0)
      expect(val.de.length).toBeGreaterThan(0)
    }
    for (const [, val] of Object.entries(COMPONENT_INFO)) {
      expect(val.name.en.length).toBeGreaterThan(0)
      expect(val.name.de.length).toBeGreaterThan(0)
    }
    for (const [, val] of Object.entries(FAULT_INFO)) {
      expect(val.name.en.length).toBeGreaterThan(0)
      expect(val.name.de.length).toBeGreaterThan(0)
    }
    for (const [, val] of Object.entries(CASTER_TYPE_INFO)) {
      expect(val.name.en.length).toBeGreaterThan(0)
      expect(val.name.de.length).toBeGreaterThan(0)
    }
    for (const [, val] of Object.entries(DEFECT_INFO)) {
      expect(val.name.en.length).toBeGreaterThan(0)
      expect(val.name.de.length).toBeGreaterThan(0)
    }
    for (const [, val] of Object.entries(OP_STATE_LABELS)) {
      expect(val.en.length).toBeGreaterThan(0)
      expect(val.de.length).toBeGreaterThan(0)
    }
    for (const [, val] of Object.entries(INTERLOCK_LABELS)) {
      expect(val.en.length).toBeGreaterThan(0)
      expect(val.de.length).toBeGreaterThan(0)
    }
    for (const [, val] of Object.entries(ALARM_LABELS)) {
      expect(val.en.length).toBeGreaterThan(0)
      expect(val.de.length).toBeGreaterThan(0)
    }
    expect(LESSONS.length).toBe(28)
    for (const l of LESSONS) {
      expect(l.title.en.length).toBeGreaterThan(0)
      expect(l.title.de.length).toBeGreaterThan(0)
      expect(l.quiz.options.length).toBeGreaterThanOrEqual(3)
    }
    expect(GLOSSARY.length).toBeGreaterThanOrEqual(30)
  })
})
