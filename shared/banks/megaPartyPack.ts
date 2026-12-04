import type { Question } from '../types';

function seededPick<T>(pool: T[], seedStr: string, count: number): T[] {
  let hash = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    hash ^= seedStr.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i--) {
    hash ^= hash << 13;
    hash ^= hash >>> 17;
    hash ^= hash << 5;
    const j = Math.abs(hash) % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

// 1. Mythology (25 * 2 = 50 questions in culture_g)
const MYTHOLOGY = [
  { name: 'Zeus (Jupiter)', role: 'Roi des dieux, maître de la foudre et du ciel', pantheon: 'grecque' },
  { name: 'Héra (Junon)', role: 'Déesse du mariage et de la fécondité, épouse de Zeus', pantheon: 'grecque' },
  { name: 'Athéna (Minerve)', role: 'Déesse de la sagesse et de la stratégie militaire', pantheon: 'grecque' },
  { name: 'Apollon', role: 'Dieu des arts, de la musique, de la lumière et des oracles', pantheon: 'grecque' },
  { name: 'Artémis (Diane)', role: 'Déesse de la chasse et de la nature sauvage', pantheon: 'grecque' },
  { name: 'Arès (Mars)', role: 'Dieu de la guerre sanglante et de la brutalité', pantheon: 'grecque' },
  { name: 'Aphrodite (Vénus)', role: 'Déesse de l’amour et de la beauté', pantheon: 'grecque' },
  { name: 'Héphaïstos (Vulcain)', role: 'Dieu du feu, des volcans et de la forge', pantheon: 'grecque' },
  { name: 'Hermès (Mercure)', role: 'Messager des dieux, dieu des voyageurs et des voleurs', pantheon: 'grecque' },
  { name: 'Dionysos (Bacchus)', role: 'Dieu de la vigne, du vin, de la fête et du théâtre', pantheon: 'grecque' },
  { name: 'Hadès (Pluton)', role: 'Dieu des Enfers et des richesses souterraines', pantheon: 'grecque' },
  { name: 'Déméter (Cérès)', role: 'Déesse de l’agriculture et des moissons', pantheon: 'grecque' },
  { name: 'Cronos (Saturne)', role: 'Titan du temps, père de Zeus', pantheon: 'grecque' },
  { name: 'Odin', role: 'Père de tous les dieux, maître de la sagesse et de la guerre', pantheon: 'nordique' },
  { name: 'Thor', role: 'Dieu du tonnerre armé du marteau Mjöllnir', pantheon: 'nordique' },
  { name: 'Loki', role: 'Dieu de la malice, de la ruse et des métamorphoses', pantheon: 'nordique' },
  { name: 'Freyja', role: 'Déesse de l’amour, de la beauté et de la magie', pantheon: 'nordique' },
  { name: 'Rê (Râ)', role: 'Dieu du Soleil créateur à tête de faucon', pantheon: 'égyptienne' },
  { name: 'Anubis', role: 'Dieu de l’embaumement et des morts à tête de chacal', pantheon: 'égyptienne' },
  { name: 'Osiris', role: 'Dieu de l’au-delà et de la résurrection', pantheon: 'égyptienne' },
  { name: 'Isis', role: 'Déesse protectrice et magicienne, épouse d’Osiris', pantheon: 'égyptienne' },
  { name: 'Horus', role: 'Dieu du ciel à tête de faucon, fils d’Isis et Osiris', pantheon: 'égyptienne' },
];

// 2. Cult TV Series & Cartoons (35 * 2 = 70 questions in pop_culture)
const TV_SERIES = [
  { title: 'Kaamelott', fact: 'Alexandre Astier y joue le roi Arthur entouré de chevaliers catastrophiques', setting: 'La Table Ronde en Bretagne' },
  { title: 'Caméra Café', fact: 'Toutes les scènes sont filmées du point de vue de la machine à café', setting: 'Une pause café en entreprise' },
  { title: 'H', fact: 'Réunit Jamel Debbouze, Éric Judor et Ramzy Bedia dans un hôpital complètement fou', setting: 'Un hôpital en banlieue parisienne' },
  { title: 'Un gars, une fille', fact: 'Jean Dujardin et Alexandra Lamy y incarnent Chouchou et Loulou', setting: 'Le quotidien d’un couple' },
  { title: 'Scènes de ménages', fact: 'Porte-étendard des couples français dont Huguette et Raymond', setting: 'Des sketchs de couples' },
  { title: 'Friends', fact: 'Six amis new-yorkais se retrouvent tout le temps au café Central Perk', setting: 'Manhattan à New York' },
  { title: 'How I Met Your Mother', fact: 'Barney Stinson répète sans cesse « Légendaire ! » (Legen-wait-for-it-dary!)', setting: 'Un bar irlandais (MacLaren’s) à New York' },
  { title: 'The Big Bang Theory', fact: 'Sheldon Cooper occupe toujours sa place précise sur le canapé', setting: 'Pasadena en Californie' },
  { title: 'Breaking Bad', fact: 'Un professeur de chimie nommé Walter White se lance dans un trafic illégal', setting: 'Albuquerque au Nouveau-Mexique' },
  { title: 'Game of Thrones', fact: 'Tout le monde se bat pour s’asseoir sur le Trône de Fer et « l’hiver vient »', setting: 'Westeros et Essos' },
  { title: 'La Casa de Papel', fact: 'Les braqueurs portent des masques de Salvador Dalí et des noms de villes', setting: 'La Fabrique nationale de la monnaie à Madrid' },
  { title: 'Stranger Things', fact: 'Des ados affrontent le Monde à l’Envers (Upside Down) et le Démogorgon', setting: 'Hawkins dans l’Indiana (années 80)' },
  { title: 'The Office (US)', fact: 'Michael Scott dirige maladroitement une entreprise de papier', setting: 'Scranton chez Dunder Mifflin' },
  { title: 'Les Simpson', fact: 'Homer Simpson travaille à la centrale nucléaire et adore les donuts roses', setting: 'Springfield' },
  { title: 'South Park', fact: 'Kenny meurt presque à chaque épisode dans les premières saisons', setting: 'Une petite ville du Colorado' },
  { title: 'Malcolm', fact: 'Un jeune surdoué vit au milieu d’une famille totalement ingérable', setting: 'Une maison chaotique de banlieue américaine' },
  { title: 'Ma famille d’abord', fact: 'Michael Kyle éduque ses enfants à coups de sarcasmes et de défis absurdes', setting: 'Stamford dans le Connecticut' },
  { title: 'Bref.', fact: 'Kyan Khojandi raconte sa vie parisienne en épisodes ultra-rapides de 2 minutes', setting: 'Paris' },
  { title: 'Dix pour cent', fact: 'Des agents artistiques gèrent les caprices de vraies stars de cinéma', setting: 'L’agence ASK à Paris' },
  { title: 'Lupin', fact: 'Omar Sy incarne Assane Diop, gentleman cambrioleur inspiré par Maurice Leblanc', setting: 'Paris et le Louvre' },
  { title: 'Squid Game', fact: '456 joueurs endettés participent à des jeux d’enfants mortels pour 45,6 milliards de wons', setting: 'Une île secrète en Corée du Sud' },
  { title: 'Astérix et Obélix (dessins animés)', fact: 'Les Gaulois résistent grâce à la potion magique de Panoramix', setting: 'Un petit village d’Armorique' },
  { title: 'Scooby-Doo', fact: 'Un grand danois peureux et quatre jeunes enquêtent à bord de la Mystery Machine', setting: 'Des manoirs hantés bidons' },
  { title: 'Dragon Ball Z', fact: 'Sangoku et Vegeta se transforment en Super Saiyan pour protéger la Terre', setting: 'La Terre et Namek' },
  { title: 'Naruto', fact: 'Un jeune ninja rêve de devenir Hokage et adore manger des ramens', setting: 'Le village caché de Konoha' },
  { title: 'One Piece', fact: 'Monkey D. Luffy veut devenir le roi des pirates grâce au fruit du Gum-Gum', setting: 'Grand Line' },
];

// 3. Wines, Beers & Drinks of France & World (30 entries -> 60 questions in apero)
const WINES_BEERS = [
  { name: 'le Champagne', region: 'Champagne (Reims / Épernay)', type: 'Vin effervescent (méthode champenoise)' },
  { name: 'le Chablis', region: 'Bourgogne (Yonne)', type: 'Vin blanc sec (100 % Chardonnay)' },
  { name: 'le Beaujolais Nouveau', region: 'Beaujolais (nord de Lyon)', type: 'Vin rouge primeur fruité (Gamay) sorti le 3e jeudi de novembre' },
  { name: 'le Sauternes', region: 'Bordeaux (Gironde)', type: 'Vin blanc liquoreux (souvent servi avec foie gras ou roquefort)' },
  { name: 'le Gewurztraminer', region: 'Alsace', type: 'Vin blanc aromatique aux notes de litchi et de rose' },
  { name: 'le Sancerre', region: 'Vallée de la Loire (Cher)', type: 'Vin blanc sec (Sauvignon) — et un peu de rouge/rosé' },
  { name: 'le Châteauneuf-du-Pape', region: 'Vallée du Rhône méridionale', type: 'Vin rouge puissant (et blanc) cultivé sur galets roulés' },
  { name: 'le Côtes-de-Provence', region: 'Provence', type: 'Célèbre surtout pour ses vins rosés d’été' },
  { name: 'le Vin Jaune', region: 'Jura (Château-Chalon / Arbois)', type: 'Vin blanc sec élevé 6 ans sous voile en clavelin' },
  { name: 'le Muscadet', region: 'Loire-Atlantique (Nantes)', type: 'Vin blanc sec parfait avec les huîtres et fruits de mer' },
  { name: 'le Saint-Émilion', region: 'Bordeaux (rive droite)', type: 'Vin rouge prestigieux dominé par le Merlot' },
  { name: 'le Cognac', region: 'Charente / Charente-Maritime', type: 'Eau-de-vie de vin vieillie en fût de chêne' },
  { name: 'l’Armagnac', region: 'Gascogne (Gers / Landes)', type: 'La plus ancienne eau-de-vie de vin de France' },
  { name: 'le Calvados', region: 'Normandie', type: 'Eau-de-vie obtenue par distillation de cidre ou de poiré' },
  { name: 'le Cointreau', region: 'Angers (Maine-et-Loire)', type: 'Liqueur d’écorces d’oranges douces et amères' },
  { name: 'la Chartreuse', region: 'Isère (massif de la Chartreuse)', type: 'Liqueur verte ou jaune à base de 130 plantes fabriquée par les moines' },
  { name: 'le Génépi', region: 'Alpes', type: 'Liqueur de montagne macérée avec des brins d’armoise alpine' },
  { name: 'le Chouchen', region: 'Bretagne', type: 'Boisson fermentée à base de miel (hydromel breton)' },
  { name: 'la Guinness', region: 'Irlande (Dublin)', type: 'Bière brune sèche (Stout) à mousse crémeuse' },
  { name: 'la Chimay', region: 'Belgique (Wallonie)', type: 'Bière trappiste brassée au sein d’une abbaye' },
];

// 4. Tricky Logic, Everyday Fun & Beauf Debates (35 questions)
const FUN_TRAPS_AND_DEBATES: Array<{
  prompt: string;
  answer: string;
  wrongs: [string, string, string];
  punchline: string;
  cat: 'beauf' | 'culture_g' | 'insolite' | 'histoire_geo';
}> = [
  {
    prompt: 'Combien de mois dans une année civile comportent AU MOINS 28 jours ?',
    answer: 'Les 12 mois !',
    wrongs: ['1 seul (février)', '11 mois', '6 mois'],
    punchline: 'Tous les mois ont au moins 28 jours ! Classique pour piéger les plus pressés à la table.',
    cat: 'culture_g',
  },
  {
    prompt: 'Si vous participez à une course et que vous doublez le 2e, à quelle place êtes-vous maintenant ?',
    answer: '2e !',
    wrongs: ['1er !', '3e !', 'Dernier !'],
    punchline: 'Vous prenez la place du 2e que vous venez de doubler, pas celle du 1er !',
    cat: 'culture_g',
  },
  {
    prompt: 'Combien pèse le plus lourd entre 1 kg de plumes d’oie et 1 kg de plomb de chasse ?',
    answer: 'Exactement le même poids (1 kg)',
    wrongs: ['Le plomb est plus lourd', 'Les plumes sont plus lourdes', 'Ça dépend de la saison'],
    punchline: '1 kg = 1 kg, même si le sac de plumes prend tout le coffre de la voiture.',
    cat: 'culture_g',
  },
  {
    prompt: 'Un train électrique roule vers le nord à 120 km/h et le vent souffle vers l’est. Dans quel sens va la fumée ?',
    answer: 'Il n’y a pas de fumée, c’est un train électrique !',
    wrongs: ['Vers le sud-est', 'Vers le nord', 'Vers l’ouest'],
    punchline: 'Et voilà un point offert à ceux qui lisent la question jusqu’au bout.',
    cat: 'culture_g',
  },
  {
    prompt: 'Le père de Julie a 5 filles : Lala, Lélé, Lili, Lolo… comment s’appelle la 5e ?',
    answer: 'Julie !',
    wrongs: ['Lulu', 'Léa', 'Loulou'],
    punchline: 'C’est écrit dès les quatre premiers mots de la question !',
    cat: 'culture_g',
  },
  {
    prompt: 'Quel est le comble du chauve selon l’almanach des blagues de Tonton ?',
    answer: 'Avoir un cheveu sur la langue',
    wrongs: ['Acheter un casque de moto', 'Avoir froid aux oreilles', 'Perdre son peigne'],
    punchline: 'Suivi de près par le comble de l’électricien : ne pas être au courant.',
    cat: 'beauf',
  },
  {
    prompt: 'Quel est le comble du jardinier selon le répertoire sacré du camping ?',
    answer: 'Raconter des salades (ou se planter)',
    wrongs: ['Avoir une pelle mécanique', 'Manger des tomates', 'Couper son tuyau d’arrosage'],
    punchline: '« Et puis être au bout du rouleau pour le papier peint ! »',
    cat: 'beauf',
  },
  {
    prompt: 'Quel est le comble du plombier ?',
    answer: 'Avoir une fuite de mémoire',
    wrongs: ['Boire de l’eau minérale', 'Aimer les tuyaux de course', 'Perdre sa clé à molette'],
    punchline: 'Blague validée par tous les tontons belges autour du barbecue.',
    cat: 'beauf',
  },
  {
    prompt: 'Comment appelle-t-on un boomerang qui ne revient pas quand on le lance ?',
    answer: 'Un bâton',
    wrongs: ['Un frisbee cassé', 'Un boomerang timide', 'Une erreur de fabrication'],
    punchline: 'Simple, efficace, imparable au dessert.',
    cat: 'beauf',
  },
  {
    prompt: 'Que fait une fraise sur un cheval au galop ?',
    answer: 'Tagada !',
    wrongs: ['Elle fait de la confiture', 'Elle met son casque', 'Elle tombe dans l’herbe'],
    punchline: 'Tagada-tagada-tagada… celle-là, elle ne vieillit jamais.',
    cat: 'beauf',
  },
  {
    prompt: 'Quelle est la différence entre un thermomètre buccal et un thermomètre rectal ?',
    answer: 'Le goût !',
    wrongs: ['La précision en degrés', 'La couleur du mercure', 'La longueur du tube'],
    punchline: 'Merci d’éviter de vérifier pendant l’apéro.',
    cat: 'beauf',
  },
  {
    prompt: 'Pourquoi les plongeurs sous-marins basculent-ils toujours en arrière pour tomber du bateau ?',
    answer: 'Parce que s’ils basculaient en avant, ils tomberaient dans le bateau !',
    wrongs: ['Pour éviter d’abîmer leurs palmes', 'Pour saluer le capitaine', 'À cause du sens du courant'],
    punchline: 'Logique implacable.',
    cat: 'beauf',
  },
  {
    prompt: 'Que se passe-t-il si on jette un caillou blanc dans la mer Rouge ?',
    answer: 'Il coule et il est mouillé',
    wrongs: ['Il devient tout rouge', 'Il flotte vers l’Égypte', 'Il disparaît'],
    punchline: 'Et il fait plouf, accessoirement.',
    cat: 'beauf',
  },
  {
    prompt: 'Quel animal dit « Meuh » à reculons ?',
    answer: 'Une vache en marche arrière',
    wrongs: ['Un taureau espagnol', 'Un veau timide', 'Un mouton enrhumé'],
    punchline: 'Huum ! Bip-bip-bip comme un camion poubelle.',
    cat: 'beauf',
  },
  {
    prompt: 'Quelle est la différence entre un pigeon ?',
    answer: 'Il ne sait ni voler des deux ailes pareilles, surtout la gauche !',
    wrongs: ['Son plumage gris-bleu', 'Sa vitesse en ville', 'Son cri matinal'],
    punchline: 'Grand classique de l’absurde belge de comptoir (validé par Coluche et Bruxelles).',
    cat: 'beauf',
  },
  {
    prompt: 'Quelle lettre de l’alphabet français est la plus présente en moyenne dans les textes écrits ?',
    answer: 'La lettre E',
    wrongs: ['La lettre A', 'La lettre S', 'La lettre R'],
    punchline: 'Environ 17 % des lettres en français ! Georges Perec a même écrit tout un roman (« La Disparition ») sans un seul E.',
    cat: 'culture_g',
  },
  {
    prompt: 'Combien de cœurs possède un ver de terre (lombric) ?',
    answer: '5 paires de cœurs (soit 10 pseudo-cœurs)',
    wrongs: ['1 seul cœur', 'Aucun cœur', '2 cœurs'],
    punchline: 'Cinq paires d’arcs aortiques qui pompent le sang !',
    cat: 'insolite',
  },
  {
    prompt: 'Quel fruit flotte sur l’eau parce qu’il est composé à environ 25 % d’air ?',
    answer: 'La pomme',
    wrongs: ['La poire', 'La banane', 'La mangue'],
    punchline: 'Voilà pourquoi le jeu d’attraper les pommes avec les dents dans une bassine d’eau fonctionne !',
    cat: 'insolite',
  },
  {
    prompt: 'Quelle ville du monde a été la première à dépasser le million d’habitants dès l’Antiquité ?',
    answer: 'Rome',
    wrongs: ['Athènes', 'Alexandrie', 'Babylone'],
    punchline: 'Sous l’empereur Auguste (vers l’an 0), Rome comptait déjà autour d’un million d’habitants !',
    cat: 'culture_g',
  },
  {
    prompt: 'Quel pays européen compte le plus grand nombre d’îles (plus de 260 000 îles et îlots) ?',
    answer: 'La Suède',
    wrongs: ['La Grèce', 'L’Indonésie', 'Le Royaume-Uni'],
    punchline: 'La Suède devance la Norvège et la Finlande avec plus de 267 000 îles !',
    cat: 'insolite',
  },
  {
    prompt: 'Combien de temps dure environ un trajet aller simple de la lumière entre le Soleil et la Terre ?',
    answer: 'Environ 8 minutes et 20 secondes',
    wrongs: ['1 seconde', '2 heures', '24 minutes'],
    punchline: 'Si le Soleil s’éteignait maintenant, on aurait encore 8 minutes tranquilles pour finir notre verre.',
    cat: 'culture_g',
  },
  {
    prompt: 'Quel célèbre monument de Paris est en réalité peint en « brun » (brun Tour Eiffel) ?',
    answer: 'La Tour Eiffel',
    wrongs: ['La pyramide du Louvre', 'L’obélisque de la Concorde', 'La colonne Vendôme'],
    punchline: 'Repeinte tous les 7 ans avec environ 60 tonnes de peinture en trois nuances de brun-doré !',
    cat: 'insolite',
  },
  {
    prompt: 'Quelle partie du corps humain guérit et se régénère le plus rapidement ?',
    answer: 'La langue (et la muqueuse buccale)',
    wrongs: ['Le genou', 'Le lobe d’oreille', 'Le talon'],
    punchline: 'Très pratique quand on se brûle avec une raclette ou une part de pizza trop chaude.',
    cat: 'insolite',
  },
  {
    prompt: 'Quel animal dort avec un seul hémisphère cérébral à la fois (un œil ouvert) pour continuer à nager et respirer ?',
    answer: 'Le dauphin',
    wrongs: ['L’ours blanc', 'Le manchot royal', 'La tortue luth'],
    punchline: 'Le sommeil unihémisphérique : pratique en réunion du lundi matin aussi.',
    cat: 'insolite',
  },
  {
    prompt: 'En Belgique, quel jour de la semaine n’y a-t-il traditionnellement plus classe l’après-midi dans le primaire et le secondaire ?',
    answer: 'Le mercredi après-midi',
    wrongs: ['Le mardi après-midi', 'Le vendredi matin', 'Le jeudi matin'],
    punchline: 'Le sacré mercredi après-midi, synonyme de mouvements de jeunesse, de foot et de goûter !',
    cat: 'histoire_geo',
  },
];

// 5. Belgian Kings & European Milestones
const BELGIAN_KINGS = [
  { name: 'Léopold Ier', years: '1831 – 1865', note: 'Premier roi des Belges après l’indépendance de 1830.' },
  { name: 'Léopold II', years: '1865 – 1909', note: 'Deuxième roi des Belges, règne marqué par les grands travaux à Bruxelles et Ostende.' },
  { name: 'Albert Ier', years: '1909 – 1934', note: 'Surnommé le Roi-Chevalier pendant la Première Guerre mondiale.' },
  { name: 'Léopold III', years: '1934 – 1951', note: 'A abdiqué en faveur de son fils Baudouin en 1951.' },
  { name: 'Baudouin', years: '1951 – 1993', note: 'A régné 42 ans avec la reine Fabiola.' },
  { name: 'Albert II', years: '1993 – 2013', note: 'Frère du roi Baudouin et père du roi Philippe.' },
  { name: 'Philippe', years: 'Depuis 2013', note: 'Septième roi des Belges.' },
];

export function generateMegaPartyPackQuestions(): Question[] {
  const out: Question[] = [];

  // 1. Mythology -> role & pantheon (44 questions)
  const roles = MYTHOLOGY.map((m) => m.role);
  const names = MYTHOLOGY.map((m) => m.name);
  MYTHOLOGY.forEach((m, idx) => {
    const wrongNames = seededPick(
      names.filter((n) => n !== m.name),
      `myn-${idx}`,
      3
    );
    out.push({
      id: `gen-myth-who-${idx}`,
      category: 'culture_g',
      prompt: `Dans la mythologie ${m.pantheon}, qui est : ${m.role.toLowerCase()} ?`,
      options: [m.name, wrongNames[0], wrongNames[1], wrongNames[2]],
      correctIndex: 0,
      punchline: `${m.name} (mythologie ${m.pantheon}) : ${m.role}.`,
    });

    const wrongRoles = seededPick(
      roles.filter((r) => r !== m.role),
      `myr-${idx}`,
      3
    );
    out.push({
      id: `gen-myth-role-${idx}`,
      category: 'culture_g',
      prompt: `Quel est le rôle ou domaine de « ${m.name} » dans la mythologie ${m.pantheon} ?`,
      options: [m.role, wrongRoles[0], wrongRoles[1], wrongRoles[2]],
      correctIndex: 0,
      punchline: `${m.name} = ${m.role}.`,
    });
  });

  // 2. TV Series -> fact & setting (52 questions)
  const seriesTitles = TV_SERIES.map((s) => s.title);
  const settingsList = Array.from(new Set(TV_SERIES.map((s) => s.setting)));
  TV_SERIES.forEach((s, idx) => {
    const wrongTitles = seededPick(
      seriesTitles.filter((t) => t !== s.title),
      `tvt-${idx}`,
      3
    );
    out.push({
      id: `gen-tv-title-${idx}`,
      category: 'pop_culture',
      prompt: `Quelle série ou œuvre culte correspond à cette description : « ${s.fact} » ?`,
      options: [s.title, wrongTitles[0], wrongTitles[1], wrongTitles[2]],
      correctIndex: 0,
      punchline: `C’est bien « ${s.title} » (${s.setting}) !`,
    });

    const wrongSettings = seededPick(
      settingsList.filter((st) => st !== s.setting),
      `tvs-${idx}`,
      3
    );
    out.push({
      id: `gen-tv-set-${idx}`,
      category: 'pop_culture',
      prompt: `Où ou dans quel cadre se déroule principalement « ${s.title} » ?`,
      options: [s.setting, wrongSettings[0], wrongSettings[1], wrongSettings[2]],
      correctIndex: 0,
      punchline: `« ${s.title} » : ${s.setting}.`,
    });
  });

  // 3. Wines & Beers -> region & type (40 questions)
  const wineRegions = Array.from(new Set(WINES_BEERS.map((w) => w.region)));
  const wineTypes = Array.from(new Set(WINES_BEERS.map((w) => w.type)));
  WINES_BEERS.forEach((w, idx) => {
    const wrongReg = seededPick(
      wineRegions.filter((r) => r !== w.region),
      `wr-${idx}`,
      3
    );
    out.push({
      id: `gen-wine-reg-${idx}`,
      category: 'apero',
      prompt: `De quelle région ou pays provient « ${w.name.replace(/^(le |la |l’)/, '')} » ?`,
      options: [w.region, wrongReg[0], wrongReg[1], wrongReg[2]],
      correctIndex: 0,
      punchline: `${w.name} (${w.region}) : ${w.type}.`,
    });

    const wrongTypes = seededPick(
      wineTypes.filter((t) => t !== w.type),
      `wt-${idx}`,
      3
    );
    out.push({
      id: `gen-wine-type-${idx}`,
      category: 'apero',
      prompt: `Comment décrivez-vous précisément ${w.name} (${w.region}) ?`,
      options: [w.type, wrongTypes[0], wrongTypes[1], wrongTypes[2]],
      correctIndex: 0,
      punchline: `${w.name} = ${w.type}.`,
    });
  });

  // 4. Fun Traps, Combles & Debates (25 questions)
  FUN_TRAPS_AND_DEBATES.forEach((item, idx) => {
    out.push({
      id: `gen-trap-${idx}`,
      category: item.cat,
      prompt: item.prompt,
      options: [item.answer, item.wrongs[0], item.wrongs[1], item.wrongs[2]],
      correctIndex: 0,
      punchline: item.punchline,
    });
  });

  // 5. Belgian Kings (14 questions in histoire_geo)
  const kingYears = BELGIAN_KINGS.map((p) => p.years);
  const kingNames = BELGIAN_KINGS.map((p) => p.name);
  BELGIAN_KINGS.forEach((p, idx) => {
    const wrongYears = seededPick(
      kingYears.filter((y) => y !== p.years),
      `ky-${idx}`,
      3
    );
    out.push({
      id: `gen-king-yr-${idx}`,
      category: 'histoire_geo',
      prompt: `À quelles dates le roi ${p.name} a-t-il régné sur la Belgique ?`,
      options: [p.years, wrongYears[0], wrongYears[1], wrongYears[2]],
      correctIndex: 0,
      punchline: `${p.name} (${p.years}) : ${p.note}`,
    });

    const wrongNames = seededPick(
      kingNames.filter((n) => n !== p.name),
      `kn-${idx}`,
      3
    );
    out.push({
      id: `gen-king-nm-${idx}`,
      category: 'histoire_geo',
      prompt: `Quel roi des Belges a régné durant la période « ${p.years} » ?`,
      options: [p.name, wrongNames[0], wrongNames[1], wrongNames[2]],
      correctIndex: 0,
      punchline: `${p.name} (${p.years}) : ${p.note}`,
    });
  });

  return out;
}
