import type { DifficultyLevel, Question } from '../types';

/**
 * Catégorie « Science-Fiction, Espace & Planètes » :
 * Pièges astronomiques réels, corps humain en orbite et perles SF.
 * Efficace, sans blabla, zéro indice gratuit.
 */

type CuratedSfItem = Omit<Question, 'id' | 'category'>;

const CURATED_SF_QUESTIONS: CuratedSfItem[] = [
  {
    subType: 'sf-curated',
    theme: 'Espace & Planètes pièges',
    difficulty: 'moyen',
    prompt: 'Sur quelle planète un jour dure plus longtemps qu’une année entière ?',
    options: ['Vénus', 'Mercure', 'Uranus', 'Neptune'],
    correctIndex: 0,
    punchline: '243 jours terrestres pour tourner sur elle-même contre 225 jours autour du Soleil : ton anniversaire tombe avant le matin !',
  },
  {
    subType: 'sf-curated',
    theme: 'Espace & Planètes pièges',
    difficulty: 'moyen',
    prompt: 'Quelle planète flotterait sur l’eau dans une baignoire cosmique géante ?',
    options: ['Saturne', 'Mercure', 'Mars', 'Uranus'],
    correctIndex: 0,
    punchline: 'Densité moyenne de 0,687 g/cm³ : plus légère que l’eau (attention aux traces d’anneaux sur l’émail).',
  },
  {
    subType: 'sf-curated',
    theme: 'Corps humain en apesanteur',
    difficulty: 'difficile',
    prompt: 'En apesanteur dans l’ISS, que font les larmes d’un astronaute qui pleure ?',
    options: [
      'Elles forment une bulle liquide collée sur ses yeux',
      'Elles s’évaporent aussitôt dans l’air filtré',
      'Elles partent tout droit vers la nuque',
      'Elles gèlent en petits cristaux',
    ],
    correctIndex: 0,
    punchline: 'Pas de gravité pour faire couler la goutte sur la joue : ça pique et il faut essuyer comme un pare-brise !',
  },
  {
    subType: 'sf-curated',
    theme: 'Espace & Planètes insolites',
    difficulty: 'difficile',
    prompt: 'Les nuages d’Uranus sont bourrés de sulfure d’hydrogène. Quelle odeur y flotte ?',
    options: [
      'L’œuf pourri (et le pet cosmique)',
      'La menthe poivrée',
      'L’essence brûlée',
      'L’amande amère',
    ],
    correctIndex: 0,
    punchline: '« Uranus » sent littéralement l’œuf pourri : jamais un nom de planète anglophone n’aura autant cherché les ennuis.',
  },
  {
    subType: 'sf-curated',
    theme: 'Espace & Planètes pièges',
    difficulty: 'moyen',
    prompt: 'Mercure est deux fois plus proche du Soleil, pourtant Vénus est plus chaude (~465 °C). Pourquoi ?',
    options: [
      'L’atmosphère de CO2 de Vénus piège la chaleur par effet de serre extrême',
      'Vénus a trois fois plus de volcans sous-marins',
      'Le noyau d’uranium de Vénus chauffe sa croûte',
      'Mercure tourne trop vite pour chauffer',
    ],
    correctIndex: 0,
    punchline: '92 bars de CO2 : sur Vénus, le plomb fond tout seul et il pleut de l’acide sulfurique !',
  },
  {
    subType: 'sf-curated',
    theme: 'Science-Fiction · Star Wars',
    difficulty: 'moyen',
    prompt: 'Pourquoi Mace Windu (Samuel L. Jackson) a-t-il le seul sabre laser violet de « Star Wars » ?',
    options: [
      'L’acteur voulait se repérer facilement dans la mêlée géante de Géonosis',
      'C’est le grade secret des anciens Jedi du Côté Obscur',
      'Erreur de filtre couleur au montage de l’Épisode II',
      'Couleur réservée aux Jedi nés sur Coruscant',
    ],
    correctIndex: 0,
    punchline: 'Samuel L. Jackson a juste demandé « George, je peux avoir un sabre violet ? » pour que sa mère le repère à l’écran !',
  },
  {
    subType: 'sf-curated',
    theme: 'Science-Fiction · Star Trek',
    difficulty: 'moyen',
    prompt: 'Dans « Star Trek » (1966), quelle couleur d’uniforme condamne presque à coup sûr un figurant dès le début de mission ?',
    options: ['Rouge (« Redshirts »)', 'Jaune moutarde', 'Bleu ciel', 'Vert olive'],
    correctIndex: 0,
    punchline: 'Si Kirk te dit « Mets ton pull rouge et viens sur la planète », fais ton testament avant la téléportation !',
  },
  {
    subType: 'sf-curated',
    theme: 'Science-Fiction · Retour vers le futur',
    difficulty: 'moyen',
    prompt: 'Dans « Retour vers le futur », avec quoi Doc nourrit-il « Mr. Fusion » à la fin du 1er film ?',
    options: [
      'De la bière, une peau de banane et des ordures',
      'Du whisky et deux piles alcalines',
      'Une barre de plutonium libyenne',
      'Du cidre fermenté et du charbon',
    ],
    correctIndex: 0,
    punchline: 'Un fond de canette + une peau de banane = 1,21 gigawatt dans la DeLorean !',
  },
  {
    subType: 'sf-curated',
    theme: 'Science-Fiction · The Mandalorian',
    difficulty: 'moyen',
    prompt: 'Quel est le véritable prénom de « Bébé Yoda » dans « The Mandalorian » ?',
    options: ['Grogu', 'Yaddle', 'Gorgu', 'Babu Frik'],
    correctIndex: 0,
    punchline: 'Grogu ! Un « bébé » de 50 ans qui gobe des grenouilles crues.',
  },
  {
    subType: 'sf-curated',
    theme: 'Science-Fiction · H2G2',
    difficulty: 'moyen',
    prompt: 'Dans « Le Guide du voyageur galactique », quelle est la réponse ultime sur la vie, l’univers et le reste ?',
    options: ['42', '3,14 (Pi)', '0', '1337'],
    correctIndex: 0,
    punchline: '7,5 millions d’années de calcul pour sortir « 42 » — et personne ne connaît la vraie question !',
  },
  {
    subType: 'sf-curated',
    theme: 'Science-Fiction · Alien',
    difficulty: 'difficile',
    prompt: 'Comment s’appelle le chat roux qui survit au xénomorphe avec Ripley dans « Alien » (1979) ?',
    options: ['Jonesy', 'Garfield', 'Nostromo', 'Felix'],
    correctIndex: 0,
    punchline: 'Même le xénomorphe a eu la flemme d’affronter Jonesy le chat mal luné.',
  },
  {
    subType: 'sf-curated',
    theme: 'Espace & Météo cosmique',
    difficulty: 'difficile',
    prompt: 'Que pleut-il probablement en profondeur sur Uranus et Neptune sous la pression extrême du méthane ?',
    options: [
      'Des diamants solides',
      'Du mercure bleu liquide',
      'De la neige d’or fondu',
      'Des billes de quartz rouge',
    ],
    correctIndex: 0,
    punchline: 'Des averses de vrais diamants… par -200 °C et 2 000 km/h de vent !',
  },
  {
    subType: 'sf-curated',
    theme: 'Espace & Astronautes belges',
    difficulty: 'moyen',
    prompt: 'Quel Belge devint en 2009 le tout premier commandant européen de la Station spatiale internationale ?',
    options: ['Frank De Winne', 'Dirk Frimout', 'Raphaël Liégeois', 'Thomas Pesquet'],
    correctIndex: 0,
    punchline: 'Frank De Winne en 2009 (après Frimout en 1992 et avant Raphaël Liégeois) !',
  },
  {
    subType: 'sf-curated',
    theme: 'Science-Fiction · Dune',
    difficulty: 'moyen',
    prompt: 'Dans « Dune », pourquoi les Fremen marchent-ils dans le sable en cassant le rythme de leurs pas ?',
    options: [
      'Un pas régulier attire les vers géants Shai-Hulud',
      'Pour économiser l’eau du distille',
      'Par superstition contre les tempêtes',
      'Pour éviter les mines magnétiques Harkonnen',
    ],
    correctIndex: 0,
    punchline: 'La seule excuse officielle pour tituber en zigzag comme après 5 Orval !',
  },
  {
    subType: 'sf-curated',
    theme: 'Science-Fiction · Seul sur Mars',
    difficulty: 'moyen',
    prompt: 'Dans « Seul sur Mars », que cultive Mark Watney avec ses propres excréments comme engrais ?',
    options: ['Des pommes de terre', 'Des choux de Bruxelles', 'Des tomates cerises', 'Des haricots rouges'],
    correctIndex: 0,
    punchline: 'Des patates martiennes au caca : tout Belge survit sur Mars tant qu’il reste de l’huile pour les frites !',
  },
  {
    subType: 'sf-curated',
    theme: 'Science-Fiction · Matrix',
    difficulty: 'difficile',
    prompt: 'Que contient en réalité la fameuse pluie de code vert au début de « Matrix » ?',
    options: [
      'Des recettes de sushis scannées dans des livres de cuisine japonais',
      'Le noyau Linux 1998 traduit en katakana',
      'Des haïkus secrets écrits par les Wachowski',
      'Les coordonnées GPS des studios Warner',
    ],
    correctIndex: 0,
    punchline: 'Le graphiste a scanné les livres de sushis de sa femme : toute la Matrice tourne littéralement au saumon avocat !',
  },
  {
    subType: 'sf-curated',
    theme: 'Science-Fiction · Terminator',
    difficulty: 'difficile',
    prompt: 'Dans « Terminator 2 », quel piège au téléphone révèle que le T-1000 a remplacé les parents adoptifs de John Connor ?',
    options: [
      'John appelle son chien « Wolfie » au lieu de Max et le T-1000 confirme que Wolfie va bien',
      'Il demande l’adresse secrète de Sarah Connor',
      'Il cite une fausse marque de moto',
      'Il parle en espagnol avec un faux accent',
    ],
    correctIndex: 0,
    punchline: '« Wolfie va très bien mon chéri » -> « Tes parents adoptifs sont morts. » Cultissime !',
  },
  {
    subType: 'sf-curated',
    theme: 'Espace & Lumière',
    difficulty: 'moyen',
    prompt: 'Si le Soleil s’éteignait à l’instant, combien de temps la Terre verrait-elle encore sa lumière ?',
    options: ['8 min 20 s', '1 min 15 s', '1,3 seconde', '42 minutes'],
    correctIndex: 0,
    punchline: '8 minutes 20 secondes pile : de quoi finir sa bière et commander la tournée d’adieu !',
  },
  {
    subType: 'sf-curated',
    theme: 'Science-Fiction · La Planète des singes',
    difficulty: 'moyen',
    prompt: 'Quel monument à demi enfoui sur la plage révèle le twist final de « La Planète des singes » (1968) ?',
    options: [
      'La Statue de la Liberté',
      'Le Mont Rushmore',
      'Le Golden Gate Bridge',
      'L’Obélisque de Washington',
    ],
    correctIndex: 0,
    punchline: '« Les fous ! Vous l’avez fait sauter ! » — Spoil depuis 1968, prescription acquise.',
  },
  {
    subType: 'sf-curated',
    theme: 'Espace & Gravité lunaire',
    difficulty: 'difficile',
    prompt: 'Tu pèses 84 kg en Belgique. Combien afficherait ta balance sur la Lune ?',
    options: ['14 kg', '42 kg', '0 kg', '28 kg'],
    correctIndex: 0,
    punchline: 'Gravité divisée par 6 ! Régime express — dommage que tes 84 kg t’attendent au retour à Zaventem.',
  },
  {
    subType: 'sf-curated',
    theme: 'Science-Fiction · Blade Runner',
    difficulty: 'difficile',
    prompt: 'Quel test démasque les Réplicants dans « Blade Runner » en mesurant leurs réactions émotionnelles ?',
    options: [
      'Le test de Voight-Kampff',
      'Le test de Turing-Moravec',
      'Le protocole Asimov-4',
      'Le test de Rorschach-Tyrell',
    ],
    correctIndex: 0,
    punchline: '« Vous voyez une tortue sur le dos dans le désert, vous ne l’aidez pas… pourquoi ? »',
  },
  {
    subType: 'sf-curated',
    theme: 'Espace & Pluton',
    difficulty: 'moyen',
    prompt: 'Combien d’années terrestres met Pluton pour boucler un seul tour autour du Soleil ?',
    options: ['248 ans', '84 ans', '120 ans', '42 ans'],
    correctIndex: 0,
    punchline: 'Découverte en 1930, rétrogradée en 2006 : Pluton n’a même pas eu le temps de fêter UN anniversaire solaire chez nous !',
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
    orderOrType: '1re planète depuis le Soleil',
    feature: 'Écarts de -180 °C la nuit à +430 °C le jour et aucune lune',
    moonsOrDetail: 'Son année dure 88 jours mais elle reste moins chaude que sa voisine',
    difficulty: 'moyen',
  },
  {
    name: 'Vénus',
    orderOrType: '2e planète depuis le Soleil',
    feature: 'Tourne à l’envers (Soleil à l’ouest) sous une chape de CO2',
    moonsOrDetail: 'Son jour sidéral dure 243 jours, plus long que son année (225 jours)',
    difficulty: 'moyen',
  },
  {
    name: 'La Terre',
    orderOrType: '3e planète depuis le Soleil',
    feature: 'Seul astre connu avec océans stables en surface et tectonique active',
    moonsOrDetail: 'Possède un satellite géant par rapport à sa taille, moteur des marées',
    difficulty: 'moyen',
  },
  {
    name: 'Mars',
    orderOrType: '4e planète depuis le Soleil',
    feature: 'Abritait des rivières jadis et porte Olympus Mons (~22 km de haut)',
    moonsOrDetail: 'Escortée de deux petites lunes cabossées : Phobos et Deimos',
    difficulty: 'moyen',
  },
  {
    name: 'Jupiter',
    orderOrType: '5e planète depuis le Soleil',
    feature: 'Arbore la Grande Tache Rouge, un anticyclone plus large que la Terre',
    moonsOrDetail: 'Entourée des quatre lunes galiléennes Io, Europe, Ganymède et Callisto',
    difficulty: 'moyen',
  },
  {
    name: 'Saturne',
    orderOrType: '6e planète depuis le Soleil',
    feature: 'Sa densité moyenne (0,687 g/cm³) est inférieure à celle de l’eau liquide',
    moonsOrDetail: 'Possède une grande lune à lacs de méthane liquide (Titan)',
    difficulty: 'moyen',
  },
  {
    name: 'Uranus',
    orderOrType: '7e planète depuis le Soleil',
    feature: 'Roule couchée sur le flanc (~98°) sous des nuages qui sentent l’œuf pourri',
    moonsOrDetail: 'Ses lunes portent des noms de pièces de Shakespeare (Titania, Obéron...)',
    difficulty: 'difficile',
  },
  {
    name: 'Neptune',
    orderOrType: '8e planète majeure',
    feature: 'Détient les vents les plus violents du Système solaire (> 2 000 km/h)',
    moonsOrDetail: 'Prédite par le calcul mathématique (1846) avant même d’être vue au télescope',
    difficulty: 'difficile',
  },
  {
    name: 'Pluton',
    orderOrType: 'Planète naine (Kuiper)',
    feature: 'Porte un glacier d’azote en forme de cœur (Plaine Spoutnik)',
    moonsOrDetail: 'Forme presque un duo binaire avec Charon et boucle un tour en 248 ans',
    difficulty: 'moyen',
  },
  {
    name: 'Titan',
    orderOrType: 'Plus grande lune de Saturne',
    feature: 'Seule lune connue avec atmosphère épaisse et lacs de méthane liquide',
    moonsOrDetail: 'A reçu en 2005 la sonde européenne Huygens larguée par Cassini',
    difficulty: 'difficile',
  },
  {
    name: 'Europe',
    orderOrType: 'Lune glacée de Jupiter',
    feature: 'Cache sous sa banquise un immense océan d’eau liquide salée',
    moonsOrDetail: 'Cible prioritaire pour chercher une vie microbienne extraterrestre',
    difficulty: 'difficile',
  },
  {
    name: 'Io',
    orderOrType: 'Lune volcanique de Jupiter',
    feature: 'Astre le plus volcaniquement actif du Système solaire',
    moonsOrDetail: 'Surface jaune-soufre criblée de centaines de volcans en éruption',
    difficulty: 'difficile',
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
    universeDetail: 'Un monolithe noir et un ordinateur parano en route vers Jupiter',
    iconicHeroOrElement: 'Dave Bowman et l’œil rouge de HAL 9000',
    conceptOrQuote: '« Je suis désolé Dave, j’ai bien peur de ne pas pouvoir faire cela »',
  },
  {
    title: 'La Planète des singes',
    year: 1968,
    universeDetail: 'Des astronautes échouent sur un monde où les primates parquent les humains',
    iconicHeroOrElement: 'George Taylor, Zira et Cornélius',
    conceptOrQuote: 'Le choc final devant une statue enfouie sur la plage',
  },
  {
    title: 'Star Wars : Un nouvel espoir',
    year: 1977,
    universeDetail: 'Contrebandiers, chevaliers mystiques et base tueuse de planètes',
    iconicHeroOrElement: 'Han Solo, Chewbacca et le Faucon Millenium',
    conceptOrQuote: '« Le raid de Kessel en moins de douze parsecs ! »',
  },
  {
    title: 'Alien, le huitième passager',
    year: 1979,
    universeDetail: 'Un remorqueur spatial dérouté par un signal de détresse mortel',
    iconicHeroOrElement: 'Ellen Ripley, le chat Jonesy et le Nostromo',
    conceptOrQuote: '« Dans l’espace, personne ne vous entend crier. »',
  },
  {
    title: 'Blade Runner',
    year: 1982,
    universeDetail: 'Un détective traque des androïdes rebelles sous la pluie néon de L.A.',
    iconicHeroOrElement: 'Rick Deckard et Roy Batty',
    conceptOrQuote: '« Comme des larmes dans la pluie »',
  },
  {
    title: 'E.T., l’extra-terrestre',
    year: 1982,
    universeDetail: 'Un botaniste alien oublié sur Terre devient ami avec un gamin',
    iconicHeroOrElement: 'Elliott et son vélo volant devant la lune',
    conceptOrQuote: 'Un doigt lumineux qui réclame un coup de fil à la maison',
  },
  {
    title: 'Terminator',
    year: 1984,
    universeDetail: 'Un cyborg du futur veut éliminer une serveuse avant qu’elle n’enfante',
    iconicHeroOrElement: 'Sarah Connor, Kyle Reese et le T-800',
    conceptOrQuote: '« Viens avec moi si tu veux vivre » et Skynet',
  },
  {
    title: 'Retour vers le futur',
    year: 1985,
    universeDetail: 'Un lycéen doit recoller le couple de ses propres parents en 1955',
    iconicHeroOrElement: 'Marty McFly, le chien Einstein et Doc Brown',
    conceptOrQuote: '88 miles à l’heure dans le convecteur temporel',
  },
  {
    title: 'Jurassic Park',
    year: 1993,
    universeDetail: 'Des dinosaures clonés via de l’ADN de moustique piégé dans l’ambre',
    iconicHeroOrElement: 'Alan Grant, Ian Malcolm et le T-Rex',
    conceptOrQuote: '« La vie trouve toujours un chemin » et le verre d’eau qui vibre',
  },
  {
    title: 'Le Cinquième Élément',
    year: 1997,
    universeDetail: 'Un chauffeur de taxi volant récupère une passagère rousse tombée du ciel',
    iconicHeroOrElement: 'Korben Dallas, Leeloo et Ruby Rhod',
    conceptOrQuote: '« Multipass ! » et les quatre pierres élémentaires',
  },
  {
    title: 'Matrix',
    year: 1999,
    universeDetail: 'Un pirate découvre que 1999 est une simulation servant de batterie humaine',
    iconicHeroOrElement: 'Neo, Morpheus et Trinity',
    conceptOrQuote: '« Il n’y a pas de cuillère » et le bullet time',
  },
  {
    title: 'WALL-E',
    year: 2008,
    universeDetail: 'Un robot nettoyeur sur Terre tombe amoureux d’une sonde high-tech',
    iconicHeroOrElement: 'Un compacteur rouillé et le cafard Hal',
    conceptOrQuote: 'Une petite plante verte dans une vieille botte',
  },
  {
    title: 'Avatar',
    year: 2009,
    universeDetail: 'Un Marine paraplégique pilote à distance un corps bleu de 3 mètres',
    iconicHeroOrElement: 'Jake Sully, Neytiri et les montagnes flottantes',
    conceptOrQuote: 'L’extraction d’unobtainium face à Eywa',
  },
  {
    title: 'Inception',
    year: 2010,
    universeDetail: 'Des espions infiltrent des rêves imbriqués pendant un vol long-courrier',
    iconicHeroOrElement: 'Dom Cobb et sa toupie en métal',
    conceptOrQuote: 'Un coup de pied synchronisé pour quitter les niveaux de rêve',
  },
  {
    title: 'Interstellar',
    year: 2014,
    universeDetail: 'Des astronautes traversent un trou de ver près de Saturne pour sauver la Terre',
    iconicHeroOrElement: 'Joseph Cooper, Murphy et le robot TARS',
    conceptOrQuote: 'Une heure sur la planète-océan coûte sept ans sur Terre',
  },
  {
    title: 'Seul sur Mars',
    year: 2015,
    universeDetail: 'Un botaniste oublié survit en plantant des patates au fumier humain',
    iconicHeroOrElement: 'Mark Watney et le programme Ares III',
    conceptOrQuote: 'Le ruban adhésif gris et la musique disco pour tenir le coup',
  },
  {
    title: 'Premier Contact (Arrival)',
    year: 2016,
    universeDetail: 'Douze vaisseaux noirs immobiles obligent l’armée à appeler une linguiste',
    iconicHeroOrElement: 'Louise Banks et les heptapodes Abbott & Costello',
    conceptOrQuote: 'Des anneaux d’encre qui cassent la perception du temps',
  },
  {
    title: 'Dune (Denis Villeneuve)',
    year: 2021,
    universeDetail: 'Des maisons s’entre-tuent pour l’épice d’un désert peuplé de vers géants',
    iconicHeroOrElement: 'Paul Atréides, Chani et Stilgar',
    conceptOrQuote: '« La peur tue l’esprit » et les combinaisons qui recyclent la sueur',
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
    trueStmt: 'On ne voit pas la Grande Muraille de Chine à l’œil nu depuis la Lune',
    falseStmt: 'La Grande Muraille de Chine est visible à l’œil nu depuis la Lune',
    explanation: 'Même depuis l’ISS à 400 km, il faut un gros zoom : 6 m de large c’est bien trop fin !',
    difficulty: 'moyen',
  },
  {
    trueStmt: 'La face cachée de la Lune reçoit autant de soleil que la face visible',
    falseStmt: 'La face cachée de la Lune reste dans le noir absolu en permanence',
    explanation: '« Cachée » signifie cachée depuis la Terre ! À chaque Nouvelle Lune, elle est en plein jour.',
    difficulty: 'difficile',
  },
  {
    trueStmt: 'Sans combi dans le vide spatial, on s’évanouit en ~15 s sans exploser',
    falseStmt: 'Sans combi dans le vide spatial, le corps humain explose en deux secondes',
    explanation: 'Merci Hollywood : ta peau tient très bien le coup, c’est l’asphyxie qui te couche en 15 secondes.',
    difficulty: 'difficile',
  },
  {
    trueStmt: 'Les ceintures d’astéroïdes sont si vides qu’on les traverse sans slalomer',
    falseStmt: 'Dans la ceinture d’astéroïdes, les rochers se touchent presque comme dans Star Wars',
    explanation: 'En vrai, des centaines de milliers de km séparent chaque gros caillou !',
    difficulty: 'moyen',
  },
  {
    trueStmt: 'Il y a plus d’arbres sur Terre (~3 000 milliards) que d’étoiles dans la Voie lactée',
    falseStmt: 'La Voie lactée compte dix fois plus d’étoiles que d’arbres sur Terre',
    explanation: '~3 trillions d’arbres sur Terre contre ~100 à 400 milliards d’étoiles chez nous !',
    difficulty: 'difficile',
  },
  {
    trueStmt: 'En apesanteur, les astronautes grandissent de 3 à 5 cm grâce au relâchement des vertèbres',
    falseStmt: 'L’apesanteur fait rétrécir le squelette d’environ 4 cm dès la première semaine',
    explanation: 'Plus de poids sur le dos = tu gagnes 4 cm en orbite (perdus au retour sur Terre) !',
    difficulty: 'moyen',
  },
  {
    trueStmt: 'Un jour sur Vénus dure plus longtemps qu’une année sur Vénus',
    falseStmt: 'Mercure est la planète la plus chaude puisqu’elle est la plus proche du Soleil',
    explanation: 'Vénus gagne haut la main (~465 °C) grâce à son effet de serre extrême !',
    difficulty: 'moyen',
  },
  {
    trueStmt: 'Sur la Lune en 1971, un marteau et une plume lâchés ensemble ont touché le sol en même temps',
    falseStmt: 'Sur la Lune, un objet lâché flotte sur place faute d’atmosphère',
    explanation: 'La Lune a bien une gravité (~1/6e) : sans air pour freiner la plume, Galilée avait raison !',
    difficulty: 'moyen',
  },
  {
    trueStmt: 'Dark Vador ne dit jamais « Luke, je suis ton père ! » mais « Non, je suis ton père ! »',
    falseStmt: 'La réplique exacte de Dark Vador est « Luke, je suis ton père ! »',
    explanation: 'Effet Mandela légendaire : le mot « Luke » n’apparaît jamais dans cette réplique !',
    difficulty: 'difficile',
  },
  {
    trueStmt: 'Dans le vide spatial, un cri poussé hors radio est totalement inaudible à 10 cm',
    falseStmt: 'Dans le vide spatial, la voix porte sur quelques mètres via les ondes de pression',
    explanation: 'Sans air pour vibrer, silence complet (à moins de coller deux casques l’un contre l’autre) !',
    difficulty: 'moyen',
  },
  {
    trueStmt: 'Voyager 1 emporte un disque d’or avec du Bach, du Chuck Berry et 55 langues',
    falseStmt: 'Voyager 1 s’est posée sur Pluton en 2015 pour photographier son cœur glacé',
    explanation: 'C’est New Horizons qui a survolé Pluton en 2015 ; Voyager 1 file déjà dans l’espace interstellaire !',
    difficulty: 'moyen',
  },
  {
    trueStmt: 'À 400 km, l’ISS subit encore ~90 % de la gravité terrestre (elle chute en rond autour de la Terre)',
    falseStmt: 'L’ISS flotte parce qu’à 400 km il n’y a plus aucune attraction terrestre',
    explanation: 'Les astronautes flottent non par absence de gravité, mais parce qu’ils sont en chute libre permanente !',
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
      prompt: `Quel astre correspond à ceci : « ${target.feature} » ?`,
      options: opts,
      correctIndex: 0,
      punchline: `${target.name} (${target.orderOrType}). ${target.moonsOrDetail} !`,
    });
  }

  // 2. Planet name -> Detail (~450 questions)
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
      prompt: `Quel fait astronomique concerne « ${target.name} » ?`,
      options: opts,
      correctIndex: 0,
      punchline: `${target.name} (${target.orderOrType}) : ${target.feature}.`,
    });
  }

  // 3. SF Film -> Universe / Plot (~500 questions)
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
      difficulty: 'moyen',
      prompt: `Quel film SF : « ${target.universeDetail} » ?`,
      options: opts,
      correctIndex: 0,
      punchline: `${target.title} (${target.year}) — ${target.conceptOrQuote}.`,
    });
  }

  // 4. SF Hero / Element -> Film (no year giveaway!) (~450 questions)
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
      difficulty: 'moyen',
      prompt: `Qui ou quoi retrouve-t-on dans « ${target.title} » ?`,
      options: opts,
      correctIndex: 0,
      punchline: `${target.iconicHeroOrElement} (${target.year}) — ${target.conceptOrQuote} !`,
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
      prompt: `Quel film SF : « ${target.conceptOrQuote} » ?`,
      options: opts,
      correctIndex: 0,
      punchline: `${target.title} (${target.year}) avec ${target.iconicHeroOrElement} !`,
    });
  }

  // 6. SF Chrono First (~350 questions)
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
      prompt: 'Lequel de ces films SF est sorti EN PREMIER ?',
      options: [sorted[0].title, sorted[1].title, sorted[2].title, sorted[3].title],
      correctIndex: 0,
      punchline: `${sorted[0].title} (${sorted[0].year}), avant ${sorted[1].title} (${sorted[1].year}).`,
    });
  }

  // 7. SF Chrono Last (~300 questions)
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
      prompt: 'Lequel de ces films SF est le PLUS RÉCENT ?',
      options: [sorted[0].title, sorted[1].title, sorted[2].title, sorted[3].title],
      correctIndex: 0,
      punchline: `${sorted[0].title} (${sorted[0].year}), devant ${sorted[1].title} (${sorted[1].year}).`,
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
      theme: 'Astronomie vs Mythes de cinéma',
      difficulty: target.difficulty,
      prompt: 'Trois mythes spatiaux, un fait réel. Lequel est VRAI ?',
      options: opts,
      correctIndex: 0,
      punchline: target.explanation,
    });
  }

  // 9. Space & SF FALSE myths (~350 questions)
  const seenFalse = new Set<string>();
  let cFalse = 0;
  guard = 0;
  while (cFalse < 350 && guard < 25000) {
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
      prompt: 'Trois faits spatiaux vrais, un mythe bidon. Repère l’INTOX !',
      options: opts,
      correctIndex: 0,
      punchline: `Piégé ! ${target.explanation}`,
    });
  }

  // 10. Vrai ou Faux Espace & SF
  for (let i = 0; i < SPACE_TRIVIA_FACTS.length; i++) {
    const f = SPACE_TRIVIA_FACTS[i];
    out.push({
      id: `sf-vf-t-${seq++}`,
      category: 'science_fiction',
      subType: 'sf-vf',
      theme: 'Espace & SF · Vrai ou Faux ?',
      difficulty: f.difficulty,
      prompt: `Vrai ou Faux : ${f.trueStmt}.`,
      options: ['Vrai', 'Faux'],
      correctIndex: 0,
      punchline: `Vrai ! ${f.explanation}`,
    });
    out.push({
      id: `sf-vf-f-${seq++}`,
      category: 'science_fiction',
      subType: 'sf-vf',
      theme: 'Espace & SF · Vrai ou Faux ?',
      difficulty: f.difficulty,
      prompt: `Vrai ou Faux : ${f.falseStmt}.`,
      options: ['Vrai', 'Faux'],
      correctIndex: 1,
      punchline: `Faux ! ${f.explanation}`,
    });
  }

  // 11. Binary duels Space & SF
  const binarySfQuestions: Array<Omit<Question, 'id' | 'category'>> = [
    {
      subType: 'sf-binary',
      theme: 'Espace & SF · Duel binaire',
      difficulty: 'facile',
      prompt: 'Quelle planète du Système solaire est la plus chaude en surface ?',
      options: ['Vénus', 'Mercure'],
      correctIndex: 0,
      punchline: 'Vénus (~465 °C) écrase Mercure grâce à son effet de serre infernal !',
    },
    {
      subType: 'sf-binary',
      theme: 'Espace & SF · Duel binaire',
      difficulty: 'facile',
      prompt: 'Sur Vénus, qu’est-ce qui dure le plus longtemps ?',
      options: ['Une journée', 'Une année'],
      correctIndex: 0,
      punchline: '243 jours terrestres pour un tour sur elle-même contre 225 jours autour du Soleil !',
    },
    {
      subType: 'sf-binary',
      theme: 'Espace & SF · Duel binaire',
      difficulty: 'moyen',
      prompt: 'Quel film est sorti EN PREMIER au cinéma ?',
      options: ['2001 : l’Odyssée de l’espace', 'Star Wars : Un nouvel espoir'],
      correctIndex: 0,
      punchline: 'Kubrick a sorti 2001 en 1968, neuf ans avant Star Wars (1977) !',
    },
    {
      subType: 'sf-binary',
      theme: 'Espace & SF · Duel binaire',
      difficulty: 'facile',
      prompt: 'À quelle saga culte appartiennent les « Redshirts » condamnés d’avance ?',
      options: ['Star Trek', 'Star Wars'],
      correctIndex: 0,
      punchline: 'Star Trek ! Le pull rouge en mission extérieure annonce rarement la retraite.',
    },
    {
      subType: 'sf-binary',
      theme: 'Espace & SF · Duel binaire',
      difficulty: 'moyen',
      prompt: 'Quel Belge est parti dans l’espace EN PREMIER ?',
      options: ['Dirk Frimout', 'Frank De Winne'],
      correctIndex: 0,
      punchline: 'Dirk Frimout a volé en 1992 ; Frank De Winne a suivi en 2002 (puis commandé l’ISS en 2009) !',
    },
    {
      subType: 'sf-binary',
      theme: 'Espace & SF · Duel binaire',
      difficulty: 'facile',
      prompt: 'Peut-on voir la Grande Muraille de Chine à l’œil nu depuis la Lune ?',
      options: ['Oui', 'Non'],
      correctIndex: 1,
      punchline: 'Mythe total : 6 mètres de large à 384 000 km, c’est comme repérer un cheveu à 3 km !',
    },
    {
      subType: 'sf-binary',
      theme: 'Espace & SF · Duel binaire',
      difficulty: 'moyen',
      prompt: 'En apesanteur dans l’ISS, les astronautes deviennent-ils légèrement plus grands ou plus petits ?',
      options: ['Plus grands (+3 à 5 cm)', 'Plus petits (-3 à 5 cm)'],
      correctIndex: 0,
      punchline: 'Sans gravité sur la colonne, les disques vertébraux se détendent et on gagne jusqu’à 5 cm !',
    },
    {
      subType: 'sf-binary',
      theme: 'Espace & SF · Duel binaire',
      difficulty: 'moyen',
      prompt: 'Quel film est sorti EN PREMIER ?',
      options: ['Alien, le huitième passager', 'Blade Runner'],
      correctIndex: 0,
      punchline: 'Les deux sont de Ridley Scott : Alien en 1979, Blade Runner en 1982 !',
    },
    {
      subType: 'sf-binary',
      theme: 'Espace & SF · Duel binaire',
      difficulty: 'moyen',
      prompt: 'Entre « Matrix » et « Le Cinquième Élément », lequel est sorti EN PREMIER ?',
      options: ['Le Cinquième Élément', 'Matrix'],
      correctIndex: 0,
      punchline: 'Le Cinquième Élément est sorti en 1997, Matrix en 1999 !',
    },
    {
      subType: 'sf-binary',
      theme: 'Espace & SF · Duel binaire',
      difficulty: 'difficile',
      prompt: 'Dark Vador dit-il exactement « Luke, je suis ton père » dans L’Empire contre-attaque ?',
      options: ['Oui', 'Non'],
      correctIndex: 1,
      punchline: 'Il dit : « Non, je suis ton père ! » Le prénom Luke n’est jamais prononcé dans cette phrase.',
    },
    {
      subType: 'sf-binary',
      theme: 'Espace & SF · Duel binaire',
      difficulty: 'moyen',
      prompt: 'Quelle planète flotterait théoriquement sur l’eau (densité < 1) ?',
      options: ['Saturne', 'Jupiter'],
      correctIndex: 0,
      punchline: 'Saturne affiche 0,687 g/cm³, bien moins dense que l’eau liquide !',
    },
    {
      subType: 'sf-binary',
      theme: 'Espace & SF · Duel binaire',
      difficulty: 'moyen',
      prompt: 'Dans quel sens tourne Vénus sur elle-même par rapport à la Terre ?',
      options: ['En sens inverse (rétrograde)', 'Dans le même sens'],
      correctIndex: 0,
      punchline: 'Sur Vénus, le Soleil se lève à l’ouest et se couche à l’est !',
    },
  ];

  for (const bq of binarySfQuestions) {
    out.push({
      id: `sf-bin-${seq++}`,
      category: 'science_fiction',
      ...bq,
    });
  }

  return out;
}
