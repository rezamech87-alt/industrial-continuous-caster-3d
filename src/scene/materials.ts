/**
 * Shared 3D color/material helpers for glowing steel, temperature heatmap,
 * torque-flow overlay, and flicker-free industrial transparent casings.
 */
import * as THREE from 'three'

/** Map steel temperature (300..1560 °C) to realistic incandescent RGB color. */
export function steelColor(tempC: number, target = new THREE.Color()): THREE.Color {
  const t = Math.max(300, Math.min(1560, tempC))
  if (t > 1400) {
    // molten bright yellow-white
    const f = (t - 1400) / 160
    return target.setRGB(1.0, 0.86 + 0.12 * f, 0.48 + 0.35 * f)
  }
  if (t > 1150) {
    // bright yellow-orange
    const f = (t - 1150) / 250
    return target.setRGB(1.0, 0.52 + 0.34 * f, 0.12 + 0.36 * f)
  }
  if (t > 900) {
    // glowing orange-red
    const f = (t - 900) / 250
    return target.setRGB(0.88 + 0.12 * f, 0.18 + 0.34 * f, 0.04 + 0.08 * f)
  }
  if (t > 650) {
    // cherry red -> dark red
    const f = (t - 650) / 250
    return target.setRGB(0.32 + 0.56 * f, 0.07 + 0.11 * f, 0.06 - 0.02 * f)
  }
  // cooled dark mill-scale steel
  const f = (t - 300) / 350
  return target.setRGB(0.18 + 0.14 * f, 0.19 - 0.12 * f, 0.22 - 0.16 * f)
}

/** False-color engineering thermal palette (blue 400°C → cyan → green → yellow → red 1500°C). */
export function thermalHeatmapColor(tempC: number, target = new THREE.Color()): THREE.Color {
  const u = Math.max(0, Math.min(1, (tempC - 500) / 1050))
  if (u < 0.25) return target.setRGB(0.1, 0.25 + u * 3, 0.9)
  if (u < 0.5) return target.setRGB(0.1, 0.95, 0.9 - (u - 0.25) * 3.4)
  if (u < 0.75) return target.setRGB(0.1 + (u - 0.5) * 3.6, 0.95, 0.05)
  return target.setRGB(1.0, 0.95 - (u - 0.75) * 3.5, 0.05)
}

/** Torque load ratio (0..1.5) to orange/amber highlight color. */
export function torqueColor(loadRatio: number, failed: boolean, target = new THREE.Color()): THREE.Color {
  if (failed) return target.setRGB(0.95, 0.18, 0.18)
  const u = Math.max(0, Math.min(1.4, loadRatio))
  if (u > 1.0) return target.setRGB(1.0, 0.28, 0.08)
  return target.setRGB(0.98, 0.45 + 0.4 * (1 - u), 0.08)
}

/** Props for flicker-free transparent industrial shells. */
export function shellMatProps(opacity: number, color: string, metalness = 0.55, roughness = 0.48) {
  const transparent = opacity < 0.98
  return {
    color,
    metalness,
    roughness,
    transparent,
    opacity,
    depthWrite: !transparent,
    side: transparent ? THREE.FrontSide : THREE.FrontSide,
  } as const
}

/** Build a procedural extruded gear geometry with exact tooth count z. */
export function createGearGeometry(
  teeth: number,
  pitchRadius: number,
  width: number,
  boreRadius: number,
  internal = false,
): THREE.ExtrudeGeometry {
  const module = (2 * pitchRadius) / teeth
  const addendum = module * 0.85
  const dedendum = module * 1.05
  const rOuter = internal ? pitchRadius + dedendum : pitchRadius + addendum
  const rRoot = internal ? pitchRadius - addendum : Math.max(boreRadius + 0.004, pitchRadius - dedendum)
  const shape = new THREE.Shape()

  if (internal) {
    // Outer solid ring perimeter
    const rRim = rOuter + module * 2.2
    shape.absarc(0, 0, rRim, 0, Math.PI * 2, false)
    const hole = new THREE.Path()
    const step = (Math.PI * 2) / teeth
    for (let i = 0; i < teeth; i++) {
      const a0 = i * step
      const a1 = a0 + step * 0.18
      const a2 = a0 + step * 0.42
      const a3 = a0 + step * 0.62
      const a4 = a0 + step * 0.82
      const pts: [number, number][] = [
        [Math.cos(a0) * rOuter, Math.sin(a0) * rOuter],
        [Math.cos(a1) * rOuter, Math.sin(a1) * rOuter],
        [Math.cos(a2) * rRoot, Math.sin(a2) * rRoot],
        [Math.cos(a3) * rRoot, Math.sin(a3) * rRoot],
        [Math.cos(a4) * rOuter, Math.sin(a4) * rOuter],
      ]
      if (i === 0) hole.moveTo(pts[0][0], pts[0][1])
      for (const [x, y] of pts) hole.lineTo(x, y)
    }
    hole.closePath()
    shape.holes.push(hole)
  } else {
    const step = (Math.PI * 2) / teeth
    for (let i = 0; i < teeth; i++) {
      const a0 = i * step
      const a1 = a0 + step * 0.16
      const a2 = a0 + step * 0.34
      const a3 = a0 + step * 0.52
      const a4 = a0 + step * 0.72
      const pts: [number, number][] = [
        [Math.cos(a0) * rRoot, Math.sin(a0) * rRoot],
        [Math.cos(a1) * rRoot, Math.sin(a1) * rRoot],
        [Math.cos(a2) * rOuter, Math.sin(a2) * rOuter],
        [Math.cos(a3) * rOuter, Math.sin(a3) * rOuter],
        [Math.cos(a4) * rRoot, Math.sin(a4) * rRoot],
      ]
      if (i === 0) shape.moveTo(pts[0][0], pts[0][1])
      for (const [x, y] of pts) shape.lineTo(x, y)
    }
    shape.closePath()
    if (boreRadius > 0.002) {
      const hole = new THREE.Path()
      hole.absarc(0, 0, boreRadius, 0, Math.PI * 2, true)
      shape.holes.push(hole)
    }
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: width,
    bevelEnabled: true,
    bevelThickness: Math.min(0.006, width * 0.06),
    bevelSize: Math.min(0.005, module * 0.12),
    bevelSegments: 1,
    curveSegments: 24,
  })
  geo.translate(0, 0, -width / 2)
  return geo
}
