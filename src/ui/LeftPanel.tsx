/**
 * Left Panel:
 * 1. Machine Tree & Transparency / Section / Oscillation controls
 * 2. Configurator (all inputs, compatibility checks, sales inquiry checklist, JSON export/import)
 * 3. Engineering Academy (all 28 bilingual lessons + interactive quizzes + 30-term EN/DE glossary)
 * 4. Fault Simulator (all 17 faults with full causes, symptoms, trends, effects & virtual protection)
 */
import { useMemo, useRef, useState } from 'react'
import { AlertTriangle, BookOpen, CheckCircle2, Download, Layers, Search, ShieldAlert, Sliders, Upload, XCircle } from 'lucide-react'
import { useSimStore, type LeftTab } from '../store/useSimStore'
import { COMPONENTS } from '../sim/components'
import {
  CASTER_TYPES,
  checkCompatibility,
  defaultConfig,
  STEEL_GRADES,
  type CasterConfig,
  type CasterTypeId,
  type FlowControl,
  type GearboxType,
  type OscillatorType,
} from '../sim/config'
import { design } from '../sim/calc/design'
import { FAULTS } from '../sim/faults'
import { exportSimulationJson, importSimulationJson } from '../sim/io'
import {
  CASTER_TYPE_INFO,
  COMPAT_LABELS,
  COMPONENT_INFO,
  FAULT_INFO,
  fmt,
  SALES_CHECKLIST,
  t,
  UI,
} from '../i18n/translations'
import { LESSONS } from '../i18n/lessons'
import { GLOSSARY } from '../i18n/glossary'

export function LeftPanel() {
  const leftOpen = useSimStore((s) => s.leftOpen)
  const leftTab = useSimStore((s) => s.leftTab)
  const setLeftTab = useSimStore((s) => s.setLeftTab)
  const lang = useSimStore((s) => s.lang)

  if (!leftOpen) return null

  const tabs: { id: LeftTab; label: string; icon: React.ReactNode }[] = [
    { id: 'tree', label: t(UI.tabTree, lang), icon: <Layers className="w-3.5 h-3.5" /> },
    { id: 'config', label: t(UI.tabConfig, lang), icon: <Sliders className="w-3.5 h-3.5" /> },
    { id: 'lessons', label: t(UI.tabLessons, lang), icon: <BookOpen className="w-3.5 h-3.5" /> },
    { id: 'faults', label: t(UI.tabFaults, lang), icon: <AlertTriangle className="w-3.5 h-3.5" /> },
  ]

  return (
    <aside className="w-72 xl:w-80 bg-[#141922] border-r border-slate-800 flex flex-col shrink-0 overflow-hidden z-10">
      <div className="grid grid-cols-4 border-b border-slate-800 bg-[#10141c]">
        {tabs.map((tb) => (
          <button
            key={tb.id}
            onClick={() => setLeftTab(tb.id)}
            className={`py-2 px-1 flex flex-col items-center gap-0.5 text-[10px] border-b-2 transition ${
              leftTab === tb.id
                ? 'border-orange-500 text-orange-300 bg-[#18202c]'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            {tb.icon}
            <span className="truncate">{tb.label}</span>
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-2.5 space-y-3 text-xs">
        {leftTab === 'tree' && <MachineTreeTab />}
        {leftTab === 'config' && <ConfiguratorTab />}
        {leftTab === 'lessons' && <AcademyTab />}
        {leftTab === 'faults' && <FaultsTab />}
      </div>
    </aside>
  )
}

function MachineTreeTab() {
  const lang = useSimStore((s) => s.lang)
  const ctx = useSimStore((s) => s.ctx)
  const selected = useSimStore((s) => s.selectedComponent)
  const selectComponent = useSimStore((s) => s.selectComponent)
  const searchQuery = useSimStore((s) => s.searchQuery)
  const setSearchQuery = useSimStore((s) => s.setSearchQuery)
  const globalT = useSimStore((s) => s.globalTransparency)
  const setGlobalT = useSimStore((s) => s.setGlobalTransparency)
  const compT = useSimStore((s) => s.componentTransparency)
  const setCompT = useSimStore((s) => s.setComponentTransparency)
  const shellT = useSimStore((s) => s.strandShellTransparency)
  const setShellT = useSimStore((s) => s.setStrandShellTransparency)
  const inspectionMode = useSimStore((s) => s.inspectionMode)
  const sectionS = useSimStore((s) => s.sectionS)
  const setSectionS = useSimStore((s) => s.setSectionS)
  const explodeFactor = useSimStore((s) => s.explodeFactor)
  const setExplodeFactor = useSimStore((s) => s.setExplodeFactor)
  const oscExaggerated = useSimStore((s) => s.oscExaggerated)
  const setOscExaggerated = useSimStore((s) => s.setOscExaggerated)

  const q = searchQuery.trim().toLowerCase()
  const filtered = COMPONENTS.filter(
    (c) =>
      !q ||
      COMPONENT_INFO[c.id].name.en.toLowerCase().includes(q) ||
      COMPONENT_INFO[c.id].name.de.toLowerCase().includes(q),
  )

  return (
    <div className="space-y-3">
      {/* Search box */}
      <div className="relative">
        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2 top-2" />
        <input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={t(UI.searchPlaceholder, lang)}
          className="w-full pl-7 pr-2 py-1.5 rounded bg-[#0d1118] border border-slate-700 text-xs text-slate-100 outline-none focus:border-orange-500"
        />
      </div>

      {/* Transparency & Section Sliders (Section 8) */}
      <div className="p-2.5 rounded bg-[#1a212e] border border-slate-800 space-y-2">
        <div className="text-[11px] font-semibold text-sky-300 uppercase tracking-wide">
          {t(UI.transparentView, lang)} & Cutaways
        </div>
        <div>
          <div className="flex justify-between text-[11px] text-slate-300">
            <span>{t(UI.globalTransparency, lang)}</span>
            <span className="font-mono">{globalT} %</span>
          </div>
          <input type="range" min={0} max={100} value={globalT} onChange={(e) => setGlobalT(Number(e.target.value))} className="w-full" />
        </div>
        <div>
          <div className="flex justify-between text-[11px] text-slate-300">
            <span>{t(UI.selectedTransparency, lang)}</span>
            <span className="font-mono">{compT[selected] ?? globalT} %</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={compT[selected] ?? globalT}
            onChange={(e) => setCompT(selected, Number(e.target.value))}
            className="w-full"
          />
        </div>
        <div>
          <div className="flex justify-between text-[11px] text-slate-300">
            <span>{t(UI.shellTransparency, lang)}</span>
            <span className="font-mono">{shellT} %</span>
          </div>
          <input type="range" min={0} max={90} value={shellT} onChange={(e) => setShellT(Number(e.target.value))} className="w-full" />
        </div>

        {inspectionMode === 'crossSection' && (
          <div>
            <div className="flex justify-between text-[11px] text-sky-300">
              <span>{t(UI.crossSectionPos, lang)}</span>
              <span className="font-mono">{sectionS.toFixed(1)} m</span>
            </div>
            <input
              type="range"
              min={0.4}
              max={ctx.cfg.supportedLengthM + 4}
              step={0.2}
              value={sectionS}
              onChange={(e) => setSectionS(Number(e.target.value))}
              className="w-full"
            />
          </div>
        )}

        {(inspectionMode === 'explodedMould' || inspectionMode === 'explodedSegment' || inspectionMode === 'explodedGearbox') && (
          <div>
            <div className="flex justify-between text-[11px] text-orange-300">
              <span>{t(UI.explodeAmount, lang)}</span>
              <span className="font-mono">{Math.round(explodeFactor * 100)} %</span>
            </div>
            <input type="range" min={0} max={1} step={0.05} value={explodeFactor} onChange={(e) => setExplodeFactor(Number(e.target.value))} className="w-full" />
          </div>
        )}

        <label className="flex items-center gap-2 text-[11px] text-slate-300 pt-1 cursor-pointer">
          <input type="checkbox" checked={oscExaggerated} onChange={(e) => setOscExaggerated(e.target.checked)} />
          <span>{t(UI.oscExaggerate, lang)}</span>
        </label>
      </div>

      {/* 20-Component Tree */}
      <div className="space-y-1">
        {filtered.map((comp) => {
          const active = selected === comp.id
          return (
            <button
              key={comp.id}
              onClick={() => selectComponent(comp.id, true)}
              className={`w-full text-left px-2.5 py-1.5 rounded flex items-center justify-between transition ${
                active
                  ? 'bg-orange-500/20 border border-orange-500/70 text-orange-200'
                  : 'bg-[#181f2b] border border-transparent hover:border-slate-700 text-slate-200'
              }`}
            >
              <span className="truncate">{t(COMPONENT_INFO[comp.id].name, lang)}</span>
              <span className="text-[9px] uppercase font-mono text-slate-400 ml-1">{comp.category}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

function ConfiguratorTab() {
  const lang = useSimStore((s) => s.lang)
  const ctx = useSimStore((s) => s.ctx)
  const applyConfig = useSimStore((s) => s.applyConfig)
  const [draft, setDraft] = useState<CasterConfig>(() => ({ ...ctx.cfg, chem: { ...ctx.cfg.chem } }))
  const [importMsg, setImportMsg] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const compat = useMemo(() => checkCompatibility(draft), [draft])
  const blocked = compat.some((m) => m.severity === 'block')
  const preview = useMemo(() => {
    try {
      return blocked ? null : design(draft)
    } catch {
      return null
    }
  }, [draft, blocked])

  const changeType = (tp: CasterTypeId) => {
    setDraft(defaultConfig(tp))
  }

  const setNum = (key: keyof CasterConfig, val: number) => {
    setDraft((d) => ({ ...d, [key]: val }))
  }

  const handleExport = () => {
    const { sim, ctx: curCtx } = useSimStore.getState()
    const json = exportSimulationJson(sim, curCtx)
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `continuous-caster-type-${curCtx.cfg.type}.json`
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 4000)
  }

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const text = await file.text()
    const res = importSimulationJson(text)
    if (res.ok && res.config) {
      setDraft(res.config)
      applyConfig(res.config, 'steady')
      setImportMsg(lang === 'de' ? 'JSON importiert und angewendet.' : 'JSON imported and applied.')
    } else {
      setImportMsg(res.error ?? 'Import failed')
    }
    e.target.value = ''
  }

  const typeInfo = CASTER_TYPE_INFO[draft.type]

  return (
    <div className="space-y-3">
      <div className="p-2 rounded bg-amber-950/40 border border-amber-700/50 text-[10px] text-amber-200">
        {t(UI.calcNotice, lang)}
      </div>

      {/* Product Type A–E + description */}
      <div className="p-2.5 rounded bg-[#1a212e] border border-slate-800 space-y-2">
        <div className="flex gap-1">
          {(['A', 'B', 'C', 'D', 'E'] as CasterTypeId[]).map((tp) => (
            <button
              key={tp}
              onClick={() => changeType(tp)}
              className={`flex-1 py-1 rounded text-xs font-mono ${
                draft.type === tp ? 'bg-orange-500 text-slate-950 font-bold' : 'bg-slate-800 text-slate-300'
              }`}
            >
              {tp}
            </button>
          ))}
        </div>
        <div className="text-[11px] font-semibold text-slate-100">{t(typeInfo.name, lang)}</div>
        <p className="text-[10px] text-slate-300 leading-relaxed">{t(typeInfo.summary, lang)}</p>
        <p className="text-[10px] text-emerald-300/90 leading-relaxed">
          <b>+</b> {t(typeInfo.advantages, lang)}
        </p>
        <p className="text-[10px] text-amber-300/90 leading-relaxed">
          <b>−</b> {t(typeInfo.limits, lang)}
        </p>
      </div>

      {/* Core Parameters */}
      <div className="p-2.5 rounded bg-[#1a212e] border border-slate-800 grid grid-cols-2 gap-2 text-[11px]">
        <NumField label={CASTER_TYPES[draft.type].shape === 'round' ? 'Ø (mm)' : lang === 'de' ? 'Breite (mm)' : 'Width (mm)'} value={draft.widthMm} onChange={(v) => setNum('widthMm', v)} />
        {CASTER_TYPES[draft.type].shape !== 'round' && (
          <NumField label={lang === 'de' ? 'Dicke (mm)' : 'Thickness (mm)'} value={draft.thicknessMm} onChange={(v) => setNum('thicknessMm', v)} />
        )}
        <NumField label={lang === 'de' ? 'Geschw. (m/min)' : 'Speed (m/min)'} step={0.1} value={draft.castSpeed} onChange={(v) => setNum('castSpeed', v)} />
        <NumField label={lang === 'de' ? 'Stränge' : 'Strands'} value={draft.strands} onChange={(v) => setNum('strands', Math.round(v))} />
        <NumField label={lang === 'de' ? 'Pfanne (t)' : 'Ladle (t)'} value={draft.ladleT} onChange={(v) => setNum('ladleT', v)} />
        <NumField label={lang === 'de' ? 'Radius (m)' : 'Radius (m)'} step={0.5} value={draft.radiusM} onChange={(v) => setNum('radiusM', v)} />
        <NumField label={lang === 'de' ? 'Stützlänge (m)' : 'Supported (m)'} value={draft.supportedLengthM} onChange={(v) => setNum('supportedLengthM', v)} />
        <NumField label={lang === 'de' ? 'Rollen-Ø (m)' : 'Roll Ø (m)'} step={0.02} value={draft.rollDiameterM} onChange={(v) => setNum('rollDiameterM', v)} />
        <NumField label={lang === 'de' ? 'Antriebe' : 'Drives'} value={draft.drives} onChange={(v) => setNum('drives', Math.round(v))} />
        <NumField label={lang === 'de' ? 'Zugkraft (kN)' : 'Force (kN)'} value={draft.withdrawalForceKN} onChange={(v) => setNum('withdrawalForceKN', v)} />
        <NumField label="Motor (kW)" step={0.5} value={draft.motorRatedKW} onChange={(v) => setNum('motorRatedKW', v)} />
        <NumField label="Motor (rpm)" value={draft.motorRatedRpm} onChange={(v) => setNum('motorRatedRpm', v)} />
        <NumField label={lang === 'de' ? 'Umgebung (°C)' : 'Ambient (°C)'} value={draft.ambientC} onChange={(v) => setNum('ambientC', v)} />
        <NumField label={lang === 'de' ? 'Verteiler (°C)' : 'Tundish (°C)'} value={draft.tundishTempC} onChange={(v) => setNum('tundishTempC', v)} />
      </div>

      {/* Mechanical Options (Flow Control, Oscillator, Gearbox, Grade, Spray Type) */}
      <div className="p-2.5 rounded bg-[#1a212e] border border-slate-800 space-y-2 text-[11px]">
        <div>
          <label className="text-slate-400 block mb-0.5">{lang === 'de' ? 'Stahlgüte' : 'Steel Grade'}</label>
          <select
            value={draft.steelGrade}
            onChange={(e) => {
              const g = STEEL_GRADES.find((x) => x.id === e.target.value)
              if (g) setDraft((d) => ({ ...d, steelGrade: g.id, chem: { ...g.chem } }))
            }}
            className="w-full bg-[#0d1118] border border-slate-700 rounded px-2 py-1 text-slate-100"
          >
            <option value="lowCarbon">Low Carbon (0.04 % C)</option>
            <option value="peritectic">Peritectic (0.16 % C — Default)</option>
            <option value="mediumCarbon">Medium Carbon (0.45 % C)</option>
            <option value="hsla">HSLA Pipe/Plate (0.08 % C, 1.5 % Mn)</option>
          </select>
        </div>
        <div>
          <label className="text-slate-400 block mb-0.5">{lang === 'de' ? 'Verteiler-Flussregelung' : 'Tundish Flow Control'}</label>
          <select
            value={draft.flowControl}
            onChange={(e) => setDraft((d) => ({ ...d, flowControl: e.target.value as FlowControl }))}
            className="w-full bg-[#0d1118] border border-slate-700 rounded px-2 py-1 text-slate-100"
          >
            <option value="stopper">{lang === 'de' ? 'Stopfenstange (Standard)' : 'Stopper Rod (Default)'}</option>
            <option value="slidegate">{lang === 'de' ? 'Verteilerschieber' : 'Slide Gate'}</option>
          </select>
        </div>
        <div>
          <label className="text-slate-400 block mb-0.5">{lang === 'de' ? 'Kokillenoszillation' : 'Mould Oscillator'}</label>
          <select
            value={draft.oscillator}
            onChange={(e) => setDraft((d) => ({ ...d, oscillator: e.target.value as OscillatorType }))}
            className="w-full bg-[#0d1118] border border-slate-700 rounded px-2 py-1 text-slate-100"
          >
            <option value="hydraulic">{lang === 'de' ? 'Servohydraulisch (Standard)' : 'Servo-Hydraulic (Default)'}</option>
            <option value="electromechanical">{lang === 'de' ? 'Elektromechanisch (Exzenter)' : 'Electromechanical (Eccentric)'}</option>
          </select>
        </div>
        <div>
          <label className="text-slate-400 block mb-0.5">{lang === 'de' ? 'Treibrollen-Getriebe' : 'Withdrawal Gearbox'}</label>
          <select
            value={draft.gearbox}
            onChange={(e) => setDraft((d) => ({ ...d, gearbox: e.target.value as GearboxType }))}
            className="w-full bg-[#0d1118] border border-slate-700 rounded px-2 py-1 text-slate-100"
          >
            <option value="bevelPlanetary">{lang === 'de' ? 'Kegel-Planetengetriebe (i = 702)' : 'Bevel-Planetary (i = 702, Default)'}</option>
            <option value="helicalBevel">{lang === 'de' ? 'Kegelstirnradgetriebe (i ≈ 647)' : 'Helical-Bevel (i ≈ 647)'}</option>
          </select>
        </div>
        <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
          <input type="checkbox" checked={draft.airMist} onChange={(e) => setDraft((d) => ({ ...d, airMist: e.target.checked }))} />
          <span>{lang === 'de' ? 'Zweistoff-Düsen (Luft-Wasser / Air-Mist)' : 'Air-Mist Spray Nozzles (gentler corners)'}</span>
        </label>
      </div>

      {/* Compatibility Messages */}
      {compat.length > 0 && (
        <div className="space-y-1">
          {compat.map((m, i) => (
            <div
              key={i}
              className={`p-2 rounded text-[11px] flex items-start gap-1.5 border ${
                m.severity === 'block'
                  ? 'bg-red-950/60 border-red-600/70 text-red-200'
                  : m.severity === 'warn'
                    ? 'bg-amber-950/50 border-amber-600/60 text-amber-200'
                    : 'bg-sky-950/50 border-sky-700/60 text-sky-200'
              }`}
            >
              {m.severity === 'block' ? <XCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" /> : <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />}
              <span>{fmt(t(COMPAT_LABELS[m.key] ?? { en: m.key, de: m.key }, lang), m.params)}</span>
            </div>
          ))}
        </div>
      )}

      {/* Preview Outputs */}
      {preview && (
        <div className="p-2.5 rounded bg-[#141c27] border border-slate-700/80 grid grid-cols-2 gap-y-1 text-[11px] font-mono">
          <span className="text-slate-400">Throughput</span>
          <span className="text-right text-slate-100">{preview.throughputTMin.toFixed(3)} t/min ({preview.throughputTH.toFixed(1)} t/h)</span>
          <span className="text-slate-400">Met. Length</span>
          <span className={`text-right ${preview.metLengthM > draft.supportedLengthM ? 'text-red-400' : 'text-emerald-300'}`}>
            {preview.metLengthM.toFixed(2)} m (v<sub>max</sub> {preview.maxSpeed.toFixed(2)})
          </span>
          <span className="text-slate-400">Roll / Gear</span>
          <span className="text-right text-slate-100">{preview.rollRpm.toFixed(3)} rpm · i={preview.gearRatio.toFixed(0)}</span>
          <span className="text-slate-400">Roll / Motor T</span>
          <span className="text-right text-orange-300">{preview.rollTorqueKNm.toFixed(2)} kNm · {preview.motorTorqueNm.toFixed(2)} Nm</span>
          <span className="text-slate-400">Power / Reserve</span>
          <span className="text-right text-sky-300">{preview.motorPowerKW.toFixed(2)} kW · {preview.reserve.toFixed(2)}×</span>
          <span className="text-slate-400">Spray Water</span>
          <span className="text-right text-sky-300">{preview.sprayWaterM3h.toFixed(0)} m³/h</span>
        </div>
      )}

      <button
        disabled={blocked}
        onClick={() => applyConfig(draft, 'steady')}
        className={`w-full py-2 rounded font-semibold text-xs transition ${
          blocked
            ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
            : 'bg-orange-500 hover:bg-orange-400 text-slate-950'
        }`}
      >
        {t(UI.applyConfig, lang)}
      </button>

      {/* JSON Export / Import (Section 38) */}
      <div className="flex gap-1.5">
        <button onClick={handleExport} className="flex-1 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center gap-1 text-[11px]">
          <Download className="w-3.5 h-3.5" />
          <span>{t(UI.exportJson, lang)}</span>
        </button>
        <button onClick={() => fileRef.current?.click()} className="flex-1 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center gap-1 text-[11px]">
          <Upload className="w-3.5 h-3.5" />
          <span>{t(UI.importJson, lang)}</span>
        </button>
        <input ref={fileRef} type="file" accept=".json,application/json" className="hidden" onChange={handleImport} />
      </div>
      {importMsg && <div className="text-[10px] text-sky-300">{importMsg}</div>}

      {/* Technical Sales Inquiry Checklist for Withdrawal Drives (Section 34) */}
      <div className="p-2.5 rounded bg-[#1a212e] border border-slate-800 space-y-1.5">
        <div className="text-[11px] font-semibold text-orange-300">{t(UI.salesChecklist, lang)}</div>
        <ul className="space-y-1 text-[10px] text-slate-300 list-disc pl-3.5">
          {SALES_CHECKLIST.map((item, i) => (
            <li key={i}>{t(item, lang)}</li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function NumField({ label, value, onChange, step = 1 }: { label: string; value: number; onChange: (v: number) => void; step?: number }) {
  return (
    <label className="block">
      <span className="text-[10px] text-slate-400 block mb-0.5">{label}</span>
      <input
        type="number"
        step={step}
        value={Number.isFinite(value) ? value : 0}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full bg-[#0d1118] border border-slate-700 rounded px-1.5 py-1 text-slate-100 font-mono text-[11px] outline-none focus:border-orange-500"
      />
    </label>
  )
}

function AcademyTab() {
  const lang = useSimStore((s) => s.lang)
  const activeId = useSimStore((s) => s.activeLessonId)
  const setActive = useSimStore((s) => s.setActiveLesson)
  const level = useSimStore((s) => s.lessonLevel)
  const setLevel = useSimStore((s) => s.setLessonLevel)
  const quizAnswers = useSimStore((s) => s.quizAnswers)
  const answerQuiz = useSimStore((s) => s.answerQuiz)
  const setCameraPreset = useSimStore((s) => s.setCameraPreset)
  const selectComponent = useSimStore((s) => s.selectComponent)
  const setInspectionMode = useSimStore((s) => s.setInspectionMode)

  const [showGlossary, setShowGlossary] = useState(false)
  const [glossQuery, setGlossQuery] = useState('')

  const lesson = LESSONS.find((l) => l.id === activeId) ?? LESSONS[0]
  const chosen = quizAnswers[lesson.id]

  const openLessonView = () => {
    selectComponent(lesson.component, false)
    if (lesson.inspection) setInspectionMode(lesson.inspection)
    setCameraPreset(lesson.camera)
  }

  const filteredGlossary = GLOSSARY.filter(
    (g) =>
      !glossQuery.trim() ||
      g.de.toLowerCase().includes(glossQuery.toLowerCase()) ||
      g.en.toLowerCase().includes(glossQuery.toLowerCase()),
  )

  return (
    <div className="space-y-3">
      <div className="flex gap-1">
        <button
          onClick={() => setShowGlossary(false)}
          className={`flex-1 py-1.5 rounded text-[11px] font-medium ${!showGlossary ? 'bg-orange-500 text-slate-950' : 'bg-slate-800 text-slate-300'}`}
        >
          {lang === 'de' ? '28 Lektionen' : '28 Lessons'}
        </button>
        <button
          onClick={() => setShowGlossary(true)}
          className={`flex-1 py-1.5 rounded text-[11px] font-medium ${showGlossary ? 'bg-orange-500 text-slate-950' : 'bg-slate-800 text-slate-300'}`}
        >
          {lang === 'de' ? 'Glossar EN/DE (30)' : 'EN/DE Glossary (30)'}
        </button>
      </div>

      {showGlossary ? (
        <div className="space-y-2">
          <input
            value={glossQuery}
            onChange={(e) => setGlossQuery(e.target.value)}
            placeholder={lang === 'de' ? 'Begriff suchen...' : 'Filter term...'}
            className="w-full px-2 py-1 rounded bg-[#0d1118] border border-slate-700 text-xs"
          />
          <div className="space-y-1.5">
            {filteredGlossary.map((g, i) => (
              <div key={i} className="p-2 rounded bg-[#1a212e] border border-slate-800">
                <div className="flex justify-between gap-2 text-[11px] font-semibold">
                  <span className="text-orange-300">{g.de}</span>
                  <span className="text-sky-300 text-right">{g.en}</span>
                </div>
                <p className="text-[10px] text-slate-300 mt-0.5 leading-relaxed">{t(g.def, lang)}</p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <>
          <select
            value={lesson.id}
            onChange={(e) => setActive(e.target.value)}
            className="w-full bg-[#0d1118] border border-slate-700 rounded px-2 py-1.5 text-xs text-slate-100"
          >
            {LESSONS.map((l) => (
              <option key={l.id} value={l.id} className="bg-slate-900">
                {t(l.title, lang)}
              </option>
            ))}
          </select>

          <div className="p-2.5 rounded bg-[#1a212e] border border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex gap-1">
                <button
                  onClick={() => setLevel('beginner')}
                  className={`px-2 py-0.5 rounded text-[10px] ${level === 'beginner' ? 'bg-sky-500 text-slate-950 font-semibold' : 'bg-slate-800 text-slate-300'}`}
                >
                  {lang === 'de' ? 'Einstieg' : 'Beginner'}
                </button>
                <button
                  onClick={() => setLevel('advanced')}
                  className={`px-2 py-0.5 rounded text-[10px] ${level === 'advanced' ? 'bg-sky-500 text-slate-950 font-semibold' : 'bg-slate-800 text-slate-300'}`}
                >
                  {lang === 'de' ? 'Vertieft' : 'Advanced'}
                </button>
              </div>
              <button
                onClick={openLessonView}
                className="px-2 py-0.5 rounded bg-orange-500/20 border border-orange-500/70 text-orange-300 text-[10px] hover:bg-orange-500/30"
              >
                {lang === 'de' ? '3D-Ansicht öffnen' : 'Focus 3D View'}
              </button>
            </div>

            <p className="text-[11px] text-slate-200 leading-relaxed">
              {level === 'beginner' ? t(lesson.beginner, lang) : t(lesson.advanced, lang)}
            </p>

            <div className="p-2 rounded bg-[#0d1118] border border-slate-700/70 font-mono text-[10px] text-amber-300">
              {lesson.formula}
            </div>

            <div className="text-[10px] text-slate-300">
              <span className="text-sky-400 font-semibold">{lang === 'de' ? 'Beispiel: ' : 'Example: '}</span>
              {t(lesson.example, lang)}
            </div>

            {/* Interactive Quiz */}
            <div className="pt-2 border-t border-slate-700/80 space-y-1.5">
              <div className="text-[11px] font-semibold text-slate-100">
                Quiz: {t(lesson.quiz.q, lang)}
              </div>
              {lesson.quiz.options.map((opt, idx) => {
                const isPicked = chosen === idx
                const isRight = idx === lesson.quiz.correct
                let cls = 'bg-[#0d1118] border-slate-700 text-slate-200 hover:border-slate-500'
                if (chosen !== undefined) {
                  if (isRight) cls = 'bg-emerald-950/70 border-emerald-500 text-emerald-200'
                  else if (isPicked) cls = 'bg-red-950/70 border-red-500 text-red-200'
                }
                return (
                  <button
                    key={idx}
                    onClick={() => answerQuiz(lesson.id, idx)}
                    className={`w-full text-left px-2 py-1.5 rounded border text-[10px] transition ${cls}`}
                  >
                    {t(opt, lang)}
                  </button>
                )
              })}
              {chosen !== undefined && (
                <div className="p-2 rounded bg-slate-900/90 border border-slate-700 text-[10px] text-slate-300 flex gap-1.5">
                  <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${chosen === lesson.quiz.correct ? 'text-emerald-400' : 'text-amber-400'}`} />
                  <span>{t(lesson.quiz.explain, lang)}</span>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

function FaultsTab() {
  const lang = useSimStore((s) => s.lang)
  const tick = useSimStore((s) => s.tick)
  const toggleFault = useSimStore((s) => s.toggleFault)
  const clearFaults = useSimStore((s) => s.clearFaults)
  const setProtection = useSimStore((s) => s.setProtection)
  const selectComponent = useSimStore((s) => s.selectComponent)
  const setSelectedDrive = useSimStore((s) => s.setSelectedDrive)
  const sim = useSimStore.getState().sim
  const [inspectFault, setInspectFault] = useState(FAULTS[0].id)
  void tick

  const info = FAULT_INFO[inspectFault]

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2 p-2 rounded bg-[#1a212e] border border-slate-800">
        <label className="flex items-center gap-1.5 text-[11px] text-slate-200 cursor-pointer">
          <input type="checkbox" checked={sim.protection} onChange={(e) => setProtection(e.target.checked)} />
          <span>{t(UI.protectionAuto, lang)}</span>
        </label>
        <button
          onClick={clearFaults}
          className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-[10px] text-slate-200"
        >
          {t(UI.clearFaults, lang)}
        </button>
      </div>

      {/* 17 Fault toggles */}
      <div className="space-y-1 max-h-64 overflow-y-auto pr-0.5">
        {FAULTS.map((f) => {
          const active = sim.faults.includes(f.id)
          return (
            <div
              key={f.id}
              onClick={() => setInspectFault(f.id)}
              className={`px-2 py-1.5 rounded border flex items-center justify-between gap-1.5 cursor-pointer transition ${
                active
                  ? 'bg-red-950/60 border-red-500/80 text-red-100'
                  : inspectFault === f.id
                    ? 'bg-[#1c2534] border-slate-600 text-slate-100'
                    : 'bg-[#171e2a] border-slate-800 text-slate-300 hover:border-slate-700'
              }`}
            >
              <span className="text-[11px] truncate">{t(FAULT_INFO[f.id].name, lang)}</span>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  toggleFault(f.id)
                  setInspectFault(f.id)
                  if (f.target !== undefined && (f.component === 'drives' || f.component === 'gearbox' || f.component === 'cardan')) {
                    setSelectedDrive(f.target % sim.drives.length)
                  }
                  selectComponent(f.component as never, false)
                }}
                className={`px-2 py-0.5 rounded text-[10px] font-mono shrink-0 ${
                  active ? 'bg-red-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-orange-500 hover:text-slate-950'
                }`}
              >
                {active ? 'ON' : 'OFF'}
              </button>
            </div>
          )
        })}
      </div>

      {/* Detailed Fault Breakdown Card */}
      <div className="p-2.5 rounded bg-[#1a212e] border border-slate-800 space-y-1.5 text-[10px]">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-orange-300">
          <ShieldAlert className="w-3.5 h-3.5" />
          <span>{t(info.name, lang)}</span>
        </div>
        <FieldRow label={lang === 'de' ? 'Ursache' : 'Cause'} text={t(info.cause, lang)} />
        <FieldRow label={lang === 'de' ? 'Symptome' : 'Symptoms'} text={t(info.symptoms, lang)} />
        <FieldRow label={lang === 'de' ? 'Sensortrends' : 'Sensor Trends'} text={t(info.trends, lang)} />
        <FieldRow label={lang === 'de' ? 'Brammenwirkung' : 'Slab Effect'} text={t(info.slabEffect, lang)} />
        <FieldRow label={lang === 'de' ? 'Produktion' : 'Production'} text={t(info.prodEffect, lang)} />
        <FieldRow label={lang === 'de' ? 'Inspektion' : 'Inspection'} text={t(info.inspection, lang)} />
      </div>
    </div>
  )
}

function FieldRow({ label, text }: { label: string; text: string }) {
  return (
    <div>
      <span className="text-slate-400 font-semibold">{label}: </span>
      <span className="text-slate-200 leading-relaxed">{text}</span>
    </div>
  )
}
