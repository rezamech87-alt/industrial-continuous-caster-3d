/**
 * EN/DE Continuous Casting Engineering Glossary (section 35).
 * Covers all 30 mandatory terms plus short clear definitions.
 */
import type { Bilingual } from './translations'

export interface GlossaryItem {
  de: string
  en: string
  def: Bilingual
}

export const GLOSSARY: GlossaryItem[] = [
  { de: 'Stranggießanlage', en: 'Continuous casting machine (CCM)', def: { en: 'Plant that solidifies liquid steel continuously into semi-finished slabs, blooms, billets, or rounds.', de: 'Anlage zur kontinuierlichen Erstarrung von Flüssigstahl zu Brammen, Vorblöcken, Knüppeln oder Rundsträngen.' } },
  { de: 'Pfanne', en: 'Ladle', def: { en: 'Refractory-lined transport vessel bringing molten steel from the furnace/secondary metallurgy to the caster.', de: 'Feuerfest zugestelltes Transportgefäß für Flüssigstahl aus dem Stahlwerk zur Stranggießanlage.' } },
  { de: 'Pfannendrehturm', en: 'Ladle turret', def: { en: 'Rotating twin-arm pedestal holding two ladles for continuous ladle-to-ladle sequence casting.', de: 'Drehbarer Zweiarm-Turm für zwei Gießpfannen zum unterbrechungsfreien Sequenzguss.' } },
  { de: 'Verteiler', en: 'Tundish', def: { en: 'Intermediate refractory vessel buffering steel during ladle changes, distributing flow, and floating inclusions.', de: 'Zwischengefäß als Stahlpuffer beim Pfannenwechsel, zur Strangverteilung und Einschlussabscheidung.' } },
  { de: 'Stopfen', en: 'Stopper rod', def: { en: 'Vertical refractory rod regulating steel flow from tundish into mould by throttling the upper nozzle seat.', de: 'Senkrechte Feuerfeststange zur Regelung des Stahlflusses vom Verteiler in die Kokille.' } },
  { de: 'Schieber', en: 'Slide gate', def: { en: 'Sliding refractory plate valve used on ladle bottoms and some tundishes to throttle or shut off liquid steel.', de: 'Verschiebbares Feuerfest-Plattenventil am Pfannenboden oder Verteiler zum Drosseln und Schließen.' } },
  { de: 'Tauchrohr', en: 'Submerged entry nozzle (SEN)', def: { en: 'Refractory tube dipping below the mould meniscus to prevent air oxidation and shape liquid steel flow.', de: 'Unter den Gießspiegel tauchendes Feuerfestrohr gegen Luftzutritt und zur Strömungsführung.' } },
  { de: 'Kokille', en: 'Mould (mold)', def: { en: 'Water-cooled copper primary cooling chamber where the outer solid steel shell forms.', de: 'Wassergekühlte Kupferform, in der sich die erste feste Strangschale bildet.' } },
  { de: 'Gießpulver', en: 'Mould powder / flux', def: { en: 'Granular powder added onto the meniscus; melts into a slag layer that insulates, absorbs inclusions, and lubricates the shell.', de: 'Auf den Gießspiegel gegebenes Pulver; bildet flüssige Schlacke zur Isolierung, Einschlussaufnahme und Schmierung.' } },
  { de: 'Gießspiegel', en: 'Meniscus / mould level', def: { en: 'Top surface of the liquid steel inside the copper mould, held tightly constant by closed-loop control.', de: 'Oberfläche des flüssigen Stahls in der Kokille, hochgenau auf Sollhöhe geregelt.' } },
  { de: 'Kokillenoszillation', en: 'Mould oscillation', def: { en: 'Cyclic vertical stroke of the mould creating negative strip time to prevent shell sticking and feed slag.', de: 'Zyklische Auf- und Abbewegung der Kokille mit Negativ-Strip-Zeit gegen Ankleben und zur Schlackenschmierung.' } },
  { de: 'Strangschale', en: 'Solidified shell', def: { en: 'Solid steel outer skin enclosing the liquid core; thickness grows roughly with √time.', de: 'Feste äußere Stahlhaut um den flüssigen Kern; wächst näherungsweise proportional zu √Zeit.' } },
  { de: 'Sumpfspitze', en: 'Metallurgical length / crater end', def: { en: 'Distance from the meniscus to the point where the liquid core has completely solidified.', de: 'Abstand vom Gießspiegel bis zur vollständigen Durcherstarrung des flüssigen Kerns.' } },
  { de: 'Strangführung', en: 'Strand guide', def: { en: 'Roll-supported track guiding, cooling, bending, and straightening the strand against ferrostatic pressure.', de: 'Rollengestützte Bahn, die den Strang gegen ferrostatischen Druck führt, kühlt, biegt und richtet.' } },
  { de: 'Segment', en: 'Strand guide segment', def: { en: 'Modular crane-exchangeable cassette containing multiple roll pairs, bearings, sprays, and clamping cylinders.', de: 'Modulare, per Kran wechselbare Kassette mit mehreren Rollenpaaren, Lagern, Düsen und Klemmzylindern.' } },
  { de: 'Rolle', en: 'Guide / withdrawal roll', def: { en: 'Internally water-cooled steel roll supporting the hot strand; selected rolls are driven to withdraw the strand.', de: 'Innengekühlte Stahlrolle zur Strangabstützung; ausgewählte Rollen sind angetrieben (Treibrollen).' } },
  { de: 'Sekundärkühlung', en: 'Secondary spray cooling', def: { en: 'Zone-controlled water or air-mist sprays below the mould removing ~90 % of solidification heat.', de: 'Zonengeregelte Wasser- oder Zweistoff-Spritzkühlung unterhalb der Kokille (~90 % der Wärmeabfuhr).' } },
  { de: 'Richtmaschine', en: 'Straightener / unbending zone', def: { en: 'Section where the curved strand is unbent back into the horizontal plane (multi-point in real machines).', de: 'Bereich, in dem der gekrümmte Strang wieder in die Horizontale gerichtet wird.' } },
  { de: 'Treibrolle', en: 'Withdrawal / driven roll', def: { en: 'Powered roll connected via cardan shaft and high-ratio gearbox to a VFD motor to pull the strand.', de: 'Über Gelenkwelle, hochübersetztes Getriebe und Umrichtermotor angetriebene Zugrolle.' } },
  { de: 'Planetengetriebe', en: 'Planetary gearbox', def: { en: 'Coaxial gear stage where multiple planet gears share high torque around a central sun gear inside a fixed ring.', de: 'Koaxiales Umlaufgetriebe, bei dem mehrere Planetenräder das hohe Drehmoment um das Sonnenrad aufteilen.' } },
  { de: 'Kegelrad', en: 'Bevel gear', def: { en: 'Conical gear pair turning the drive axis 90° so motors sit parallel to the caster outside the hot zone.', de: 'Kegelradstufe zur 90°-Umlenkung des Antriebsstrangs für kompakte Anordnung außerhalb der Hitzezone.' } },
  { de: 'Gelenkwelle', en: 'Cardan / universal joint shaft', def: { en: 'Telescoping double-joint shaft transmitting torque between stationary gearbox and movable segment roll.', de: 'Teleskopierbare Kreuzgelenkwelle zwischen stationärem Getriebe und beweglicher Segmentrolle.' } },
  { de: 'Kaltstrang', en: 'Dummy bar / starter bar', def: { en: 'Flexible chain inserted before casting to plug the mould bottom and pull the newly frozen strand head out.', de: 'Vor dem Angießen eingefahrene Kette zum Verschließen der Kokille und Ausziehen der Strangspitze.' } },
  { de: 'Brennschneidmaschine', en: 'Torch cutting machine', def: { en: 'Traveling carriage clamping onto the strand to cut slabs to length with twin oxy-fuel torches.', de: 'Mitfahrende Schneidanlage, die den laufenden Strang mit zwei Autogenbrennern auf Länge trennt.' } },
  { de: 'Rollgang', en: 'Run-out roller table', def: { en: 'Driven table rollers transporting cut slabs away from the cutter to marking and storage.', de: 'Angetriebene Tischrollen zum Abtransport geschnittener Brammen zur Markierung und Ablage.' } },
  { de: 'Bramme', en: 'Slab', def: { en: 'Wide, flat rectangular cast product (e.g., 1,600 × 230 mm) rolled into hot strip or heavy plate.', de: 'Breites, flaches Rechteck-Halbzeug (z. B. 1.600 × 230 mm) für Warmband- und Grobblechwalzwerke.' } },
  { de: 'Knüppel', en: 'Billet', def: { en: 'Small square cast section (e.g., 150 × 150 mm) used for wire rod, rebar, and light bars.', de: 'Kleiner quadratischer Querschnitt (z. B. 150 × 150 mm) für Walzdraht, Betonstahl und Stabstahl.' } },
  { de: 'Vorblock', en: 'Bloom', def: { en: 'Large rectangular/square cast section (e.g., 300 × 250 mm) for rails, heavy beams, and seamless tubes.', de: 'Großer Querschnitt (z. B. 300 × 250 mm) für Schienen, schwere Träger und nahtlose Rohre.' } },
  { de: 'Durchbruch', en: 'Breakout', def: { en: 'Shell rupture below the mould allowing liquid steel to escape; prevented by thermocouple sticker detection.', de: 'Aufreißen der Strangschale unterhalb der Kokille mit Austritt flüssigen Stahls; verhindert durch Klebererkennung.' } },
  { de: 'Seigerung', en: 'Segregation', def: { en: 'Non-uniform chemical concentration (especially C, S, P, Mn) along the slab center caused during final freezing.', de: 'Ungleichmäßige Anreicherung von Begleitelementen (C, S, P, Mn) im Strangkern bei der Resterstarrung.' } },
]
