/**
 * Plant construction kit.
 *  - `B` merges hundreds of beams, pipes, bolts and plates into ONE geometry per paint colour, so a
 *    fully detailed machine still needs only a few draw calls.
 *  - `Ind` is a physically based material with object-space wear (dirt, rust, scratches), so parts
 *    need no UV layout and dirt does not slide over moving machinery.
 *  - `plantDims` is the single place for layout dimensions shared by several modules.
 */
import { useEffect, useMemo, useRef } from 'react'
import type { ThreeElements } from '@react-three/fiber'
import * as THREE from 'three'
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import grungeUrl from '../assets/env/grunge.jpg'
import { CASTER_TYPES } from '../sim/config'
import type { SimContext } from '../sim/engine'
import { useSimStore } from '../store/useSimStore'

export type V3 = [number, number, number]
type Axis = 'x' | 'y' | 'z'

// ---------------------------------------------------------------- layout

export const GROUND_Y = -1.5
export const ARM_R = 5.0 // m ladle arm radius (matches Section 32 turret test: 5 m)
/** Ladle shroud enters the tundish here; the nozzle to the mould is at x = 0, behind weir and dam. */
export const POUR_X = -1.3
export const TURRET_X = POUR_X - ARM_R

export function plantDims(ctx: SimContext) {
  const c = ctx.cfg
  const L = ctx.layout
  const g = L.geom
  const spec = CASTER_TYPES[c.type]
  const wM = c.widthMm / 1000
  const thM = spec.shape === 'round' ? wM : c.thicknessMm / 1000
  const pitch = spec.strandPitchM || 1.3
  const n = Math.max(1, c.strands)
  const offsets = Array.from({ length: n }, (_, i) => (n === 1 ? 0 : (i - (n - 1) / 2) * pitch))
  const strandHalf = ((n - 1) / 2) * (n === 1 ? 0 : pitch) + wM / 2 // outer edge of the outermost strand
  const tundishSpan = Math.max(3.6, n * (spec.strandPitchM || 1.4) + 1.6)
  const deckY = g.meniscusY + 0.1
  const xAt = (s: number) => g.radiusM + (s - g.arcEndS)
  const driveZ = -(strandHalf + 1.55)
  return {
    wM, thM, offsets, strandHalf, tundishSpan, deckY,
    openZ: Math.max(2.3, strandHalf + 1.2),
    deckHZ: Math.max(5.7, tundishSpan / 2 + 2),
    segSpan: strandHalf * 2 + 0.72,
    driveZ,
    heroZ: Math.min(-5.2, driveZ - 2.6),
    cutterX: xAt(L.cutterHomeS),
    runoutX: xAt(L.runoutEndS),
    craneY: deckY + 12,
    roofY: deckY + 16,
    hallZ: 16,
    hallX0: -19,
    hallX1: xAt(L.runoutEndS) + 17,
  }
}

// ---------------------------------------------------------------- paint

interface Paint { color: string; metal: number; rough: number; grime: number }
export const PAINT = {
  green: { color: '#5f9283', metal: 0.1, rough: 0.5, grime: 0.45 },
  grey: { color: '#a3a9ac', metal: 0.15, rough: 0.5, grime: 0.5 },
  machine: { color: '#7f888c', metal: 0.3, rough: 0.5, grime: 0.8 },
  dark: { color: '#4b5155', metal: 0.35, rough: 0.55, grime: 0.5 },
  orange: { color: '#d9742b', metal: 0.05, rough: 0.48, grime: 0.6 },
  yellow: { color: '#f0bd1a', metal: 0.05, rough: 0.45, grime: 0.3 },
  blue: { color: '#2c6cb5', metal: 0.1, rough: 0.4, grime: 0.3 },
  red: { color: '#c23127', metal: 0.05, rough: 0.42, grime: 0.3 },
  white: { color: '#dfe2e0', metal: 0.05, rough: 0.5, grime: 0.3 },
  water: { color: '#3f9a5c', metal: 0.1, rough: 0.42, grime: 0.3 },
  ladle: { color: '#7d6b60', metal: 0.35, rough: 0.7, grime: 0.95 },
  scale: { color: '#6b6460', metal: 0.5, rough: 0.6, grime: 0.95 },
  steel: { color: '#c3c8cc', metal: 0.92, rough: 0.32, grime: 0.12 },
  chrome: { color: '#eef1f3', metal: 1, rough: 0.12, grime: 0 },
  galv: { color: '#b9c0c4', metal: 0.7, rough: 0.45, grime: 0.3 },
  brass: { color: '#c9a24a', metal: 0.9, rough: 0.35, grime: 0.12 },
  copper: { color: '#d98753', metal: 0.95, rough: 0.28, grime: 0.12 },
  refractory: { color: '#d8d0c0', metal: 0, rough: 0.95, grime: 0.45 },
  concrete: { color: '#a5a29b', metal: 0, rough: 0.92, grime: 0.45 },
  rubber: { color: '#26282a', metal: 0, rough: 0.8, grime: 0.12 },
} satisfies Record<string, Paint>
export type PaintName = keyof typeof PAINT

const grungeTex = { value: null as THREE.Texture | null }
function grunge(): THREE.Texture {
  if (!grungeTex.value) {
    const t = new THREE.TextureLoader().load(grungeUrl)
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.anisotropy = 4
    grungeTex.value = t
  }
  return grungeTex.value
}

const VERT_DECL = `#include <common>
varying vec3 vObjP; varying vec3 vObjN;`
const VERT_MAIN = `#include <begin_vertex>
vObjP = transformed; vObjN = normal;
#ifdef USE_INSTANCING
  vObjP *= vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
  vObjP += fract(float(gl_InstanceID) * vec3(0.37, 0.71, 0.13)) * 5.0;
#endif`
const FRAG_DECL = `#include <common>
uniform sampler2D uGrunge; varying vec3 vObjP; varying vec3 vObjN; vec3 gWear;
vec3 triGrunge(vec3 p){ vec3 w = pow(abs(normalize(vObjN)), vec3(4.0)); w /= (w.x+w.y+w.z);
  return texture2D(uGrunge, p.zy).rgb*w.x + texture2D(uGrunge, p.xz).rgb*w.y + texture2D(uGrunge, p.xy).rgb*w.z; }`

/** Adds dirt, rust and roughness variation. Must stay a stable module-level function (shader cache). */
function patchWear(shader: THREE.WebGLProgramParametersWithUniforms) {
  grunge()
  shader.uniforms.uGrunge = grungeTex
  shader.vertexShader = shader.vertexShader.replace('#include <common>', VERT_DECL).replace('#include <begin_vertex>', VERT_MAIN)
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', FRAG_DECL)
    .replace('#include <color_fragment>', `#include <color_fragment>
      vec3 gA = triGrunge(vObjP * 0.31); vec3 gB = triGrunge(vObjP * 1.27 + 0.4);
      float rust = smoothstep(0.62, 0.95, gA.r * 0.65 + gB.r * 0.45) * GRIME;
      gWear = vec3(rust, gB.g, gA.b);
      diffuseColor.rgb *= mix(1.0, 0.55 + 0.75 * mix(gA.b, gB.b, 0.4), GRIME);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.20, 0.095, 0.045), rust * 0.7);`)
    .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
      roughnessFactor = clamp(roughnessFactor + (0.5 - gWear.y) * 0.3 * (0.4 + GRIME) + gWear.x * 0.35, 0.05, 1.0);`)
    .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
      metalnessFactor *= 1.0 - gWear.x * 0.8;`)
}

/** Glowing steel: emits its own (vertex/base) colour, broken up by dark, cooler oxide scale. */
function patchHot(shader: THREE.WebGLProgramParametersWithUniforms) {
  grunge()
  shader.uniforms.uGrunge = grungeTex
  shader.vertexShader = shader.vertexShader.replace('#include <common>', VERT_DECL).replace('#include <begin_vertex>', VERT_MAIN)
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', FRAG_DECL)
    .replace('#include <emissivemap_fragment>', `
      vec3 gA = triGrunge(vObjP * 0.7); vec3 gB = triGrunge(vObjP * 2.1 + 0.3);
      float flake = smoothstep(0.55, 0.85, gA.b * 0.55 + gB.r * 0.5);
      vec3 hot = diffuseColor.rgb;
      float heat = smoothstep(0.25, 0.75, hot.r);
      totalEmissiveRadiance = hot * heat * emissive.r * (1.0 - 0.62 * flake) * (0.8 + 0.4 * gB.g);
      diffuseColor.rgb = mix(diffuseColor.rgb * (0.35 + 0.3 * gA.b), vec3(0.09, 0.085, 0.09), flake * 0.7);`)
}

const definesFor = (grime: number) => ({ STANDARD: '', GRIME: grime.toFixed(2) })
const definesCache = new Map<number, Record<string, string>>()

type MatProps = Omit<ThreeElements['meshStandardMaterial'], 'color'>
/** Worn industrial paint/metal. `op` < 1 gives the see-through view. */
export function Ind({ p = 'grey', color, op = 1, hl = false, ...rest }: { p?: PaintName; color?: string; op?: number; hl?: boolean } & MatProps) {
  const paint = PAINT[p]
  let defines = definesCache.get(paint.grime)
  if (!defines) definesCache.set(paint.grime, (defines = definesFor(paint.grime)))
  const clear = op < 0.98
  const plain = useSimStore((s) => s.quality === 'low') // Low quality: flat paint, no rust and scratches
  return (
    <meshStandardMaterial
      key={(clear ? 'clear' : 'solid') + (plain ? '-plain' : '')} // three bakes "solid" into the shader, so rebuild when this flips
      color={color ?? paint.color}
      metalness={paint.metal}
      roughness={paint.rough}
      defines={defines}
      {...(plain ? {} : { onBeforeCompile: patchWear })}
      transparent={clear}
      opacity={op}
      depthWrite={!clear}
      emissive={hl ? '#ff7a1a' : '#000000'}
      emissiveIntensity={hl ? 0.22 : 0}
      {...rest}
    />
  )
}

/** Hot steel; `glow` scales the emitted light. */
export function HotSteel({ glow = 1.5, ...rest }: { glow?: number } & ThreeElements['meshStandardMaterial']) {
  return <meshStandardMaterial key={rest.transparent ? 'clear' : 'solid'} roughness={0.75} metalness={0.1} emissive="#ffffff" emissiveIntensity={glow} onBeforeCompile={patchHot} {...rest} />
}

/** Liquid steel. */
export function Molten({ glow = 2.6 }: { glow?: number }) {
  return <meshStandardMaterial color="#ff9b3d" emissive="#ff7a18" emissiveIntensity={glow} roughness={0.35} />
}

// ---------------------------------------------------------------- geometry builder

const UP = new THREE.Vector3(0, 1, 0)
const ALT = new THREE.Vector3(1, 0, 0)
const _a = new THREE.Vector3()
const _b = new THREE.Vector3()
const _m = new THREE.Matrix4()
const _q = new THREE.Quaternion()
const _e = new THREE.Euler()
const _s = new THREE.Vector3(1, 1, 1)

function toAxis(geo: THREE.BufferGeometry, axis: Axis) {
  if (axis === 'x') geo.rotateZ(-Math.PI / 2)
  if (axis === 'z') geo.rotateX(Math.PI / 2)
  return geo
}

/** Turned part with sharp shoulders (plain LatheGeometry smooths every edge into a blob). */
export function crispLathe(pts: [number, number][], seg = 36, arc = Math.PI * 2): THREE.BufferGeometry {
  const src = new THREE.LatheGeometry(pts.map(([r, h]) => new THREE.Vector2(r, h)), seg, 0, arc)
  const out = toCreasedNormals(src, 0.5)
  src.dispose()
  return out
}

export class B {
  private parts: THREE.BufferGeometry[] = []

  /** Add any geometry at a position / rotation. */
  add(src: THREE.BufferGeometry, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0): this {
    let geo = src
    if (!geo.index) {
      const n = geo.getAttribute('position').count
      geo.setIndex(Array.from({ length: n }, (_, i) => i))
    }
    for (const name of Object.keys(geo.attributes)) if (name !== 'position' && name !== 'normal') geo.deleteAttribute(name)
    geo.clearGroups()
    _m.compose(_a.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s)
    geo = geo.applyMatrix4(_m)
    this.parts.push(geo)
    return this
  }
  box(x: number, y: number, z: number, w: number, h: number, d: number, rx = 0, ry = 0, rz = 0) {
    return this.add(new THREE.BoxGeometry(w, h, d), x, y, z, rx, ry, rz)
  }
  /** Box with rounded edges, for castings and housings that need edge highlights. */
  rbox(x: number, y: number, z: number, w: number, h: number, d: number, r = 0.03) {
    return this.add(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), x, y, z)
  }
  cyl(x: number, y: number, z: number, r: number, h: number, axis: Axis = 'y', seg = 20, rTop = r) {
    return this.add(toAxis(new THREE.CylinderGeometry(rTop, r, h, seg), axis), x, y, z)
  }
  torus(x: number, y: number, z: number, R: number, r: number, axis: Axis = 'y', seg = 32) {
    const t = new THREE.TorusGeometry(R, r, 8, seg)
    t.rotateX(Math.PI / 2)
    return this.add(toAxis(t, axis), x, y, z)
  }
  sphere(x: number, y: number, z: number, r: number, seg = 12) {
    return this.add(new THREE.SphereGeometry(r, seg, Math.max(6, seg >> 1)), x, y, z)
  }
  lathe(pts: [number, number][], x = 0, y = 0, z = 0, axis: Axis = 'y', seg = 36, arc = Math.PI * 2) {
    return this.add(toAxis(crispLathe(pts, seg, arc), axis), x, y, z)
  }
  /** Extrude an XY outline along z, centred on z. */
  extrudeZ(outline: [number, number][], depth: number, x = 0, y = 0, z = 0, hole?: [number, number][]) {
    const shape = new THREE.Shape(outline.map(([u, v]) => new THREE.Vector2(u, v)))
    if (hole) shape.holes.push(new THREE.Path(hole.map(([u, v]) => new THREE.Vector2(u, v))))
    const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false })
    geo.translate(0, 0, -depth / 2)
    return this.add(geo, x, y, z)
  }
  /** Rectangular bar from a to b. */
  bar(a: V3, b: V3, w: number, h = w) {
    return this.along(a, b, (len) => new THREE.BoxGeometry(w, h, len))
  }
  rod(a: V3, b: V3, r: number, seg = 10) {
    return this.along(a, b, (len) => toAxis(new THREE.CylinderGeometry(r, r, len, seg), 'z'))
  }
  /** Rolled I/H section from a to b (h = depth, w = flange width). */
  beam(a: V3, b: V3, h: number, w = h * 0.55, t = Math.max(0.015, h * 0.07)) {
    this.along(a, b, (len) => new THREE.BoxGeometry(w, t, len).translate(0, h / 2 - t / 2, 0))
    this.along(a, b, (len) => new THREE.BoxGeometry(w, t, len).translate(0, -h / 2 + t / 2, 0))
    return this.along(a, b, (len) => new THREE.BoxGeometry(t * 0.8, h - t * 2, len))
  }
  private along(a: V3, b: V3, make: (len: number) => THREE.BufferGeometry) {
    _a.set(...a)
    _b.set(...b)
    const len = _a.distanceTo(_b)
    if (len < 1e-4) return this
    const mid = _a.clone().add(_b).multiplyScalar(0.5)
    const dir = _b.clone().sub(_a).divideScalar(len)
    _m.identity().lookAt(_b, _a, Math.abs(dir.y) > 0.99 ? ALT : UP)
    const geo = make(len).applyMatrix4(_m)
    return this.add(geo, mid.x, mid.y, mid.z)
  }
  /** Pipe with rounded elbows. */
  pipe(pts: V3[], r: number, seg = 10) {
    for (let i = 0; i < pts.length - 1; i++) this.rod(pts[i], pts[i + 1], r, seg)
    for (let i = 1; i < pts.length - 1; i++) this.sphere(...pts[i], r * 1.12, seg)
    return this
  }
  /** Ring of hexagon bolt heads. */
  bolts(x: number, y: number, z: number, R: number, n: number, axis: Axis, size: number) {
    for (let i = 0; i < n; i++) {
      const u = Math.cos((i / n) * Math.PI * 2) * R
      const v = Math.sin((i / n) * Math.PI * 2) * R
      const p: V3 = axis === 'x' ? [x, y + u, z + v] : axis === 'y' ? [x + u, y, z + v] : [x + u, y + v, z]
      this.cyl(...p, size, size * 0.9, axis, 6)
    }
    return this
  }
  /** Guard rail with posts, knee rail and toe plate. */
  rail(a: V3, b: V3, h = 1.1) {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])
    const n = Math.max(1, Math.round(len / 1.5))
    const lift = (p: V3, d: number): V3 => [p[0], p[1] + d, p[2]]
    this.rod(lift(a, h), lift(b, h), 0.026, 8)
    this.rod(lift(a, h * 0.55), lift(b, h * 0.55), 0.02, 6)
    this.bar(lift(a, 0.07), lift(b, 0.07), 0.012, 0.14)
    for (let i = 0; i <= n; i++) {
      const f = i / n
      const p: V3 = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]
      this.rod(p, lift(p, h), 0.024, 6)
    }
    return this
  }
  ladder(x: number, z: number, y0: number, y1: number, along: 'x' | 'z' = 'z') {
    const d = 0.22
    const at = (s: number, y: number): V3 => (along === 'z' ? [x, y, z + s * d] : [x + s * d, y, z])
    this.rod(at(-1, y0), at(-1, y1), 0.025, 6).rod(at(1, y0), at(1, y1), 0.025, 6)
    for (let y = y0 + 0.25; y < y1; y += 0.3) this.rod(at(-1, y), at(1, y), 0.014, 5)
    return this
  }
  /** Finned electric motor, shaft towards -axis. Length includes fan cowl. Returns body parts only. */
  motor(x: number, y: number, z: number, r: number, len: number, axis: 'x' | 'z') {
    const g: THREE.BufferGeometry[] = []
    const cyl = (rr: number, h: number, at: number) => g.push(new THREE.CylinderGeometry(rr, rr, h, 24).translate(0, at, 0))
    cyl(r * 0.84, len * 0.74, 0)
    cyl(r, len * 0.05, -len * 0.38)
    cyl(r, len * 0.05, len * 0.36)
    cyl(r * 0.95, len * 0.16, len * 0.44)
    const fin = r * 0.18
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 2
      g.push(new THREE.BoxGeometry(fin, len * 0.7, r * 0.035).translate(r * 0.9, 0, 0).rotateY(a))
    }
    for (const geo of g) this.add(toAxis(geo, axis), x, y, z)
    this.rbox(x, y + r * 1.12, z, r * 0.95, r * 0.5, r * 0.95, r * 0.08)
    return this
  }
  build(): THREE.BufferGeometry {
    const merged = this.parts.length ? mergeGeometries(this.parts, false) : new THREE.BufferGeometry()
    this.parts.forEach((p) => p.dispose())
    this.parts = []
    return merged
  }
}

export type PartSet = Partial<Record<PaintName, THREE.BufferGeometry>>

/** Build a set of merged geometries, one per paint. Rebuilds (and frees memory) when `deps` change. */
export function useParts(make: (m: (p: PaintName) => B) => void, deps: React.DependencyList): PartSet {
  const makeRef = useRef(make)
  makeRef.current = make
  const parts = useMemo(() => {
    const bs: Partial<Record<PaintName, B>> = {}
    makeRef.current((p) => (bs[p] ??= new B()))
    const out: PartSet = {}
    for (const k of Object.keys(bs) as PaintName[]) out[k] = bs[k]!.build()
    return out
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
  useEffect(() => () => Object.values(parts).forEach((g) => g.dispose()), [parts])
  return parts
}

/** Render a PartSet: one mesh per paint. `tint` overrides individual paint colours. */
export function Parts({ parts, op = 1, hl = false, tint, shadow = true }: { parts: PartSet; op?: number; hl?: boolean; tint?: Partial<Record<PaintName, string>>; shadow?: boolean }) {
  return (
    <>
      {(Object.keys(parts) as PaintName[]).map((p) => (
        <mesh key={p} geometry={parts[p]} castShadow={shadow && op > 0.6} receiveShadow>
          <Ind p={p} op={op} hl={hl} color={tint?.[p]} />
        </mesh>
      ))}
    </>
  )
}
