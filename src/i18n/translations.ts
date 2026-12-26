/**
 * Full English and German localization for UI, components, faults, states, alarms,
 * caster types, slab defects, maintenance topics, and technical sales checklist.
 */
import type { Lang } from '../store/useSimStore'
import type { CasterTypeId } from '../sim/config'
import type { ComponentId, CameraPresetId, InspectionMode } from '../sim/components'
import type { FaultId } from '../sim/faults'
import type { InterlockId, OpState } from '../sim/engine'
import type { DefectId } from '../store/useSimStore'

export interface Bilingual {
  en: string
  de: string
}

export function t(b: Bilingual, lang: Lang): string {
  return b[lang]
}

export function fmt(template: string, params?: Record<string, string | number>): string {
  if (!params) return template
  return template.replace(/\{(\w+)\}/g, (_, k) => String(params[k] ?? `{${k}}`))
}

export const UI = {
  appTitle: { en: 'Industrial Continuous Casting Machine 3D Simulator', de: 'Industrielle Stranggießanlage 3D-Simulator' },
  shortTitle: { en: 'Continuous Caster 3D', de: 'Stranggießanlage 3D' },
  notice: {
    en: 'Educational simulator. Not for equipment selection, safety design or real caster operation.',
    de: 'Lern-Simulator. Nicht für Geräteauslegung, Sicherheitsplanung oder realen Anlagenbetrieb geeignet.',
  },
  calcNotice: {
    en: 'Preliminary educational calculations — not an equipment selection or quotation.',
    de: 'Vorläufige Lehrberechnungen — keine Auslegung und kein Angebot.',
  },
  monitoringNotice: {
    en: 'Fictional educational signals coupled to active faults — not a real machinery diagnosis.',
    de: 'Fiktive Lernsignale gekoppelt an aktive Störungen — keine reale Maschinendiagnose.',
  },
  qualityNotice: {
    en: 'Simplified teaching rule — not a metallurgical quality prediction.',
    de: 'Vereinfachte Lehrregel — keine metallurgische Qualitätsvorhersage.',
  },
  maintenanceNotice: {
    en: 'Conceptual overview only — not an operating, repair or safety procedure. Real maintenance requires qualified personnel and full isolation from all energy sources (LOTO).',
    de: 'Nur konzeptionelle Übersicht — keine Betriebs-, Reparatur- oder Sicherheitsanweisung. Reale Arbeiten erfordern Fachpersonal und allpolige Freischaltung aller Energiequellen.',
  },
  authorCredit: { en: 'Developed by Reza Mardani', de: 'Entwickelt von Reza Mardani' },

  // Top bar
  play: { en: 'Play', de: 'Start' },
  pause: { en: 'Pause', de: 'Pause' },
  reset: { en: 'Reset', de: 'Zurücksetzen' },
  resetStart: { en: 'Cold Start', de: 'Kaltstart' },
  transparentView: { en: 'Transparent View', de: 'Transparent-Ansicht' },
  recordVideo: { en: 'Record Video', de: 'Video aufnehmen' },
  stopRecord: { en: 'Stop Recording', de: 'Aufnahme stoppen' },
  cameraTour: { en: 'Steel Tour', de: 'Stahl-Fahrt' },
  slowMo: { en: 'Slow-Mo', de: 'Zeitlupe' },
  fullscreen: { en: 'Fullscreen', de: 'Vollbild' },
  speed: { en: 'Speed', de: 'Zeitfaktor' },
  searchPlaceholder: { en: 'Search components, lessons, terms...', de: 'Suche Komponenten, Lektionen, Begriffe...' },
  quality: { en: 'Graphics', de: 'Grafik' },
  scalePerson: { en: 'Scale Person', de: 'Maßstabsfigur' },
  sensorsOverlay: { en: 'Sensors', de: 'Sensoren' },

  // Panel tabs
  tabTree: { en: 'Machine', de: 'Anlage' },
  tabConfig: { en: 'Configurator', de: 'Konfigurator' },
  tabLessons: { en: 'Academy', de: 'Akademie' },
  tabFaults: { en: 'Faults', de: 'Störungen' },
  tabDetails: { en: 'Inspector', de: 'Inspektor' },
  tabCalc: { en: 'Calculators', de: 'Rechner' },
  tabHmi: { en: 'HMI & Ops', de: 'HMI & Betrieb' },
  tabMonitoring: { en: 'Monitoring', de: 'Zustand' },
  tabQuality: { en: 'Slab Quality', de: 'Qualität' },
  tabMaintenance: { en: 'Maintenance', de: 'Wartung' },
  tabAbout: { en: 'About', de: 'Info' },
  tabTrends: { en: 'Trends', de: 'Verläufe' },
  tabThermal: { en: 'Strand Temp & Shell', de: 'Strangtemp. & Schale' },
  tabAlarms: { en: 'Alarms', de: 'Alarme' },
  tabInterlocks: { en: 'Interlocks', de: 'Verriegelungen' },
  tabSlabs: { en: 'Slabs & Balance', de: 'Brammen & Bilanz' },

  // Transparency & inspection controls
  globalTransparency: { en: 'Whole Machine Transparency', de: 'Transparenz Gesamtanlage' },
  selectedTransparency: { en: 'Selected Component Transparency', de: 'Transparenz ausgewählte Komponente' },
  shellTransparency: { en: 'Strand Shell Transparency (Liquid Core)', de: 'Strangschalen-Transparenz (Sumpf)' },
  crossSectionPos: { en: 'Cross-Section Position s', de: 'Querschnitt-Position s' },
  explodeAmount: { en: 'Exploded Factor', de: 'Explosionsgrad' },
  oscExaggerate: { en: 'Exaggerated Oscillation (10×)', de: 'Oszillation überhöht (10×)' },
  noNegativeStrip: { en: 'No negative strip', de: 'Keine Negativ-Strip-Zeit' },
  applyConfig: { en: 'Apply Configuration', de: 'Konfiguration anwenden' },
  exportJson: { en: 'Export JSON', de: 'JSON exportieren' },
  importJson: { en: 'Import JSON', de: 'JSON importieren' },
  ladleChangeBtn: { en: 'Demo Ladle Change', de: 'Pfannenwechsel starten' },
  protectionAuto: { en: 'Virtual Protective Response', de: 'Virtuelle Schutzreaktion' },
  clearFaults: { en: 'Clear All Faults', de: 'Alle Störungen löschen' },
  gearboxView: { en: 'Gearbox View', de: 'Getriebe-Ansicht' },
  gbExternal: { en: 'External', de: 'Außen' },
  gbTransparent: { en: 'Transparent', de: 'Transparent' },
  gbSection: { en: 'Cutaway', de: 'Schnitt' },
  gbExploded: { en: 'Exploded', de: 'Explodiert' },
  gbSlowMo: { en: 'Gearbox Slow Motion (True Speed Shown)', de: 'Getriebe-Zeitlupe (echte Drehzahl angezeigt)' },
  salesChecklist: { en: 'Technical Sales Inquiry Checklist (Withdrawal Drives)', de: 'Anfrage-Checkliste Technischer Vertrieb (Treibrollen-Antriebe)' },
} as const

export const CASTER_TYPE_INFO: Record<
  CasterTypeId,
  { name: Bilingual; summary: Bilingual; advantages: Bilingual; limits: Bilingual }
> = {
  A: {
    name: { en: 'Type A — Curved Slab Caster (Straight Mould)', de: 'Typ A — Bogen-Brammenanlage (gerade Kokille)' },
    summary: {
      en: 'Single-strand 1,600 × 230 mm slab caster with vertical bending zone, 10 m radius arc, and 20 withdrawal/straightening drives.',
      de: 'Einsträngige 1.600 × 230 mm Brammenanlage mit Vertikal-Biegezone, 10 m Radius und 20 Treib-/Richtantrieben.',
    },
    advantages: {
      en: 'High throughput (~240 t/h), vertical zone promotes inclusion flotation, wide flat-product portfolio for hot strip and plate mills.',
      de: 'Hoher Durchsatz (~240 t/h), Vertikalzone begünstigt Einschlussabscheidung, breites Flachstahlprogramm für Warmband und Grobblech.',
    },
    limits: {
      en: 'High ferrostatic load (~8.6 bar) demands heavy multi-roll segments, large building height, and tight roll-gap tolerances.',
      de: 'Hoher ferrostatischer Druck (~8,6 bar) erfordert schwere Mehrrollen-Segmente, große Bauhöhe und enge Spalt-Toleranzen.',
    },
  },
  B: {
    name: { en: 'Type B — Multi-Strand Billet Caster (6 Strands)', de: 'Typ B — Mehrstrang-Knüppelanlage (6 Stränge)' },
    summary: {
      en: '6-strand 150 × 150 mm square billet caster for long products (rebar, wire rod, light sections) at higher casting speed.',
      de: '6-strängige 150 × 150 mm Knüppelanlage für Langprodukte (Betonstahl, Walzdraht, leichte Profile) bei hoher Gießgeschwindigkeit.',
    },
    advantages: {
      en: 'Compact footprint per strand, rapid solidification (short metallurgical length), flexible strand count for EAF meltshops.',
      de: 'Kompakte Bauweise je Strang, schnelle Durcherstarrung (kurze metallurgische Länge), flexible Strangzahl für EAF-Stahlwerke.',
    },
    limits: {
      en: 'Small cross-section sensitive to nozzle clogging and rhomboidity; open-stream or compact SEN limits inclusion cleanliness.',
      de: 'Kleiner Querschnitt empfindlich gegen Zusetzen und Rhomboidität; enge Tauchrohr-Geometrie erschwert Reinheitsgrad.',
    },
  },
  C: {
    name: { en: 'Type C — Multi-Strand Bloom Caster (4 Strands)', de: 'Typ C — Mehrstrang-Vorblockanlage (4 Stränge)' },
    summary: {
      en: '4-strand 300 × 250 mm bloom caster feeding heavy structural, rail, and seamless tube mills with 14 m radius.',
      de: '4-strängige 300 × 250 mm Vorblockanlage für schwere Profile, Schienen und nahtlose Rohre mit 14 m Radius.',
    },
    advantages: {
      en: 'Large radius keeps straightening strain low for crack-sensitive high-carbon and alloy grades; good internal soundness with soft reduction.',
      de: 'Großer Radius hält Richtdehnung für rissempfindliche hochgekohlte und legierte Güten niedrig; gute Kernqualität mit Soft-Reduction.',
    },
    limits: {
      en: 'Slow casting speed (~0.9 m/min), long solidification time (~20 min) and long supported machine length.',
      de: 'Niedrige Gießgeschwindigkeit (~0,9 m/min), lange Erstarrungszeit (~20 min) und lange Stützlänge.',
    },
  },
  D: {
    name: { en: 'Type D — Multi-Strand Round Caster (4 Strands)', de: 'Typ D — Mehrstrang-Rundstranganlage (4 Stränge)' },
    summary: {
      en: '4-strand Ø 200 mm round caster specifically built for seamless pipe piercing mills and forged bar stock.',
      de: '4-strängige Ø 200 mm Rundstranganlage speziell für nahtlose Rohrwalzwerke (Schrägwalzwerk) und Schmiedestahl.',
    },
    advantages: {
      en: 'Symmetric cooling reduces corner cracking; round shape feeds tube mills directly without square-to-round breakdown.',
      de: 'Symmetrische Kühlung vermeidet Kantenrisse; Rundformat speist Rohrwalzwerke direkt ohne Vorprofilieren.',
    },
    limits: {
      en: 'Requires profiled/grooved rolls, electromagnetic stirring is often needed for central soundness, uneven mould gap causes ovality.',
      de: 'Erfordert profilierte Rollen; elektromagnetisches Rühren meist nötig; ungleichmäßiger Kokillenspalt führt zu Ovalität.',
    },
  },
  E: {
    name: { en: 'Type E — Thin Slab Caster (1,500 × 60 mm)', de: 'Typ E — Dünnbrammenanlage (1.500 × 60 mm)' },
    summary: {
      en: 'High-speed 1,500 × 60 mm thin slab caster (~5.0 m/min) with funnel mould and compact 5 m radius for direct strip production.',
      de: 'Hochgeschwindigkeits-Dünnbrammenanlage 1.500 × 60 mm (~5,0 m/min) mit Trichterkokille und kompaktem 5 m Radius.',
    },
    advantages: {
      en: 'Very short metallurgical length (~7–12 m), low energy loss before direct rolling, compact plant layout.',
      de: 'Sehr kurze metallurgische Länge (~7–12 m), geringe Wärmeverluste vor Direkteinsatz im Walzwerk, kompakte Bauweise.',
    },
    limits: {
      en: 'Very high mould heat flux, demanding meniscus control at 5 m/min, narrow funnel SEN requires stopper rod (slide gate blocked here).',
      de: 'Sehr hohe Kokillen-Wärmestromdichte, anspruchsvolle Spiegelregelung bei 5 m/min, enger Trichter erfordert Stopfenstange (Schieber gesperrt).',
    },
  },
}

export const CAMERA_PRESET_LABELS: Record<CameraPresetId, Bilingual> = {
  full: { en: 'Full Machine', de: 'Gesamtanlage' },
  side: { en: 'Side Section', de: 'Seitenansicht' },
  top: { en: 'Top View', de: 'Draufsicht' },
  turret: { en: 'Ladle Turret', de: 'Pfannendrehturm' },
  tundish: { en: 'Tundish', de: 'Verteiler' },
  mould: { en: 'Mould', de: 'Kokille' },
  oscillator: { en: 'Oscillator', de: 'Oszillator' },
  segment: { en: 'Arc Segment', de: 'Bogensegment' },
  straightener: { en: 'Straightener', de: 'Richtmaschine' },
  driveStation: { en: 'Drive Station', de: 'Antriebsstation' },
  gearbox: { en: 'Planetary Gearbox', de: 'Planetengetriebe' },
  dummyBar: { en: 'Dummy Bar', de: 'Kaltstrang' },
  torch: { en: 'Torch Cutter', de: 'Brennschneider' },
}

export const INSPECTION_MODE_LABELS: Record<InspectionMode, Bilingual> = {
  normal: { en: 'Standard View', de: 'Standard' },
  longitudinalSection: { en: 'Longitudinal Section', de: 'Längsschnitt' },
  crossSection: { en: 'Strand Cross-Section', de: 'Strang-Querschnitt' },
  explodedMould: { en: 'Exploded Mould', de: 'Kokille explodiert' },
  explodedSegment: { en: 'Exploded Segment', de: 'Segment explodiert' },
  explodedGearbox: { en: 'Exploded Gearbox', de: 'Getriebe explodiert' },
  torqueFlow: { en: 'Torque Flow', de: 'Drehmomentfluss' },
  waterFlow: { en: 'Water Flow', de: 'Wasserfluss' },
  temperature: { en: 'Temperature Color', de: 'Temperaturfarben' },
  maintenance: { en: 'Maintenance Anatomy', de: 'Wartungs-Anatomie' },
  breakout: { en: 'Breakout Teaching', de: 'Durchbruch-Lernansicht' },
  slabQuality: { en: 'Slab Quality 3D', de: 'Brammenqualität 3D' },
}

export const COMPONENT_INFO: Record<
  ComponentId,
  { name: Bilingual; fn: Bilingual; construction: Bilingual; importance: Bilingual }
> = {
  structure: {
    name: { en: 'Steel Structure & Casting Platform', de: 'Stahlbau & Gießbühne' },
    fn: { en: 'Supports the ladle turret, tundish car, mould floor, segments, walkways, stairs, and crane runways.', de: 'Trägt Pfannendrehturm, Verteilerwagen, Gießbühne, Segmente, Bühnen, Treppen und Kranbahnen.' },
    construction: { en: 'Heavy welded H-columns, box girders, heat-shielded casting deck, gratings, and safety railings.', de: 'Schwere geschweißte H-Stützen, Kastenträger, hitzegeschützte Gießbühne, Gitterroste und Geländer.' },
    importance: { en: 'Must maintain rigid alignment between mould, segments, and straightener despite thermal expansion and crane loads.', de: 'Muss präzise Ausrichtung zwischen Kokille, Segmenten und Richtmaschine trotz Wärmedehnung und Kranlasten halten.' },
  },
  turret: {
    name: { en: 'Ladle Turret', de: 'Pfannendrehturm' },
    fn: { en: 'Holds two steel ladles and rotates 180° during sequence casting so the full ladle replaces the empty one without stopping.', de: 'Trägt zwei Stahlgießpfannen und dreht im Sequenzguss um 180°, sodass die volle Pfanne die leere unterbrechungsfrei ersetzt.' },
    construction: { en: 'Central pedestal, large-diameter slewing bearing, dual cantilever arms, lifting cylinders, gear drive, brake, and emergency pneumatic/hydraulic drive.', de: 'Zentralsäule, Großwälzlager (Drehverbindung), zwei Kragarme, Hubzylinder, Zahnkranzantrieb, Bremse und Notantrieb.' },
    importance: { en: 'Carries huge one-sided overturning moments (~12.75 MNm for 260 t at 5 m); emergency drive prevents freezing steel over the tundish during power loss.', de: 'Nimmt enorme einseitige Kippmomente (~12,75 MNm bei 260 t an 5 m) auf; Notantrieb verhindert Einfrieren bei Stromausfall.' },
  },
  ladle: {
    name: { en: 'Steel Ladles & Shroud', de: 'Gießpfannen & Schattenrohr' },
    fn: { en: 'Transfers liquid steel (~1,560 °C) from secondary metallurgy to the tundish while shielding the stream from air.', de: 'Übergibt Flüssigstahl (~1.560 °C) aus der Sekundärmetallurgie in den Verteiler und schützt den Gießstrahl vor Luft.' },
    construction: { en: 'Steel shell with refractory lining, bottom slide gate valve, refractory ladle shroud with argon sealing ring, and weighing load cells.', de: 'Stahlmantel mit Feuerfestzustellung, Bodenschieber, Feuerfest-Schattenrohr mit Argon-Dichtring und Wiegezellen.' },
    importance: { en: 'Slide gate controls tundish level; intact argon shroud prevents re-oxidation and alumina inclusions.', de: 'Bodenschieber regelt den Verteilerstand; dichtes Schattenrohr verhindert Rückoxidation und Tonerdeeinschlüsse.' },
  },
  tundish: {
    name: { en: 'Tundish, Car & Flow Control', de: 'Verteiler, Wagen & Flussregelung' },
    fn: { en: 'Acts as a liquid steel buffer (~8–9 min during ladle change), distributes steel to strands, and floats non-metallic inclusions into the slag.', de: 'Wirkt als Flüssigstahl-Puffer (~8–9 min beim Pfannenwechsel), verteilt Stahl auf Stränge und scheidet Einschlüsse in die Schlacke ab.' },
    construction: { en: 'Refractory-lined steel vessel on rail-mounted tundish car, insulated cover, internal dam & weir baffles, and stopper rod or slide gate.', de: 'Feuerfest zugestelltes Stahlgefäß auf schienengebundenem Verteilerwagen, Deckel, Damm & Wehr sowie Stopfenstange oder Schieber.' },
    importance: { en: 'Dam and weir lengthen residence time for cleaner steel; stopper rod holds mould meniscus level within ±2–3 mm.', de: 'Damm und Wehr verlängern die Verweilzeit für reineren Stahl; Stopfenstange hält den Gießspiegel auf ±2–3 mm genau.' },
  },
  sen: {
    name: { en: 'Submerged Entry Nozzle (SEN)', de: 'Tauchrohr (SEN)' },
    fn: { en: 'Conducts liquid steel below the mould meniscus without air contact and establishes a stable double-roll flow pattern.', de: 'Leitet Flüssigstahl luftdicht unter den Gießspiegel und erzeugt eine stabile Doppelwirbel-Strömung.' },
    construction: { en: 'Alumina-graphite refractory tube with zirconia slag-band and dual downward-angled exit ports, optionally purged with argon.', de: 'Tonerde-Graphit-Feuerfestrohr mit Zirkonoxid-Schlackenband und zwei abwärts gerichteten Austrittsöffnungen, optional mit Argon-Spülung.' },
    importance: { en: 'Port angle controls meniscus wave stability; alumina clogging narrows the bore and causes asymmetric flow and level swings.', de: 'Austrittswinkel bestimmt Spiegelruhe; Tonerde-Zusetzen verengt den Querschnitt und verursacht schiefe Strömung und Spiegelschwankungen.' },
  },
  mould: {
    name: { en: 'Water-Cooled Copper Mould', de: 'Wassergekühlte Kupferkokille' },
    fn: { en: 'Forms the initial solid steel shell (~20 mm at mould exit) by intense primary heat extraction (~1.5 MW/m²).', de: 'Bildet die erste feste Strangschale (~20 mm am Kokillenaustritt) durch hohe Primärwärmeabfuhr (~1,5 MW/m²).' },
    construction: { en: 'Two wide and two adjustable narrow copper plates with machined cooling water slots, bolted to heavy steel water jackets; mould powder forms liquid slag lubricant.', de: 'Zwei Breit- und zwei verstellbare Schmal-Kupferplatten mit Kühlkanälen auf Stahl-Wasserkästen; Gießpulver bildet flüssigen Schmierfilm.' },
    importance: { en: 'Narrow face taper matches steel shrinkage; embedded thermocouple grids detect sticking shells before a breakout can occur.', de: 'Schmalseiten-Konizität folgt der Schrumpfung; Thermoelement-Matrizen erkennen Kleber vor einem Durchbruch.' },
  },
  oscillator: {
    name: { en: 'Mould Oscillator', de: 'Kokillenoszillator' },
    fn: { en: 'Moves the mould sinusoidally up and down so the newly frozen shell does not stick to the copper walls and heals incipient tears.', de: 'Bewegt die Kokille sinusförmig auf und ab, damit die dünne Schale nicht an der Kupferwand klebt und kleine Risse heilen.' },
    construction: { en: 'Servo-hydraulic cylinders on leaf springs (default) or motor, gearbox and eccentric shaft drive with resonant table.', de: 'Servohydraulik-Zylinder auf Blattfedern (Standard) oder Motor, Getriebe und Exzenterwelle mit Oszillationstisch.' },
    importance: { en: 'During negative strip time the mould moves down faster than the strand, compressing the shell and drawing liquid slag into the gap.', de: 'Während der Negativ-Strip-Zeit bewegt sich die Kokille schneller abwärts als der Strang, staucht die Schale und zieht Schlacke in den Spalt.' },
  },
  strand: {
    name: { en: 'Solidifying Steel Strand', de: 'Erstarrender Stahlstrang' },
    fn: { en: 'Continuous solid steel tube enclosing a tapering liquid core (metallurgical crater) that freezes completely at the metallurgical length.', de: 'Kontinuierliches festes Stahlrohr mit zulaufendem Flüssigkern (Sumpf), das an der Sumpfspitze vollständig erstarrt.' },
    construction: { en: 'Shell thickness grows roughly as e = K·√t; bends into the 10 m arc and straightens back to horizontal.', de: 'Schalendicke wächst näherungsweise nach e = K·√t; wird in den 10 m Bogen gebogen und wieder gerichtet.' },
    importance: { en: 'Must be completely solid before torch cutting and inside the supported machine length to avoid catastrophic liquid core bulging.', de: 'Muss vor dem Brennschneiden und innerhalb der Stützlänge durcherstarrt sein, um gefährliches Ausbauchen zu verhindern.' },
  },
  segments: {
    name: { en: 'Strand Guide & Segments', de: 'Strangführung & Segmente' },
    fn: { en: 'Contains ferrostatic pressure (~8.6 bar at bottom), limits inter-roll bulging, bends and straightens the strand, and supports soft reduction.', de: 'Nimmt ferrostatischen Druck (~8,6 bar unten) auf, begrenzt Ausbauchen zwischen Rollen, biegt/richtet den Strang und ermöglicht Soft-Reduction.' },
    construction: { en: 'Modular upper/lower frames, 6 split-roll pairs per segment, internally water-cooled rolls, grease-lubricated spherical roller bearings, tie rods, and 4 hydraulic clamping cylinders.', de: 'Modulare Ober-/Unterrahmen, 6 geteilte Rollenpaare je Segment, innengekühlte Rollen, fettgeschmierte Pendelrollenlager, Zuganker und 4 Hydraulik-Klemmzylinder.' },
    importance: { en: 'Accurate roll gap and alignment prevent internal cracks and center segregation; segments are crane-exchangeable as complete cassettes.', de: 'Präziser Rollenspalt verhindert Innenrisse und Kernseigerung; Segmente sind als komplette Kassetten per Kran wechselbar.' },
  },
  sprays: {
    name: { en: 'Secondary Spray Cooling', de: 'Sekundärkühlung (Spritzkühlung)' },
    fn: { en: 'Extracts the bulk of latent and sensible heat (~90 %) after the mould via zone-controlled water or air-mist nozzles.', de: 'Führt den Großteil der Erstarrungs- und Abkühlwärme (~90 %) nach der Kokille über zonengeregelte Wasser- oder Zweistoffdüsen ab.' },
    construction: { en: '6 cooling zones with independent inner-radius and outer-radius headers, spray nozzles between rolls, and steam exhaust hood.', de: '6 Kühlzonen mit getrennten Innen- und Außenbogen-Verteilern, Spritzdüsen zwischen den Rollen und Schwadenabzug.' },
    importance: { en: 'Controls surface and corner temperature through the straightener to avoid the 700–900 °C low-ductility trough where transverse corner cracks form.', de: 'Steuert Oberflächen- und Kantentemperatur beim Richten außerhalb des 700–900 °C Duktilitätstals gegen Querkantenrisse.' },
  },
  drives: {
    name: { en: 'Withdrawal & Straightening Drives', de: 'Treib- & Richtantriebe' },
    fn: { en: 'Pulls the strand (and dummy bar at start-up) steadily through the curved guide and straightener against friction and bending resistance.', de: 'Zieht den Strang (und beim Angießen den Kaltstrang) gleichmäßig gegen Reibung und Biegewiderstand durch Bogen und Richtzone.' },
    construction: { en: '20 driven rolls, each powered by an induction motor on VFD, holding brake, elastic coupling, high-ratio bevel-planetary gearbox, and cardan shaft.', de: '20 Treibrollen, jeweils mit Drehstrommotor am Frequenzumrichter, Haltebremse, elastischer Kupplung, hochübersetztem Kegel-Planetengetriebe und Gelenkwelle.' },
    importance: { en: 'Motors stand outside the hot steam zone; VFD droop control shares torque evenly so no roll slips or overloads, even if one drive trips.', de: 'Motoren stehen außerhalb der heißen Dampfzone; Statik-Regelung (Droop) verteilt das Drehmoment gleichmäßig auch bei Ausfall eines Antriebs.' },
  },
  gearbox: {
    name: { en: 'Bevel-Planetary Gearbox (i = 702)', de: 'Kegel-Planetengetriebe (i = 702)' },
    fn: { en: 'Converts ~1,043 rpm motor speed down to ~1.49 rpm roll speed while multiplying torque up to ~9 kNm in a compact right-angle housing.', de: 'Untersetzt ~1.043 min⁻¹ Motordrehzahl auf ~1,49 min⁻¹ Rollendrehzahl und wandelt das Moment auf ~9 kNm in kompakter Bauform.' },
    construction: { en: 'Input bevel stage (12/39, i = 3.25) followed by three identical planetary stages (sun 18, 3 planets 36, fixed ring 90, i = 6 each → 3.25 × 216 = 702), roller bearings, seals, heat shield, and optional water cooling coil.', de: 'Kegelradstufe (12/39, i = 3,25) und drei identische Planetenstufen (Sonne 18, 3 Planeten 36, festes Hohlrad 90, je i = 6 → 3,25 × 216 = 702), Wälzlager, Dichtungen, Hitzeschutz und optionale Wasserkühlung.' },
    importance: { en: 'Three planets split high output torque three ways; low-speed splash lubrication and steam/scale sealing are critical for reliability.', de: 'Drei Planeten teilen das hohe Abtriebsmoment dreifach; Langsamlauf-Schmierung und Schutz gegen Dampf/Zunder sind entscheidend für die Lebensdauer.' },
  },
  cardan: {
    name: { en: 'Cardan Shafts', de: 'Gelenkwellen' },
    fn: { en: 'Transmits high withdrawal torque from the stationary gearbox outside the spray chamber to the moving segment roll.', de: 'Überträgt das hohe Treibmoment vom stationären Getriebe außerhalb der Kühlkammer auf die bewegliche Segmentrolle.' },
    construction: { en: 'Universal joint crosses with sealed needle bearings, telescoping splined shaft, and quick-release roll coupling sleeve.', de: 'Kreuzgelenke mit abgedichteten Nadellagern, Teleskop-Keilwelle und Schnellwechsel-Muffe an der Rolle.' },
    importance: { en: 'Accommodates roll-gap adjustment, soft reduction, and thermal growth; worn crosses cause 2× roll-speed torque ripple.', de: 'Gleicht Rollenspalt-Verstellung, Soft-Reduction und Wärmedehnung aus; Spiel erzeugt Drehmomentwelligkeit bei 2× Rollendrehzahl.' },
  },
  dummyBar: {
    name: { en: 'Dummy Bar & Storage System', de: 'Kaltstrang & Ablagesystem' },
    fn: { en: 'Seals the mould bottom at cast start, freezes onto the first liquid steel, guides the new strand through the machine, then decouples to storage.', de: 'Verschließt den Kokillenboden beim Angießen, friert am ersten Stahl an, führt den Strang durch die Anlage und wird dann abgekoppelt.' },
    construction: { en: 'Articulated steel chain links with claw/rail dummy head and overhead or side run-out parking rack.', de: 'Gelenkige Stahlkette mit Klauen-Kaltstrangkopf und Ablagegerüst oberhalb oder seitlich des Rollgangs.' },
    importance: { en: 'Start-up withdrawal requires ~1.6× steady-state force due to head friction and stiff cold strand bending.', de: 'Das Ausziehen beim Angießen benötigt ~1,6× der stationären Kraft durch Kopfreibung und steife kalte Strangspitze.' },
  },
  cutter: {
    name: { en: 'Torch Cutting Machine', de: 'Brennschneidmaschine' },
    fn: { en: 'Clamps onto the moving strand and cuts slabs to target length using two synchronized oxy-fuel torches meeting at the center.', de: 'Klemmt sich auf den laufenden Strang und trennt Brammen mit zwei synchronen Brennschneidbrennern von beiden Seiten zur Mitte.' },
    construction: { en: 'Rail-mounted traveling carriage, pneumatic/hydraulic strand clamps, twin oxy-fuel torches with iron-powder boost, and slag granulation flume.', de: 'Schienengebundener Fahrwagen, Strangklemmen, zwei Autogenbrenner mit Eisenpulver-Zugabe und Schlackenrinne.' },
    importance: { en: 'Carriage speed must exactly match casting speed for a square cut; lost synchronism creates a skewed slab end.', de: 'Wagengeschwindigkeit muss exakt der Gießgeschwindigkeit entsprechen; Synchronisationsverlust führt zu Schrägschnitt.' },
  },
  rollerTable: {
    name: { en: 'Run-Out Roller Table', de: 'Auslaufrollgang' },
    fn: { en: 'Accelerates freshly cut slabs away from the torch cutter, measures length, and conveys them to marking and transfer.', de: 'Beschleunigt frisch geschnittene Brammen vom Brennschneider weg, misst die Länge und fördert sie zum Markieren und Auslagern.' },
    construction: { en: 'Heavy steel table rolls driven individually by compact helical/bevel geared motors on the cool side, plus length encoder rolls.', de: 'Schwere Tischrollen mit Einzel-Getriebemotoren auf der Antriebsseite sowie Längenmess-Rollen.' },
    importance: { en: 'Individual geared motors tolerate single-drive outages without stopping discharge.', de: 'Einzelantriebe tolerieren den Ausfall eines Getriebemotors ohne Produktionsstopp.' },
  },
  slabYard: {
    name: { en: 'Slab Marking & Storage', de: 'Brammenmarkierung & Lager' },
    fn: { en: 'Stamps/paints heat & slab ID on each slab and transfers finished slabs onto the cooling stack ready for the hot rolling mill.', de: 'Markiert Schmelzen- und Brammen-ID auf jeder Bramme und stapelt fertige Brammen für das Warmwalzwerk.' },
    construction: { en: 'Robotic paint/stamp marker, pusher or overhead slab tongs crane, and steel cooling beds.', de: 'Markiermaschine, Abschieber oder Brammenzangen-Kran und Stahl-Kühlbetten.' },
    importance: { en: 'Traceability links every slab back to its cast speed, superheat, and alarm history (also exported via JSON).', de: 'Rückverfolgbarkeit verknüpft jede Bramme mit Gießgeschwindigkeit, Überhitzung und Alarmhistorie (auch per JSON exportierbar).' },
  },
  hydraulics: {
    name: { en: 'Hydraulic & Lubrication Stations', de: 'Hydraulik- & Schmierstation' },
    fn: { en: 'Supplies pressurized hydraulic fluid (~250 bar) to segment clamping cylinders, turret lift, and oscillator, plus automatic grease to roll bearings.', de: 'Versorgt Segment-Klemmzylinder, Turmhub und Oszillator mit Hydraulikdruck (~250 bar) sowie Rollenlager mit Zentralschmierung.' },
    construction: { en: 'Fire-resistant HFC/HFD fluid reservoir, redundant variable-displacement pumps, accumulators, heat exchangers, and central grease pump.', de: 'Schwer entflammbare HFC/HFD-Flüssigkeit, redundante Verstellpumpen, Druckspeicher, Kühler und Fett-Zentralschmierpumpe.' },
    importance: { en: 'Pressure loss lets a segment open under ferrostatic pressure, causing severe bulging and internal cracks.', de: 'Druckverlust lässt ein Segment unter ferrostatischem Druck öffnen — Folge sind Ausbauchung und Innenrisse.' },
  },
  waterSystem: {
    name: { en: 'Cooling Water Plant & Emergency Tank', de: 'Kühlwasseranlage & Notwassertank' },
    fn: { en: 'Runs the closed treated-water circuit for the copper mould, the open spray-water circuit with scale pit, and gravity emergency water.', de: 'Betreibt den geschlossenen Weichwasser-Kokillenkreis, den offenen Spritzwasserkreis mit Zundergrube und den Schwerkraft-Notwassertank.' },
    construction: { en: 'Mould water pumps and plate heat exchangers, spray booster pumps, scale settling pit, cooling tower, and elevated emergency water tower.', de: 'Kokillenpumpen und Plattenwärmetauscher, Spritzwasserpumpen, Zundergrube, Kühlturm und erhöhter Notwassertank.' },
    importance: { en: 'Elevated gravity emergency tank keeps cooling the mould and top segments even during a complete plant blackout.', de: 'Erhöhter Schwerkraft-Notwassertank kühlt Kokille und obere Segmente auch bei komplettem Stromausfall.' },
  },
  pulpit: {
    name: { en: 'Control Pulpit & Electrical Room', de: 'Steuerstand & Elektroraum' },
    fn: { en: 'Houses operator HMI desks overlooking the casting floor plus the VFD cabinets and PLC automation racks.', de: 'Beherbergt den Leitstand mit Blick auf die Gießbühne sowie Frequenzumrichter-Schränke und SPS-Steuerungen.' },
    construction: { en: 'Air-conditioned elevated cabin with angled heat-reflective glass and adjacent ventilated VFD/MCC room.', de: 'Klimatisierte Steuerkabine mit hitzereflektierendem Glas und angrenzendem belüftetem Umrichter-/Schaltraum.' },
    importance: { en: 'Centralizes mould level control, drive speed/torque synchronization, breakout prevention, and interlock supervision.', de: 'Zentralisiert Gießspiegelregelung, Antriebs-Synchronisation, Durchbruch-Früherkennung und Verriegelungen.' },
  },
}

export const OP_STATE_LABELS: Record<OpState, Bilingual> = {
  maintenance: { en: 'Maintenance', de: 'Wartung' },
  ready: { en: 'Ready', de: 'Bereit' },
  dummyInsertion: { en: 'Dummy Bar Insertion', de: 'Kaltstrang einfahren' },
  dummyInPosition: { en: 'Dummy Bar in Position', de: 'Kaltstrang in Position' },
  mouldSealed: { en: 'Mould Sealed', de: 'Kokille abgedichtet' },
  ladleOpen: { en: 'Ladle Open', de: 'Pfanne geöffnet' },
  tundishFilling: { en: 'Tundish Filling', de: 'Verteiler füllen' },
  startCasting: { en: 'Start of Casting', de: 'Angießen' },
  speedRamp: { en: 'Speed Ramp', de: 'Hochfahren' },
  steadyCasting: { en: 'Steady Casting', de: 'Stationäres Gießen' },
  ladleChange: { en: 'Ladle Change', de: 'Pfannenwechsel' },
  endOfCasting: { en: 'End of Casting', de: 'Gießende' },
  strandWithdrawal: { en: 'Strand Withdrawal', de: 'Strang ausziehen' },
  emergencyStop: { en: 'Emergency Stop', de: 'Not-Halt' },
}

export const INTERLOCK_LABELS: Record<InterlockId, Bilingual> = {
  mouldWater: { en: 'Mould Water Flow', de: 'Kokillenwasser-Durchfluss' },
  sprayWater: { en: 'Spray Water Ready', de: 'Spritzwasser bereit' },
  oscillator: { en: 'Mould Oscillator OK', de: 'Kokillenoszillator OK' },
  drives: { en: 'Withdrawal Drives Reserve', de: 'Treibantriebe Reserve' },
  hydraulics: { en: 'Segment Hydraulics OK', de: 'Segment-Hydraulik OK' },
  emergencyWater: { en: 'Emergency Water Tank ≥ 90 %', de: 'Notwassertank ≥ 90 %' },
}

export const FAULT_INFO: Record<
  FaultId,
  {
    name: Bilingual
    cause: Bilingual
    symptoms: Bilingual
    trends: Bilingual
    slabEffect: Bilingual
    prodEffect: Bilingual
    inspection: Bilingual
  }
> = {
  sticker: {
    name: { en: 'Sticker Breakout Warning', de: 'Kleber-Durchbruchwarnung' },
    cause: { en: 'Local loss of mould slag lubrication near the meniscus causes the thin shell to stick to the copper plate and tear.', de: 'Lokaler Verlust der Gießpulver-Schmierung nahe dem Spiegel lässt die dünne Schale kleben und aufreißen.' },
    symptoms: { en: 'A hot thermal wave travels downward across mould thermocouple rows at ~45 % of casting speed.', de: 'Eine Hitzewelle wandert mit ~45 % der Gießgeschwindigkeit über die Kokillen-Thermoelementreihen nach unten.' },
    trends: { en: 'Upper thermocouple spikes first, then lower row exceeds upper row (crossover pattern).', de: 'Oberes Thermoelement steigt zuerst, danach übersteigt die untere Reihe die obere (Kreuzungsmuster).' },
    slabEffect: { en: 'Deep surface tear or sticker scar; unhealed tear exits mould as molten breakout.', de: 'Tiefe Oberflächennarbe oder Kleberspur; ungeheilter Riss führt zum Durchbruch am Kokillenaustritt.' },
    prodEffect: { en: 'Automatic virtual speed reduction lets the tear heal; without response, breakout halts caster.', de: 'Automatische Geschwindigkeitsabsenkung heilt den Riss; ohne Reaktion stoppt der Durchbruch die Anlage.' },
    inspection: { en: 'Check mould powder feeding, slag viscosity, mould level stability, and copper plate condition.', de: 'Gießpulver-Zufuhr, Schlackenviskosität, Spiegelstabilität und Zustand der Kupferplatten prüfen.' },
  },
  clogging: {
    name: { en: 'Submerged Nozzle Clogging', de: 'Tauchrohr-Zusetzen (Clogging)' },
    cause: { en: 'Alumina inclusions deposit inside the SEN bore and exit ports.', de: 'Tonerde-Einschlüsse lagern sich im Tauchrohr und an den Austrittsöffnungen ab.' },
    symptoms: { en: 'Stopper rod steadily opens wider to hold mould level; eventual flow restriction forces speed down.', de: 'Stopfenstange öffnet stetig weiter; bei starker Verengung sinkt die erreichbare Gießgeschwindigkeit.' },
    trends: { en: 'Stopper opening ramps toward 90–100 %, mould level noise increases.', de: 'Stopfenöffnung steigt Richtung 90–100 %, Spiegelschwankung nimmt zu.' },
    slabEffect: { en: 'Asymmetric mould flow causes slag entrapment and subsurface inclusion clusters.', de: 'Asymmetrische Strömung verursacht Schlackeneinschlüsse und oberflächennahe Einschlussnester.' },
    prodEffect: { en: 'Reduced throughput or premature tundish/SEN change.', de: 'Geringerer Durchsatz oder vorzeitiger Tauchrohr-/Verteilerwechsel.' },
    inspection: { en: 'Review steel deoxidation/Ca-treatment, argon purge flow, and refractory sealing.', de: 'Desoxidation/Ca-Behandlung, Argonspülung und Feuerfest-Abdichtung prüfen.' },
  },
  levelFluct: {
    name: { en: 'Mould Level Fluctuation', de: 'Gießspiegelschwankung' },
    cause: { en: 'Unsteady flow control, bulging-induced pumping, or worn stopper actuator.', de: 'Unruhige Flussregelung, Pumpen durch Ausbauchung oder Spiel im Stopfenantrieb.' },
    symptoms: { en: 'Meniscus oscillates ±7–10 mm instead of ±2 mm.', de: 'Gießspiegel schwankt ±7–10 mm statt ±2 mm.' },
    trends: { en: 'Periodic waves in mould level and stopper position signals.', de: 'Periodische Wellen im Gießspiegel- und Stopfensignal.' },
    slabEffect: { en: 'Mould flux entrapment, deep oscillation marks, and transverse surface cracks.', de: 'Gießpulver-Einschlüsse, tiefe Oszillationsmarken und Querrisse.' },
    prodEffect: { en: 'Slab scarfing/downgrade; increased breakout risk.', de: 'Nachbearbeitung/Abwertung der Bramme; erhöhtes Durchbruchrisiko.' },
    inspection: { en: 'Check level sensor calibration, stopper backlash, and roll-pitch bulging frequency.', de: 'Spiegelsensor, Stopfenspiel und Rollenabstand auf Ausbauch-Frequenz prüfen.' },
  },
  lowMouldWater: {
    name: { en: 'Low Mould Water Flow', de: 'Zu geringer Kokillenwasser-Durchfluss' },
    cause: { en: 'Pump trip, partially closed valve, or fouled cooling channels.', de: 'Pumpenausfall, teilgeschlossenes Ventil oder verschmutzte Kühlkanäle.' },
    symptoms: { en: 'Mould water flow drops ~30 %, water ΔT rises sharply, copper plate temperatures climb.', de: 'Durchfluss sinkt um ~30 %, Wasser-ΔT steigt stark, Kupferplatten werden heißer.' },
    trends: { en: 'Mould ΔT > 12 K, thermocouple baseline shifts upward +12 °C.', de: 'Kokillen-ΔT > 12 K, Thermoelement-Niveau steigt um +12 °C.' },
    slabEffect: { en: 'Thinner shell at mould exit and risk of steam boiling in cooling slots.', de: 'Dünnere Strangschale am Kokillenaustritt und Risiko von Filmsieden in den Kühlkanälen.' },
    prodEffect: { en: 'Virtual protective slowdown to 50 % speed; interlock prevents new cast start.', de: 'Virtuelle Schutz-Absenkung auf 50 % Geschwindigkeit; Verriegelung sperrt Neustart.' },
    inspection: { en: 'Inspect mould water pumps, strainers, pressure differential, and water quality.', de: 'Kokillenpumpen, Filter, Differenzdruck und Wasserqualität prüfen.' },
  },
  oscFault: {
    name: { en: 'Mould Oscillator Fault', de: 'Kokillenoszillator-Störung' },
    cause: { en: 'Servo-valve failure, hydraulic loss, or mechanical drive trip stops mould oscillation.', de: 'Servoventil-Defekt, Hydraulikausfall oder Antriebsstörung stoppt die Oszillation.' },
    symptoms: { en: 'Oscillation frequency drops to 0 cpm; negative strip disappears.', de: 'Oszillationsfrequenz fällt auf 0/min; keine Negativ-Strip-Zeit mehr.' },
    trends: { en: 'Oscillation stroke/frequency zero; mould friction rises sharply.', de: 'Hub und Frequenz fallen auf Null; Kokillenreibung steigt stark.' },
    slabEffect: { en: 'Immediate sticking tendency and surface tearing.', de: 'Sofortige Klebeneigung und Oberflächenrisse.' },
    prodEffect: { en: 'Interlock trips; protective slowdown or abort of cast.', de: 'Verriegelung fällt ab; Schutz-Verlangsamung oder Gießabbruch.' },
    inspection: { en: 'Inspect servo valves, leaf springs, eccentric bearings, and position transducers.', de: 'Servoventile, Blattfedern, Exzenterlager und Weggeber prüfen.' },
  },
  blockedSpray: {
    name: { en: 'Blocked Spray Nozzles (Zone 3)', de: 'Verstopfte Spritzdüsen (Zone 3)' },
    cause: { en: 'Scale or debris clogs outer-radius spray nozzles in Zone 3.', de: 'Zunder oder Schmutz verstopft Außenbogen-Düsen in Zone 3.' },
    symptoms: { en: 'Zone 3 outer flow drops ~70 % while header pressure rises.', de: 'Außenbogen-Durchfluss in Zone 3 sinkt um ~70 % bei steigendem Druck.' },
    trends: { en: 'Local reheating of strand surface temperature in Zone 3.', de: 'Lokales Wiederaufheizen der Strangoberfläche in Zone 3.' },
    slabEffect: { en: 'Thermal stress from reheating causes midway internal cracks and uneven shell growth.', de: 'Wärmespannung durch Wiederaufheizen erzeugt Innenrisse und ungleichmäßige Schale.' },
    prodEffect: { en: 'Quality downgrade on affected slab meters.', de: 'Qualitätsabwertung der betroffenen Strangmeter.' },
    inspection: { en: 'Inspect spray filters, header pressure vs. flow curve, and nozzle spray pattern.', de: 'Filter, Druck-Durchfluss-Kennlinie und Spritzbild der Düsen prüfen.' },
  },
  rollGap: {
    name: { en: 'Wrong Roll Gap / Worn Roll', de: 'Falscher Rollenspalt / verschlissene Rolle' },
    cause: { en: 'Worn roll surface or misadjusted segment spacer increases roll gap by +1.5 mm.', de: 'Rollenverschleiß oder verstelltes Distanzstück vergrößert den Spalt um +1,5 mm.' },
    symptoms: { en: 'Affected drive carries lower share of torque; withdrawal resistance increases slightly.', de: 'Betroffener Antrieb trägt geringeren Drehmomentanteil; Widerstand steigt leicht.' },
    trends: { en: 'Subtle torque drop on one drive, roll-gap checker alert during maintenance.', de: 'Leichter Drehmomentabfall an einem Antrieb, Spaltmess-Abweichung.' },
    slabEffect: { en: 'Inter-roll bulging and centerline segregation.', de: 'Ausbauchen zwischen den Rollen und Kernseigerung.' },
    prodEffect: { en: 'Internal quality defects in plate/pipe grades.', de: 'Innenfehler bei Grobblech- und Rohrgüten.' },
    inspection: { en: 'Run roll-gap checker sled through the machine during planned maintenance.', de: 'Rollenspalt-Messgerät (Roll-Gap-Checker) bei geplanter Wartung durchfahren.' },
  },
  seizedRoll: {
    name: { en: 'Seized Roll / Damaged Roll Bearing', de: 'Blockierte Rolle / beschädigtes Rollenlager' },
    cause: { en: 'Grease starvation, water/scale ingress, or bearing fatigue seizes an idle guide roll.', de: 'Fettmangel, Wasser-/Zundereintritt oder Lagerermüdung blockiert eine Führungsrolle.' },
    symptoms: { en: 'Total withdrawal force climbs ~15 % across all drives as the strand drags over the locked roll.', de: 'Gesamte Ausziehkraft steigt um ~15 % an allen Antrieben durch Gleitreibung.' },
    trends: { en: 'All drive currents/torques step up together; bearing health indicator drops.', de: 'Alle Antriebsströme/-momente steigen gemeinsam; Lagerzustand sinkt.' },
    slabEffect: { en: 'Surface scuffing, longitudinal scratch marks, and flattened roll spot.', de: 'Oberflächenriefen, Kratzspuren und Abflachung an der Rolle.' },
    prodEffect: { en: 'Higher drive power and thermal load; segment exchange needed.', de: 'Höhere Antriebslast; Segmentwechsel erforderlich.' },
    inspection: { en: 'Check central grease distribution, rotary unions, and roll free-rotation test.', de: 'Zentralschmierung, Drehdurchführungen und Freilauf der Rollen prüfen.' },
  },
  hydLoss: {
    name: { en: 'Hydraulic Pressure Loss in Segment', de: 'Hydraulikdruck-Verlust in Segment' },
    cause: { en: 'Hose leak or proportional relief valve failure drops clamping pressure in Segment 8 to 60 bar.', de: 'Schlauchleck oder Ventilfehler lässt den Klemmdruck in Segment 8 auf 60 bar fallen.' },
    symptoms: { en: 'Segment pressure falls below required ferrostatic clamping pressure.', de: 'Segmentdruck unterschreitet den nötigen ferrostatischen Klemmdruck.' },
    trends: { en: 'Segment cylinder pressure alarm; interlock drops.', de: 'Zylinderdruck-Alarm am Segment; Verriegelung fällt ab.' },
    slabEffect: { en: 'Severe strand bulging under ferrostatic pressure and internal cracking.', de: 'Starkes Ausbauchen des Strangs unter ferrostatischem Druck und Innenrisse.' },
    prodEffect: { en: 'Protective speed reduction to solidify core earlier; inspect immediately.', de: 'Schutz-Geschwindigkeitsabsenkung; sofortige Prüfung nötig.' },
    inspection: { en: 'Inspect hydraulic hoses, check valves, cylinder seals, and accumulator pre-charge.', de: 'Hydraulikschläuche, Rückschlagventile, Zylinderdichtungen und Speicher prüfen.' },
  },
  driveFailed: {
    name: { en: 'One Withdrawal Drive Failed', de: 'Ausfall eines Treibrollen-Antriebs' },
    cause: { en: 'VFD trip, motor overload, or brake fault takes Drive #8 offline.', de: 'Umrichter-Störung, Motorüberlast oder Bremsenfehler setzt Antrieb #8 außer Betrieb.' },
    symptoms: { en: 'Drive #8 torque drops to 0 Nm while remaining 19 drives automatically pick up its share (~+5.3 % each).', de: 'Antrieb #8 fällt auf 0 Nm ab; die übrigen 19 Antriebe übernehmen automatisch seinen Anteil (~+5,3 % je Antrieb).' },
    trends: { en: 'Single-drive zero torque + step increase across peer drives.', de: 'Nullmoment an einem Antrieb + Stufenanstieg an Nachbarantrieben.' },
    slabEffect: { en: 'Negligible during steady casting thanks to drive redundancy, unless torque reserve is exhausted.', de: 'Im Stationärbetrieb dank Redundanz gering, solange Drehmomentreserve ausreicht.' },
    prodEffect: { en: 'Reduced torque margin for dummy bar start or heavy grades.', de: 'Geringere Drehmomentreserve beim Angießen oder bei steifen Güten.' },
    inspection: { en: 'Inspect VFD fault buffer, motor insulation, brake release switch, and gearbox input.', de: 'Umrichter-Fehlerspeicher, Motorisolation, Bremsenlüftung und Getriebeeingang prüfen.' },
  },
  unequalLoad: {
    name: { en: 'Unequal Load Sharing', de: 'Ungleiche Lastverteilung' },
    cause: { en: 'Mis-scaled speed reference (+2 %) or wrong droop setting on Drive #5.', de: 'Falsch skalierter Drehzahl-Sollwert (+2 %) oder falsche Statik (Droop) an Antrieb #5.' },
    symptoms: { en: 'Drive #5 pulls far more torque than neighbors and can hit its torque limit.', de: 'Antrieb #5 zieht deutlich höheres Moment als Nachbarn und kann die Momentgrenze erreichen.' },
    trends: { en: 'Wide torque spread in drive bar chart; load-sharing warning active.', de: 'Starke Streuung im Antriebs-Balkendiagramm; Warnung Lastverteilung.' },
    slabEffect: { en: 'Local roll slip can mark slab surface and accelerate roll wear.', de: 'Lokaler Rollenschlupf kann die Oberfläche markieren und Rollenverschleiß erhöhen.' },
    prodEffect: { en: 'Premature gearbox overheating and fatigue on overloaded drive.', de: 'Vorzeitige Getriebe-Überhitzung und Ermüdung am überlasteten Antrieb.' },
    inspection: { en: 'Verify VFD speed scaling, roll diameter parameter, and droop percentage across all drives.', de: 'Umrichter-Skalierung, Rollendurchmesser-Parameter und Statik aller Antriebe abgleichen.' },
  },
  planetDamage: {
    name: { en: 'Planetary Gear Tooth / Bearing Damage', de: 'Planetengetriebe Zahn-/Lagerschaden' },
    cause: { en: 'Pitting, micropitting, or tooth spalling in planetary stage 1 of Drive #13.', de: 'Grübchenbildung (Pitting) oder Zahnausbruch in Planetenstufe 1 an Antrieb #13.' },
    symptoms: { en: 'Periodic impact pulses in vibration waveform; strong peak and sidebands at Stage 1 mesh frequency in FFT.', de: 'Periodische Stoßimpulse im Zeitsignal; starker Peak mit Seitenbändern bei Zahneingriffsfrequenz Stufe 1 in der FFT.' },
    trends: { en: 'Rising RMS vibration, iron wear particles (ppm) in oil, and +8 °C oil temperature.', de: 'Steigender Schwingungs-RMS, Eisenabrieb (ppm) im Öl und +8 °C Öltemperatur.' },
    slabEffect: { en: 'Minor until seizure; sudden lockup risks strand stoppage.', de: 'Zunächst gering; plötzliches Blockieren gefährdet den Stranglauf.' },
    prodEffect: { en: 'Plan gearbox swap at next maintenance turnaround to avoid unplanned downtime.', de: 'Getriebetausch für nächsten Stillstand einplanen.' },
    inspection: { en: 'Perform oil particle analysis, boroscope inspection of planets, and vibration trending.', de: 'Öl-Partikelanalyse, Endoskopie der Planeten und Schwingungstrend durchführen.' },
  },
  oilOverheat: {
    name: { en: 'Gearbox Oil Overheating / Oil Loss', de: 'Getriebeöl-Überhitzung / Ölverlust' },
    cause: { en: 'Failed shaft seal, low oil level, blocked water cooling coil, or missing heat shield on Drive #16.', de: 'Defekte Wellendichtung, Ölmangel, verstopfte Kühlschlange oder fehlender Hitzeschutz an Antrieb #16.' },
    symptoms: { en: 'Oil temperature climbs above 85–95 °C; lubricant viscosity drops dangerously.', de: 'Öltemperatur steigt über 85–95 °C; Ölviskosität fällt gefährlich ab.' },
    trends: { en: 'Oil temperature ramp, elevated broadband vibration, rising wear trend.', de: 'Ansteigende Öltemperatur, erhöhtes Rauschen im Spektrum, steigender Verschleiß.' },
    slabEffect: { en: 'None directly unless drive trips.', de: 'Direkt gering, solange Antrieb nicht ausfällt.' },
    prodEffect: { en: 'Protective slowdown triggered above 85 °C to reduce thermal load.', de: 'Schutz-Geschwindigkeitsabsenkung über 85 °C zur Reduktion der Wärmelast.' },
    inspection: { en: 'Check oil level sight glass, lip seals, heat shield integrity, and cooling water flow.', de: 'Ölstand, Wellendichtringe, Hitzeschutzblech und Kühlwasserdurchfluss prüfen.' },
  },
  cardanWear: {
    name: { en: 'Cardan Shaft Wear', de: 'Gelenkwellen-Verschleiß' },
    cause: { en: 'Worn universal joint needle bearings or splined sleeve play on Drive #10.', de: 'Verschlissene Kreuzgelenk-Nadellager oder Spiel in der Schiebehülse an Antrieb #10.' },
    symptoms: { en: 'Torque ripple and vibration spike at 2× roll rotation frequency.', de: 'Drehmomentwelligkeit und Schwingungspeak bei 2× Rollendrehzahl.' },
    trends: { en: 'Low-frequency cyclic torque oscillation on Drive #10.', de: 'Niederfrequente periodische Drehmomentschwankung an Antrieb #10.' },
    slabEffect: { en: 'Minor speed chatter at roll contact.', de: 'Leichte Geschwindigkeitsunruhe am Rollenkontakt.' },
    prodEffect: { en: 'Risk of shaft fracture if backlash grows unchecked.', de: 'Bruchgefahr der Gelenkwelle bei weiter wachsendem Spiel.' },
    inspection: { en: 'Inspect joint backlash, grease seals, flange bolts, and operating angle.', de: 'Gelenkspiel, Dichtungen, Flanschschrauben und Beugewinkel prüfen.' },
  },
  turretBearing: {
    name: { en: 'Turret Slewing Bearing Wear', de: 'Drehverbindungs-Verschleiß (Turm)' },
    cause: { en: 'Fatigue or lubrication loss in the large slewing ring under one-sided ladle overturning loads.', de: 'Ermüdung oder Schmiermangel am Großwälzlager unter einseitigem Pfannen-Kippmoment.' },
    symptoms: { en: 'Slower turret rotation (~0.7 rpm) and elevated drive torque during ladle change.', de: 'Langsamere Turmdrehung (~0,7 min⁻¹) und erhöhtes Antriebsmoment beim Pfannenwechsel.' },
    trends: { en: 'Turret warning active during rotation; higher drive current.', de: 'Turm-Warnung während der Drehung; höherer Antriebsstrom.' },
    slabEffect: { en: 'Longer ladle change drains tundish deeper, risking slag vortex entrainment.', de: 'Längerer Pfannenwechsel leert den Verteiler tiefer — Risiko von Schlackenmitriss.' },
    prodEffect: { en: 'Risk of interrupted sequence casting.', de: 'Risiko eines Sequenzabbruchs.' },
    inspection: { en: 'Measure axial clearance (rocking test), inspect grease samples for steel flakes, check bolt preload.', de: 'Kippspielmessung, Fettprobe auf Metallabrieb und Vorspannung der Befestigungsschrauben prüfen.' },
  },
  torchFault: {
    name: { en: 'Torch Failure / Lost Synchronism', de: 'Brennerausfall / Synchronisationsverlust' },
    cause: { en: 'One torch extinguishes (single torch must cut full width) and carriage runs +4 % faster than strand.', de: 'Ein Brenner fällt aus (Einzelbrenner schneidet volle Breite) und Wagen läuft +4 % schneller als der Strang.' },
    symptoms: { en: 'Cutting time doubles (~4 min) and cut end is skewed diagonally.', de: 'Schneidzeit verdoppelt sich (~4 min) und die Schnittkante wird schräg.' },
    trends: { en: 'Torch count = 1, cut skew alarm in mm.', de: 'Brennerzahl = 1, Schrägschnitt-Alarm in mm.' },
    slabEffect: { en: 'Skewed slab face requires extra crop loss before hot rolling.', de: 'Schräge Brammenstirn erfordert zusätzlichen Schrottverlust vor dem Walzen.' },
    prodEffect: { en: 'Cutter approaches end of travel range at higher speeds.', de: 'Schneidwagen nähert sich bei höherer Geschwindigkeit dem Endanschlag.' },
    inspection: { en: 'Inspect oxygen/fuel gas nozzles, clamp slip, and carriage speed encoder.', de: 'Sauerstoff-/Brenngasdüsen, Klemmschlupf und Weggeber des Schneidwagens prüfen.' },
  },
  overspeed: {
    name: { en: 'Casting Speed Too High (Crater Exceeds Length)', de: 'Gießgeschwindigkeit zu hoch (Sumpfspitze zu lang)' },
    cause: { en: 'Target speed set to 1.8 m/min (> 1.764 m/min limit for 32 m supported length).', de: 'Sollgeschwindigkeit auf 1,8 m/min (> 1,764 m/min Grenze für 32 m Stützlänge).' },
    symptoms: { en: 'Metallurgical length stretches to ~32.65 m, pushing the liquid core past the last support roll.', de: 'Metallurgische Länge wächst auf ~32,65 m; Flüssigkern verlässt die letzte Stützrolle.' },
    trends: { en: 'Metallurgical length exceeds supported length; liquid-core-at-end alarm.', de: 'Metallurgische Länge > Stützlänge; Alarm „Flüssigkern am Ende“.' },
    slabEffect: { en: 'Whale-tail bulging behind the last segment and danger of liquid breakout at torch cutter.', de: 'Aufblähen nach dem letzten Segment und Durchbruchgefahr beim Brennschneiden.' },
    prodEffect: { en: 'Virtual speed limiter clamps speed safely back to 97 % of maximum.', de: 'Virtueller Begrenzer reduziert Geschwindigkeit sicher auf 97 % des Maximums.' },
    inspection: { en: 'Verify steel grade K-factor, secondary cooling intensity, and speed-limit interlock.', de: 'K-Faktor der Stahlgüte, Sekundärkühlung und Geschwindigkeitsbegrenzung prüfen.' },
  },
}

export const ALARM_LABELS: Record<string, Bilingual> = {
  mouldLevel: { en: 'Mould level deviation out of tolerance', de: 'Gießspiegel-Abweichung außerhalb Toleranz' },
  mouldWaterLow: { en: 'Mould cooling water flow low', de: 'Kokillenwasser-Durchfluss zu gering' },
  mouldDT: { en: 'Mould water ΔT high (> 12 K)', de: 'Kokillenwasser-ΔT hoch (> 12 K)' },
  stopperHigh: { en: 'Stopper opening > 85 % (clogging suspect)', de: 'Stopfenöffnung > 85 % (Verdacht auf Zusetzen)' },
  clogging: { en: 'SEN clogging detected', de: 'Tauchrohr-Zusetzen erkannt' },
  stickerPattern: { en: 'Mould thermocouple hot spot moving downward', de: 'Kokillen-Thermoelement-Hitzewelle wandert abwärts' },
  stickerDetected: { en: 'STICKER DETECTED — Auto slowdown active', de: 'KLEBER ERKANNT — Auto-Absenkung aktiv' },
  breakout: { en: 'BREAKOUT (Educational Teaching Event) — Emergency Stop', de: 'DURCHBRUCH (Lern-Ereignis) — Not-Halt' },
  oscStopped: { en: 'Mould oscillator stopped during casting', de: 'Kokillenoszillator im Gießbetrieb gestoppt' },
  sprayZoneLow: { en: 'Spray cooling flow low in Zone {zone}', de: 'Spritzwasser-Durchfluss in Zone {zone} zu gering' },
  metLength: { en: 'Metallurgical length ({len} m) exceeds supported length', de: 'Metallurgische Länge ({len} m) überschreitet Stützlänge' },
  liquidAtEnd: { en: 'Liquid core reaches end of supported zone!', de: 'Flüssigkern erreicht Ende der Stützzone!' },
  driveFailed: { en: 'Withdrawal drive #{n} failed (offline)', de: 'Treibrollen-Antrieb #{n} ausgefallen' },
  oilTemp: { en: 'Drive #{n} gearbox oil hot ({T} °C)', de: 'Antrieb #{n} Getriebeöl heiß ({T} °C)' },
  torqueLimit: { en: 'Drive #{n} at torque limit', de: 'Antrieb #{n} an Drehmomentgrenze' },
  driveHealth: { en: 'Drive #{n} condition monitoring alert', de: 'Antrieb #{n} Zustandsüberwachungs-Warnung' },
  loadSharing: { en: 'Unequal drive torque sharing (> 25 % spread)', de: 'Ungleiche Antriebs-Lastverteilung (> 25 % Streuung)' },
  segmentPressure: { en: 'Segment #{n} clamping pressure below ferrostatic load', de: 'Segment #{n} Klemmdruck unter ferrostatischer Last' },
  hydPressure: { en: 'Segment hydraulic pressure loss', de: 'Hydraulikdruck-Verlust im Segment' },
  turretBearing: { en: 'Turret slewing bearing resistance elevated', de: 'Erhöhter Widerstand am Drehverbindungs-Lager' },
  cutSkew: { en: 'Torch cut skew detected ({mm} mm)', de: 'Brennschnitt-Schrägabweichung ({mm} mm)' },
  torchFailed: { en: 'Only 1 cutting torch active (double cut time)', de: 'Nur 1 Schneidbrenner aktiv (doppelte Schnittzeit)' },
  cornerDuctility: { en: 'Straightener corner temp ({T} °C) in 700–900 °C low-ductility trough', de: 'Kantentemp. beim Richten ({T} °C) im 700–900 °C Duktilitätstal' },
  tundishLow: { en: 'Tundish steel buffer low during ladle change', de: 'Verteiler-Stahlpuffer beim Pfannenwechsel niedrig' },
  estop: { en: 'EMERGENCY STOP active', de: 'NOT-HALT aktiv' },
  interlock: { en: 'Start interlock not satisfied', de: 'Start-Verriegelung nicht erfüllt' },
  protective_stickerSlow: { en: 'Protective response: sticker healing crawl speed', de: 'Schutzreaktion: Schleichfahrt zur Kleber-Heilung' },
  protective_mouldWaterSlow: { en: 'Protective response: speed reduced to 50 % (mould water)', de: 'Schutzreaktion: Geschwindigkeit auf 50 % reduziert (Kokillenwasser)' },
  protective_oscSlow: { en: 'Protective response: speed reduced (oscillator fault)', de: 'Schutzreaktion: Geschwindigkeit reduziert (Oszillatorstörung)' },
  protective_overspeedLimit: { en: 'Protective response: speed capped to keep crater inside supported length', de: 'Schutzreaktion: Geschwindigkeit begrenzt (Sumpfspitze in Stützzone)' },
  protective_tundishLow: { en: 'Protective response: speed reduced to stretch tundish buffer', de: 'Schutzreaktion: Geschwindigkeit reduziert (Verteilerpuffer verlängern)' },
  protective_hydSlow: { en: 'Protective response: speed reduced (hydraulic loss)', de: 'Schutzreaktion: Geschwindigkeit reduziert (Hydraulikverlust)' },
  protective_oilSlow: { en: 'Protective response: speed reduced (gearbox oil temperature)', de: 'Schutzreaktion: Geschwindigkeit reduziert (Getriebeöl-Temperatur)' },
}

export const COMPAT_LABELS: Record<string, Bilingual> = {
  invalidNumber: { en: 'Invalid or non-positive value for {field}.', de: 'Ungültiger oder nicht-positiver Wert für {field}.' },
  diameterRange: { en: 'Round diameter must be between {min} and {max} mm.', de: 'Runddurchmesser muss zwischen {min} und {max} mm liegen.' },
  widthRange: { en: 'Width must be between {min} and {max} mm for this caster type.', de: 'Breite muss für diesen Anlagentyp zwischen {min} und {max} mm liegen.' },
  thicknessRange: { en: 'Thickness must be between {min} and {max} mm for this caster type.', de: 'Dicke muss für diesen Anlagentyp zwischen {min} und {max} mm liegen.' },
  thicknessGtWidth: { en: 'Thickness cannot exceed width.', de: 'Dicke darf nicht größer als die Breite sein.' },
  strandRange: { en: 'Number of strands must be an integer between {min} and {max}.', de: 'Strangzahl muss eine ganze Zahl zwischen {min} und {max} sein.' },
  speedRange: { en: 'Casting speed outside typical range ({min}–{max} m/min).', de: 'Gießgeschwindigkeit außerhalb typischem Bereich ({min}–{max} m/min).' },
  thinSlabSlideGate: {
    en: 'Blocked: Thin slab funnel moulds require a stopper rod for tight meniscus control; tundish slide gates are incompatible here.',
    de: 'Gesperrt: Dünnbrammen-Trichterkokillen benötigen eine Stopfenstange zur präzisen Spiegelregelung; Verteilerschieber sind hier unzulässig.',
  },
  billetGearbox: {
    en: 'Note: Compact helical-bevel drives are commonly preferred on high-strand-count billet machines.',
    de: 'Hinweis: Kompakte Kegelstirnradgetriebe werden bei Vielstrang-Knüppelanlagen oft bevorzugt.',
  },
  roundSymmetric: { en: 'Note: Round strand uses diameter for both axes.', de: 'Hinweis: Rundstrang nutzt den Durchmesser in beiden Achsen.' },
  radiusSmall: { en: 'Blocked: Machine radius too small for this thickness (min {min} m to limit bending strain).', de: 'Gesperrt: Anlagenradius zu klein für diese Dicke (min. {min} m wegen Biegedehnung).' },
  supportedShort: { en: 'Blocked: Supported length must be at least vertical + quarter arc ({min} m).', de: 'Gesperrt: Stützlänge muss mindestens Vertikal- + Bogenteil ({min} m) umfassen.' },
  drivesFew: { en: 'Blocked: At least 2 withdrawal drives are required.', de: 'Gesperrt: Mindestens 2 Treibantriebe erforderlich.' },
  tundishTemp: { en: 'Blocked: Tundish temperature must be between 1,450 and 1,650 °C.', de: 'Gesperrt: Verteilertemperatur muss zwischen 1.450 und 1.650 °C liegen.' },
  ladles: { en: 'Blocked: Sequence length must be 1 to 12 ladles.', de: 'Gesperrt: Sequenzlänge muss zwischen 1 und 12 Pfannen liegen.' },
  droop: { en: 'Blocked: VFD droop must be between 0.5 % and 20 %.', de: 'Gesperrt: Umrichter-Statik (Droop) muss zwischen 0,5 % und 20 % liegen.' },
  emOscFreq: { en: 'Warning: Electromechanical oscillators rarely exceed 400 cpm.', de: 'Warnung: Elektromechanische Oszillatoren überschreiten selten 400/min.' },
}

export const DEFECT_INFO: Record<
  DefectId,
  { name: Bilingual; cause: Bilingual; setting: Bilingual; appearance: Bilingual }
> = {
  longitudinalCrack: {
    name: { en: 'Longitudinal Facial Crack', de: 'Längsriss (Breitseite)' },
    cause: { en: 'Uneven initial shell growth in the mould (especially peritectic 0.10–0.16 % C grades), erratic mould powder melting, or level swings.', de: 'Ungleichmäßiges Schalenwachstum in der Kokille (besonders peritektische 0,10–0,16 % C-Güten), ungleichmäßiges Gießpulver oder Spiegelschwankung.' },
    setting: { en: 'Steel grade carbon range, mould powder viscosity, mould heat flux, and mould level control.', de: 'Kohlenstoffgehalt der Güte, Gießpulver-Viskosität, Kokillen-Wärmestrom und Spiegelregelung.' },
    appearance: { en: 'Vertical crack running along the wide face centerline or off-corner.', de: 'Längsverlaufender Riss auf der Breitseite oder nahe der Kante.' },
  },
  transverseCorner: {
    name: { en: 'Transverse Corner Crack', de: 'Querkantenriss' },
    cause: { en: 'Overcooled slab corners pass through the straightener inside the 700–900 °C low-ductility trough while under bending tension.', de: 'Unterkühlte Brammenkanten durchlaufen die Richtzone im 700–900 °C Duktilitätstal unter Zugspannung.' },
    setting: { en: 'Secondary spray cooling Zone 4–5 intensity, air-mist vs. water nozzles, and oscillation mark depth.', de: 'Spritzkühlung Zone 4–5, Zweistoff- vs. Wasserdüsen und Tiefe der Oszillationsmarken.' },
    appearance: { en: 'Short transverse cracks seated at the root of oscillation marks along the slab corner.', de: 'Kurze Querrisse im Grund der Oszillationsmarken entlang der Brammenkante.' },
  },
  internalCrack: {
    name: { en: 'Internal / Halfway Crack', de: 'Innenriss (Zwischenzonenriss)' },
    cause: { en: 'Excessive tensile strain at the solidification front from roll misalignment, inter-roll bulging, or reheating after blocked spray nozzles.', de: 'Zu hohe Zugdehnung an der Erstarrungsfront durch Rollenversatz, Ausbauchen oder Wiederaufheizen bei verstopften Düsen.' },
    setting: { en: 'Roll gap alignment, segment clamping pressure, spray uniformity, and straightening radius.', de: 'Rollenspalt-Ausrichtung, Segment-Klemmdruck, Spritzverteilung und Richtradius.' },
    appearance: { en: 'Internal fissures perpendicular to the wide face visible on etched cross-sections.', de: 'Innere Risse senkrecht zur Breitseite im geätzten Querschnitt sichtbar.' },
  },
  centerSegregation: {
    name: { en: 'Centerline Segregation', de: 'Kernseigerung' },
    cause: { en: 'Solute-enriched liquid (C, Mn, P, S) is drawn into the final crater core by solidification shrinkage and bulging.', de: 'Mit Begleitelementen (C, Mn, P, S) angereicherte Restschmelze wird durch Schwindung und Ausbauchung in die Kernzone gesaugt.' },
    setting: { en: 'Tundish superheat (keep low ~20–25 K), soft reduction near crater end, and tight roll gap.', de: 'Verteiler-Überhitzung (niedrig ~20–25 K), Soft-Reduction nahe Sumpfspitze und enger Rollenspalt.' },
    appearance: { en: 'Dark enriched band or V-shaped macro-segregation along the slab thickness center.', de: 'Dunkles angereichertes Band oder V-Seigerung in der Dickenmitte der Bramme.' },
  },
  bulging: {
    name: { en: 'Strand Bulging', de: 'Strang-Ausbauchung' },
    cause: { en: 'Ferrostatic pressure pushes the hot shell outward between widely spaced rolls or when segment hydraulic clamping pressure drops.', de: 'Ferrostatischer Druck drückt die heiße Schale zwischen den Rollen oder bei Druckverlust eines Segments nach außen.' },
    setting: { en: 'Hydraulic segment clamping pressure, roll pitch, casting speed, and spray cooling intensity.', de: 'Hydraulischer Segment-Klemmdruck, Rollenabstand, Gießgeschwindigkeit und Spritzkühlung.' },
    appearance: { en: 'Convex thickening of the wide faces and cyclic mould level pumping.', de: 'Konvexe Aufwölbung der Breitseiten und zyklisches Pumpen des Gießspiegels.' },
  },
  oscillationMarks: {
    name: { en: 'Deep Oscillation Marks', de: 'Tiefe Oszillationsmarken' },
    cause: { en: 'Long negative strip time or excessive oscillation stroke creates deep periodic grooves at the meniscus.', de: 'Lange Negativ-Strip-Zeit oder zu großer Oszillationshub erzeugt tiefe periodische Rillen am Gießspiegel.' },
    setting: { en: 'Oscillation stroke, frequency (high frequency / short stroke reduces depth), and casting speed.', de: 'Oszillationshub, Frequenz (hohe Frequenz / kurzer Hub verringert Tiefe) und Gießgeschwindigkeit.' },
    appearance: { en: 'Regular transverse ripples across the slab surface spaced by pitch = v_c / f.', de: 'Regelmäßige Querriefen im Abstand = Gießgeschwindigkeit / Frequenz.' },
  },
  inclusions: {
    name: { en: 'Non-Metallic Inclusions', de: 'Nichtmetallische Einschlüsse' },
    cause: { en: 'Air re-oxidation at ladle shroud, vortexing at low tundish level, or mould slag entrainment from high SEN flow velocity.', de: 'Luftzutritt am Schattenrohr, Wirbelbildung bei niedrigem Verteilerstand oder Schlackenmitriss durch hohe Tauchrohr-Strömung.' },
    setting: { en: 'Tundish level & dam/weir design, SEN immersion depth, ladle shroud argon seal, and vertical machine section.', de: 'Verteilerstand & Damm/Wehr, Tauchrohr-Eintauchtiefe, Argon-Abdichtung und Vertikalzone.' },
    appearance: { en: 'Alumina or slag pockets concentrated along the inner-radius quarter-thickness band.', de: 'Tonerde- oder Schlackeneinschlüsse gehäuft im Innenbogen-Viertelquerschnitt.' },
  },
}

export const MAINTENANCE_TOPICS: { id: string; title: Bilingual; summary: Bilingual; keyChecks: Bilingual }[] = [
  {
    id: 'mouldChange',
    title: { en: 'Mould Quick-Change', de: 'Kokillen-Schnellwechsel' },
    summary: { en: 'Copper plates wear or lose coating after ~500–1,000 heats. The complete mould cassette is lifted vertically by the casting crane onto a maintenance stand.', de: 'Kupferplatten verschleißen nach ~500–1.000 Schmelzen. Die komplette Kokillenkassette wird per Gießkran vertikal auf einen Wartungsstand gehoben.' },
    keyChecks: { en: 'Water seal O-rings, narrow-face taper spindles, thermocouple harness plugs, and foot-roll alignment.', de: 'Wasserdichtungen, Schmalseiten-Verstellspindeln, Thermoelement-Stecker und Fußrollen-Ausrichtung.' },
  },
  {
    id: 'segmentChange',
    title: { en: 'Segment Change by Crane', de: 'Segmentwechsel per Kran' },
    summary: { en: 'Segments are guided out along curved extraction rails and lifted by overhead crane into the segment maintenance shop.', de: 'Segmente werden über Ausfahrbahnen herausgezogen und per Hallenkran in die Segmentwerkstatt gehoben.' },
    keyChecks: { en: 'Quick-disconnect hydraulic/water/grease coupler plates, roll wear profile, and frame clamping pins.', de: 'Multikupplungen für Hydraulik/Wasser/Fett, Rollenverschleiß und Rahmen-Verriegelungsbolzen.' },
  },
  {
    id: 'rollGap',
    title: { en: 'Roll Gap & Roll Alignment', de: 'Rollenspalt- & Ausrichtmessung' },
    summary: { en: 'An instrumented roll-gap sled attached to the dummy bar records every roll pair opening, roll eccentricity, and transition step between segments.', de: 'Ein am Kaltstrang befestigter Messschlitten erfasst jeden Rollenspalt, Rundlauf und Übergangssprung zwischen Segmenten.' },
    keyChecks: { en: 'Target gap tolerance (±0.3–0.5 mm), roll bend, and smooth pass-line transitions across segment joints.', de: 'Spalttoleranz (±0,3–0,5 mm), Rollendurchbiegung und stufenfreie Segmentübergänge.' },
  },
  {
    id: 'gearboxInspect',
    title: { en: 'Bevel-Planetary Gearbox Inspection', de: 'Inspektion Kegel-Planetengetriebe' },
    summary: { en: 'High-ratio withdrawal gearboxes operate near steam, radiant heat, and mill scale at very low output speed (~1.5 rpm).', de: 'Hochübersetzte Treibgetriebe arbeiten nahe Dampf, Strahlungswärme und Zunder bei sehr niedriger Abtriebsdrehzahl (~1,5 min⁻¹).' },
    keyChecks: { en: 'Endoscope tooth contact check, shaft lip seals and labyrinth breathers, heat shields, cooling water coils, and bolt torque.', de: 'Endoskopische Zahnflankenprüfung, Wellendichtringe und Belüfter, Hitzeschutzbleche, Kühlschlangen und Schraubensitz.' },
  },
  {
    id: 'oilAnalysis',
    title: { en: 'Oil Sampling & Wear Particle Analysis', de: 'Ölproben & Verschleißpartikel-Analyse' },
    summary: { en: 'Because low-speed planetary bearings emit weak vibration energy, regular oil analysis is often the earliest warning of gear or bearing wear.', de: 'Da langsam laufende Planetenlager nur schwache Schwingungsenergie abgeben, liefert die Ölanalyse oft die früheste Verschleißwarnung.' },
    keyChecks: { en: 'ISO 4406 cleanliness code, iron/copper ppm, water content (steam ingress), and viscosity shift.', de: 'ISO 4406 Reinheitsklasse, Eisen-/Kupfer-ppm, Wassergehalt (Dampfeintritt) und Viskositätsänderung.' },
  },
  {
    id: 'couplingCardan',
    title: { en: 'Coupling & Cardan Shaft Check', de: 'Kupplungs- & Gelenkwellen-Prüfung' },
    summary: { en: 'High-speed motor elastic couplings and low-speed output cardan shafts absorb misalignment and shock torque.', de: 'Schnelllaufende elastische Motorkupplungen und langsamlaufende Gelenkwellen gleichen Versatz und Stoßmomente aus.' },
    keyChecks: { en: 'Elastomer buffer wear, brake disc runout, cardan cross play, spline lubrication, and flange bolts.', de: 'Elastomer-Pufferverschleiß, Bremsscheiben-Schlag, Kreuzgelenkspiel, Schiebeverzahnung und Flanschschrauben.' },
  },
  {
    id: 'slewingBearing',
    title: { en: 'Ladle Turret Slewing Bearing Check', de: 'Prüfung Turm-Drehverbindung' },
    summary: { en: 'The turret slewing ring carries hundreds of tonnes asymmetrically and is a safety-critical component.', de: 'Die Drehverbindung trägt hunderte Tonnen einseitig und ist ein sicherheitskritisches Bauteil.' },
    keyChecks: { en: 'Periodic rocking clearance measurement, grease iron-flake check, ring gear tooth condition, and bolt tension.', de: 'Regelmäßige Kippspielmessung, Fettprüfung auf Metallflitter, Zahnkranzzustand und Schraubenvorspannung.' },
  },
]

export const SALES_CHECKLIST: { en: string; de: string }[] = [
  { en: 'Required nominal & peak output torque (including dummy-bar start-up factor ~1.5–1.8×)', de: 'Erforderliches Nenn- und Spitzendrehmoment (inkl. Kaltstrang-Anfahrfaktor ~1,5–1,8×)' },
  { en: 'Roll speed range (min / nominal / max rpm) and required total gear ratio', de: 'Rollendrehzahlbereich (min / Nenn / max min⁻¹) und benötigte Gesamtübersetzung' },
  { en: 'Motor data: rated power (kW), pole count / speed, VFD frequency range, voltage & cooling (IC416 forced fan)', de: 'Motordaten: Nennleistung (kW), Polzahl/Drehzahl, Umrichterbereich, Spannung & Fremdlüfter (IC416)' },
  { en: 'Mounting position (horizontal, inclined on arc radius, shaft-mounted or foot-mounted)', de: 'Einbaulage (horizontal, schräg am Bogenradius, Aufsteck- oder Fußausführung)' },
  { en: 'Output shaft connection (cardan flange, hollow shaft with shrink disc, splined sleeve)', de: 'Abtriebswellen-Verbindung (Gelenkwellenflansch, Hohlwelle mit Schrumpfscheibe, Keilprofil)' },
  { en: 'Ambient temperature, radiant heat from slab, steam/water spray exposure, and heat-shield / IP66 seal requirements', de: 'Umgebungstemperatur, Strahlungswärme der Bramme, Dampf-/Spritzwasser-Belastung, Hitzeschutz & IP66-Dichtungen' },
  { en: 'Gearbox cooling method (natural convection, water cooling coil, or external oil cooler)', de: 'Getriebekühlung (Eigenkühlung, Wasserkühlschlange oder externer Ölkühler)' },
  { en: 'Holding brake type (spring-applied fail-safe, torque rating, manual release, microswitch)', de: 'Haltebremse (Federdruck-Sicherheitsbremse, Bremsmoment, Handlüftung, Mikroschalter)' },
  { en: 'Condition monitoring sensors (Pt100 oil/bearing temp, vibration stud, oil level switch)', de: 'Zustandsüberwachung (Pt100 Öl-/Lagertemperatur, Schwingungssensor-Aufnahme, Ölstandsschalter)' },
  { en: 'Existing installation: nameplate photo, gear ratio, center height, flange drawing, and load-sharing architecture', de: 'Bestandsanlage: Typenschild-Foto, Übersetzung, Achshöhe, Flanschzeichnung und Lastverteilungs-Konzept' },
]
