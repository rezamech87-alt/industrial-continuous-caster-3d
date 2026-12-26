/**
 * Engineering Academy: all 28 structured lessons (section 35).
 * Every lesson provides beginner + advanced EN/DE explanations, a linked 3D camera/inspection view,
 * key formula, worked example, and interactive quiz question.
 */
import type { Bilingual } from './translations'
import type { CameraPresetId, ComponentId, InspectionMode } from '../sim/components'

export interface QuizQuestion {
  q: Bilingual
  options: Bilingual[]
  correct: number
  explain: Bilingual
}

export interface Lesson {
  id: string
  title: Bilingual
  camera: CameraPresetId
  component: ComponentId
  inspection?: InspectionMode
  beginner: Bilingual
  advanced: Bilingual
  formula: string
  example: Bilingual
  quiz: QuizQuestion
}

export const LESSONS: Lesson[] = [
  {
    id: 'whyCC',
    title: { en: '1. Why Continuous Casting?', de: '1. Warum Stranggießen?' },
    camera: 'full',
    component: 'strand',
    beginner: {
      en: 'Picture a continuous tube of solid steel with liquid steel inside that grows thicker as it travels downward and around a curve. Continuous casting turns molten steel directly into slabs without pouring individual ingots and reheating/rolling them in a blooming mill.',
      de: 'Stellen Sie sich ein endloses Rohr aus festem Stahl vor, in dem flüssiger Stahl nach unten wandert, während die Wand immer dicker wird. Stranggießen erzeugt direkt Brammen ohne Blockguss und Blockwalzwerk.',
    },
    advanced: {
      en: 'Continuous casting replaced ingot casting for >96 % of world steel because yield jumped from ~82 % to >96 %, specific energy dropped sharply (no soaking pits or slabbing mill), and steady-state solidification yields far more uniform chemical composition and surface quality.',
      de: 'Stranggießen hat den Blockguss für >96 % der Weltstahlproduktion abgelöst: Ausbringen stieg von ~82 % auf >96 %, Energiebedarf sank drastisch (kein Tiefofen/Blockwalzwerk) und die stationäre Erstarrung liefert gleichmäßigere Qualität.',
    },
    formula: 'Throughput = width × thickness × v_c × ρ',
    example: { en: '1.6 m × 0.23 m × 1.4 m/min × 7.8 t/m³ = 4.019 t/min (241.1 t/h).', de: '1,6 m × 0,23 m × 1,4 m/min × 7,8 t/m³ = 4,019 t/min (241,1 t/h).' },
    quiz: {
      q: { en: 'What is the main reason continuous casting replaced ingot casting?', de: 'Was ist der Hauptgrund, warum Stranggießen den Blockguss ablöste?' },
      options: [
        { en: 'Higher yield, lower energy, and more uniform quality', de: 'Höheres Ausbringen, weniger Energie und gleichmäßigere Qualität' },
        { en: 'It requires no cooling water', de: 'Es benötigt kein Kühlwasser' },
        { en: 'Steel stays liquid all the way to the slab yard', de: 'Stahl bleibt bis ins Brammenlager flüssig' },
      ],
      correct: 0,
      explain: { en: 'Eliminating ingot crop losses and blooming mills raised metallic yield above 96 % and cut energy consumption dramatically.', de: 'Der Wegfall von Kopf-/Fußschrott und Blockwalzwerk hob das Ausbringen über 96 % und senkte den Energiebedarf stark.' },
    },
  },
  {
    id: 'machineTypes',
    title: { en: '2. Caster Machine Types (A–E)', de: '2. Anlagentypen (A–E)' },
    camera: 'side',
    component: 'structure',
    beginner: {
      en: 'Different steel products need different cross-sections: wide slabs for car body sheet (Type A), 6-strand billets for rebar (Type B), 4-strand blooms for rails (Type C), rounds for seamless pipes (Type D), and high-speed thin slabs (Type E).',
      de: 'Verschiedene Endprodukte brauchen passende Formate: breite Brammen für Blech (Typ A), 6-strängige Knüppel für Betonstahl (Typ B), Vorblöcke für Schienen (Typ C), Rundstränge für Rohre (Typ D) und schnelle Dünnbrammen (Typ E).',
    },
    advanced: {
      en: 'Because solidification time scales with (half-thickness)², a 60 mm thin slab solidifies in ~1.4 min at 5 m/min (7 m crater), whereas a 230 mm slab needs ~18.1 min (25.4 m crater at 1.4 m/min). Machine radius scales roughly ≥ 30–40× thickness to keep straightening strain low.',
      de: 'Da die Erstarrungszeit mit (halbe Dicke)² wächst, erstarrt eine 60 mm Dünnbramme in ~1,4 min bei 5 m/min (~7 m), eine 230 mm Bramme braucht ~18,1 min (25,4 m bei 1,4 m/min). Der Anlagenradius beträgt meist ≥ 30–40× Dicke.',
    },
    formula: 't_sol = (d / (2·K))² ,   L_met = t_sol · v_c',
    example: { en: 'Type A (230 mm, K=27): t_sol = 18.14 min; Type E (60 mm, K=25): t_sol = 1.44 min.', de: 'Typ A (230 mm, K=27): t_sol = 18,14 min; Typ E (60 mm, K=25): t_sol = 1,44 min.' },
    quiz: {
      q: { en: 'Why can a thin slab caster run at 5 m/min with only a 12 m supported length?', de: 'Warum kann eine Dünnbrammenanlage mit 5 m/min bei nur 12 m Stützlänge fahren?' },
      options: [
        { en: 'Halving thickness quarters solidification time (t ∝ thickness²)', de: 'Kleinere Dicke verkürzt die Erstarrungszeit quadratisch (t ∝ Dicke²)' },
        { en: 'Thin slabs use aluminum instead of steel', de: 'Dünnbrammen bestehen aus Aluminium' },
        { en: 'Thin slabs are cut while still liquid', de: 'Dünnbrammen werden flüssig geschnitten' },
      ],
      correct: 0,
      explain: { en: 'At 60 mm thickness (half-thickness 30 mm), solidification finishes in under 1.5 minutes.', de: 'Bei 60 mm Dicke (halbe Dicke 30 mm) ist der Strang in unter 1,5 Minuten durcherstarrt.' },
    },
  },
  {
    id: 'ladleTurret',
    title: { en: '3. Ladle & Ladle Turret', de: '3. Pfanne & Pfannendrehturm' },
    camera: 'turret',
    component: 'turret',
    beginner: {
      en: 'A two-arm rotating turret holds one full ladle in casting position and one waiting ladle on the opposite arm. When the first ladle empties, the turret rotates 180° in ~30 s while the tundish keeps feeding the mould.',
      de: 'Ein Zweiarm-Drehturm trägt eine gießende und eine wartende Pfanne. Ist die erste leer, dreht der Turm in ~30 s um 180°, während der Verteiler die Kokille weiter speist.',
    },
    advanced: {
      en: 'With one full ladle (260 t gross) on a 5 m arm and the opposite arm empty during crane exchange, the central slewing bearing must resist a 12.75 MNm overturning moment. Redundant drives, fail-safe brakes, and a battery/pneumatic emergency drive allow safe slewing off the tundish in a power blackout.',
      de: 'Trägt nur ein 5 m-Arm eine volle Pfanne (260 t brutto), entsteht am Großwälzlager ein Kippmoment von 12,75 MNm. Redundante Antriebe, Sicherheitsbremsen und ein Notantrieb sichern das Wegdrehen bei Stromausfall.',
    },
    formula: 'M_overturn = m · g · R ,   t_180° = (180 / 360) · (60 / n_rpm)',
    example: { en: '260 t × 9.81 m/s² × 5 m = 12.75 MNm; 180° at 1 rpm = 30 s.', de: '260 t × 9,81 m/s² × 5 m = 12,75 MNm; 180° bei 1 min⁻¹ = 30 s.' },
    quiz: {
      q: { en: 'Why does a ladle turret need an emergency drive?', de: 'Wozu braucht ein Pfannendrehturm einen Notantrieb?' },
      options: [
        { en: 'To rotate a leaking or full ladle safely away from the tundish during power failure', de: 'Um eine volle oder leckende Pfanne bei Stromausfall sicher wegzudrehen' },
        { en: 'To spin the ladle at 1,500 rpm', de: 'Um die Pfanne mit 1.500 min⁻¹ zu drehen' },
        { en: 'To cool the copper mould', de: 'Zur Kühlung der Kupferkokille' },
      ],
      correct: 0,
      explain: { en: 'An independent pneumatic/hydraulic/battery emergency drive protects personnel and equipment if main power fails.', de: 'Ein unabhängiger Notantrieb schützt Anlage und Personal bei Netzausfall.' },
    },
  },
  {
    id: 'tundish',
    title: { en: '4. Tundish & Inclusion Flotation', de: '4. Verteiler & Einschlussabscheidung' },
    camera: 'tundish',
    component: 'tundish',
    beginner: {
      en: 'The tundish is the heated bathtub between the ladle and the mould. It holds enough liquid steel (~35 t usable) to keep casting for nearly 9 minutes while a new ladle swings in.',
      de: 'Der Verteiler ist die feuerfeste Zwischenwanne zwischen Pfanne und Kokille. Er puffert ~35 t nutzbaren Stahl (~8,7 min) für den Pfannenwechsel.',
    },
    advanced: {
      en: 'Internal refractory dams and weirs prevent short-circuiting from the ladle shroud straight to the nozzle, forcing liquid steel upward so light alumina inclusions float into the basic tundish covering slag. Low superheat (20–25 K) improves equiaxed core structure without risking freeze-off.',
      de: 'Eingebaute Dämme und Wehre verhindern Kurzschlussströmung vom Schattenrohr zum Ausguss und lenken den Stahl nach oben, sodass Tonerdeeinschlüsse in die Verteilerschlacke aufsteigen. Geringe Überhitzung (20–25 K) verbessert das Kerngefüge.',
    },
    formula: 't_buffer = m_usable / Throughput ,   ΔT_superheat = T_tundish − T_liquidus',
    example: { en: '35 t / 4.019 t/min = 8.71 min buffer; 1,542 °C − 1,517.3 °C = 24.7 K superheat.', de: '35 t / 4,019 t/min = 8,71 min Puffer; 1.542 °C − 1.517,3 °C = 24,7 K Überhitzung.' },
    quiz: {
      q: { en: 'What is the purpose of a dam and weir inside the tundish?', de: 'Welchen Zweck haben Damm und Wehr im Verteiler?' },
      options: [
        { en: 'Increase residence time and direct inclusions upward into the slag', de: 'Verweilzeit verlängern und Einschlüsse nach oben in die Schlacke lenken' },
        { en: 'Solidify the steel before it enters the mould', de: 'Stahl vor der Kokille erstarren lassen' },
        { en: 'Drive the withdrawal rolls', de: 'Die Treibrollen antreiben' },
      ],
      correct: 0,
      explain: { en: 'Flow modifiers eliminate dead zones and short-circuiting so non-metallic particles separate into the slag cover.', de: 'Strömungseinbauten verhindern Kurzschlüsse und fördern das Aufschwimmen von Einschlüssen.' },
    },
  },
  {
    id: 'flowControl',
    title: { en: '5. Stopper Rod vs. Slide Gate', de: '5. Stopfenstange vs. Schieber' },
    camera: 'tundish',
    component: 'tundish',
    beginner: {
      en: 'To keep the steel height in the mould rock-steady, either a vertical ceramic stopper rod lifts up/down above the nozzle seat, or a horizontal refractory slide gate opens/closes the bore.',
      de: 'Für einen ruhigen Gießspiegel regelt entweder eine senkrechte Stopfenstange den Sitz über dem Ausguss oder ein horizontaler Feuerfestschieber drosselt den Kanal.',
    },
    advanced: {
      en: 'Stopper rods provide symmetric concentric flow and gentle argon injection, making them ideal for slabs and mandatory for narrow thin-slab funnel moulds. Tundish slide gates allow hot SEN exchanges on long sequences but produce slightly asymmetric jets at low openings.',
      de: 'Stopfenstangen liefern konzentrische Strömung und feine Argon-Zugabe — ideal für Brammen und zwingend bei Dünnbrammen-Trichterkokillen. Verteilerschieber erlauben Tauchrohrwechsel im Betrieb, erzeugen aber leicht asymmetrische Strahlen.',
    },
    formula: 'Q = C_d · A · √(2 · g · h)',
    example: { en: 'At h = 1.0 m, C_d = 0.6: v = 4.43 m/s; Q = 9.57 L/s needs A = 3,600 mm² (Ø 67.7 mm).', de: 'Bei h = 1,0 m, C_d = 0,6: v = 4,43 m/s; Q = 9,57 L/s braucht A = 3.600 mm² (Ø 67,7 mm).' },
    quiz: {
      q: { en: 'Why does the configurator block a tundish slide gate on Type E (thin slab)?', de: 'Warum sperrt der Konfigurator den Verteilerschieber bei Typ E (Dünnbramme)?' },
      options: [
        { en: 'The narrow funnel mould requires a centered stopper rod for precise high-speed level control', de: 'Die enge Trichterkokille erfordert eine zentrierte Stopfenstange für präzise Hochgeschwindigkeits-Regelung' },
        { en: 'Slide gates only work on round billets', de: 'Schieber funktionieren nur bei Rundsträngen' },
        { en: 'Thin slabs do not use a tundish', de: 'Dünnbrammen nutzen keinen Verteiler' },
      ],
      correct: 0,
      explain: { en: 'Thin slab casters run at ~5 m/min in a tight funnel where stopper-rod concentricity and fast response are essential.', de: 'Bei ~5 m/min im engen Trichter sind zentrische Strömung und schnelle Stopfenreaktion entscheidend.' },
    },
  },
  {
    id: 'sen',
    title: { en: '6. Submerged Entry Nozzle (SEN) & Clogging', de: '6. Tauchrohr (SEN) & Zusetzen' },
    camera: 'mould',
    component: 'sen',
    beginner: {
      en: 'The submerged nozzle reaches under the liquid steel surface so molten steel never touches oxygen in the air. Two side ports split the jet into smooth upper and lower circulation loops.',
      de: 'Das Tauchrohr reicht unter den Gießspiegel, sodass flüssiger Stahl keine Luft berührt. Zwei Seitenöffnungen bilden ruhige obere und untere Strömungswirbel.',
    },
    advanced: {
      en: 'In aluminum-killed steels, microscopic Al₂O₃ inclusions adhere to the nozzle inner wall (clogging). The stopper opens further to compensate; asymmetric buildup deflects the jet and entraps mould flux. Controlled argon purging helps flush inclusions and keep ports open.',
      de: 'Bei Al-beruhigten Stählen lagert sich Al₂O₃ an der Innenwand ab (Clogging). Der Stopfen öffnet immer weiter; ungleicher Belag lenkt den Strahl ab und reißt Gießschlacke ein. Dosiertes Argon spült den Kanal frei.',
    },
    formula: 'A_req = Q / (C_d · √(2·g·h))',
    example: { en: 'If clogging cuts effective bore by 40 %, stopper position climbs from ~55 % toward >90 %.', de: 'Verengt Zusetzen den Querschnitt um 40 %, steigt die Stopfenöffnung von ~55 % auf >90 %.' },
    quiz: {
      q: { en: 'What is the clearest HMI sign of gradual SEN clogging?', de: 'Was ist das deutlichste HMI-Anzeichen für beginnendes Tauchrohr-Zusetzen?' },
      options: [
        { en: 'Stopper position gradually opens higher at constant casting speed', de: 'Stopfenöffnung steigt bei konstanter Gießgeschwindigkeit stetig an' },
        { en: 'Casting speed automatically triples', de: 'Gießgeschwindigkeit verdreifacht sich automatisch' },
        { en: 'Mould water flow drops to zero', de: 'Kokillenwasser fällt auf Null' },
      ],
      correct: 0,
      explain: { en: 'The level controller opens the stopper wider to push the same flow through a narrowing bore.', de: 'Der Spiegelregler öffnet den Stopfen weiter, um denselben Durchsatz durch den verengten Kanal zu drücken.' },
    },
  },
  {
    id: 'mould',
    title: { en: '7. Water-Cooled Copper Mould', de: '7. Wassergekühlte Kupferkokille' },
    camera: 'mould',
    component: 'mould',
    inspection: 'explodedMould',
    beginner: {
      en: 'The mould is an open-bottomed copper box with intense cooling water flowing behind its four plates. Molten steel touches the cold copper and freezes into a ~20 mm shell in less than one minute.',
      de: 'Die Kokille ist ein unten offener Kupferkasten mit starker Wasserkühlung hinter vier Platten. Flüssigstahl erstarrt an der kalten Wand in unter einer Minute zu einer ~20 mm Schale.',
    },
    advanced: {
      en: 'At 1.5 MW/m² average heat flux across 2.928 m² contact area, the mould removes 4.392 MW — raising 400 m³/h of closed-circuit treated water by 9.46 K. Narrow faces are tapered (~0.8–1.2 %/m) to follow solidification shrinkage and maintain uniform heat transfer; modern slab moulds even change width on the fly.',
      de: 'Bei 1,5 MW/m² über 2,928 m² führt die Kokille 4,392 MW ab — 400 m³/h Weichwasser erwärmen sich um 9,46 K. Schmalseiten sind konisch (~0,8–1,2 %/m) wegen der Schwindung; moderne Brammenkokillen erlauben Breitenverstellung im Guss.',
    },
    formula: 'Q_mould = q · A ,   ΔT_water = Q_mould / (c_p · ṁ)',
    example: { en: '4,392 kW / (4.18 kJ/kgK × 111.11 kg/s) = 9.46 K.', de: '4.392 kW / (4,18 kJ/kgK × 111,11 kg/s) = 9,46 K.' },
    quiz: {
      q: { en: 'Why are the narrow copper faces tapered inward toward the bottom?', de: 'Warum sind die Schmalseiten-Kupferplatten nach unten leicht konisch gestellt?' },
      options: [
        { en: 'To follow thermal shrinkage of the solidifying steel shell and avoid an insulating air gap', de: 'Um der Schrumpfung der erstarrenden Schale zu folgen und einen isolierenden Luftspalt zu vermeiden' },
        { en: 'To wedge the strand so it stops moving', de: 'Um den Strang festzuklemmen' },
        { en: 'To hold more mould powder at the bottom', de: 'Um unten mehr Gießpulver zu sammeln' },
      ],
      correct: 0,
      explain: { en: 'As steel cools and shrinks, an air gap would kill heat transfer and thin the shell dangerously.', de: 'Ohne Konizität entsteht ein Luftspalt, der die Kühlung stark verschlechtert und die Schale dünn hält.' },
    },
  },
  {
    id: 'mouldPowder',
    title: { en: '8. Mould Powder & Slag Film', de: '8. Gießpulver & Schlackenfilm' },
    camera: 'mould',
    component: 'mould',
    beginner: {
      en: 'Fine mineral powder is fed onto the glowing steel surface in the mould. It melts into a slippery glass-like slag film that flows down between the steel shell and the copper wall.',
      de: 'Feines Gießpulver auf dem Gießspiegel schmilzt zu einem gleitfähigen Schlackenfilm, der zwischen Strangschale und Kupferwand nach unten gezogen wird.',
    },
    advanced: {
      en: 'Mould flux performs five jobs simultaneously: thermal insulation of the meniscus, chemical protection from air, absorption of floating alumina inclusions, lubrication of the oscillating mould wall (~0.3–0.6 kg/m² consumption), and controlled horizontal heat transfer via its crystalline/glassy thickness.',
      de: 'Gießpulver erfüllt fünf Aufgaben: Wärmeisolierung des Spiegels, Oxidationsschutz, Aufnahme aufsteigender Tonerde, Schmierung der oszillierenden Wand (~0,3–0,6 kg/m²) und gezielte Steuerung des Wärmestroms über die kristalline Schlackenschicht.',
    },
    formula: 'Slag consumption ≈ 0.3 – 0.6 kg/m² of strand surface',
    example: { en: 'Peritectic steel (0.10–0.16 % C) uses higher-basicity powder that crystallizes to soften mould cooling and avoid longitudinal cracks.', de: 'Peritektischer Stahl (0,10–0,16 % C) nutzt kristallisierendes Gießpulver für sanftere Kühlung gegen Längsrisse.' },
    quiz: {
      q: { en: 'What happens if the liquid slag film fails locally in the mould?', de: 'Was passiert, wenn der flüssige Schlackenfilm in der Kokille lokal abreißt?' },
      options: [
        { en: 'The thin shell can stick to the copper plate and tear (sticker risk)', de: 'Die dünne Schale kann an der Kupferwand kleben und reißen (Klebergefahr)' },
        { en: 'Casting speed increases automatically', de: 'Die Gießgeschwindigkeit steigt automatisch' },
        { en: 'Tundish temperature drops to 500 °C', de: 'Die Verteilertemperatur fällt auf 500 °C' },
      ],
      correct: 0,
      explain: { en: 'Loss of lubrication causes shell-to-copper sticking, the primary cause of sticker breakouts.', de: 'Schmierfilmabriss verursacht Festkleben an der Kupferplatte — Hauptursache für Kleberdurchbrüche.' },
    },
  },
  {
    id: 'oscillation',
    title: { en: '9. Mould Oscillation & Negative Strip', de: '9. Kokillenoszillation & Negativ-Strip' },
    camera: 'oscillator',
    component: 'oscillator',
    beginner: {
      en: 'The mould moves up and down smoothly several times per second (e.g., 6 mm stroke, 160 cycles/min). On the downstroke it briefly moves faster than the steel strand, gently pushing the shell off the wall.',
      de: 'Die Kokille bewegt sich mehrmals pro Sekunde auf und ab (z. B. 6 mm Hub, 160/min). Beim Abwärtshub ist sie kurz schneller als der Strang und löst die Schale sanft ab.',
    },
    advanced: {
      en: 'During negative strip time t_N, mould downward velocity exceeds v_c, compressing the fragile meniscus shell to heal micro-tears and pumping slag into the gap. Servo-hydraulic oscillators allow live adjustment of stroke, frequency, and non-sinusoidal wave shape, unlike fixed-cam eccentric motor-gearbox drives.',
      de: 'Während der Negativ-Strip-Zeit t_N übersteigt die Kokillen-Abwärtsgeschwindigkeit v_c, staucht die junge Schale und pumpt Schlacke in den Spalt. Servohydraulische Oszillatoren erlauben Hub-, Frequenz- und Kurvenform-Verstellung im Betrieb.',
    },
    formula: 'v_max = π·s·f ,   t_N = (60/(π·f))·arccos(v_c / v_max)',
    example: { en: '6 mm, 160 cpm, 1.4 m/min → v_max = 3.016 m/min, t_N = 0.130 s, pitch = 8.75 mm.', de: '6 mm, 160/min, 1,4 m/min → v_max = 3,016 m/min, t_N = 0,130 s, Markenabstand = 8,75 mm.' },
    quiz: {
      q: { en: 'What occurs if casting speed exceeds the maximum downward oscillation speed v_max?', de: 'Was passiert, wenn die Gießgeschwindigkeit größer als v_max der Oszillation ist?' },
      options: [
        { en: 'There is no negative strip time — sticking risk rises sharply', de: 'Keine Negativ-Strip-Zeit — das Kleberisiko steigt stark' },
        { en: 'The strand reverses upward', de: 'Der Strang läuft rückwärts nach oben' },
        { en: 'Negative strip time becomes infinite', de: 'Die Negativ-Strip-Zeit wird unendlich' },
      ],
      correct: 0,
      explain: { en: 'When v_c ≥ π·s·f, the mould never overtakes the strand downward, so negative strip disappears.', de: 'Bei v_c ≥ π·s·f überholt die Kokille den Strang nie abwärts; der heilende Druckimpuls entfällt.' },
    },
  },
  {
    id: 'solidification',
    title: { en: '10. Shell Growth & Solidification', de: '10. Schalenwachstum & Erstarrung' },
    camera: 'side',
    component: 'strand',
    inspection: 'longitudinalSection',
    beginner: {
      en: 'As each slice of steel moves away from the mould, heat leaves through the surface and the solid steel shell grows thicker from both wide faces until both shells meet in the center.',
      de: 'Während jede Stahlscheibe durch die Anlage wandert, wächst die feste Schale von beiden Seiten nach innen, bis sich beide Fronten in der Mitte treffen.',
    },
    advanced: {
      en: 'Because heat must conduct through an ever-thicker steel shell, growth slows down parabolically: e = K·√t. In this simulator every strand slice integrates Δ(e²) = K²·Δt along its own history, so a speed change propagates accurately through the machine.',
      de: 'Da die Wärme durch eine immer dickere Schale geleitet werden muss, gilt näherungsweise e = K·√t. Im Simulator integriert jede Strangscheibe ihre eigene Historie Δ(e²) = K²·Δt, sodass Geschwindigkeitsänderungen realistisch mitwandern.',
    },
    formula: 'e(t) = K · √t ,   t_sol = (d/2 / K)²',
    example: { en: 'At mould exit (0.8 m / 1.4 m/min = 0.571 min): e = 27 × √0.571 = 20.4 mm.', de: 'Am Kokillenaustritt (0,8 m / 1,4 m/min = 0,571 min): e = 27 × √0,571 = 20,4 mm.' },
    quiz: {
      q: { en: 'At 1.4 m/min with K = 27 mm/min^0.5, roughly how thick is the shell at 0.8 m mould exit?', de: 'Wie dick ist die Schale bei 1,4 m/min und K = 27 mm/min^0,5 am 0,8 m Kokillenaustritt?' },
      options: [
        { en: '~20.4 mm', de: '~20,4 mm' },
        { en: '~115 mm (fully solid)', de: '~115 mm (vollständig erstarrt)' },
        { en: '~2 mm', de: '~2 mm' },
      ],
      correct: 0,
      explain: { en: 'Residence time is 0.8 / 1.4 = 0.571 min; 27 × √0.571 = 20.4 mm.', de: 'Verweilzeit 0,8 / 1,4 = 0,571 min; 27 × √0,571 = 20,4 mm.' },
    },
  },
  {
    id: 'metLength',
    title: { en: '11. Metallurgical Length & Speed Limit', de: '11. Metallurgische Länge & Grenzgeschwindigkeit' },
    camera: 'side',
    component: 'strand',
    inspection: 'longitudinalSection',
    beginner: {
      en: 'The liquid core stretches far down the machine like a long pointed tongue. The tip of that liquid tongue must stay inside the roll-supported zone — never reaching the torch cutter!',
      de: 'Der flüssige Kern zieht sich wie eine lange Spitze durch die Anlage. Diese Sumpfspitze muss immer innerhalb der Rollenführung bleiben — niemals bis zum Brennschneider!',
    },
    advanced: {
      en: 'Metallurgical length L_met = t_sol · v_c. For 230 mm thickness and K = 27, t_sol = 18.14 min, so 32 m supported length limits speed to 32 / 18.14 = 1.764 m/min. Pushing to 1.8 m/min stretches L_met to 32.65 m, triggering the overspeed crater alarm.',
      de: 'Metallurgische Länge L_met = t_sol · v_c. Für 230 mm und K = 27 ist t_sol = 18,14 min, sodass 32 m Stützlänge max. 1,764 m/min erlauben. Bei 1,8 m/min wächst L_met auf 32,65 m — Alarm!',
    },
    formula: 'v_max = L_supported / t_sol',
    example: { en: '32 m / 18.14 min = 1.764 m/min; at 1.8 m/min → L_met = 32.65 m (> 32 m!).', de: '32 m / 18,14 min = 1,764 m/min; bei 1,8 m/min → L_met = 32,65 m (> 32 m!).' },
    quiz: {
      q: { en: 'What happens if casting speed exceeds L_supported / t_sol?', de: 'Was passiert, wenn die Gießgeschwindigkeit größer als L_supported / t_sol wird?' },
      options: [
        { en: 'The liquid core leaves the supported roll zone, risking severe bulging or breakout', de: 'Der flüssige Kern verlässt die Stützzone — Gefahr von Aufblähen und Durchbruch' },
        { en: 'The slab becomes thinner automatically', de: 'Die Bramme wird automatisch dünner' },
        { en: 'Mould water freezes', de: 'Das Kokillenwasser gefriert' },
      ],
      correct: 0,
      explain: { en: 'Without support rolls to resist ferrostatic pressure, an unsupported liquid core bulges catastrophically.', de: 'Ohne Stützrollen gegen den ferrostatischen Druck bläht sich der noch flüssige Kern gefährlich auf.' },
    },
  },
  {
    id: 'strandGuide',
    title: { en: '12. Strand Guide & Modular Segments', de: '12. Strangführung & Segmente' },
    camera: 'segment',
    component: 'segments',
    inspection: 'explodedSegment',
    beginner: {
      en: 'Below the mould, closely spaced pairs of steel rolls form a curved cage called the strand guide. Rolls are grouped into crane-removable cassettes called segments.',
      de: 'Unter der Kokille bilden eng gesetzte Rollenpaare eine gekrümmte Führung. Jeweils mehrere Rollenpaare sind in wechselbaren Kassetten — den Segmenten — zusammengefasst.',
    },
    advanced: {
      en: 'Wide slab casters use split rolls (two or three short barrels with intermediate bearings) to reduce bending deflection while maintaining small roll pitch (200–450 mm). Rolls are internally water-cooled via rotary unions to survive 1,000 °C contact without thermal cracking.',
      de: 'Breitbrammenanlagen nutzen geteilte Rollen mit Zwischenlagern für minimale Durchbiegung bei kleinem Rollenabstand (200–450 mm). Innenkühlung über Drehdurchführungen schützt vor Temperaturwechselrissen.',
    },
    formula: 'Roll pitch increases from ~200 mm (foot rolls) to ~450 mm (horizontal)',
    example: { en: 'Type A uses 6 split-roll pairs per segment clamped by 4 hydraulic cylinders (200 mm bore).', de: 'Typ A nutzt 6 geteilte Rollenpaare je Segment, geklemmt durch 4 Hydraulikzylinder (Ø 200 mm).' },
    quiz: {
      q: { en: 'Why do wide slab segments use split rolls instead of one long full-width roll?', de: 'Warum nutzen Breitbrammen-Segmente geteilte Rollen statt einer einteiligen langen Rolle?' },
      options: [
        { en: 'Smaller diameter with intermediate bearings keeps deflection tiny and roll pitch tight', de: 'Kleinerer Durchmesser mit Zwischenlagern minimiert Durchbiegung bei engem Rollenabstand' },
        { en: 'Split rolls do not need bearings', de: 'Geteilte Rollen brauchen keine Lager' },
        { en: 'They cut the slab into pieces', de: 'Sie schneiden die Bramme in Stücke' },
      ],
      correct: 0,
      explain: { en: 'Short roll spans resist huge ferrostatic loads without bending, keeping roll pitch small to curb bulging.', de: 'Kurze Lagerabstände verhindern Durchbiegung unter hoher ferrostatischer Last bei kleinem Rollendurchmesser.' },
    },
  },
  {
    id: 'ferrostatic',
    title: { en: '13. Ferrostatic Pressure, Bulging & Soft Reduction', de: '13. Ferrostatischer Druck, Ausbauchen & Soft-Reduction' },
    camera: 'segment',
    component: 'segments',
    beginner: {
      en: 'Just like deep water pushes harder at the bottom of a pool, a 12.5 m column of liquid steel pushes outward with ~8.6 bar (~86 tonnes per square meter!) trying to puff out the hot steel shell.',
      de: 'Wie tiefes Wasser am Beckenboden drückt eine 12,5 m hohe Säule aus flüssigem Stahl mit ~8,6 bar (~86 Tonnen pro m²!) von innen gegen die heiße Strangschale.',
    },
    advanced: {
      en: 'Conservative roll-pair force F = p · pitch · width reaches 412 kN per pair (2,472 kN per 6-roll segment → 196.7 bar in four 200 mm cylinders). Near 70–95 % solid fraction, hydraulic segments apply a slight taper ("soft reduction") to compensate shrinkage and suppress centerline segregation.',
      de: 'Konservative Rollenpaarkraft F = p · Teilung · Breite erreicht 412 kN (2.472 kN je 6-Rollen-Segment → 196,7 bar in vier 200 mm-Zylindern). Bei 70–95 % Festanteil kompensiert sanfte Zustellung („Soft-Reduction“) die Schwindung gegen Kernseigerung.',
    },
    formula: 'p = ρ_liq · g · h ,   F_pair = p · pitch · W',
    example: { en: '7,000 × 9.81 × 12.5 = 8.584 bar → 412 kN/pair → 2,472 kN/segment → 196.7 bar cylinder pressure.', de: '7.000 × 9,81 × 12,5 = 8,584 bar → 412 kN/Paar → 2.472 kN/Segment → 196,7 bar Zylinderdruck.' },
    quiz: {
      q: { en: 'What is "soft reduction" near the end of solidification?', de: 'Was bedeutet „Soft-Reduction“ nahe der Sumpfspitze?' },
      options: [
        { en: 'Applying a small controlled roll-gap taper to compensate core shrinkage and reduce center segregation', de: 'Geringe gezielte Rollenspalt-Verengung zur Kompensation der Kernschwindung gegen Seigerung' },
        { en: 'Reducing hydraulic pressure to zero', de: 'Absenken des Hydraulikdrucks auf Null' },
        { en: 'Turning off spray water completely', de: 'Komplettes Abschalten des Spritzwassers' },
      ],
      correct: 0,
      explain: { en: 'Compressing the mushy zone slightly prevents solute-rich liquid from being sucked into the centerline.', de: 'Leichtes Nachdrücken der teigigen Kernzone verhindert das Einsaugen seigerungsreicher Restschmelze.' },
    },
  },
  {
    id: 'sprayCooling',
    title: { en: '14. Secondary Spray Cooling', de: '14. Sekundärkühlung (Spritzkühlung)' },
    camera: 'segment',
    component: 'sprays',
    inspection: 'waterFlow',
    beginner: {
      en: 'Between the guide rolls, rows of spray nozzles mist water onto the glowing steel. Six zones let operators cool the top intensely and ease off near the straightener so corners stay ductile.',
      de: 'Zwischen den Rollen sprühen Düsenreihen Wasser auf den glühenden Strang. Sechs Zonen erlauben starke Kühlung oben und sanftere Kühlung vor dem Richten, damit Kanten duktil bleiben.',
    },
    advanced: {
      en: 'Air-mist nozzles atomize water with compressed air for wider turndown ratio, gentler heat transfer, and less corner overcooling than hydraulic water-only nozzles. Avoid cooling corners into the 700–900 °C austenite-ferrite low-ductility trough right at the unbending zone.',
      de: 'Zweistoff-Düsen (Luft-Wasser) bieten größeren Regelbereich und geringere Kantenunterkühlung als reine Wasserdüsen. Kanten dürfen beim Richten nicht im 700–900 °C Duktilitätstal liegen.',
    },
    formula: 'Q_spray (m³/h) = w_spec (L/kg) × Throughput (t/min) × 60',
    example: { en: '0.9 L/kg × 4.019 t/min × 60 = 217 m³/h total spray water.', de: '0,9 L/kg × 4,019 t/min × 60 = 217 m³/h Spritzwasser gesamt.' },
    quiz: {
      q: { en: 'Why is overcooling slab corners before the straightener dangerous?', de: 'Warum sind unterkühlte Brammenkanten vor der Richtmaschine problematisch?' },
      options: [
        { en: 'Corners enter the 700–900 °C low-ductility trough and form transverse corner cracks under bending tension', de: 'Kanten geraten ins 700–900 °C Duktilitätstal und bekommen beim Richten Querkantenrisse' },
        { en: 'The steel melts again', de: 'Der Stahl schmilzt erneut' },
        { en: 'Roll speed doubles', de: 'Die Rollendrehzahl verdoppelt sich' },
      ],
      correct: 0,
      explain: { en: 'Unbending puts the upper (inner-radius) surface in tension; brittle corners crack easily at 700–900 °C.', de: 'Beim Richten steht die Innenbogen-Oberfläche unter Zug; spröde Kanten reißen im 700–900 °C Fenster.' },
    },
  },
  {
    id: 'bendingStraightening',
    title: { en: '15. Bending & Straightening', de: '15. Biegen & Richten' },
    camera: 'straightener',
    component: 'segments',
    beginner: {
      en: 'Casting straight down saves inclusion flotation, then the strand bends into a 10 m quarter-circle to avoid an impossibly tall building, and finally straightens horizontally for cutting.',
      de: 'Gerades Angießen begünstigt Reinheit, der 10 m Bogen begrenzt die Bauhöhe und die Richtzone biegt den Strang für das Schneiden wieder gerade.',
    },
    advanced: {
      en: 'For a simplified single-point straightener, strain at the solidification front is ε = (d/2 − e) / R = (115 − 97.4) / 10,000 = 0.176 %. Real slab casters split unbending across 4–7 progressive radius points ("continuous straightening") to keep strain rate well below the internal crack threshold.',
      de: 'Für vereinfachtes Einpunkt-Richten gilt an der Erstarrungsfront ε = (d/2 − e) / R = (115 − 97,4) / 10.000 = 0,176 %. Reale Anlagen richten mehrstufig („Continuous Straightening“), um die Dehnrate unter der Rissgrenze zu halten.',
    },
    formula: 'ε_front = (d/2 − e_shell) / R   (one-point model)',
    example: { en: 'Arc end at 2.5 + 15.71 = 18.21 m → shell 97.4 mm → ε = 0.176 %; crater ends 7.19 m into horizontal.', de: 'Bogenende bei 2,5 + 15,71 = 18,21 m → Schale 97,4 mm → ε = 0,176 %; Sumpfende 7,19 m im Horizontalteil.' },
    quiz: {
      q: { en: 'How does a larger machine radius R affect straightening strain?', de: 'Wie wirkt sich ein größerer Anlagenradius R auf die Richtdehnung aus?' },
      options: [
        { en: 'Strain decreases inversely with radius (ε ∝ 1/R)', de: 'Die Dehnung sinkt umgekehrt proportional zum Radius (ε ∝ 1/R)' },
        { en: 'Strain increases with R²', de: 'Die Dehnung steigt mit R²' },
        { en: 'Radius has no effect on strain', de: 'Der Radius hat keinen Einfluss' },
      ],
      correct: 0,
      explain: { en: 'Larger radius means gentler curvature and lower strain at the mushy solidification front.', de: 'Größerer Radius bedeutet geringere Krümmung und niedrigere Dehnung an der Erstarrungsfront.' },
    },
  },
  {
    id: 'withdrawalDrives',
    title: { en: '16. Withdrawal & Straightening Drives', de: '16. Treib- & Richtantriebe' },
    camera: 'driveStation',
    component: 'drives',
    inspection: 'torqueFlow',
    beginner: {
      en: '20 driven rolls pull the heavy steel strand steadily at ~1.4 m/min. Each drive combines a VFD motor, holding brake, elastic coupling, high-ratio bevel-planetary gearbox, and cardan shaft.',
      de: '20 Treibrollen ziehen den schweren Strang gleichmäßig mit ~1,4 m/min. Jeder Antrieb besteht aus Umrichtermotor, Bremse, Kupplung, Kegel-Planetengetriebe und Gelenkwelle.',
    },
    advanced: {
      en: 'Motors stand outside the hot steam chamber connected via cardan shafts. Because a 300 mm roll at 1.4 m/min turns at just 1.485 rpm while a 4-pole motor runs around 1,043 rpm, an ultra-high gear ratio (i = 702) is needed. Dummy bar start-up pulls ~1.6× steady torque, so motors carry generous torque reserve (~2.48×).',
      de: 'Motoren stehen geschützt außerhalb der Dampfkammer und treiben über Gelenkwellen. Da eine Ø 300 mm Rolle bei 1,4 m/min nur 1,485 min⁻¹ dreht, braucht es i = 702. Beim Kaltstrang-Start steigt das Moment auf ~1,6×, daher ~2,48× Motorreserve.',
    },
    formula: 'n_roll = v_c / (π·D) ,   T_roll = F_roll · (D/2) ,   T_motor = T_roll / (i·η)',
    example: { en: '1,200 kN / 20 = 60 kN/roll → T_roll = 9.0 kNm → T_motor = 14.25 Nm (1.556 kW; 5.5 kW rated → reserve 2.48).', de: '1.200 kN / 20 = 60 kN/Rolle → T_roll = 9,0 kNm → T_motor = 14,25 Nm (1,556 kW; 5,5 kW Nenn → Reserve 2,48).' },
    quiz: {
      q: { en: 'Why are withdrawal motors placed outside the spray chamber and linked by cardan shafts?', de: 'Warum stehen Treibmotoren außerhalb der Spritzkammer mit Gelenkwellen-Verbindung?' },
      options: [
        { en: 'To protect motors/gearboxes from radiant heat, steam, and scale while accommodating roll-gap motion', de: 'Zum Schutz vor Hitze, Dampf und Zunder sowie zum Ausgleich der Rollenspalt-Bewegung' },
        { en: 'To double the motor speed', de: 'Um die Motordrehzahl zu verdoppeln' },
        { en: 'Because electric cables cannot bend', de: 'Weil Elektrokabel nicht biegbar sind' },
      ],
      correct: 0,
      explain: { en: 'Cardan shafts bridge the spray-chamber wall and absorb segment gap adjustment and thermal growth.', de: 'Gelenkwellen überbrücken die Kammerwand und gleichen Spaltverstellung und Wärmedehnung aus.' },
    },
  },
  {
    id: 'planetaryGearbox',
    title: { en: '17. Bevel-Planetary Gearbox (i = 702)', de: '17. Kegel-Planetengetriebe (i = 702)' },
    camera: 'gearbox',
    component: 'gearbox',
    inspection: 'explodedGearbox',
    beginner: {
      en: 'Inside our right-angle gearbox, a bevel gear turns the shaft 90° (ratio 3.25) and three planetary stages in series each divide speed by 6 — giving 3.25 × 6 × 6 × 6 = 702 total reduction!',
      de: 'Im Winkelgetriebe lenkt eine Kegelradstufe um 90° um (i = 3,25), gefolgt von drei Planetenstufen mit je i = 6 — ergibt 3,25 × 6 × 6 × 6 = 702 Gesamtübersetzung!',
    },
    advanced: {
      en: 'Each planetary stage has sun Z_s = 18, three planets Z_p = 36, and fixed ring Z_r = 90 (ratio 1 + 90/18 = 6; assembly check (18+90)/3 = 36 integer). Three planets split the huge 9 kNm output torque three ways. Low-speed output stages need adequate oil viscosity, splash/flood level, labyrinth seals against steam, and heat shields.',
      de: 'Jede Planetenstufe hat Sonne Z_s = 18, 3 Planeten Z_p = 36 und festes Hohlrad Z_r = 90 (i = 1 + 90/18 = 6; Montagebedingung (18+90)/3 = 36 ganzzahlig). Drei Planeten teilen die 9 kNm dreifach; Langsamlauf erfordert gute Ölschmierung, Dampfabdichtung und Hitzeschutz.',
    },
    formula: 'i_planet = 1 + Z_ring / Z_sun ,   i_total = (39/12) × 6³ = 702',
    example: { en: 'Input 1,042.8 rpm → Bevel out 320.9 → Stg1 53.5 → Stg2 8.91 → Output 1.485 rpm.', de: 'Eingang 1.042,8 min⁻¹ → Kegel 320,9 → St.1 53,5 → St.2 8,91 → Abtrieb 1,485 min⁻¹.' },
    quiz: {
      q: { en: 'What is the ratio of one planetary stage with Z_sun = 18 and fixed Z_ring = 90?', de: 'Welche Übersetzung hat eine Planetenstufe mit Z_Sonne = 18 und festem Z_Hohlrad = 90?' },
      options: [
        { en: '6 (1 + 90/18)', de: '6 (1 + 90/18)' },
        { en: '5 (90/18)', de: '5 (90/18)' },
        { en: '3 (number of planets)', de: '3 (Anzahl Planeten)' },
      ],
      correct: 0,
      explain: { en: 'With the ring gear stationary and input on the sun, carrier ratio is always 1 + Z_ring / Z_sun = 6.', de: 'Bei stehendem Hohlrad und Antrieb über die Sonne gilt immer i = 1 + Z_Hohlrad / Z_Sonne = 6.' },
    },
  },
  {
    id: 'loadSharing',
    title: { en: '18. Multi-Drive Load Sharing (Droop)', de: '18. Lastverteilung mehrerer Antriebe (Droop)' },
    camera: 'driveStation',
    component: 'drives',
    inspection: 'torqueFlow',
    beginner: {
      en: 'Twenty drives pull the same rigid steel slab. If one motor tried to hold an exact speed 1 % faster than its neighbors, it would fight them and trip on overload. Droop lets faster-loaded drives soften slightly so all share the pull.',
      de: 'Zwanzig Antriebe ziehen dieselbe starre Bramme. Wäre ein Motor starr 1 % schneller geregelt, würde er überlasten. Eine weiche Drehzahl-Statik (Droop) verteilt die Last gleichmäßig.',
    },
    advanced: {
      en: 'With 5 % speed droop, a drive whose speed reference is slightly higher (or roll diameter slightly larger) absorbs more torque until its internal speed droops down to match the strand. If one drive trips, the remaining 19 seamlessly pick up +5.3 % extra torque each — toggle "One withdrawal drive failed" in Faults to watch it live!',
      de: 'Bei 5 % Statik sinkt die Solldrehzahl proportional zur Last ab, sodass kleine Durchmesser- oder Sollwertfehler ausgeglichen werden. Fällt ein Antrieb aus, übernehmen die übrigen 19 nahtlos je +5,3 % — live testbar im Störungs-Tab!',
    },
    formula: 'F_i = F_total / n + (F_rated / droop) · (Δv_i − Δv_mean)',
    example: { en: '1,200 kN across 20 drives = 60 kN each; if 1 drive fails → 1,200 / 19 = 63.16 kN each (+5.3 %).', de: '1.200 kN auf 20 Antriebe = 60 kN je Rolle; bei 1 Ausfall → 1.200 / 19 = 63,16 kN (+5,3 %).' },
    quiz: {
      q: { en: 'What happens to the remaining 19 drives when 1 of 20 withdrawal drives trips?', de: 'Was passiert mit den übrigen 19 Antrieben, wenn 1 von 20 Treibantrieben ausfällt?' },
      options: [
        { en: 'They automatically share the lost force (+5.3 % torque each) if torque reserve allows', de: 'Sie übernehmen die Last automatisch (+5,3 % Moment je Antrieb), solange Reserve vorhanden ist' },
        { en: 'The strand immediately melts', de: 'Der Strang schmilzt sofort' },
        { en: 'All 19 remaining drives drop to zero torque', de: 'Alle 19 übrigen Antriebe fallen auf Null' },
      ],
      correct: 0,
      explain: { en: 'Redundant multi-drive architecture lets the cast finish safely on 19 drives.', de: 'Die Redundanz erlaubt es, die Schmelze sicher mit 19 Antrieben fertigzugießen.' },
    },
  },
  {
    id: 'dummyBar',
    title: { en: '19. Dummy Bar Start-Up', de: '19. Kaltstrang & Angießen' },
    camera: 'dummyBar',
    component: 'dummyBar',
    beginner: {
      en: 'Before casting begins, the mould bottom is open! A flexible steel chain called the dummy bar is threaded up into the mould, sealed with packing, frozen to the first liquid steel, pulled out, and disconnected into storage.',
      de: 'Vor dem Angießen ist die Kokille unten offen! Der gelenkige Kaltstrang wird eingefahren, abgedichtet, friert am ersten Stahl an, zieht den Strang heraus und wird abgelegt.',
    },
    advanced: {
      en: 'Click "Cold Start" → "Ready" → "Start Sequence" in HMI to watch the complete cycle: dummy insertion, sealing, ladle opening, tundish fill, mould fill, high-torque withdrawal (~1.6× steady load), decoupling past the straightener, and parking.',
      de: 'Über „Kaltstart“ → „Bereit“ → „Sequenz starten“ im HMI lässt sich der volle Zyklus beobachten: Einfahren, Abdichten, Angießen, erhöhtes Anfahrmoment (~1,6×), Abkoppeln und Parken.',
    },
    formula: 'F_startup ≈ 1.5 – 1.8 × F_steady',
    example: { en: 'At 1.6× load, each drive pulls ~96 kN (~22.8 Nm motor torque vs. 35.4 Nm rated).', de: 'Bei 1,6× Last zieht jeder Antrieb ~96 kN (~22,8 Nm Motormoment bei 35,4 Nm Nennmoment).' },
    quiz: {
      q: { en: 'Why is withdrawal torque higher during dummy bar start-up than during steady casting?', de: 'Warum ist das Ausziehmoment beim Kaltstrang-Start höher als im Stationärbetrieb?' },
      options: [
        { en: 'Dummy head friction and stiffer, colder initial strand bending resist movement', de: 'Reibung des Kaltstrangkopfs und steifere, kältere Strangspitze beim Biegen/Richten' },
        { en: 'The gearbox ratio drops to 1', de: 'Die Getriebeübersetzung fällt auf 1' },
        { en: 'Gravity acts upward', de: 'Die Schwerkraft wirkt nach oben' },
      ],
      correct: 0,
      explain: { en: 'High start-up torque is a key sizing criterion for withdrawal motors and planetary gearboxes.', de: 'Das hohe Anfahrmoment ist ein wichtiges Auslegungskriterium für Motoren und Planetengetriebe.' },
    },
  },
  {
    id: 'torchCutting',
    title: { en: '20. Torch Cutting & Synchronism', de: '20. Brennschneiden & Synchronisation' },
    camera: 'torch',
    component: 'cutter',
    beginner: {
      en: 'You cannot stop a continuous caster to saw off a slab! Instead, the torch carriage clamps onto the moving slab and rides along with it while two flames slice from both edges to the center.',
      de: 'Eine Stranggießanlage kann zum Schneiden nicht anhalten! Der Brennschneidwagen klemmt sich auf den Strang und fährt mit, während zwei Brenner von beiden Kanten zur Mitte schneiden.',
    },
    advanced: {
      en: 'Two torches cutting 800 mm each at 400 mm/min finish in 2.0 min, during which the carriage travels 2.0 × 1.4 = 2.8 m with the strand. If one torch fails, cut time doubles to 4.0 min (5.6 m travel); if carriage speed mismatches strand speed, the cut face skews diagonally.',
      de: 'Zwei Brenner mit je 800 mm bei 400 mm/min schneiden in 2,0 min (2,8 m Mitfahrweg bei 1,4 m/min). Fällt ein Brenner aus, verdoppelt sich der Weg auf 5,6 m; Geschwindigkeitsfehler erzeugt Schrägschnitt.',
    },
    formula: 't_cut = (W / n_torches) / v_torch ,   L_travel = t_cut · v_c',
    example: { en: '800 mm / 400 mm/min = 2.0 min; 2.0 min × 1.4 m/min = 2.8 m travel.', de: '800 mm / 400 mm/min = 2,0 min; 2,0 min × 1,4 m/min = 2,8 m Fahrweg.' },
    quiz: {
      q: { en: 'What happens if the torch carriage moves slightly faster than the strand while cutting?', de: 'Was passiert, wenn der Brennschneidwagen schneller fährt als der Strang?' },
      options: [
        { en: 'The cut across the slab becomes skewed (diagonal) instead of square', de: 'Der Schnitt wird schräg statt rechtwinklig' },
        { en: 'The slab cools instantly to room temperature', de: 'Die Bramme kühlt sofort auf Raumtemperatur ab' },
        { en: 'Cutting time drops to zero', de: 'Die Schneidzeit wird Null' },
      ],
      correct: 0,
      explain: { en: 'Exact speed synchronism between carriage and strand is required for a square 90° slab end.', de: 'Exakte Gleichlauf-Synchronisation ist für eine rechtwinklige Brammenstirn erforderlich.' },
    },
  },
  {
    id: 'rollerTable',
    title: { en: '21. Run-Out Roller Table & Marking', de: '21. Auslaufrollgang & Markierung' },
    camera: 'torch',
    component: 'rollerTable',
    beginner: {
      en: 'Once cut free, the glowing 28.7-tonne slab speeds away on individually driven table rollers so a gap opens behind the torch cutter, gets stamped with its ID, and moves to the slab yard.',
      de: 'Nach dem Trennen beschleunigt der Auslaufrollgang die ~28,7 t schwere Bramme vom Brenner weg, sie wird markiert und im Brammenlager gestapelt.',
    },
    advanced: {
      en: 'Unlike the tightly coupled withdrawal drives, run-out table rollers use individual rugged helical-bevel geared motors on the cool side, making them tolerant to single-motor trips while length encoder wheels verify cut accuracy.',
      de: 'Anders als die starr gekoppelten Treibrollen nutzt der Auslaufrollgang Einzel-Getriebemotoren auf der kalten Seite — ausfallsicher bei Einzelstörung, kombiniert mit Längenmessrollen.',
    },
    formula: 'm_slab = L_slab · W · d · ρ ,   Δt_cut = L_slab / v_c',
    example: { en: '10 m × 1.6 m × 0.23 m × 7.8 t/m³ = 28.70 t every 7.14 min.', de: '10 m × 1,6 m × 0,23 m × 7,8 t/m³ = 28,70 t alle 7,14 min.' },
    quiz: {
      q: { en: 'Why does the run-out roller table run faster than the casting speed?', de: 'Warum läuft der Auslaufrollgang schneller als die Gießgeschwindigkeit?' },
      options: [
        { en: 'To open a clear gap between the freshly cut slab and the oncoming strand', de: 'Um eine klare Lücke zwischen der abgeschnittenen Bramme und dem nachfolgenden Strang zu schaffen' },
        { en: 'To pull the liquid steel faster out of the mould', de: 'Um den Flüssigstahl schneller aus der Kokille zu ziehen' },
        { en: 'To reheat the slab', de: 'Um die Bramme wieder aufzuheizen' },
      ],
      correct: 0,
      explain: { en: 'Accelerating the cut slab clears space for the torch carriage to return home and prevents collisions.', de: 'Das Beschleunigen schafft Raum für den Rücklauf des Schneidwagens.' },
    },
  },
  {
    id: 'slabDefects',
    title: { en: '22. Slab Quality & Defects', de: '22. Brammenqualität & Fehlerbilder' },
    camera: 'torch',
    component: 'slabYard',
    inspection: 'slabQuality',
    beginner: {
      en: 'Open the Slab Quality 3D view to inspect seven classic casting defects — surface cracks, corner cracks, internal cracks, center segregation, bulging, deep oscillation marks, and inclusions.',
      de: 'Öffnen Sie die 3D-Qualitätsansicht für sieben typische Gießfehler: Längsrisse, Querkantenrisse, Innenrisse, Kernseigerung, Ausbauchung, tiefe Oszillationsmarken und Einschlüsse.',
    },
    advanced: {
      en: 'Almost every defect traces back to a mechanical or thermal machine setting: peritectic shrinkage + level swings → longitudinal cracks; cold corners at straightener → transverse corner cracks; roll gap error or hydraulic loss → bulging & midway cracks; high superheat → centerline segregation.',
      de: 'Nahezu jeder Fehler hat eine klare Anlagenursache: peritektische Schwindung + Spiegelschwankung → Längsrisse; kalte Kanten beim Richten → Querkantenrisse; Spalt-/Hydraulikfehler → Ausbauchung & Innenrisse; hohe Überhitzung → Kernseigerung.',
    },
    formula: 'T_liq = 1536 − 78·C − 7.6·Si − 4.9·Mn − 34·P − 30·S',
    example: { en: '0.16 % C, 0.20 % Si, 0.80 % Mn, 0.015 % P, 0.008 % S → T_liq = 1,517.3 °C.', de: '0,16 % C, 0,20 % Si, 0,80 % Mn, 0,015 % P, 0,008 % S → T_liq = 1.517,3 °C.' },
    quiz: {
      q: { en: 'Which machine setting strongly reduces centerline segregation?', de: 'Welche Einstellung verringert Kernseigerung deutlich?' },
      options: [
        { en: 'Low tundish superheat, tight roll gap, and soft reduction near crater end', de: 'Niedrige Überhitzung, enger Rollenspalt und Soft-Reduction nahe der Sumpfspitze' },
        { en: 'Stopping mould oscillation', de: 'Abschalten der Kokillenoszillation' },
        { en: 'Doubling casting speed past machine limit', de: 'Verdoppeln der Gießgeschwindigkeit über das Limit' },
      ],
      correct: 0,
      explain: { en: 'Low superheat promotes fine equiaxed grains and soft reduction compensates final freezing shrinkage.', de: 'Niedrige Überhitzung fördert feines globulitisches Gefüge und Soft-Reduction gleicht die Schwindung aus.' },
    },
  },
  {
    id: 'breakout',
    title: { en: '23. Breakout Prevention (Sticker Detection)', de: '23. Durchbruch-Früherkennung (Kleber)' },
    camera: 'mould',
    component: 'mould',
    inspection: 'breakout',
    beginner: {
      en: 'A breakout occurs if the thin shell tears and liquid steel escapes right below the mould. Thermocouple rows embedded in the copper plates spot a sticking tear early and slow the machine so the shell heals!',
      de: 'Bei einem Durchbruch reißt die dünne Schale und Flüssigstahl tritt unter der Kokille aus. Thermoelementreihen in den Kupferplatten erkennen Kleber früh und verlangsamen zum Heilen!',
    },
    advanced: {
      en: 'A sticker tear propagates downward at ~40–50 % of casting speed, producing a distinctive temperature inversion where the lower thermocouple row rises above the upper row. Automatic virtual crawl speed lets the tear freeze shut before reaching the mould exit.',
      de: 'Ein Kleberriss wandert mit ~40–50 % der Gießgeschwindigkeit nach unten und erzeugt eine charakteristische Temperaturumkehr zwischen oberer und unterer Thermoelementreihe. Automatisches Herunterfahren heilt den Riss in der Kokille.',
    },
    formula: 'v_tear ≈ 0.45 · v_c   (thermocouple crossover triggers healing crawl)',
    example: { en: 'Activate "Sticker breakout warning" in Faults with Protection ON vs. OFF to compare healing vs. breakout.', de: '„Kleber-Durchbruchwarnung“ im Störungs-Tab mit Schutz EIN vs. AUS testen, um Heilung vs. Durchbruch zu vergleichen.' },
    quiz: {
      q: { en: 'How does a sticker breakout prevention system save the cast?', de: 'Wie verhindert ein Kleber-Früherkennungssystem den Durchbruch?' },
      options: [
        { en: 'It detects the downward thermocouple wave and sharply reduces casting speed so the shell heals inside the mould', de: 'Es erkennt die wandernde Thermoelement-Welle und senkt die Geschwindigkeit stark ab, damit der Riss in der Kokille heilt' },
        { en: 'It opens the mould wider', de: 'Es öffnet die Kokille weiter' },
        { en: 'It speeds up the caster to outrun the tear', de: 'Es beschleunigt die Anlage' },
      ],
      correct: 0,
      explain: { en: 'Slowing down gives the torn spot extra residence time against the cooled copper plate to re-solidify.', de: 'Durch die Verlangsamung hat die gerissene Stelle genug Zeit, an der gekühlten Kupferwand wieder zuzufrieren.' },
    },
  },
  {
    id: 'hydraulics',
    title: { en: '24. Hydraulics & Central Lubrication', de: '24. Hydraulik & Zentralschmierung' },
    camera: 'full',
    component: 'hydraulics',
    beginner: {
      en: 'High-pressure fire-resistant hydraulic systems clamp every segment tightly against ferrostatic force, power the mould oscillator, and lift the ladle turret. Automatic grease pumps keep dozens of hot roll bearings lubricated.',
      de: 'Schwer entflammbare Hochdruckhydraulik klemmt jedes Segment gegen den ferrostatischen Druck, treibt den Oszillator und hebt den Turm. Zentralschmieranlagen versorgen dutzende heiße Rollenlager mit Fett.',
    },
    advanced: {
      en: 'Each slab segment uses 4 hydraulic cylinders (200 mm bore → 0.1257 m² total area) operating around 250 bar system pressure to hold ~2,472 kN ferrostatic load (196.7 bar required). Accumulators buffer transient demands, and HFC/HFD fire-resistant fluids prevent oil fires near 1,500 °C steel.',
      de: 'Jedes Brammensegment hat 4 Zylinder (Ø 200 mm → 0,1257 m² Gesamtfläche) bei ~250 bar Systemdruck gegen ~2.472 kN (196,7 bar nötig). Schwer entflammbare HFC/HFD-Flüssigkeiten schützen vor Brandgefahr.',
    },
    formula: 'p_cyl = F_segment / (n_cyl · π · d_bore² / 4)',
    example: { en: '2,472 kN / (4 × 0.03142 m²) = 196.7 bar required vs. 250 bar supply.', de: '2.472 kN / (4 × 0,03142 m²) = 196,7 bar erforderlich bei 250 bar Versorgung.' },
    quiz: {
      q: { en: 'Why do continuous casters use fire-resistant (HFC/HFD) hydraulic fluids instead of standard mineral oil?', de: 'Warum nutzen Stranggießanlagen schwer entflammbare (HFC/HFD) Hydraulikflüssigkeiten?' },
      options: [
        { en: 'A high-pressure spray leak near glowing 1,000–1,500 °C steel would ignite mineral oil immediately', de: 'Ein Hochdruckleck nahe 1.000–1.500 °C heißem Stahl würde Mineralöl sofort entzünden' },
        { en: 'Mineral oil freezes at 50 °C', de: 'Mineralöl gefriert bei 50 °C' },
        { en: 'HFC fluids double cylinder force', de: 'HFC-Flüssigkeiten verdoppeln die Zylinderkraft' },
      ],
      correct: 0,
      explain: { en: 'Fire safety around molten metal strictly mandates fire-resistant hydraulic fluids.', de: 'Brandschutz in der Nähe flüssigen Stahls schreibt schwer entflammbare Druckflüssigkeiten vor.' },
    },
  },
  {
    id: 'waterSystems',
    title: { en: '25. Closed & Open Cooling Water Systems', de: '25. Geschlossene & offene Wassersysteme' },
    camera: 'full',
    component: 'waterSystem',
    inspection: 'waterFlow',
    beginner: {
      en: 'A caster has three distinct water circuits: ultra-clean closed-loop water for the copper mould, filtered open-loop spray water collected in a scale pit, and an elevated gravity emergency tank for power blackouts.',
      de: 'Eine Stranggießanlage hat drei Wasserkreise: geschlossenes Weichwasser für die Kokille, offenes Spritzwasser mit Zundergrube und einen erhöhten Notwassertank für Stromausfälle.',
    },
    advanced: {
      en: 'Total heat removed from 4.019 t/min of steel (25 K superheat + 270 kJ/kg latent + cooling 1,517→900 °C) is 709.6 kJ/kg = 47.5 MW. The closed mould loop removes ~4.39 MW (~9.2 %), while open sprays and radiation remove the remaining ~43.1 MW.',
      de: 'Die gesamte Wärmeabfuhr bei 4,019 t/min (25 K Überhitzung + 270 kJ/kg Schmelzwärme + 1.517→900 °C) beträgt 709,6 kJ/kg = 47,5 MW. Die Kokille nimmt ~4,39 MW (~9,2 %) auf, Spritzkühlung und Strahlung den Rest (~43,1 MW).',
    },
    formula: 'q_tot = c_p,L·ΔT_sh + L_f + c_p,S·(T_liq − T_out) = 709.6 kJ/kg',
    example: { en: '709.6 kJ/kg × 4,019 kg/min / 60 = 47.5 MW total; mould removes 4.39 / 47.5 ≈ 9.2 %.', de: '709,6 kJ/kg × 4.019 kg/min / 60 = 47,5 MW gesamt; Kokille ~9,2 %.' },
    quiz: {
      q: { en: 'Why is the emergency water tank mounted high above the casting floor?', de: 'Warum steht der Notwassertank hoch über der Gießbühne?' },
      options: [
        { en: 'Gravity keeps cooling water flowing to the mould and segments even if all electric pumps lose power', de: 'Schwerkraft versorgt Kokille und Segmente auch bei komplettem Stromausfall weiter mit Wasser' },
        { en: 'To heat the water in the sun', de: 'Um das Wasser in der Sonne zu erwärmen' },
        { en: 'To save floor paint', de: 'Um Hallenfarbe zu sparen' },
      ],
      correct: 0,
      explain: { en: 'Gravity head guarantees fail-safe cooling during plant blackouts so the copper mould and rolls are not destroyed.', de: 'Geodätische Höhe sichert ausfallsichere Notkühlung bei Netzausfall.' },
    },
  },
  {
    id: 'conditionMonitoring',
    title: { en: '26. Condition Monitoring & Low-Speed Vibration', de: '26. Zustandsüberwachung & Langsamlauf-Schwingung' },
    camera: 'gearbox',
    component: 'gearbox',
    beginner: {
      en: 'The Monitoring tab plots motor torques, vibration waveforms, FFT frequency spectra, oil temperatures, and iron wear particles. Characteristic peaks mark motor speed, bevel mesh, and planetary stage mesh frequencies.',
      de: 'Der Reiter „Zustand“ zeigt Motormomente, Schwingungssignal, FFT-Spektrum, Öltemperatur und Eisenabrieb. Marker kennzeichnen Motordrehzahl, Kegelrad- und Planeten-Zahneingriffsfrequenzen.',
    },
    advanced: {
      en: 'At ~1.5 rpm output speed, rolling-element bearing impact energy is tiny and easily buried in background plant noise — that is why low-speed caster bearings and slow planetary output stages are hard to monitor by standard vibration RMS alone and rely heavily on envelope demodulation, temperature, and oil wear particle analysis.',
      de: 'Bei ~1,5 min⁻¹ Abtriebsdrehzahl ist die Stoßenergie von Lagerschäden winzig und verschwindet im Grundrauschen. Langsamlaufende Lager erfordern daher Hüllkurvenanalyse, Temperatur- und Ölpartikel-Überwachung.',
    },
    formula: 'f_mesh,bevel = (n_mot / 60)·12 ,   f_mesh,planet = (|n_sun − n_car| / 60)·18',
    example: { en: 'At 1,042.8 rpm: motor 1× = 17.4 Hz, bevel mesh = 208.6 Hz, planet 1 mesh = 80.2 Hz.', de: 'Bei 1.042,8 min⁻¹: Motor 1× = 17,4 Hz, Kegelrad = 208,6 Hz, Planet 1 = 80,2 Hz.' },
    quiz: {
      q: { en: 'Why are slow output bearings (~1.5 rpm) difficult to diagnose with standard vibration RMS?', de: 'Warum sind langsam laufende Abtriebslager (~1,5 min⁻¹) per normalem Schwingungs-RMS schwer zu erkennen?' },
      options: [
        { en: 'Very low rotational speed produces tiny impact energy that hides below normal plant noise', de: 'Sehr niedrige Drehzahl erzeugt winzige Stoßenergie, die im Grundrauschen untergeht' },
        { en: 'Slow bearings never wear out', de: 'Langsame Lager verschleißen nie' },
        { en: 'Steel absorbs all electricity', de: 'Stahl absorbiert Elektrizität' },
      ],
      correct: 0,
      explain: { en: 'Combining oil particle analysis, grease checks, and temperature trending catches slow-speed bearing damage reliably.', de: 'Ölpartikel-Analyse, Fettprüfung und Temperaturtrend ergänzen die Schwingungsmessung optimal.' },
    },
  },
  {
    id: 'faultsAnalysis',
    title: { en: '27. Operating States, Interlocks & Faults', de: '27. Betriebszustände, Verriegelungen & Störungen' },
    camera: 'full',
    component: 'pulpit',
    beginner: {
      en: 'A continuous caster moves through strict states from Maintenance and Ready through Dummy Insertion, Start Casting, Steady Casting, Ladle Change, and Strand Withdrawal. Green interlocks verify safe readiness before start.',
      de: 'Eine Stranggießanlage durchläuft feste Zustände von Wartung über Bereit, Kaltstrang, Angießen, Stationärbetrieb und Pfannenwechsel bis Ausziehen. Grüne Verriegelungen prüfen Startbereitschaft.',
    },
    advanced: {
      en: 'Explore all 17 simulated faults in the Faults tab — from nozzle clogging and blocked sprays to planetary tooth pitting, gearbox overheating, and overspeed — and observe how each fault shifts HMI sensors, FFT peaks, slab quality, and virtual protective responses.',
      de: 'Testen Sie alle 17 Störungen im Störungs-Tab — von Tauchrohr-Zusetzen über Planeten-Zahnschaden bis Übergeschwindigkeit — und beobachten Sie HMI-Trends, FFT-Peaks und virtuelle Schutzreaktionen.',
    },
    formula: 'Interlock Ready = MouldWater ∧ Spray ∧ Oscillator ∧ Drives ∧ Hydraulics ∧ EmergencyTank',
    example: { en: 'Trigger "Low mould water flow" to watch the Mould Water interlock turn red and speed drop to 50 %.', de: '„Kokillenwasser gering“ aktivieren: Verriegelung wird rot und Schutzfunktion senkt Geschwindigkeit auf 50 %.' },
    quiz: {
      q: { en: 'What does an interlock table verify before starting a cast?', de: 'Was prüft eine Verriegelungstabelle vor dem Gießstart?' },
      options: [
        { en: 'Essential cooling, oscillation, hydraulic, drive, and emergency water conditions are healthy', de: 'Dass Kühlung, Oszillator, Hydraulik, Antriebe und Notwasser betriebsbereit sind' },
        { en: 'That the slab yard is completely full', de: 'Dass das Brammenlager voll ist' },
        { en: 'That the camera is zoomed in', de: 'Dass die Kamera herangezoomt ist' },
      ],
      correct: 0,
      explain: { en: 'Interlocks block starting a cast whenever critical cooling or drive safety conditions are missing.', de: 'Verriegelungen verhindern das Angießen, wenn kritische Kühl- oder Antriebsbedingungen fehlen.' },
    },
  },
  {
    id: 'driveSelection',
    title: { en: '28. Selecting Withdrawal Drives (Technical Sales)', de: '28. Auslegung von Treibrollen-Antrieben (Vertrieb)' },
    camera: 'gearbox',
    component: 'gearbox',
    beginner: {
      en: 'When specifying replacement or new withdrawal drives for a steel plant, engineers must look far beyond rated power: peak start-up torque, ratio, heat/steam environment, cooling, mounting angle, brake, and shaft interface all matter.',
      de: 'Bei der Auslegung neuer oder Ersatz-Treibantriebe zählt weit mehr als die Motorleistung: Anfahr-Spitzenmoment, Übersetzung, Hitze-/Dampfumgebung, Kühlung, Einbaulage, Bremse und Wellenanschluss sind entscheidend.',
    },
    advanced: {
      en: 'Open the Configurator tab to review the full Technical Sales Inquiry Checklist and compare bevel-planetary vs. helical-bevel options. Always confirm whether the motor needs forced cooling (IC416) for continuous low-speed VFD torque and whether thermal rating requires a water cooling coil.',
      de: 'Öffnen Sie den Konfigurator für die komplette Vertriebs-Anfrage-Checkliste und den Vergleich Kegel-Planeten- vs. Kegelstirnradgetriebe. Prüfen Sie Fremdlüfter (IC416) bei niedriger Frequenz und thermische Grenzleistung mit Wasserkühlung.',
    },
    formula: 'Reserve = T_rated / T_required ,   P = T · ω = T · 2πn / 60',
    example: { en: 'At 1,042.8 rpm and 14.25 Nm → 1.556 kW shaft power, yet a 5.5 kW motor (35.4 Nm) gives 2.48× reserve for dummy-bar start and drive outages.', de: '1.042,8 min⁻¹ × 14,25 Nm = 1,556 kW Wellenleistung; 5,5 kW Motor (35,4 Nm) liefert 2,48× Reserve für Kaltstrang und Redundanz.' },
    quiz: {
      q: { en: 'Why is a 5.5 kW motor used even though steady-state shaft power is only ~1.56 kW?', de: 'Warum wird ein 5,5 kW Motor gewählt, obwohl im Stationärbetrieb nur ~1,56 kW gebraucht werden?' },
      options: [
        { en: 'Torque reserve is needed for high dummy-bar start-up force, single-drive outages, and low-speed VFD operation', de: 'Drehmomentreserve für Kaltstrang-Anfahrt, Einzelantriebs-Ausfall und Umrichter-Langsamlauf' },
        { en: 'Motors below 5 kW cannot turn clockwise', de: 'Motoren unter 5 kW drehen nicht rechts herum' },
        { en: 'To increase casting speed to 20 m/min', de: 'Für 20 m/min Gießgeschwindigkeit' },
      ],
      correct: 0,
      explain: { en: 'Caster withdrawal drives are torque-sized for transient start-up and redundancy, not just steady power.', de: 'Treibantriebe werden auf Spitzenmoment beim Angießen und Redundanz ausgelegt, nicht nur auf Dauerleistung.' },
    },
  },
]
