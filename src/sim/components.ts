/**
 * Component catalogue: every selectable subsystem in the 3D caster, its camera focus target,
 * default transparency support, and engineering metadata keys.
 */
export type ComponentId =
  | 'structure'
  | 'turret'
  | 'ladle'
  | 'tundish'
  | 'sen'
  | 'mould'
  | 'oscillator'
  | 'strand'
  | 'segments'
  | 'sprays'
  | 'drives'
  | 'gearbox'
  | 'cardan'
  | 'dummyBar'
  | 'cutter'
  | 'rollerTable'
  | 'slabYard'
  | 'hydraulics'
  | 'waterSystem'
  | 'pulpit'

export type CameraPresetId =
  | 'full'
  | 'side'
  | 'top'
  | 'turret'
  | 'tundish'
  | 'mould'
  | 'oscillator'
  | 'segment'
  | 'straightener'
  | 'driveStation'
  | 'gearbox'
  | 'dummyBar'
  | 'torch'

export type InspectionMode =
  | 'normal'
  | 'longitudinalSection'
  | 'crossSection'
  | 'explodedMould'
  | 'explodedSegment'
  | 'explodedGearbox'
  | 'torqueFlow'
  | 'waterFlow'
  | 'temperature'
  | 'maintenance'
  | 'breakout'
  | 'slabQuality'

export interface ComponentMeta {
  id: ComponentId
  cameraPreset: CameraPresetId
  hasShell: boolean // becomes see-through in transparent view
  category: 'steel' | 'guide' | 'drive' | 'exit' | 'auxiliary'
}

export const COMPONENTS: ComponentMeta[] = [
  { id: 'structure', cameraPreset: 'full', hasShell: true, category: 'auxiliary' },
  { id: 'turret', cameraPreset: 'turret', hasShell: false, category: 'steel' },
  { id: 'ladle', cameraPreset: 'turret', hasShell: true, category: 'steel' },
  { id: 'tundish', cameraPreset: 'tundish', hasShell: true, category: 'steel' },
  { id: 'sen', cameraPreset: 'mould', hasShell: true, category: 'steel' },
  { id: 'mould', cameraPreset: 'mould', hasShell: true, category: 'steel' },
  { id: 'oscillator', cameraPreset: 'oscillator', hasShell: false, category: 'guide' },
  { id: 'strand', cameraPreset: 'side', hasShell: true, category: 'steel' },
  { id: 'segments', cameraPreset: 'segment', hasShell: true, category: 'guide' },
  { id: 'sprays', cameraPreset: 'segment', hasShell: false, category: 'guide' },
  { id: 'drives', cameraPreset: 'driveStation', hasShell: true, category: 'drive' },
  { id: 'gearbox', cameraPreset: 'gearbox', hasShell: true, category: 'drive' },
  { id: 'cardan', cameraPreset: 'driveStation', hasShell: false, category: 'drive' },
  { id: 'dummyBar', cameraPreset: 'dummyBar', hasShell: false, category: 'exit' },
  { id: 'cutter', cameraPreset: 'torch', hasShell: true, category: 'exit' },
  { id: 'rollerTable', cameraPreset: 'torch', hasShell: false, category: 'exit' },
  { id: 'slabYard', cameraPreset: 'full', hasShell: false, category: 'exit' },
  { id: 'hydraulics', cameraPreset: 'full', hasShell: true, category: 'auxiliary' },
  { id: 'waterSystem', cameraPreset: 'full', hasShell: true, category: 'auxiliary' },
  { id: 'pulpit', cameraPreset: 'full', hasShell: true, category: 'auxiliary' },
]

export interface CameraTarget {
  position: [number, number, number]
  target: [number, number, number]
}

export function cameraForPreset(preset: CameraPresetId, meniscusY: number, radiusM: number, supportedLengthM: number): CameraTarget {
  const arcEndX = radiusM
  const cutterX = radiusM + Math.max(0, supportedLengthM - (meniscusY - radiusM + (Math.PI / 2) * radiusM)) + 3
  switch (preset) {
    case 'full':
      return { position: [15, meniscusY + 7.5, 39], target: [8.5, meniscusY * 0.62, 0] }
    case 'side':
      return { position: [10, meniscusY * 0.56, 38], target: [10, meniscusY * 0.52, 0] }
    case 'top':
      return { position: [11, meniscusY + 34, 0.1], target: [11, 0, 0] }
    case 'turret':
      return { position: [-9, meniscusY + 11, 13], target: [-2, meniscusY + 5.5, 0] }
    case 'tundish':
      return { position: [4.5, meniscusY + 4.8, 7.5], target: [0, meniscusY + 2.1, 0] }
    case 'mould':
      return { position: [2.5, meniscusY - 0.85, 2.15], target: [0, meniscusY - 0.42, 0] }
    case 'oscillator':
      return { position: [-3.4, meniscusY - 1.7, 3.4], target: [-0.8, meniscusY - 0.75, 0] }
    case 'segment':
      return { position: [radiusM * 0.42 + 2.4, radiusM * 0.58 + 1.6, 4.9], target: [radiusM * 0.35, radiusM * 0.55, 0] }
    case 'straightener':
      return { position: [arcEndX + 2.5, 3.4, 7.5], target: [arcEndX + 0.5, 0.3, 0] }
    case 'driveStation':
      return { position: [arcEndX - 0.6, 1.6, -6.2], target: [arcEndX + 0.3, 0, -2.2] }
    case 'gearbox':
      return { position: [arcEndX + 6.2, 2.1, -8.4], target: [arcEndX + 4.2, 0.3, -5.2] }
    case 'dummyBar':
      return { position: [cutterX + 2, 4.5, 10], target: [cutterX + 2, 0.4, 0] }
    case 'torch':
      return { position: [cutterX + 1.5, 4.2, 8.2], target: [cutterX + 0.5, 0.6, 0] }
  }
}
