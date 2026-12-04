import type { FilamentDef, MaterialTypeProfile, ModifierStack, PresetDef, PrinterProfile, ShapeDef } from '../types';

export const FILAMENTS: FilamentDef[] = [
  { id: 'pearl', name: 'Pearl Silk Creme', short: 'Pearl Silk', hex: '#efeae2', finish: 'silk', temp: 215, roughness: 0.22, metalness: 0.14, clearcoat: 0.72, pricePerKg: 26, density: 1.24 },
  { id: 'gold', name: 'Champagne Gold Silk', short: 'Gold Silk', hex: '#d3b277', finish: 'silk', temp: 215, roughness: 0.20, metalness: 0.68, clearcoat: 0.85, pricePerKg: 29, density: 1.25 },
  { id: 'copper', name: 'Kupfer Seide', short: 'Kupfer', hex: '#b86a43', finish: 'metal', temp: 218, roughness: 0.19, metalness: 0.78, clearcoat: 0.80, pricePerKg: 29, density: 1.26 },
  { id: 'berry', name: 'Atelier Berry Rose', short: 'Berry Rose', hex: '#a8335e', finish: 'matte', temp: 210, roughness: 0.52, metalness: 0.04, clearcoat: 0.15, pricePerKg: 25, density: 1.24 },
  { id: 'magenta', name: 'Magenta Silk', short: 'Magenta', hex: '#c91872', finish: 'silk', temp: 215, roughness: 0.22, metalness: 0.28, clearcoat: 0.75, pricePerKg: 28, density: 1.24 },
  { id: 'eucalyptus', name: 'Eukalyptus Matt', short: 'Eukalyptus', hex: '#789e90', finish: 'matte', temp: 210, roughness: 0.56, metalness: 0.02, clearcoat: 0.10, pricePerKg: 24, density: 1.24 },
  { id: 'wood', name: 'Warmes Holz-PLA', short: 'Holz-PLA', hex: '#9c714c', hex2: '#6b472b', finish: 'wood', temp: 205, roughness: 0.72, metalness: 0.0, clearcoat: 0.04, pricePerKg: 34, density: 1.18 },
  { id: 'marble', name: 'Carrara Marmor', short: 'Marmor Weiß', hex: '#e5e2dc', hex2: '#7a7874', finish: 'marble', temp: 212, roughness: 0.48, metalness: 0.02, clearcoat: 0.24, pricePerKg: 28, density: 1.25 },
  { id: 'marble-dark', name: 'Nero Marmor', short: 'Marmor Nero', hex: '#2e3136', hex2: '#d5d2cc', finish: 'marble', temp: 212, roughness: 0.42, metalness: 0.06, clearcoat: 0.35, pricePerKg: 30, density: 1.25 },
  { id: 'glitter', name: 'Glitzer Galaxy', short: 'Glitzer', hex: '#252a38', hex2: '#d8e2ff', finish: 'glitter', temp: 215, roughness: 0.34, metalness: 0.55, clearcoat: 0.70, pricePerKg: 32, density: 1.25 },
  { id: 'carbon', name: 'Carbon Fiber CF', short: 'Carbon CF', hex: '#26292e', hex2: '#15171a', finish: 'carbon', temp: 235, roughness: 0.42, metalness: 0.24, clearcoat: 0.22, pricePerKg: 42, density: 1.29 },
  { id: 'glass', name: 'Milchglas Transluzent', short: 'Milchglas', hex: '#e8eef2', finish: 'glass', temp: 230, roughness: 0.28, metalness: 0.0, clearcoat: 0.90, transmission: 0.68, opacity: 0.76, pricePerKg: 30, density: 1.27 },
  { id: 'obsidian', name: 'Obsidian Matt', short: 'Obsidian', hex: '#202226', finish: 'matte', temp: 210, roughness: 0.62, metalness: 0.04, clearcoat: 0.08, pricePerKg: 22, density: 1.24 },
  { id: 'emerald', name: 'Smaragd Seide', short: 'Smaragd', hex: '#1d6f5b', finish: 'silk', temp: 215, roughness: 0.22, metalness: 0.42, clearcoat: 0.78, pricePerKg: 28, density: 1.24 },
  { id: 'dual-copper', name: 'Dual-Silk Kupfer/Smaragd', short: 'Dual-Silk', hex: '#c86c3e', hex2: '#12735c', finish: 'dual', temp: 218, roughness: 0.18, metalness: 0.74, clearcoat: 0.88, pricePerKg: 36, density: 1.25 },
  { id: 'rainbow', name: 'Regenbogen-Silk (Z)', short: 'Regenbogen', hex: '#e05780', hex2: '#2eb5a8', finish: 'rainbow', temp: 216, roughness: 0.20, metalness: 0.52, clearcoat: 0.86, pricePerKg: 35, density: 1.24 },
];

export const FILAMENT_MAP: Record<string, FilamentDef> = Object.fromEntries(FILAMENTS.map((f) => [f.id, f]));

export const DEFAULT_AMS_SLOTS = ['wood', 'pearl', 'berry', 'gold'];

export const PRINTER_PROFILES: PrinterProfile[] = [
  { id: 'x2d', name: 'Bambu Lab X2D / X1C', short: 'X2D', w: 256, d: 256, h: 256, speedMul: 1.0, wattAvg: 120 },
  { id: 'h2d', name: 'Bambu Lab H2D / XL', short: 'H2D XL', w: 350, d: 320, h: 325, speedMul: 1.15, wattAvg: 165 },
  { id: 'a1mini', name: 'Bambu Lab A1 Mini', short: 'A1 Mini', w: 180, d: 180, h: 180, speedMul: 0.92, wattAvg: 85 },
  { id: 'mk4s', name: 'Prusa MK4S', short: 'MK4S', w: 250, d: 210, h: 220, speedMul: 0.88, wattAvg: 110 },
  { id: 'voron', name: 'Voron 2.4 (300)', short: 'Voron', w: 300, d: 300, h: 300, speedMul: 1.12, wattAvg: 180 },
];

export const PRINTER_MAP: Record<string, PrinterProfile> = Object.fromEntries(PRINTER_PROFILES.map((p) => [p.id, p]));

export const MATERIAL_TYPES: MaterialTypeProfile[] = [
  { id: 'PLA', label: 'PLA / Silk (215°C)', temp: 215, densityMul: 1.0, costMul: 1.0, speedMul: 1.0 },
  { id: 'PETG', label: 'PETG (245°C)', temp: 245, densityMul: 1.03, costMul: 1.12, speedMul: 0.84 },
  { id: 'ABS', label: 'ABS (260°C)', temp: 260, densityMul: 0.85, costMul: 1.18, speedMul: 0.90 },
  { id: 'ASA', label: 'ASA UV-Fest (265°C)', temp: 265, densityMul: 0.87, costMul: 1.28, speedMul: 0.86 },
  { id: 'TPU', label: 'TPU Flex (230°C)', temp: 230, densityMul: 0.98, costMul: 1.45, speedMul: 0.52 },
  { id: 'PACF', label: 'PA-CF Carbon (285°C)', temp: 285, densityMul: 1.06, costMul: 2.15, speedMul: 0.72 },
];

export const MATERIAL_TYPE_MAP: Record<string, MaterialTypeProfile> = Object.fromEntries(MATERIAL_TYPES.map((m) => [m.id, m]));

export const PRESET_DEFS: PresetDef[] = [
  // Kalender & Boxen
  { id: 'adventshaus', title: 'Nordic Adventshaus', subtitle: 'Holz-PLA + LED-Fenster', category: 'calendar', badge: 'NEU', tags: 'adventskalender haus holz led fenster schubladen weihnachten', customerFeatured: true },
  { id: 'adventsbaum', title: 'Adventskalender Baum', subtitle: '24 Schubladen + Stern', category: 'calendar', badge: '24 Fächer', tags: 'adventskalender baum tanne 24 schubladen zahlen weihnachten', customerFeatured: true },
  { id: 'adventskommode', title: 'Advents-Kommode', subtitle: '4×6 Schrank + Knäufe', category: 'calendar', tags: 'adventskalender kommode schrank 24 fächer' },
  { id: 'lighthaus', title: 'LED-Lichthaus', subtitle: 'Warmes Fensterlicht', category: 'home', badge: 'Beliebt', tags: 'lichthaus led teelicht fenster deko weihnachten', customerFeatured: true },
  { id: 'giftbox', title: 'Geschenkbox + Deckel', subtitle: 'Passender Deckel + Schleife', category: 'gift', tags: 'geschenkbox box deckel schleife verpackung' },
  // Deko & Atelier
  { id: 'vase-duo', title: 'Atelier Duo: Dose & Vase', subtitle: 'Dual-Silk + Milchglas', category: 'home', badge: 'PRO', tags: 'vase dose schraubdose dual silk milchglas glas', customerFeatured: true },
  { id: 'vase', title: 'Spiral-Vase (Plissee)', subtitle: 'Geflutet & doppelwandig', category: 'home', tags: 'vase blumen spiral plissee rippen deko', customerFeatured: true },
  { id: 'jewelry', title: 'Schmuck-Schale', subtitle: 'Ablage + Ring-Kegel', category: 'home', tags: 'schmuck schale ring kegel marmor deko', customerFeatured: true },
  { id: 'lamp', title: 'Plissee LED-Lampe', subtitle: 'Rippenschirm + Sockel', category: 'home', tags: 'lampe leuchte led plissee schirm licht' },
  { id: 'planter', title: 'Pflanztopf + Schale', subtitle: 'Holz-Fuß & Ablaufloch', category: 'home', tags: 'pflanztopf blumentopf topf sukkulente', customerFeatured: true },
  { id: 'adventskranz', title: 'Skulptur-Adventskranz', subtitle: 'Spiral-Ring + 4 LED-Halter', category: 'calendar', tags: 'adventskranz kranz weihnachten kerze led 4' },
  { id: 'displaystand', title: 'Stufen-Display', subtitle: '3-Ebenen Etagere', category: 'home', tags: 'display ständer etagere stufen treppe verkauf' },
  // Technik & System
  { id: 'threadjar', title: 'Schraub-Dose + Deckel', subtitle: 'Echtes 3D-Gewinde & Rändel', category: 'tech', badge: 'Gewinde', tags: 'schraubdose dose gewinde deckel rändel aufbewahrung', customerFeatured: true },
  { id: 'gridfinity', title: 'Gridfinity Pro-Box', subtitle: '42 mm System + Füße', category: 'tech', badge: '42 mm', tags: 'gridfinity box system werkstatt organizer modular', customerFeatured: true },
  { id: 'phonestand', title: 'Handy- & Tablet-Ständer', subtitle: 'Kabel-Schlitz & Winkel', category: 'tech', tags: 'handy ständer tablet halter schreibtisch' },
  { id: 'gearset', title: 'Zahnrad-Getriebe', subtitle: '2 Zahnräder + Achsen', category: 'tech', tags: 'zahnrad getriebe mechanik ritzel' },
  { id: 'cableclip', title: 'Kabel-Organizer', subtitle: '5 Slots für Schreibtisch', category: 'tech', tags: 'kabel clip organizer halter schreibtisch' },
  { id: 'coaster', title: 'Hex-Untersetzer Set', subtitle: 'Sechseck + Gold-Rand', category: 'home', tags: 'untersetzer coaster hex tisch glas' },
  // Geschenke & Personalisiert
  { id: 'keychain', title: 'Schlüsselanhänger', subtitle: 'Holz-Look + Gravur + Öse', category: 'gift', tags: 'schlüsselanhänger anhänger öse gravur name', customerFeatured: true },
  { id: 'namesign', title: 'Namensschild / Aufsteller', subtitle: 'Rahmen + 3D-Typografie', category: 'gift', tags: 'name schild türschild aufsteller text gravur', customerFeatured: true },
  { id: 'cutter', title: 'Keksausstecher', subtitle: 'Blume / Herz / Stern', category: 'gift', tags: 'keksausstecher ausstecher backen plätzchen küche', customerFeatured: true },
  { id: 'stamp', title: 'Atelier-Stempel', subtitle: 'Griff + erhabenes Motiv', category: 'gift', tags: 'stempel griff ton keramik keks motiv' },
  { id: 'topper', title: 'Torten-Topper 3D', subtitle: 'Schriftzug + Stäbe', category: 'gift', tags: 'torten topper kuchen geburtstag hochzeit' },
  { id: 'lithophane-arc', title: 'Foto-Lithophan Bogen', subtitle: 'Eigenes Foto + LED-Sockel', category: 'gift', badge: 'FOTO', tags: 'foto lithophan relief bild lampe bogen led geschenk personalisiert', customerFeatured: true },
  { id: 'hingebox', title: 'Scharnier-Schatulle', subtitle: 'Klapp-Box + Einsatz', category: 'home', badge: 'NEU', tags: 'scharnier box schatulle schmuck deckel klappbox print in place', customerFeatured: true },
  { id: 'planetary', title: 'Planetengetriebe 3D', subtitle: 'Sonne + 3 Planeten + Ring', category: 'tech', badge: 'CAD', tags: 'planet getriebe zahnrad mechanik kugellager technik fidget' },
  { id: 'gold-monogram', title: 'Atelier Gold-Siegel', subtitle: 'Medaillon 0,08 mm + Öse', category: 'gift', badge: 'GOLD', tags: 'gold siegel medaillon monogramm atelier anhänger logo', customerFeatured: true },
  { id: 'empty', title: 'Leere Bauplatte', subtitle: 'Frei von Grund auf', category: 'tech', tags: 'leer frei neu starten konstruktion' },
];

export const SHAPE_DEFS: ShapeDef[] = [
  // Basis
  { kind: 'roundedbox', name: 'Soft-Quader', category: 'basic', defaultFilament: 'pearl', params: { w: 60, d: 60, h: 40, radius: 6 }, tags: 'box quader würfel abgerundet' },
  { kind: 'box', name: 'Quader', category: 'basic', defaultFilament: 'eucalyptus', params: { w: 60, d: 60, h: 40 }, tags: 'box quader würfel' },
  { kind: 'cylinder', name: 'Zylinder', category: 'basic', defaultFilament: 'gold', params: { diameter: 56, topDiameter: 56, h: 52, segs: 48 }, tags: 'zylinder rund säule' },
  { kind: 'tube', name: 'Rohr / Ring', category: 'basic', defaultFilament: 'copper', params: { diameter: 64, wall: 6, h: 48, segs: 48 }, tags: 'rohr hohl zylinder hülse' },
  { kind: 'sphere', name: 'Kugel', category: 'basic', defaultFilament: 'marble', params: { diameter: 54 }, tags: 'kugel ball rund' },
  { kind: 'dome', name: 'Kuppel', category: 'basic', defaultFilament: 'pearl', params: { diameter: 64, h: 32 }, tags: 'kuppel halbkugel dach' },
  { kind: 'cone', name: 'Kegel', category: 'basic', defaultFilament: 'berry', params: { diameter: 56, h: 68, segs: 48 }, tags: 'kegel spitze' },
  { kind: 'pyramid', name: 'Pyramide', category: 'basic', defaultFilament: 'gold', params: { diameter: 60, h: 56, sides: 4 }, tags: 'pyramide spitze' },
  { kind: 'torus', name: 'Torus / Donut', category: 'basic', defaultFilament: 'magenta', params: { radius: 28, tube: 9 }, tags: 'torus ring donut' },
  { kind: 'hex', name: 'Sechseck', category: 'basic', defaultFilament: 'eucalyptus', params: { diameter: 62, h: 34, sides: 6 }, tags: 'sechseck hex polygon' },
  { kind: 'capsule', name: 'Kapsel', category: 'basic', defaultFilament: 'pearl', params: { diameter: 38, h: 72 }, tags: 'kapsel pille rund' },
  { kind: 'wedge', name: 'Keil / Rampe', category: 'basic', defaultFilament: 'obsidian', params: { w: 64, d: 48, h: 34 }, tags: 'keil rampe schräg' },
  // Technik & CAD
  { kind: 'bolt', name: 'Gewinde-Bolzen', category: 'tech', defaultFilament: 'carbon', params: { diameter: 26, h: 58, pitch: 4.0, headH: 11 }, tags: 'schraube bolzen gewinde technik' },
  { kind: 'nut', name: 'Sechskant-Mutter', category: 'tech', defaultFilament: 'carbon', params: { diameter: 38, bore: 21, h: 14 }, tags: 'mutter sechskant gewinde' },
  { kind: 'gear', name: 'Zahnrad', category: 'tech', defaultFilament: 'copper', params: { teeth: 16, module: 3.4, h: 12, bore: 12 }, tags: 'zahnrad getriebe ritzel' },
  { kind: 'lbracket', name: 'L-Winkel', category: 'tech', defaultFilament: 'carbon', params: { w: 66, d: 34, h: 60, thick: 6 }, tags: 'winkel halterung l-profil' },
  { kind: 'tslot', name: 'T-Nut Profil', category: 'tech', defaultFilament: 'obsidian', params: { size: 28, h: 90 }, tags: 'profil alu t-nut schiene' },
  { kind: 'elbow', name: '90°-Rohrbogen', category: 'tech', defaultFilament: 'emerald', params: { radius: 34, diameter: 28, wall: 4 }, tags: 'rohrbogen winkel rohr' },
  { kind: 'spring', name: '3D-Spiralfeder', category: 'tech', defaultFilament: 'gold', params: { radius: 22, wire: 3.4, turns: 5, h: 64 }, tags: 'feder spirale helix' },
  { kind: 'frame', name: 'Bilderrahmen', category: 'tech', defaultFilament: 'wood', params: { w: 110, d: 86, h: 12, border: 12 }, tags: 'rahmen schild platte' },
  // Deko & Organisch
  { kind: 'star', name: '3D-Stern', category: 'deco', defaultFilament: 'gold', params: { diameter: 58, points: 5, h: 14 }, tags: 'stern weihnachten deko' },
  { kind: 'heart', name: '3D-Herz', category: 'deco', defaultFilament: 'berry', params: { size: 58, h: 16 }, tags: 'herz liebe geschenk' },
  { kind: 'diamond', name: 'Diamant / Kristall', category: 'deco', defaultFilament: 'glass', params: { diameter: 52, h: 58 }, tags: 'diamant kristall facette' },
  { kind: 'torusknot', name: 'Torus-Knoten', category: 'deco', defaultFilament: 'dual-copper', params: { radius: 24, tube: 6.5 }, tags: 'knoten skulptur kunst' },
  { kind: 'tree', name: 'Tannenbaum', category: 'deco', defaultFilament: 'eucalyptus', params: { diameter: 56, h: 84 }, tags: 'tanne baum weihnachten' },
  { kind: 'eyelet', name: 'Aufhänge-Öse', category: 'deco', defaultFilament: 'gold', params: { diameter: 20, h: 6 }, tags: 'öse ring anhänger' },
  // Kalender & Möbel
  { kind: 'drawer', name: 'Schublade', category: 'calendar', defaultFilament: 'berry', params: { w: 42, d: 46, h: 32, wall: 2.4 }, tags: 'schublade fach kalender box' },
  { kind: 'cubby', name: 'Regal-Fach', category: 'calendar', defaultFilament: 'wood', params: { w: 48, d: 50, h: 38, wall: 3.0 }, tags: 'fach regal korpus kalender' },
  { kind: 'roof', name: 'Giebeldach', category: 'calendar', defaultFilament: 'wood', params: { w: 120, d: 74, h: 52, overhang: 8 }, tags: 'dach giebel haus' },
  { kind: 'knob', name: 'Möbel-Knauf', category: 'calendar', defaultFilament: 'gold', params: { diameter: 14, h: 12 }, tags: 'knauf griff schublade' },
  // Schnitt-Körper (Löcher für Boolean Subtract!)
  { kind: 'cylinder', name: 'Loch-Zylinder', category: 'hole', defaultFilament: 'magenta', isHole: true, params: { diameter: 24, topDiameter: 24, h: 70, segs: 40 }, tags: 'loch bohrung ausschneiden csg' },
  { kind: 'box', name: 'Loch-Quader', category: 'hole', defaultFilament: 'magenta', isHole: true, params: { w: 36, d: 36, h: 70 }, tags: 'loch quader ausschneiden csg' },
];

export const STYLE_PRESETS: { id: string; title: string; subtitle: string; mods: Partial<ModifierStack> }[] = [
  { id: 'plissee', title: 'Plissee-Rippen', subtitle: 'Feine Designer-Rillen', mods: { flute: 2.8, twist: 45, bulge: 0.16 } },
  { id: 'spiral', title: 'Spiral-Twist', subtitle: 'Dynamisch gedreht', mods: { twist: 140, flute: 2.2, taper: 0.14 } },
  { id: 'bamboo', title: 'Bambus-Ringe', subtitle: 'Horizontale Rillen', mods: { ripple: 2.2, bulge: 0.08 } },
  { id: 'bulge', title: 'Bauchig & Soft', subtitle: 'Organisches Volumen', mods: { bulge: 0.38, bevel: 0.5 } },
  { id: 'hourglass', title: 'Sanduhr-Taille', subtitle: 'Tailliert & elegant', mods: { bulge: -0.34, taper: 0.12 } },
  { id: 'wave', title: 'Wellen-Skulptur', subtitle: 'Fließendes 3D-Relief', mods: { wave: 2.8, twist: 35, bulge: 0.12 } },
  { id: 'arch', title: 'Architektur-Bogen', subtitle: 'Geschwungen & schräg', mods: { bend: 36, shear: 12 } },
  { id: 'organic', title: 'Handgeformt', subtitle: 'Keramik-Struktur', mods: { noise: 1.8, bulge: 0.14 } },
  { id: 'puff', title: 'Aufgepolstert', subtitle: 'Weicher Offset', mods: { inflate: 2.4, bulge: 0.22 } },
  { id: 'taper', title: 'Kelch / Konisch', subtitle: 'Oben weit geöffnet', mods: { taper: 0.42, flute: 1.4 } },
];

export const BUILTIN_SVGS: { id: string; name: string; svg: string }[] = [
  {
    id: 'heart',
    name: 'Herz',
    svg: '<svg viewBox="0 0 100 100"><path d="M50 86 C20 65 8 46 8 31 C8 18 18 9 30 9 C39 9 46 14 50 22 C54 14 61 9 70 9 C82 9 92 18 92 31 C92 46 80 65 50 86 Z"/></svg>',
  },
  {
    id: 'star',
    name: 'Stern',
    svg: '<svg viewBox="0 0 100 100"><path d="M50 6 L62 35 L94 38 L69 59 L77 90 L50 73 L23 90 L31 59 L6 38 L38 35 Z"/></svg>',
  },
  {
    id: 'flower',
    name: 'Blüte',
    svg: '<svg viewBox="0 0 100 100"><path d="M50 10 C64 10 68 28 58 36 C74 30 90 42 84 56 C78 70 60 66 56 56 C64 72 56 92 42 90 C28 88 30 68 40 60 C24 68 8 56 14 42 C20 28 38 34 42 42 C34 26 36 10 50 10 Z"/></svg>',
  },
  {
    id: 'tree',
    name: 'Tanne',
    svg: '<svg viewBox="0 0 100 100"><path d="M50 6 L72 34 L61 34 L80 58 L67 58 L88 82 L57 82 L57 95 L43 95 L43 82 L12 82 L33 58 L20 58 L39 34 L28 34 Z"/></svg>',
  },
  {
    id: 'crown',
    name: 'Krone',
    svg: '<svg viewBox="0 0 100 100"><path d="M10 78 L16 28 L38 50 L50 20 L62 50 L84 28 L90 78 Z"/></svg>',
  },
  {
    id: 'leaf',
    name: 'Blatt',
    svg: '<svg viewBox="0 0 100 100"><path d="M18 84 C16 42 44 14 84 14 C84 54 58 84 18 84 Z"/></svg>',
  },
  {
    id: 'moon',
    name: 'Mondsichel',
    svg: '<svg viewBox="0 0 100 100"><path d="M64 12 C40 16 22 36 24 60 C26 80 44 92 66 88 C75 86 82 81 87 74 C76 78 63 75 55 66 C44 54 45 34 57 22 C60 19 62 15 64 12 Z"/></svg>',
  },
  {
    id: 'house',
    name: 'Haus',
    svg: '<svg viewBox="0 0 100 100"><path d="M50 10 L90 46 L80 46 L80 88 L20 88 L20 46 L10 46 Z"/></svg>',
  },
];

export const BUILTIN_FONTS = [
  { id: 'helvetiker_bold', label: 'Modern Sans Bold' },
  { id: 'helvetiker_regular', label: 'Modern Sans Clean' },
  { id: 'optimer_bold', label: 'Elegant Serif Bold' },
  { id: 'gentilis_bold', label: 'Atelier Klassik' },
  { id: 'droid_sans_mono', label: 'Tech Mono' },
] as const;
