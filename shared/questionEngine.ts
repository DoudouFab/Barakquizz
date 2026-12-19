import {
  CATEGORIES_META,
  type CatalogSummary,
  type CategoryId,
  type DifficultyFilter,
  type DifficultyLevel,
  type Question,
} from './types';
import { QUESTION_BANK } from './questions';
import { generateGeoFranceWorldQuestions } from './banks/geoFranceWorld';
import { generateCultureScienceLangQuestions } from './banks/cultureScienceLang';
import { generateBeaufAndAperoQuestions } from './banks/beaufAndApero';
import { generatePopSportInsoliteQuestions } from './banks/popSportInsolite';
import { generateMoreHumorAndTriviaQuestions } from './banks/moreHumorAndTrivia';
import { generateMegaPartyPackQuestions } from './banks/megaPartyPack';
import { generateBelgiumPackQuestions } from './banks/belgiumPack';
import { generateMassiveQuestions } from './banks/massiveGenerator';
import { generateFaitsInsolitesBelgesQuestions } from './banks/faitsInsolitesBelges';
import { generateBlaguesTontonQuestions } from './banks/blaguesTonton';
import { generateQuestionsWtfQuestions } from './banks/questionsWtf';
import { generateHumourNoirQuestions } from './banks/humourNoir';
import { generateDisneyPackQuestions } from './banks/disneyPack';
import { generateLoisBelgesPackQuestions } from './banks/loisBelgesPack';
import { generateScienceFictionPackQuestions } from './banks/scienceFictionPack';
import { generateMythesLegendesPackQuestions } from './banks/mythesLegendesPack';
import { generateTrucsFillePackQuestions } from './banks/trucsFillePack';
import { generateTrucsMecPackQuestions } from './banks/trucsMecPack';
import { generateHarryPotterPackQuestions } from './banks/harryPotterPack';

const EASY_SUBTYPES = new Set<string>([
  'beauf-crude-punchline',
  'beauf-septante-nonante',
  'beauf-real-belg',
  'food-belgian-set',
  'food-foreign-set',
  'beer-trappist',
  'geo-cont-country',
  'calc-apero',
  'pop-movie-be',
  'music-song-belgian',
  'music-lyrics-complete',
  'sport-club-be',
  'sport-star-be',
  'sport-discipline',
  'insolite-find-true',
  'insolite-animal-fast',
  'replique-complete',
  'replique-find-work',
  'be-commune-region',
  'blague-papa',
  'blague-mrmme',
  'blague-comble',
  'faitdivers-find-true',
  'wtf-everyday',
  'wtf-langue',
  'wtf-word-match',
  'wtf-find-true',
  'noir-chute',
  'noir-citation',
  'noir-vf',
  'disney-lyrics',
  'disney-vf',
  'disney-binary',
  'loi-be-vf',
  'loi-be-binary',
  'wtf-vf',
  'wtf-binary',
  'sf-vf',
  'sf-binary',
  'myth-vf',
  'myth-binary',
  'faitdivers-vf',
  'insolite-vf',
  'beer-binary',
  'fille-curated',
  'fille-galere-chute',
  'fille-vf',
  'fille-binary',
  'mec-curated',
  'mec-galere-chute',
  'mec-vf',
  'mec-binary',
  'hp-vf',
  'hp-binary',
]);

const MEDIUM_SUBTYPES = new Set<string>([
  'beauf-baraki-reflex',
  'beauf-fake-belg',
  'beauf-meaning-set',
  'beer-abv-max',
  'beer-non-trappist',
  'geo-cont-cap',
  'geo-eurozone',
  'roman-numeral',
  'pop-bd-author',
  'pop-movie-non-be',
  'pop-movie-first',
  'pop-movie-director',
  'music-song-artist',
  'music-song-non-belgian',
  'music-song-first',
  'sport-club-foreign',
  'sport-chrono-first',
  'sport-game-first',
  'insolite-find-false',
  'replique-find-speaker',
  'replique-match-quote',
  'be-commune-prov',
  'hist-chrono-first',
  'faitdivers-find-false',
  'blague-pair',
  'blague-reverse',
  'wtf-word-complete',
  'wtf-find-myth',
  'noir-reverse',
  'noir-pair',
  'noir-histoire',
  'disney-villain',
  'disney-sidekick',
  'disney-hero',
  'disney-song-film',
  'disney-quote-film',
  'disney-chrono-first',
  'disney-setting',
  'disney-fact-true',
  'disney-quote-who',
  'loi-be-rule',
  'loi-be-true',
  'loi-be-reverse',
  'loi-be-pair',
  'loi-be-trap',
  'sf-planet-feature',
  'sf-film-universe',
  'sf-film-hero',
  'sf-space-true',
  'sf-planet-detail',
  'sf-film-concept',
  'sf-chrono-first',
  'myth-deity-role',
  'myth-tale-find',
  'myth-fact-true',
  'myth-deity-attr',
  'myth-pair',
  'myth-tale-hook',
  'fille-beaute-term',
  'fille-beaute-usage',
  'fille-pop-work',
  'fille-chrono-first',
  'fille-fact-true',
  'mec-outil-find',
  'mec-outil-role',
  'mec-pop-work',
  'mec-chrono-first',
  'mec-fact-true',
  'hp-curated',
  'hp-spell-effect',
  'hp-beast-trait',
  'hp-character-house',
  'hp-character-patronus',
  'hp-horcrux',
  'hp-chrono-first',
]);

const HARD_SUBTYPES = new Set<string>([
  'beauf-word-for-meaning',
  'beer-abv-min',
  'sci-elem-high',
  'sci-elem-low',
  'music-song-last',
  'pop-movie-last',
  'sport-chrono-last',
  'sport-game-last',
  'insolite-animal-old',
  'replique-chrono-first',
  'be-commune-zip',
  'be-prov-find-commune',
  'hist-chrono-last',
  'faitdivers-place',
  'noir-intox',
  'disney-chrono-last',
  'disney-fact-false',
  'loi-be-intox',
  'sf-chrono-last',
  'sf-space-intox',
  'myth-fact-intox',
  'fille-chrono-last',
  'fille-fact-intox',
  'mec-chrono-last',
  'mec-fact-intox',
  'hp-chrono-last',
]);

function stableHash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function inferDifficulty(q: Question): DifficultyLevel {
  if (q.difficulty) return q.difficulty;

  if (q.subType) {
    if (EASY_SUBTYPES.has(q.subType)) return 'facile';
    if (MEDIUM_SUBTYPES.has(q.subType)) return 'moyen';
    if (HARD_SUBTYPES.has(q.subType)) return 'difficile';
  }

  // Classify handcrafted and mid-pack questions deterministically
  const prompt = q.prompt;
  const hasPrecisionNumber =
    /\b(en quelle année|quel siècle|code postal|numéro atomique|combien de|en quelle date|quel pourcentage|quelle altitude|quelle superficie|1[0-9]{3}|20[0-2][0-9])\b/i.test(
      prompt
    );

  if (q.category === 'culture_g' || q.category === 'histoire_geo') {
    if (hasPrecisionNumber) return 'difficile';
    return stableHash(q.id) % 3 === 0 ? 'facile' : 'moyen';
  }

  if (q.category === 'beauf') {
    const mod = stableHash(q.id) % 5;
    if (mod === 0) return 'moyen';
    if (mod === 4 && hasPrecisionNumber) return 'difficile';
    return 'facile';
  }

  if (q.category === 'replique_culte') {
    if (hasPrecisionNumber) return 'difficile';
    return stableHash(q.id) % 2 === 0 ? 'facile' : 'moyen';
  }

  if (hasPrecisionNumber) return 'difficile';
  return stableHash(q.id) % 2 === 0 ? 'facile' : 'moyen';
}

const SUBTYPE_THEME_MAP: Record<string, string> = {
  'beer-abv-max': 'Bières belges & Degrés d’alcool',
  'beer-abv-min': 'Bières belges & Degrés d’alcool',
  'beer-trappist': 'Bières trappistes & Brasseries',
  'beer-non-trappist': 'Bières & Traditions brassicoles',
  'food-belgian-set': 'Gastronomie belge & Friterie',
  'food-foreign-set': 'Cuisine du monde & Terroir',
  'hist-chrono-first': 'Chronologie & Histoire',
  'hist-chrono-last': 'Chronologie & Histoire',
  'be-commune-prov': 'Provinces & Communes belges',
  'be-prov-find-commune': 'Provinces & Communes belges',
  'be-commune-region': 'Régions de Belgique',
  'be-commune-zip': 'Codes postaux belges',
  'geo-cont-country': 'Pays & Continents',
  'geo-cont-cap': 'Capitales du monde',
  'geo-eurozone': 'Europe & Zone Euro',
  'sci-elem-high': 'Sciences & Tableau périodique',
  'sci-elem-low': 'Sciences & Tableau périodique',
  'roman-numeral': 'Chiffres romains & Logique',
  'calc-apero': 'Calcul mental d’apéro',
  'beauf-real-belg': 'Belgicismes & Expressions',
  'beauf-fake-belg': 'Belgicismes & Pièges de langage',
  'beauf-meaning-set': 'Vocabulaire wallon & bruxellois',
  'beauf-word-for-meaning': 'Vocabulaire wallon & bruxellois',
  'beauf-baraki-reflex': 'Vie de comptoir & Répliques de bar',
  'beauf-septante-nonante': 'Parler belge (septante, nonante...)',
  'beauf-crude-punchline': 'Humour de comptoir & Tonton Marcel',
  'pop-movie-first': 'Sorties cinéma & Chronologie',
  'pop-movie-last': 'Sorties cinéma & Chronologie',
  'pop-movie-be': 'Cinéma belge',
  'pop-movie-non-be': 'Cinéma international',
  'pop-movie-director': 'Réalisateurs & 7e art',
  'pop-bd-author': 'Bande dessinée & Auteurs',
  'sport-club-be': 'Football & Clubs belges',
  'sport-club-foreign': 'Football international',
  'sport-star-be': 'Sportifs belges célèbres',
  'sport-discipline': 'Disciplines sportives',
  'sport-chrono-first': 'Histoire du sport & Dates clés',
  'sport-chrono-last': 'Histoire du sport & Dates clés',
  'sport-game-first': 'Jeux vidéo & Jeux cultes',
  'sport-game-last': 'Jeux vidéo & Jeux cultes',
  'insolite-find-true': 'Faits insolites véridiques',
  'insolite-find-false': 'Vrai ou Faux insolite',
  'insolite-animal-fast': 'Monde animal & Records',
  'insolite-animal-old': 'Monde animal & Longévité',
  'replique-find-work': 'Films & Séries cultes',
  'replique-find-speaker': 'Personnages & Répliques',
  'replique-match-quote': 'Citations cultes',
  'replique-complete': 'Répliques à compléter',
  'replique-chrono-first': 'Classiques du cinéma & Dates',
  'music-song-first': 'Tubes & Années de sortie',
  'music-song-last': 'Tubes & Années de sortie',
  'music-song-artist': 'Chanteurs, Groupes & Tubes',
  'music-song-belgian': 'Musique belge',
  'music-song-non-belgian': 'Musique française & internationale',
  'music-lyrics-complete': 'Paroles de chansons à compléter',
  'faitdivers-be': 'Faits divers & Histoires belges',
  'faitdivers-inventor': 'Inventeurs & Génies belges',
  'faitdivers-place': 'Belgique & Berceaux historiques',
  'faitdivers-chrono-first': 'Chronologie des faits divers historiques',
  'faitdivers-chrono-last': 'Chronologie des faits divers historiques',
  'faitdivers-find-true': 'Vrais faits divers & Histoires belges',
  'faitdivers-find-false': 'Faits divers · Vrai ou Intox ?',
  'blague-papa': 'Blagues à Papa & Devinettes',
  'blague-mrmme': 'Monsieur & Madame',
  'blague-comble': 'Les Combles des Métiers',
  'blague-pair': 'Blagues à Papa · Qui va avec quoi ?',
  'blague-reverse': 'Blagues à Tonton · Retrouve la question !',
  'wtf-everyday': 'Mystères du quotidien',
  'wtf-langue': 'Langue & Pièges WTF',
  'wtf-word-complete': 'Paradoxes WTF à compléter',
  'wtf-find-true': 'Vrai WTF vs Idées reçues',
  'wtf-find-myth': 'Idées reçues · Piège WTF',
  'noir-chute': 'Humour noir & Répliques grinçantes',
  'noir-reverse': 'Humour noir · Retrouve la question !',
  'noir-pair': 'Humour noir · Vrai duo ?',
  'noir-histoire': 'Histoire sombre & Faits macabres véridiques',
  'noir-intox': 'Histoire sombre · Vrai ou Intox ?',
  'noir-citation': 'Lois de Murphy & Citations grinçantes',
  'disney-villain': 'Méchants mythiques de Disney & Pixar',
  'disney-sidekick': 'Compagnons & Second rôles cultes',
  'disney-hero': 'Héros & Héroïnes Disney / Pixar',
  'disney-setting': 'Univers & Lieux cultes Disney',
  'disney-chrono-first': 'Chronologie Disney & Pixar',
  'disney-chrono-last': 'Chronologie Disney & Pixar',
  'disney-song-film': 'Chansons cultes Disney (VF)',
  'disney-lyrics': 'Paroles cultes Disney à compléter',
  'disney-quote-who': 'Répliques cultes Disney & Pixar',
  'disney-quote-film': 'Répliques cultes Disney & Pixar',
  'disney-fact-true': 'Secrets de studio Disney & Pixar',
  'disney-fact-false': 'Secrets Disney · Vrai ou Intox ?',
  'loi-curated': 'Lois belges, Droits & Pièges',
  'loi-be-rule': 'Droit & Règles belges du quotidien',
  'loi-be-reverse': 'Droit belge · À quel sujet ?',
  'loi-be-pair': 'Lois belges · Vrai duo ?',
  'loi-be-true': 'Vraies lois & Droits en Belgique',
  'loi-be-intox': 'Lois belges · Vrai ou Intox ?',
  'loi-be-trap': 'Pièges juridiques & Institutions belges',
  'sf-curated': 'Science-Fiction, Espace & Planètes',
  'sf-planet-feature': 'Planètes & Astronomie',
  'sf-planet-detail': 'Espace & Satellites naturels',
  'sf-film-universe': 'Cinéma & Classiques de Science-Fiction',
  'sf-film-hero': 'Héros & Vaisseaux de SF',
  'sf-film-concept': 'Concepts & Répliques de SF',
  'sf-chrono-first': 'Chronologie de la Science-Fiction',
  'sf-chrono-last': 'Chronologie de la Science-Fiction',
  'sf-space-true': 'Astronomie & Conquête spatiale',
  'sf-space-intox': 'Espace & SF · Vrai ou Intox ?',
  'myth-curated': 'Mythes, Légendes & Contes',
  'myth-deity-role': 'Mythologies · Dieux & Héros',
  'myth-deity-attr': 'Attributs & Légendes mythologiques',
  'myth-pair': 'Mythologies · Vrai duo ?',
  'myth-tale-find': 'Contes classiques & Créatures',
  'myth-tale-hook': 'Chutes & Détails de contes',
  'myth-fact-true': 'Mythes, Contes & Folklore',
  'myth-fact-intox': 'Légendes · Vrai ou Intox ?',
  'loi-be-vf': 'Lois belges · Vrai ou Faux ?',
  'loi-be-binary': 'Lois belges · Choix binaire',
  'wtf-vf': 'WTF · Vrai ou Faux ?',
  'wtf-binary': 'WTF · Duel binaire',
  'noir-vf': 'Humour noir · Vrai ou Faux ?',
  'sf-vf': 'Espace & SF · Vrai ou Faux ?',
  'sf-binary': 'Science-Fiction · Duel binaire',
  'myth-vf': 'Mythes & Légendes · Vrai ou Faux ?',
  'myth-binary': 'Mythologies · Duel binaire',
  'disney-vf': 'Disney & Pixar · Vrai ou Faux ?',
  'disney-binary': 'Disney vs Pixar · Duel binaire',
  'faitdivers-vf': 'Faits divers · Vrai ou Faux ?',
  'insolite-vf': 'Insolite · Vrai ou Faux ?',
  'beer-binary': 'Bières belges · Duel binaire',
  'fille-curated': 'Trucs de Fille · Codes, Beauté & Quotidien',
  'fille-beaute-term': 'Beauté, Soins & Astuces',
  'fille-beaute-usage': 'Beauté, Mode & Rituels',
  'fille-galere-chute': 'Galères du quotidien · Chutes',
  'fille-pop-work': 'Séries, Films & Pop Culture',
  'fille-chrono-first': 'Chronologie Pop, Mode & Beauté',
  'fille-chrono-last': 'Chronologie Pop, Mode & Beauté',
  'fille-fact-true': 'Anecdotes Mode, Beauté & Société',
  'fille-fact-intox': 'Mode & Beauté · Vrai ou Intox ?',
  'fille-vf': 'Trucs de Fille · Vrai ou Faux ?',
  'fille-binary': 'Trucs de Fille · Duel binaire',
  'mec-curated': 'Trucs de Mec · Bricolage, Auto & BBQ',
  'mec-outil-find': 'Outils, Bricolage & Garage',
  'mec-outil-role': 'Atelier, Auto & Réflexes DIY',
  'mec-galere-chute': 'Galères de mec · Chutes',
  'mec-pop-work': 'Films cultes, Gaming & Références',
  'mec-chrono-first': 'Chronologie Auto, Gaming & Ciné',
  'mec-chrono-last': 'Chronologie Auto, Gaming & Ciné',
  'mec-fact-true': 'Anecdotes Auto, Bricolage & Pop',
  'mec-fact-intox': 'Trucs de Mec · Vrai ou Intox ?',
  'mec-vf': 'Trucs de Mec · Vrai ou Faux ?',
  'mec-binary': 'Trucs de Mec · Duel binaire',
  'hp-curated': 'Harry Potter & Animaux Fantastiques',
  'hp-spell-effect': 'Sortilèges & Formules magiques',
  'hp-beast-trait': 'Créatures & Animaux Fantastiques',
  'hp-character-house': 'Maisons de Poudlard & Sorciers',
  'hp-character-patronus': 'Patronus & Secrets des Sorciers',
  'hp-horcrux': 'Les 7 Horcruxes de Voldemort',
  'hp-chrono-first': 'Chronologie Wizarding World',
  'hp-chrono-last': 'Chronologie Wizarding World',
  'hp-vf': 'Wizarding World · Vrai ou Faux ?',
  'hp-binary': 'Harry Potter vs Animaux Fantastiques',
};

const CATEGORY_DEFAULT_THEMES: Record<string, string> = {
  beauf: 'Humour de comptoir & Expressions',
  culture_g: 'Culture générale & Pièges',
  apero: 'Bières, Sauces & Spécialités',
  insolite: 'Anecdotes & Records WTF',
  faits_insolites: 'Faits divers historiques & Belgique',
  blagues_tonton: 'Blagues à Tonton & Blagues à Papa',
  questions_wtf: 'Questions WTF & Logique du quotidien',
  humour_noir: 'Humour Noir & Second Degré',
  pop_culture: 'Cinéma, Séries & BD',
  musique: 'Chansons, Tubes & Artistes',
  sport_jeux: 'Sport, Diables & Jeux de table',
  histoire_geo: 'Belgique, Histoire & Géographie',
  replique_culte: 'Répliques de films & humour',
  disney: 'Disney, Classiques & Pixar',
  lois_belges: 'Lois belges, Droits & Pièges',
  science_fiction: 'Science-Fiction, Espace & Planètes',
  mythes_legendes: 'Mythes, Légendes & Contes',
  trucs_fille: 'Trucs de Fille · Codes, Beauté & Quotidien',
  trucs_mec: 'Trucs de Mec · Bricolage, Auto & BBQ',
  harry_potter: 'Harry Potter & Animaux Fantastiques',
  custom: 'Question privée de la table',
};

export function inferQuestionTheme(q: Question): string {
  if (q.theme) return q.theme;
  if (q.subType && SUBTYPE_THEME_MAP[q.subType]) {
    return SUBTYPE_THEME_MAP[q.subType];
  }
  const prompt = q.prompt.toLowerCase();
  if (q.category === 'apero') {
    if (/(bière|trappiste|brasser|cara|jupiler|orval|chimay|duvel)/i.test(prompt)) {
      return 'Bières & Brasseries';
    }
    if (/(frit|sauce|andalouse|mitraillette|boulet|gaufre|speculoos)/i.test(prompt)) {
      return 'Friterie & Spécialités belges';
    }
  }
  if (q.category === 'musique') {
    if (/(parole|complète|chante|refrain)/i.test(prompt)) {
      return 'Paroles & Refrains cultes';
    }
    return 'Artistes, Albums & Tubes';
  }
  if (q.category === 'histoire_geo') {
    if (/(roi|bataille|guerre|année|siècle|indépendance)/i.test(prompt)) {
      return 'Histoire & Grandes dates';
    }
    return 'Géographie & Régions belges';
  }
  if (q.category === 'culture_g') {
    if (/(planète|atome|corps|science|vitesse|chimie)/i.test(prompt)) {
      return 'Sciences & Nature';
    }
    if (/(peintre|roman|écrivain|tableau|musée)/i.test(prompt)) {
      return 'Arts & Littérature';
    }
  }
  return CATEGORY_DEFAULT_THEMES[q.category] ?? 'Thème surprise';
}

function assembleFullQuestionBank(): Question[] {
  const sources: Question[] = [
    ...QUESTION_BANK,
    ...generateBelgiumPackQuestions(),
    ...generateGeoFranceWorldQuestions(),
    ...generateCultureScienceLangQuestions(),
    ...generateBeaufAndAperoQuestions(),
    ...generatePopSportInsoliteQuestions(),
    ...generateMoreHumorAndTriviaQuestions(),
    ...generateMegaPartyPackQuestions(),
    ...generateMassiveQuestions(),
    ...generateFaitsInsolitesBelgesQuestions(),
    ...generateBlaguesTontonQuestions(),
    ...generateQuestionsWtfQuestions(),
    ...generateHumourNoirQuestions(),
    ...generateDisneyPackQuestions(),
    ...generateLoisBelgesPackQuestions(),
    ...generateScienceFictionPackQuestions(),
    ...generateMythesLegendesPackQuestions(),
    ...generateTrucsFillePackQuestions(),
    ...generateTrucsMecPackQuestions(),
    ...generateHarryPotterPackQuestions(),
  ];

  const seenIds = new Set<string>();
  const deduped: Question[] = [];

  for (const q of sources) {
    if (!q.id || seenIds.has(q.id)) continue;
    if (q.options.length < 2 || q.options.length > 4) continue;
    if (new Set(q.options).size !== q.options.length) continue;
    if (q.correctIndex < 0 || q.correctIndex >= q.options.length) continue;
    seenIds.add(q.id);
    deduped.push({
      ...q,
      difficulty: inferDifficulty(q),
      theme: inferQuestionTheme(q),
    });
  }

  return deduped;
}

export const FULL_QUESTION_BANK: Question[] = assembleFullQuestionBank();

const COUNT_BY_CATEGORY: Record<string, number> = {};
for (const meta of CATEGORIES_META) {
  COUNT_BY_CATEGORY[meta.id] = 0;
}
const COUNT_BY_DIFFICULTY: Record<DifficultyLevel, number> = {
  facile: 0,
  moyen: 0,
  difficile: 0,
};

for (const q of FULL_QUESTION_BANK) {
  COUNT_BY_CATEGORY[q.category] = (COUNT_BY_CATEGORY[q.category] ?? 0) + 1;
  const diff = q.difficulty ?? 'moyen';
  COUNT_BY_DIFFICULTY[diff] += 1;
}

console.log(
  `[ApéroQuiz] Catalogue chargé : ${FULL_QUESTION_BANK.length} questions (${CATEGORIES_META.map((c) => `${c.id}:${COUNT_BY_CATEGORY[c.id]}`).join(', ')}) | Niveaux : facile:${COUNT_BY_DIFFICULTY.facile}, moyen:${COUNT_BY_DIFFICULTY.moyen}, difficile:${COUNT_BY_DIFFICULTY.difficile}`
);

export function getCatalogSummary(
  recentHistorySize: number,
  recentHistoryLimit: number
): CatalogSummary {
  return {
    totalCount: FULL_QUESTION_BANK.length,
    byCategory: { ...COUNT_BY_CATEGORY },
    byDifficulty: { ...COUNT_BY_DIFFICULTY },
    recentHistorySize,
    recentHistoryLimit,
  };
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function isFixedBinaryOrder(options: string[]): boolean {
  if (options.length !== 2) return false;
  const a = options[0].trim().toLowerCase();
  const b = options[1].trim().toLowerCase();
  return (
    (a.startsWith('vrai') && b.startsWith('faux')) ||
    (a.startsWith('oui') && b.startsWith('non')) ||
    (a.startsWith('légal') && b.startsWith('illégal')) ||
    (a.startsWith('autorisé') && b.startsWith('interdit'))
  );
}

function shuffleQuestionOptions(q: Question): Question {
  if (isFixedBinaryOrder(q.options)) {
    return { ...q, options: [...q.options] };
  }
  const indexed = q.options.map((text, idx) => ({
    text,
    isCorrect: idx === q.correctIndex,
  }));
  const shuffled = shuffleArray(indexed);
  const newCorrect = shuffled.findIndex((item) => item.isCorrect) as 0 | 1 | 2 | 3;

  return {
    ...q,
    options: shuffled.map((item) => item.text),
    correctIndex: newCorrect,
  };
}

function pickDiverseUnseen(
  unseenPool: Question[],
  targetCount: number,
  alreadyPickedIds: Set<string>
): Question[] {
  if (targetCount <= 0 || unseenPool.length === 0) return [];

  const available = unseenPool.filter((q) => !alreadyPickedIds.has(q.id));
  if (available.length === 0) return [];

  const handcrafted = shuffleArray(
    available.filter((q) => !q.subType || q.subType === 'handcrafted')
  );
  const procedural = shuffleArray(
    available.filter((q) => Boolean(q.subType && q.subType !== 'handcrafted'))
  );

  const picked: Question[] = [];
  const targetHandcrafted = Math.min(
    handcrafted.length,
    Math.max(1, Math.round(targetCount * 0.38))
  );

  for (let i = 0; i < targetHandcrafted && picked.length < targetCount; i++) {
    const q = handcrafted[i];
    picked.push(q);
    alreadyPickedIds.add(q.id);
  }

  // Group procedural questions by subType so smaller pools (like VF / binary)
  // get fair representation without crowding out 4-option varieties.
  const buckets = new Map<string, Question[]>();
  const binaryBucketSet = new Set<string>();
  for (const q of procedural) {
    const st = q.subType ?? 'gen';
    let list = buckets.get(st);
    if (!list) {
      list = [];
      buckets.set(st, list);
    }
    list.push(q);
    if (q.options.length <= 2) {
      binaryBucketSet.add(st);
    }
  }

  const binaryKeys = shuffleArray(Array.from(binaryBucketSet));
  const standardKeys = shuffleArray(
    Array.from(buckets.keys()).filter((k) => !binaryBucketSet.has(k))
  );

  // Cap 2-option (Vrai/Faux & binary) questions to ~18-22% ("parfois")
  const binaryQuota =
    binaryKeys.length === 0
      ? 0
      : targetCount <= 2
        ? Math.random() < 0.35
          ? 1
          : 0
        : Math.max(1, Math.round(targetCount * 0.2));

  let binaryAdded = picked.filter((q) => q.options.length <= 2).length;
  if (binaryKeys.length > 0 && binaryAdded < binaryQuota) {
    let madeProgress = true;
    while (picked.length < targetCount && binaryAdded < binaryQuota && madeProgress) {
      madeProgress = false;
      for (const key of binaryKeys) {
        if (picked.length >= targetCount || binaryAdded >= binaryQuota) break;
        const list = buckets.get(key);
        if (!list || list.length === 0) continue;
        const nextQ = list.pop();
        if (!nextQ || alreadyPickedIds.has(nextQ.id)) continue;
        picked.push(nextQ);
        alreadyPickedIds.add(nextQ.id);
        binaryAdded++;
        madeProgress = true;
      }
    }
  }

  const maxPerSubType = Math.max(2, Math.ceil(targetCount * 0.2));
  const subTypeCounts = new Map<string, number>();

  if (standardKeys.length > 0) {
    let madeProgress = true;
    while (picked.length < targetCount && madeProgress) {
      madeProgress = false;
      for (const key of standardKeys) {
        if (picked.length >= targetCount) break;
        const used = subTypeCounts.get(key) ?? 0;
        if (used >= maxPerSubType) continue;
        const list = buckets.get(key);
        if (!list || list.length === 0) continue;
        const nextQ = list.pop();
        if (!nextQ || alreadyPickedIds.has(nextQ.id)) continue;
        picked.push(nextQ);
        alreadyPickedIds.add(nextQ.id);
        subTypeCounts.set(key, used + 1);
        madeProgress = true;
      }
    }
  }

  if (picked.length < targetCount) {
    const leftovers = shuffleArray(
      available.filter((q) => !alreadyPickedIds.has(q.id))
    );
    // Prefer standard 4-option leftovers first so binary stays around ~20% unless needed
    const standardLeftovers = leftovers.filter((q) => q.options.length > 2);
    const binaryLeftovers = leftovers.filter((q) => q.options.length <= 2);
    for (const q of [...standardLeftovers, ...binaryLeftovers]) {
      if (picked.length >= targetCount) break;
      picked.push(q);
      alreadyPickedIds.add(q.id);
    }
  }

  return picked;
}

/**
 * Selects `count` questions across the chosen categories and difficulty mode
 * (`'mix'` balances Facile / Moyen / Difficile; or filters to a single level),
 * prioritizing custom table questions and guaranteeing zero repetition against
 * `recentHistoryIds` (up to 3,000+) as long as enough unseen questions remain.
 */
export function selectQuestionsForGame(
  categories: CategoryId[],
  count: number,
  customQuestions: Question[],
  recentHistoryIds: string[] = [],
  difficulty: DifficultyFilter = 'mix'
): Question[] {
  const activeCats: CategoryId[] = categories.filter((c) => c !== 'custom');
  const categoryPool =
    activeCats.length === 0
      ? FULL_QUESTION_BANK
      : FULL_QUESTION_BANK.filter((q) => activeCats.includes(q.category));

  const filteredPool =
    difficulty === 'mix'
      ? categoryPool
      : categoryPool.filter((q) => q.difficulty === difficulty);

  const effectivePool = filteredPool.length > 0 ? filteredPool : categoryPool;

  const recentSet = new Set(recentHistoryIds);
  const recencyOrder = new Map<string, number>();
  recentHistoryIds.forEach((id, idx) => {
    recencyOrder.set(id, idx);
  });

  const unseenPool: Question[] = [];
  const seenPool: Question[] = [];

  for (const q of effectivePool) {
    if (recentSet.has(q.id)) {
      seenPool.push(q);
    } else {
      unseenPool.push(q);
    }
  }

  const shuffledCustom = shuffleArray(customQuestions).slice(0, count);
  const remainingCount = Math.max(0, count - shuffledCustom.length);

  const pickedPool: Question[] = [];
  const pickedIds = new Set<string>();

  if (remainingCount > 0 && unseenPool.length > 0) {
    if (difficulty === 'mix') {
      // Spicy mix: ~12% facile, ~48% moyen, ~40% difficile (fewer softballs, more real traps!)
      const easyQuota = Math.round(remainingCount * 0.12);
      const mediumQuota = Math.round(remainingCount * 0.48);
      const hardQuota = Math.max(0, remainingCount - easyQuota - mediumQuota);

      const easyUnseen = unseenPool.filter((q) => q.difficulty === 'facile');
      const mediumUnseen = unseenPool.filter((q) => q.difficulty === 'moyen');
      const hardUnseen = unseenPool.filter((q) => q.difficulty === 'difficile');

      pickedPool.push(...pickDiverseUnseen(easyUnseen, easyQuota, pickedIds));
      pickedPool.push(...pickDiverseUnseen(mediumUnseen, mediumQuota, pickedIds));
      pickedPool.push(...pickDiverseUnseen(hardUnseen, hardQuota, pickedIds));

      // Fill any shortfall from remaining unseen across all difficulty levels
      if (pickedPool.length < remainingCount) {
        pickedPool.push(
          ...pickDiverseUnseen(
            unseenPool,
            remainingCount - pickedPool.length,
            pickedIds
          )
        );
      }
    } else {
      pickedPool.push(
        ...pickDiverseUnseen(unseenPool, remainingCount, pickedIds)
      );
    }
  }

  // Fallback only if unseenPool had fewer questions than remainingCount:
  // pick oldest-seen questions first so recent ones are never repeated prematurely.
  if (pickedPool.length < remainingCount && seenPool.length > 0) {
    const oldestFirst = [...seenPool].sort(
      (a, b) => (recencyOrder.get(a.id) ?? 0) - (recencyOrder.get(b.id) ?? 0)
    );
    for (const q of oldestFirst) {
      if (pickedPool.length >= remainingCount) break;
      if (pickedIds.has(q.id)) continue;
      pickedPool.push(q);
      pickedIds.add(q.id);
    }
  }

  return shuffleArray([...shuffledCustom, ...pickedPool]).map(
    shuffleQuestionOptions
  );
}

export function isTrueFalseQuestion(q: Question): boolean {
  if (q.options.length !== 2) return false;
  const a = q.options[0].trim().toLowerCase();
  const b = q.options[1].trim().toLowerCase();
  return a.startsWith('vrai') && b.startsWith('faux');
}

/**
 * Selects exactly 3 distinct questions for BarakQuiz "Mode Test (3 questions)"
 * matching the fixed demo sequence:
 * 1) Q1 (Pari · Quitte ou Double): 4-option question
 * 2) Q2 (Pot commun · Subsidiaire): 4-option question
 * 3) Q3 (Vrai / Faux): 2-option ['Vrai', 'Faux'] question
 */
export function selectTestDemoQuestions(
  categories: CategoryId[],
  customQuestions: Question[],
  recentHistoryIds: string[] = [],
  difficulty: DifficultyFilter = 'mix'
): Question[] {
  const activeCats: CategoryId[] = categories.filter((c) => c !== 'custom');
  const categoryPool =
    activeCats.length === 0
      ? FULL_QUESTION_BANK
      : FULL_QUESTION_BANK.filter((q) => activeCats.includes(q.category));

  const filteredPool =
    difficulty === 'mix'
      ? categoryPool
      : categoryPool.filter((q) => q.difficulty === difficulty);

  const effectivePool = filteredPool.length > 0 ? filteredPool : categoryPool;

  const recentSet = new Set(recentHistoryIds);
  const recencyOrder = new Map<string, number>();
  recentHistoryIds.forEach((id, idx) => {
    recencyOrder.set(id, idx);
  });

  const pickedIds = new Set<string>();

  const pickOneFromPools = (
    pools: Question[][],
    predicate: (q: Question) => boolean
  ): Question | null => {
    for (const pool of pools) {
      const matching = pool.filter((q) => !pickedIds.has(q.id) && predicate(q));
      if (matching.length === 0) continue;

      const unseen = matching.filter((q) => !recentSet.has(q.id));
      if (unseen.length > 0) {
        const handcrafted = unseen.filter(
          (q) => !q.subType || q.subType === 'handcrafted'
        );
        const preferred = handcrafted.length > 0 ? handcrafted : unseen;
        const chosen = preferred[Math.floor(Math.random() * preferred.length)];
        pickedIds.add(chosen.id);
        return chosen;
      }

      const oldestSorted = [...matching].sort(
        (a, b) => (recencyOrder.get(a.id) ?? -1) - (recencyOrder.get(b.id) ?? -1)
      );
      const chosen = oldestSorted[0];
      pickedIds.add(chosen.id);
      return chosen;
    }
    return null;
  };

  const standardPools: Question[][] = [
    customQuestions,
    effectivePool,
    categoryPool,
    FULL_QUESTION_BANK,
  ];
  const isFourChoice = (q: Question) =>
    q.options.length === 4 && !isTrueFalseQuestion(q);
  const isMultiChoiceFallback = (q: Question) => !isTrueFalseQuestion(q);

  const q1 =
    pickOneFromPools(standardPools, isFourChoice) ??
    pickOneFromPools(standardPools, isMultiChoiceFallback);

  const q2 =
    pickOneFromPools(standardPools, isFourChoice) ??
    pickOneFromPools(standardPools, isMultiChoiceFallback);

  const vfPools: Question[][] = [
    customQuestions,
    effectivePool,
    categoryPool,
    FULL_QUESTION_BANK,
  ];
  const q3 =
    pickOneFromPools(vfPools, isTrueFalseQuestion) ??
    pickOneFromPools(vfPools, (q) => q.options.length === 2);

  return [q1, q2, q3]
    .filter((q): q is Question => Boolean(q))
    .map(shuffleQuestionOptions);
}
