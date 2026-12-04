import type { Question } from '../types';
import {
  ANIMALS_METRICS_DATA,
  ATHLETES_DATA,
  BARAKI_SITUATIONS,
  BEERS_DATA,
  BELGIAN_BD_DATA,
  BELGIAN_COMMUNES_DATA,
  CHEMICAL_ELEMENTS_DATA,
  CRUDE_BEAUF_COMPLETIONS,
  CULT_QUOTES_DATA,
  FALSE_MYTHS_FACTS,
  FOOD_ITEMS_DATA,
  FOOTBALL_CLUBS_DATA,
  GAMES_CHRONO_DATA,
  HISTORICAL_EVENTS_DATA,
  MOVIES_DATA,
  NON_BELGIAN_WORDS,
  REAL_BELGIAN_WORDS,
  SONGS_DATA,
  SPORT_MILESTONES_DATA,
  TRUE_INSOLITE_FACTS,
  WORLD_COUNTRIES_DATA,
} from './massiveData';

/**
 * Deterministic PRNG (Mulberry32) so the 26,000+ catalog is 100% reproducible
 * on every server restart, ensuring stable IDs for the 3,000-question history.
 */
function createSeededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s += 0x6d2b79f5;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickDistinctIndices(
  rng: () => number,
  poolLength: number,
  count: number,
  forbiddenIndex = -1
): number[] {
  const chosen: number[] = [];
  let guard = 0;
  while (chosen.length < count && guard < poolLength * 6) {
    guard++;
    const idx = Math.floor(rng() * poolLength);
    if (idx !== forbiddenIndex && !chosen.includes(idx)) {
      chosen.push(idx);
    }
  }
  return chosen;
}

function toRoman(num: number): string {
  const pairs: Array<[number, string]> = [
    [1000, 'M'],
    [900, 'CM'],
    [500, 'D'],
    [400, 'CD'],
    [100, 'C'],
    [90, 'XC'],
    [50, 'L'],
    [40, 'XL'],
    [10, 'X'],
    [9, 'IX'],
    [5, 'V'],
    [4, 'IV'],
    [1, 'I'],
  ];
  let n = num;
  let out = '';
  for (const [val, sym] of pairs) {
    while (n >= val) {
      out += sym;
      n -= val;
    }
  }
  return out;
}

function ensureValidOptions(opts: string[]): boolean {
  return (
    opts.length >= 2 &&
    opts.length <= 4 &&
    new Set(opts).size === opts.length &&
    opts.every((o) => o.trim().length > 0)
  );
}

export function generateMassiveQuestions(): Question[] {
  const rng = createSeededRng(20250721); // Belgian National Day seed
  const out: Question[] = [];
  let seq = 1;

  const pushQ = (q: Omit<Question, 'id'>) => {
    if (!ensureValidOptions(q.options)) return;
    out.push({
      ...q,
      id: `mg-${q.category}-${q.subType ?? 'gen'}-${seq++}`,
    });
  };

  // ============================================================================
  // 1. APERO & FRITERIE (~4,000 questions)
  // ============================================================================
  {
    const beers = BEERS_DATA;
    // 1a. Strongest beer (950)
    const seenMax = new Set<string>();
    let countMax = 0;
    let guard = 0;
    while (countMax < 950 && guard < 40000) {
      guard++;
      const indices = pickDistinctIndices(rng, beers.length, 4);
      if (indices.length < 4) continue;
      const quartet = indices.map((i) => beers[i]).sort((a, b) => b.abv - a.abv);
      if (quartet[0].abv - quartet[1].abv < 0.8) continue;
      const key = quartet.map((b) => b.name).sort().join('|');
      if (seenMax.has(key)) continue;
      seenMax.add(key);
      countMax++;
      pushQ({
        category: 'apero',
        subType: 'beer-abv-max',
        prompt: 'Parmi ces 4 bières, laquelle affiche le degré d’alcool le plus élevé ?',
        options: [quartet[0].name, quartet[1].name, quartet[2].name, quartet[3].name],
        correctIndex: 0,
        punchline: `${quartet[0].name} tape à ${quartet[0].abv.toString().replace('.', ',')}° (${quartet[0].style}), devant ${quartet[1].name} (${quartet[1].abv.toString().replace('.', ',')}°).`,
      });
    }

    // 1b. Lightest beer (950)
    const seenMin = new Set<string>();
    let countMin = 0;
    guard = 0;
    while (countMin < 950 && guard < 40000) {
      guard++;
      const indices = pickDistinctIndices(rng, beers.length, 4);
      if (indices.length < 4) continue;
      const quartet = indices.map((i) => beers[i]).sort((a, b) => a.abv - b.abv);
      if (quartet[1].abv - quartet[0].abv < 0.8) continue;
      const key = quartet.map((b) => b.name).sort().join('|');
      if (seenMin.has(key)) continue;
      seenMin.add(key);
      countMin++;
      pushQ({
        category: 'apero',
        subType: 'beer-abv-min',
        prompt: 'Laquelle de ces 4 bières est la moins alcoolisée ?',
        options: [quartet[0].name, quartet[1].name, quartet[2].name, quartet[3].name],
        correctIndex: 0,
        punchline: `${quartet[0].name} ne titre qu’à ${quartet[0].abv.toString().replace('.', ',')}° (${quartet[0].style}), contre ${quartet[1].abv.toString().replace('.', ',')}° minimum pour les autres.`,
      });
    }

    // 1c. Authentic Trappist beer (700)
    const trappists = beers.filter((b) => b.trappist);
    const nonTrappists = beers.filter((b) => !b.trappist);
    const seenTrap = new Set<string>();
    let countTrap = 0;
    guard = 0;
    while (countTrap < 700 && guard < 30000) {
      guard++;
      const w = trappists[Math.floor(rng() * trappists.length)];
      const dIdx = pickDistinctIndices(rng, nonTrappists.length, 3);
      if (dIdx.length < 3) continue;
      const d = dIdx.map((i) => nonTrappists[i]);
      const key = [w.name, ...d.map((x) => x.name)].sort().join('|');
      if (seenTrap.has(key)) continue;
      seenTrap.add(key);
      countTrap++;
      pushQ({
        category: 'apero',
        subType: 'beer-trappist',
        prompt: 'Laquelle de ces 4 bières porte le label officiel « Authentic Trappist Product » ?',
        options: [w.name, d[0].name, d[1].name, d[2].name],
        correctIndex: 0,
        punchline: `${w.name} (${w.origin}) est brassée au sein d’une abbaye trappiste sous contrôle des moines.`,
      });
    }

    // 1d. Non-trappist trap (500)
    const seenNonTrap = new Set<string>();
    let countNonTrap = 0;
    guard = 0;
    while (countNonTrap < 500 && guard < 30000) {
      guard++;
      const w = nonTrappists[Math.floor(rng() * nonTrappists.length)];
      const dIdx = pickDistinctIndices(rng, trappists.length, 3);
      if (dIdx.length < 3) continue;
      const d = dIdx.map((i) => trappists[i]);
      const key = [w.name, ...d.map((x) => x.name)].sort().join('|');
      if (seenNonTrap.has(key)) continue;
      seenNonTrap.add(key);
      countNonTrap++;
      pushQ({
        category: 'apero',
        subType: 'beer-non-trappist',
        prompt: 'Laquelle de ces 4 bières n’est PAS une bière trappiste ?',
        options: [w.name, d[0].name, d[1].name, d[2].name],
        correctIndex: 0,
        punchline: `${w.name} (${w.style}) n’a pas le label trappiste, contrairement aux trois autres brassées sous contrôle monastique !`,
      });
    }

    // 1e. Belgian food vs foreign food (450 + 450)
    const belgianFood = FOOD_ITEMS_DATA.filter((f) => f.belgian);
    const foreignFood = FOOD_ITEMS_DATA.filter((f) => !f.belgian);
    const seenBeFood = new Set<string>();
    let cBeFood = 0;
    guard = 0;
    while (cBeFood < 450 && guard < 25000) {
      guard++;
      const w = belgianFood[Math.floor(rng() * belgianFood.length)];
      const dIdx = pickDistinctIndices(rng, foreignFood.length, 3);
      const d = dIdx.map((i) => foreignFood[i]);
      const key = [w.name, ...d.map((x) => x.name)].sort().join('|');
      if (seenBeFood.has(key)) continue;
      seenBeFood.add(key);
      cBeFood++;
      pushQ({
        category: 'apero',
        subType: 'food-belgian-set',
        prompt: 'Lequel de ces 4 mets, sauces ou douceurs est une spécialité typiquement belge ?',
        options: [w.name, d[0].name, d[1].name, d[2].name],
        correctIndex: 0,
        punchline: `${w.name} (${w.origin}) ! ${w.note}`,
      });
    }

    const seenForFood = new Set<string>();
    let cForFood = 0;
    guard = 0;
    while (cForFood < 450 && guard < 25000) {
      guard++;
      const w = foreignFood[Math.floor(rng() * foreignFood.length)];
      const dIdx = pickDistinctIndices(rng, belgianFood.length, 3);
      const d = dIdx.map((i) => belgianFood[i]);
      const key = [w.name, ...d.map((x) => x.name)].sort().join('|');
      if (seenForFood.has(key)) continue;
      seenForFood.add(key);
      cForFood++;
      pushQ({
        category: 'apero',
        subType: 'food-foreign-set',
        prompt: 'Lequel de ces 4 plats ou spécialités n’est PAS originaire de Belgique ?',
        options: [w.name, d[0].name, d[1].name, d[2].name],
        correctIndex: 0,
        punchline: `${w.name} vient de : ${w.origin}. ${w.note}`,
      });
    }

    // 1f. Beer & Apéro Binary Duels (Trappiste vs Abbaye + Friterie origine)
    const abbeyAndTrappistTests = beers.filter(
      (b) => b.trappist || b.style.toLowerCase().includes('abbaye')
    );
    for (let i = 0; i < abbeyAndTrappistTests.length; i++) {
      const b = abbeyAndTrappistTests[i];
      pushQ({
        category: 'apero',
        subType: 'beer-binary',
        difficulty: b.trappist ? 'moyen' : 'facile',
        prompt: `La « ${b.name} » (${b.origin}) : vraie trappiste ou simple bière d’abbaye ?`,
        options: ['Vraie trappiste authentique', 'Bière d’abbaye (non trappiste)'],
        correctIndex: b.trappist ? 0 : 1,
        punchline: b.trappist
          ? `Oui ! ${b.name} (${b.abv.toString().replace('.', ',')}°) porte le label Authentic Trappist Product.`
          : `Piège classique : ${b.name} est une bière d’abbaye commerciale, pas brassée par des moines trappistes !`,
      });
    }
    const binaryAperoPairs: Array<{ a: string; b: string; winnerFirst: boolean; prompt: string; punch: string; diff: 'facile' | 'moyen' }> = [
      { a: 'Bush Caractère (12°)', b: 'Rochefort 10 (11,3°)', winnerFirst: true, prompt: 'Laquelle affiche le degré d’alcool le plus fort ?', punch: 'La Bush Caractère monte à 12° contre 11,3° pour la Rochefort 10 !', diff: 'moyen' },
      { a: 'Orval', b: 'Leffe Blonde', winnerFirst: true, prompt: 'Laquelle est brassée dans une abbaye trappiste active ?', punch: 'Orval est trappiste ; Leffe est brassée par AB InBev !', diff: 'facile' },
      { a: 'Sauce andalouse', b: 'Sauce guacamole', winnerFirst: true, prompt: 'Laquelle a été inventée en Belgique ?', punch: 'La sauce andalouse est 100 % belge malgré son nom !', diff: 'facile' },
      { a: 'Gaufre de Liège', b: 'Gaufre de Bruxelles', winnerFirst: true, prompt: 'Laquelle contient de gros grains de sucre perlé caramélisé ?', punch: 'La gaufre de Liège ! Celle de Bruxelles est rectangulaire et légère.', diff: 'facile' },
      { a: 'Cara Pils', b: 'Jupiler', winnerFirst: false, prompt: 'Laquelle titre le plus fort (4,4° vs 5,2°) ?', punch: 'Jupiler (5,2°) devance la légendaire Cara Pils (4,4°) !', diff: 'facile' },
      { a: 'Paix Dieu', b: 'Triple Karmeliet', winnerFirst: true, prompt: 'Laquelle est brassée uniquement lors de la pleine lune ?', punch: 'La Paix Dieu à 10° en Hainaut !', diff: 'moyen' },
    ];
    for (const bp of binaryAperoPairs) {
      pushQ({
        category: 'apero',
        subType: 'beer-binary',
        difficulty: bp.diff,
        prompt: bp.prompt,
        options: [bp.a.replace(/\s*\([^)]*\)/g, ''), bp.b.replace(/\s*\([^)]*\)/g, '')],
        correctIndex: bp.winnerFirst ? 0 : 1,
        punchline: bp.punch,
      });
    }
  }

  // ============================================================================
  // 2. HISTOIRE & GÉO BELGE (~3,700 questions)
  // ============================================================================
  {
    const events = HISTORICAL_EVENTS_DATA;
    // 2a. Earliest historical event (1000)
    const seenFirst = new Set<string>();
    let cFirst = 0;
    let guard = 0;
    while (cFirst < 1000 && guard < 40000) {
      guard++;
      const idx = pickDistinctIndices(rng, events.length, 4);
      const q = idx.map((i) => events[i]).sort((a, b) => a.year - b.year);
      if (q[1].year - q[0].year < 2) continue;
      const key = q.map((e) => e.year).sort().join('|');
      if (seenFirst.has(key)) continue;
      seenFirst.add(key);
      cFirst++;
      pushQ({
        category: 'histoire_geo',
        subType: 'hist-chrono-first',
        prompt: 'Parmi ces 4 événements historiques, lequel s’est produit EN PREMIER ?',
        options: [q[0].label, q[1].label, q[2].label, q[3].label],
        correctIndex: 0,
        punchline: `Chronologie : ${q[0].label} (${q[0].year}), puis ${q[1].year}, ${q[2].year} et ${q[3].year}.`,
      });
    }

    // 2b. Latest historical event (1000)
    const seenLast = new Set<string>();
    let cLast = 0;
    guard = 0;
    while (cLast < 1000 && guard < 40000) {
      guard++;
      const idx = pickDistinctIndices(rng, events.length, 4);
      const q = idx.map((i) => events[i]).sort((a, b) => b.year - a.year);
      if (q[0].year - q[1].year < 2) continue;
      const key = q.map((e) => e.year).sort().join('|');
      if (seenLast.has(key)) continue;
      seenLast.add(key);
      cLast++;
      pushQ({
        category: 'histoire_geo',
        subType: 'hist-chrono-last',
        prompt: 'Parmi ces 4 événements historiques, lequel est le PLUS RÉCENT ?',
        options: [q[0].label, q[1].label, q[2].label, q[3].label],
        correctIndex: 0,
        punchline: `${q[0].label} date de ${q[0].year}, le plus récent des quatre !`,
      });
    }

    // 2c. Belgian communes -> province (600) & province -> commune (600)
    const communes = BELGIAN_COMMUNES_DATA;
    const allProvinces = Array.from(new Set(communes.map((c) => c.province)));

    const seenComProv = new Set<string>();
    let cComProv = 0;
    guard = 0;
    while (cComProv < 600 && guard < 30000) {
      guard++;
      const target = communes[Math.floor(rng() * communes.length)];
      const otherProvs = allProvinces.filter((p) => p !== target.province);
      const dIdx = pickDistinctIndices(rng, otherProvs.length, 3);
      const distractors = dIdx.map((i) => otherProvs[i]);
      const key = `${target.name}|${[...distractors].sort().join(',')}`;
      if (seenComProv.has(key)) continue;
      seenComProv.add(key);
      cComProv++;
      pushQ({
        category: 'histoire_geo',
        subType: 'be-commune-prov',
        prompt: `Dans quelle province (ou région-capitale) de Belgique se situe « ${target.name} » ?`,
        options: [target.province, distractors[0], distractors[1], distractors[2]],
        correctIndex: 0,
        punchline: `${target.name} (${target.zip}) fait partie de : ${target.province} (${target.region}).`,
      });
    }

    const seenProvCom = new Set<string>();
    let cProvCom = 0;
    guard = 0;
    while (cProvCom < 600 && guard < 30000) {
      guard++;
      const prov = allProvinces[Math.floor(rng() * allProvinces.length)];
      const inProv = communes.filter((c) => c.province === prov);
      const outProv = communes.filter((c) => c.province !== prov);
      const w = inProv[Math.floor(rng() * inProv.length)];
      const dIdx = pickDistinctIndices(rng, outProv.length, 3);
      const d = dIdx.map((i) => outProv[i]);
      const key = `${prov}|${[w.name, ...d.map((x) => x.name)].sort().join(',')}`;
      if (seenProvCom.has(key)) continue;
      seenProvCom.add(key);
      cProvCom++;
      pushQ({
        category: 'histoire_geo',
        subType: 'be-prov-find-commune',
        prompt: `Laquelle de ces 4 communes belges se situe dans l’entité « ${prov} » ?`,
        options: [w.name, d[0].name, d[1].name, d[2].name],
        correctIndex: 0,
        punchline: `${w.name} (${w.zip}) se trouve bien en ${prov} !`,
      });
    }

    // 2d. Belgian regions (400)
    const regions: Array<'Wallonie' | 'Flandre' | 'Bruxelles'> = [
      'Wallonie',
      'Flandre',
      'Bruxelles',
    ];
    const seenReg = new Set<string>();
    let cReg = 0;
    guard = 0;
    while (cReg < 400 && guard < 20000) {
      guard++;
      const reg = regions[Math.floor(rng() * regions.length)];
      const inReg = communes.filter((c) => c.region === reg);
      const outReg = communes.filter((c) => c.region !== reg);
      const w = inReg[Math.floor(rng() * inReg.length)];
      const dIdx = pickDistinctIndices(rng, outReg.length, 3);
      const d = dIdx.map((i) => outReg[i]);
      const regLabel =
        reg === 'Bruxelles' ? 'Région de Bruxelles-Capitale' : reg;
      const key = `${reg}|${[w.name, ...d.map((x) => x.name)].sort().join(',')}`;
      if (seenReg.has(key)) continue;
      seenReg.add(key);
      cReg++;
      pushQ({
        category: 'histoire_geo',
        subType: 'be-commune-region',
        prompt: `Laquelle de ces 4 communes se situe en ${regLabel} ?`,
        options: [w.name, d[0].name, d[1].name, d[2].name],
        correctIndex: 0,
        punchline: `${w.name} (${w.province}) est bien en ${regLabel} !`,
      });
    }

    // 2e. Belgian zip codes (all 97 communes)
    const distinctZips = Array.from(new Set(communes.map((c) => c.zip)));
    for (const c of communes) {
      const otherZips = distinctZips.filter((z) => z !== c.zip);
      const dIdx = pickDistinctIndices(rng, otherZips.length, 3);
      const d = dIdx.map((i) => otherZips[i]);
      pushQ({
        category: 'histoire_geo',
        subType: 'be-commune-zip',
        prompt: `Quel est le code postal principal de « ${c.name} » ?`,
        options: [c.zip, d[0], d[1], d[2]],
        correctIndex: 0,
        punchline: `${c.zip} pour ${c.name} (${c.province}).`,
      });
    }
  }

  // ============================================================================
  // 3. CULTURE GÉNÉRALE & PIÈGES (~3,800 questions)
  // ============================================================================
  {
    const countries = WORLD_COUNTRIES_DATA;
    const continents: Array<'Europe' | 'Amériques' | 'Afrique' | 'Asie' | 'Océanie'> = [
      'Europe',
      'Amériques',
      'Afrique',
      'Asie',
    ];

    // 3a. Country -> Continent (800)
    const seenCont = new Set<string>();
    let cCont = 0;
    let guard = 0;
    while (cCont < 800 && guard < 35000) {
      guard++;
      const cont = continents[Math.floor(rng() * continents.length)];
      const inCont = countries.filter((c) => c.continent === cont);
      const outCont = countries.filter((c) => c.continent !== cont);
      const w = inCont[Math.floor(rng() * inCont.length)];
      const dIdx = pickDistinctIndices(rng, outCont.length, 3);
      const d = dIdx.map((i) => outCont[i]);
      const key = `${cont}|${[w.name, ...d.map((x) => x.name)].sort().join(',')}`;
      if (seenCont.has(key)) continue;
      seenCont.add(key);
      cCont++;
      pushQ({
        category: 'culture_g',
        subType: 'geo-cont-country',
        prompt: `Lequel de ces 4 pays se situe sur le continent : ${cont} ?`,
        options: [w.name, d[0].name, d[1].name, d[2].name],
        correctIndex: 0,
        punchline: `${w.name} (capitale : ${w.capital}) est bien situé en ${cont}.`,
      });
    }

    // 3b. World Capitals with varied distractor triplets (9 per country = ~819)
    const seenCap = new Set<string>();
    for (let ci = 0; ci < countries.length; ci++) {
      const target = countries[ci];
      for (let v = 0; v < 9; v++) {
        const dIdx = pickDistinctIndices(rng, countries.length, 3, ci);
        const d = dIdx.map((i) => countries[i].capital);
        const key = `${target.name}|${[...d].sort().join(',')}`;
        if (seenCap.has(key)) continue;
        seenCap.add(key);
        pushQ({
          category: 'culture_g',
          subType: 'geo-cont-cap',
          prompt: `Quelle est la capitale du pays « ${target.name} » ?`,
          options: [target.capital, d[0], d[1], d[2]],
          correctIndex: 0,
          punchline: `${target.capital} est la capitale de ${target.name} (${target.continent}).`,
        });
      }
    }

    // 3c. Eurozone traps (500)
    const euroCountries = countries.filter((c) => c.inEurozone);
    const nonEuroEurope = countries.filter(
      (c) => c.continent === 'Europe' && !c.inEurozone
    );
    const seenEuro = new Set<string>();
    let cEuro = 0;
    guard = 0;
    while (cEuro < 500 && guard < 25000) {
      guard++;
      const askUsesEuro = cEuro % 2 === 0;
      if (askUsesEuro) {
        const w = euroCountries[Math.floor(rng() * euroCountries.length)];
        const dIdx = pickDistinctIndices(rng, nonEuroEurope.length, 3);
        const d = dIdx.map((i) => nonEuroEurope[i]);
        const key = `Y|${w.name}|${d.map((x) => x.name).sort().join(',')}`;
        if (seenEuro.has(key)) continue;
        seenEuro.add(key);
        cEuro++;
        pushQ({
          category: 'culture_g',
          subType: 'geo-eurozone',
          prompt: 'Lequel de ces 4 pays européens utilise officiellement l’euro (€) comme monnaie ?',
          options: [w.name, d[0].name, d[1].name, d[2].name],
          correctIndex: 0,
          punchline: `${w.name} fait partie de la zone euro, contrairement aux trois autres pays !`,
        });
      } else {
        const w = nonEuroEurope[Math.floor(rng() * nonEuroEurope.length)];
        const dIdx = pickDistinctIndices(rng, euroCountries.length, 3);
        const d = dIdx.map((i) => euroCountries[i]);
        const key = `N|${w.name}|${d.map((x) => x.name).sort().join(',')}`;
        if (seenEuro.has(key)) continue;
        seenEuro.add(key);
        cEuro++;
        pushQ({
          category: 'culture_g',
          subType: 'geo-eurozone',
          prompt: 'Lequel de ces 4 pays européens n’utilise PAS l’euro (€) comme monnaie officielle ?',
          options: [w.name, d[0].name, d[1].name, d[2].name],
          correctIndex: 0,
          punchline: `${w.name} conserve sa monnaie nationale !`,
        });
      }
    }

    // 3d. Chemical elements atomic number high & low (400 + 400)
    const elems = CHEMICAL_ELEMENTS_DATA;
    const seenElH = new Set<string>();
    let cElH = 0;
    guard = 0;
    while (cElH < 400 && guard < 20000) {
      guard++;
      const idx = pickDistinctIndices(rng, elems.length, 4);
      const q = idx.map((i) => elems[i]).sort((a, b) => b.atomic - a.atomic);
      const key = q.map((e) => e.symbol).sort().join('|');
      if (seenElH.has(key)) continue;
      seenElH.add(key);
      cElH++;
      pushQ({
        category: 'culture_g',
        subType: 'sci-elem-high',
        prompt: 'Parmi ces 4 éléments chimiques, lequel possède le numéro atomique le plus élevé ?',
        options: [
          `${q[0].name} (${q[0].symbol})`,
          `${q[1].name} (${q[1].symbol})`,
          `${q[2].name} (${q[2].symbol})`,
          `${q[3].name} (${q[3].symbol})`,
        ],
        correctIndex: 0,
        punchline: `${q[0].name} porte le n°${q[0].atomic} dans le tableau de Mendeleïev.`,
      });
    }

    const seenElL = new Set<string>();
    let cElL = 0;
    guard = 0;
    while (cElL < 400 && guard < 20000) {
      guard++;
      const idx = pickDistinctIndices(rng, elems.length, 4);
      const q = idx.map((i) => elems[i]).sort((a, b) => a.atomic - b.atomic);
      const key = q.map((e) => e.symbol).sort().join('|');
      if (seenElL.has(key)) continue;
      seenElL.add(key);
      cElL++;
      pushQ({
        category: 'culture_g',
        subType: 'sci-elem-low',
        prompt: 'Parmi ces 4 éléments chimiques, lequel est le plus léger (numéro atomique le plus bas) ?',
        options: [
          `${q[0].name} (${q[0].symbol})`,
          `${q[1].name} (${q[1].symbol})`,
          `${q[2].name} (${q[2].symbol})`,
          `${q[3].name} (${q[3].symbol})`,
        ],
        correctIndex: 0,
        punchline: `${q[0].name} a le numéro atomique ${q[0].atomic}.`,
      });
    }

    // 3e. Roman numerals (450)
    const seenRoman = new Set<number>();
    let cRom = 0;
    guard = 0;
    while (cRom < 450 && guard < 10000) {
      guard++;
      const target = 14 + Math.floor(rng() * 1950);
      if (seenRoman.has(target)) continue;
      seenRoman.add(target);
      const d1 = target + (rng() < 0.5 ? 10 : -10);
      const d2 = target + (rng() < 0.5 ? 50 : 100);
      const d3 = Math.max(4, target + (rng() < 0.5 ? -2 : 4));
      if (new Set([target, d1, d2, d3]).size < 4) continue;
      cRom++;
      if (cRom % 2 === 0) {
        pushQ({
          category: 'culture_g',
          subType: 'roman-numeral',
          prompt: `À quel nombre arabe correspond le chiffre romain « ${toRoman(target)} » ?`,
          options: [String(target), String(d1), String(d2), String(d3)],
          correctIndex: 0,
          punchline: `${toRoman(target)} = ${target} !`,
        });
      } else {
        pushQ({
          category: 'culture_g',
          subType: 'roman-numeral',
          prompt: `Comment s’écrit le nombre ${target} en chiffres romains ?`,
          options: [toRoman(target), toRoman(d1), toRoman(d2), toRoman(d3)],
          correctIndex: 0,
          punchline: `${target} s’écrit ${toRoman(target)} en notation romaine.`,
        });
      }
    }

    // 3f. Table bill / apéro mental math traps (450)
    const seenCalc = new Set<string>();
    let cCalc = 0;
    guard = 0;
    while (cCalc < 450 && guard < 15000) {
      guard++;
      const rounds = 2 + Math.floor(rng() * 6);
      const beersPerRound = 3 + Math.floor(rng() * 10);
      const unitEuro = 2 + Math.floor(rng() * 5); // 2..6
      const snack = 5 + Math.floor(rng() * 15);
      const key = `${rounds}-${beersPerRound}-${unitEuro}-${snack}`;
      if (seenCalc.has(key)) continue;
      seenCalc.add(key);

      const total = rounds * beersPerRound * unitEuro + snack;
      const d1 = total + unitEuro * 2;
      const d2 = total - beersPerRound;
      const d3 = total + snack;
      if (new Set([total, d1, d2, d3]).size < 4 || d2 <= 0) continue;
      cCalc++;
      pushQ({
        category: 'culture_g',
        subType: 'calc-apero',
        prompt: `Calcul d’apéro express : ${rounds} tournées de ${beersPerRound} pintes à ${unitEuro} € l’unité, plus ${snack} € de planche apéro. Quel est le total ?`,
        options: [`${total} €`, `${d1} €`, `${d2} €`, `${d3} €`],
        correctIndex: 0,
        punchline: `${rounds} × ${beersPerRound} × ${unitEuro} + ${snack} = ${total} €. Qui sort sa carte Bancontact ?`,
      });
    }
  }

  // ============================================================================
  // 4. PHRASES DE BEAUF, BARAKI & COMPTOIR (~3,650 questions)
  // ============================================================================
  {
    const realBe = REAL_BELGIAN_WORDS;
    const nonBe = NON_BELGIAN_WORDS;

    // 4a. Crude / raunchy Belgian beauf phrase completions (2,150)
    const crudes = CRUDE_BEAUF_COMPLETIONS;
    const seenCrude = new Set<string>();
    let cCrude = 0;
    let guard = 0;
    while (cCrude < 2150 && guard < 70000) {
      guard++;
      const wIdx = Math.floor(rng() * crudes.length);
      const w = crudes[wIdx];
      const dIdx = pickDistinctIndices(rng, crudes.length, 3, wIdx);
      const d = dIdx.map((i) => crudes[i].end);
      const key = `${wIdx}|${[...d].sort().join(',')}`;
      if (seenCrude.has(key)) continue;
      seenCrude.add(key);
      cCrude++;
      pushQ({
        category: 'beauf',
        subType: 'beauf-crude-punchline',
        prompt: `Complète : « ${w.start}... »`,
        options: [w.end, d[0], d[1], d[2]],
        correctIndex: 0,
        punchline: w.punchline,
      });
    }

    // 4b. Baraki & kermesse situation completions (850)
    const barakis = BARAKI_SITUATIONS;
    const seenBaraki = new Set<string>();
    let cBaraki = 0;
    guard = 0;
    while (cBaraki < 850 && guard < 35000) {
      guard++;
      const wIdx = Math.floor(rng() * barakis.length);
      const w = barakis[wIdx];
      const dIdx = pickDistinctIndices(rng, barakis.length, 3, wIdx);
      const d = dIdx.map((i) => barakis[i].reflex);
      const key = `${wIdx}|${[...d].sort().join(',')}`;
      if (seenBaraki.has(key)) continue;
      seenBaraki.add(key);
      cBaraki++;
      pushQ({
        category: 'beauf',
        subType: 'beauf-baraki-reflex',
        prompt: `Quand ${w.situation}, réflexe certifié :`,
        options: [w.reflex, d[0], d[1], d[2]],
        correctIndex: 0,
        punchline: w.punchline,
      });
    }

    // 4c. Belgian expression meaning (250)
    const seenMeaning = new Set<string>();
    let cMean = 0;
    guard = 0;
    while (cMean < 250 && guard < 15000) {
      guard++;
      const wIdx = Math.floor(rng() * realBe.length);
      const w = realBe[wIdx];
      const dIdx = pickDistinctIndices(rng, realBe.length, 3, wIdx);
      const d = dIdx.map((i) => realBe[i].meaning);
      const key = `${w.word}|${[...d].sort().join(',')}`;
      if (seenMeaning.has(key)) continue;
      seenMeaning.add(key);
      cMean++;
      pushQ({
        category: 'beauf',
        subType: 'beauf-meaning-set',
        prompt: `En belge, que signifie « ${w.word} » ?`,
        options: [w.meaning, d[0], d[1], d[2]],
        correctIndex: 0,
        punchline: `« ${w.word} » = ${w.meaning}.`,
      });
    }

    // 4d. Spot the authentic Belgian word (200)
    const seenRealBe = new Set<string>();
    let cRealBe = 0;
    guard = 0;
    while (cRealBe < 200 && guard < 15000) {
      guard++;
      const w = realBe[Math.floor(rng() * realBe.length)];
      const dIdx = pickDistinctIndices(rng, nonBe.length, 3);
      const d = dIdx.map((i) => nonBe[i].replace(/\s*\([^)]*\)/g, '').trim());
      const key = `${w.word}|${[...d].sort().join(',')}`;
      if (seenRealBe.has(key)) continue;
      seenRealBe.add(key);
      cRealBe++;
      pushQ({
        category: 'beauf',
        subType: 'beauf-real-belg',
        prompt: 'Lequel est un authentique belgicisme ?',
        options: [w.word, d[0], d[1], d[2]],
        correctIndex: 0,
        punchline: `« ${w.word} » = ${w.meaning}.`,
      });
    }

    // 4e. Belgian septante / nonante / quatre-vingts counter math (200)
    const seenSept = new Set<string>();
    let cSept = 0;
    guard = 0;
    while (cSept < 200 && guard < 15000) {
      guard++;
      const use70 = cSept % 2 === 0;
      const base = use70 ? 70 : 90;
      const unit = 1 + Math.floor(rng() * 9); // 1..9
      const target = base + unit;
      const priceA = 10 + Math.floor(rng() * 35);
      const priceB = target - priceA;
      const key = `${target}-${priceA}`;
      if (seenSept.has(key) || priceB <= 5) continue;
      seenSept.add(key);
      cSept++;

      const unitWord = ['', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf'][unit];
      const baseWord = use70 ? 'septante' : 'nonante';
      const rightLabel = `${baseWord}-${unitWord} euros (${target} €)`;
      const wrong1 = `${use70 ? 'octante' : 'huitante'}-${unitWord} euros (${base === 70 ? 80 + unit : 80 + unit} €)`;
      const wrong2 = `${use70 ? 'nonante' : 'septante'}-${unitWord} euros (${use70 ? 90 + unit : 70 + unit} €)`;
      const wrong3 = `soixante-${unitWord} euros (${60 + unit} €)`;

      pushQ({
        category: 'beauf',
        subType: 'beauf-septante-nonante',
        prompt: `À la friterie belge (${priceA} € + ${priceB} €), la patronne t’annonce :`,
        options: [rightLabel, wrong1, wrong2, wrong3],
        correctIndex: 0,
        punchline: `${priceA} + ${priceB} = ${target} €, soit « ${baseWord}-${unitWord} euros ».`,
      });
    }
  }

  // ============================================================================
  // 5. POP CULTURE, CINÉ, MUSIQUE & BD BELGE (~3,750 questions)
  // ============================================================================
  {
    const movies = MOVIES_DATA;
    // 5a. Earliest movie (750)
    const seenMovFirst = new Set<string>();
    let cMovFirst = 0;
    let guard = 0;
    while (cMovFirst < 750 && guard < 35000) {
      guard++;
      const idx = pickDistinctIndices(rng, movies.length, 4);
      const q = idx.map((i) => movies[i]).sort((a, b) => a.year - b.year);
      if (new Set(q.map((m) => m.year)).size < 4) continue;
      const key = q.map((m) => m.title).sort().join('|');
      if (seenMovFirst.has(key)) continue;
      seenMovFirst.add(key);
      cMovFirst++;
      pushQ({
        category: 'pop_culture',
        subType: 'pop-movie-first',
        prompt: 'Parmi ces 4 films, lequel est sorti EN PREMIER au cinéma ?',
        options: [q[0].title, q[1].title, q[2].title, q[3].title],
        correctIndex: 0,
        punchline: `${q[0].title} (${q[0].year}, réal. ${q[0].director}) devance ${q[1].title} (${q[1].year}).`,
      });
    }

    // 5b. Latest movie (750)
    const seenMovLast = new Set<string>();
    let cMovLast = 0;
    guard = 0;
    while (cMovLast < 750 && guard < 35000) {
      guard++;
      const idx = pickDistinctIndices(rng, movies.length, 4);
      const q = idx.map((i) => movies[i]).sort((a, b) => b.year - a.year);
      if (new Set(q.map((m) => m.year)).size < 4) continue;
      const key = q.map((m) => m.title).sort().join('|');
      if (seenMovLast.has(key)) continue;
      seenMovLast.add(key);
      cMovLast++;
      pushQ({
        category: 'pop_culture',
        subType: 'pop-movie-last',
        prompt: 'Parmi ces 4 films, lequel est le PLUS RÉCENT ?',
        options: [q[0].title, q[1].title, q[2].title, q[3].title],
        correctIndex: 0,
        punchline: `${q[0].title} est sorti en ${q[0].year} (${q[0].director}).`,
      });
    }

    // 5c. Spot the Belgian movie (550) & non-Belgian movie (400)
    const beMovies = movies.filter((m) => m.belgian);
    const otherMovies = movies.filter((m) => !m.belgian);
    const seenBeMov = new Set<string>();
    let cBeMov = 0;
    guard = 0;
    while (cBeMov < 550 && guard < 25000) {
      guard++;
      const w = beMovies[Math.floor(rng() * beMovies.length)];
      const dIdx = pickDistinctIndices(rng, otherMovies.length, 3);
      const d = dIdx.map((i) => otherMovies[i]);
      const key = [w.title, ...d.map((x) => x.title)].sort().join('|');
      if (seenBeMov.has(key)) continue;
      seenBeMov.add(key);
      cBeMov++;
      pushQ({
        category: 'pop_culture',
        subType: 'pop-movie-be',
        prompt: 'Lequel de ces 4 films est un film belge (ou réalisé par un cinéaste belge) ?',
        options: [w.title, d[0].title, d[1].title, d[2].title],
        correctIndex: 0,
        punchline: `${w.title} (${w.year}), réalisé par ${w.director} !`,
      });
    }

    const seenNonBeMov = new Set<string>();
    let cNonBeMov = 0;
    guard = 0;
    while (cNonBeMov < 400 && guard < 25000) {
      guard++;
      const w = otherMovies[Math.floor(rng() * otherMovies.length)];
      const dIdx = pickDistinctIndices(rng, beMovies.length, 3);
      const d = dIdx.map((i) => beMovies[i]);
      const key = [w.title, ...d.map((x) => x.title)].sort().join('|');
      if (seenNonBeMov.has(key)) continue;
      seenNonBeMov.add(key);
      cNonBeMov++;
      pushQ({
        category: 'pop_culture',
        subType: 'pop-movie-non-be',
        prompt: 'Lequel de ces 4 films n’est PAS un film belge ?',
        options: [w.title, d[0].title, d[1].title, d[2].title],
        correctIndex: 0,
        punchline: `${w.title} (${w.director}, ${w.year}) est l’intrus face à nos pépites belges !`,
      });
    }

    // 5d. Movie director (800)
    const distinctDirectors = Array.from(new Set(movies.map((m) => m.director)));
    const seenMovDir = new Set<string>();
    let cMovDir = 0;
    guard = 0;
    while (cMovDir < 800 && guard < 30000) {
      guard++;
      const w = movies[Math.floor(rng() * movies.length)];
      const otherDirs = distinctDirectors.filter((dir) => dir !== w.director);
      const dIdx = pickDistinctIndices(rng, otherDirs.length, 3);
      const d = dIdx.map((i) => otherDirs[i]);
      const key = `${w.title}|${[...d].sort().join(',')}`;
      if (seenMovDir.has(key)) continue;
      seenMovDir.add(key);
      cMovDir++;
      pushQ({
        category: 'pop_culture',
        subType: 'pop-movie-director',
        prompt: `À quel cinéaste ou duo de réalisateurs doit-on le film « ${w.title} » (${w.year}) ?`,
        options: [w.director, d[0], d[1], d[2]],
        correctIndex: 0,
        punchline: `« ${w.title} » (${w.year}), mis en scène par ${w.director} !`,
      });
    }

    // 5e. Belgian BD authors (350)
    const bds = BELGIAN_BD_DATA;
    const seenBd = new Set<string>();
    let cBd = 0;
    guard = 0;
    while (cBd < 350 && guard < 15000) {
      guard++;
      const wIdx = Math.floor(rng() * bds.length);
      const w = bds[wIdx];
      const otherAuthors = Array.from(
        new Set(bds.filter((b) => b.author !== w.author).map((b) => b.author))
      );
      const dIdx = pickDistinctIndices(rng, otherAuthors.length, 3);
      const d = dIdx.map((i) => otherAuthors[i]);
      const key = `${w.title}|${[...d].sort().join(',')}`;
      if (seenBd.has(key)) continue;
      seenBd.add(key);
      cBd++;
      pushQ({
        category: 'pop_culture',
        subType: 'pop-bd-author',
        prompt: `À quel(s) auteur(s) du 9e art doit-on la célèbre BD belge « ${w.title} » ?`,
        options: [w.author, d[0], d[1], d[2]],
        correctIndex: 0,
        punchline: `${w.title} (${w.year}), avec ${w.hero}, créée par ${w.author} !`,
      });
    }
  }

  // ============================================================================
  // 6. SPORT, DIABLES & JEUX (~3,700 questions)
  // ============================================================================
  {
    const clubs = FOOTBALL_CLUBS_DATA;
    const beClubs = clubs.filter((c) => c.belgian);
    const foreignClubs = clubs.filter((c) => !c.belgian);

    // 6a. Belgian football club (600)
    const seenBeClub = new Set<string>();
    let cBeClub = 0;
    let guard = 0;
    while (cBeClub < 600 && guard < 25000) {
      guard++;
      const w = beClubs[Math.floor(rng() * beClubs.length)];
      const dIdx = pickDistinctIndices(rng, foreignClubs.length, 3);
      const d = dIdx.map((i) => foreignClubs[i]);
      const key = [w.name, ...d.map((x) => x.name)].sort().join('|');
      if (seenBeClub.has(key)) continue;
      seenBeClub.add(key);
      cBeClub++;
      pushQ({
        category: 'sport_jeux',
        subType: 'sport-club-be',
        prompt: 'Lequel de ces 4 clubs de football est un club belge ?',
        options: [w.name, d[0].name, d[1].name, d[2].name],
        correctIndex: 0,
        punchline: `${w.name} (${w.region ?? 'Belgique'}), membre historique du championnat belge !`,
      });
    }

    // 6b. Foreign football club trap (500)
    const seenForClub = new Set<string>();
    let cForClub = 0;
    guard = 0;
    while (cForClub < 500 && guard < 25000) {
      guard++;
      const w = foreignClubs[Math.floor(rng() * foreignClubs.length)];
      const dIdx = pickDistinctIndices(rng, beClubs.length, 3);
      const d = dIdx.map((i) => beClubs[i]);
      const key = [w.name, ...d.map((x) => x.name)].sort().join('|');
      if (seenForClub.has(key)) continue;
      seenForClub.add(key);
      cForClub++;
      pushQ({
        category: 'sport_jeux',
        subType: 'sport-club-foreign',
        prompt: 'Lequel de ces 4 clubs de football n’évolue PAS en Belgique ?',
        options: [w.name, d[0].name, d[1].name, d[2].name],
        correctIndex: 0,
        punchline: `${w.name} est un club étranger.`,
      });
    }

    // 6c. Belgian athlete (600)
    const athletes = ATHLETES_DATA;
    const beAthletes = athletes.filter((a) => a.belgian);
    const forAthletes = athletes.filter((a) => !a.belgian);

    const seenBeAth = new Set<string>();
    let cBeAth = 0;
    guard = 0;
    while (cBeAth < 600 && guard < 25000) {
      guard++;
      const w = beAthletes[Math.floor(rng() * beAthletes.length)];
      const dIdx = pickDistinctIndices(rng, forAthletes.length, 3);
      const d = dIdx.map((i) => forAthletes[i]);
      const key = [w.name, ...d.map((x) => x.name)].sort().join('|');
      if (seenBeAth.has(key)) continue;
      seenBeAth.add(key);
      cBeAth++;
      pushQ({
        category: 'sport_jeux',
        subType: 'sport-star-be',
        prompt: 'Lequel de ces 4 champions ou championnes court (ou joue) pour la Belgique ?',
        options: [w.name, d[0].name, d[1].name, d[2].name],
        correctIndex: 0,
        punchline: `${w.name} (${w.sport}) porte fièrement le drapeau noir-jaune-rouge !`,
      });
    }

    // 6d. Sport discipline match (600)
    const sportsList: Array<
      'Cyclisme' | 'Football' | 'Tennis' | 'Athlétisme' | 'Sport auto'
    > = ['Cyclisme', 'Football', 'Tennis', 'Athlétisme', 'Sport auto'];
    const seenDisc = new Set<string>();
    let cDisc = 0;
    guard = 0;
    while (cDisc < 600 && guard < 25000) {
      guard++;
      const sp = sportsList[Math.floor(rng() * sportsList.length)];
      const inSp = athletes.filter((a) => a.sport === sp);
      const outSp = athletes.filter((a) => a.sport !== sp);
      const w = inSp[Math.floor(rng() * inSp.length)];
      const dIdx = pickDistinctIndices(rng, outSp.length, 3);
      const d = dIdx.map((i) => outSp[i]);
      const key = `${sp}|${[w.name, ...d.map((x) => x.name)].sort().join(',')}`;
      if (seenDisc.has(key)) continue;
      seenDisc.add(key);
      cDisc++;
      pushQ({
        category: 'sport_jeux',
        subType: 'sport-discipline',
        prompt: `Lequel de ces 4 grands noms est célèbre dans la discipline : ${sp} ?`,
        options: [w.name, d[0].name, d[1].name, d[2].name],
        correctIndex: 0,
        punchline: `${w.name} est une légende de sa discipline (${sp}) !`,
      });
    }

    // 6e. Sport milestones earliest & latest (450 + 450)
    const milestones = SPORT_MILESTONES_DATA;
    const seenSpFirst = new Set<string>();
    let cSpFirst = 0;
    guard = 0;
    while (cSpFirst < 450 && guard < 20000) {
      guard++;
      const idx = pickDistinctIndices(rng, milestones.length, 4);
      const q = idx.map((i) => milestones[i]).sort((a, b) => a.year - b.year);
      const key = q.map((m) => m.year).sort().join('|');
      if (seenSpFirst.has(key)) continue;
      seenSpFirst.add(key);
      cSpFirst++;
      pushQ({
        category: 'sport_jeux',
        subType: 'sport-chrono-first',
        prompt: 'Parmi ces 4 dates marquantes du sport, laquelle a eu lieu EN PREMIER ?',
        options: [q[0].label, q[1].label, q[2].label, q[3].label],
        correctIndex: 0,
        punchline: `${q[0].label} date de ${q[0].year} !`,
      });
    }

    const seenSpLast = new Set<string>();
    let cSpLast = 0;
    guard = 0;
    while (cSpLast < 450 && guard < 20000) {
      guard++;
      const idx = pickDistinctIndices(rng, milestones.length, 4);
      const q = idx.map((i) => milestones[i]).sort((a, b) => b.year - a.year);
      const key = q.map((m) => m.year).sort().join('|');
      if (seenSpLast.has(key)) continue;
      seenSpLast.add(key);
      cSpLast++;
      pushQ({
        category: 'sport_jeux',
        subType: 'sport-chrono-last',
        prompt: 'Parmi ces 4 grands moments sportifs, lequel est le PLUS RÉCENT ?',
        options: [q[0].label, q[1].label, q[2].label, q[3].label],
        correctIndex: 0,
        punchline: `${q[0].label} remonte à ${q[0].year}.`,
      });
    }

    // 6f. Games chronology (250 + 250)
    const games = GAMES_CHRONO_DATA;
    const seenGFirst = new Set<string>();
    let cGFirst = 0;
    guard = 0;
    while (cGFirst < 250 && guard < 15000) {
      guard++;
      const idx = pickDistinctIndices(rng, games.length, 4);
      const q = idx.map((i) => games[i]).sort((a, b) => a.year - b.year);
      const key = q.map((g) => g.year).sort().join('|');
      if (seenGFirst.has(key)) continue;
      seenGFirst.add(key);
      cGFirst++;
      pushQ({
        category: 'sport_jeux',
        subType: 'sport-game-first',
        prompt: 'Parmi ces 4 jeux de société ou jeux vidéo cultes, lequel est sorti EN PREMIER ?',
        options: [q[0].label, q[1].label, q[2].label, q[3].label],
        correctIndex: 0,
        punchline: `${q[0].label} a vu le jour en ${q[0].year} !`,
      });
    }

    const seenGLast = new Set<string>();
    let cGLast = 0;
    guard = 0;
    while (cGLast < 250 && guard < 15000) {
      guard++;
      const idx = pickDistinctIndices(rng, games.length, 4);
      const q = idx.map((i) => games[i]).sort((a, b) => b.year - a.year);
      const key = q.map((g) => g.year).sort().join('|');
      if (seenGLast.has(key)) continue;
      seenGLast.add(key);
      cGLast++;
      pushQ({
        category: 'sport_jeux',
        subType: 'sport-game-last',
        prompt: 'Parmi ces 4 jeux cultes, lequel est le PLUS RÉCENT ?',
        options: [q[0].label, q[1].label, q[2].label, q[3].label],
        correctIndex: 0,
        punchline: `${q[0].label} est sorti en ${q[0].year}.`,
      });
    }
  }

  // ============================================================================
  // 7. INSOLITE & WTF (~3,600 questions)
  // ============================================================================
  {
    const trues = TRUE_INSOLITE_FACTS;
    const myths = FALSE_MYTHS_FACTS;

    // 7a. Find the true weird fact among 3 myths (950)
    const seenTrue = new Set<string>();
    let cTrue = 0;
    let guard = 0;
    while (cTrue < 950 && guard < 40000) {
      guard++;
      const w = trues[Math.floor(rng() * trues.length)];
      const dIdx = pickDistinctIndices(rng, myths.length, 3);
      const d = dIdx.map((i) => myths[i]);
      const key = `${w.fact}|${[...d].sort().join(',')}`;
      if (seenTrue.has(key)) continue;
      seenTrue.add(key);
      cTrue++;
      pushQ({
        category: 'insolite',
        subType: 'insolite-find-true',
        prompt: 'Parmi ces 4 affirmations improbables, laquelle est 100 % VRAIE ?',
        options: [w.fact, d[0], d[1], d[2]],
        correctIndex: 0,
        punchline: `Véridique : ${w.fact}. ${w.note}`,
      });
    }

    // 7b. Spot the fake myth among 3 true facts (950)
    const seenMyth = new Set<string>();
    let cMyth = 0;
    guard = 0;
    while (cMyth < 950 && guard < 40000) {
      guard++;
      const w = myths[Math.floor(rng() * myths.length)];
      const dIdx = pickDistinctIndices(rng, trues.length, 3);
      const d = dIdx.map((i) => trues[i].fact);
      const key = `${w}|${[...d].sort().join(',')}`;
      if (seenMyth.has(key)) continue;
      seenMyth.add(key);
      cMyth++;
      pushQ({
        category: 'insolite',
        subType: 'insolite-find-false',
        prompt: 'Laquelle de ces 4 affirmations incroyables est totalement FAUSSE (une légende urbaine) ?',
        options: [w, d[0], d[1], d[2]],
        correctIndex: 0,
        punchline: `Intox ! « ${w} » est une légende urbaine tenace.`,
      });
    }

    // 7c. Fastest animal (850)
    const animals = ANIMALS_METRICS_DATA;
    const seenFast = new Set<string>();
    let cFast = 0;
    guard = 0;
    while (cFast < 850 && guard < 35000) {
      guard++;
      const idx = pickDistinctIndices(rng, animals.length, 4);
      const q = idx.map((i) => animals[i]).sort((a, b) => b.speedKmh - a.speedKmh);
      if (q[0].speedKmh - q[1].speedKmh < 8) continue;
      const key = q.map((a) => a.name).sort().join('|');
      if (seenFast.has(key)) continue;
      seenFast.add(key);
      cFast++;
      pushQ({
        category: 'insolite',
        subType: 'insolite-animal-fast',
        prompt: 'Lequel de ces 4 animaux atteint la plus grande vitesse de pointe ?',
        options: [q[0].name, q[1].name, q[2].name, q[3].name],
        correctIndex: 0,
        punchline: `${q[0].name} file jusqu’à ~${q[0].speedKmh} km/h (devant ${q[1].name} à ~${q[1].speedKmh} km/h) !`,
      });
    }

    // 7d. Longest-living animal (850)
    const seenOld = new Set<string>();
    let cOld = 0;
    guard = 0;
    while (cOld < 850 && guard < 35000) {
      guard++;
      const idx = pickDistinctIndices(rng, animals.length, 4);
      const q = idx
        .map((i) => animals[i])
        .sort((a, b) => b.lifespanYears - a.lifespanYears);
      if (q[0].lifespanYears - q[1].lifespanYears < 5) continue;
      const key = q.map((a) => a.name).sort().join('|');
      if (seenOld.has(key)) continue;
      seenOld.add(key);
      cOld++;
      pushQ({
        category: 'insolite',
        subType: 'insolite-animal-old',
        prompt: 'Lequel de ces 4 animaux possède la plus longue espérance de vie moyenne ?',
        options: [q[0].name, q[1].name, q[2].name, q[3].name],
        correctIndex: 0,
        punchline: `${q[0].name} peut vivre environ ${q[0].lifespanYears} ans, contre ~${q[1].lifespanYears} ans pour ${q[1].name}.`,
      });
    }

    // 7e. Vrai ou Faux Insolite (unique, sans parenthèses explicatives)
    for (let i = 0; i < 20 && i < trues.length; i++) {
      const t = trues[i];
      pushQ({
        category: 'insolite',
        subType: 'insolite-vf',
        difficulty: i % 3 === 0 ? 'facile' : 'moyen',
        prompt: `Vrai ou Faux : ${t.fact}.`,
        options: ['Vrai', 'Faux'],
        correctIndex: 0,
        punchline: `Vrai ! ${t.note}`,
      });
    }
    for (let i = 0; i < 20 && i < myths.length; i++) {
      const m = myths[i].replace(/\s*\([^)]*\)/g, '').trim();
      pushQ({
        category: 'insolite',
        subType: 'insolite-vf',
        difficulty: i % 2 === 0 ? 'moyen' : 'difficile',
        prompt: `Vrai ou Faux : ${m}.`,
        options: ['Vrai', 'Faux'],
        correctIndex: 1,
        punchline: `Faux ! C’est une légende urbaine bien tenace.`,
      });
    }
  }

  // ============================================================================
  // 8. RÉPLIQUES CULTES (~3,700 questions)
  // ============================================================================
  {
    const quotes = CULT_QUOTES_DATA;
    const distinctWorks = Array.from(new Set(quotes.map((q) => q.work)));
    const distinctSpeakers = Array.from(new Set(quotes.map((q) => q.speaker)));

    // 8a. Complete cult quote / reply to cult dialogue (1,800)
    const completable = quotes.filter(
      (q) => Boolean(q.completionStart && q.completionEnd)
    );
    const seenComp = new Set<string>();
    let cComp = 0;
    let guard = 0;
    while (cComp < 1800 && guard < 60000) {
      guard++;
      const wIdx = Math.floor(rng() * completable.length);
      const w = completable[wIdx];
      const dIdx = pickDistinctIndices(rng, completable.length, 3, wIdx);
      const d = dIdx.map((i) => completable[i].completionEnd!);
      const key = `${w.quote}|${[...d].sort().join(',')}`;
      if (seenComp.has(key)) continue;
      seenComp.add(key);
      cComp++;
      pushQ({
        category: 'replique_culte',
        subType: 'replique-complete',
        prompt: `Complète (${w.work}) : « ${w.completionStart}... »`,
        options: [w.completionEnd!, d[0], d[1], d[2]],
        correctIndex: 0,
        punchline: w.punchline,
      });
    }

    // 8b. Identify work from quote (750)
    const seenQWork = new Set<string>();
    let cQWork = 0;
    guard = 0;
    while (cQWork < 750 && guard < 35000) {
      guard++;
      const target = quotes[Math.floor(rng() * quotes.length)];
      const otherWorks = distinctWorks.filter((w) => w !== target.work);
      const dIdx = pickDistinctIndices(rng, otherWorks.length, 3);
      const d = dIdx.map((i) => otherWorks[i]);
      const key = `${target.quote}|${[...d].sort().join(',')}`;
      if (seenQWork.has(key)) continue;
      seenQWork.add(key);
      cQWork++;
      pushQ({
        category: 'replique_culte',
        subType: 'replique-find-work',
        prompt: `De quelle œuvre vient : ${target.quote} ?`,
        options: [target.work, d[0], d[1], d[2]],
        correctIndex: 0,
        punchline: target.punchline,
      });
    }

    // 8c. Identify speaker from quote (650)
    const seenQSpk = new Set<string>();
    let cQSpk = 0;
    guard = 0;
    while (cQSpk < 650 && guard < 35000) {
      guard++;
      const target = quotes[Math.floor(rng() * quotes.length)];
      const otherSpeakers = distinctSpeakers.filter((s) => s !== target.speaker);
      const dIdx = pickDistinctIndices(rng, otherSpeakers.length, 3);
      const d = dIdx.map((i) => otherSpeakers[i]);
      const key = `${target.quote}|${[...d].sort().join(',')}`;
      if (seenQSpk.has(key)) continue;
      seenQSpk.add(key);
      cQSpk++;
      pushQ({
        category: 'replique_culte',
        subType: 'replique-find-speaker',
        prompt: `Dans « ${target.work} », qui dit : ${target.quote} ?`,
        options: [target.speaker, d[0], d[1], d[2]],
        correctIndex: 0,
        punchline: target.punchline,
      });
    }

    // 8d. Match quote to work (500)
    const seenMatch = new Set<string>();
    let cMatch = 0;
    guard = 0;
    while (cMatch < 500 && guard < 35000) {
      guard++;
      const target = quotes[Math.floor(rng() * quotes.length)];
      const otherQuotes = quotes.filter((q) => q.work !== target.work);
      const dIdx = pickDistinctIndices(rng, otherQuotes.length, 3);
      const d = dIdx.map((i) => otherQuotes[i].quote);
      const key = `${target.work}|${target.quote}|${[...d].sort().join(',')}`;
      if (seenMatch.has(key)) continue;
      seenMatch.add(key);
      cMatch++;
      pushQ({
        category: 'replique_culte',
        subType: 'replique-match-quote',
        prompt: `Laquelle vient de « ${target.work} » ?`,
        options: [target.quote, d[0], d[1], d[2]],
        correctIndex: 0,
        punchline: target.punchline,
      });
    }
  }

  // ============================================================================
  // 9. MUSIQUE & CHANSONS (~3,850 questions)
  // ============================================================================
  {
    const songs = SONGS_DATA;
    const distinctArtists = Array.from(new Set(songs.map((s) => s.artist)));

    // 9a. Song earliest (750)
    const seenMusicFirst = new Set<string>();
    let cMusicFirst = 0;
    let guard = 0;
    while (cMusicFirst < 750 && guard < 40000) {
      guard++;
      const idx = pickDistinctIndices(rng, songs.length, 4);
      const four = idx.map((i) => songs[i]).sort((a, b) => a.year - b.year);
      if (new Set(four.map((s) => s.year)).size < 4) continue;
      const key = four.map((s) => s.title).sort().join('|');
      if (seenMusicFirst.has(key)) continue;
      seenMusicFirst.add(key);
      cMusicFirst++;
      pushQ({
        category: 'musique',
        subType: 'music-song-first',
        prompt: 'Parmi ces 4 chansons cultes, laquelle est sortie EN PREMIER ?',
        options: [
          `${four[0].title} (${four[0].artist})`,
          `${four[1].title} (${four[1].artist})`,
          `${four[2].title} (${four[2].artist})`,
          `${four[3].title} (${four[3].artist})`,
        ],
        correctIndex: 0,
        punchline: `« ${four[0].title} » de ${four[0].artist} date de ${four[0].year}, avant ${four[1].title} (${four[1].year}).`,
      });
    }

    // 9b. Song latest (750)
    const seenMusicLast = new Set<string>();
    let cMusicLast = 0;
    guard = 0;
    while (cMusicLast < 750 && guard < 40000) {
      guard++;
      const idx = pickDistinctIndices(rng, songs.length, 4);
      const four = idx.map((i) => songs[i]).sort((a, b) => b.year - a.year);
      if (new Set(four.map((s) => s.year)).size < 4) continue;
      const key = four.map((s) => s.title).sort().join('|');
      if (seenMusicLast.has(key)) continue;
      seenMusicLast.add(key);
      cMusicLast++;
      pushQ({
        category: 'musique',
        subType: 'music-song-last',
        prompt: 'Parmi ces 4 tubes, lequel est le PLUS RÉCENT ?',
        options: [
          `${four[0].title} (${four[0].artist})`,
          `${four[1].title} (${four[1].artist})`,
          `${four[2].title} (${four[2].artist})`,
          `${four[3].title} (${four[3].artist})`,
        ],
        correctIndex: 0,
        punchline: `« ${four[0].title} » (${four[0].artist}) est sorti en ${four[0].year}.`,
      });
    }

    // 9c. Who sings this hit (750)
    const seenMusicArtist = new Set<string>();
    let cMusicArtist = 0;
    guard = 0;
    while (cMusicArtist < 750 && guard < 40000) {
      guard++;
      const target = songs[Math.floor(rng() * songs.length)];
      const otherArtists = distinctArtists.filter((a) => a !== target.artist);
      const dIdx = pickDistinctIndices(rng, otherArtists.length, 3);
      const d = dIdx.map((i) => otherArtists[i]);
      const key = `${target.title}|${[...d].sort().join(',')}`;
      if (seenMusicArtist.has(key)) continue;
      seenMusicArtist.add(key);
      cMusicArtist++;
      pushQ({
        category: 'musique',
        subType: 'music-song-artist',
        prompt: `Qui chante le titre « ${target.title} » (${target.genre}) ?`,
        options: [target.artist, d[0], d[1], d[2]],
        correctIndex: 0,
        punchline: `« ${target.title} » — ${target.artist} (${target.year}) !`,
      });
    }

    // 9d. Spot the Belgian song (550)
    const beSongs = songs.filter((s) => s.belgian);
    const otherSongs = songs.filter((s) => !s.belgian);
    const seenMusicBe = new Set<string>();
    let cMusicBe = 0;
    guard = 0;
    while (cMusicBe < 550 && guard < 30000) {
      guard++;
      const w = beSongs[Math.floor(rng() * beSongs.length)];
      const dIdx = pickDistinctIndices(rng, otherSongs.length, 3);
      const d = dIdx.map((i) => otherSongs[i]);
      const key = [w.title, ...d.map((x) => x.title)].sort().join('|');
      if (seenMusicBe.has(key)) continue;
      seenMusicBe.add(key);
      cMusicBe++;
      pushQ({
        category: 'musique',
        subType: 'music-song-belgian',
        prompt: 'Lequel de ces 4 morceaux est interprété par un artiste ou groupe belge ?',
        options: [w.title, d[0].title, d[1].title, d[2].title],
        correctIndex: 0,
        punchline: `« ${w.title} » par ${w.artist} (${w.year}), fierté musicale belge !`,
      });
    }

    // 9e. Spot the non-Belgian song (500)
    const seenMusicNonBe = new Set<string>();
    let cMusicNonBe = 0;
    guard = 0;
    while (cMusicNonBe < 500 && guard < 30000) {
      guard++;
      const w = otherSongs[Math.floor(rng() * otherSongs.length)];
      const dIdx = pickDistinctIndices(rng, beSongs.length, 3);
      const d = dIdx.map((i) => beSongs[i]);
      const key = [w.title, ...d.map((x) => x.title)].sort().join('|');
      if (seenMusicNonBe.has(key)) continue;
      seenMusicNonBe.add(key);
      cMusicNonBe++;
      pushQ({
        category: 'musique',
        subType: 'music-song-non-belgian',
        prompt: 'Lequel de ces 4 titres n’est PAS chanté par un artiste belge ?',
        options: [w.title, d[0].title, d[1].title, d[2].title],
        correctIndex: 0,
        punchline: `« ${w.title} » (${w.artist}, ${w.year}) est l’intrus face aux 3 artistes belges !`,
      });
    }

    // 9f. Complete iconic lyrics (550)
    const lyricSongs = songs.filter((s) => Boolean(s.lyricStart && s.lyricEnd));
    const seenLyrics = new Set<string>();
    let cLyrics = 0;
    guard = 0;
    while (cLyrics < 550 && guard < 30000) {
      guard++;
      const wIdx = Math.floor(rng() * lyricSongs.length);
      const w = lyricSongs[wIdx];
      const dIdx = pickDistinctIndices(rng, lyricSongs.length, 3, wIdx);
      const d = dIdx.map((i) => lyricSongs[i].lyricEnd!);
      const key = `${w.title}|${[...d].sort().join(',')}`;
      if (seenLyrics.has(key)) continue;
      seenLyrics.add(key);
      cLyrics++;
      pushQ({
        category: 'musique',
        subType: 'music-lyrics-complete',
        prompt: `Complétez les paroles de « ${w.title} » (${w.artist}) : « ${w.lyricStart}... »`,
        options: [w.lyricEnd!, d[0], d[1], d[2]],
        correctIndex: 0,
        punchline: `« ${w.lyricStart} ${w.lyricEnd} » — ${w.artist} (${w.year}) !`,
      });
    }
  }

  return out;
}
