/**
 * JSON import & export for configuration, throughput, slab list, energy and condition status
 * (section 38 — ready to interface with a hot rolling mill simulator).
 */
import { checkCompatibility, defaultConfig, type CasterConfig } from './config'
import type { SimContext, SimState } from './engine'
import { design } from './calc/design'
import { massBalanceErrorT } from './engine'

export interface ExportBundle {
  schema: 'industrial-continuous-caster-3d/v1'
  exportedAt: string
  educationalNotice: string
  config: CasterConfig
  production: {
    castingSpeedMMin: number
    throughputTMin: number
    throughputTH: number
    castLengthM: number
    metLengthM: number | null
    massBalanceErrorT: number
  }
  energy: {
    mouldMW: number
    sprayMW: number
    totalMW: number
  }
  slabs: {
    id: number
    lengthM: number
    widthMm: number
    thicknessMm: number
    massT: number
    avgTempC: number
    crop: boolean
    skewMm: number
    marked: boolean
    stored: boolean
    steelGrade: string
  }[]
  condition: {
    operatingState: string
    activeFaults: string[]
    drivesTotal: number
    drivesFailed: number
    maxGearboxOilC: number
    minDriveHealthPct: number
  }
}

export function exportSimulationJson(st: SimState, ctx: SimContext): string {
  const c = ctx.cfg
  const d = design(c, Math.max(0, st.speed))
  const bundle: ExportBundle = {
    schema: 'industrial-continuous-caster-3d/v1',
    exportedAt: new Date().toISOString(),
    educationalNotice: 'Educational simulator. Not for equipment selection, safety design or real caster operation.',
    config: { ...c, chem: { ...c.chem } },
    production: {
      castingSpeedMMin: Math.round(st.speed * 1000) / 1000,
      throughputTMin: Math.round(d.throughputTMin * 1000) / 1000,
      throughputTH: Math.round(d.throughputTH * 10) / 10,
      castLengthM: Math.round(st.castLength * 100) / 100,
      metLengthM: st.metLength !== null ? Math.round(st.metLength * 100) / 100 : null,
      massBalanceErrorT: Math.round(massBalanceErrorT(st, ctx) * 10000) / 10000,
    },
    energy: {
      mouldMW: Math.round(st.energy.mouldMW * 100) / 100,
      sprayMW: Math.round(st.energy.sprayMW * 100) / 100,
      totalMW: Math.round(st.energy.totalMW * 100) / 100,
    },
    slabs: st.slabs.map((s) => ({
      id: s.id,
      lengthM: Math.round(s.lengthM * 100) / 100,
      widthMm: c.widthMm,
      thicknessMm: c.thicknessMm,
      massT: Math.round(s.massT * 100) / 100,
      avgTempC: Math.round(s.tempC),
      crop: s.crop,
      skewMm: Math.round(s.skewMm * 10) / 10,
      marked: s.marked,
      stored: s.stored,
      steelGrade: c.steelGrade,
    })),
    condition: {
      operatingState: st.op,
      activeFaults: [...st.faults],
      drivesTotal: st.drives.length,
      drivesFailed: st.drives.filter((x) => x.failed).length,
      maxGearboxOilC: Math.round(Math.max(0, ...st.drives.map((x) => x.oilC)) * 10) / 10,
      minDriveHealthPct: Math.round(Math.min(1, ...st.drives.map((x) => x.health)) * 100),
    },
  }
  return JSON.stringify(bundle, null, 2)
}

export interface ImportResult {
  ok: boolean
  config?: CasterConfig
  error?: string
}

export function importSimulationJson(raw: string): ImportResult {
  try {
    const parsed = JSON.parse(raw) as Partial<ExportBundle> & Partial<CasterConfig>
    const candidate = (parsed && typeof parsed === 'object' && parsed.config ? parsed.config : parsed) as Partial<CasterConfig>
    if (!candidate || typeof candidate !== 'object') return { ok: false, error: 'JSON object expected' }
    const type = candidate.type && ['A', 'B', 'C', 'D', 'E'].includes(candidate.type) ? candidate.type : 'A'
    const base = defaultConfig(type)
    const merged: CasterConfig = {
      ...base,
      ...candidate,
      type,
      chem: { ...base.chem, ...(candidate.chem ?? {}) },
    }
    const msgs = checkCompatibility(merged)
    const blocked = msgs.filter((m) => m.severity === 'block')
    if (blocked.length > 0) {
      return { ok: false, error: `Incompatible configuration: ${blocked.map((b) => b.key).join(', ')}` }
    }
    return { ok: true, config: merged }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Invalid JSON' }
  }
}
