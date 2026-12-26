/**
 * Main 3D WebGL Canvas: industrial lighting, OrbitControls with smooth camera preset
 * transitions, "Steel Tour" path from ladle to slab, optional 3D sensor markers,
 * fixed-step physics driver, and browser MediaRecorder video export with author watermark.
 */
import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Grid, Html, OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { useSimStore } from '../store/useSimStore'
import { cameraForPreset } from '../sim/components'
import { pathPoint } from '../sim/geometry'
import { StructureAndAux } from './modules/StructureAndAux'
import { LadleTurret } from './modules/LadleTurret'
import { TundishAndMould } from './modules/TundishAndMould'
import { StrandAndCooling } from './modules/StrandAndCooling'
import { DrivesAndGearbox } from './modules/DrivesAndGearbox'
import { ExitArea } from './modules/ExitArea'
import { t, UI } from '../i18n/translations'

/** Drives the fixed-timestep simulation every render frame. */
function SimTicker() {
  useFrame((_, delta) => {
    useSimStore.getState().advanceFrame(delta)
  })
  return null
}

/** Smoothly moves OrbitControls to the selected camera preset OR runs the Ladle→Slab Steel Tour. */
function CameraRig() {
  const controlsRef = useRef<OrbitControlsImpl>(null)
  const { camera } = useThree()
  const cameraPreset = useSimStore((s) => s.cameraPreset)
  const cameraNonce = useSimStore((s) => s.cameraNonce)
  const ctx = useSimStore((s) => s.ctx)

  const goalPos = useRef<THREE.Vector3 | null>(null)
  const goalTgt = useRef<THREE.Vector3 | null>(null)
  const animating = useRef(false)

  useEffect(() => {
    const g = ctx.layout.geom
    const dest = cameraForPreset(cameraPreset, g.meniscusY, g.radiusM, ctx.cfg.supportedLengthM)
    goalPos.current = new THREE.Vector3(...dest.position)
    goalTgt.current = new THREE.Vector3(...dest.target)
    animating.current = true
  }, [cameraPreset, cameraNonce, ctx])

  useFrame((_, delta) => {
    const st = useSimStore.getState()
    const ctrl = controlsRef.current
    if (!ctrl) return

    if (st.tourActive) {
      // Smooth Steel Tour following molten steel from Ladle -> Tundish -> Mould -> Arc -> Straightener -> Drives -> Cutter -> Slabs
      const p = st.tourProgress
      const g = st.ctx.layout.geom
      const sMax = st.ctx.layout.cutterHomeS + 8
      if (p < 0.2) {
        const u = p / 0.2
        const y = g.meniscusY + 6.5 - u * 4.5
        camera.position.lerp(new THREE.Vector3(-4 + u * 8, y + 2, 11 - u * 4), 0.08)
        ctrl.target.lerp(new THREE.Vector3(0, y - 0.5, 0), 0.08)
      } else if (p < 0.78) {
        const u = (p - 0.2) / 0.58
        const pt = pathPoint(g, u * sMax)
        camera.position.lerp(new THREE.Vector3(pt.x + 3.5, pt.y + 3.2, 8.5), 0.07)
        ctrl.target.lerp(new THREE.Vector3(pt.x, pt.y, 0), 0.07)
      } else {
        const u = (p - 0.78) / 0.22
        const xEnd = g.radiusM + (st.ctx.layout.cutterHomeS - g.arcEndS)
        camera.position.lerp(new THREE.Vector3(xEnd - 4 + u * 8, 3.2, -7.2), 0.07)
        ctrl.target.lerp(new THREE.Vector3(xEnd - 2, 0.3, -1.5), 0.07)
      }
      ctrl.update()
      return
    }

    if (animating.current && goalPos.current && goalTgt.current) {
      const k = Math.min(1, delta * 5.5)
      camera.position.lerp(goalPos.current, k)
      ctrl.target.lerp(goalTgt.current, k)
      ctrl.update()
      if (camera.position.distanceTo(goalPos.current) < 0.08 && ctrl.target.distanceTo(goalTgt.current) < 0.08) {
        animating.current = false
      }
    }
  })

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      minDistance={1.4}
      maxDistance={95}
      maxPolarAngle={Math.PI * 0.49}
      onStart={() => {
        animating.current = false
        if (useSimStore.getState().tourActive) useSimStore.getState().setTourActive(false)
      }}
    />
  )
}

/** Optional 3D sensor location pins (section 27). */
function SensorMarkers() {
  const showSensors = useSimStore((s) => s.showSensors)
  const ctx = useSimStore((s) => s.ctx)
  const lang = useSimStore((s) => s.lang)
  const tick = useSimStore((s) => s.tick)
  if (!showSensors) return null
  const sim = useSimStore.getState().sim
  const g = ctx.layout.geom
  const cutterX = g.radiusM + (ctx.layout.cutterHomeS - g.arcEndS)
  void tick

  const pins: { pos: [number, number, number]; label: string; val: string }[] = [
    { pos: [0, g.meniscusY + 6.5, 1.8], label: lang === 'de' ? 'Pfannenwaage' : 'Ladle Weight', val: `${sim.ladles[sim.ladleOnTundish].steelT.toFixed(1)} t` },
    { pos: [0, g.meniscusY + 2.6, 2.0], label: lang === 'de' ? 'Verteiler T / Gew.' : 'Tundish T / Wt', val: `${sim.tundishTempC.toFixed(0)} °C · ${sim.tundishT.toFixed(1)} t` },
    { pos: [1.2, g.meniscusY, 1.2], label: lang === 'de' ? 'Gießspiegel / ΔT' : 'Mould Level / ΔT', val: `${sim.mouldLevelMm.toFixed(1)} mm · ${sim.mouldDT.toFixed(1)} K` },
    { pos: [g.radiusM * 0.55, g.radiusM * 0.55, 1.5], label: lang === 'de' ? 'Spritzkühlung Z3' : 'Spray Zone 3', val: `${(sim.zones[3]?.surfaceC ?? 950).toFixed(0)} °C` },
    { pos: [g.radiusM + 4, 1.2, -3.5], label: lang === 'de' ? 'Antrieb / Öl' : 'Drive / Oil', val: `${(sim.drives[10]?.motorTorqueNm ?? 0).toFixed(1)} Nm · ${(sim.drives[10]?.oilC ?? 50).toFixed(0)} °C` },
    { pos: [cutterX, 2.1, 1.6], label: lang === 'de' ? 'Schnittlänge' : 'Cut Length', val: `${ctx.cfg.slabLengthM.toFixed(1)} m` },
  ]

  return (
    <group>
      {pins.map((p, i) => (
        <Html key={i} position={p.pos} center distanceFactor={22} style={{ pointerEvents: 'none' }}>
          <div className="px-2 py-1 rounded bg-slate-950/90 border border-sky-500/60 text-[10px] whitespace-nowrap shadow-lg">
            <div className="text-sky-300 font-medium">{p.label}</div>
            <div className="text-slate-100 font-mono">{p.val}</div>
          </div>
        </Html>
      ))}
    </group>
  )
}

/** Exposes video recording helper on window / ref so TopBar can record the live WebGL canvas with watermark. */
export interface RecorderHandle {
  start: () => void
  stop: () => void
}

export function CasterScene({ recorderRef }: { recorderRef: React.MutableRefObject<RecorderHandle | null> }) {
  const quality = useSimStore((s) => s.quality)
  const lang = useSimStore((s) => s.lang)
  const setRecording = useSimStore((s) => s.setRecording)
  const glCanvasRef = useRef<HTMLCanvasElement | null>(null)
  const mediaRecRef = useRef<MediaRecorder | null>(null)
  const rafRef = useRef<number>(0)

  const dpr = useMemo<[number, number]>(() => (quality === 'low' ? [1, 1] : quality === 'medium' ? [1, 1.5] : [1, 2]), [quality])

  useEffect(() => {
    recorderRef.current = {
      start: () => {
        const srcCanvas = glCanvasRef.current
        if (!srcCanvas || typeof MediaRecorder === 'undefined') return
        // Composite onto a 2D canvas so we stamp the subtle author credit into recorded videos (Section 36)
        const out = document.createElement('canvas')
        out.width = srcCanvas.width || 1280
        out.height = srcCanvas.height || 720
        const ctx2d = out.getContext('2d')
        const credit = t(UI.authorCredit, useSimStore.getState().lang)

        const drawLoop = () => {
          if (ctx2d && srcCanvas.width > 0 && srcCanvas.height > 0) {
            if (out.width !== srcCanvas.width || out.height !== srcCanvas.height) {
              out.width = srcCanvas.width
              out.height = srcCanvas.height
            }
            ctx2d.drawImage(srcCanvas, 0, 0)
            ctx2d.font = '400 12px system-ui, sans-serif'
            ctx2d.fillStyle = 'rgba(203, 213, 225, 0.78)'
            ctx2d.textAlign = 'right'
            ctx2d.fillText(credit, out.width - 14, out.height - 12)
          }
          rafRef.current = requestAnimationFrame(drawLoop)
        }
        drawLoop()

        const stream = out.captureStream(30)
        const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
          ? 'video/webm;codecs=vp9'
          : MediaRecorder.isTypeSupported('video/webm')
            ? 'video/webm'
            : ''
        const chunks: BlobPart[] = []
        const rec = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream)
        rec.ondataavailable = (ev) => {
          if (ev.data.size > 0) chunks.push(ev.data)
        }
        rec.onstop = () => {
          cancelAnimationFrame(rafRef.current)
          const blob = new Blob(chunks, { type: mime || 'video/webm' })
          const url = URL.createObjectURL(blob)
          const a = document.createElement('a')
          a.href = url
          a.download = `continuous-caster-3d-${Date.now()}.webm`
          a.click()
          setTimeout(() => URL.revokeObjectURL(url), 5000)
          setRecording(false)
        }
        rec.start()
        mediaRecRef.current = rec
        setRecording(true)
      },
      stop: () => {
        if (mediaRecRef.current && mediaRecRef.current.state !== 'inactive') {
          mediaRecRef.current.stop()
        }
      },
    }
    return () => {
      cancelAnimationFrame(rafRef.current)
    }
  }, [recorderRef, setRecording, lang])

  return (
    <Canvas
      shadows={quality !== 'low'}
      dpr={dpr}
      camera={{ position: [12, 21.5, 37], fov: 42, near: 0.2, far: 260 }}
      gl={{ antialias: quality !== 'low', preserveDrawingBuffer: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        glCanvasRef.current = gl.domElement
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 1.05
      }}
      className="w-full h-full bg-[#0b0e13]"
    >
      <color attach="background" args={['#0b0e13']} />
      <fog attach="fog" args={['#0b0e13', 65, 170]} />

      {/* Industrial steel-plant lighting: cool overhead hall lights + warm molten glow */}
      <ambientLight intensity={0.48} color="#cbd5e1" />
      <hemisphereLight args={['#94a3b8', '#1e293b', 0.65]} />
      <directionalLight
        position={[22, 36, 26]}
        intensity={1.55}
        castShadow={quality !== 'low'}
        shadow-mapSize-width={quality === 'high' ? 2048 : 1024}
        shadow-mapSize-height={quality === 'high' ? 2048 : 1024}
        shadow-camera-left={-35}
        shadow-camera-right={45}
        shadow-camera-top={30}
        shadow-camera-bottom={-15}
      />
      <directionalLight position={[-18, 18, -20]} intensity={0.65} color="#7dd3fc" />
      {/* Warm incandescent point light near mould & arc */}
      <pointLight position={[2, 11, 1.5]} intensity={2.2} distance={18} color="#ff8c2b" />
      <pointLight position={[12, 2.5, 1.2]} intensity={1.6} distance={18} color="#ff6a1a" />

      <Grid
        position={[12, -1.49, 0]}
        args={[110, 48]}
        cellSize={2}
        cellThickness={0.5}
        cellColor="#1e293b"
        sectionSize={10}
        sectionThickness={1}
        sectionColor="#334155"
        fadeDistance={90}
      />
      {quality === 'high' && <ContactShadows position={[12, -1.48, 0]} opacity={0.35} scale={80} blur={2.4} far={12} />}

      <SimTicker />
      <CameraRig />

      {/* Complete 3D Continuous Casting Machine */}
      <StructureAndAux />
      <LadleTurret />
      <TundishAndMould />
      <StrandAndCooling />
      <DrivesAndGearbox />
      <ExitArea />
      <SensorMarkers />
    </Canvas>
  )
}
