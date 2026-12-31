/**
 * Image finishing: ambient shading in corners (high), glow around hot steel (medium + high), and
 * an automatic step-down when the computer cannot keep up, so the simulator stays usable.
 */
import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { N8AOPass } from 'n8ao'
import * as THREE from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { useSimStore, type QualityLevel } from '../store/useSimStore'

let sprite: THREE.Texture | null = null
/** Soft round dot for steam, droplets and sparks. */
export function softSprite(): THREE.Texture {
  if (sprite) return sprite
  const cv = document.createElement('canvas')
  cv.width = cv.height = 64
  const c = cv.getContext('2d')
  if (c) {
    const g = c.createRadialGradient(32, 32, 0, 32, 32, 32)
    g.addColorStop(0, 'rgba(255,255,255,1)')
    g.addColorStop(0.4, 'rgba(255,255,255,0.55)')
    g.addColorStop(1, 'rgba(255,255,255,0)')
    c.fillStyle = g
    c.fillRect(0, 0, 64, 64)
  }
  sprite = new THREE.CanvasTexture(cv)
  return sprite
}

/** `?fx=full` keeps every effect on, whatever the frame rate (screenshots, video export). */
const FORCE_FX = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('fx') === 'full'

/** True when the browser draws 3D on the processor because there is no usable graphics card. */
function isSoftwareRenderer(gl: THREE.WebGLRenderer): boolean {
  const ctx = gl.getContext()
  const info = ctx.getExtension('WEBGL_debug_renderer_info')
  const name = String(ctx.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : ctx.RENDERER))
  return /swiftshader|llvmpipe|software|basic render/i.test(name)
}

export function Finishing({ quality }: { quality: QualityLevel }) {
  const { gl, scene, camera, size, viewport } = useThree()
  const setDpr = useThree((s) => s.setDpr)

  const chain = useMemo(() => {
    if (quality === 'low') return null
    const target = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 })
    const composer = new EffectComposer(gl, target)
    const plain = new RenderPass(scene, camera)
    composer.addPass(plain)
    let ao: N8AOPass | null = null
    if (quality === 'high') {
      ao = new N8AOPass(scene, camera, 4, 4)
      ao.configuration.aoRadius = 1.4
      ao.configuration.distanceFalloff = 0.6
      ao.configuration.intensity = 2.6
      ao.configuration.gammaCorrection = false
      ao.configuration.halfRes = true
      ao.setQualityMode('Medium')
      composer.addPass(ao)
      plain.enabled = false
    }
    composer.addPass(new UnrealBloomPass(new THREE.Vector2(4, 4), 0.28, 0.5, 1.15))
    composer.addPass(new OutputPass())
    return { composer, plain, ao }
  }, [gl, scene, camera, quality])

  useEffect(() => () => chain?.composer.dispose(), [chain])
  useEffect(() => {
    if (!chain) return
    chain.composer.setPixelRatio(viewport.dpr)
    chain.composer.setSize(size.width, size.height)
  }, [chain, size, viewport.dpr])

  // No graphics card: start in Low quality (the user can still pick another one)
  useEffect(() => {
    if (!FORCE_FX && isSoftwareRenderer(gl)) useSimStore.getState().setQuality('low')
  }, [gl])

  // 0 = everything, 1 = no ambient shading, 2 = also standard resolution,
  // 3 = plain rendering, 4 = also reduced resolution and frozen shadows
  const level = useRef(0)
  const probe = useRef({ t: -3, n: 0 })
  useEffect(() => {
    level.current = 0
    probe.current = { t: -2, n: 0 }
    gl.shadowMap.autoUpdate = false
    return () => {
      gl.shadowMap.autoUpdate = true
    }
  }, [quality, gl])
  const frame = useRef(0)

  useFrame((_, dt) => {
    // The machine moves slowly, so shadows need not be redrawn every frame
    if (level.current < 4 && frame.current++ % (level.current < 2 ? 4 : 12) === 0) gl.shadowMap.needsUpdate = true

    // Step down if the average over 2 s stays below 22 frames per second; go straight to the
    // lightest setting when there is clearly no usable graphics card
    const p = probe.current
    if (!FORCE_FX && level.current < 4 && document.visibilityState === 'visible') {
      p.t += dt
      if (p.t > 0) p.n++
      if (p.t >= 2) {
        const fps = p.n / p.t
        if (fps < 22) {
          level.current = fps < 8 ? 4 : level.current + 1
          if (chain?.ao) {
            chain.ao.enabled = false
            chain.plain.enabled = true
          }
          if (level.current >= 2) setDpr(level.current === 4 ? 0.7 : 1)
        }
        probe.current = { t: -1, n: 0 }
      }
    }
    if (chain && level.current < 3) chain.composer.render(dt)
    else gl.render(scene, camera)
  }, 1)

  return null
}
