/**
 * Right Panel:
 * 1. Inspector (selected component function/construction/importance/live values + Gearbox cutaway & stage table)
 * 2. Calculators (Production, Solidification, Mould/Oscillation/Pressure/Nozzle, Drives, Heat Balance)
 * 3. HMI & Ops (State sequence controls, live sensor table, 3×10 mould thermocouple heatmap, spray zone controls)
 * 4. Condition Monitoring (20-drive torque bars, waveform, FFT with motor/bevel/planetary markers, oil particles, bearing health)
 * 5. Slab Quality (7 defects linked to 3D Slab Quality view)
 * 6. Maintenance (7 conceptual maintenance topics with safety/LOTO notice)
 * 7. About (Educational scope, disclaimer, author credit)
 */
import {
  Activity,
  Calculator,
  Gauge,
  Info,
  Layers,
  ShieldCheck,
  Wrench,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useSimStore, type DefectId, type GearboxViewMode, type RightTab } from '../store/useSimStore'
import { design } from '../sim/calc/design'
import { driveGearbox, shellAt } from '../sim/engine'
import { computeMonitoring } from '../sim/monitoring'
import {
  COMPONENT_INFO,
  DEFECT_INFO,
  MAINTENANCE_TOPICS,
  OP_STATE_LABELS,
  t,
  UI,
} from '../i18n/translations'

export function RightPanel() {
  const rightOpen = useSimStore((s) => s.rightOpen)
  const rightTab = useSimStore((s) => s.rightTab)
  const setRightTab = useSimStore((s) => s.setRightTab)
  const lang = useSimStore((s) => s.lang)

  if (!rightOpen) return null

  const tabs: { id: RightTab; label: string; icon: React.ReactNode }[] = [
    { id: 'details', label: t(UI.tabDetails, lang), icon: <Info className="w-3.5 h-3.5" /> },
    { id: 'calc', label: t(UI.tabCalc, lang), icon: <Calculator className="w-3.5 h-3.5" /> },
    { id: 'hmi', label: t(UI.tabHmi, lang), icon: <Gauge className="w-3.5 h-3.5" /> },
    { id: 'monitoring', label: t(UI.tabMonitoring, lang), icon: <Activity className="w-3.5 h-3.5" /> },
    { id: 'quality', label: t(UI.tabQuality, lang), icon: <Layers className="w-3.5 h-3.5" /> },
    { id: 'maintenance', label: t(UI.tabMaintenance, lang), icon: <Wrench className="w-3.5 h-3.5" /> },
    { id: 'about', label: t(UI.tabAbout, lang), icon: <ShieldCheck className="w-3.5 h-3.5" /> },
  ]

  return (
    <aside className="w-80 xl:w-96 bg-[#141922] border-l border-slate-800 flex flex-col shrink-0 overflow-hidden z-10">
      <div className="flex overflow-x-auto border-b border-slate-800 bg-[#10141c]">
        {tabs.map((tb) => (
          <button
            key={tb.id}
            onClick={() => setRightTab(tb.id)}
            className={`py-2 px-2 flex flex-col items-center gap-0.5 text-[10px] border-b-2 shrink-0 transition ${
              rightTab === tb.id
                ? 'border-orange-500 text-orange-300 bg-[#18202c]'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            {tb.icon}
            <span>{tb.label}</span>
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-2.5 space-y-3 text-xs">
        {rightTab === 'details' && <DetailsTab />}
        {rightTab === 'calc' && <CalculatorsTab />}
        {rightTab === 'hmi' && <HmiTab />}
        {rightTab === 'monitoring' && <MonitoringTab />}
        {rightTab === 'quality' && <QualityTab />}
        {rightTab === 'maintenance' && <MaintenanceTab />}
        {rightTab === 'about' && <AboutTab />}
      </div>
    </aside>
  )
}

function DetailsTab() {
  const lang = useSimStore((s) => s.lang)
  const ctx = useSimStore((s) => s.ctx)
  const tick = useSimStore((s) => s.tick)
  const selected = useSimStore((s) => s.selectedComponent)
  const selectedDrive = useSimStore((s) => s.selectedDrive)
  const setSelectedDrive = useSimStore((s) => s.setSelectedDrive)
  const gearboxView = useSimStore((s) => s.gearboxView)
  const setGearboxView = useSimStore((s) => s.setGearboxView)
  const gearboxSlowMo = useSimStore((s) => s.gearboxSlowMo)
  const setGearboxSlowMo = useSimStore((s) => s.setGearboxSlowMo)
  const setCameraPreset = useSimStore((s) => s.setCameraPreset)
  const sim = useSimStore.getState().sim
  void tick

  const meta = COMPONENT_INFO[selected]
  const d = sim.drives[selectedDrive] ?? sim.drives[0]
  const gb = driveGearbox(sim, ctx, selectedDrive)
  const exitShell = shellAt(sim, ctx, ctx.cfg.mouldLengthM) ?? 0

  return (
    <div className="space-y-3">
      <div className="p-2.5 rounded bg-[#1a212e] border border-slate-800 space-y-2">
        <div className="text-sm font-semibold text-orange-300">{t(meta.name, lang)}</div>
        <div className="space-y-1.5 text-[11px] text-slate-300 leading-relaxed">
          <p><b className="text-slate-100">{lang === 'de' ? 'Funktion: ' : 'Function: '}</b>{t(meta.fn, lang)}</p>
          <p><b className="text-slate-100">{lang === 'de' ? 'Aufbau: ' : 'Construction: '}</b>{t(meta.construction, lang)}</p>
          <p><b className="text-slate-100">{lang === 'de' ? 'Bedeutung: ' : 'Engineering Importance: '}</b>{t(meta.importance, lang)}</p>
        </div>
      </div>

      {/* Live Values Card */}
      <div className="p-2.5 rounded bg-[#151c27] border border-slate-800 space-y-1.5">
        <div className="text-[11px] font-semibold text-sky-300 uppercase">
          {lang === 'de' ? 'Live-Werte aus Simulation' : 'Live Simulation Values'}
        </div>
        <div className="grid grid-cols-2 gap-y-1 text-[11px] font-mono">
          <span className="text-slate-400">{lang === 'de' ? 'Gießgeschwindigkeit' : 'Casting Speed'}</span>
          <span className="text-right text-slate-100">{sim.speed.toFixed(2)} m/min</span>
          <span className="text-slate-400">{lang === 'de' ? 'Pfanne / Verteiler' : 'Ladle / Tundish'}</span>
          <span className="text-right text-slate-100">{sim.ladles[sim.ladleOnTundish].steelT.toFixed(1)} t / {sim.tundishT.toFixed(1)} t</span>
          <span className="text-slate-400">{lang === 'de' ? 'Kokille ΔT / Wärme' : 'Mould ΔT / Heat'}</span>
          <span className="text-right text-amber-300">{sim.mouldDT.toFixed(2)} K · {sim.mouldHeatMW.toFixed(2)} MW</span>
          <span className="text-slate-400">{lang === 'de' ? 'Schale Kokillenaustritt' : 'Shell @ Mould Exit'}</span>
          <span className="text-right text-emerald-300">{exitShell.toFixed(1)} mm</span>
          <span className="text-slate-400">{lang === 'de' ? 'Sumpfspitze' : 'Metallurgical Length'}</span>
          <span className="text-right text-orange-300">{(sim.metLength ?? 0).toFixed(2)} m</span>
          <span className="text-slate-400">{lang === 'de' ? 'Gesamte Ausziehkraft' : 'Withdrawal Force'}</span>
          <span className="text-right text-slate-100">{sim.requiredForceKN.toFixed(0)} kN</span>
        </div>
      </div>

      {/* Dedicated Bevel-Planetary Gearbox Inspector (always accessible here for Drive/Gearbox focus!) */}
      <div className="p-2.5 rounded bg-[#1a212e] border border-orange-500/40 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold text-orange-300">
            {lang === 'de' ? 'Treibrollen-Getriebe (Antrieb #' : 'Withdrawal Gearbox (Drive #'}{selectedDrive + 1})
          </span>
          <button
            onClick={() => setCameraPreset('gearbox')}
            className="text-[10px] px-1.5 py-0.5 rounded bg-orange-500/20 text-orange-300 border border-orange-500/50"
          >
            {lang === 'de' ? 'Fokus' : 'Focus'}
          </button>
        </div>

        {/* Drive selector */}
        <div className="flex items-center gap-2 text-[11px]">
          <span className="text-slate-400 shrink-0">{lang === 'de' ? 'Antrieb:' : 'Drive:'}</span>
          <input
            type="range"
            min={0}
            max={Math.max(0, sim.drives.length - 1)}
            value={selectedDrive}
            onChange={(e) => setSelectedDrive(Number(e.target.value))}
            className="flex-1"
          />
          <span className="font-mono text-slate-200 w-8 text-right">#{selectedDrive + 1}</span>
        </div>

        {/* External / Transparent / Cutaway / Exploded buttons */}
        <div className="grid grid-cols-4 gap-1">
          {([
            ['external', UI.gbExternal],
            ['transparent', UI.gbTransparent],
            ['section', UI.gbSection],
            ['exploded', UI.gbExploded],
          ] as [GearboxViewMode, typeof UI.gbExternal][]).map(([mode, lbl]) => (
            <button
              key={mode}
              onClick={() => setGearboxView(mode)}
              className={`py-1 rounded text-[10px] ${
                gearboxView === mode ? 'bg-orange-500 text-slate-950 font-semibold' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {t(lbl, lang)}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-2 text-[10px] text-slate-300 cursor-pointer">
          <input type="checkbox" checked={gearboxSlowMo} onChange={(e) => setGearboxSlowMo(e.target.checked)} />
          <span>{t(UI.gbSlowMo, lang)}</span>
        </label>

        {/* Stage-by-stage true speed, torque and mesh frequency table */}
        <div className="overflow-x-auto">
          <table className="w-full text-[10px] font-mono border-collapse">
            <thead>
              <tr className="text-slate-400 border-b border-slate-700">
                <th className="text-left py-1">Stg</th>
                <th className="text-right">i</th>
                <th className="text-right">Out rpm</th>
                <th className="text-right">Out Nm</th>
                <th className="text-right">Mesh Hz</th>
              </tr>
            </thead>
            <tbody>
              {gb.stages.map((st) => (
                <tr key={st.index} className="border-b border-slate-800/80 text-slate-200">
                  <td className="py-1 capitalize">{st.kind === 'bevel' ? 'Bevel' : st.kind === 'planetary' ? `Plan ${st.index}` : `Hel ${st.index}`}</td>
                  <td className="text-right">{st.ratio.toFixed(2)}</td>
                  <td className="text-right text-sky-300">{st.outRpm.toFixed(2)}</td>
                  <td className="text-right text-orange-300">{st.outTorqueNm.toFixed(0)}</td>
                  <td className="text-right text-amber-300">{st.meshHz.toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {d && (
          <div className="grid grid-cols-2 gap-1 text-[10px] font-mono pt-1 text-slate-300">
            <span>Motor: {d.motorRpm.toFixed(1)} rpm</span>
            <span className="text-right">Torque: {d.motorTorqueNm.toFixed(2)} Nm</span>
            <span>Roll: {d.rollRpm.toFixed(3)} rpm</span>
            <span className="text-right">Oil: {d.oilC.toFixed(1)} °C</span>
          </div>
        )}
      </div>
    </div>
  )
}

function CalculatorsTab() {
  const lang = useSimStore((s) => s.lang)
  const ctx = useSimStore((s) => s.ctx)
  const tick = useSimStore((s) => s.tick)
  const sim = useSimStore.getState().sim
  void tick

  const d = design(ctx.cfg, Math.max(0.01, sim.speed || ctx.cfg.castSpeed))
  const c = ctx.cfg

  return (
    <div className="space-y-2.5 text-[11px]">
      <div className="p-2 rounded bg-amber-950/40 border border-amber-700/50 text-[10px] text-amber-200">
        {t(UI.calcNotice, lang)}
      </div>

      <CalcCard title={lang === 'de' ? '22. Produktionsrechner' : '22. Production Calculator'}>
        <Row k={lang === 'de' ? 'Durchsatz' : 'Throughput'} v={`${d.throughputTMin.toFixed(3)} t/min · ${d.throughputTH.toFixed(1)} t/h`} />
        <Row k={lang === 'de' ? 'Pfannengießzeit' : 'Ladle Casting Time'} v={`${d.ladleTimeMin.toFixed(1)} min`} />
        <Row k={lang === 'de' ? 'Verteiler-Pufferzeit' : 'Tundish Buffer Time'} v={`${d.bufferTimeMin.toFixed(2)} min`} />
        <Row k={lang === 'de' ? 'Brammenmasse' : 'Slab Mass'} v={`${d.slabMassT.toFixed(2)} t`} />
        <Row k={lang === 'de' ? 'Schnittintervall' : 'Cutting Interval'} v={`${d.cutIntervalMin.toFixed(2)} min`} />
      </CalcCard>

      <CalcCard title={lang === 'de' ? '23. Erstarrungs- & Richtrechner' : '23. Solidification & Straightening'}>
        <Row k={lang === 'de' ? 'Erstarrungszeit' : 'Solidification Time'} v={`${d.solidTimeMin.toFixed(2)} min`} />
        <Row k={lang === 'de' ? 'Metallurgische Länge' : 'Metallurgical Length'} v={`${d.metLengthM.toFixed(2)} m`} warn={d.metLengthM > c.supportedLengthM} />
        <Row k={lang === 'de' ? 'Max. Geschwindigkeit' : 'Max Casting Speed'} v={`${d.maxSpeed.toFixed(3)} m/min`} />
        <Row k={lang === 'de' ? 'Schale Kokillenaustritt' : 'Shell @ Mould Exit'} v={`${d.shellAtMouldExitMm.toFixed(1)} mm`} />
        <Row k={lang === 'de' ? 'Bogenlänge / Bogenende' : 'Arc Length / Arc End'} v={`${d.arcLengthM.toFixed(2)} m / ${d.arcEndS.toFixed(2)} m`} />
        <Row k={lang === 'de' ? 'Schale beim Richten' : 'Shell @ Straightener'} v={`${d.shellAtStraightenerMm.toFixed(1)} mm`} />
        <Row k={lang === 'de' ? 'Richtdehnung (1-Punkt)' : 'Straightening Strain (1-pt)'} v={`${d.strainPct.toFixed(3)} %`} />
        <Row k={lang === 'de' ? 'Liquidus / Überhitzung' : 'Liquidus / Superheat'} v={`${d.liquidusC.toFixed(1)} °C / ${d.superheatK.toFixed(1)} K`} />
        <div className="text-[9px] text-slate-400 pt-1">
          {lang === 'de'
            ? 'Hinweis: Reale Anlagen nutzen Mehrpunkt-Richten und detaillierte Wärmemodelle.'
            : 'Note: Real machines use multi-point straightening and detailed 2D/3D heat models.'}
        </div>
      </CalcCard>

      <CalcCard title={lang === 'de' ? '24. Kokille, Oszillation, Druck & Ausguss' : '24. Mould, Oscillation, Pressure & Nozzle'}>
        <Row k={lang === 'de' ? 'Kokillenfläche / Wärme' : 'Mould Area / Heat'} v={`${d.mouldAreaM2.toFixed(3)} m² / ${d.mouldHeatMW.toFixed(3)} MW`} />
        <Row k={lang === 'de' ? 'Wasser-Erwärmung ΔT' : 'Water Temp Rise ΔT'} v={`${d.mouldWaterRiseK.toFixed(2)} K`} />
        <Row k={lang === 'de' ? 'Max. Oszillationsgeschw.' : 'Max Osc. Speed'} v={`${d.oscVmaxMMin.toFixed(3)} m/min`} />
        <Row
          k={lang === 'de' ? 'Negativ-Strip-Zeit' : 'Negative Strip Time'}
          v={d.nstS !== null ? `${d.nstS.toFixed(3)} s` : t(UI.noNegativeStrip, lang)}
          warn={d.nstS === null}
        />
        <Row k={lang === 'de' ? 'Markenabstand / Zyklus' : 'Mark Pitch / Cycle'} v={`${d.markPitchMm.toFixed(2)} mm / ${d.oscCycleS.toFixed(3)} s`} />
        <Row k={lang === 'de' ? 'Ferrostat. Druck (0,8 / 12,5 m)' : 'Ferrostatic P (mould / bottom)'} v={`${d.ferroMouldExitBar.toFixed(3)} / ${d.ferroBottomBar.toFixed(3)} bar`} />
        <Row k={lang === 'de' ? 'Kraft Rollenpaar / Segment' : 'Roll Pair / Segment Force'} v={`${d.rollPairForceKN.toFixed(0)} / ${d.segmentForceKN.toFixed(0)} kN`} />
        <Row k={lang === 'de' ? 'Zylinderdruck (4 × Ø200)' : 'Cylinder Pressure (4×200)'} v={`${d.cylinderBar.toFixed(1)} bar`} />
        <Row k={lang === 'de' ? 'Spritzwasser gesamt' : 'Spray Water Flow'} v={`${d.sprayWaterM3h.toFixed(0)} m³/h`} />
        <Row k={lang === 'de' ? 'Ausguss Q / Ø äquiv.' : 'Nozzle Q / Equiv. Ø'} v={`${d.nozzleFlowLs.toFixed(2)} L/s · Ø ${d.nozzleDiameterMm.toFixed(1)} mm`} />
      </CalcCard>

      <CalcCard title={lang === 'de' ? '25. Treibrollen-Antriebsrechner' : '25. Withdrawal Drive Calculator'}>
        <Row k={lang === 'de' ? 'Rollendrehzahl / i' : 'Roll Speed / Total Ratio'} v={`${d.rollRpm.toFixed(3)} rpm · i = ${d.gearRatio.toFixed(1)}`} />
        <Row k={lang === 'de' ? 'Motordrehzahl' : 'Motor Speed'} v={`${d.motorRpm.toFixed(1)} rpm`} />
        <Row k={lang === 'de' ? 'Kraft / Moment je Rolle' : 'Force / Torque per Roll'} v={`${d.forcePerRollKN.toFixed(1)} kN · ${d.rollTorqueKNm.toFixed(2)} kNm`} />
        <Row k={lang === 'de' ? 'Motormoment / Leistung' : 'Motor Torque / Power'} v={`${d.motorTorqueNm.toFixed(2)} Nm · ${d.motorPowerKW.toFixed(3)} kW`} />
        <Row k={lang === 'de' ? 'Nennmoment / Reserve' : 'Rated Torque / Reserve'} v={`${d.ratedTorqueNm.toFixed(1)} Nm · ${d.reserve.toFixed(2)}×`} />
        <Row k={lang === 'de' ? 'Geschw. bei Nenndrehzahl' : 'Speed @ Rated Motor rpm'} v={`${d.speedAtRatedRpm.toFixed(2)} m/min`} />
        <Row k={lang === 'de' ? 'Schneidzeit / Mitfahrweg' : 'Cut Time / Carriage Travel'} v={`${d.cutTimeMin.toFixed(2)} min / ${d.cutterTravelM.toFixed(2)} m`} />
        <Row k={lang === 'de' ? 'Turm-Kippmoment / 180°' : 'Turret Moment / 180°'} v={`${d.overturningMNm.toFixed(2)} MNm / ${d.turretHalfTurnS.toFixed(0)} s`} />
      </CalcCard>

      <CalcCard title={lang === 'de' ? '33. Wärmebilanz' : '33. Thermal Energy Balance'}>
        <Row k={lang === 'de' ? 'Spez. abzuführende Wärme' : 'Specific Heat to Remove'} v={`${d.specificHeatKJkg.toFixed(1)} kJ/kg`} />
        <Row k={lang === 'de' ? 'Gesamte Kühlleistung' : 'Total Heat Removal'} v={`${d.heatFlowMW.toFixed(1)} MW`} />
        <Row k={lang === 'de' ? 'Anteil Kokille' : 'Mould Heat Share'} v={`${(d.mouldShare * 100).toFixed(1)} % (${d.mouldHeatMW.toFixed(2)} MW)`} />
      </CalcCard>
    </div>
  )
}

function CalcCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="p-2.5 rounded bg-[#1a212e] border border-slate-800 space-y-1">
      <div className="text-[11px] font-semibold text-orange-300 mb-1">{title}</div>
      {children}
    </div>
  )
}

function Row({ k, v, warn = false }: { k: string; v: string; warn?: boolean }) {
  return (
    <div className="flex justify-between gap-2 text-[10px]">
      <span className="text-slate-400">{k}</span>
      <span className={`font-mono text-right ${warn ? 'text-red-400 font-semibold' : 'text-slate-100'}`}>{v}</span>
    </div>
  )
}

function HmiTab() {
  const lang = useSimStore((s) => s.lang)
  const tick = useSimStore((s) => s.tick)
  const runCommand = useSimStore((s) => s.runCommand)
  const triggerLadleChange = useSimStore((s) => s.triggerLadleChange)
  const setZoneMult = useSimStore((s) => s.setZoneMult)
  const updateLiveConfig = useSimStore((s) => s.updateLiveConfig)
  const ctx = useSimStore((s) => s.ctx)
  const sim = useSimStore.getState().sim
  void tick

  return (
    <div className="space-y-3 text-[11px]">
      {/* Operating State Sequence Controls (Section 26) */}
      <div className="p-2.5 rounded bg-[#1a212e] border border-slate-800 space-y-2">
        <div className="flex justify-between items-center">
          <span className="font-semibold text-orange-300">{lang === 'de' ? 'Betriebsführung (Lehrlogik)' : 'Operating Sequence (Teaching)'}</span>
          <span className="font-mono text-[10px] text-emerald-300">{t(OP_STATE_LABELS[sim.op], lang)}</span>
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          <button onClick={() => runCommand('toReady')} className="py-1 px-2 rounded bg-slate-800 hover:bg-slate-700 text-slate-100 text-[10px]">
            1. {lang === 'de' ? 'Bereit melden' : 'Set Ready'}
          </button>
          <button onClick={() => runCommand('startSequence')} className="py-1 px-2 rounded bg-emerald-700 hover:bg-emerald-600 text-white text-[10px]">
            2. {lang === 'de' ? 'Angießen starten' : 'Start Sequence'}
          </button>
          <button onClick={triggerLadleChange} className="py-1 px-2 rounded bg-sky-700 hover:bg-sky-600 text-white text-[10px]">
            {t(UI.ladleChangeBtn, lang)}
          </button>
          <button onClick={() => runCommand('endCast')} className="py-1 px-2 rounded bg-amber-700 hover:bg-amber-600 text-white text-[10px]">
            {lang === 'de' ? 'Gießende' : 'End Cast'}
          </button>
          <button onClick={() => runCommand('estop')} className="py-1 px-2 rounded bg-red-700 hover:bg-red-600 text-white font-semibold text-[10px]">
            {lang === 'de' ? 'NOT-HALT' : 'E-STOP'}
          </button>
          <button onClick={() => runCommand('reset')} className="py-1 px-2 rounded bg-slate-700 hover:bg-slate-600 text-slate-100 text-[10px]">
            {lang === 'de' ? 'Not-Halt Reset' : 'Reset E-Stop'}
          </button>
        </div>

        {/* Live Casting Speed Target Slider */}
        <div className="pt-1">
          <div className="flex justify-between text-[10px] text-slate-300">
            <span>{lang === 'de' ? 'Soll-Gießgeschwindigkeit' : 'Target Casting Speed'}</span>
            <span className="font-mono text-orange-300">{ctx.cfg.castSpeed.toFixed(2)} m/min</span>
          </div>
          <input
            type="range"
            min={0.3}
            max={ctx.cfg.type === 'E' ? 6.2 : ctx.cfg.type === 'B' ? 4.2 : 2.1}
            step={0.05}
            value={ctx.cfg.castSpeed}
            onChange={(e) => updateLiveConfig({ castSpeed: Number(e.target.value) })}
            className="w-full"
          />
        </div>
      </div>

      {/* Live Mould Thermocouple 3x10 Matrix (Section 27 & 28 Breakout teaching!) */}
      <div className="p-2.5 rounded bg-[#1a212e] border border-slate-800 space-y-1.5">
        <div className="flex justify-between text-[10px]">
          <span className="font-semibold text-sky-300">{lang === 'de' ? 'Kokillen-Thermoelemente (3×10)' : 'Mould Thermocouples (3×10)'}</span>
          <span className={`font-mono ${sim.sticker.active ? 'text-red-400 font-bold' : 'text-slate-400'}`}>
            {sim.sticker.detected ? 'STICKER DETECTED' : sim.sticker.active ? 'HOT WAVE' : 'NORMAL'}
          </span>
        </div>
        <div className="grid grid-cols-10 gap-0.5">
          {Array.from({ length: 30 }).map((_, i) => {
            const temp = sim.thermocouples[i] ?? 120
            const hot = temp > 165
            const warm = temp > 145
            return (
              <div
                key={i}
                title={`${temp.toFixed(0)} °C`}
                className={`h-4 rounded-sm flex items-center justify-center text-[8px] font-mono ${
                  hot ? 'bg-red-500 text-white' : warm ? 'bg-orange-500/80 text-slate-950' : 'bg-sky-900/70 text-sky-200'
                }`}
              >
                {temp.toFixed(0)}
              </div>
            )
          })}
        </div>
      </div>

      {/* Spray Cooling Zones: Separate Inner & Outer Controls (Section 15) */}
      <div className="p-2.5 rounded bg-[#1a212e] border border-slate-800 space-y-2">
        <div className="text-[11px] font-semibold text-sky-300">
          {lang === 'de' ? 'Sekundärkühlung (Innen- / Außenbogen)' : 'Spray Cooling Zones (Inner / Outer)'}
        </div>
        {sim.zones
          .filter((z) => z.id.startsWith('z'))
          .map((z, idx) => {
            const zi = idx + 1
            return (
              <div key={z.id} className="p-1.5 rounded bg-[#111620] border border-slate-800 space-y-1 text-[10px]">
                <div className="flex justify-between font-mono">
                  <span className="text-sky-300 uppercase">{z.id}</span>
                  <span className="text-slate-300">{z.flowM3h.toFixed(1)} m³/h · T<sub>s</sub> {z.surfaceC.toFixed(0)} °C · Corner {z.cornerC.toFixed(0)} °C</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <label className="flex items-center gap-1">
                    <span className="text-slate-400">In</span>
                    <input
                      type="range"
                      min={0.3}
                      max={1.7}
                      step={0.1}
                      value={z.innerMult}
                      onChange={(e) => setZoneMult(zi, 'inner', Number(e.target.value))}
                      className="w-full"
                    />
                  </label>
                  <label className="flex items-center gap-1">
                    <span className="text-slate-400">Out</span>
                    <input
                      type="range"
                      min={0.3}
                      max={1.7}
                      step={0.1}
                      value={z.outerMult}
                      onChange={(e) => setZoneMult(zi, 'outer', Number(e.target.value))}
                      className="w-full"
                    />
                  </label>
                </div>
              </div>
            )
          })}
      </div>
    </div>
  )
}

function MonitoringTab() {
  const lang = useSimStore((s) => s.lang)
  const ctx = useSimStore((s) => s.ctx)
  const tick = useSimStore((s) => s.tick)
  const selectedDrive = useSimStore((s) => s.selectedDrive)
  const setSelectedDrive = useSimStore((s) => s.setSelectedDrive)
  const sim = useSimStore.getState().sim
  void tick

  const mon = computeMonitoring(sim, ctx, selectedDrive)
  const driveBars = sim.drives.map((d) => ({
    name: `D${d.index + 1}`,
    torque: Math.round(d.motorTorqueNm * 10) / 10,
    failed: d.failed,
    hot: d.oilC > 80,
  }))

  return (
    <div className="space-y-3 text-[11px]">
      <div className="p-2 rounded bg-amber-950/40 border border-amber-700/50 text-[10px] text-amber-200">
        {t(UI.monitoringNotice, lang)}
      </div>

      {/* KPI health strip */}
      <div className="grid grid-cols-3 gap-1.5 font-mono text-center">
        <div className="p-1.5 rounded bg-[#1a212e] border border-slate-800">
          <div className="text-[9px] text-slate-400">RMS mm/s</div>
          <div className={`text-xs font-bold ${mon.rmsMmS > 4.5 ? 'text-red-400' : 'text-emerald-300'}`}>{mon.rmsMmS.toFixed(2)}</div>
        </div>
        <div className="p-1.5 rounded bg-[#1a212e] border border-slate-800">
          <div className="text-[9px] text-slate-400">{lang === 'de' ? 'Öl °C / Fe ppm' : 'Oil °C / Fe ppm'}</div>
          <div className={`text-xs font-bold ${mon.oilTempC > 80 ? 'text-red-400' : 'text-amber-300'}`}>{mon.oilTempC}° / {mon.ironPpm}</div>
        </div>
        <div className="p-1.5 rounded bg-[#1a212e] border border-slate-800">
          <div className="text-[9px] text-slate-400">{lang === 'de' ? 'Zustand' : 'Health'}</div>
          <div className={`text-xs font-bold ${mon.bearingHealthPct < 70 ? 'text-red-400' : 'text-emerald-300'}`}>{mon.bearingHealthPct} %</div>
        </div>
      </div>

      {/* All Drives Torque Distribution (Load Sharing) */}
      <div className="p-2 rounded bg-[#1a212e] border border-slate-800">
        <div className="flex justify-between text-[10px] mb-1">
          <span className="font-semibold text-orange-300">{lang === 'de' ? 'Motormomente aller Antriebe (Nm)' : 'All Drives Motor Torque (Nm)'}</span>
          <span className="font-mono text-slate-400">{lang === 'de' ? 'Antrieb' : 'Drive'} #{selectedDrive + 1}</span>
        </div>
        <div className="h-28 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={driveBars} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
              <CartesianGrid strokeDasharray="2 2" stroke="#1e293b" />
              <XAxis dataKey="name" tick={{ fontSize: 8, fill: '#94a3b8' }} interval={1} />
              <YAxis tick={{ fontSize: 9, fill: '#94a3b8' }} />
              <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', fontSize: 10 }} />
              <Bar dataKey="torque" isAnimationActive={false} onClick={(_, idx) => setSelectedDrive(idx)}>
                {driveBars.map((entry, idx) => (
                  <Cell
                    key={idx}
                    fill={entry.failed ? '#ef4444' : idx === selectedDrive ? '#38bdf8' : entry.hot ? '#f59e0b' : '#f97316'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Vibration Time Waveform */}
      <div className="p-2 rounded bg-[#1a212e] border border-slate-800">
        <div className="text-[10px] font-semibold text-sky-300 mb-1">
          {lang === 'de' ? `Schwingungs-Zeitsignal (g) — Antrieb #${selectedDrive + 1}` : `Vibration Waveform (g) — Drive #${selectedDrive + 1}`}
        </div>
        <div className="h-24 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={mon.waveform} margin={{ top: 4, right: 6, left: -26, bottom: 0 }}>
              <CartesianGrid strokeDasharray="2 2" stroke="#1e293b" />
              <XAxis dataKey="tMs" tick={{ fontSize: 8, fill: '#94a3b8' }} />
              <YAxis tick={{ fontSize: 8, fill: '#94a3b8' }} domain={[-4, 4]} />
              <Line type="monotone" dataKey="accelG" stroke="#38bdf8" dot={false} strokeWidth={1.3} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* FFT Frequency Spectrum with Motor, Bevel & Planetary Mesh Markers */}
      <div className="p-2 rounded bg-[#1a212e] border border-slate-800">
        <div className="text-[10px] font-semibold text-amber-300 mb-1">
          {lang === 'de' ? 'FFT-Spektrum (Hz) — 1× Motor · Kegelrad · Planet 1/2/3' : 'FFT Spectrum (Hz) — 1× Motor · Bevel · Planet 1/2/3 Mesh'}
        </div>
        <div className="h-28 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={mon.fft} margin={{ top: 4, right: 6, left: -26, bottom: 0 }}>
              <CartesianGrid strokeDasharray="2 2" stroke="#1e293b" />
              <XAxis dataKey="hz" type="number" domain={[0, 'dataMax']} tick={{ fontSize: 8, fill: '#94a3b8' }} />
              <YAxis tick={{ fontSize: 8, fill: '#94a3b8' }} />
              <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', fontSize: 10 }} />
              <ReferenceLine x={mon.motorHz} stroke="#22c55e" strokeDasharray="3 3" />
              <ReferenceLine x={mon.bevelMeshHz} stroke="#f97316" strokeDasharray="3 3" />
              <ReferenceLine x={mon.planet1MeshHz} stroke="#ef4444" strokeDasharray="3 3" />
              <Line type="monotone" dataKey="amp" stroke="#f59e0b" dot={false} strokeWidth={1.5} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="grid grid-cols-2 gap-1 text-[9px] font-mono text-slate-300 mt-1">
          <span className="text-emerald-400">Motor 1×: {mon.motorHz.toFixed(1)} Hz</span>
          <span className="text-orange-400">Bevel mesh: {mon.bevelMeshHz.toFixed(1)} Hz</span>
          <span className="text-red-400">Planet 1: {mon.planet1MeshHz.toFixed(1)} Hz</span>
          <span className="text-sky-300">Planet 2/3: {mon.planet2MeshHz.toFixed(1)} / {mon.planet3MeshHz.toFixed(2)} Hz</span>
        </div>
      </div>

      {/* Oil Wear Particle Trend & Low-Speed Bearing Explanation */}
      <div className="p-2 rounded bg-[#1a212e] border border-slate-800 space-y-1.5">
        <div className="text-[10px] font-semibold text-amber-300">
          {lang === 'de' ? 'Öl-Verschleißpartikel (Fe ppm, 240 h)' : 'Oil Wear Particle Trend (Fe ppm, 240 h)'}
        </div>
        <div className="h-20 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={mon.oilTrend} margin={{ top: 4, right: 6, left: -24, bottom: 0 }}>
              <XAxis dataKey="hours" tick={{ fontSize: 8, fill: '#94a3b8' }} />
              <YAxis tick={{ fontSize: 8, fill: '#94a3b8' }} />
              <Line type="monotone" dataKey="ironPpm" stroke="#fbbf24" strokeWidth={1.6} dot={{ r: 2 }} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <p className="text-[10px] text-slate-400 leading-relaxed">
          {lang === 'de'
            ? 'Warum langsam laufende Lager (~1,5 min⁻¹) per Schwingung schwer zu überwachen sind: Die Stoßenergie ist extrem gering und geht im Hallenrauschen unter. Ölpartikelanalyse, Temperatur und Hüllkurven-Demodulation sind daher entscheidend.'
            : 'Why low-speed bearings (~1.5 rpm) are difficult to monitor by vibration: impact energy is tiny and easily buried in plant noise. Oil particle trending, temperature, and envelope analysis are therefore essential.'}
        </p>
      </div>
    </div>
  )
}

function QualityTab() {
  const lang = useSimStore((s) => s.lang)
  const selectedDefect = useSimStore((s) => s.selectedDefect)
  const setSelectedDefect = useSimStore((s) => s.setSelectedDefect)
  const setInspectionMode = useSimStore((s) => s.setInspectionMode)
  const setCameraPreset = useSimStore((s) => s.setCameraPreset)

  const defects = Object.keys(DEFECT_INFO) as DefectId[]
  const cur = DEFECT_INFO[selectedDefect]

  return (
    <div className="space-y-3 text-[11px]">
      <div className="p-2 rounded bg-amber-950/40 border border-amber-700/50 text-[10px] text-amber-200">
        {t(UI.qualityNotice, lang)}
      </div>

      <button
        onClick={() => {
          setInspectionMode('slabQuality')
          setCameraPreset('torch')
        }}
        className="w-full py-1.5 rounded bg-orange-500/20 border border-orange-500/60 text-orange-300 font-medium text-[11px] hover:bg-orange-500/30"
      >
        {lang === 'de' ? '3D-Brammenmuster im Sichtfeld fokussieren' : 'Show 3D Slab Defect Section in Viewport'}
      </button>

      <div className="space-y-1">
        {defects.map((id) => (
          <button
            key={id}
            onClick={() => {
              setSelectedDefect(id)
              setInspectionMode('slabQuality')
            }}
            className={`w-full text-left px-2.5 py-1.5 rounded border text-[11px] transition ${
              selectedDefect === id
                ? 'bg-orange-500/20 border-orange-500 text-orange-200 font-semibold'
                : 'bg-[#181f2b] border-slate-800 text-slate-300 hover:border-slate-600'
            }`}
          >
            {t(DEFECT_INFO[id].name, lang)}
          </button>
        ))}
      </div>

      <div className="p-2.5 rounded bg-[#1a212e] border border-slate-800 space-y-1.5 text-[11px] leading-relaxed">
        <div className="font-semibold text-orange-300">{t(cur.name, lang)}</div>
        <p><b className="text-slate-100">{lang === 'de' ? 'Erscheinung: ' : 'Appearance: '}</b><span className="text-slate-300">{t(cur.appearance, lang)}</span></p>
        <p><b className="text-slate-100">{lang === 'de' ? 'Mögliche Ursache: ' : 'Possible Cause: '}</b><span className="text-slate-300">{t(cur.cause, lang)}</span></p>
        <p><b className="text-slate-100">{lang === 'de' ? 'Einfluss-Einstellung: ' : 'Influencing Machine Setting: '}</b><span className="text-sky-300">{t(cur.setting, lang)}</span></p>
      </div>
    </div>
  )
}

function MaintenanceTab() {
  const lang = useSimStore((s) => s.lang)
  const setInspectionMode = useSimStore((s) => s.setInspectionMode)

  return (
    <div className="space-y-2.5 text-[11px]">
      <div className="p-2.5 rounded bg-red-950/45 border border-red-700/60 text-[10px] text-red-200 leading-relaxed">
        {t(UI.maintenanceNotice, lang)}
      </div>

      <button
        onClick={() => setInspectionMode('maintenance')}
        className="w-full py-1.5 rounded bg-sky-500/20 border border-sky-500/60 text-sky-300 font-medium text-[11px] hover:bg-sky-500/30"
      >
        {lang === 'de' ? 'Wartungs-Anatomie in 3D hervorheben' : 'Highlight Maintenance Anatomy in 3D'}
      </button>

      {MAINTENANCE_TOPICS.map((topic) => (
        <div key={topic.id} className="p-2.5 rounded bg-[#1a212e] border border-slate-800 space-y-1">
          <div className="font-semibold text-orange-300">{t(topic.title, lang)}</div>
          <p className="text-[10px] text-slate-300 leading-relaxed">{t(topic.summary, lang)}</p>
          <p className="text-[10px] text-sky-300/90 leading-relaxed">
            <b>{lang === 'de' ? 'Prüfpunkte: ' : 'Key Checks: '}</b>{t(topic.keyChecks, lang)}
          </p>
        </div>
      ))}
    </div>
  )
}

function AboutTab() {
  const lang = useSimStore((s) => s.lang)
  return (
    <div className="space-y-3 text-[11px] text-slate-300 leading-relaxed">
      <div className="p-3 rounded bg-[#1a212e] border border-slate-800 space-y-2">
        <div className="text-sm font-semibold text-slate-100">{t(UI.appTitle, lang)}</div>
        <p>
          {lang === 'de'
            ? 'Interaktiver, browserbasierter 3D-Lern-Simulator einer Bogen-Brammen-Stranggießanlage mit Schwerpunkt auf Treibrollen-Antrieben, Kegel-Planetengetrieben, Erstarrung, Kühlung, Störungssimulation und Zustandsüberwachung.'
            : 'Interactive browser-based 3D educational simulator of a curved slab continuous casting machine with special focus on withdrawal drives, bevel-planetary gearboxes, solidification, spray cooling, fault simulation, and condition monitoring.'}
        </p>
        <div className="p-2 rounded bg-amber-950/40 border border-amber-700/60 text-amber-200 text-[10px]">
          {t(UI.notice, lang)}
        </div>
        <p className="text-[10px] text-slate-400">
          {lang === 'de'
            ? 'Alle Bauteilnamen sind herstellerneutral. Fachquellen und Annahmen sind getrennt in SOURCES.md und SIMULATION_ASSUMPTIONS.md dokumentiert.'
            : 'All component labels are generic with no OEM logos. Public technical references and assumptions are separated in SOURCES.md and SIMULATION_ASSUMPTIONS.md.'}
        </p>
        <div className="pt-2 border-t border-slate-700/70 text-[11px] text-slate-400 font-normal">
          {t(UI.authorCredit, lang)}
        </div>
      </div>
    </div>
  )
}
