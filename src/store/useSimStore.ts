/**
 * Single authoritative Zustand store wrapping the simulation engine and UI view controls.
 * - The 3D scene reads `useSimStore.getState().sim` directly inside `useFrame` (60 FPS, zero re-render overhead).
 * - React UI subscribes to `tick` (throttled ~10 Hz) and explicit UI controls.
 * - Fixed physics timestep `DT = 0.1 s` independent of render framerate (section 37).
 */
import { create } from 'zustand'
import { checkCompatibility, defaultConfig, isBlocked, type CasterConfig, type CasterTypeId } from '../sim/config'
import { command, createState, DT, makeContext, step, type Command, type SimContext, type SimState } from '../sim/engine'
import type { FaultId } from '../sim/faults'
import type { CameraPresetId, ComponentId, InspectionMode } from '../sim/components'

export type Lang = 'en' | 'de'
export type LeftTab = 'tree' | 'config' | 'lessons' | 'faults'
export type RightTab = 'details' | 'calc' | 'hmi' | 'monitoring' | 'quality' | 'maintenance' | 'about'
export type BottomTab = 'trends' | 'thermal' | 'alarms' | 'interlocks' | 'slabs'
export type QualityLevel = 'low' | 'medium' | 'high'
export type GearboxViewMode = 'external' | 'transparent' | 'section' | 'exploded'
export type DefectId = 'longitudinalCrack' | 'transverseCorner' | 'internalCrack' | 'centerSegregation' | 'bulging' | 'oscillationMarks' | 'inclusions'

export interface SimStore {
  // Authoritative simulation
  ctx: SimContext
  sim: SimState
  tick: number // increments for React panels
  paused: boolean
  timeScale: number // 0.1 .. 60
  slowMotion: boolean
  accumulator: number
  uiTimer: number

  // Language & Navigation
  lang: Lang
  leftTab: LeftTab
  rightTab: RightTab
  bottomTab: BottomTab
  leftOpen: boolean
  rightOpen: boolean
  bottomOpen: boolean
  searchQuery: string

  // 3D Inspection & View Controls
  selectedComponent: ComponentId
  selectedDrive: number
  cameraPreset: CameraPresetId
  cameraNonce: number
  inspectionMode: InspectionMode
  transparentView: boolean
  globalTransparency: number // 0..100 %
  componentTransparency: Partial<Record<ComponentId, number>> // 0..100 %
  strandShellTransparency: number // 0..100 %
  sectionS: number // m along strand for cross-section view
  explodeFactor: number // 0..1
  oscExaggerated: boolean
  gearboxView: GearboxViewMode
  gearboxSlowMo: boolean
  selectedDefect: DefectId
  quality: QualityLevel
  showScalePerson: boolean
  showSensors: boolean

  // Recording & Camera Tour
  recording: boolean
  tourActive: boolean
  tourProgress: number // 0..1

  // Lesson state
  activeLessonId: string
  lessonLevel: 'beginner' | 'advanced'
  quizAnswers: Record<string, number>

  // Actions
  advanceFrame: (realDtSec: number) => void
  stepOnce: (steps?: number) => void
  setPaused: (p: boolean) => void
  togglePaused: () => void
  setTimeScale: (scale: number) => void
  setSlowMotion: (s: boolean) => void
  resetSim: (mode?: 'steady' | 'maintenance') => void
  applyConfig: (partial: Partial<CasterConfig>, resetMode?: 'steady' | 'maintenance') => boolean
  selectCasterType: (type: CasterTypeId) => void
  updateLiveConfig: (partial: Partial<CasterConfig>) => boolean
  runCommand: (cmd: Command) => boolean
  toggleFault: (f: FaultId) => void
  clearFaults: () => void
  setProtection: (on: boolean) => void
  setZoneMult: (zoneIdx: number, side: 'inner' | 'outer', mult: number) => void
  triggerLadleChange: () => void

  setLang: (l: Lang) => void
  setLeftTab: (t: LeftTab) => void
  setRightTab: (t: RightTab) => void
  setBottomTab: (t: BottomTab) => void
  setLeftOpen: (o: boolean) => void
  setRightOpen: (o: boolean) => void
  setBottomOpen: (o: boolean) => void
  setSearchQuery: (q: string) => void

  selectComponent: (id: ComponentId, focusCamera?: boolean) => void
  setSelectedDrive: (idx: number) => void
  setCameraPreset: (p: CameraPresetId) => void
  setInspectionMode: (m: InspectionMode) => void
  toggleTransparentView: () => void
  setGlobalTransparency: (pct: number) => void
  setComponentTransparency: (id: ComponentId, pct: number | undefined) => void
  setStrandShellTransparency: (pct: number) => void
  setSectionS: (s: number) => void
  setExplodeFactor: (v: number) => void
  setOscExaggerated: (v: boolean) => void
  setGearboxView: (v: GearboxViewMode) => void
  setGearboxSlowMo: (v: boolean) => void
  setSelectedDefect: (d: DefectId) => void
  setQuality: (q: QualityLevel) => void
  setShowScalePerson: (v: boolean) => void
  setShowSensors: (v: boolean) => void
  setRecording: (r: boolean) => void
  setTourActive: (t: boolean) => void
  setTourProgress: (p: number) => void
  setActiveLesson: (id: string) => void
  setLessonLevel: (lv: 'beginner' | 'advanced') => void
  answerQuiz: (key: string, choiceIdx: number) => void
}

const initCfg = defaultConfig('A')
const initCtx = makeContext(initCfg)
const initSim = createState(initCtx, 'steady')

export const useSimStore = create<SimStore>((set, get) => ({
  ctx: initCtx,
  sim: initSim,
  tick: 0,
  paused: false,
  timeScale: 1,
  slowMotion: false,
  accumulator: 0,
  uiTimer: 0,

  lang: 'en',
  leftTab: 'tree',
  rightTab: 'details',
  bottomTab: 'trends',
  leftOpen: true,
  rightOpen: true,
  bottomOpen: true,
  searchQuery: '',

  selectedComponent: 'gearbox',
  selectedDrive: 10,
  cameraPreset: 'full',
  cameraNonce: 0,
  inspectionMode: 'normal',
  transparentView: false,
  globalTransparency: 0,
  componentTransparency: {},
  strandShellTransparency: 0, // solid steel by default; Transparent View opens it to show the liquid core
  sectionS: 12,
  explodeFactor: 0,
  oscExaggerated: false,
  gearboxView: 'transparent',
  gearboxSlowMo: false,
  selectedDefect: 'longitudinalCrack',
  quality: 'high',
  showScalePerson: true,
  showSensors: false,

  recording: false,
  tourActive: false,
  tourProgress: 0,

  activeLessonId: 'whyCC',
  lessonLevel: 'beginner',
  quizAnswers: {},

  advanceFrame: (realDtSec) => {
    const s = get()
    const clampedReal = Math.min(0.1, Math.max(0, realDtSec))
    if (s.tourActive) {
      const nextP = s.tourProgress + clampedReal / 28
      if (nextP >= 1) set({ tourProgress: 0, tourActive: false })
      else set({ tourProgress: nextP })
    }
    if (s.paused) return
    const effScale = s.slowMotion ? 0.15 : s.timeScale
    let acc = s.accumulator + clampedReal * effScale
    // Cap steps per frame so time acceleration stays responsive
    let steps = 0
    const maxSteps = 200
    while (acc >= DT && steps < maxSteps) {
      step(s.sim, s.ctx, DT)
      acc -= DT
      steps++
    }
    if (steps >= maxSteps) acc = 0
    const uiTimer = s.uiTimer + clampedReal
    if (uiTimer >= 0.12) {
      set({ accumulator: acc, uiTimer: 0, tick: s.tick + 1 })
    } else {
      s.accumulator = acc
      s.uiTimer = uiTimer
    }
  },

  stepOnce: (count = 1) => {
    const s = get()
    for (let i = 0; i < count; i++) step(s.sim, s.ctx, DT)
    set({ tick: s.tick + 1 })
  },

  setPaused: (paused) => set({ paused }),
  togglePaused: () => set((s) => ({ paused: !s.paused })),
  setTimeScale: (timeScale) => set({ timeScale: Math.max(0.1, Math.min(120, timeScale)), slowMotion: false }),
  setSlowMotion: (slowMotion) => set({ slowMotion }),

  resetSim: (mode = 'steady') => {
    const s = get()
    const nextCtx = makeContext(s.ctx.cfg)
    const nextSim = createState(nextCtx, mode)
    set({ ctx: nextCtx, sim: nextSim, accumulator: 0, tick: s.tick + 1 })
  },

  applyConfig: (partial, resetMode = 'steady') => {
    const s = get()
    const merged: CasterConfig = {
      ...s.ctx.cfg,
      ...partial,
      chem: { ...s.ctx.cfg.chem, ...(partial.chem ?? {}) },
    }
    if (isBlocked(merged)) return false
    const nextCtx = makeContext(merged)
    const nextSim = createState(nextCtx, resetMode)
    set({
      ctx: nextCtx,
      sim: nextSim,
      accumulator: 0,
      selectedDrive: Math.min(s.selectedDrive, nextSim.drives.length - 1),
      sectionS: Math.min(s.sectionS, merged.supportedLengthM),
      tick: s.tick + 1,
    })
    return true
  },

  selectCasterType: (type) => {
    const fresh = defaultConfig(type)
    const nextCtx = makeContext(fresh)
    const nextSim = createState(nextCtx, 'steady')
    set((s) => ({
      ctx: nextCtx,
      sim: nextSim,
      accumulator: 0,
      selectedDrive: Math.min(Math.floor(nextSim.drives.length / 2), nextSim.drives.length - 1),
      sectionS: Math.min(12, fresh.supportedLengthM * 0.5),
      cameraPreset: 'full',
      cameraNonce: s.cameraNonce + 1,
      tick: s.tick + 1,
    }))
  },

  updateLiveConfig: (partial) => {
    const s = get()
    const merged: CasterConfig = {
      ...s.ctx.cfg,
      ...partial,
      chem: { ...s.ctx.cfg.chem, ...(partial.chem ?? {}) },
    }
    if (checkCompatibility(merged).some((m) => m.severity === 'block')) return false
    // If structural dimensions changed, rebuild; otherwise update live parameters in place
    const structural =
      merged.type !== s.ctx.cfg.type ||
      merged.widthMm !== s.ctx.cfg.widthMm ||
      merged.thicknessMm !== s.ctx.cfg.thicknessMm ||
      merged.strands !== s.ctx.cfg.strands ||
      merged.radiusM !== s.ctx.cfg.radiusM ||
      merged.supportedLengthM !== s.ctx.cfg.supportedLengthM ||
      merged.drives !== s.ctx.cfg.drives ||
      merged.rollDiameterM !== s.ctx.cfg.rollDiameterM ||
      merged.gearbox !== s.ctx.cfg.gearbox
    if (structural) {
      return get().applyConfig(merged, 'steady')
    }
    const nextCtx = makeContext(merged)
    set({ ctx: nextCtx, tick: s.tick + 1 })
    return true
  },

  runCommand: (cmd) => {
    const s = get()
    const ok = command(s.sim, s.ctx, cmd)
    set({ tick: s.tick + 1 })
    return ok
  },

  toggleFault: (f) => {
    const s = get()
    const idx = s.sim.faults.indexOf(f)
    if (idx >= 0) s.sim.faults.splice(idx, 1)
    else s.sim.faults.push(f)
    if (f === 'sticker' && idx < 0) {
      s.sim.sticker.cooldown = 0
    }
    set({ tick: s.tick + 1 })
  },

  clearFaults: () => {
    const s = get()
    s.sim.faults = []
    s.sim.sticker.active = false
    s.sim.sticker.detected = false
    s.sim.breakout = false
    set({ tick: s.tick + 1 })
  },

  setProtection: (on) => {
    const s = get()
    s.sim.protection = on
    set({ tick: s.tick + 1 })
  },

  setZoneMult: (zoneIdx, side, mult) => {
    const s = get()
    const z = s.sim.zones[zoneIdx]
    if (!z) return
    const clamped = Math.max(0.2, Math.min(1.8, mult))
    if (side === 'inner') z.innerMult = clamped
    else z.outerMult = clamped
    set({ tick: s.tick + 1 })
  },

  triggerLadleChange: () => {
    const s = get()
    const cur = s.sim.ladles[s.sim.ladleOnTundish]
    if (cur.state === 'casting' && s.sim.op === 'steadyCasting') {
      // Simulate end of current ladle for educational demonstration of turret swing
      const rem = cur.steelT
      cur.steelT = 0
      cur.state = 'empty'
      s.sim.totalChargedT -= rem // remove remaining unpoured steel from boundary
      s.sim.op = 'ladleChange'
      s.sim.opTimer = 0
      s.sim.turretTarget = (s.sim.turretTarget + 180) % 360
      set({ tick: s.tick + 1 })
    }
  },

  setLang: (lang) => set({ lang }),
  setLeftTab: (leftTab) => set({ leftTab, leftOpen: true }),
  setRightTab: (rightTab) => set({ rightTab, rightOpen: true }),
  setBottomTab: (bottomTab) => set({ bottomTab, bottomOpen: true }),
  setLeftOpen: (leftOpen) => set({ leftOpen }),
  setRightOpen: (rightOpen) => set({ rightOpen }),
  setBottomOpen: (bottomOpen) => set({ bottomOpen }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),

  selectComponent: (id, focusCamera = false) =>
    set((s) => {
      const next: Partial<SimStore> = { selectedComponent: id, rightTab: 'details', rightOpen: true }
      if (focusCamera) {
        const presetMap: Record<ComponentId, CameraPresetId> = {
          structure: 'full', turret: 'turret', ladle: 'turret', tundish: 'tundish', sen: 'mould',
          mould: 'mould', oscillator: 'oscillator', strand: 'side', segments: 'segment', sprays: 'segment',
          drives: 'driveStation', gearbox: 'gearbox', cardan: 'driveStation', dummyBar: 'dummyBar',
          cutter: 'torch', rollerTable: 'torch', slabYard: 'full', hydraulics: 'full', waterSystem: 'full', pulpit: 'full',
        }
        next.cameraPreset = presetMap[id]
        next.cameraNonce = s.cameraNonce + 1
      }
      return next
    }),

  setSelectedDrive: (selectedDrive) => set({ selectedDrive }),
  setCameraPreset: (cameraPreset) => set((s) => ({ cameraPreset, cameraNonce: s.cameraNonce + 1, tourActive: false })),
  setInspectionMode: (inspectionMode) =>
    set((s) => {
      const next: Partial<SimStore> = { inspectionMode }
      if (inspectionMode === 'explodedMould') {
        next.explodeFactor = 0.85
        next.cameraPreset = 'mould'
        next.cameraNonce = s.cameraNonce + 1
      } else if (inspectionMode === 'explodedSegment') {
        next.explodeFactor = 0.85
        next.cameraPreset = 'segment'
        next.cameraNonce = s.cameraNonce + 1
      } else if (inspectionMode === 'explodedGearbox') {
        next.explodeFactor = 0.85
        next.gearboxView = 'exploded'
        next.cameraPreset = 'gearbox'
        next.cameraNonce = s.cameraNonce + 1
      } else if (inspectionMode === 'breakout') {
        next.cameraPreset = 'mould'
        next.cameraNonce = s.cameraNonce + 1
      } else if (inspectionMode === 'torqueFlow') {
        next.cameraPreset = 'driveStation'
        next.cameraNonce = s.cameraNonce + 1
      } else if (inspectionMode === 'normal') {
        next.explodeFactor = 0
      }
      return next
    }),

  toggleTransparentView: () =>
    set((s) => {
      const on = !s.transparentView
      return { transparentView: on, globalTransparency: on ? 72 : 0, strandShellTransparency: on ? 45 : 0 }
    }),
  setGlobalTransparency: (pct) => set({ globalTransparency: Math.max(0, Math.min(100, pct)), transparentView: pct > 5 }),
  setComponentTransparency: (id, pct) =>
    set((s) => {
      const next = { ...s.componentTransparency }
      if (pct === undefined) delete next[id]
      else next[id] = Math.max(0, Math.min(100, pct))
      return { componentTransparency: next }
    }),
  setStrandShellTransparency: (pct) => set({ strandShellTransparency: Math.max(0, Math.min(100, pct)) }),
  setSectionS: (sectionS) => set({ sectionS }),
  setExplodeFactor: (explodeFactor) => set({ explodeFactor: Math.max(0, Math.min(1, explodeFactor)) }),
  setOscExaggerated: (oscExaggerated) => set({ oscExaggerated }),
  setGearboxView: (gearboxView) => set({ gearboxView }),
  setGearboxSlowMo: (gearboxSlowMo) => set({ gearboxSlowMo }),
  setSelectedDefect: (selectedDefect) => set({ selectedDefect }),
  setQuality: (quality) => set({ quality }),
  setShowScalePerson: (showScalePerson) => set({ showScalePerson }),
  setShowSensors: (showSensors) => set({ showSensors }),
  setRecording: (recording) => set({ recording }),
  setTourActive: (tourActive) => set({ tourActive, tourProgress: 0 }),
  setTourProgress: (tourProgress) => set({ tourProgress }),
  setActiveLesson: (activeLessonId) => set({ activeLessonId }),
  setLessonLevel: (lessonLevel) => set({ lessonLevel }),
  answerQuiz: (key, choiceIdx) => set((s) => ({ quizAnswers: { ...s.quizAnswers, [key]: choiceIdx } })),
}))

/** Helper: effective opacity (0.08..1) for a component casing given global + per-component sliders. */
export function componentOpacity(
  state: Pick<SimStore, 'globalTransparency' | 'componentTransparency'>,
  id: ComponentId,
): number {
  const pct = state.componentTransparency[id] ?? state.globalTransparency
  return Math.max(0.08, 1 - pct / 100)
}
