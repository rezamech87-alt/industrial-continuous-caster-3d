/**
 * Top industrial control bar: caster type A–E, play/pause, reset/cold start, time scale,
 * transparent view, video recording & steel tour, camera presets, inspection modes,
 * graphics quality, sensors/scale toggles, fullscreen, and EN/DE switch.
 */
import React from 'react'
import {
  Camera,
  Eye,
  Film,
  Gauge,
  Globe,
  Maximize2,
  PanelBottom,
  PanelLeft,
  PanelRight,
  Pause,
  Play,
  RotateCcw,
  Route,
  SlidersHorizontal,
  User,
  Activity,
} from 'lucide-react'
import { useSimStore, type QualityLevel } from '../store/useSimStore'
import type { CasterTypeId } from '../sim/config'
import type { CameraPresetId, InspectionMode } from '../sim/components'
import type { RecorderHandle } from '../scene/CasterScene'
import {
  CAMERA_PRESET_LABELS,
  INSPECTION_MODE_LABELS,
  OP_STATE_LABELS,
  t,
  UI,
} from '../i18n/translations'

const TYPES: CasterTypeId[] = ['A', 'B', 'C', 'D', 'E']
const SPEEDS = [0.25, 1, 5, 20, 60]
const CAMERAS: CameraPresetId[] = [
  'full', 'side', 'top', 'turret', 'tundish', 'mould', 'oscillator', 'segment', 'straightener', 'driveStation', 'gearbox', 'dummyBar', 'torch',
]
const MODES: InspectionMode[] = [
  'normal', 'longitudinalSection', 'crossSection', 'explodedMould', 'explodedSegment', 'explodedGearbox',
  'torqueFlow', 'waterFlow', 'temperature', 'maintenance', 'breakout', 'slabQuality',
]

export function TopBar({ recorderRef }: { recorderRef: React.MutableRefObject<RecorderHandle | null> }) {
  const lang = useSimStore((s) => s.lang)
  const setLang = useSimStore((s) => s.setLang)
  const ctx = useSimStore((s) => s.ctx)
  const tick = useSimStore((s) => s.tick)
  const paused = useSimStore((s) => s.paused)
  const togglePaused = useSimStore((s) => s.togglePaused)
  const timeScale = useSimStore((s) => s.timeScale)
  const setTimeScale = useSimStore((s) => s.setTimeScale)
  const slowMotion = useSimStore((s) => s.slowMotion)
  const setSlowMotion = useSimStore((s) => s.setSlowMotion)
  const resetSim = useSimStore((s) => s.resetSim)
  const selectCasterType = useSimStore((s) => s.selectCasterType)
  const transparentView = useSimStore((s) => s.transparentView)
  const toggleTransparentView = useSimStore((s) => s.toggleTransparentView)
  const cameraPreset = useSimStore((s) => s.cameraPreset)
  const setCameraPreset = useSimStore((s) => s.setCameraPreset)
  const inspectionMode = useSimStore((s) => s.inspectionMode)
  const setInspectionMode = useSimStore((s) => s.setInspectionMode)
  const recording = useSimStore((s) => s.recording)
  const tourActive = useSimStore((s) => s.tourActive)
  const setTourActive = useSimStore((s) => s.setTourActive)
  const quality = useSimStore((s) => s.quality)
  const setQuality = useSimStore((s) => s.setQuality)
  const showScalePerson = useSimStore((s) => s.showScalePerson)
  const setShowScalePerson = useSimStore((s) => s.setShowScalePerson)
  const showSensors = useSimStore((s) => s.showSensors)
  const setShowSensors = useSimStore((s) => s.setShowSensors)
  const leftOpen = useSimStore((s) => s.leftOpen)
  const setLeftOpen = useSimStore((s) => s.setLeftOpen)
  const rightOpen = useSimStore((s) => s.rightOpen)
  const setRightOpen = useSimStore((s) => s.setRightOpen)
  const bottomOpen = useSimStore((s) => s.bottomOpen)
  const setBottomOpen = useSimStore((s) => s.setBottomOpen)

  const sim = useSimStore.getState().sim
  void tick

  const handleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {})
    } else {
      document.exitFullscreen?.().catch(() => {})
    }
  }

  return (
    <header className="w-full bg-[#121720] border-b border-slate-800 flex flex-col shrink-0 z-20">
      {/* Main toolbar row */}
      <div className="px-2.5 py-1.5 flex items-center gap-1.5 flex-wrap">
        {/* Title & live state pill */}
        <div className="flex items-center gap-2 mr-1">
          <div className="w-2.5 h-2.5 rounded-full bg-orange-500 shadow-[0_0_8px_#f97316]" />
          <span className="font-semibold text-xs sm:text-sm text-slate-100 tracking-tight whitespace-nowrap">
            {t(UI.shortTitle, lang)}
          </span>
          <span
            className={`text-[10px] px-1.5 py-0.5 rounded font-mono uppercase border ${
              sim.op === 'emergencyStop'
                ? 'bg-red-950/80 border-red-500 text-red-300'
                : sim.op === 'steadyCasting'
                  ? 'bg-emerald-950/70 border-emerald-600/70 text-emerald-300'
                  : 'bg-amber-950/70 border-amber-600/70 text-amber-300'
            }`}
          >
            {t(OP_STATE_LABELS[sim.op], lang)}
          </span>
        </div>

        {/* Caster Type A–E quick switcher */}
        <div className="flex items-center bg-[#0d1118] border border-slate-700/80 rounded p-0.5">
          {TYPES.map((tp) => (
            <button
              key={tp}
              onClick={() => selectCasterType(tp)}
              title={`Type ${tp}`}
              className={`px-2 py-0.5 text-[11px] font-mono rounded transition ${
                ctx.cfg.type === tp
                  ? 'bg-orange-500 text-slate-950 font-semibold'
                  : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              {tp}
            </button>
          ))}
        </div>

        {/* Simulation Playback Controls */}
        <div className="flex items-center gap-1 bg-[#0d1118] border border-slate-700/80 rounded p-0.5">
          <button
            onClick={togglePaused}
            className="flex items-center gap-1 px-2 py-0.5 text-[11px] rounded bg-slate-800 hover:bg-slate-700 text-slate-100"
          >
            {paused ? <Play className="w-3.5 h-3.5 text-emerald-400" /> : <Pause className="w-3.5 h-3.5 text-amber-400" />}
            <span>{paused ? t(UI.play, lang) : t(UI.pause, lang)}</span>
          </button>
          <button
            onClick={() => resetSim('steady')}
            title={t(UI.reset, lang)}
            className="p-1 rounded hover:bg-slate-800 text-slate-300"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => resetSim('maintenance')}
            className="px-1.5 py-0.5 text-[10px] rounded hover:bg-slate-800 text-sky-300 border border-slate-700/70"
          >
            {t(UI.resetStart, lang)}
          </button>
        </div>

        {/* Time acceleration & Slow Motion */}
        <div className="flex items-center gap-0.5 bg-[#0d1118] border border-slate-700/80 rounded p-0.5">
          <Gauge className="w-3.5 h-3.5 text-slate-400 ml-1 mr-0.5" />
          {SPEEDS.map((sp) => (
            <button
              key={sp}
              onClick={() => setTimeScale(sp)}
              className={`px-1.5 py-0.5 text-[10px] font-mono rounded ${
                !slowMotion && timeScale === sp ? 'bg-sky-500 text-slate-950 font-semibold' : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              {sp}×
            </button>
          ))}
          <button
            onClick={() => setSlowMotion(!slowMotion)}
            className={`px-1.5 py-0.5 text-[10px] rounded ${
              slowMotion ? 'bg-amber-500 text-slate-950 font-semibold' : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            {t(UI.slowMo, lang)}
          </button>
        </div>

        {/* Transparent View, Video Recording & Steel Tour */}
        <button
          onClick={toggleTransparentView}
          className={`flex items-center gap-1 px-2 py-1 text-[11px] rounded border transition ${
            transparentView
              ? 'bg-sky-500/20 border-sky-400 text-sky-200'
              : 'bg-[#0d1118] border-slate-700 text-slate-300 hover:bg-slate-800'
          }`}
        >
          <Eye className="w-3.5 h-3.5" />
          <span>{t(UI.transparentView, lang)}</span>
        </button>

        <button
          onClick={() => (recording ? recorderRef.current?.stop() : recorderRef.current?.start())}
          className={`flex items-center gap-1 px-2 py-1 text-[11px] rounded border transition ${
            recording
              ? 'bg-red-600 border-red-400 text-white animate-pulse'
              : 'bg-[#0d1118] border-slate-700 text-slate-300 hover:bg-slate-800'
          }`}
        >
          <Film className="w-3.5 h-3.5" />
          <span>{recording ? t(UI.stopRecord, lang) : t(UI.recordVideo, lang)}</span>
        </button>

        <button
          onClick={() => setTourActive(!tourActive)}
          className={`flex items-center gap-1 px-2 py-1 text-[11px] rounded border transition ${
            tourActive
              ? 'bg-orange-500/25 border-orange-400 text-orange-200'
              : 'bg-[#0d1118] border-slate-700 text-slate-300 hover:bg-slate-800'
          }`}
        >
          <Route className="w-3.5 h-3.5" />
          <span>{t(UI.cameraTour, lang)}</span>
        </button>

        {/* Camera Preset Dropdown */}
        <label className="flex items-center gap-1 bg-[#0d1118] border border-slate-700 rounded px-1.5 py-0.5 text-[11px] text-slate-300">
          <Camera className="w-3.5 h-3.5 text-slate-400" />
          <select
            aria-label="Camera preset"
            value={cameraPreset}
            onChange={(e) => setCameraPreset(e.target.value as CameraPresetId)}
            className="bg-transparent text-slate-100 outline-none text-[11px] cursor-pointer"
          >
            {CAMERAS.map((cp) => (
              <option key={cp} value={cp} className="bg-slate-900 text-slate-100">
                {t(CAMERA_PRESET_LABELS[cp], lang)}
              </option>
            ))}
          </select>
        </label>

        {/* Inspection Mode Dropdown */}
        <label className="flex items-center gap-1 bg-[#0d1118] border border-slate-700 rounded px-1.5 py-0.5 text-[11px] text-slate-300">
          <SlidersHorizontal className="w-3.5 h-3.5 text-orange-400" />
          <select
            aria-label="Inspection mode"
            value={inspectionMode}
            onChange={(e) => setInspectionMode(e.target.value as InspectionMode)}
            className="bg-transparent text-slate-100 outline-none text-[11px] cursor-pointer"
          >
            {MODES.map((m) => (
              <option key={m} value={m} className="bg-slate-900 text-slate-100">
                {t(INSPECTION_MODE_LABELS[m], lang)}
              </option>
            ))}
          </select>
        </label>

        {/* Right utilities: sensors, scale person, quality, panel toggles, fullscreen, EN/DE */}
        <div className="ml-auto flex items-center gap-1">
          <button
            onClick={() => setShowSensors(!showSensors)}
            title={t(UI.sensorsOverlay, lang)}
            className={`p-1 rounded border text-[10px] flex items-center gap-1 ${
              showSensors ? 'bg-sky-500/20 border-sky-400 text-sky-200' : 'bg-[#0d1118] border-slate-700 text-slate-400'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setShowScalePerson(!showScalePerson)}
            title={t(UI.scalePerson, lang)}
            className={`p-1 rounded border text-[10px] ${
              showScalePerson ? 'bg-amber-500/20 border-amber-400 text-amber-200' : 'bg-[#0d1118] border-slate-700 text-slate-400'
            }`}
          >
            <User className="w-3.5 h-3.5" />
          </button>
          <select
            aria-label={t(UI.quality, lang)}
            value={quality}
            onChange={(e) => setQuality(e.target.value as QualityLevel)}
            className="bg-[#0d1118] border border-slate-700 rounded px-1.5 py-0.5 text-[10px] text-slate-300 outline-none"
          >
            <option value="low" className="bg-slate-900">Low</option>
            <option value="medium" className="bg-slate-900">Med</option>
            <option value="high" className="bg-slate-900">High</option>
          </select>

          <button onClick={() => setLeftOpen(!leftOpen)} title="Toggle Left Panel" className={`p-1 rounded border ${leftOpen ? 'border-slate-500 text-slate-100' : 'border-slate-800 text-slate-500'}`}>
            <PanelLeft className="w-3.5 h-3.5" />
          </button>
          <button onClick={() => setBottomOpen(!bottomOpen)} title="Toggle Bottom Panel" className={`p-1 rounded border ${bottomOpen ? 'border-slate-500 text-slate-100' : 'border-slate-800 text-slate-500'}`}>
            <PanelBottom className="w-3.5 h-3.5" />
          </button>
          <button onClick={() => setRightOpen(!rightOpen)} title="Toggle Right Panel" className={`p-1 rounded border ${rightOpen ? 'border-slate-500 text-slate-100' : 'border-slate-800 text-slate-500'}`}>
            <PanelRight className="w-3.5 h-3.5" />
          </button>
          <button onClick={handleFullscreen} title={t(UI.fullscreen, lang)} className="p-1 rounded border border-slate-700 text-slate-300 hover:bg-slate-800">
            <Maximize2 className="w-3.5 h-3.5" />
          </button>

          {/* Language EN / DE switch */}
          <button
            onClick={() => setLang(lang === 'en' ? 'de' : 'en')}
            className="flex items-center gap-1 px-2 py-1 text-[11px] font-mono rounded bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100"
          >
            <Globe className="w-3.5 h-3.5 text-sky-400" />
            <span>{lang.toUpperCase()}</span>
          </button>
        </div>
      </div>

      {/* Mandatory Educational Disclaimer Strip (Priority Rule 7) */}
      <div className="px-3 py-0.5 bg-[#0c1016] border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-400">
        <span>{t(UI.notice, lang)}</span>
        <span className="font-mono text-slate-300 flex items-center gap-2">
          <span>v = {sim.speed.toFixed(2)} m/min · L<sub>met</sub> = {(sim.metLength ?? 0).toFixed(1)} m / {ctx.cfg.supportedLengthM} m · t = {(sim.t / 60).toFixed(1)} min</span>
          <FpsMeter />
        </span>
      </div>
    </header>
  )
}

function FpsMeter() {
  const [fps, setFps] = React.useState(60)
  React.useEffect(() => {
    let frames = 0
    let last = performance.now()
    let raf = 0
    const loop = (now: number) => {
      frames++
      if (now - last >= 1000) {
        setFps(Math.round((frames * 1000) / (now - last)))
        frames = 0
        last = now
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])
  return <span className="text-emerald-400/90">· {fps} FPS</span>
}
