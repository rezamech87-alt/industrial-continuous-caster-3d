/**
 * Main application layout:
 * TOP: caster type, simulation controls, transparent view, video recording, camera presets, language
 * LEFT: machine tree/transparency, configurator, 28-lesson academy, 17 faults
 * CENTER: full 3D continuous casting machine viewport + subtle author credit in bottom corner
 * RIGHT: component details + gearbox cutaway, calculators, HMI, monitoring, quality, maintenance, about
 * BOTTOM: live trends, strand thermal strip & shell profile, alarms, interlocks, slabs & balance
 */
import React, { Component, useRef } from 'react'
import { CasterScene, type RecorderHandle } from './scene/CasterScene'
import { TopBar } from './ui/TopBar'
import { LeftPanel } from './ui/LeftPanel'
import { RightPanel } from './ui/RightPanel'
import { BottomPanel } from './ui/BottomPanel'
import { useSimStore } from './store/useSimStore'
import { INSPECTION_MODE_LABELS, t, UI } from './i18n/translations'

class ViewportErrorBoundary extends Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, message: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full h-full flex items-center justify-center bg-[#0b0e13] text-slate-300 p-6 text-center">
          <div className="max-w-md space-y-2">
            <div className="text-sm font-semibold text-orange-400">3D Viewport Notice</div>
            <p className="text-xs text-slate-400">{this.state.message || 'WebGL context could not be initialized.'}</p>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

export default function App() {
  const recorderRef = useRef<RecorderHandle | null>(null)
  const lang = useSimStore((s) => s.lang)
  const inspectionMode = useSimStore((s) => s.inspectionMode)
  const oscExaggerated = useSimStore((s) => s.oscExaggerated)
  const gearboxSlowMo = useSimStore((s) => s.gearboxSlowMo)
  const tourActive = useSimStore((s) => s.tourActive)

  return (
    <div className="w-screen h-screen flex flex-col bg-[#0e1116] text-slate-100 overflow-hidden">
      <TopBar recorderRef={recorderRef} />

      <div className="flex-1 flex min-h-0 overflow-hidden">
        <LeftPanel />

        {/* CENTER: Large 3D View + Bottom Panel */}
        <div className="flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden">
          <main className="flex-1 relative min-h-0 overflow-hidden bg-[#0b0e13]">
            <ViewportErrorBoundary>
              <CasterScene recorderRef={recorderRef} />
            </ViewportErrorBoundary>

            {/* Active Mode Status Badges (top-left of 3D viewport, non-blocking) */}
            <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5 pointer-events-none z-10">
              {inspectionMode !== 'normal' && (
                <span className="px-2 py-0.5 rounded bg-slate-950/85 border border-orange-500/70 text-orange-300 text-[11px] font-medium">
                  {t(INSPECTION_MODE_LABELS[inspectionMode], lang)}
                </span>
              )}
              {oscExaggerated && (
                <span className="px-2 py-0.5 rounded bg-slate-950/85 border border-amber-500/70 text-amber-300 text-[10px]">
                  {t(UI.oscExaggerate, lang)}
                </span>
              )}
              {gearboxSlowMo && (
                <span className="px-2 py-0.5 rounded bg-slate-950/85 border border-sky-500/70 text-sky-300 text-[10px]">
                  {t(UI.gbSlowMo, lang)}
                </span>
              )}
              {tourActive && (
                <span className="px-2 py-0.5 rounded bg-slate-950/85 border border-emerald-500/70 text-emerald-300 text-[10px]">
                  {t(UI.cameraTour, lang)}
                </span>
              )}
            </div>

            {/* Section 36 Author Credit: small (~11px), light grey, regular, bottom corner, non-blocking */}
            <div
              className="absolute bottom-2 right-2.5 pointer-events-none select-none z-10"
              style={{ fontSize: '11px', fontWeight: 400, color: 'rgba(203, 213, 225, 0.72)' }}
            >
              {t(UI.authorCredit, lang)}
            </div>
          </main>

          <BottomPanel />
        </div>

        <RightPanel />
      </div>
    </div>
  )
}
