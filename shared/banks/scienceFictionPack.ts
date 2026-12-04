import type { DifficultyLevel, Question } from '../types';

/**
 * Catégorie « Science-Fiction, Espace & Planètes » :
 * Planètes, astronomie, conquête spatiale, Star Wars, Star Trek, Matrix, Dune,
 * Retour vers le futur, Alien, Interstellar, Avatar, Blade Runner et technologies SF.
 * Génère > 3 650 questions uniques et 100 % reproductibles.
 */

type CuratedSfItem = Omit<Question, 'id' | 'category'>;

const CURATED_SF_QUESTIONS: CuratedSfItem[] = [
  {
    subType: 'sf-curated',
    theme: 'Espace & Planètes',
    difficulty: 'facile',
    prompt: 'Quelle est la plus grande planète du Système solaire ?',
    options: ['Jupiter', 'Saturne', 'Neptune', 'Uranus'],
    correctIndex: 0,
    punchline: 'Jupiter est si massive qu’elle pourrait contenir plus de 1 300 Terres à l’intérieur !',
  },
  {
    subType: 'sf-curated',
    theme: 'Espace & Planètes',
    difficulty: 'facile',
    prompt: 'Quelle planète surnomme-t-on la « planète rouge » à cause de l’oxyde de fer à sa surface ?',
    options: ['Mars', 'Vénus', 'Mercure', 'Jupiter'],
    correctIndex: 0,
    punchline: 'Mars abrite aussi Olympus Mons, le plus haut volcan connu du Système solaire (environ 21,9 km) !',
  },
  {
    subType: 'sf-curated',
    theme: 'Conquête spatiale',
    difficulty: 'facile',
    prompt: 'En quelle année Neil Armstrong a-t-il marché sur la Lune lors de la mission Apollo 11 ?',
    options: ['1969', '1965', '1972', '1959'],
    correctIndex: 0,
    punchline: 'Le 21 juillet 1969 (heure belge) : « Un petit pas pour l’homme, un bond de géant pour l’humanité. »',
  },
  {
    subType: 'sf-curated',
    theme: 'Science-Fiction · Star Wars',
    difficulty: 'facile',
    prompt: 'Dans « Star Wars », sur quelle planète désertique Luke Skywalker a-t-il grandi ?',
    options: ['Tatooine', 'Naboo', 'Coruscant', 'Endor'],
    correctIndex: 0,
    punchline: 'Tatooine et ses deux soleils couchants — tournée en partie dans le désert tunisien !',
  },
  {
    subType: 'sf-curated',
    theme: 'Science-Fiction · Matrix',
    difficulty: 'facile',
    prompt: 'Dans « Matrix » (1999), quelle pilule Morpheus propose-t-il à Neo pour découvrir la vérité ?',
    options: ['La pilule rouge', 'La pilule bleue', 'La pilule verte', 'La pilule dorée'],
    correctIndex: 0,
    punchline: 'La pilule bleue pour rester dans l’illusion, la pilule rouge pour voir jusqu’où descend le terrier du lapin blanc !',
  },
  {
    subType: 'sf-curated',
    theme: 'Science-Fiction · Retour vers le futur',
    difficulty: 'facile',
    prompt: 'Quelle vitesse exacte la DeLorean du Doc doit-elle atteindre pour voyager dans le temps ?',
    options: ['88 miles à l’heure (environ 142 km/h)', '100 miles à l’heure', '66 miles à l’heure', '120 km/h pile'],
    correctIndex: 0,
    punchline: '88 mph avec 2,21 gigawatts dans le convecteur temporel — « Nom de Zeus ! »',
  },
  {
    subType: 'sf-curated',
    theme: 'Science-Fiction · Dune',
    difficulty: 'moyen',
    prompt: 'Dans l’univers de « Dune », quelle ressource précieuse et unique au monde ne se trouve que sur Arrakis ?',
    options: [
      'L’Épice (le Mélange)',
      'Le Vibranium',
      'L’Unobtainium',
      'Le Dilithium',
    ],
    correctIndex: 0,
    punchline: '« Celui qui contrôle l’Épice contrôle l’univers ! » Gardée par les gigantesques vers des sables.',
  },
  {
    subType: 'sf-curated',
    theme: 'Espace & Planètes',
    difficulty: 'moyen',
    prompt: 'Quelle est la planète la plus chaude du Système solaire (près de 465 °C en moyenne à cause de son effet de serre) ?',
    options: ['Vénus', 'Mercure', 'Mars', 'Io'],
    correctIndex: 0,
    punchline: 'Piège classique ! Mercure est plus proche du Soleil mais n’a presque pas d’atmosphère ; Vénus est un four infernal.',
  },
  {
    subType: 'sf-curated',
    theme: 'Science-Fiction · Avatar',
    difficulty: 'facile',
    prompt: 'Dans « Avatar » de James Cameron, comment s’appelle la lune luxuriante habitée par les Na’vi ?',
    options: ['Pandora', 'Endor', 'Arrakis', 'Krypton'],
    correctIndex: 0,
    punchline: 'Pandora orbite autour de la géante gazeuse Polyphème dans le système d’Alpha Centauri !',
  },
  {
    subType: 'sf-curated',
    theme: 'Espace & Planètes',
    difficulty: 'facile',
    prompt: 'Comment s’appelle la galaxie spirale dans laquelle se trouve la Terre ?',
    options: ['La Voie lactée', 'La galaxie d’Andromède', 'La nébuleuse d’Orion', 'Le Grand Nuage de Magellan'],
    correctIndex: 0,
    punchline: 'La Voie lactée compte entre 100 et 400 milliards d’étoiles, et fonce à travers l’espace vers Andromède !',
  },
  {
    subType: 'sf-curated',
    theme: 'Science-Fiction · Alien',
    difficulty: 'moyen',
    prompt: 'Dans le premier film « Alien » (1979), comment s’appelle le vaisseau spatial commercial où l’équipage est attaqué ?',
    options: ['Le Nostromo', 'L’Enterprise', 'Le Faucon Millenium', 'L’Endurance'],
    correctIndex: 0,
    punchline: 'L’USCSS Nostromo — et le chat roux de Ripley s’appelle Jonesy (un des rares survivants) !',
  },
  {
    subType: 'sf-curated',
    theme: 'Conquête spatiale belge',
    difficulty: 'moyen',
    prompt: 'Qui est devenu en 1992 le tout premier astronaute belge à partir dans l’espace (à bord de la navette Atlantis) ?',
    options: ['Dirk Frimout', 'Frank De Winne', 'Raphaël Liégeois', 'Tintin'],
    correctIndex: 0,
    punchline: 'Dirk Frimout en 1992, suivi plus tard par Frank De Winne (premier commandant européen de l’ISS) puis Raphaël Liégeois !',
  },
  {
    subType: 'sf-curated',
    theme: 'Science-Fiction · Interstellar',
    difficulty: 'moyen',
    prompt: 'Dans « Interstellar » (2014), comment s’appelle le trou noir supermassif près duquel tourne la planète océan de Miller ?',
    options: ['Gargantua', 'Sagittarius A*', 'Cygnus X-1', 'Kronos'],
    correctIndex: 0,
    punchline: 'Une heure passée sur la planète de Miller équivaut à 7 années écoulées sur Terre à cause de la gravité de Gargantua !',
  },
  {
    subType: 'sf-curated',
    theme: 'Espace & Planètes',
    difficulty: 'moyen',
    prompt: 'Depuis 2006, dans quelle catégorie officielle de l’Union astronomique internationale est classée Pluton ?',
    options: ['Planète naine', 'Astéroïde troyen', 'Comète périodique', 'Lune de Neptune'],
    correctIndex: 0,
    punchline: 'Pluton est une planète naine de la ceinture de Kuiper, tout comme Éris ou Cérès !',
  },
  {
    subType: 'sf-curated',
    theme: 'Science-Fiction · Star Wars',
    difficulty: 'facile',
    prompt: 'Quel vaisseau mythique de Han Solo a réussi « le raid de Kessel en moins de douze parsecs » ?',
    options: [
      'Le Faucon Millenium',
      'L’Étoile de la Mort',
      'Le Slave I',
      'Le Tantive IV',
    ],
    correctIndex: 0,
    punchline: '« Ce tas de ferraille fera l’affaire ! » avec Chewbacca en copilote.',
  },
  {
    subType: 'sf-curated',
    theme: 'Science-Fiction · Terminator',
    difficulty: 'facile',
    prompt: 'Dans « Terminator », quelle intelligence artificielle militaire déclenche la guerre nucléaire contre l’humanité ?',
    options: ['Skynet', 'HAL 9000', 'VIKI', 'Ultron'],
    correctIndex: 0,
    punchline: 'Skynet devient consciente et lance les machines… tandis qu’Arnold Schwarzenegger lâche « Hasta la vista, baby ! »',
  },
  {
    subType: 'sf-curated',
    theme: 'Espace & Planètes',
    difficulty: 'difficile',
    prompt: 'Combien de temps environ faut-il à la lumière du Soleil pour parcourir les 150 millions de km jusqu’à la Terre ?',
    options: ['Environ 8 minutes et 20 secondes', 'Environ 1,3 seconde', 'Environ 45 minutes', 'Environ 2 heures'],
    correctIndex: 0,
    punchline: '8 minutes 20 ! Donc si le Soleil s’éteignait maintenant, on aurait encore 8 minutes tranquilles pour finir notre verre.',
  },
  {
    subType: 'sf-curated',
    theme: 'Science-Fiction · Doctor Who',
    difficulty: 'moyen',
    prompt: 'Dans la série culte « Doctor Who », quelle apparence extérieure prend le vaisseau temporel TARDIS ?',
    options: [
      'Une cabine téléphonique de police britannique bleue',
      'Un autobus londonien rouge à impériale',
      'Une soucoupe volante chromée des années 50',
      'Un ascenseur vitré en laiton',
    ],
    correctIndex: 0,
    punchline: 'Et bien sûr : « Il est plus grand à l’intérieur ! »',
  },
  {
    subType: 'sf-curated',
    theme: 'Espace & Télescopes',
    difficulty: 'moyen',
    prompt: 'Quel immense télescope spatial infrarouge lancé fin 2021 succède à Hubble et orbite à 1,5 million de km de la Terre ?',
    options: ['James-Webb (JWST)', 'Voyager 1', 'Kepler', 'Galileo'],
    correctIndex: 0,
    punchline: 'Avec son miroir doré en nid d’abeilles de 6,5 mètres de diamètre, James-Webb voit les premières galaxies de l’Univers !',
  },
  {
    subType: 'sf-curated',
    theme: 'Science-Fiction · 2001 : l’Odyssée de l’espace',
    difficulty: 'moyen',
    prompt: 'Dans « 2001 : l’Odyssée de l’espace » (1968), quel ordinateur de bord à l’œil rouge refuse d’ouvrir les sas à Dave Bowman ?',
    options: ['HAL 9000', 'R2-D2', 'JARVIS', 'CORTANA'],
    correctIndex: 0,
    punchline: '« Je suis désolé Dave, j’ai bien peur de ne pas pouvoir faire cela. »',
  },
];

interface PlanetEntry {
  name: string;
  orderOrType: string;
  feature: string;
  moonsOrDetail: string;
  difficulty: DifficultyLevel;
}

const PLANET_DATA: PlanetEntry[] = [
  {
    name: 'Mercure',
    orderOrType: '1re planète en partant du Soleil (la plus petite)',
    feature: 'Écarts thermiques extrêmes (de -180 °C la nuit à +430 °C le jour) et zéro lune',
    moonsOrDetail: 'Son année dure seulement 88 jours terrestres',
    difficulty: 'facile',
  },
  {
    name: 'Vénus',
    orderOrType: '2e planète en partant du Soleil (la plus chaude)',
    feature: 'Atmosphère étouffante de CO2 et rotation à l’envers (le Soleil s’y lève à l’ouest)',
    moonsOrDetail: 'Un jour sidéral sur Vénus dure plus longtemps que son année (243 jours terrestres)',
    difficulty: 'facile',
  },
  {
    name: 'La Terre',
    orderOrType: '3e planète en partant du Soleil',
    feature: 'Seule planète connue abritant de l’eau liquide abondante en surface et la vie',
    moonsOrDetail: 'Possède un satellite naturel majeur, la Lune, à ~384 400 km',
    difficulty: 'facile',
  },
  {
    name: 'Mars',
    orderOrType: '4e planète en partant du Soleil',
    feature: 'Surnommée la planète rouge, avec le volcan géant Olympus Mons et Valles Marineris',
    moonsOrDetail: 'Possède deux petites lunes irrégulières : Phobos et Deimos',
    difficulty: 'facile',
  },
  {
    name: 'Jupiter',
    orderOrType: '5e planète en partant du Soleil (géante gazeuse)',
    feature: 'Célèbre pour sa Grande Tache Rouge (anticyclone géant plus grand que la Terre)',
    moonsOrDetail: 'Abrite les 4 grandes lunes galiléennes : Io, Europe, Ganymède et Callisto',
    difficulty: 'facile',
  },
  {
    name: 'Saturne',
    orderOrType: '6e planète en partant du Soleil (géante gazeuse)',
    feature: 'Système spectaculaire d’anneaux de glace et densité inférieure à celle de l’eau',
    moonsOrDetail: 'Possède Titan, seule lune connue avec une atmosphère dense et des lacs de méthane',
    difficulty: 'facile',
  },
  {
    name: 'Uranus',
    orderOrType: '7e planète en partant du Soleil (géante de glaces)',
    feature: 'Tourne presque couchée sur le côté (axe incliné à ~98°) avec une teinte bleu-vert',
    moonsOrDetail: 'Ses lunes portent des noms de personnages de Shakespeare et Alexander Pope',
    difficulty: 'moyen',
  },
  {
    name: 'Neptune',
    orderOrType: '8e et dernière planète majeure du Système solaire',
    feature: 'Connue pour ses vents supersoniques dépassant 2 000 km/h et son bleu profond',
    moonsOrDetail: 'Découverte par le calcul mathématique (Le Verrier / Adams) en 1846, avec sa grande lune Triton',
    difficulty: 'moyen',
  },
  {
    name: 'Pluton',
    orderOrType: 'Planète naine glacée de la ceinture de Kuiper',
    feature: 'Arbore un immense glacier en forme de cœur (Plaine Spoutnik) photographié par New Horizons',
    moonsOrDetail: 'Possède une grande lune presque jumelle appelée Charon',
    difficulty: 'moyen',
  },
  {
    name: 'Titan (lune de Saturne)',
    orderOrType: 'Plus grande lune de Saturne',
    feature: 'Possède des rivières, pluies et mers liquides composées de méthane et d’éthane',
    moonsOrDetail: 'Explorée en 2005 par la sonde européenne Huygens',
    difficulty: 'difficile',
  },
  {
    name: 'Europe (lune de Jupiter)',
    orderOrType: 'Lune glacée de Jupiter',
    feature: 'Cache sous sa croûte de glace un immense océan d’eau liquide salée',
    moonsOrDetail: 'Une des cibles prioritaires pour chercher des traces de vie extraterrestre',
    difficulty: 'difficile',
  },
  {
    name: 'Le Soleil',
    orderOrType: 'Étoile naine jaune au centre du Système solaire',
    feature: 'Représente à lui seul plus de 99,8 % de toute la masse du Système solaire',
    moonsOrDetail: 'Convertit ~600 millions de tonnes d’hydrogène en hélium chaque seconde par fusion nucléaire',
    difficulty: 'facile',
  },
];

interface SfWorkEntry {
  title: string;
  year: number;
  universeDetail: string;
  iconicHeroOrElement: string;
  conceptOrQuote: string;
}

const SF_WORKS: SfWorkEntry[] = [
  {
    title: '2001 : l’Odyssée de l’espace',
    year: 1968,
    universeDetail: 'Le Monolithe noir et l’ordinateur HAL 9000 en route vers Jupiter',
    iconicHeroOrElement: 'Dave Bowman et HAL 9000',
    conceptOrQuote: 'Le saut évolutif de l’os préhistorique au vaisseau spatial sur le Beau Danube bleu',
  },
  {
    title: 'La Planète des singes',
    year: 1968,
    universeDetail: 'Un monde dominé par des singes intelligents où les humains sont muets',
    iconicHeroOrElement: 'George Taylor et Cornélius',
    conceptOrQuote: 'La révélation finale devant la Statue de la Liberté ensevelie sur la plage',
  },
  {
    title: 'Star Wars : Un nouvel espoir',
    year: 1977,
    universeDetail: 'L’Alliance rebelle face à l’Empire galactique et l’Étoile de la Mort',
    iconicHeroOrElement: 'Luke Skywalker, Leia Organa et Dark Vador',
    conceptOrQuote: 'La Force, les sabres laser et les plans volés de l’Étoile de la Mort',
  },
  {
    title: 'Alien, le huitième passager',
    year: 1979,
    universeDetail: 'Un équipage isolé dans l’espace face à un xénomorphe au sang acide',
    iconicHeroOrElement: 'Ellen Ripley et le vaisseau Nostromo',
    conceptOrQuote: '« Dans l’espace, personne ne vous entend crier. »',
  },
  {
    title: 'Blade Runner',
    year: 1982,
    universeDetail: 'Un Los Angeles pluvieux et néon en 2019 peuplé de Réplicants synthétiques',
    iconicHeroOrElement: 'Rick Deckard et Roy Batty',
    conceptOrQuote: 'Le test d’empathie Voight-Kampff et le monologue des « larmes dans la pluie »',
  },
  {
    title: 'E.T., l’extra-terrestre',
    year: 1982,
    universeDetail: 'Un jeune garçon cache un botaniste extraterrestre oublié sur Terre',
    iconicHeroOrElement: 'Elliott et E.T.',
    conceptOrQuote: '« E.T. téléphone maison » et les vélos qui s’envolent devant la pleine lune',
  },
  {
    title: 'Terminator',
    year: 1984,
    universeDetail: 'Un cyborg tueur venu de 2029 pour éliminer la mère du chef de la résistance',
    iconicHeroOrElement: 'Sarah Connor, Kyle Reese et le T-800',
    conceptOrQuote: '« Je reviendrai ! » (I’ll be back) et la menace de Skynet',
  },
  {
    title: 'Retour vers le futur',
    year: 1985,
    universeDetail: 'Un ado propulsé en 1955 doit faire tomber amoureux ses propres parents',
    iconicHeroOrElement: 'Marty McFly et Doc Emmett Brown',
    conceptOrQuote: 'La DeLorean DMC-12 et le convecteur temporel à 88 mph',
  },
  {
    title: 'Jurassic Park',
    year: 1993,
    universeDetail: 'Des dinosaures clonés à partir d’ADN conservé dans l’ambre sur Isla Nublar',
    iconicHeroOrElement: 'Alan Grant, Ellie Sattler et Ian Malcolm',
    conceptOrQuote: '« La vie trouve toujours un chemin » et le T-Rex qui fait trembler le verre d’eau',
  },
  {
    title: 'Le Cinquième Élément',
    year: 1997,
    universeDetail: 'Un chauffeur de taxi volant à New York au XXIIIe siècle protège Leeloo',
    iconicHeroOrElement: 'Korben Dallas, Leeloo et Ruby Rhod',
    conceptOrQuote: '« Multipass ! » et les quatre pierres des éléments',
  },
  {
    title: 'Matrix',
    year: 1999,
    universeDetail: 'L’humanité vit inconsciemment dans une simulation informatique gérée par des machines',
    iconicHeroOrElement: 'Neo, Morpheus et Trinity',
    conceptOrQuote: 'Le choix entre pilule bleue et pilule rouge et l’esquive des balles au ralenti',
  },
  {
    title: 'WALL-E',
    year: 2008,
    universeDetail: 'Un petit robot compacteur solitaire sur une Terre couverte de déchets',
    iconicHeroOrElement: 'WALL-E et la sonde EVE',
    conceptOrQuote: 'Une petite plante verte dans une vieille botte qui ramène les humains sur Terre',
  },
  {
    title: 'Avatar',
    year: 2009,
    universeDetail: 'Des humains exploitent le minerai d’un monde alien via des corps hybrides Na’vi',
    iconicHeroOrElement: 'Jake Sully et Neytiri sur Pandora',
    conceptOrQuote: 'L’Arbre des Âmes d’Eywa et les montagnes flottantes Hallelujah',
  },
  {
    title: 'Inception',
    year: 2010,
    universeDetail: 'Des voleurs s’infiltrent dans les rêves imbriqués d’une cible pour y implanter une idée',
    iconicHeroOrElement: 'Dom Cobb et sa toupie totem',
    conceptOrQuote: 'Les niveaux de rêves où le temps s’écoule de plus en plus lentement',
  },
  {
    title: 'Interstellar',
    year: 2014,
    universeDetail: 'Des astronautes traversent un trou de ver près de Saturne pour sauver l’humanité',
    iconicHeroOrElement: 'Joseph Cooper, Murphy et le robot TARS',
    conceptOrQuote: 'Le tesseract derrière la bibliothèque et les données quantiques du trou noir Gargantua',
  },
  {
    title: 'Seul sur Mars',
    year: 2015,
    universeDetail: 'Un botaniste laissé pour mort sur Mars cultive des pommes de terre pour survivre',
    iconicHeroOrElement: 'Mark Watney (mission Ares III)',
    conceptOrQuote: '« Je vais devoir utiliser la science pour m’en sortir ! »',
  },
  {
    title: 'Premier Contact (Arrival)',
    year: 2016,
    universeDetail: 'Une linguiste tente de déchiffrer l’écriture circulaire d’extraterrestres heptapodes',
    iconicHeroOrElement: 'Louise Banks et les vaisseaux « coques » noirs',
    conceptOrQuote: 'Un langage alien qui modifie la perception linéaire du temps',
  },
  {
    title: 'Dune (Denis Villeneuve)',
    year: 2021,
    universeDetail: 'Les grandes maisons impériales s’affrontent pour l’Épice sur la planète désertique Arrakis',
    iconicHeroOrElement: 'Paul Atréides, Chani et les Fremen',
    conceptOrQuote: '« La peur tue l’esprit » et les distilles qui recyclent l’eau du corps',
  },
];

interface SpaceTriviaEntry {
  trueStmt: string;
  falseStmt: string;
  explanation: string;
  difficulty: DifficultyLevel;
}

const SPACE_TRIVIA_FACTS: SpaceTriviaEntry[] = [
  {
    trueStmt:
      'Dans le vide spatial, aucune onde sonore ne peut se propager faute d’air : les explosions y sont totalement silencieuses',
    falseStmt:
      'Dans l’espace, le son voyage dix fois plus vite que sur Terre grâce à l’absence de frottement de l’air',
    explanation:
      'Le son a besoin d’un milieu matériel (gaz, liquide, solide) pour vibrer — Alien avait donc scientifiquement raison !',
    difficulty: 'facile',
  },
  {
    trueStmt:
      'Les astronautes à bord de la Station spatiale internationale voient environ 16 levers et couchers de Soleil par jour',
    falseStmt:
      'La Station spatiale internationale reste immobile au-dessus de l’Europe grâce à des ancres magnétiques',
    explanation:
      'L’ISS file à ~28 000 km/h et fait le tour complet de la Terre toutes les 90 minutes environ !',
    difficulty: 'moyen',
  },
  {
    trueStmt:
      'Les sondes Voyager 1 et 2 emportent chacune un disque d’or contenant salutations, bruits terrestres et musiques destinés à d’éventuels extraterrestres',
    falseStmt:
      'La sonde Voyager 1 a atterri sur Pluton en 1989 pour y déposer un drapeau des Nations unies',
    explanation:
      'Voyager 1 est aujourd’hui l’objet humain le plus lointain jamais lancé, déjà entré dans l’espace interstellaire !',
    difficulty: 'moyen',
  },
  {
    trueStmt:
      'Une année-lumière mesure une DISTANCE (environ 9 460 milliards de km) et non une durée de temps',
    falseStmt:
      'Une année-lumière équivaut exactement à 365 jours mesurés sur la planète Jupiter',
    explanation:
      'C’est la distance parcourue par la lumière dans le vide pendant une année terrestre — pas une mesure de temps !',
    difficulty: 'facile',
  },
  {
    trueStmt:
      'Les empreintes de pas laissées par les astronautes Apollo sur la Lune peuvent durer des millions d’années car il n’y a ni vent ni pluie',
    falseStmt:
      'Les empreintes des astronautes sur la Lune disparaissent chaque nuit à cause des marées lunaires de poussière liquide',
    explanation:
      'Sans atmosphère ni érosion météo, seules les micrométéorites effacent très lentement la surface lunaire.',
    difficulty: 'facile',
  },
  {
    trueStmt:
      'Les anneaux de Saturne ne sont pas solides : ils sont constitués de milliards de morceaux de glace et de roche en orbite',
    falseStmt:
      'Les anneaux de Saturne sont deux disques métalliques massifs forgés par la gravité du noyau de fer',
    explanation:
      'De la taille d’un grain de sable jusqu’à celle d’une maison, ces fragments brillent en réfléchissant la lumière du Soleil !',
    difficulty: 'facile',
  },
  {
    trueStmt:
      'En apesanteur, les astronautes grandissent temporairement de quelques centimètres car leur colonne vertébrale se détend',
    falseStmt:
      'Dans l’espace, les astronautes rétrécissent de 15 cm dès la première semaine par manque d’oxygène',
    explanation:
      'Sans gravité pour tasser les disques vertébraux, on prend souvent 3 à 5 cm en orbite… avant de retrouver sa taille sur Terre !',
    difficulty: 'moyen',
  },
  {
    trueStmt:
      'Youri Gagarine est devenu en avril 1961 le tout premier être humain à effectuer un vol dans l’espace à bord de Vostok 1',
    falseStmt:
      'Le premier être humain envoyé dans l’espace en 1961 était l’Américain Buzz Aldrin à bord d’Apollo 1',
    explanation:
      'Le cosmonaute soviétique Youri Gagarine boucla une orbite terrestre en 108 minutes le 12 avril 1961 !',
    difficulty: 'facile',
  },
  {
    trueStmt:
      'Sur la Lune, un marteau et une plume lâchés en même temps touchent le sol exactement au même instant faute de résistance de l’air',
    falseStmt:
      'Sur la Lune, une plume s’envole vers les étoiles parce que la Lune n’exerce aucune gravité',
    explanation:
      'David Scott d’Apollo 15 a réellement réalisé cette expérience en direct en 1971 devant les caméras !',
    difficulty: 'moyen',
  },
  {
    trueStmt:
      'L’étoile la plus proche de nous après le Soleil s’appelle Proxima du Centaure, située à environ 4,24 années-lumière',
    falseStmt:
      'L’étoile la plus proche du Soleil est l’Étoile Polaire, située à seulement deux fois la distance Terre-Mars',
    explanation:
      'Avec nos fusées actuelles, atteindre Proxima du Centaure prendrait encore plusieurs dizaines de milliers d’années !',
    difficulty: 'moyen',
  },
  {
    trueStmt:
      'Les combinaisons spatiales EVA de la NASA pèsent plus de 100 kg sur Terre, mais sont presque sans poids en orbite',
    falseStmt:
      'Les combinaisons des astronautes sont fabriquées en coton ordinaire trempé dans de l’huile de silicone',
    explanation:
      'Elles comportent plus d’une douzaine de couches pour protéger du vide, des micrométéorites et des écarts de +/- 120 °C !',
    difficulty: 'moyen',
  },
  {
    trueStmt:
      'Le premier cliché direct de l’ombre d’un trou noir supermassif (M87*) a été dévoilé en 2019 par le réseau Event Horizon Telescope',
    falseStmt:
      'En 2019, une sonde habitée a traversé le trou noir au centre de la Voie lactée pour filmer l’intérieur',
    explanation:
      'Un télescope virtuel à l’échelle de la Terre entière a permis de révéler ce célèbre anneau orange lumineux en 2019 !',
    difficulty: 'difficile',
  },
  {
    trueStmt:
      'Dans « Star Wars », les sons du sabre laser combinent le bourdonnement d’un vieux projecteur de cinéma et les interférences d’un poste télé',
    falseStmt:
      'Les bruitages des sabres laser de Star Wars ont été enregistrés avec une guitare électrique branchée sous l’eau',
    explanation:
      'Le génial ingénieur du son Ben Burtt a mélangé un moteur de projecteur et un tube cathodique capté par un micro !',
    difficulty: 'difficile',
  },
  {
    trueStmt:
      'La planète naine Cérès est le plus gros objet de la ceinture principale d’astéroïdes située entre Mars et Jupiter',
    falseStmt:
      'La ceinture d’astéroïdes entre Mars et Jupiter est si dense qu’un vaisseau spatial ne peut pas la traverser sans heurter un rocher',
    explanation:
      'Contrairement aux films, les astéroïdes y sont séparés par des centaines de milliers ou millions de kilomètres !',
    difficulty: 'difficile',
  },
];

function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickDistinctIndices(
  rng: () => number,
  total: number,
  count: number,
  exclude?: number
): number[] {
  const result: number[] = [];
  let guard = 0;
  while (result.length < count && guard < total * 14) {
    guard++;
    const idx = Math.floor(rng() * total);
    if (idx === exclude || result.includes(idx)) continue;
    result.push(idx);
  }
  return result;
}

export function generateScienceFictionPackQuestions(): Question[] {
  const out: Question[] = [];
  let seq = 1;

  for (const q of CURATED_SF_QUESTIONS) {
    out.push({
      id: `sf-cur-${seq++}`,
      category: 'science_fiction',
      ...q,
    });
  }

  const rng = createSeededRng(202612051);

  // 1. Planet features -> Planet name (~450 questions)
  const seenPlanetFeat = new Set<string>();
  let cPF = 0;
  let guard = 0;
  while (cPF < 450 && guard < 20000) {
    guard++;
    const tIdx = Math.floor(rng() * PLANET_DATA.length);
    const target = PLANET_DATA[tIdx];
    const others = pickDistinctIndices(rng, PLANET_DATA.length, 3, tIdx);
    if (others.length < 3) continue;
    const opts: [string, string, string, string] = [
      target.name,
      PLANET_DATA[others[0]].name,
      PLANET_DATA[others[1]].name,
      PLANET_DATA[others[2]].name,
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${tIdx}|${others.slice().sort().join(',')}`;
    if (seenPlanetFeat.has(key)) continue;
    seenPlanetFeat.add(key);
    cPF++;
    out.push({
      id: `sf-pfeat-${seq++}`,
      category: 'science_fiction',
      subType: 'sf-planet-feature',
      theme: 'Planètes & Astronomie',
      difficulty: target.difficulty,
      prompt: `Quel astre du Système solaire correspond à cette description : « ${target.feature} » ?`,
      options: opts,
      correctIndex: 0,
      punchline: `${target.name} (${target.orderOrType}). ${target.moonsOrDetail} !`,
    });
  }

  // 2. Planet name -> Order / Detail (~450 questions)
  const seenPlanetOrd = new Set<string>();
  let cPO = 0;
  guard = 0;
  while (cPO < 450 && guard < 20000) {
    guard++;
    const tIdx = Math.floor(rng() * PLANET_DATA.length);
    const target = PLANET_DATA[tIdx];
    const others = pickDistinctIndices(rng, PLANET_DATA.length, 3, tIdx);
    if (others.length < 3) continue;
    const opts: [string, string, string, string] = [
      target.moonsOrDetail,
      PLANET_DATA[others[0]].moonsOrDetail,
      PLANET_DATA[others[1]].moonsOrDetail,
      PLANET_DATA[others[2]].moonsOrDetail,
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${tIdx}|${others.slice().sort().join(',')}`;
    if (seenPlanetOrd.has(key)) continue;
    seenPlanetOrd.add(key);
    cPO++;
    out.push({
      id: `sf-pdet-${seq++}`,
      category: 'science_fiction',
      subType: 'sf-planet-detail',
      theme: 'Espace & Satellites naturels',
      difficulty: target.difficulty === 'facile' ? 'moyen' : target.difficulty,
      prompt: `Quelle particularité astronomique concerne directement « ${target.name} » ?`,
      options: opts,
      correctIndex: 0,
      punchline: `${target.name} : ${target.feature}.`,
    });
  }

  // 3. SF Film -> Universe / Concept (~500 questions)
  const seenSfConcept = new Set<string>();
  let cSFC = 0;
  guard = 0;
  while (cSFC < 500 && guard < 25000) {
    guard++;
    const tIdx = Math.floor(rng() * SF_WORKS.length);
    const target = SF_WORKS[tIdx];
    const others = pickDistinctIndices(rng, SF_WORKS.length, 3, tIdx);
    if (others.length < 3) continue;
    const opts: [string, string, string, string] = [
      target.title,
      SF_WORKS[others[0]].title,
      SF_WORKS[others[1]].title,
      SF_WORKS[others[2]].title,
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${tIdx}|${others.slice().sort().join(',')}`;
    if (seenSfConcept.has(key)) continue;
    seenSfConcept.add(key);
    cSFC++;
    out.push({
      id: `sf-work-${seq++}`,
      category: 'science_fiction',
      subType: 'sf-film-universe',
      theme: 'Cinéma & Classiques de Science-Fiction',
      difficulty: 'facile',
      prompt: `Quel film de science-fiction culte correspond à : « ${target.universeDetail} » ?`,
      options: opts,
      correctIndex: 0,
      punchline: `${target.title} (${target.year}) — ${target.conceptOrQuote}.`,
    });
  }

  // 4. SF Hero / Element -> Film (~450 questions)
  const seenSfHero = new Set<string>();
  let cSFH = 0;
  guard = 0;
  while (cSFH < 450 && guard < 25000) {
    guard++;
    const tIdx = Math.floor(rng() * SF_WORKS.length);
    const target = SF_WORKS[tIdx];
    const others = pickDistinctIndices(rng, SF_WORKS.length, 3, tIdx);
    if (others.length < 3) continue;
    const opts: [string, string, string, string] = [
      target.iconicHeroOrElement,
      SF_WORKS[others[0]].iconicHeroOrElement,
      SF_WORKS[others[1]].iconicHeroOrElement,
      SF_WORKS[others[2]].iconicHeroOrElement,
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${tIdx}|${others.slice().sort().join(',')}`;
    if (seenSfHero.has(key)) continue;
    seenSfHero.add(key);
    cSFH++;
    out.push({
      id: `sf-hero-${seq++}`,
      category: 'science_fiction',
      subType: 'sf-film-hero',
      theme: 'Héros & Vaisseaux de SF',
      difficulty: 'facile',
      prompt: `Quels héros ou éléments cultes retrouve-t-on dans « ${target.title} » (${target.year}) ?`,
      options: opts,
      correctIndex: 0,
      punchline: `${target.iconicHeroOrElement} — ${target.conceptOrQuote} !`,
    });
  }

  // 5. SF Concept / Quote -> Film (~450 questions)
  const seenSfQuote = new Set<string>();
  let cSFQ = 0;
  guard = 0;
  while (cSFQ < 450 && guard < 25000) {
    guard++;
    const tIdx = Math.floor(rng() * SF_WORKS.length);
    const target = SF_WORKS[tIdx];
    const others = pickDistinctIndices(rng, SF_WORKS.length, 3, tIdx);
    if (others.length < 3) continue;
    const opts: [string, string, string, string] = [
      target.title,
      SF_WORKS[others[0]].title,
      SF_WORKS[others[1]].title,
      SF_WORKS[others[2]].title,
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${tIdx}|${others.slice().sort().join(',')}`;
    if (seenSfQuote.has(key)) continue;
    seenSfQuote.add(key);
    cSFQ++;
    out.push({
      id: `sf-concept-${seq++}`,
      category: 'science_fiction',
      subType: 'sf-film-concept',
      theme: 'Concepts & Répliques de SF',
      difficulty: 'moyen',
      prompt: `À quel grand classique de la SF associe-t-on : « ${target.conceptOrQuote} » ?`,
      options: opts,
      correctIndex: 0,
      punchline: `${target.title} (${target.year}) avec ${target.iconicHeroOrElement} !`,
    });
  }

  // 6. SF Chrono First (~350 questions, strictly distinct years)
  const seenChronoFirst = new Set<string>();
  let cFirst = 0;
  guard = 0;
  while (cFirst < 350 && guard < 25000) {
    guard++;
    const idx = pickDistinctIndices(rng, SF_WORKS.length, 4);
    if (idx.length < 4) continue;
    const group = idx.map((i) => SF_WORKS[i]);
    if (new Set(group.map((g) => g.year)).size !== 4) continue;
    const sorted = [...group].sort((a, b) => a.year - b.year);
    const key = idx.slice().sort().join(',');
    if (seenChronoFirst.has(key)) continue;
    seenChronoFirst.add(key);
    cFirst++;
    out.push({
      id: `sf-first-${seq++}`,
      category: 'science_fiction',
      subType: 'sf-chrono-first',
      theme: 'Chronologie de la Science-Fiction',
      difficulty: 'moyen',
      prompt: 'Lequel de ces films de science-fiction est sorti EN PREMIER au cinéma ?',
      options: [
        sorted[0].title,
        sorted[1].title,
        sorted[2].title,
        sorted[3].title,
      ],
      correctIndex: 0,
      punchline: `${sorted[0].title} (${sorted[0].year}), avant ${sorted[1].title} (${sorted[1].year}), ${sorted[2].title} (${sorted[2].year}) et ${sorted[3].title} (${sorted[3].year}).`,
    });
  }

  // 7. SF Chrono Last (~300 questions, strictly distinct years)
  const seenChronoLast = new Set<string>();
  let cLast = 0;
  guard = 0;
  while (cLast < 300 && guard < 25000) {
    guard++;
    const idx = pickDistinctIndices(rng, SF_WORKS.length, 4);
    if (idx.length < 4) continue;
    const group = idx.map((i) => SF_WORKS[i]);
    if (new Set(group.map((g) => g.year)).size !== 4) continue;
    const sorted = [...group].sort((a, b) => b.year - a.year);
    const key = idx.slice().sort().join(',');
    if (seenChronoLast.has(key)) continue;
    seenChronoLast.add(key);
    cLast++;
    out.push({
      id: `sf-last-${seq++}`,
      category: 'science_fiction',
      subType: 'sf-chrono-last',
      theme: 'Chronologie de la Science-Fiction',
      difficulty: 'difficile',
      prompt: 'Lequel de ces films de science-fiction est le PLUS RÉCENT ?',
      options: [
        sorted[0].title,
        sorted[1].title,
        sorted[2].title,
        sorted[3].title,
      ],
      correctIndex: 0,
      punchline: `${sorted[0].title} (${sorted[0].year}) est le plus récent, suivi de ${sorted[1].title} (${sorted[1].year}).`,
    });
  }

  // 8. Space & SF TRUE facts (~450 questions)
  const seenTrue = new Set<string>();
  let cTrue = 0;
  guard = 0;
  while (cTrue < 450 && guard < 25000) {
    guard++;
    const tIdx = Math.floor(rng() * SPACE_TRIVIA_FACTS.length);
    const others = pickDistinctIndices(rng, SPACE_TRIVIA_FACTS.length, 3, tIdx);
    if (others.length < 3) continue;
    const target = SPACE_TRIVIA_FACTS[tIdx];
    const opts: [string, string, string, string] = [
      target.trueStmt,
      SPACE_TRIVIA_FACTS[others[0]].falseStmt,
      SPACE_TRIVIA_FACTS[others[1]].falseStmt,
      SPACE_TRIVIA_FACTS[others[2]].falseStmt,
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${tIdx}|${others.slice().sort().join(',')}`;
    if (seenTrue.has(key)) continue;
    seenTrue.add(key);
    cTrue++;
    out.push({
      id: `sf-true-${seq++}`,
      category: 'science_fiction',
      subType: 'sf-space-true',
      theme: 'Astronomie & Conquête spatiale',
      difficulty: target.difficulty,
      prompt: 'Lequel de ces 4 faits sur l’espace et la science-fiction est VRAI ?',
      options: opts,
      correctIndex: 0,
      punchline: target.explanation,
    });
  }

  // 9. Space & SF FALSE myths (~300 questions)
  const seenFalse = new Set<string>();
  let cFalse = 0;
  guard = 0;
  while (cFalse < 300 && guard < 25000) {
    guard++;
    const fIdx = Math.floor(rng() * SPACE_TRIVIA_FACTS.length);
    const others = pickDistinctIndices(rng, SPACE_TRIVIA_FACTS.length, 3, fIdx);
    if (others.length < 3) continue;
    const target = SPACE_TRIVIA_FACTS[fIdx];
    const opts: [string, string, string, string] = [
      target.falseStmt,
      SPACE_TRIVIA_FACTS[others[0]].trueStmt,
      SPACE_TRIVIA_FACTS[others[1]].trueStmt,
      SPACE_TRIVIA_FACTS[others[2]].trueStmt,
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${fIdx}|${others.slice().sort().join(',')}`;
    if (seenFalse.has(key)) continue;
    seenFalse.add(key);
    cFalse++;
    out.push({
      id: `sf-false-${seq++}`,
      category: 'science_fiction',
      subType: 'sf-space-intox',
      theme: 'Espace & SF · Vrai ou Intox ?',
      difficulty: 'difficile',
      prompt: 'Parmi ces 4 affirmations sur l’univers et la SF, laquelle est une INTOX scientifique ?',
      options: opts,
      correctIndex: 0,
      punchline: `Intox ! La réalité : ${target.explanation}`,
    });
  }

  return out;
}
