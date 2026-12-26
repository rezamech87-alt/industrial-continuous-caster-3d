/**
 * Fictional educational condition-monitoring signal generator (section 30).
 * Generates vibration time waveform, FFT spectrum with marked characteristic frequencies
 * (motor 1x, bevel mesh, planetary stage 1/2/3 mesh), oil particle trends, and health indicators.
 * All signals respond directly to the active simulation state and faults.
 * DISCLAIMER: Educational model only — never a real machinery diagnosis.
 */
import type { SimContext, SimState } from './engine'
import { driveGearbox, has } from './engine'

export interface WaveformPoint {
  tMs: number
  accelG: number
}

export interface FftBin {
  hz: number
  amp: number
}

export interface FftMarker {
  hz: number
  labelKey: 'motor1x' | 'bevelMesh' | 'planet1Mesh' | 'planet2Mesh' | 'planet3Mesh' | 'cardan2x'
  amp: number
}

export interface OilParticlePoint {
  hours: number
  isoCode: number
  ironPpm: number
}

export interface MonitoringSnapshot {
  driveIndex: number
  motorHz: number
  bevelMeshHz: number
  planet1MeshHz: number
  planet2MeshHz: number
  planet3MeshHz: number
  rmsMmS: number
  peakG: number
  oilTempC: number
  ironPpm: number
  bearingHealthPct: number
  waveform: WaveformPoint[]
  fft: FftBin[]
  markers: FftMarker[]
  oilTrend: OilParticlePoint[]
}

export function computeMonitoring(st: SimState, ctx: SimContext, driveIndex: number): MonitoringSnapshot {
  const idx = Math.max(0, Math.min(st.drives.length - 1, driveIndex))
  const d = st.drives[idx]
  const gb = driveGearbox(st, ctx, idx)
  const motorHz = Math.abs(d?.motorRpm ?? 0) / 60
  const bevelMeshHz = gb.stages[0]?.meshHz ?? 0
  const p1Hz = gb.stages[1]?.meshHz ?? 0
  const p2Hz = gb.stages[2]?.meshHz ?? 0
  const p3Hz = gb.stages[3]?.meshHz ?? 0
  const rollHz = Math.abs(d?.rollRpm ?? 0) / 60

  const isPlanetFault = has(st, 'planetDamage') && idx === 12 % st.drives.length
  const isOilFault = has(st, 'oilOverheat') && idx === 15 % st.drives.length
  const isCardanFault = has(st, 'cardanWear') && idx === 9 % st.drives.length
  const isSeized = has(st, 'seizedRoll')
  const isFailed = d?.failed ?? false

  // Component amplitudes (educational synthetic levels)
  const running = motorHz > 0.1 && !isFailed ? 1 : 0
  const aMotor = running * (0.4 + (isCardanFault ? 0.5 : 0))
  const aBevel = running * (0.55 + (isOilFault ? 0.45 : 0))
  const aP1 = running * (0.35 + (isPlanetFault ? 2.1 : 0))
  const aP2 = running * (0.28 + (isPlanetFault ? 1.2 : 0))
  const aP3 = running * (0.2 + (isPlanetFault ? 0.7 : 0))
  const aCardan = running * (isCardanFault ? 1.6 : 0.12)
  const aNoise = running * (0.08 + (isOilFault ? 0.18 : 0) + (isSeized ? 0.15 : 0))

  // Time waveform: 120 samples over 200 ms
  const waveform: WaveformPoint[] = []
  let sumSq = 0
  let peakG = 0
  const phaseShift = st.t * 4
  for (let i = 0; i < 120; i++) {
    const tMs = (i / 120) * 200
    const ts = tMs / 1000
    let val =
      aMotor * Math.sin(2 * Math.PI * motorHz * ts + phaseShift) +
      aBevel * Math.sin(2 * Math.PI * bevelMeshHz * ts + phaseShift * 1.3) +
      aP1 * Math.sin(2 * Math.PI * p1Hz * ts + phaseShift * 0.7) +
      aP2 * Math.sin(2 * Math.PI * p2Hz * ts) +
      aP3 * Math.sin(2 * Math.PI * p3Hz * ts) +
      aCardan * Math.sin(2 * Math.PI * Math.max(0.5, rollHz * 2) * ts)
    if (isPlanetFault && running) {
      // periodic impact pulse on damaged planet tooth
      const pulse = Math.pow(Math.max(0, Math.sin(Math.PI * Math.max(2, p1Hz * 0.25) * ts)), 14)
      val += 2.4 * pulse
    }
    // deterministic pseudo-noise
    const pseudo = Math.sin(i * 12.9898 + st.stepCount * 0.37) * 43758.5453
    val += ((pseudo - Math.floor(pseudo)) - 0.5) * 2 * aNoise
    sumSq += val * val
    peakG = Math.max(peakG, Math.abs(val))
    waveform.push({ tMs: Math.round(tMs * 10) / 10, accelG: Math.round(val * 1000) / 1000 })
  }
  const rmsG = Math.sqrt(sumSq / waveform.length)
  const rmsMmS = Math.round((rmsG * 4.2 + (isFailed ? 0 : 0.3)) * 100) / 100

  // FFT spectrum 0 .. maxHz (120 bins)
  const maxHz = Math.max(300, Math.ceil(bevelMeshHz * 1.35 / 50) * 50)
  const fft: FftBin[] = []
  const bins = 120
  const peaks: { hz: number; amp: number; width: number }[] = [
    { hz: motorHz, amp: aMotor, width: 3.5 },
    { hz: bevelMeshHz, amp: aBevel, width: 5 },
    { hz: p1Hz, amp: aP1, width: 3.5 },
    { hz: p2Hz, amp: aP2, width: 3.0 },
    { hz: p3Hz, amp: aP3, width: 2.5 },
    { hz: Math.max(1.5, rollHz * 2), amp: aCardan, width: 2.2 },
  ]
  if (isPlanetFault && running && p1Hz > 1) {
    // sidebands around planetary mesh frequency
    const carrierHz = Math.abs(gb.stages[1]?.carrierRpm ?? 0) / 60
    const sb = Math.max(4, carrierHz * 3)
    peaks.push({ hz: Math.max(1, p1Hz - sb), amp: 0.9, width: 3 })
    peaks.push({ hz: p1Hz + sb, amp: 0.9, width: 3 })
  }
  for (let i = 0; i <= bins; i++) {
    const hz = (i / bins) * maxHz
    let amp = aNoise * 0.35 * (0.6 + 0.4 * Math.abs(Math.sin(i * 3.1 + st.stepCount * 0.1)))
    for (const p of peaks) {
      if (p.hz <= 0.05) continue
      const diff = (hz - p.hz) / p.width
      amp += p.amp * Math.exp(-diff * diff)
    }
    fft.push({ hz: Math.round(hz * 10) / 10, amp: Math.round(amp * 1000) / 1000 })
  }

  const markers: FftMarker[] = [
    { hz: Math.round(motorHz * 10) / 10, labelKey: 'motor1x', amp: Math.round(aMotor * 100) / 100 },
    { hz: Math.round(bevelMeshHz * 10) / 10, labelKey: 'bevelMesh', amp: Math.round(aBevel * 100) / 100 },
    { hz: Math.round(p1Hz * 10) / 10, labelKey: 'planet1Mesh', amp: Math.round(aP1 * 100) / 100 },
    { hz: Math.round(p2Hz * 10) / 10, labelKey: 'planet2Mesh', amp: Math.round(aP2 * 100) / 100 },
    { hz: Math.round(p3Hz * 10) / 10, labelKey: 'planet3Mesh', amp: Math.round(aP3 * 100) / 100 },
  ]

  // Fictional oil particle / iron wear trend over last 240 operating hours
  const oilTrend: OilParticlePoint[] = []
  const wearRate = isPlanetFault ? 2.4 : isOilFault ? 1.8 : 0.15
  for (let h = 0; h <= 240; h += 24) {
    const frac = h / 240
    const ironPpm = Math.round((14 + wearRate * 65 * frac * frac) * 10) / 10
    const isoCode = Math.min(22, Math.round(15 + wearRate * 2.5 * frac))
    oilTrend.push({ hours: h, isoCode, ironPpm })
  }

  const oilTempC = d?.oilC ?? ctx.cfg.ambientC + 15
  const bearingHealthPct = Math.round((d?.health ?? 1) * 100 * (isSeized ? 0.72 : 1))
  return {
    driveIndex: idx,
    motorHz,
    bevelMeshHz,
    planet1MeshHz: p1Hz,
    planet2MeshHz: p2Hz,
    planet3MeshHz: p3Hz,
    rmsMmS,
    peakG: Math.round(peakG * 100) / 100,
    oilTempC: Math.round(oilTempC * 10) / 10,
    ironPpm: oilTrend[oilTrend.length - 1].ironPpm,
    bearingHealthPct: Math.max(0, Math.min(100, bearingHealthPct)),
    waveform,
    fft,
    markers,
    oilTrend,
  }
}
