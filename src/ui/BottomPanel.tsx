/**
 * Bottom Panel:
 * 1. Live Trends (speed, mould level, drive torque avg/max, oil temp, metallurgical length)
 * 2. Strand Thermal Strip & Shell Thickness Profile along s
 * 3. Alarms (active alarms & alarm log)
 * 4. Interlocks Table (green/red conditions — teaching logic)
 * 5. Cut Slabs List & Mass/Heat Balance Verification
 */
import { AlertCircle, CheckCircle2, Flame, LineChart as LineIcon, Package, Shield } from 'lucide-react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useSimStore, type BottomTab } from '../store/useSimStore'
import { INTERLOCKS, massBalanceErrorT, slabsMassT, strandMassT } from '../sim/engine'
import { ALARM_LABELS, fmt, INTERLOCK_LABELS, t, UI } from '../i18n/translations'

export function BottomPanel() {
  const bottomOpen = useSimStore((s) => s.bottomOpen)
  const bottomTab = useSimStore((s) => s.bottomTab)
  const setBottomTab = useSimStore((s) => s.setBottomTab)
  const lang = useSimStore((s) => s.lang)
  const tick = useSimStore((s) => s.tick)
  const sim = useSimStore.getState().sim
  void tick

  if (!bottomOpen) return null

  const tabs: { id: BottomTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'trends', label: t(UI.tabTrends, lang), icon: <LineIcon className="w-3.5 h-3.5" /> },
    { id: 'thermal', label: t(UI.tabThermal, lang), icon: <Flame className="w-3.5 h-3.5" /> },
    { id: 'alarms', label: t(UI.tabAlarms, lang), icon: <AlertCircle className="w-3.5 h-3.5" />, badge: sim.alarms.length },
    { id: 'interlocks', label: t(UI.tabInterlocks, lang), icon: <Shield className="w-3.5 h-3.5" /> },
    { id: 'slabs', label: t(UI.tabSlabs, lang), icon: <Package className="w-3.5 h-3.5" />, badge: sim.slabs.length },
  ]

  return (
    <section className="h-44 bg-[#141922] border-t border-slate-800 flex flex-col shrink-0 z-10">
      <div className="flex items-center border-b border-slate-800 bg-[#10141c] px-2 gap-1">
        {tabs.map((tb) => (
          <button
            key={tb.id}
            onClick={() => setBottomTab(tb.id)}
            className={`px-2.5 py-1.5 text-[11px] flex items-center gap-1.5 border-b-2 transition ${
              bottomTab === tb.id
                ? 'border-orange-500 text-orange-300 bg-[#18202c]'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            {tb.icon}
            <span>{tb.label}</span>
            {tb.badge !== undefined && tb.badge > 0 && (
              <span className={`px-1.5 rounded-full text-[9px] font-mono ${tb.id === 'alarms' ? 'bg-red-600 text-white' : 'bg-slate-700 text-slate-200'}`}>
                {tb.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-hidden p-2">
        {bottomTab === 'trends' && <TrendsStrip />}
        {bottomTab === 'thermal' && <ThermalProfileStrip />}
        {bottomTab === 'alarms' && <AlarmsStrip />}
        {bottomTab === 'interlocks' && <InterlocksStrip />}
        {bottomTab === 'slabs' && <SlabsBalanceStrip />}
      </div>
    </section>
  )
}

function TrendsStrip() {
  const lang = useSimStore((s) => s.lang)
  const sim = useSimStore.getState().sim
  const data = sim.trends.length
    ? sim.trends.map((x) => ({
        tMin: Math.round((x.t / 60) * 100) / 100,
        speed: Math.round(x.speed * 100) / 100,
        torqueAvg: Math.round(x.torqueAvg * 10) / 10,
        torqueMax: Math.round(x.torqueMax * 10) / 10,
        mouldLevel: Math.round(x.mouldLevel * 10) / 10,
        metLength: Math.round(x.metLength * 10) / 10,
      }))
    : [{ tMin: 0, speed: sim.speed, torqueAvg: 14.3, torqueMax: 14.3, mouldLevel: 0, metLength: sim.metLength ?? 25.4 }]

  return (
    <div className="grid grid-cols-2 gap-2 h-full">
      <div className="h-full bg-[#0f141c] rounded border border-slate-800 p-1.5 flex flex-col">
        <div className="text-[10px] text-slate-400 flex justify-between px-1">
          <span>{lang === 'de' ? 'Gießgeschwindigkeit (m/min) & Sumpfspitze (m)' : 'Casting Speed (m/min) & Met. Length (m)'}</span>
          <span className="font-mono text-orange-300">v={sim.speed.toFixed(2)} · L={(sim.metLength ?? 0).toFixed(1)}m</span>
        </div>
        <div className="flex-1 min-h-0">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 4, right: 8, left: -24, bottom: 0 }}>
              <CartesianGrid strokeDasharray="2 2" stroke="#1e293b" />
              <XAxis dataKey="tMin" tick={{ fontSize: 8, fill: '#94a3b8' }} />
              <YAxis tick={{ fontSize: 8, fill: '#94a3b8' }} />
              <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', fontSize: 10 }} />
              <Line type="monotone" dataKey="speed" stroke="#38bdf8" dot={false} strokeWidth={1.6} isAnimationActive={false} />
              <Line type="monotone" dataKey="metLength" stroke="#f97316" dot={false} strokeWidth={1.5} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="h-full bg-[#0f141c] rounded border border-slate-800 p-1.5 flex flex-col">
        <div className="text-[10px] text-slate-400 flex justify-between px-1">
          <span>{lang === 'de' ? 'Antriebsmoment Ø/Max (Nm) & Gießspiegel (mm)' : 'Drive Torque Avg/Max (Nm) & Mould Level (mm)'}</span>
          <span className="font-mono text-sky-300">{lang === 'de' ? 'Spiegel' : 'Lvl'}={sim.mouldLevelMm.toFixed(1)} mm</span>
        </div>
        <div className="flex-1 min-h-0">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 4, right: 8, left: -24, bottom: 0 }}>
              <CartesianGrid strokeDasharray="2 2" stroke="#1e293b" />
              <XAxis dataKey="tMin" tick={{ fontSize: 8, fill: '#94a3b8' }} />
              <YAxis tick={{ fontSize: 8, fill: '#94a3b8' }} />
              <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', fontSize: 10 }} />
              <Line type="monotone" dataKey="torqueAvg" stroke="#22c55e" dot={false} strokeWidth={1.5} isAnimationActive={false} />
              <Line type="monotone" dataKey="torqueMax" stroke="#ef4444" dot={false} strokeWidth={1.4} isAnimationActive={false} />
              <Line type="monotone" dataKey="mouldLevel" stroke="#eab308" dot={false} strokeWidth={1.2} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}

function ThermalProfileStrip() {
  const ctx = useSimStore((s) => s.ctx)
  const sim = useSimStore.getState().sim
  const half = ctx.half

  // Downsample slices for clean fast chart
  const stepN = Math.max(1, Math.floor(sim.slices.length / 45))
  const data = sim.slices
    .filter((_, i) => i % stepN === 0)
    .map((sl) => ({
      s: Math.round(sl.s * 10) / 10,
      shell: Math.round(Math.min(half, Math.sqrt(sl.e2)) * 10) / 10,
      Ts: Math.round(sl.Ts),
      Tc: Math.round(sl.Tc),
    }))

  return (
    <div className="h-full flex flex-col gap-1">
      {/* Strand Surface Temperature Color Strip */}
      <div className="h-3.5 w-full rounded overflow-hidden flex border border-slate-700/80 shrink-0">
        {data.map((d, i) => {
          const u = Math.max(0, Math.min(1, (d.Ts - 700) / 800))
          const bg = `rgb(${Math.round(140 + u * 115)}, ${Math.round(30 + u * 175)}, ${Math.round(20 + u * 50)})`
          return <div key={i} className="flex-1 h-full" style={{ backgroundColor: bg }} title={`s=${d.s}m · Ts=${d.Ts}°C · shell=${d.shell}mm`} />
        })}
      </div>

      {/* Dual Chart: Shell Thickness & Surface Temp */}
      <div className="flex-1 min-h-0 grid grid-cols-2 gap-2">
        <div className="bg-[#0f141c] rounded border border-slate-800 p-1">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 4, right: 6, left: -24, bottom: 0 }}>
              <XAxis dataKey="s" tick={{ fontSize: 8, fill: '#94a3b8' }} />
              <YAxis domain={[0, Math.ceil(half)]} tick={{ fontSize: 8, fill: '#94a3b8' }} />
              <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', fontSize: 10 }} />
              <ReferenceLine x={ctx.cfg.supportedLengthM} stroke="#ef4444" strokeDasharray="3 3" />
              <Area type="monotone" dataKey="shell" stroke="#f97316" fill="#f97316" fillOpacity={0.28} isAnimationActive={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-[#0f141c] rounded border border-slate-800 p-1">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 4, right: 6, left: -20, bottom: 0 }}>
              <XAxis dataKey="s" tick={{ fontSize: 8, fill: '#94a3b8' }} />
              <YAxis domain={[600, 1600]} tick={{ fontSize: 8, fill: '#94a3b8' }} />
              <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', fontSize: 10 }} />
              <Line type="monotone" dataKey="Ts" stroke="#38bdf8" dot={false} strokeWidth={1.5} isAnimationActive={false} />
              <Line type="monotone" dataKey="Tc" stroke="#fbbf24" dot={false} strokeWidth={1.3} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}

function AlarmsStrip() {
  const lang = useSimStore((s) => s.lang)
  const runCommand = useSimStore((s) => s.runCommand)
  const sim = useSimStore.getState().sim

  return (
    <div className="h-full flex flex-col gap-1.5">
      <div className="flex justify-between items-center text-[10px]">
        <span className="text-slate-400">
          {lang === 'de' ? 'Aktive Alarme & Meldungen (pädagogisch normiert)' : 'Active Alarms & Educational Notifications'}
        </span>
        <button onClick={() => runCommand('clearAlarms')} className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 hover:bg-slate-700">
          {lang === 'de' ? 'Log leeren' : 'Clear Log'}
        </button>
      </div>
      <div className="flex-1 overflow-y-auto space-y-1">
        {sim.alarms.length === 0 ? (
          <div className="text-xs text-emerald-400 flex items-center gap-1.5 py-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>{lang === 'de' ? 'Keine aktiven Alarme — Normalbetrieb.' : 'No active alarms — normal operation.'}</span>
          </div>
        ) : (
          sim.alarms.map((a, i) => (
            <div
              key={i}
              className={`px-2 py-1 rounded text-[11px] flex items-center justify-between border ${
                a.level === 'alarm'
                  ? 'bg-red-950/60 border-red-600/70 text-red-200'
                  : a.level === 'warn'
                    ? 'bg-amber-950/50 border-amber-600/60 text-amber-200'
                    : 'bg-sky-950/50 border-sky-700/60 text-sky-200'
              }`}
            >
              <span>{fmt(t(ALARM_LABELS[a.id] ?? { en: a.id, de: a.id }, lang), a.params)}</span>
              <span className="font-mono text-[10px] opacity-80">{a.level.toUpperCase()}</span>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

function InterlocksStrip() {
  const lang = useSimStore((s) => s.lang)
  const sim = useSimStore.getState().sim
  return (
    <div className="h-full flex flex-col justify-between">
      <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
        {INTERLOCKS.map((id) => {
          const ok = sim.interlocks[id]
          return (
            <div
              key={id}
              className={`p-2 rounded border flex flex-col justify-between ${
                ok ? 'bg-emerald-950/40 border-emerald-600/60 text-emerald-200' : 'bg-red-950/60 border-red-500 text-red-200'
              }`}
            >
              <span className="text-[10px] leading-tight">{t(INTERLOCK_LABELS[id], lang)}</span>
              <span className="font-mono text-xs font-bold mt-1">{ok ? 'GREEN / OK' : 'RED / TRIP'}</span>
            </div>
          )
        })}
      </div>
      <div className="text-[10px] text-slate-400">
        {lang === 'de'
          ? 'Hinweis: Vereinfachte Lehr-Verriegelungslogik — keine reale Sicherheits-SPS.'
          : 'Note: Simplified teaching interlock logic — not a real plant safety sequence.'}
      </div>
    </div>
  )
}

function SlabsBalanceStrip() {
  const lang = useSimStore((s) => s.lang)
  const ctx = useSimStore((s) => s.ctx)
  const sim = useSimStore.getState().sim
  const ladleMass = sim.ladles.reduce((p, l) => p + (l.openedMass > 0 ? l.steelT : 0), 0)
  const strandM = strandMassT(sim, ctx)
  const slabsM = slabsMassT(sim)
  const err = massBalanceErrorT(sim, ctx)

  return (
    <div className="h-full grid grid-cols-2 gap-3 text-[10px]">
      <div className="bg-[#0f141c] rounded border border-slate-800 p-2 font-mono space-y-0.5 overflow-y-auto">
        <div className="text-orange-300 font-sans font-semibold text-[11px] mb-1">
          {lang === 'de' ? 'Massen- & Wärmebilanz (Abschnitt 33)' : 'Mass & Heat Balance (Section 33)'}
        </div>
        <div>Ladle: {ladleMass.toFixed(2)} t · Tundish: {sim.tundishT.toFixed(2)} t · Strand: {strandM.toFixed(2)} t</div>
        <div>Slabs: {slabsM.toFixed(2)} t · Scrap: {sim.scrapT.toFixed(2)} t · Charged: {sim.totalChargedT.toFixed(2)} t</div>
        <div className={Math.abs(err) < 0.01 ? 'text-emerald-400' : 'text-red-400'}>
          Balance Error: {err.toFixed(4)} t (no steel appears or disappears)
        </div>
        <div className="text-sky-300 pt-0.5">
          Heat: Total {sim.energy.totalMW.toFixed(1)} MW · Mould {sim.energy.mouldMW.toFixed(2)} MW ({sim.energy.totalMW > 0 ? ((sim.energy.mouldMW / sim.energy.totalMW) * 100).toFixed(1) : '0.0'} %) · Spray {sim.energy.sprayMW.toFixed(1)} MW
        </div>
      </div>

      <div className="bg-[#0f141c] rounded border border-slate-800 p-2 overflow-y-auto">
        <div className="text-sky-300 font-semibold text-[11px] mb-1">
          {lang === 'de' ? 'Geschnittene Brammen' : 'Cut Slabs'} ({sim.slabs.length})
        </div>
        {sim.slabs.length === 0 ? (
          <div className="text-slate-400">{lang === 'de' ? 'Warte auf ersten Brennschnitt (Zeitfaktor 20× beschleunigt).' : 'Waiting for first torch cut (use 20× speed to watch cutting).'}</div>
        ) : (
          <table className="w-full font-mono text-[10px]">
            <thead>
              <tr className="text-slate-400 text-left">
                <th>#</th>
                <th>Len</th>
                <th>Mass</th>
                <th>Temp</th>
                <th>Skew</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {[...sim.slabs].reverse().slice(0, 8).map((s) => (
                <tr key={s.id} className="text-slate-200 border-t border-slate-800/60">
                  <td>{s.id}</td>
                  <td>{s.lengthM.toFixed(2)} m</td>
                  <td>{s.massT.toFixed(1)} t</td>
                  <td>{s.tempC.toFixed(0)} °C</td>
                  <td className={s.skewMm > 3 ? 'text-red-400' : 'text-emerald-400'}>{s.skewMm.toFixed(1)} mm</td>
                  <td>{s.stored ? 'Yard' : s.marked ? 'Marked' : 'Table'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
