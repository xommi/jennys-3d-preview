import { defaultMods, type SceneObject } from '../types';

export type PrintTestKind =
  | 'test-cube'
  | 'test-overhang'
  | 'test-bridge'
  | 'test-tolerance'
  | 'test-stringing'
  | 'test-temptower'
  | 'test-firstlayer'
  | 'test-flow'
  | 'test-thread'
  | 'test-atelier-mini';

export interface PrintTestMeta {
  id: PrintTestKind;
  title: string;
  short: string;
  subtitle: string;
  baseMin: number;
  baseGrams: number;
  dimsText: string;
  defaultPalette: string[];
  goal: string;
  expectedSpec: string;
  steps: string[];
  diagnostics: { check: string; perfect: string; fix: string }[];
  checklist: string[];
}

export const PRINT_TEST_ARCHETYPES: PrintTestMeta[] = [
  {
    id: 'test-atelier-mini',
    title: 'Atelier Mini-Kombitest',
    short: 'Kombitest',
    subtitle: 'Dach, Brücke, Plissee & Text in 22 min',
    baseMin: 22,
    baseGrams: 9,
    dimsText: '56×38×34 mm',
    defaultPalette: ['pearl', 'gold', 'berry', 'eucalyptus'],
    goal: 'Prüft Maßhaltigkeit, 45°-Überhang, 18 mm Brücke, feine Plissee-Rippen, Rundung und 3D-Schrift in einem schnellen Probedruck.',
    expectedSpec: 'Sockel 56,0 × 38,0 mm (±0,15 mm) · Brücke ohne Durchhang · Plissee-Rippen scharf',
    steps: [
      'Modell als .3MF oder .STL exportieren und flach ohne Stützstrukturen in den Slicer laden.',
      'Mit Standardprofil (0,16 mm oder 0,20 mm Schichthöhe, 15 % Gyroid-Infill, 2–3 Wände) slicen.',
      'Textured-PEI-Bauplatte mit warmem Wasser & Spülmittel entfetten (keine Fingerabdrücke).',
      'Druck starten und die erste Schicht kurz prüfen: Linien müssen sauber aneinander liegen.',
      'Nach dem Abkühlen Sockelmaße, Brücke, 45°-Dachkante, Röhre und J3D-Prägung mit der Tabelle vergleichen.',
    ],
    diagnostics: [
      { check: 'Sockelmaß 56×38 mm', perfect: '55,85–56,15 mm, Ecken scharf ohne Elefantenfuß', fix: 'Elefantenfuß-Kompensation +0,10 mm oder Betttemperatur -5 °C' },
      { check: '18 mm Brücke', perfect: 'Unterseite straff, maximal 1 leicht sichtbare Linie', fix: 'Brücken-Lüfter auf 100 %, Brücken-Geschwindigkeit auf 25 mm/s senken' },
      { check: '45°-Giebeldach', perfect: 'Glatte Unterseite ohne aufgerollte Kanten', fix: 'Bauteilkühlung erhöhen oder Schichthöhe auf 0,12–0,16 mm reduzieren' },
      { check: 'Mini-Plissee-Vase', perfect: 'Gleichmäßige Rillen ohne Fäden oder Pickel', fix: 'Filament trocknen (45 °C / 4 h) & Naht auf „Ausgerichtet“ stellen' },
    ],
    checklist: [
      'Bauplatte gereinigt & fettfrei',
      'Ohne Stützstrukturen gesliced',
      'Erste Schicht haftet plan ohne Lücken',
      'Außenmaße mit Messschieber geprüft (±0,15 mm)',
      'Brücke & 45°-Überhang sauber gedruckt',
      '3D-Prägung „J3D“ klar lesbar',
    ],
  },
  {
    id: 'test-cube',
    title: 'XYZ-Kalibrierwürfel',
    short: 'XYZ-Würfel',
    subtitle: 'Präzise X/Y/Z-Maßprüfung',
    baseMin: 18,
    baseGrams: 7,
    dimsText: '20×20×20 mm',
    defaultPalette: ['pearl', 'gold', 'obsidian', 'copper'],
    goal: 'Prüft exakte Schrittgenauigkeit, Riemenspannung, Eckenschärfe (Pressure Advance) und Z-Wobble auf allen drei Achsen.',
    expectedSpec: '20,00 × 20,00 × 20,00 mm (bzw. gewählte Würfelgröße ±0,10 mm)',
    steps: [
      'Würfel ohne Skalierung und ohne Stützen exakt entlang X/Y ausrichten (X zeigt nach vorn).',
      'Mit 0,20 mm Schichthöhe, 2 Wänden und 15 % Infill drucken (kein Brim nötig).',
      'Würfel vollständig auf der Platte abkühlen lassen, damit er sich beim Abnehmen nicht verzieht.',
      'Mit digitalem Messschieber jeweils 3× auf X-, Y- und Z-Achse (mittig, nicht an den Buchstaben) messen.',
      'Seitenwände im Gegenlicht auf Geisterbilder (Ghosting/Ringing) neben X und Y prüfen.',
    ],
    diagnostics: [
      { check: 'Maßabweichung X / Y', perfect: '±0,05 bis ±0,10 mm zum Nennmaß', fix: 'X-Y-Konturkompensation oder Schrumpfungsfaktor (z. B. 99,8 %) anpassen' },
      { check: 'Ausgebeulte Ecken', perfect: 'Knackig rechtwinklig, kein Wulst', fix: 'Pressure Advance / K-Faktor neu kalibrieren (meist +0,005 bis +0,015)' },
      { check: 'Wellen neben X / Y', perfect: 'Ruhige glatte Wandfläche', fix: 'Input Shaper ausführen, Riemenspannung prüfen, Außenwand 120 mm/s' },
      { check: 'Unterkante zu breit', perfect: 'Kein sichtbarer Grat an Schicht 1', fix: 'Z-Offset +0,02 mm anheben oder Elefantenfuß-Ausgleich 0,15 mm' },
    ],
    checklist: [
      'Würfel auf Z=0 ausgerichtet (nicht skaliert)',
      'Vollständig abgekühlt abgenommen',
      'X-Achse gemessen & notiert',
      'Y-Achse gemessen & notiert',
      'Z-Höhe gemessen & notiert',
      'Ecken & Ghosting im Gegenlicht geprüft',
    ],
  },
  {
    id: 'test-overhang',
    title: 'Überhang-Testfächer',
    short: 'Überhang',
    subtitle: '25° bis 75° Stufen ohne Stützen',
    baseMin: 26,
    baseGrams: 12,
    dimsText: '108×26×36 mm',
    defaultPalette: ['eucalyptus', 'gold', 'pearl', 'obsidian'],
    goal: 'Ermittelt den exakten Maximalwinkel, den dein Drucker & Filament ohne Stützstruktur sauber meistern.',
    expectedSpec: '25°–55° glatt · 60°–65° akzeptabel · Grenzwinkel als Stütz-Schwellwert im Slicer eintragen',
    steps: [
      'Testfächer mit **ausgeschalteten Stützstrukturen** laden (sonst ist der Test wirkungslos!).',
      'Bauteilkühlung auf Standard (PLA: 100 %, PETG: 40–60 %) und Druckreihenfolge „Innenwand vor Außenwand“ wählen.',
      'Optional zweimal drucken: einmal mit 0,20 mm und einmal mit 0,12 mm Schichthöhe für direkten Vergleich.',
      'Nach dem Druck die Unterseite jeder Rampe (25°, 35°, 45°, 55°, 65°, 75°) mit dem Finger fühlen.',
      'Den letzten sauber gedruckten Winkel minus 5° als festen Überhang-Schwellwert im Slicer speichern.',
    ],
    diagnostics: [
      { check: '45°–55° Unterseite', perfect: 'Sauber, gleichmäßig, keine hängenden Schlaufen', fix: 'Geschwindigkeit für Überhänge auf 20–30 mm/s drosseln, Lüfter 100 %' },
      { check: 'Aufgerollte Kanten (Curling)', perfect: 'Kanten bleiben exakt in der Ebene', fix: 'Düsentemperatur -5 bis -10 °C senken & minimale Schichtzeit 8 s aktivieren' },
      { check: '65°–75° Grenze', perfect: 'Leichte Rauheit erst ab 65°+', fix: 'Für Vasen/Häuser mit steilem Überhang auf 0,12 mm Schichthöhe wechseln' },
    ],
    checklist: [
      'Stützstrukturen im Slicer deaktiviert',
      'Wand-Reihenfolge: Innen → Außen aktiv',
      'Alle 6 Winkel (25°–75°) von unten geprüft',
      'Optimalen Stütz-Winkel für dieses Filament notiert',
    ],
  },
  {
    id: 'test-bridge',
    title: 'Brücken-Testleiter',
    short: 'Brücken',
    subtitle: '10 / 20 / 30 / 45 mm Spannweiten',
    baseMin: 24,
    baseGrams: 11,
    dimsText: '132×24×28 mm',
    defaultPalette: ['copper', 'pearl', 'obsidian', 'gold'],
    goal: 'Testet freischwebende horizontale Stege ohne Support — entscheidend für Fensteröffnungen, Lichthäuser und Schubladen-Fächer.',
    expectedSpec: '10–30 mm straff & gerade · 45 mm minimaler Durchhang (< 0,4 mm)',
    steps: [
      'Stützstrukturen deaktivieren und „Brückeneinstellungen erkennen“ im Slicer aktivieren.',
      'Druckvorschau im Slicer prüfen: Brückenlinien müssen auf kürzestem Weg quer zwischen den Säulen laufen.',
      'Modell drucken und während der ersten Brückenschicht beobachten, ob der Lüfter hochdreht.',
      'Alle 4 Spannweiten von unten auf lose Fäden und Durchhang bewerten.',
    ],
    diagnostics: [
      { check: '10 & 20 mm Steg', perfect: 'Völlig flach, geschlossene Unterseite', fix: 'Brücken-Flussrate auf 0,90–0,95 setzen, Temp -5 °C' },
      { check: '30 & 45 mm Steg', perfect: 'Straffe parallele Stränge, kein Abreißen', fix: 'Brücken-Tempo auf 20–30 mm/s, Kühlung 100 % (PETG 70 %)' },
      { check: 'Dicke Tropfen am Ansatz', perfect: 'Sauberer Übergang in die Säule', fix: 'Brücken-Überlappung 25 % und „Dicke Brücken“ testen' },
    ],
    checklist: [
      'Ohne Stützen & mit Brücken-Erkennung gesliced',
      '10 mm & 20 mm Stege geprüft',
      '30 mm & 45 mm Stege auf Durchhang geprüft',
      'Brücken-Geschwindigkeit/Fluss notiert',
    ],
  },
  {
    id: 'test-tolerance',
    title: 'Toleranz- & Passungs-Lehre',
    short: 'Toleranz',
    subtitle: 'Spiel 0,10 bis 0,40 mm prüfen',
    baseMin: 34,
    baseGrams: 16,
    dimsText: '124×34×18 mm',
    defaultPalette: ['gold', 'obsidian', 'pearl', 'eucalyptus'],
    goal: 'Zeigt exakt, wie viel Luft (Spiel) dein Drucker für bewegliche Teile, Adventskalender-Schubladen, Steck-Segmente und Deckel braucht.',
    expectedSpec: 'Guter Drucker: 0,15–0,20 mm leichtgängig · 0,10 mm Presspassung',
    steps: [
      'Sockelplatte + 6 abgestufte Prüf-Ringe zusammen auf derselben Platte ohne Skalierung drucken.',
      'Mit 0,16 oder 0,20 mm Schichthöhe, 3 Wänden und **ohne Brim** drucken (Brim verklebt Spalten!).',
      'Komplett abkühlen lassen — warmes PLA klemmt deutlich stärker als kaltes.',
      'Die 6 Prüf-Hülsen der Reihe nach auf die Zapfen stecken (von 0,40 mm runter bis 0,10 mm).',
      'Kleinstes noch leicht gleitendes Maß als Standard-Spiel für Schubladen & Deckel notieren.',
    ],
    diagnostics: [
      { check: '0,10 mm & 0,15 mm', perfect: 'Straffe bis saugende Passung (Pressfit)', fix: 'Wenn schon 0,25 mm klemmt: Flussrate (Flow) um 2–4 % reduzieren' },
      { check: '0,20 mm Standard', perfect: 'Gleitet weich ohne Wackeln — ideal für Deckel & Scharniere', fix: 'X-Y-Lochkompensation +0,05 bis +0,10 mm einstellen' },
      { check: '0,30–0,40 mm locker', perfect: 'Sehr leichtes Gleiten für Schubladen', fix: 'Wenn zu klapprig: Flow +1–2 % prüfen' },
    ],
    checklist: [
      'Ohne Brim & ohne Skalierung gedruckt',
      'Komplett auf Raumtemperatur abgekühlt',
      'Alle 6 Passungen (0,40 → 0,10 mm) getestet',
      'Bestes Gleit-Maß notiert (z. B. 0,20 mm)',
    ],
  },
  {
    id: 'test-stringing',
    title: 'Stringing- & Retraction-Türme',
    short: 'Stringing',
    subtitle: 'Fädenziehen bei Silk, PETG & TPU',
    baseMin: 12,
    baseGrams: 4,
    dimsText: '54×24×34 mm',
    defaultPalette: ['magenta', 'gold', 'pearl', 'copper'],
    goal: 'Entlarvt feines Fädenziehen (Engelshaar) und feuchtes Filament in nur ~12 Minuten — Pflicht vor jedem Silk-PLA- oder Deko-Druck.',
    expectedSpec: 'Glatte Spitzen ohne Spinnweben oder Pickel zwischen den 4 Türmen',
    steps: [
      'Mit der geplanten Drucktemperatur und aktivem Rückzug (Retraction) drucken.',
      'Reisebewegung (Travel) auf 300–500 mm/s belassen, „Wipe beim Rückzug“ aktivieren.',
      'Nach dem Druck die Zwischenräume gegen dunklen Hintergrund betrachten.',
      'Bei Fäden: zuerst Temperatur in 5-°C-Schritten senken, danach Rückzug (+0,2 mm) testen.',
    ],
    diagnostics: [
      { check: 'Keine Fäden, glatte Kegel', perfect: 'Filament trocken & Retraction optimal', fix: 'Kein Handlungsbedarf — Profil speichern!' },
      { check: 'Feines Engelshaar', perfect: 'Max. 1–2 hauchdünne Fäden', fix: 'Temp -5 °C (Silk-PLA oft 205–215 °C); kurz mit Heißluft entgraten' },
      { check: 'Dicke Fäden & Blobs', perfect: 'Keine Knötchen an den Turmseiten', fix: 'Filament trocknen (PLA 45 °C / PETG 60 °C, 4–6 h) & Z-Hop 0,2 mm prüfen' },
    ],
    checklist: [
      'Aktuelle Temperatur & Rückzug notiert',
      'Zwischenräume gegen dunklen Hintergrund geprüft',
      'Spitzen auf Überhitzung / Verschmelzen geprüft',
    ],
  },
  {
    id: 'test-temptower',
    title: 'Temperatur-Turm (5 Stufen)',
    short: 'Temp-Turm',
    subtitle: 'Glanz, Brücke & Haftung pro Temp',
    baseMin: 42,
    baseGrams: 18,
    dimsText: '48×22×58 mm',
    defaultPalette: ['dual-copper', 'gold', 'pearl', 'emerald'],
    goal: 'Findet die ideale Düsentemperatur für maximalen Seidenglanz (Silk), saubere Brücken und höchste Schichthaftung.',
    expectedSpec: '1 klar erkennbare Lieblingsstufe ohne Fäden, mit schönem Glanz & stabiler Bruchkante',
    steps: [
      'Turm im Slicer laden (5 Segmente à 11 mm Höhe über der 3 mm Bodenplatte).',
      'Im Slicer-Vorschau-Balken bei jeder Stufe einen Temperaturwechsel setzen (z. B. PLA: 225 → 220 → 215 → 210 → 205 °C; PETG: 255 → 235 °C).',
      'Ohne Stützen drucken und beim Start prüfen, ob die Temperatur auf der Anzeige wirklich springt.',
      'Nach dem Druck Glanzgrad (Silk wird heißer glänzender!), Brücken, Spitzen und Stringing vergleichen.',
      'Optional am Schluss Turm von Hand vorsichtig biegen, um die Schichthaftung zu testen.',
    ],
    diagnostics: [
      { check: 'Zu heiß (oberes Limit)', perfect: 'Satter Glanz ohne Tropfen', fix: 'Durchhängende Brücken & Blobs → 5–10 °C kälter wählen' },
      { check: 'Zu kalt (unteres Limit)', perfect: 'Keine stumpfen matten Stellen bei Silk', fix: 'Stumpfe Oberfläche & bricht leicht zwischen Schichten → +5–10 °C' },
      { check: 'Sweetspot gefunden', perfect: 'Glatt, glänzend, straffe Brücke, 0 Fäden', fix: 'Wert im Filament-Profil als Standard-Düsentemperatur speichern' },
    ],
    checklist: [
      'Temperaturwechsel pro 11 mm Stufe im Slicer gesetzt',
      'Druck ohne Stützstrukturen gestartet',
      'Glanz, Stringing & Brücke je Stufe verglichen',
      'Schichthaftung per Biegetest geprüft',
      'Optimale Temperatur im Filament-Profil gespeichert',
    ],
  },
  {
    id: 'test-firstlayer',
    title: 'Erste-Schicht-Haftungskarte',
    short: '1. Schicht',
    subtitle: 'Z-Offset & PEI-Leveling (5-Punkt)',
    baseMin: 9,
    baseGrams: 3,
    dimsText: '130×130×0.4 mm',
    defaultPalette: ['pearl', 'obsidian', 'gold', 'berry'],
    goal: 'Prüft in unter 10 Minuten, ob dein Z-Offset, Auto-Bed-Leveling und die Haftung auf der gesamten Textured-PEI-Platte gleichmäßig sind.',
    expectedSpec: 'Alle 5 Plättchen geschlossen wie eine glatte Folie — keine Lücken, keine rauen Wellen',
    steps: [
      'Platte gründlich mit warmem Wasser & einfachem Spüli reinigen und mit sauberem Tuch trocknen.',
      'Mit 0,20 mm erster Schichthöhe drucken (ergibt 2 saubere Lagen à 0,20 mm für sicheres Abziehen).',
      'Alle 5 Quadrate (Mitte + 4 Ecken) noch auf der Platte kurz abfahren und abkühlen lassen.',
      'Jedes Quadrat abziehen, leicht gegen das Licht halten und vorsichtig quer zu den Linien biegen.',
    ],
    diagnostics: [
      { check: 'Lücken zwischen Linien', perfect: 'Geschlossene Fläche, kein Licht spaltweise durch', fix: 'Düse zu hoch → Z-Offset um -0,02 mm absenken oder Fluss 1. Schicht +3 %' },
      { check: 'Raue Wellen / Riffel', perfect: 'Seidig glatte Oberseite beim Drüberstreichen', fix: 'Düse zu tief → Z-Offset um +0,02 mm anheben' },
      { check: 'Eine Ecke löst sich', perfect: 'Alle 4 Ecken kleben identisch fest', fix: 'Bett neu nivellieren, fettige Stelle reinigen, Betttemp +5 °C' },
    ],
    checklist: [
      'Textured PEI fettfrei gereinigt',
      'Auto-Bed-Leveling vor Druck aktiviert',
      'Alle 5 Quadrate im Gegenlicht geprüft',
      'Oberseite glatt ohne Wellen oder Lücken',
    ],
  },
  {
    id: 'test-flow',
    title: 'Fluss- & Wandstärken-Box',
    short: 'Flow-Box',
    subtitle: 'Präzise 0,8–1,6 mm Wandmessung',
    baseMin: 16,
    baseGrams: 6,
    dimsText: '36×36×28 mm',
    defaultPalette: ['marble', 'pearl', 'eucalyptus', 'gold'],
    goal: 'Kalibriert die exakte Filament-Flussrate (Flow Ratio) für perfekt schließende Deckel, saubere Oberflächen und genaue Gewinde.',
    expectedSpec: 'Gemessene Wandstärke = Soll-Wandstärke (±0,03 mm)',
    steps: [
      'Hohle Mess-Box im Slicer laden (0 % Infill, 0 obere Schichten, 2–3 Wandlinien je nach Variante).',
      'Notiere den aktuellen Flow-Wert im Filament-Profil (z. B. 0,98 bei PLA).',
      'Box drucken, abkühlen lassen und jede der 4 Seitenwände **oben** mit dem Messschieber messen.',
      'Mittelwert berechnen: Neuer Flow = Alter Flow × (Soll-Wand / Gemessene Wand).',
    ],
    diagnostics: [
      { check: 'Wand zu dick (> +0,04 mm)', perfect: 'Soll ±0,03 mm rundum identisch', fix: 'Überextrusion → Flow Ratio nach Formel absenken (meist -0,02 bis -0,04)' },
      { check: 'Wand zu dünn (< -0,04 mm)', perfect: 'Dichte verschmolzene Wandlinien', fix: 'Unterextrusion → Flow Ratio anheben (meist +0,02 bis +0,03)' },
      { check: 'Oberfläche des Bodens rau', perfect: 'Glatt ohne Grate zwischen Bahnen', fix: 'Fluss der oberen Fläche leicht auf 0,95 reduzieren' },
    ],
    checklist: [
      'Aktuellen Flow-Wert vor Druck notiert',
      'Alle 4 Wände im oberen Bereich gemessen',
      'Mittelwert & neuen Flow berechnet',
      'Filament-Profil bei Bedarf aktualisiert',
    ],
  },
  {
    id: 'test-thread',
    title: 'Gewinde-Passungs-Test',
    short: 'Gewinde-Test',
    subtitle: 'Bolzen & Mutter direkt prüfbar',
    baseMin: 28,
    baseGrams: 14,
    dimsText: '78×40×46 mm',
    defaultPalette: ['carbon', 'copper', 'gold', 'pearl'],
    goal: 'Prüft die Leichtgängigkeit gedruckter 3D-Gewinde — ideal als Mini-Test vor großen Schraubdosen (Atelier Duo) oder Technikteilen.',
    expectedSpec: 'Mutter lässt sich nach 1–2× Eindrehen leichtgängig mit zwei Fingern aufschrauben',
    steps: [
      'Bolzen und Mutter stehend mit 0,12 oder 0,16 mm Schichthöhe drucken (feinere Schichten = weicheres Gewinde!).',
      '3 Wandlinien & 20 % Gyroid-Infill wählen; **keine Stützen** im Gewinde.',
      'Abkühlen lassen, Mutter gerade ansetzen und 2× vor- und zurückdrehen („einlaufen“).',
      'Bei zu strammem Sitz Mutter im Slicer nur in X & Y auf 101–102 % skalieren (Z auf 100 % lassen!).',
    ],
    diagnostics: [
      { check: 'Mutter klemmt komplett', perfect: 'Läuft weich ohne Kraftaufwand', fix: 'Mutter X/Y auf 101,5 % skalieren oder X-Y-Konturkompensation -0,08 mm' },
      { check: 'Gewinde klappert stark', perfect: 'Minimales fühlbares Spiel, hält fest', fix: 'Schichthöhe 0,12–0,16 mm nutzen & Flow prüfen' },
      { check: 'Raue Flanken', perfect: 'Gleichmäßige Gewindegänge', fix: 'Nahtposition auf „Zufällig“ oder „Ausgerichtet“ und Kühlung 100 %' },
    ],
    checklist: [
      'Feine Schichthöhe (0,12–0,16 mm) gewählt',
      'Keine Stützen im Gewinde',
      'Mutter 2× sauber ein- & ausgedreht',
      'Passung für Schraubdosen bestätigt',
    ],
  },
];

export const PRINT_TEST_MAP: Record<PrintTestKind, PrintTestMeta> = Object.fromEntries(
  PRINT_TEST_ARCHETYPES.map((t) => [t.id, t]),
) as Record<PrintTestKind, PrintTestMeta>;

let tSeq = 1;
function mk(partial: Partial<SceneObject> & { name: string; kind: SceneObject['kind'] }): SceneObject {
  const id = partial.id || `tst_${(tSeq++).toString(36)}`;
  return {
    id,
    name: partial.name,
    kind: partial.kind,
    params: partial.params || {},
    mods: { ...defaultMods(), ...(partial.mods || {}) },
    filamentId: partial.filamentId || 'pearl',
    amsSlot: partial.amsSlot ?? null,
    customHex: null,
    dualHex: null,
    dualAngle: 25,
    customFinish: null,
    customRough: null,
    customMetal: null,
    customCoat: null,
    customAlpha: null,
    emissiveHex: null,
    emissiveIntensity: 0,
    isHole: false,
    visible: true,
    locked: false,
    groupId: null,
    assemblyTag: null,
    assemblyCfg: null,
    pos: partial.pos || [0, 0, 0],
    rot: partial.rot || [0, 0, 0],
    scale: partial.scale || [1, 1, 1],
    bakedMesh: null,
    svgSource: null,
    cadOps: partial.cadOps || [{ id: `op_${tSeq}`, label: `Test-Teil: ${partial.name}`, type: 'create' }],
  };
}

export function buildPrintTestModel(
  kind: PrintTestKind,
  opts?: { scale?: number; palette?: string[]; label?: string; startTemp?: number; stepCount?: number; wallMm?: number; boltDia?: number; clearance?: number },
): { title: string; amsSlots: string[]; objects: SceneObject[] } {
  const meta = PRINT_TEST_MAP[kind] || PRINT_TEST_MAP['test-atelier-mini'];
  const pal = opts?.palette && opts.palette.length >= 4 ? opts.palette : meta.defaultPalette;
  const f0 = pal[0] || 'pearl';
  const f1 = pal[1] || 'gold';
  const f2 = pal[2] || 'berry';
  const f3 = pal[3] || 'obsidian';
  const sc = Math.max(0.7, Math.min(2.0, opts?.scale ?? 1));

  switch (kind) {
    case 'test-cube': {
      const sz = Math.round(20 * sc);
      const tSz = Math.max(8, Math.round(sz * 0.48));
      return {
        title: opts?.label || `XYZ-Kalibrierwürfel ${sz} mm`,
        amsSlots: pal,
        objects: [
          mk({ name: `Kalibrierwürfel ${sz}×${sz}×${sz}`, kind: 'roundedbox', params: { w: sz, d: sz, h: sz, radius: 0.8 }, filamentId: f0, amsSlot: 0, pos: [0, 0, 0] }),
          mk({ name: 'Prägung „X“ (Front)', kind: 'text3d', params: { text: 'X', font: 'helvetiker_bold', size: tSz, depth: 1.2, bevel: 0.15, arcRadius: 0, standing: false }, filamentId: f1, amsSlot: 1, pos: [0, sz * 0.5 - 0.1, sz * 0.5], rot: [90, 0, 0] }),
          mk({ name: 'Prägung „Y“ (Seite)', kind: 'text3d', params: { text: 'Y', font: 'helvetiker_bold', size: tSz, depth: 1.2, bevel: 0.15, arcRadius: 0, standing: false }, filamentId: f1, amsSlot: 1, pos: [sz * 0.5 - 0.1, 0, sz * 0.5], rot: [90, 0, 90] }),
          mk({ name: 'Prägung „Z“ (Oben)', kind: 'text3d', params: { text: 'Z', font: 'helvetiker_bold', size: tSz, depth: 1.2, bevel: 0.15, arcRadius: 0, standing: false }, filamentId: f1, amsSlot: 1, pos: [0, 0, sz - 0.1] }),
        ],
      };
    }

    case 'test-overhang': {
      const angles = [25, 35, 45, 55, 65, 75];
      const baseW = Math.round(108 * sc);
      const stepX = (baseW - 18) / (angles.length - 1);
      const objs: SceneObject[] = [
        mk({ name: 'Test-Sockelplatte', kind: 'roundedbox', params: { w: baseW, d: Math.round(26 * sc), h: 4.5, radius: 1.4 }, filamentId: f0, amsSlot: 0, pos: [0, 0, 0] }),
      ];
      angles.forEach((ang, i) => {
        const x = Number((-((angles.length - 1) * 0.5) * stepX + i * stepX).toFixed(1));
        const len = Math.round(28 * sc);
        objs.push(
          mk({
            name: `Überhang-Rampe ${ang}°`,
            kind: 'box',
            params: { w: Math.round(11 * sc), d: 4.2, h: len },
            filamentId: i >= 4 ? f2 : f0,
            amsSlot: i >= 4 ? 2 : 0,
            pos: [x, -5 * sc, 4.0],
            rot: [ang, 0, 0],
          }),
          mk({
            name: `Markierung ${ang}°`,
            kind: 'text3d',
            params: { text: String(ang), font: 'helvetiker_bold', size: Math.max(4.5, Math.round(5.4 * sc)), depth: 1.0, bevel: 0.1, arcRadius: 0, standing: false },
            filamentId: f1,
            amsSlot: 1,
            pos: [x, 7.2 * sc, 4.2],
          }),
        );
      });
      return { title: opts?.label || 'Überhang-Testfächer 25°–75°', amsSlots: pal, objects: objs };
    }

    case 'test-bridge': {
      const spans = [10, 20, 30, 45].map((v) => Math.round(v * sc));
      const pillarW = 7;
      const totalW = spans.reduce((a, b) => a + b, 0) + pillarW * (spans.length + 1);
      const objs: SceneObject[] = [
        mk({ name: 'Grundplatte Brückentest', kind: 'roundedbox', params: { w: totalW + 8, d: 24, h: 3.6, radius: 1.2 }, filamentId: f0, amsSlot: 0, pos: [0, 0, 0] }),
      ];
      let curX = -totalW * 0.5 + pillarW * 0.5;
      for (let i = 0; i <= spans.length; i++) {
        const h = 14 + i * 3.5;
        objs.push(
          mk({ name: `Stütz-Säule ${i + 1}`, kind: 'box', params: { w: pillarW, d: 14, h }, filamentId: f0, amsSlot: 0, pos: [Number(curX.toFixed(1)), 0, 3.2] }),
        );
        if (i < spans.length) {
          const sp = spans[i];
          const midX = curX + pillarW * 0.5 + sp * 0.5;
          objs.push(
            mk({ name: `Brücken-Steg ${sp} mm`, kind: 'box', params: { w: sp + pillarW * 0.9, d: 11, h: 2.2 }, filamentId: f1, amsSlot: 1, pos: [Number(midX.toFixed(1)), 0, 3.2 + h - 2.2] }),
            mk({ name: `Beschriftung ${sp}`, kind: 'text3d', params: { text: String(sp), font: 'helvetiker_bold', size: 5.2, depth: 0.9, bevel: 0.1, arcRadius: 0, standing: false }, filamentId: f2, amsSlot: 2, pos: [Number(midX.toFixed(1)), 8.2, 3.4] }),
          );
          curX += pillarW + sp;
        }
      }
      return { title: opts?.label || 'Brücken-Testleiter 10–45 mm', amsSlots: pal, objects: objs };
    }

    case 'test-tolerance': {
      const gaps = [0.10, 0.15, 0.20, 0.25, 0.30, 0.40];
      const pinD = Number((10 * sc).toFixed(1));
      const baseW = Math.round(124 * sc);
      const stepX = (baseW - 22) / (gaps.length - 1);
      const objs: SceneObject[] = [
        mk({ name: 'Toleranz-Grundplatte', kind: 'roundedbox', params: { w: baseW, d: Math.round(34 * sc), h: 4.5, radius: 1.8 }, filamentId: f1, amsSlot: 1, pos: [0, 0, 0] }),
      ];
      gaps.forEach((gap, i) => {
        const x = Number((-((gaps.length - 1) * 0.5) * stepX + i * stepX).toFixed(1));
        const innerD = pinD + gap * 2;
        const outerD = Number((innerD + 4.4).toFixed(2));
        objs.push(
          mk({ name: `Prüf-Zapfen ${gap.toFixed(2)} mm`, kind: 'cylinder', params: { diameter: pinD, topDiameter: pinD, h: 15, segs: 40 }, filamentId: f1, amsSlot: 1, pos: [x, -3.5, 4.2] }),
          mk({ name: `Pass-Hülse (+${gap.toFixed(2)} mm)`, kind: 'tube', params: { diameter: outerD, wall: 2.2, h: 12.5, segs: 44 }, filamentId: f0, amsSlot: 0, pos: [x, -3.5, 4.6] }),
          mk({ name: `Maß .${Math.round(gap * 100)}`, kind: 'text3d', params: { text: `.${Math.round(gap * 100)}`, font: 'helvetiker_bold', size: 4.6, depth: 0.9, bevel: 0.1, arcRadius: 0, standing: false }, filamentId: f2, amsSlot: 2, pos: [x, 10.5 * sc, 4.2] }),
        );
      });
      return { title: opts?.label || 'Toleranz- & Passungs-Lehre', amsSlots: pal, objects: objs };
    }

    case 'test-stringing': {
      const h = Math.round(32 * sc);
      const w = Math.round(54 * sc);
      const xs = [-w * 0.36, -w * 0.12, w * 0.12, w * 0.36];
      return {
        title: opts?.label || 'Stringing- & Retraction-Türme',
        amsSlots: pal,
        objects: [
          mk({ name: 'Sockelplatte (2,4 mm)', kind: 'roundedbox', params: { w, d: 22, h: 2.6, radius: 1.5 }, filamentId: f0, amsSlot: 0, pos: [0, 0, 0] }),
          ...xs.map((x, i) =>
            mk({
              name: i % 2 === 0 ? `Spitz-Kegel ${i + 1}` : `Stufen-Säule ${i + 1}`,
              kind: i % 2 === 0 ? 'cone' : 'cylinder',
              params: i % 2 === 0
                ? { diameter: 7.4, h, segs: 28 }
                : { diameter: 6.2, topDiameter: 2.8, h: h * 0.92, segs: 28 },
              filamentId: i % 2 === 0 ? f0 : f1,
              amsSlot: i % 2 === 0 ? 0 : 1,
              pos: [Number(x.toFixed(1)), 0, 2.3],
            }),
          ),
        ],
      };
    }

    case 'test-temptower': {
      const steps = Math.max(4, Math.min(7, opts?.stepCount ?? 5));
      const startT = opts?.startTemp ?? 225;
      const stageH = 11;
      const objs: SceneObject[] = [
        mk({ name: 'Turm-Sockel', kind: 'roundedbox', params: { w: 50, d: 22, h: 3.2, radius: 1.2 }, filamentId: f0, amsSlot: 0, pos: [0, 0, 0] }),
      ];
      for (let i = 0; i < steps; i++) {
        const temp = startT - i * 5;
        const z0 = 3.0 + i * stageH;
        objs.push(
          mk({ name: `Stufe ${temp}°C Links`, kind: 'box', params: { w: 11, d: 15, h: stageH }, filamentId: f0, amsSlot: 0, pos: [-17, 0, z0] }),
          mk({ name: `Stufe ${temp}°C Rechts`, kind: 'box', params: { w: 11, d: 15, h: stageH }, filamentId: f0, amsSlot: 0, pos: [17, 0, z0] }),
          mk({ name: `Brücke ${temp}°C`, kind: 'box', params: { w: 45, d: 14, h: 2.2 }, filamentId: f0, amsSlot: 0, pos: [0, 0, z0 + stageH - 2.2] }),
          mk({ name: `Stringing-Kegel ${temp}°C`, kind: 'cone', params: { diameter: 5.5, h: 6.8, segs: 20 }, filamentId: f1, amsSlot: 1, pos: [-4, 0, z0 + 0.1] }),
          mk({ name: `Überhang-Keil ${temp}°C`, kind: 'wedge', params: { w: 8, d: 10, h: 6.5 }, filamentId: f1, amsSlot: 1, pos: [7, 0, z0 + 0.1] }),
          mk({ name: `Text ${temp}`, kind: 'text3d', params: { text: String(temp), font: 'helvetiker_bold', size: 4.5, depth: 0.9, bevel: 0.1, arcRadius: 0, standing: false }, filamentId: f1, amsSlot: 1, pos: [-17, 7.4, z0 + 5.2], rot: [90, 0, 0] }),
        );
      }
      return { title: opts?.label || `Temperatur-Turm ${startT}–${startT - (steps - 1) * 5} °C`, amsSlots: pal, objects: objs };
    }

    case 'test-firstlayer': {
      const span = Math.round(52 * sc);
      const pad = Math.round(28 * sc);
      const h = 0.4;
      const coords: [number, number, string][] = [
        [0, 0, 'Mitte'],
        [-span, -span, 'Hinten Links'],
        [span, -span, 'Hinten Rechts'],
        [-span, span, 'Vorne Links'],
        [span, span, 'Vorne Rechts'],
      ];
      return {
        title: opts?.label || 'Erste-Schicht-Haftungskarte (5-Punkt)',
        amsSlots: pal,
        objects: [
          ...coords.map(([x, y, name]) =>
            mk({ name: `Testfeld ${name} (0,4 mm)`, kind: 'box', params: { w: pad, d: pad, h }, filamentId: f0, amsSlot: 0, pos: [x, y, 0] }),
          ),
          mk({ name: 'Verbindungssteg X', kind: 'box', params: { w: span * 2, d: 3.2, h }, filamentId: f1, amsSlot: 1, pos: [0, 0, 0] }),
          mk({ name: 'Verbindungssteg Y', kind: 'box', params: { w: 3.2, d: span * 2, h }, filamentId: f1, amsSlot: 1, pos: [0, 0, 0] }),
          mk({ name: 'Randsteg Hinten', kind: 'box', params: { w: span * 2, d: 2.6, h }, filamentId: f1, amsSlot: 1, pos: [0, -span, 0] }),
          mk({ name: 'Randsteg Vorne', kind: 'box', params: { w: span * 2, d: 2.6, h }, filamentId: f1, amsSlot: 1, pos: [0, span, 0] }),
        ],
      };
    }

    case 'test-flow': {
      const wall = opts?.wallMm ?? 0.8;
      const sz = Math.round(36 * sc);
      const h = Math.round(28 * sc);
      return {
        title: opts?.label || `Fluss- & Wandstärken-Box (${wall.toFixed(1)} mm)`,
        amsSlots: pal,
        objects: [
          mk({ name: `Mess-Box Boden (${sz}×${sz})`, kind: 'box', params: { w: sz, d: sz, h: 1.6 }, filamentId: f0, amsSlot: 0, pos: [0, 0, 0] }),
          mk({ name: `Mess-Wand Vorne (${wall} mm)`, kind: 'box', params: { w: sz, d: wall, h }, filamentId: f0, amsSlot: 0, pos: [0, (sz - wall) * 0.5, 1.4] }),
          mk({ name: `Mess-Wand Hinten (${wall} mm)`, kind: 'box', params: { w: sz, d: wall, h }, filamentId: f0, amsSlot: 0, pos: [0, -(sz - wall) * 0.5, 1.4] }),
          mk({ name: `Mess-Wand Links (${wall} mm)`, kind: 'box', params: { w: wall, d: sz, h }, filamentId: f0, amsSlot: 0, pos: [-(sz - wall) * 0.5, 0, 1.4] }),
          mk({ name: `Mess-Wand Rechts (${wall} mm)`, kind: 'box', params: { w: wall, d: sz, h }, filamentId: f0, amsSlot: 0, pos: [(sz - wall) * 0.5, 0, 1.4] }),
          mk({ name: `Soll ${wall.toFixed(1)} mm`, kind: 'text3d', params: { text: wall.toFixed(1), font: 'helvetiker_bold', size: 6.5, depth: 0.8, bevel: 0.1, arcRadius: 0, standing: false }, filamentId: f1, amsSlot: 1, pos: [0, 0, 1.5] }),
        ],
      };
    }

    case 'test-thread': {
      const dia = Math.round(opts?.boltDia ?? 26);
      const clr = opts?.clearance ?? 0.25;
      const nutBore = Number((dia - 4.8 + clr * 2).toFixed(2));
      return {
        title: opts?.label || `Gewinde-Test M${dia} (+${clr.toFixed(2)} mm)`,
        amsSlots: pal,
        objects: [
          mk({ name: `Prüf-Bolzen M${dia}`, kind: 'bolt', params: { diameter: dia, h: Math.round(44 * sc), pitch: dia >= 32 ? 4.5 : 3.6, headH: 10 }, filamentId: f0, amsSlot: 0, pos: [-dia * 0.85, 0, 0] }),
          mk({ name: `Prüf-Mutter M${dia} (Spiel ${clr.toFixed(2)})`, kind: 'nut', params: { diameter: Math.round(dia * 1.48), bore: nutBore, h: 13 }, filamentId: f1, amsSlot: 1, pos: [dia * 0.85, 0, 0] }),
        ],
      };
    }

    case 'test-atelier-mini':
    default:
      return {
        title: opts?.label || 'Atelier Mini-Kombitest (22 min)',
        amsSlots: pal,
        objects: [
          mk({ name: 'Test-Sockel 56×38', kind: 'roundedbox', params: { w: 56 * sc, d: 38 * sc, h: 5 * sc, radius: 2.2 }, filamentId: f0, amsSlot: 0, pos: [0, 0, 0] }),
          mk({ name: 'Brücken-Säule L', kind: 'box', params: { w: 6 * sc, d: 12 * sc, h: 16 * sc }, filamentId: f0, amsSlot: 0, pos: [-16 * sc, -8 * sc, 4.6 * sc] }),
          mk({ name: 'Brücken-Säule R', kind: 'box', params: { w: 6 * sc, d: 12 * sc, h: 16 * sc }, filamentId: f0, amsSlot: 0, pos: [2 * sc, -8 * sc, 4.6 * sc] }),
          mk({ name: '18 mm Test-Brücke', kind: 'box', params: { w: 24 * sc, d: 11 * sc, h: 2.4 * sc }, filamentId: f1, amsSlot: 1, pos: [-7 * sc, -8 * sc, 18.6 * sc] }),
          mk({ name: '45°-Giebeldach', kind: 'roof', params: { w: 24 * sc, d: 14 * sc, h: 12 * sc, overhang: 2 }, filamentId: f2, amsSlot: 2, pos: [-7 * sc, -8 * sc, 20.6 * sc] }),
          mk({ name: 'Mini-Plissee-Vase (0,08 mm Check)', kind: 'vase', params: { h: 24 * sc, radius: 8.5 * sc, flutes: 14, twist: 32, silhouette: 'amphora' }, filamentId: f3, amsSlot: 3, pos: [17 * sc, -4 * sc, 4.6 * sc] }),
          mk({ name: 'Rohr-Rundheitstest Ø12', kind: 'tube', params: { diameter: 12 * sc, wall: 1.8, h: 10 * sc, segs: 40 }, filamentId: f1, amsSlot: 1, pos: [-17 * sc, 9 * sc, 4.6 * sc] }),
          mk({ name: 'Stringing-Kegel', kind: 'cone', params: { diameter: 6 * sc, h: 16 * sc, segs: 24 }, filamentId: f2, amsSlot: 2, pos: [3 * sc, 9 * sc, 4.6 * sc] }),
          mk({ name: 'Prägung „J3D“', kind: 'text3d', params: { text: 'J3D', font: 'helvetiker_bold', size: 5.8 * sc, depth: 1.1, bevel: 0.12, arcRadius: 0, standing: false }, filamentId: f1, amsSlot: 1, pos: [0, 14 * sc, 4.7 * sc] }),
        ],
      };
  }
}
