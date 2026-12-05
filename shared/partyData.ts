import type {
  CodenamesCardColor,
  LoupGarouRoleId,
  MoutonAnswerEntry,
  MoutonAnswerGroup,
  PartyGameId,
} from './types';
import {
  CODENAMES_WORDS_BANK,
  LOUP_GAROU_NARRATIVE_CATALOG,
  MOUTON_PROMPTS_BANK,
  QUI_SUIS_JE_CHARACTERS_BANK,
  pickLgRandomLine,
  type MoutonPromptSeed as MoutonPromptItem,
  type QuiSuisJeCharacterItem,
} from './banks/partyCatalogs';

export {
  LOUP_GAROU_NARRATIVE_CATALOG,
  QUI_SUIS_JE_CHARACTERS_BANK,
  pickLgRandomLine,
  type MoutonPromptItem,
  type QuiSuisJeCharacterItem,
};

export interface PartyGameDetailedRules {
  overview: string;
  setup: string;
  turnSteps: string[];
  scoringOrRoles: string[];
  winCondition: string;
  tips: string;
}

export interface PartyGameThemeMeta {
  id: PartyGameId;
  tabLabel: string;
  shortTitle: string;
  title: string;
  subtitle: string;
  tagline: string;
  description: string;
  shortRule: string;
  minPlayersLabel: string;
  heroImage: string;
  heroAlt: string;
  accentHex: string;
  badgeText: string;
  primaryBtnClass: string;
  activeTabClass: string;
  cardBorderClass: string;
  highlights: Array<{ title: string; detail: string }>;
  detailedRules: PartyGameDetailedRules;
}

export const PARTY_GAMES_META: PartyGameThemeMeta[] = [
  {
    id: 'quiz',
    tabLabel: 'BarakQuiz',
    shortTitle: 'BarakQuiz',
    title: 'Oufti ! Le quiz apéro qui met le bazar et la honte autour de la table',
    subtitle: '20 paquets · Quitte ou Double · Mort Subite · Subsidiaire',
    tagline: '100 % frites, bières & carabistouilles · Sans inscription · Direct au salon',
    description:
      'Un grand écran au milieu, chaque pote dégaine son téléphone avec son selfie ridicule et ça part dans tous les sens : blagues à Tonton, Harry Potter, faits divers belges et jokers coups bas.',
    shortRule:
      'Réponds le plus vite possible sur ton téléphone. Gère les paris Quitte ou Double, les manches Mort Subite, les pots Subsidiaires et tes Jokers 50/50 & Bouclier.',
    minPlayersLabel: '1 à 24 joueurs',
    heroImage: './src/assets/images/hero_barakquiz_wtf_1796375608115.jpg',
    heroAlt: 'Cornet de frites belges avec lunettes de soleil devant un buzzer de quiz',
    accentHex: '#F59E0B',
    badgeText: 'Quiz multijoueur',
    primaryBtnClass: 'bg-amber-400 hover:bg-amber-300 text-slate-950',
    activeTabClass: 'bg-amber-400 text-slate-950 border-amber-300 shadow-lg shadow-amber-500/20',
    cardBorderClass: 'border-amber-400/35',
    highlights: [
      { title: '65 000+ questions', detail: '20 paquets dont Harry Potter, Disney, Lois belges & Humour noir.' },
      { title: '4 modes cumulables', detail: 'Quitte ou Double, Mort Subite, Pot Subsidiaire et Jokers 50/50.' },
      { title: 'Revue au Podium', detail: 'Chaque joueur retrouve toutes ses réponses et corrections à la fin.' },
    ],
    detailedRules: {
      overview:
        'Chaque joueur répond sur son téléphone aux questions affichées sur l’écran central. Selon les options activées par l’animateur, certaines manches (20 à 30 % max) basculent en mode spécial.',
      setup:
        'L’écran central choisit le nombre de questions, le chrono, les catégories (jusqu’à 20 paquets thématiques) et active ou non les équipes et modes spéciaux.',
      turnSteps: [
        'Introduction : découvre la catégorie et le thème. Si c’est une manche Quitte ou Double, parie x1 ou x2 avant que la question ne s’affiche.',
        'Question en cours : sélectionne A, B, C ou D sur ton téléphone. En manche Subsidiaire, tu peux aussi « Passer » pour -250 pts.',
        'Jokers (si activés) : utilise 1× ton 50/50 (retire 2 mauvaises réponses) ou 1× ton Bouclier (annule toute perte de points ou élimination sur la manche).',
        'Révélation : la bonne réponse, la punchline, le gage apéro éventuel et les points gagnés s’affichent avant la manche suivante.',
      ],
      scoringOrRoles: [
        'Barème Apéro : +1 000 pts (1er juste), +750 pts (2e juste), +500 pts (autres justes), 0 pt (dernier juste dès 3 bonnes), -500 pts (erreur).',
        'Mode Classique (optionnel) : 500 pts de base + jusqu’à +500 pts selon la vitesse, 0 pt si erreur (sauf Quitte ou Double / Subsidiaire).',
        'Mort Subite (optionnel) : une erreur élimine immédiatement, sauf si tout le monde rate la même question (repêchage collectif).',
        'Pot Subsidiaire (optionnel) : erreur = -2 500 pts dans le pot, Passer = -250 pts dans le pot, les bonnes réponses se partagent la cagnotte.',
      ],
      winCondition:
        'À la fin de toutes les questions (ou s’il ne reste qu’un seul survivant en Mort Subite), le podium couronne le joueur ou l’équipe avec le plus de points. Chaque joueur peut y consulter l’historique de toutes ses réponses.',
      tips: 'Garde ton Bouclier pour une manche Quitte ou Double ou une question Subsidiaire risquée !',
    },
  },
  {
    id: 'mouton',
    tabLabel: 'Mouton Mouton',
    shortTitle: 'Mouton Baraki',
    title: 'Pense comme le troupeau… sinon tu repars avec le Mouton Noir !',
    subtitle: '240+ thèmes apéro · Réponses secrètes · Fusion intelligente',
    tagline: 'Réponses secrètes · Fusion intelligente · Chasse au Mouton Noir',
    description:
      'Une question absurde s’affiche sur la télé : chaque joueur écrit en cachette la première réponse qui lui vient. Si tu penses comme la majorité, tu marques ! Si tu es le seul à avoir répondu un truc lunaire, tu chopes le Mouton Noir.',
    shortRule:
      'Écris en secret la réponse la plus évidente pour tout le monde. La réponse majoritaire donne +1 pt de troupeau ; l’unique réponse isolée récupère le Mouton Noir qui bloque la victoire.',
    minPlayersLabel: '3 à 20 joueurs',
    heroImage: './src/assets/images/hero_mouton_apero_1796473395367.jpg',
    heroAlt: 'Moutons festifs avec chopes de bière et un mouton noir autour d’une table de taverne',
    accentHex: '#10B981',
    badgeText: 'Ambiance & majorité',
    primaryBtnClass: 'bg-emerald-400 hover:bg-emerald-300 text-slate-950',
    activeTabClass: 'bg-emerald-400 text-slate-950 border-emerald-300 shadow-lg shadow-emerald-500/20',
    cardBorderClass: 'border-emerald-400/35',
    highlights: [
      { title: '240+ thèmes variés', detail: 'Friterie, apéro, Belgique, ciné, galères et questions de soirée.' },
      { title: 'Fusion intelligente', detail: 'L’appli regroupe auto fautes et variantes, avec 1 clic pour affiner.' },
      { title: 'Le Mouton Noir 🖤', detail: 'Le joueur unique isolé hérite du Mouton Noir et ne peut pas gagner la coupe !' },
    ],
    detailedRules: {
      overview:
        'Ici, pas question d’être original : il faut deviner ce que TOUTE la table va écrire en même temps ! Plus ta réponse ressemble à celle des autres, plus tu marques de points de troupeau.',
      setup:
        'L’écran central règle le nombre de manches (par défaut 8 manches, premier à 5 points de troupeau). Tout le monde garde son téléphone en main.',
      turnSteps: [
        '1. Écriture secrète : un thème s’affiche sur l’écran central (ex. « Cite une sauce de friterie »). Chaque joueur tape en secret 1 réponse sur son téléphone sans la dire à voix haute.',
        '2. Regroupement sur l’écran central : l’appli pré-regroupe automatiquement les fautes d’orthographe, accents, variantes phonétiques et pluriels proches. L’animateur peut fusionner deux groupes (« frite » et « frites maison ») ou séparer une réponse avant de valider.',
        '3. Verdict du troupeau : le ou les groupes les plus nombreux rapportent +1 point de troupeau à chacun de leurs membres (il faut être au moins 2 sur la même réponse).',
        '4. Le Mouton Noir 🖤 : s’il n’y a qu’UNE seule personne toute seule avec une réponse unique dans la manche, elle hérite du pion Mouton Noir (en remplaçant le détenteur précédent).',
      ],
      scoringOrRoles: [
        '+1 point de troupeau : attribué à chaque joueur appartenant au groupe majoritaire (2 joueurs minimum dans le groupe).',
        'Égalité en tête : si deux groupes ont le même record (ex. 3 joueurs vs 3 joueurs), les deux groupes gagnent +1 point chacun.',
        'Mouton Noir 🖤 : aucun point retiré, MAIS tant que tu portes le Mouton Noir, tu es bloqué et tu ne peux PAS remporter la coupe finale !',
      ],
      winCondition:
        'Dès qu’un joueur sans le Mouton Noir atteint 5 points de troupeau (ou à la fin des manches prévues), le meilleur score non porteur du Mouton Noir remporte la partie !',
      tips: 'Ne cherche pas la réponse la plus drôle ou la plus précise : pense au premier cliché que tout le monde connaît.',
    },
  },
  {
    id: 'codenames',
    tabLabel: 'Code Name',
    shortTitle: 'Code Barak',
    title: 'Rouge vs Bleu : un seul mot-indice pour faire deviner 25 dossiers belges',
    subtitle: '1 140+ mots · Grille 5×5 classifiée · Maîtres-Espions sur téléphone',
    tagline: '2 équipes · Clé secrète isolée par espion · Tension maximale',
    description:
      '25 mots choisis parmi plus de 1 140 dossiers s’étalent sur l’écran central. Seuls les deux Maîtres-Espions voient la carte des couleurs secrètes sur leur téléphone et balancent un indice en 1 mot + un chiffre sans faire cliquer sur l’Assassin !',
    shortRule:
      '2 équipes (Rouge vs Bleu) s’affrontent sur 25 mots. Les Maîtres-Espions donnent 1 mot-indice + 1 chiffre depuis leur téléphone ; leurs agents trouvent leurs cartes en évitant l’Assassin noir.',
    minPlayersLabel: '4 à 16 joueurs (ou dès 2)',
    heroImage: './src/assets/images/hero_codenames_barak_1796473398430.jpg',
    heroAlt: 'Plateau espionnage 5x5 avec dossiers rouges et bleus autour de pintes belges',
    accentHex: '#38BDF8',
    badgeText: 'Déduction en équipes',
    primaryBtnClass: 'bg-sky-400 hover:bg-sky-300 text-slate-950',
    activeTabClass: 'bg-sky-400 text-slate-950 border-sky-300 shadow-lg shadow-sky-500/20',
    cardBorderClass: 'border-sky-400/35',
    highlights: [
      { title: '1 140+ mots uniques', detail: 'Parties infinies entre terroir belge, pop culture, objets et double sens.' },
      { title: 'Clé 100 % privée', detail: 'La grille colorée n’apparaît jamais sur la télé : seulement chez les 2 espions.' },
      { title: 'Carte Assassin 💀', detail: 'Une mauvaise déduction sur l’Addition noire et l’équipe adverse gagne direct !' },
    ],
    detailedRules: {
      overview:
        'Deux équipes (Rouge et Bleue) s’affrontent autour d’une grille commune de 25 mots sur l’écran central. Dans chaque camp, un Maître-Espion connaît la couleur secrète de chaque mot et guide ses Agents.',
      setup:
        'Depuis l’écran central, l’animateur répartit les joueurs entre l’équipe Rouge et l’équipe Bleue et désigne 1 Maître-Espion par équipe. L’équipe qui commence a 9 agents à trouver, l’autre 8.',
      turnSteps: [
        '1. Indice du Maître-Espion : sur son téléphone, le Maître-Espion du camp actif voit la grille colorée secrète. Il envoie EXACTEMENT 1 mot-indice + 1 chiffre (ex. « FRITERIE · 2 ») sans parler ni faire de mimiques.',
        '2. Déduction des Agents : les Agents de son équipe discutent à voix haute et touchent les mots correspondants sur leur téléphone (ou via l’écran central).',
        '3. Révélation immédiate : si le mot est de votre couleur, vous continuez (jusqu’à Chiffre + 1 essais maximum). Si c’est un Civil neutre ou une carte adverse, le tour s’arrête immédiatement !',
        '4. Fin de tour volontaire : tant que votre équipe n’a pas fait d’erreur, elle peut appuyer sur « Terminer le tour » à tout moment pour sécuriser.',
      ],
      scoringOrRoles: [
        'Maître-Espion (1 par camp) : reçoit la carte clé secrète 5×5 sur son téléphone et donne l’indice.',
        'Agents de terrain : ne voient que les mots déjà retournés et déduisent les bons dossiers.',
        'Répartition des 25 cartes : 9 cartes de l’équipe qui commence, 8 de l’autre équipe, 7 Civils neutres (beiges) et 1 carte Assassin noire 💀.',
      ],
      winCondition:
        'La première équipe qui révèle tous ses agents (9 ou 8 cartes) gagne ! Attention : si une équipe clique sur la carte Assassin noire 💀, elle perd instantanément.',
      tips: 'L’indice « 0 » autorise un nombre illimité d’essais (utile pour rattraper un mot raté au tour précédent). N’utilise jamais un mot de la grille comme indice !',
    },
  },
  {
    id: 'loup_garou',
    tabLabel: 'Loup-Garou',
    shortTitle: 'Barakiville',
    title: 'La nuit tombe sur Barakiville : qui dévore les piliers de comptoir ?',
    subtitle: 'Yeux ouverts · Concertation des loups · Carnet de soupçons & 2e tour',
    tagline: 'Bluff & déduction · Loups coordonnés en silence · Vote secret + ballottage',
    description:
      'Personne ne ferme les yeux ! La nuit, les Baraki-Garous se concertent en silence sur leurs cibles pendant que tous les autres notent leurs soupçons sur le même écran de joueurs. Le jour, le village vote à bulletin secret avec dépouillement complet et 2e tour en cas d’égalité.',
    shortRule:
      'Yeux ouverts ! Les loups se concertent en silence la nuit pendant que chacun note ses soupçons sur les autres joueurs. Le jour, vote à bulletin secret et ballottage si égalité.',
    minPlayersLabel: '3 à 20 joueurs',
    heroImage: './src/assets/images/hero_loupgarou_village_1796473398260.jpg',
    heroAlt: 'Place de village belge au clair de lune avec taverne, loups-garous, boule de cristal et potions',
    accentHex: '#F43F5E',
    badgeText: 'Bluff & rôles secrets',
    primaryBtnClass: 'bg-rose-500 hover:bg-rose-400 text-white',
    activeTabClass: 'bg-rose-500 text-white border-rose-400 shadow-lg shadow-rose-500/25',
    cardBorderClass: 'border-rose-400/35',
    highlights: [
      { title: 'Concertation des loups', detail: 'Les Baraki-Garous proposent et alignent leur cible en silence avant de verrouiller.' },
      { title: 'Carnet de soupçons', detail: 'La nuit, ceux qui n’agissent pas notent leurs soupçons sur les joueurs puis confirment.' },
      { title: 'Vote secret & 2e tour', detail: 'Urne secrète, dépouillement nominatif et ballottage automatique en cas d’égalité.' },
    ],
    detailedRules: {
      overview:
        'Un jeu de bluff et de déduction où personne n’a jamais besoin de fermer les yeux ni d’être maître du jeu. L’appli synchronise la concertation des loups, un carnet de soupçons discret pour toute la table, et un vote du village à bulletin secret.',
      setup:
        'L’écran central active ou désactive les rôles spéciaux (Madame Irma, Tonton Pharmacien, Garde-Chasse, Cupidon) et lance la partie. Chaque joueur maintient le bouclier de son téléphone pour consulter son rôle en cachette.',
      turnSteps: [
        '1. Nuit — Concertation & Carnet : pendant les phases nocturnes, les loups voient les propositions et signaux tactiques de leurs alliés avant de verrouiller leur proie. Tous les autres joueurs vivants voient la même grille de joueurs pour y noter leurs soupçons (Fiable, Louche, Loup) puis valider « Je ne vote pas » au même rythme.',
        '2. Aube : l’écran central révèle les victimes de la nuit (et le rôle des joueurs éliminés). Si le Garde-Chasse meurt, il tire immédiatement sur un suspect.',
        '3. Vote secret du Village : personne ne voit qui vote pour qui pendant le scrutin. Chaque habitant peut ajuster son bulletin jusqu’au dépouillement.',
        '4. Dépouillement & 2e tour : à la clôture, tous les bulletins sont révélés ! En cas d’égalité en tête, l’animateur peut lancer un 2e tour (ballottage) limité aux ex æquo ou passer à la nuit.',
      ],
      scoringOrRoles: [
        'Baraki-Garou 🐺 (Loups) : se concertent en silence chaque nuit (propositions + signaux 🎯/👍/⚠️/🔄) puis verrouillent leur victime.',
        'Madame Irma 🔮 (Voyante) : découvre chaque nuit le rôle secret d’un joueur vivant.',
        'Tonton Pharmacien 🧪 (Sorcière) : possède 1 Potion de Réanimation (sauve la cible des loups) et 1 Fiole Empoisonnée (élimine 1 joueur) pour toute la partie.',
        'Garde-Chasse 🔫 : dès qu’il est éliminé, abat immédiatement le joueur de son choix.',
        'Cupidon de Kermesse 💘 : unit 2 Amoureux la 1re nuit (si l’un meurt, l’autre meurt de chagrin).',
        'Pilier de Comptoir 🍺 (Villageois) : tient son carnet de soupçons la nuit au même rythme que les autres et mène le vote le jour.',
      ],
      winCondition:
        'Le Village gagne dès que tous les Baraki-Garous sont éliminés. Les Loups gagnent dès qu’ils sont au moins aussi nombreux que les Villageois restants. Si 2 Amoureux de camps opposés survivent seuls ensemble, ils gagnent à deux !',
      tips: 'Utilise le carnet de soupçons la nuit pour noter tes impressions sur les autres joueurs tout en gardant exactement le même rythme de tapotement que les loups !',
    },
  },
  {
    id: 'qui_suis_je',
    tabLabel: 'Qui Suis-Je ?',
    shortTitle: 'Post-It Barak',
    title: 'Tout le monde connaît ton personnage… sauf toi !',
    subtitle: '200+ personnages & personnalités · Tours de questions · Mot neuf à chaque point',
    tagline: 'Post-it virtuel sur le front · Questions Oui/Non · +1 pt & nouveau personnage dès que tu trouves',
    description:
      'Chaque joueur reçoit une célébrité ou un personnage fictif collé virtuellement sur le front. Sur ton téléphone, tu vois les personnages de TOUS les autres joueurs mais jamais le tien ! Chacun pose une question à son tour jusqu’à deviner son identité.',
    shortRule:
      'Vois les personnages de tous les autres joueurs sur ton téléphone, jamais le tien. Pose une question à ton tour : si tu trouves, tu gagnes +1 pt et un nouveau personnage pendant que les autres gardent le leur !',
    minPlayersLabel: '2 à 20 joueurs',
    heroImage: './src/assets/images/hero_quisuisje_barak_1796481680511.jpg',
    heroAlt: 'Amis autour d’une table de bistrot belge avec un post-it mystère collé sur le front',
    accentHex: '#A855F7',
    badgeText: 'Déduction & questions',
    primaryBtnClass: 'bg-violet-400 hover:bg-violet-300 text-slate-950',
    activeTabClass: 'bg-violet-400 text-slate-950 border-violet-300 shadow-lg shadow-violet-500/20',
    cardBorderClass: 'border-violet-400/35',
    highlights: [
      { title: 'Ton front reste secret', detail: 'Tu vois le personnage de chaque pote sur ton téléphone, jamais le tien (ni sur la télé).' },
      { title: 'Questions à tour de rôle', detail: 'Chacun pose 1 question Oui/Non à son tour pour remonter la piste.' },
      { title: '+1 pt & mot suivant', detail: 'Dès que tu trouves ton personnage, tu marques +1 pt et tu en tires un nouveau — les autres continuent !' },
    ],
    detailedRules: {
      overview:
        'Un grand classique du post-it sur le front adapté sans papier ni stylo ! Chaque téléphone affiche la liste des personnages secrets de toute la table… excepté le sien. L’écran central suit les tours et le score sans jamais spoiler un seul mot.',
      setup:
        'L’écran central choisit l’objectif de points (3, 5, 7 ou 10 points) et distribue automatiquement un personnage ou une personnalité différente à chaque joueur.',
      turnSteps: [
        '1. Regarde les autres, jamais toi : sur ton téléphone, consulte le personnage attribué à chacun de tes amis. Le tien reste affiché « ❓ Mystère ».',
        '2. Pose ta question à ton tour : quand c’est ton tour indiqué sur la télé et ton téléphone, pose une question fermée (Oui / Non / Peut-être) aux autres joueurs — par exemple « Suis-je un personnage réel ? » ou « Suis-je Belge ? ».',
        '3. Tentative de réponse : à ton tour, si tu penses savoir qui tu es, annonce le nom à voix haute ! Si toute la table confirme que c’est juste, l’écran central valide « A trouvé ! ».',
        '4. Relance immédiate : le joueur qui vient de trouver marque +1 point et reçoit aussitôt un TOUT NOUVEAU personnage secret. Tous les autres conservent le personnage qu’ils n’ont pas encore deviné et la partie continue !',
      ],
      scoringOrRoles: [
        '+1 point : attribué chaque fois qu’un joueur devine correctement son personnage actuel.',
        'Personnage conservé : les joueurs qui n’ont pas encore trouvé gardent exactement le même personnage jusqu’à ce qu’ils le devinent (ou demandent un changement si c’est introuvable).',
        'Écran central anti-spoil : pendant la partie, la télé n’affiche aucun personnage encore caché, seulement l’ordre des tours, les scores et les mots déjà trouvés.',
      ],
      winCondition:
        'Le premier joueur à atteindre l’objectif de points fixé (ex. 5 personnages trouvés) remporte la partie ! Au podium, tous les personnages restants sont enfin dévoilés.',
      tips: 'Commence toujours par cibler large : Réel ou Fictif ? Vivant ou Mort ? Humain ou Animal ? Ciné, Sport ou Musique ?',
    },
  },
];

// =========================================================================
// MOUTON MOUTON — Prompts + Smart French Normalization & Grouping
// =========================================================================

export const MOUTON_PROMPTS: MoutonPromptItem[] = MOUTON_PROMPTS_BANK;

const FRENCH_STOPWORDS = new Set([
  'le',
  'la',
  'les',
  'l',
  'un',
  'une',
  'des',
  'du',
  'de',
  'd',
  'au',
  'aux',
  'mon',
  'ma',
  'mes',
  'ton',
  'ta',
  'tes',
  'son',
  'sa',
  'ses',
  'chez',
  'sur',
  'dans',
  'pour',
  'en',
  'et',
  'a',
  'ou',
]);

function cleanBaseMoutonText(raw: string): string {
  return (raw || '')
    .toLowerCase()
    .replace(/œ/g, 'oe')
    .replace(/æ/g, 'ae')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['’`\-_/.,!?"]/g, ' ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .trim();
}

function singularizeFrenchToken(tok: string): string {
  if (tok.length >= 5 && tok.endsWith('eaux')) return tok.slice(0, -1);
  if (tok.length >= 5 && tok.endsWith('aux')) return `${tok.slice(0, -3)}al`;
  if (tok.length >= 4 && tok.endsWith('eux')) return tok.slice(0, -1);
  if (tok.length >= 4 && (tok.endsWith('s') || tok.endsWith('x'))) {
    return tok.slice(0, -1);
  }
  return tok;
}

export function normalizeMoutonAnswer(raw: string): string {
  const cleaned = cleanBaseMoutonText(raw);
  if (!cleaned) return '';
  const tokens = cleaned
    .split(/\s+/)
    .filter((tok) => tok && !FRENCH_STOPWORDS.has(tok))
    .map(singularizeFrenchToken);

  return tokens.join(' ') || cleaned;
}

function phoneticToken(tok: string): string {
  if (!tok) return '';
  let s = tok;
  // Common French pronunciation & spelling equivalences
  s = s.replace(/oign/g, 'oN');
  s = s.replace(/sch|sh|ch/g, 'C');
  s = s.replace(/ph/g, 'f');
  s = s.replace(/qu/g, 'k');
  s = s.replace(/gu(?=[eiy])/g, 'g');
  s = s.replace(/ge(?=[aou])/g, 'j');
  s = s.replace(/gn/g, 'N');
  s = s.replace(/([aeiouy])s([aeiouy])/g, '$1z$2');
  s = s.replace(/ss|sc(?=[eiy])|c(?=[eiy])/g, 's');
  s = s.replace(/ck|c|q/g, 'k');
  s = s.replace(/g(?=[eiy])/g, 'j');
  s = s.replace(/eau|au/g, 'o');
  s = s.replace(/ou/g, 'u');
  s = s.replace(/oi|oy/g, 'W');
  s = s.replace(/oeu|eu/g, 'E');
  s = s.replace(/ai|ei|ey|ay/g, 'e');
  if (s.length >= 4 && s.endsWith('et')) {
    s = `${s.slice(0, -2)}e`;
  }
  s = s.replace(/(ain|aim|ein|in|im|yn|ym)(?![aeiouyh])/g, 'I');
  s = s.replace(/(an|am|en|em)(?![aeiouyh])/g, 'A');
  s = s.replace(/(on|om)(?![aeiouyh])/g, 'O');
  s = s.replace(/y/g, 'i');
  s = s.replace(/h/g, '');
  s = s.replace(/w/g, 'v');
  // Collapse double consonants/vowels (fritte -> frite, mayonaise -> mayonnaise)
  s = s.replace(/(.)\1+/g, '$1');
  // Strip silent trailing 'e' on longer words
  if (s.length >= 4 && s.endsWith('e')) {
    s = s.slice(0, -1);
  }
  // Strip silent trailing consonants on longer French words (chocolat -> chokola)
  if (s.length >= 5 && /[tdpxz]$/.test(s)) {
    s = s.slice(0, -1);
  }
  return s;
}

export function toFrenchPhonetic(norm: string): string {
  if (!norm) return '';
  return norm
    .split(/\s+/)
    .filter(Boolean)
    .map(phoneticToken)
    .join(' ');
}

function damerauLevenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    new Array<number>(n + 1).fill(0)
  );
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let val = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
      if (
        i > 1 &&
        j > 1 &&
        a[i - 1] === b[j - 2] &&
        a[i - 2] === b[j - 1]
      ) {
        val = Math.min(val, dp[i - 2][j - 2] + cost);
      }
      dp[i][j] = val;
    }
  }
  return dp[m][n];
}

function isNearMatch(a: string, b: string, phonA: string, phonB: string): boolean {
  if (!a || !b) return false;
  if (a === b) return true;

  // Compound spacing & hyphen differences ("coca cola" vs "cocacola", "hot-dog" vs "hotdog")
  const compactA = a.replace(/\s+/g, '');
  const compactB = b.replace(/\s+/g, '');
  if (compactA.length >= 4 && compactA === compactB) return true;

  // Exact French phonetic match (accents, ph/f, qu/c/k, eau/au/o, double letters, silent endings)
  if (phonA.length >= 3 && phonA === phonB) return true;
  const compactPhonA = phonA.replace(/\s+/g, '');
  const compactPhonB = phonB.replace(/\s+/g, '');
  if (compactPhonA.length >= 4 && compactPhonA === compactPhonB) return true;

  // Order-insensitive multi-word match ("frite sauce" vs "sauce frite")
  const wordsA = a.split(/\s+/).filter(Boolean).sort();
  const wordsB = b.split(/\s+/).filter(Boolean).sort();
  if (wordsA.length >= 2 && wordsA.length === wordsB.length) {
    if (wordsA.every((w, i) => w === wordsB[i] || toFrenchPhonetic(w) === toFrenchPhonetic(wordsB[i]))) {
      return true;
    }
  }

  // Fuzzy spelling typos via Damerau-Levenshtein on compact normalized & phonetic forms
  const minNormLen = Math.min(compactA.length, compactB.length);
  if (minNormLen >= 4 && Math.abs(compactA.length - compactB.length) <= 2) {
    const dist = damerauLevenshtein(compactA, compactB);
    if (dist <= 1) {
      if (minNormLen >= 6 || compactPhonA[0] === compactPhonB[0]) {
        return true;
      }
    }
    if (minNormLen >= 7 && dist <= 2) {
      return true;
    }
  }

  const minPhonLen = Math.min(compactPhonA.length, compactPhonB.length);
  if (minPhonLen >= 5 && Math.abs(compactPhonA.length - compactPhonB.length) <= 1) {
    const phonDist = damerauLevenshtein(compactPhonA, compactPhonB);
    if (phonDist <= 1 && compactPhonA[0] === compactPhonB[0]) {
      return true;
    }
  }

  return false;
}

function pickCanonicalMoutonLabel(entries: MoutonAnswerEntry[]): string {
  const counts = new Map<string, { display: string; count: number; score: number }>();
  for (const entry of entries) {
    const trimmed = entry.rawAnswer.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    const hasAccent = /[àâäéèêëîïôöùûüçœæ]/i.test(trimmed) ? 1 : 0;
    const hasMixedOrCap = /^[A-ZÀÂÄÉÈÊËÎÏÔÖÙÛÜÇ]/.test(trimmed) ? 1 : 0;
    const existing = counts.get(key);
    if (existing) {
      existing.count += 1;
    } else {
      counts.set(key, {
        display: trimmed,
        count: 1,
        score: hasAccent * 2 + hasMixedOrCap,
      });
    }
  }
  const ranked = Array.from(counts.values()).sort(
    (a, b) => b.count - a.count || b.score - a.score || b.display.length - a.display.length
  );
  return ranked[0]?.display ?? entries[0].rawAnswer.trim();
}

export function autoGroupMoutonAnswers(entries: MoutonAnswerEntry[]): MoutonAnswerGroup[] {
  const nonEmpty = entries.filter((e) => e.rawAnswer.trim().length > 0);
  const clusters: Array<{
    norms: Array<{ norm: string; phon: string }>;
    entries: MoutonAnswerEntry[];
  }> = [];

  for (const entry of nonEmpty) {
    const norm = normalizeMoutonAnswer(entry.rawAnswer);
    const phon = toFrenchPhonetic(norm);
    const match = clusters.find((c) =>
      c.norms.some((item) => isNearMatch(item.norm, norm, item.phon, phon))
    );
    if (match) {
      match.entries.push(entry);
      match.norms.push({ norm, phon });
    } else {
      clusters.push({ norms: [{ norm, phon }], entries: [entry] });
    }
  }

  return clusters
    .map((cluster, idx) => ({
      id: `grp-${idx + 1}`,
      label: pickCanonicalMoutonLabel(cluster.entries),
      entries: cluster.entries,
      isMajority: false,
      isBlackSheep: false,
    }))
    .sort((a, b) => b.entries.length - a.entries.length);
}

export interface MoutonMergeSuggestion {
  sourceGroupId: string;
  targetGroupId: string;
  sourceLabel: string;
  targetLabel: string;
}

export function findMoutonMergeSuggestions(
  groups: MoutonAnswerGroup[]
): MoutonMergeSuggestion[] {
  if (groups.length < 2) return [];
  const parsed = groups.map((g) => {
    const norm = normalizeMoutonAnswer(g.label);
    const phon = toFrenchPhonetic(norm);
    const tokens = norm.split(/\s+/).filter((t) => t.length >= 3);
    const phonTokens = phon.split(/\s+/).filter((t) => t.length >= 3);
    return { g, norm, phon, compact: norm.replace(/\s+/g, ''), tokens, phonTokens };
  });

  const suggestions: MoutonMergeSuggestion[] = [];
  const usedIds = new Set<string>();

  for (let i = 0; i < parsed.length; i++) {
    if (usedIds.has(parsed[i].g.id)) continue;
    for (let j = i + 1; j < parsed.length; j++) {
      if (usedIds.has(parsed[j].g.id)) continue;
      const a = parsed[i];
      const b = parsed[j];
      if (!a.norm || !b.norm) continue;

      const sharedToken = a.tokens.some((ta) =>
        b.tokens.some(
          (tb) =>
            ta === tb ||
            (ta.length >= 4 && tb.length >= 4 && (ta.startsWith(tb) || tb.startsWith(ta)))
        )
      );
      const sharedPhonToken = a.phonTokens.some((pa) =>
        b.phonTokens.some((pb) => pa.length >= 4 && pb.length >= 4 && pa === pb)
      );
      const closeSpelling =
        Math.min(a.compact.length, b.compact.length) >= 4 &&
        damerauLevenshtein(a.compact, b.compact) <= 2;

      if (sharedToken || sharedPhonToken || closeSpelling) {
        suggestions.push({
          sourceGroupId: b.g.id,
          targetGroupId: a.g.id,
          sourceLabel: b.g.label,
          targetLabel: a.g.label,
        });
        usedIds.add(a.g.id);
        usedIds.add(b.g.id);
        break;
      }
    }
  }
  return suggestions;
}

export function evaluateMoutonGroups(groups: MoutonAnswerGroup[]): {
  evaluatedGroups: MoutonAnswerGroup[];
  roundWinnersIds: string[];
  blackSheepPlayerId: string | null;
} {
  if (groups.length === 0) {
    return { evaluatedGroups: [], roundWinnersIds: [], blackSheepPlayerId: null };
  }

  const maxSize = Math.max(...groups.map((g) => g.entries.length));
  const roundWinnersIds: string[] = [];
  const singletonGroups = groups.filter((g) => g.entries.length === 1);
  // Black sheep only strikes if there is strictly ONE isolated outlier (classic fun tension)
  // AND at least one group formed a herd of >= 2 (or 2+ answers total)
  const blackSheepPlayerId =
    singletonGroups.length === 1 && groups.length >= 2
      ? singletonGroups[0].entries[0].playerId
      : null;

  const evaluatedGroups = groups.map((g) => {
    const isMajority = maxSize >= 2 && g.entries.length === maxSize;
    const isBlackSheep =
      blackSheepPlayerId !== null &&
      g.entries.length === 1 &&
      g.entries[0].playerId === blackSheepPlayerId;

    if (isMajority) {
      g.entries.forEach((e) => roundWinnersIds.push(e.playerId));
    }

    return {
      ...g,
      isMajority,
      isBlackSheep,
    };
  });

  return { evaluatedGroups, roundWinnersIds, blackSheepPlayerId };
}

// =========================================================================
// CODE NAME (CODE BARAK) — 25-Card Grid & Rich French/Belgian Word Pool
// =========================================================================

export const CODENAMES_WORDS: string[] = Array.from(new Set(CODENAMES_WORDS_BANK));

function shufflePick<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function shuffleQuiSuisJeDeck(excludeNames: Set<string> = new Set()): QuiSuisJeCharacterItem[] {
  const seen = new Set<string>();
  const unique = QUI_SUIS_JE_CHARACTERS_BANK.filter((item) => {
    const key = item.name.toLowerCase();
    if (seen.has(key) || excludeNames.has(item.name)) return false;
    seen.add(key);
    return true;
  });
  return shufflePick(unique);
}

export function generateCodenamesBoard(): {
  boardId: string;
  startingTeam: 'red' | 'blue';
  words: string[];
  colors: CodenamesCardColor[];
} {
  const uniqueWords = Array.from(new Set(CODENAMES_WORDS));
  const pickedWords = shufflePick(uniqueWords).slice(0, 25);
  const startingTeam: 'red' | 'blue' = Math.random() < 0.5 ? 'red' : 'blue';
  const secondTeam: 'red' | 'blue' = startingTeam === 'red' ? 'blue' : 'red';

  const rawColors: CodenamesCardColor[] = [
    ...Array<CodenamesCardColor>(9).fill(startingTeam),
    ...Array<CodenamesCardColor>(8).fill(secondTeam),
    ...Array<CodenamesCardColor>(7).fill('neutral'),
    'assassin',
  ];

  return {
    boardId: `cn-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    startingTeam,
    words: pickedWords,
    colors: shufflePick(rawColors),
  };
}

// =========================================================================
// LOUP-GAROU DE BARAKIVILLE — Roles, Deck Builder & Win Conditions
// =========================================================================

export interface LoupGarouRoleMeta {
  id: LoupGarouRoleId;
  name: string;
  classicName: string;
  emoji: string;
  camp: 'village' | 'loups';
  accentClass: string;
  description: string;
}

export const LOUP_GAROU_ROLES_META: Record<LoupGarouRoleId, LoupGarouRoleMeta> = {
  loup: {
    id: 'loup',
    name: 'Baraki-Garou',
    classicName: 'Loup-Garou',
    emoji: '🐺',
    camp: 'loups',
    accentClass: 'text-rose-300 border-rose-500/60 bg-rose-950/50',
    description:
      'Chaque nuit, tu te concertes avec tes compères loups pour dévorer un habitant de Barakiville. Le jour, bluffe comme si de rien n’était !',
  },
  voyante: {
    id: 'voyante',
    name: 'Madame Irma',
    classicName: 'Voyante',
    emoji: '🔮',
    camp: 'village',
    accentClass: 'text-violet-300 border-violet-500/60 bg-violet-950/50',
    description:
      'Chaque nuit, tu consultes ta boule de cristal pour découvrir le vrai rôle secret d’un joueur autour de la table.',
  },
  sorciere: {
    id: 'sorciere',
    name: 'Tonton Pharmacien',
    classicName: 'Sorcière',
    emoji: '🧪',
    camp: 'village',
    accentClass: 'text-emerald-300 border-emerald-500/60 bg-emerald-950/50',
    description:
      'Tu disposes pour toute la partie d’une Potion de Réanimation (pour sauver la victime des loups) et d’une Fiole Empoisonnée pour éliminer un suspect la nuit.',
  },
  chasseur: {
    id: 'chasseur',
    name: 'Garde-Chasse',
    classicName: 'Chasseur',
    emoji: '🔫',
    camp: 'village',
    accentClass: 'text-amber-300 border-amber-500/60 bg-amber-950/50',
    description:
      'Si les loups ou le village te suppriment, tu dégaines dans ton dernier souffle pour emporter un joueur de ton choix dans la tombe !',
  },
  cupidon: {
    id: 'cupidon',
    name: 'Cupidon de Kermesse',
    classicName: 'Cupidon',
    emoji: '💘',
    camp: 'village',
    accentClass: 'text-pink-300 border-pink-500/60 bg-pink-950/50',
    description:
      'La 1re nuit, tu unis 2 joueurs par un coup de foudre : si l’un meurt, l’autre meurt de chagrin. S’ils viennent de camps opposés, leur objectif devient de survivre à deux !',
  },
  villageois: {
    id: 'villageois',
    name: 'Pilier de Comptoir',
    classicName: 'Simple Villageois',
    emoji: '🍺',
    camp: 'village',
    accentClass: 'text-sky-300 border-sky-500/60 bg-sky-950/50',
    description:
      'Aucun pouvoir nocturne, juste ton flair légendaire de comptoir, ton sens de l’observation et ton vote de jour pour débusquer les Baraki-Garous !',
  },
};

export function assignLoupGarouRoles(
  playerIds: string[],
  enabled: { voyante: boolean; sorciere: boolean; chasseur: boolean; cupidon: boolean }
): Record<string, LoupGarouRoleId> {
  const n = playerIds.length;
  const wolfCount = n >= 12 ? 3 : n >= 6 ? 2 : 1;
  const deck: LoupGarouRoleId[] = Array<LoupGarouRoleId>(wolfCount).fill('loup');

  if (enabled.voyante && deck.length < n) deck.push('voyante');
  if (enabled.sorciere && deck.length < n) deck.push('sorciere');
  if (enabled.chasseur && deck.length < n && n >= 4) deck.push('chasseur');
  if (enabled.cupidon && deck.length < n && n >= 5) deck.push('cupidon');

  while (deck.length < n) {
    deck.push('villageois');
  }

  const shuffledRoles = shufflePick(deck);
  const result: Record<string, LoupGarouRoleId> = {};
  playerIds.forEach((pid, idx) => {
    result[pid] = shuffledRoles[idx];
  });
  return result;
}

export function evaluateLoupGarouVictory(
  players: Array<{ id: string; alive: boolean; role: LoupGarouRoleId }>,
  lovers: [string, string] | null
): { winnerSide: 'village' | 'loups' | 'amoureux' | 'egalite'; winReason: string } | null {
  const alive = players.filter((p) => p.alive);
  if (alive.length === 0) {
    return {
      winnerSide: 'egalite',
      winReason: 'Tout le village de Barakiville a péri ! Match nul tragique.',
    };
  }

  if (
    lovers &&
    alive.length === 2 &&
    alive.some((p) => p.id === lovers[0]) &&
    alive.some((p) => p.id === lovers[1])
  ) {
    return {
      winnerSide: 'amoureux',
      winReason: 'Seuls les deux Amoureux ont survécu à la nuit et au village !',
    };
  }

  const aliveWolves = alive.filter((p) => p.role === 'loup').length;
  const aliveVillagers = alive.length - aliveWolves;

  if (aliveWolves === 0) {
    return {
      winnerSide: 'village',
      winReason: 'Tous les Baraki-Garous ont été démasqués : la taverne est sauvée !',
    };
  }

  if (aliveWolves >= aliveVillagers) {
    return {
      winnerSide: 'loups',
      winReason: 'Les Baraki-Garous sont désormais en majorité dans Barakiville !',
    };
  }

  return null;
}
