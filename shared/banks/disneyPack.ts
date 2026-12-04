import type { DifficultyLevel, Question } from '../types';

/**
 * Catégorie « Disney, Classiques & Pixar » :
 * Grands classiques Disney, films Pixar, chansons cultes en VF, méchants mythiques,
 * compagnons fidèles, répliques inoubliables, chronologie et secrets de studio.
 * Génère > 3 700 questions uniques et 100 % reproductibles.
 */

type CuratedDisneyItem = Omit<Question, 'id' | 'category'>;

const CURATED_DISNEY_QUESTIONS: CuratedDisneyItem[] = [
  {
    subType: 'disney-curated',
    theme: 'Classiques Disney · Le Roi Lion',
    difficulty: 'facile',
    prompt: 'Dans « Le Roi Lion » (1994), que signifie littéralement « Hakuna Matata » en swahili ?',
    options: [
      'Il n’y a aucun souci (pas de problème)',
      'Vive le roi de la savane',
      'Mange des insectes pour grandir',
      'Le soleil se lève toujours à l’est',
    ],
    correctIndex: 0,
    punchline: '« Mot de passe : aucun souci ! » Une philosophie de vie enseignée par Timon et Pumbaa.',
  },
  {
    subType: 'disney-curated',
    theme: 'Classiques Disney · Blanche-Neige',
    difficulty: 'facile',
    prompt: 'Combien de nains accompagnent Blanche-Neige dans le tout premier long-métrage d’animation Disney (1937) ?',
    options: ['Sept nains', 'Cinq nains', 'Six nains', 'Huit nains'],
    correctIndex: 0,
    punchline: 'Prof, Grincheux, Joyeux, Dormeur, Timide, Atchoum et Simplet : le septuor légendaire !',
  },
  {
    subType: 'disney-curated',
    theme: 'Classiques Disney · La Reine des Neiges',
    difficulty: 'facile',
    prompt: 'Dans « La Reine des Neiges » (2013), comment s’appelle le bonhomme de neige qui adore les gros câlins ?',
    options: ['Olaf', 'Sven', 'Kristoff', 'Guimauve'],
    correctIndex: 0,
    punchline: '« Je m’appelle Olaf et j’aime les gros câlins ! » — doublé en VF par Dany Boon.',
  },
  {
    subType: 'disney-curated',
    theme: 'Classiques Disney · Aladdin',
    difficulty: 'facile',
    prompt: 'Dans « Aladdin » (1992), combien de vœux le Génie peut-il exaucer au maximum (hors règles de triche) ?',
    options: ['Trois vœux', 'Un seul vœu', 'Cinq vœux', 'Sept vœux'],
    correctIndex: 0,
    punchline: 'Trois vœux, mais impossible de tuer quelqu’un, de forcer l’amour ou de ressusciter les morts !',
  },
  {
    subType: 'disney-curated',
    theme: 'Classiques Disney · La Petite Sirène',
    difficulty: 'facile',
    prompt: 'Quel objet humain Ariel appelle-t-elle un « zizi-dico » (ou « dinglehopper » en VO) pour se coiffer ?',
    options: ['Une fourchette', 'Une brosse à dents', 'Une cuillère à soupe', 'Un tire-bouchon'],
    correctIndex: 0,
    punchline: 'Eurêka le goéland lui explique très sérieusement que la fourchette sert à se faire de belles boucles !',
  },
  {
    subType: 'disney-curated',
    theme: 'Classiques Disney · Mulan',
    difficulty: 'facile',
    prompt: 'Quel petit dragon rouge gaffeur accompagne Mulan pour veiller sur elle ?',
    options: ['Mushu', 'Sisu', 'Elliott', 'Figment'],
    correctIndex: 0,
    punchline: '« Déshonneur sur toi, déshonneur sur ta vache ! » — Mushu reste imbattable.',
  },
  {
    subType: 'disney-curated',
    theme: 'Pixar · Ratatouille',
    difficulty: 'facile',
    prompt: 'Quel est le plat que prépare Rémy pour bouleverser le terrible critique Anton Ego dans « Ratatouille » ?',
    options: [
      'Une ratatouille (confit byaldi)',
      'Un bœuf bourguignon',
      'Une bouillabaisse marseillaise',
      'Une soupe à l’oignon gratinée',
    ],
    correctIndex: 0,
    punchline: 'Une simple bouchée propulse Anton Ego directement dans la cuisine de son enfance !',
  },
  {
    subType: 'disney-curated',
    theme: 'Pixar · Toy Story',
    difficulty: 'facile',
    prompt: 'Dans « Toy Story », quel prénom est écrit sous la botte de Woody (et le pied de Buzz) ?',
    options: ['Andy', 'Sid', 'Bonnie', 'Billy'],
    correctIndex: 0,
    punchline: 'ANDY écrit au feutre noir : la marque sacrée des jouets de sa chambre !',
  },
  {
    subType: 'disney-curated',
    theme: 'Classiques Disney · Les Aristochats',
    difficulty: 'facile',
    prompt: 'Comment s’appellent les trois chatons de Duchesse dans « Les Aristochats » (1970) ?',
    options: [
      'Marie, Toulouse et Berlioz',
      'Félix, Simba et Figaro',
      'Duchesse, Lucie et Oliver',
      'Mittens, Bolt et Garfield',
    ],
    correctIndex: 0,
    punchline: 'Marie la coquette, Toulouse le peintre et Berlioz le pianiste !',
  },
  {
    subType: 'disney-curated',
    theme: 'Classiques Disney · La Belle et la Bête',
    difficulty: 'facile',
    prompt: 'En quel objet est transformé le majordome Lumière dans « La Belle et la Bête » (1991) ?',
    options: [
      'Un chandelier à trois branches',
      'Une horloge de cheminée',
      'Une théière en porcelaine',
      'Un plumeau à poussière',
    ],
    correctIndex: 0,
    punchline: 'Lumière le chandelier français face à son éternel rival Big Ben la pendule !',
  },
  {
    subType: 'disney-curated',
    theme: 'Classiques Disney · Cendrillon',
    difficulty: 'facile',
    prompt: 'À quelle heure précise le charme de la Bonne Fée s’estompe-t-il pour Cendrillon ?',
    options: ['Minuit pile', '23 heures', 'Une heure du matin', 'Au lever du soleil'],
    correctIndex: 0,
    punchline: 'Au douzième coup de minuit, le carrosse redevient citrouille — sauf la pantoufle de vair !',
  },
  {
    subType: 'disney-curated',
    theme: 'Classiques Disney · Kuzco',
    difficulty: 'moyen',
    prompt: 'En quel animal l’empereur Kuzco est-il transformé par la potion d’Yzma ?',
    options: ['Un lama', 'Un tapir', 'Un alpaga', 'Un capybara'],
    correctIndex: 0,
    punchline: '« Un lama ?! Il devait mourir !! » — Le film Disney le plus déjanté des années 2000.',
  },
  {
    subType: 'disney-curated',
    theme: 'Pixar · Monstres & Cie',
    difficulty: 'moyen',
    prompt: 'Dans « Monstres & Cie », par quoi l’énergie des cris d’enfants est-elle remplacée à la fin du film ?',
    options: [
      'Les éclats de rire des enfants',
      'Les ronflements des monstres',
      'Les applaudissements des parents',
      'La musique des berceuses',
    ],
    correctIndex: 0,
    punchline: 'Le rire produit dix fois plus d’énergie que la peur : Monstropolis passe au 100 % renouvelable !',
  },
  {
    subType: 'disney-curated',
    theme: 'Classiques Disney · Vaiana',
    difficulty: 'moyen',
    prompt: 'Dans « Vaiana », quel objet sacré la jeune fille doit-elle restituer à la déesse Te Fiti ?',
    options: [
      'Le cœur de Te Fiti (une pierre verte gravée)',
      'L’hameçon magique de Maui',
      'Le coquillage royal de Motunui',
      'La perle noire de Tamatoa',
    ],
    correctIndex: 0,
    punchline: 'Le cœur de Te Fiti a même été caché dans le collier transmis par grand-mère Tala !',
  },
  {
    subType: 'disney-curated',
    theme: 'Pixar · Coco',
    difficulty: 'moyen',
    prompt: 'Dans « Coco » (2017), quelle fête traditionnelle mexicaine est au cœur de l’histoire ?',
    options: [
      'El Día de los Muertos (Jour des Morts)',
      'La Fiesta de la Primavera',
      'Cinco de Mayo',
      'La Noche de San Juan',
    ],
    correctIndex: 0,
    punchline: 'Les pétales de souci orange tracent le pont lumineux entre le monde des vivants et des ancêtres.',
  },
  {
    subType: 'disney-curated',
    theme: 'Classiques Disney · Encanto',
    difficulty: 'facile',
    prompt: 'Dans « Encanto », de quel personnage toute la famille Madrigal répète-t-elle : « Ne parlons pas de... » ?',
    options: ['Bruno', 'Camilo', 'Félix', 'Mariano'],
    correctIndex: 0,
    punchline: '« Ne parlons pas de Bruno, no, no, no ! » — Le tube Disney n°1 aux États-Unis devant Libérée, Délivrée !',
  },
  {
    subType: 'disney-curated',
    theme: 'Classiques Disney · Peter Pan',
    difficulty: 'moyen',
    prompt: 'Quel animal terrorise le Capitaine Crochet à chaque fois qu’il entend « Tic-Tac » ?',
    options: [
      'Un crocodile ayant avalé son réveil et sa main gauche',
      'Un requin-marteau portant une montre gousset',
      'Un pélican voleur de sabliers',
      'Une pieuvre géante jouant du carillon',
    ],
    correctIndex: 0,
    punchline: 'Le réveil continue de sonner dans son estomac : pratique pour prévenir Crochet !',
  },
  {
    subType: 'disney-curated',
    theme: 'Classiques Disney · Hercule',
    difficulty: 'moyen',
    prompt: 'Dans « Hercule » (1997), qui entraîne le jeune héros pour qu’il devienne un vrai héros ?',
    options: [
      'Philoctète (Phil) le satyre',
      'Chiron le centaure',
      'Hermès le messager',
      'Ulysse d’Ithaque',
    ],
    correctIndex: 0,
    punchline: 'Phil, mi-homme mi-bouc, avec deux mots d’ordre : règle n°6 et concentration !',
  },
  {
    subType: 'disney-curated',
    theme: 'Pixar · Vice-Versa',
    difficulty: 'facile',
    prompt: 'Quelles sont les cinq émotions de base présentes dans le Quartier Cérébral de Riley dans le premier « Vice-Versa » (2015) ?',
    options: [
      'Joie, Tristesse, Colère, Peur et Dégoût',
      'Joie, Anxiété, Ennui, Fierté et Jalousie',
      'Bonheur, Honte, Courage, Calme et Surprise',
      'Amour, Rage, Rire, Panique et Espoir',
    ],
    correctIndex: 0,
    punchline: 'Anxiété, Envie, Ennui et Embarras rejoignent l’équipe seulement dans « Vice-Versa 2 » (2024) !',
  },
  {
    subType: 'disney-curated',
    theme: 'Classiques Disney · Les 101 Dalmatiens',
    difficulty: 'moyen',
    prompt: 'Combien de chiots dalmatiens Pongo et Perdita ont-ils eux-mêmes au départ (avant de recueillir les 84 autres) ?',
    options: ['15 chiots', '12 chiots', '18 chiots', '9 chiots'],
    correctIndex: 0,
    punchline: '2 parents + 15 chiots + 84 chiots achetés/sauvés = 101 dalmatiens tout pile !',
  },
  {
    subType: 'disney-curated',
    theme: 'Classiques Disney · La Belle au bois dormant',
    difficulty: 'difficile',
    prompt: 'Quel prénom d’emprunt les trois fées donnent-elles à la princesse Aurore pour la cacher dans la forêt ?',
    options: ['Églantine (Briar Rose)', 'Marguerite', 'Violette', 'Capucine'],
    correctIndex: 0,
    punchline: 'Églantine en VF (Briar Rose en VO) jusqu’au jour de ses 16 ans !',
  },
  {
    subType: 'disney-curated',
    theme: 'Classiques Disney · Raiponce',
    difficulty: 'moyen',
    prompt: 'Quel est le véritable prénom de Flynn Rider dans « Raiponce » (2010) ?',
    options: ['Eugène Fitzherbert', 'Édouard Deville', 'Henri Lancaster', 'Arthur Pendragon'],
    correctIndex: 0,
    punchline: 'Eugène Fitzherbert ! Et il ne supporte pas que son nez soit raté sur les avis de recherche.',
  },
  {
    subType: 'disney-curated',
    theme: 'Pixar · Là-haut',
    difficulty: 'facile',
    prompt: 'Comment le vieux Carl Fredricksen fait-il décoller sa maison dans « Là-haut » (2009) ?',
    options: [
      'Avec des milliers de ballons gonflés à l’hélium',
      'Avec des réacteurs de fusée cachés dans la cave',
      'En utilisant une immense voile de dirigeable',
      'Avec l’aide d’une volée géante de pélicans',
    ],
    correctIndex: 0,
    punchline: 'Direction les chutes du Paradis ! Une séquence d’ouverture qui fait pleurer toute la table en 8 minutes.',
  },
  {
    subType: 'disney-curated',
    theme: 'Classiques Disney · Secrets de studio',
    difficulty: 'difficile',
    prompt: 'Quelle chanson célèbre d’« Aladdin » a remporté l’Oscar de la meilleure chanson originale en 1993 ?',
    options: [
      '« Ce rêve bleu » (A Whole New World)',
      '« Je suis ton meilleur ami »',
      '« Prince Ali »',
      '« Nuits d’Arabie »',
    ],
    correctIndex: 0,
    punchline: 'Alan Menken et Tim Rice ont décroché l’Oscar pour « A Whole New World / Ce rêve bleu ».',
  },
  {
    subType: 'disney-curated',
    theme: 'Pixar · Histoire du studio',
    difficulty: 'difficile',
    prompt: 'Quel film sorti en 1995 est le tout premier long-métrage entièrement réalisé en images de synthèse (3D) de l’histoire du cinéma ?',
    options: ['Toy Story', '1001 Pattes', 'Shrek', 'Monstres & Cie'],
    correctIndex: 0,
    punchline: 'Pixar a révolutionné le cinéma d’animation en novembre 1995 avec Woody et Buzz l’Éclair !',
  },
];

interface DisneyFilmEntry {
  title: string;
  year: number;
  hero: string;
  villain?: string;
  sidekick: string;
  setting: string;
}

const DISNEY_FILMS: DisneyFilmEntry[] = [
  {
    title: 'Blanche-Neige et les Sept Nains',
    year: 1937,
    hero: 'Blanche-Neige',
    villain: 'La Méchante Reine (Grimhilde)',
    sidekick: 'Simplet et les Sept Nains',
    setting: 'La chaumière des Sept Nains dans la forêt enchantée',
  },
  {
    title: 'Pinocchio',
    year: 1940,
    hero: 'Pinocchio',
    villain: 'Stromboli et Grand Coquin',
    sidekick: 'Jiminy Cricket',
    setting: 'L’atelier de Geppetto et l’Île aux Plaisirs',
  },
  {
    title: 'Dumbo',
    year: 1941,
    hero: 'Dumbo l’éléphanteau',
    sidekick: 'Timothée la petite souris',
    setting: 'Le chapiteau du cirque ambulant',
  },
  {
    title: 'Cendrillon',
    year: 1950,
    hero: 'Cendrillon',
    villain: 'Madame de Trémaine (la marâtre)',
    sidekick: 'Jac et Gus les souris',
    setting: 'Le manoir de la marâtre et le grand bal royal',
  },
  {
    title: 'Alice au pays des merveilles',
    year: 1951,
    hero: 'Alice',
    villain: 'La Reine de Cœur',
    sidekick: 'Le Chat du Cheshire et le Lapin Blanc',
    setting: 'Le Pays des Merveilles et le labyrinthe de cartes',
  },
  {
    title: 'Peter Pan',
    year: 1953,
    hero: 'Peter Pan',
    villain: 'Le Capitaine Crochet',
    sidekick: 'La Fée Clochette',
    setting: 'Le Pays Imaginaire (Neverland)',
  },
  {
    title: 'La Belle et le Clochard',
    year: 1955,
    hero: 'Lady (la chienne cocker)',
    villain: 'Tante Sarah et les siamois Si et Am',
    sidekick: 'Clochard, Jock et César',
    setting: 'Une petite ville américaine et le restaurant Tony’s',
  },
  {
    title: 'La Belle au bois dormant',
    year: 1959,
    hero: 'La Princesse Aurore',
    villain: 'Maléfique',
    sidekick: 'Les trois fées Flora, Pâquerette et Pimprenelle',
    setting: 'Le royaume du roi Stéphane et la Montagne Interdite',
  },
  {
    title: 'Les 101 Dalmatiens',
    year: 1961,
    hero: 'Pongo et Perdita',
    villain: 'Cruella d’Enfer',
    sidekick: 'Le Sergent Tibs et le Colonel',
    setting: 'Londres et le manoir lugubre d’Enfer',
  },
  {
    title: 'Merlin l’Enchanteur',
    year: 1963,
    hero: 'Moustique (le jeune roi Arthur)',
    villain: 'Madame Mim',
    sidekick: 'Archimède le hibou savant',
    setting: 'L’Angleterre médiévale et la tour de Merlin',
  },
  {
    title: 'Le Livre de la Jungle',
    year: 1967,
    hero: 'Mowgli le petit d’homme',
    villain: 'Shere Khan le tigre',
    sidekick: 'Baloo l’ours et Bagheera la panthère',
    setting: 'La jungle indienne et la cité des singes',
  },
  {
    title: 'Les Aristochats',
    year: 1970,
    hero: 'Duchesse et Thomas O’Malley',
    villain: 'Edgar le majordome',
    sidekick: 'Scat Cat et Roquefort la souris',
    setting: 'Les toits de Paris et la campagne française',
  },
  {
    title: 'Robin des Bois',
    year: 1973,
    hero: 'Robin des Bois le renard',
    villain: 'Le Prince Jean et le Shérif de Nottingham',
    sidekick: 'Petit Jean l’ours',
    setting: 'La forêt de Sherwood et Nottingham',
  },
  {
    title: 'Les Aventures de Bernard et Bianca',
    year: 1977,
    hero: 'Bernard et Bianca',
    villain: 'Madame Médusa',
    sidekick: 'Orville l’albatros et Évinrude la libellule',
    setting: 'Le Bayou du Diable en Louisiane',
  },
  {
    title: 'La Petite Sirène',
    year: 1989,
    hero: 'Ariel la sirène',
    villain: 'Ursula la sorcière des mers',
    sidekick: 'Polochon le poisson et Sébastien le crabe',
    setting: 'Le royaume sous-marin d’Atlantica',
  },
  {
    title: 'La Belle et la Bête',
    year: 1991,
    hero: 'Belle',
    villain: 'Gaston',
    sidekick: 'Lumière le chandelier et Big Ben la pendule',
    setting: 'Un village français et un château enchanté',
  },
  {
    title: 'Aladdin',
    year: 1992,
    hero: 'Aladdin',
    villain: 'Jafar le grand vizir',
    sidekick: 'Le Génie, Abu le singe et le Tapis volant',
    setting: 'La cité orientale d’Agrabah et la Caverne aux Merveilles',
  },
  {
    title: 'Le Roi Lion',
    year: 1994,
    hero: 'Simba',
    villain: 'Scar',
    sidekick: 'Timon le suricate et Pumbaa le phacochère',
    setting: 'La Terre des Lions et le Rocher des Lions',
  },
  {
    title: 'Toy Story',
    year: 1995,
    hero: 'Woody et Buzz l’Éclair',
    villain: 'Sid Phillips le voisin destructeur',
    sidekick: 'Rex le dinosaure et Zigzag le chien à ressort',
    setting: 'La chambre d’Andy et le restaurant Pizza Planet',
  },
  {
    title: 'Le Bossu de Notre-Dame',
    year: 1996,
    hero: 'Quasimodo',
    villain: 'Le Juge Claude Frollo',
    sidekick: 'Les gargouilles La Rocaille, La Muraille et La Volière',
    setting: 'La cathédrale Notre-Dame de Paris au XVe siècle',
  },
  {
    title: 'Hercule',
    year: 1997,
    hero: 'Hercule',
    villain: 'Hadès le dieu des Enfers',
    sidekick: 'Philoctète le satyre et Pégase',
    setting: 'La Grèce antique, Thèbes et le Mont Olympe',
  },
  {
    title: 'Mulan',
    year: 1998,
    hero: 'Fa Mulan',
    villain: 'Shan Yu le chef des Huns',
    sidekick: 'Mushu le dragon et Cri-Kee le criquet',
    setting: 'La Chine impériale et la Grande Muraille',
  },
  {
    title: 'Tarzan',
    year: 1999,
    hero: 'Tarzan',
    villain: 'Clayton le chasseur britannique',
    sidekick: 'Tok la gorille et Tantor l’éléphant',
    setting: 'La jungle équatoriale africaine et la cabane dans les arbres',
  },
  {
    title: 'Kuzco, l’empereur mégalo',
    year: 2000,
    hero: 'L’empereur Kuzco',
    villain: 'Yzma et son complice Kronk',
    sidekick: 'Pacha le chef de village',
    setting: 'L’empire inca dans les montagnes des Andes',
  },
  {
    title: 'Monstres & Cie',
    year: 2001,
    hero: 'Sulli et Bob Razowski',
    villain: 'Léon Bogue (Randall) et Henri Waternoose',
    sidekick: 'La petite fille surnommée Bouh',
    setting: 'Monstropolis et l’usine de traitement des cris',
  },
  {
    title: 'Lilo & Stitch',
    year: 2002,
    hero: 'Lilo et Stitch (Expérience 626)',
    villain: 'Le Capitaine Gantu',
    sidekick: 'Jumba et Pikly',
    setting: 'L’île de Kauai à Hawaï',
  },
  {
    title: 'Le Monde de Nemo',
    year: 2003,
    hero: 'Marin le poisson-clown',
    sidekick: 'Dory le poisson-chirurgien amnésique',
    setting: 'La Grande Barrière de corail et le port de Sydney',
  },
  {
    title: 'Les Indestructibles',
    year: 2004,
    hero: 'Bob Parr (M. Indestructible)',
    villain: 'Syndrome (Buddy Pine)',
    sidekick: 'Frozone et la styliste Edna Mode',
    setting: 'La ville de Metroville et l’île volcanique de Syndrome',
  },
  {
    title: 'Cars',
    year: 2006,
    hero: 'Flash McQueen',
    villain: 'Chick Hicks',
    sidekick: 'Martin la dépanneuse rouillée',
    setting: 'La petite ville de Radiator Springs sur la Route 66',
  },
  {
    title: 'Ratatouille',
    year: 2007,
    hero: 'Rémy le rat gourmet',
    villain: 'Le chef Skinner',
    sidekick: 'Alfredo Linguini et Émile',
    setting: 'Le grand restaurant Gusteau à Paris',
  },
  {
    title: 'WALL-E',
    year: 2008,
    hero: 'WALL-E et EVE',
    villain: 'AUTO (le pilote automatique de l’Axiom)',
    sidekick: 'M-O le petit robot nettoyeur et Hal le cafard',
    setting: 'Une planète Terre abandonnée et le vaisseau spatial Axiom',
  },
  {
    title: 'Là-haut',
    year: 2009,
    hero: 'Carl Fredricksen',
    villain: 'L’explorateur Charles Muntz',
    sidekick: 'Russell le jeune scout et Dug le chien qui parle',
    setting: 'Les chutes du Paradis en Amérique du Sud',
  },
  {
    title: 'Raiponce',
    year: 2010,
    hero: 'Raiponce',
    villain: 'Mère Gothel',
    sidekick: 'Pascal le caméléon et Maximus le cheval',
    setting: 'Le royaume de Corona et une tour isolée en forêt',
  },
  {
    title: 'Rebelle',
    year: 2012,
    hero: 'La Princesse Mérida',
    villain: 'Mor’du l’ours démon',
    sidekick: 'Les triplés Harris, Hubert et Hamish',
    setting: 'Les Highlands d’Écosse au Moyen Âge',
  },
  {
    title: 'La Reine des Neiges',
    year: 2013,
    hero: 'Elsa et Anna',
    villain: 'Le Prince Hans des Îles du Sud',
    sidekick: 'Olaf le bonhomme de neige et Sven le renne',
    setting: 'Le royaume nordique d’Arendelle',
  },
  {
    title: 'Les Nouveaux Héros',
    year: 2014,
    hero: 'Hiro Hamada',
    villain: 'Yokai (le professeur Callaghan)',
    sidekick: 'Baymax le robot infirmier gonflable',
    setting: 'La mégapole futuriste de San Fransokyo',
  },
  {
    title: 'Vice-Versa',
    year: 2015,
    hero: 'Joie et Tristesse',
    sidekick: 'Bing Bong l’ami imaginaire en barbe à papa',
    setting: 'Le Quartier Cérébral de la jeune Riley',
  },
  {
    title: 'Zootopie',
    year: 2016,
    hero: 'Judy Hopps et Nick Wilde',
    villain: 'L’adjointe au maire Dawn Bellwether',
    sidekick: 'Flash le paresseux et le Chef Bogo',
    setting: 'La métropole animale de Zootopie',
  },
  {
    title: 'Coco',
    year: 2017,
    hero: 'Miguel Rivera',
    villain: 'Ernesto de la Cruz',
    sidekick: 'Héctor et Dante le chien mexicain',
    setting: 'Santa Cecilia et le Monde des Ancêtres au Mexique',
  },
  {
    title: 'Encanto : La Fantastique Famille Madrigal',
    year: 2021,
    hero: 'Mirabel Madrigal',
    sidekick: 'Antonio et le toucan Pico',
    setting: 'La Casita magique cachée dans les montagnes de Colombie',
  },
];

interface DisneySongEntry {
  song: string;
  film: string;
  lineStart: string;
  lineEnd: string;
  note: string;
}

const DISNEY_SONGS: DisneySongEntry[] = [
  {
    song: 'Libérée, Délivrée',
    film: 'La Reine des Neiges',
    lineStart: 'Libérée, délivrée...',
    lineEnd: 'Je ne mentirai plus jamais !',
    note: 'Interprétée en VF par Anaïs Delva en 2013.',
  },
  {
    song: 'Hakuna Matata',
    film: 'Le Roi Lion',
    lineStart: 'Hakuna Matata, mais quelle phrase magnifique ! Hakuna Matata...',
    lineEnd: 'Quel chant fantastique !',
    note: 'Le duo mythique de Timon et Pumbaa.',
  },
  {
    song: 'L’Histoire de la vie',
    film: 'Le Roi Lion',
    lineStart: 'C’est l’histoire de la vie...',
    lineEnd: 'Le cycle éternel !',
    note: 'La scène d’ouverture légendaire sur le Rocher des Lions.',
  },
  {
    song: 'Je voudrais déjà être roi',
    film: 'Le Roi Lion',
    lineStart: 'Je voudrais déjà être...',
    lineEnd: 'Roi !',
    note: 'Simba jeune qui rêve de régner devant un Zazu désespéré.',
  },
  {
    song: 'Ce rêve bleu',
    film: 'Aladdin',
    lineStart: 'Je vais t’offrir un monde...',
    lineEnd: 'Aux mille et une splendeurs !',
    note: 'La balade en tapis volant au-dessus d’Agrabah.',
  },
  {
    song: 'Je suis ton meilleur ami',
    film: 'Aladdin',
    lineStart: 'Mon ami, t’as vraiment un ami...',
    lineEnd: 'Comme moi !',
    note: 'Le show jazz explosif du Génie dans la Caverne aux Merveilles.',
  },
  {
    song: 'Prince Ali',
    film: 'Aladdin',
    lineStart: 'Prince Ali, oui c’est bien lui...',
    lineEnd: 'Ali Ababoua !',
    note: 'Le défilé géant dans les rues d’Agrabah.',
  },
  {
    song: 'Sous l’océan',
    film: 'La Petite Sirène',
    lineStart: 'Sous l’océan, sous l’océan, doudou c’est bien mieux...',
    lineEnd: 'Tout le monde est heureux, sous l’océan !',
    note: 'Sébastien le crabe chante avec tout l’orchestre marin.',
  },
  {
    song: 'Partir là-bas',
    film: 'La Petite Sirène',
    lineStart: 'Je voudrais partir là-bas...',
    lineEnd: 'Voir le monde d’en haut et marcher !',
    note: 'Le grand rêve d’Ariel dans sa grotte secrète.',
  },
  {
    song: 'Histoire éternelle',
    film: 'La Belle et la Bête',
    lineStart: 'Histoire éternelle, qu’on ne croit jamais...',
    lineEnd: 'De deux inconnus qu’un geste imprévu rapproche en secret !',
    note: 'La valse dans la salle de bal jaune et or.',
  },
  {
    song: 'C’est la fête',
    film: 'La Belle et la Bête',
    lineStart: 'C’est la fête, c’est la fête...',
    lineEnd: 'Service garanti parfait !',
    note: 'Lumière dirige la vaisselle du château dans un numéro de cabaret.',
  },
  {
    song: 'Il en faut peu pour être heureux',
    film: 'Le Livre de la Jungle',
    lineStart: 'Il en faut peu pour être heureux, vraiment très peu pour être heureux...',
    lineEnd: 'Il faut se satisfaire du nécessaire !',
    note: 'L’hymne absolu de Baloo qui flotte sur la rivière.',
  },
  {
    song: 'Être un homme comme vous',
    film: 'Le Livre de la Jungle',
    lineStart: 'Oh ! Oubidou ! Je voudrais être comme vous...',
    lineEnd: 'Marcher comme vous, parler comme vous !',
    note: 'Le Roi Louie chante du swing au milieu des ruines.',
  },
  {
    song: 'Tout le monde veut devenir un cat',
    film: 'Les Aristochats',
    lineStart: 'Tout le monde veut devenir un cat, parce qu’un chat quand il est cat...',
    lineEnd: 'Retombe sur ses pattes !',
    note: 'La fête jazz sur les toits de Paris avec Scat Cat.',
  },
  {
    song: 'Comme un homme',
    film: 'Mulan',
    lineStart: 'Sois plus violent que le cours du torrent, sois plus puissant...',
    lineEnd: 'Que les ouragans !',
    note: 'L’entraînement militaire du capitaine Li Shang.',
  },
  {
    song: 'L’Air du vent',
    film: 'Pocahontas',
    lineStart: 'As-tu déjà entendu le loup hurler à la lune bleue...',
    lineEnd: 'Ou demandé au lynx pourquoi il sourit ?!',
    note: 'Chanson oscarisée en 1996.',
  },
  {
    song: 'Un jour mon prince viendra',
    film: 'Blanche-Neige et les Sept Nains',
    lineStart: 'Un jour mon prince viendra, un jour on s’aimera...',
    lineEnd: 'Dans son château heureux, s’en allant tous les deux !',
    note: 'La toute première chanson romantique culte de Disney (1937).',
  },
  {
    song: 'Je suis ton ami',
    film: 'Toy Story',
    lineStart: 'Je suis ton ami, oui je suis ton ami...',
    lineEnd: 'Si la route te semble longue et dure !',
    note: 'Le générique inoubliable chanté en VF par CharlÉlie Couture.',
  },
  {
    song: 'Le Bleu lumière',
    film: 'Vaiana, la légende du bout du monde',
    lineStart: 'Le ciel appelle la mer et moi je pars...',
    lineEnd: 'Là-bas tout au bout du monde !',
    note: 'Vaiana s’élance enfin au-delà du récif.',
  },
  {
    song: 'Ne parlons pas de Bruno',
    film: 'Encanto : La Fantastique Famille Madrigal',
    lineStart: 'Ne parlons pas de Bruno...',
    lineEnd: 'No, no, no !',
    note: 'Toute la famille raconte ses prédictions ratées ou flippantes.',
  },
  {
    song: 'Où est la vraie vie ?',
    film: 'Raiponce',
    lineStart: '7h00 du matin, je nettoie le sol et puis je balaie...',
    lineEnd: 'Et je cire !',
    note: 'La routine matin, midi et soir de Raiponce dans sa tour.',
  },
  {
    song: 'De zéro en héros',
    film: 'Hercule',
    lineStart: 'En moins de temps qu’il n’en faut pour dire...',
    lineEnd: 'Zéro ! Hercule devint un vrai héros !',
    note: 'Les cinq Muses en mode gospel retracent l’ascension d’Hercule.',
  },
  {
    song: 'Ne me quitte pas (Remember Me)',
    film: 'Coco',
    lineStart: 'Ne m’oublie pas, même si je dois m’en aller loin de toi...',
    lineEnd: 'Ne m’oublie pas, et garde-moi tout près de toi !',
    note: 'La berceuse écrite par Héctor pour sa petite fille Coco.',
  },
  {
    song: 'Je veux savoir',
    film: 'Tarzan',
    lineStart: 'Je veux savoir, pourquoi ces inconnus...',
    lineEnd: 'Qui me ressemblent tant sont venus !',
    note: 'Chantée en français par Phil Collins lui-même !',
  },
  {
    song: 'Quand on prie la bonne étoile',
    film: 'Pinocchio',
    lineStart: 'Quand on prie la bonne étoile, rien n’est impossible...',
    lineEnd: 'Le ciel accomplit tous les vœux !',
    note: 'Devenu l’hymne officiel de tous les génériques Disney !',
  },
];

interface DisneyFactEntry {
  trueStmt: string;
  falseStmt: string;
  explanation: string;
  difficulty: DifficultyLevel;
}

const DISNEY_TRIVIA_FACTS: DisneyFactEntry[] = [
  {
    trueStmt:
      'Walt Disney lui-même a prêté sa voix à Mickey Mouse pendant près de vingt ans à ses débuts',
    falseStmt:
      'Mickey Mouse s’appelait à l’origine « Barnaby » avant que Walt Disney ne change de nom après un voyage à Paris',
    explanation:
      'Mickey devait s’appeler « Mortimer Mouse », mais la femme de Walt, Lillian, lui suggéra « Mickey » ! Et Walt le doublait bien lui-même.',
    difficulty: 'moyen',
  },
  {
    trueStmt:
      'Dans « Le Roi Lion », les rugissements des lions ont été en partie enregistrés avec des cris de tigres, jugés plus puissants',
    falseStmt:
      '« Le Roi Lion » a été réalisé exclusivement en stop-motion avec des marionnettes en argile pour les scènes de foule',
    explanation:
      'Les tigres ont un rugissement plus grave et impressionnant à l’écran que celui des vrais lions, et l’acteur Frank Welker a aussi doublé certains grognements.',
    difficulty: 'moyen',
  },
  {
    trueStmt:
      'La chanson « Libérée, Délivrée » de La Reine des Neiges a tellement convaincu les auteurs qu’ils ont réécrit Elsa en héroïne incomprise plutôt qu’en méchante',
    falseStmt:
      'Dans le scénario final de La Reine des Neiges, Elsa et Anna sont en réalité deux cousines éloignées et non deux sœurs',
    explanation:
      'À l’origine Elsa devait être une pure méchante ! Mais après avoir entendu « Let It Go », l’équipe a fait d’elle une héroïne torturée.',
    difficulty: 'moyen',
  },
  {
    trueStmt:
      'En 1995, « Toy Story » a failli être annulé en plein développement parce que Woody était jugé beaucoup trop odieux et antipathique',
    falseStmt:
      'Buzz l’Éclair devait s’appeler « Neil Armstrong Jr. » mais la NASA a interdit l’usage du nom au dernier moment',
    explanation:
      'Le fameux « Vendredi Noir » de Pixar faillit stopper Toy Story jusqu’à ce que l’équipe adoucisse Woody ; Buzz doit son prénom à Buzz Aldrin.',
    difficulty: 'difficile',
  },
  {
    trueStmt:
      'Dans de nombreux films Pixar, le code mystérieux « A113 » apparaît discrètement (plaque d’immatriculation, porte, carton...)',
    falseStmt:
      'Chaque film Pixar contient obligatoirement un caméo parlé de Brad Bird déguisé en chauffeur de taxi',
    explanation:
      'A113 était le numéro de la salle de classe à CalArts où ont étudié John Lasseter, Brad Bird et plusieurs pionniers de Pixar.',
    difficulty: 'moyen',
  },
  {
    trueStmt:
      'Le ballon jaune à bande bleue et étoile rouge de Pixar provient du court-métrage « Luxo Jr. » de 1986 et réapparaît en clin d’œil partout',
    falseStmt:
      'La célèbre lampe Luxo de Pixar a été inventée pour le logo de « Monstres & Cie » en 2001 seulement',
    explanation:
      'La petite lampe sautillante et le ballon Luxo viennent du tout premier court-métrage culte de Pixar en 1986 !',
    difficulty: 'moyen',
  },
  {
    trueStmt:
      'Pour « Le Monde de Nemo », des animateurs de Pixar ont suivi des cours de plongée sous-marine pour observer les poissons et la lumière',
    falseStmt:
      'Pour « Le Monde de Nemo », Pixar a filmé de vrais poissons-clowns dans un aquarium puis effacé l’eau numériquement',
    explanation:
      'L’équipe s’est plongée dans la biologie marine et a même suivi des conférences d’océanographes pour rendre l’eau crédible.',
    difficulty: 'moyen',
  },
  {
    trueStmt:
      'Pour doubler Phil Collins en français sur la bande originale de « Tarzan » (1999), c’est Phil Collins lui-même qui a chanté en français',
    falseStmt:
      'La bande originale de « Tarzan » en version française a été entièrement interprétée par Jean-Jacques Goldman',
    explanation:
      'Phil Collins a enregistré les chansons de Tarzan en anglais, français, allemand, espagnol et italien !',
    difficulty: 'moyen',
  },
  {
    trueStmt:
      'Dans « La Belle et la Bête » (1991), la séquence du bal a été l’une des premières scènes célèbres de Disney à utiliser la 3D pour la salle de bal',
    falseStmt:
      'Dans « La Belle et la Bête », Gaston était à l’origine le meilleur ami et témoin de mariage de la Bête',
    explanation:
      'Les ordinateurs CAPS ont permis à la caméra de tourner librement autour de Belle et la Bête pendant la valse !',
    difficulty: 'difficile',
  },
  {
    trueStmt:
      'Le personnage de Raiponce a servi de casse-tête technique géant à Disney, qui a dû inventer un logiciel spécial pour animer ses 21 mètres de cheveux',
    falseStmt:
      'À la fin de « Raiponce », ses cheveux coupés repoussent immédiatement grâce à une potion préparée par Pascal',
    explanation:
      'Plus de 100 000 mèches individuelles simulées : une prouesse technique historique pour l’équipe d’animation en 2010.',
    difficulty: 'moyen',
  },
  {
    trueStmt:
      'Le premier parc Disneyland en Californie (1955) a ouvert avec un budget colossal de 17 millions de dollars et fut inauguré en direct à la télé',
    falseStmt:
      'Disneyland Paris a ouvert ses portes en 1978 sous le nom de « EuroMickey Village » à Lyon',
    explanation:
      'Disneyland Anaheim ouvrit le 17 juillet 1955 ; Disneyland Paris ouvrit en 1992 à Marne-la-Vallée sous le nom d’Euro Disneyland.',
    difficulty: 'difficile',
  },
  {
    trueStmt:
      'Les créateurs d’« Aladdin » se sont inspirés des traits de Tom Cruise pour dessiner le visage d’Aladdin (après avoir d’abord pensé à Michael J. Fox)',
    falseStmt:
      'Le tapis volant d’Aladdin devait parler avec la voix d’Eddy Murphy avant d’être rendu muet',
    explanation:
      'Les animateurs cherchaient un sourire charmeur de héros de film d’action et ont pris Tom Cruise comme référence visuelle !',
    difficulty: 'difficile',
  },
  {
    trueStmt:
      'Dans « Monstres & Cie », le pelage de Sulli compte plus de 2,3 millions de poils animés individuellement grâce au simulateur Fizt',
    falseStmt:
      'Dans « Monstres & Cie », Bob Razowski devait avoir quatre yeux et aucune jambe jusqu’à la sortie du film',
    explanation:
      'Une seule image de Sulli pouvait prendre jusqu’à 12 heures de calcul informatique en 2001 !',
    difficulty: 'difficile',
  },
  {
    trueStmt:
      'Pour « Ratatouille », le célèbre chef Thomas Keller a servi de consultant culinaire et inventé la recette du « confit byaldi »',
    falseStmt:
      'Le film « Ratatouille » a été interdit en France pendant six mois par l’inspection sanitaire des restaurants parisiens',
    explanation:
      'L’équipe Pixar a passé plusieurs semaines à manger dans les grands restaurants de Paris et à étudier le fonctionnement d’une brigade.',
    difficulty: 'difficile',
  },
  {
    trueStmt:
      'La voiture de livraison « Pizza Planet » issue de Toy Story apparaît cachée en clin d’œil dans presque tous les films Pixar',
    falseStmt:
      'La camionnette Pizza Planet n’est jamais réapparue après « Toy Story 1 » pour des raisons de droits d’auteur',
    explanation:
      'On la retrouve même sculptée en bois dans « Rebelle » et sous forme de jouet dans « WALL-E » ou « Coco » !',
    difficulty: 'moyen',
  },
  {
    trueStmt:
      'Pour « Blanche-Neige et les Sept Nains », Disney reçut un Oscar d’honneur spécial composé d’une grande statuette… et sept minuscules statuettes',
    falseStmt:
      '« Blanche-Neige et les Sept Nains » a été un échec commercial si sévère que Walt Disney a failli vendre son studio en 1938',
    explanation:
      'C’est Shirley Temple qui remit en 1939 cet Oscar unique (une grande + 7 petites statuettes en escalier) à Walt Disney !',
    difficulty: 'difficile',
  },
  {
    trueStmt:
      'Dans « Zootopie », le présentateur du journal télévisé change selon le pays de diffusion (un élan au Canada, un koala en Australie, un panda en Chine)',
    falseStmt:
      'Dans « Zootopie », Flash le paresseux est en fait un robot espion envoyé par le maire Lionheart',
    explanation:
      'En France et aux États-Unis, c’est Peter Moosebridge l’élan qui présente le journal télévisé de Zootopie !',
    difficulty: 'difficile',
  },
  {
    trueStmt:
      'Dans « Vaiana », le prénom de l’héroïne a été changé de « Moana » en « Vaiana » en Europe pour des raisons de marque déposée',
    falseStmt:
      'En Europe, Vaiana a été renommée « Moana » en 2020 après un vote des fans polynésiens',
    explanation:
      'Moana est le titre original anglophone, changé en « Vaiana » en France et dans plusieurs pays européens !',
    difficulty: 'moyen',
  },
  {
    trueStmt:
      'Le personnage de Stitch dans « Lilo & Stitch » devait à l’origine être le chef d’un gang intergalactique, avant de devenir l’Expérience 626',
    falseStmt:
      'Stitch est inspiré d’un vieux koala abandonné que le réalisateur a adopté sur une plage d’Australie',
    explanation:
      'Chris Sanders a imaginé cette petite créature bleue dès les années 1980 pour un livre pour enfants jamais publié.',
    difficulty: 'difficile',
  },
  {
    trueStmt:
      'Dans « Vice-Versa », le personnage de Joie a toujours un halo lumineux et ne projette aucune ombre sur les décors',
    falseStmt:
      'Dans « Vice-Versa », les souvenirs heureux sont tous rangés dans des boîtes noires sous clé',
    explanation:
      'Pour symboliser sa nature rayonnante, les artistes de Pixar ont supprimé toute ombre portée sous Joie !',
    difficulty: 'difficile',
  },
  {
    trueStmt:
      'En 1989, « La Petite Sirène » a marqué le grand début de ce que les historiens appellent la « Renaissance Disney »',
    falseStmt:
      'Dans la version originale de Disney, Ariel choisit de devenir capitaine de navire et ne rencontre jamais le prince Éric',
    explanation:
      'Suivront ensuite La Belle et la Bête (1991), Aladdin (1992) et Le Roi Lion (1994) dans cet âge d’or légendaire.',
    difficulty: 'moyen',
  },
  {
    trueStmt:
      'Dans « Coco », la guitare blanche à crâne doré est inspirée d’instruments artisanaux traditionnels mexicains de Paracho',
    falseStmt:
      'Le chien Dante dans « Coco » est un chihuahua teint en noir qui parle grâce à un collier traducteur',
    explanation:
      'Dante est un Xoloitzcuintli (chien nu du Mexique), race sacrée dans la culture mésoaméricaine qui guide les âmes !',
    difficulty: 'difficile',
  },
];

interface DisneyQuoteEntry {
  quote: string;
  film: string;
  character: string;
  context: string;
}

const DISNEY_QUOTES: DisneyQuoteEntry[] = [
  {
    quote: 'Vers l’infini et au-delà !',
    film: 'Toy Story',
    character: 'Buzz l’Éclair',
    context: 'La devise héroïque (et un peu naïve au début) du ranger de l’espace.',
  },
  {
    quote: 'Miroir, miroir sur le mur, qui a beauté parfaite et pure ?',
    film: 'Blanche-Neige et les Sept Nains',
    character: 'La Méchante Reine',
    context: 'La question fatale qui déclenche toute la jalousie contre Blanche-Neige.',
  },
  {
    quote: 'Je t’ai à l’œil, Razowski. Toujours à l’œil.',
    film: 'Monstres & Cie',
    character: 'Germaine',
    context: 'La secrétaire limace de l’accueil qui surveille les dossiers administratifs !',
  },
  {
    quote: 'Pas de cape !',
    film: 'Les Indestructibles',
    character: 'Edna Mode',
    context: 'La règle d’or de la styliste des super-héros pour éviter les accidents de turbine.',
  },
  {
    quote: 'Nage droit devant toi, nage droit devant toi !',
    film: 'Le Monde de Nemo',
    character: 'Dory',
    context: 'La chanson d’encouragement de Dory au fond de l’océan.',
  },
  {
    quote: 'Longue vie au roi.',
    film: 'Le Roi Lion',
    character: 'Scar',
    context: 'La réplique glaciale avant de lâcher Mufasa dans le ravin.',
  },
  {
    quote: 'Ohana signifie famille. Famille signifie que personne ne doit être abandonné, ni oublié.',
    film: 'Lilo & Stitch',
    character: 'Lilo (et Stitch)',
    context: 'La phrase la plus émouvante de l’île d’Hawaï.',
  },
  {
    quote: 'Déshonneur sur toi, déshonneur sur ta vache !',
    film: 'Mulan',
    character: 'Mushu',
    context: 'Mushu note soigneusement les insultes contre son honneur de dragon.',
  },
  {
    quote: 'Tu n’as jamais eu un ami comme moi !',
    film: 'Aladdin',
    character: 'Le Génie',
    context: 'Le show magique dès qu’Aladdin frotte la lampe.',
  },
  {
    quote: 'Tout le monde peut cuisiner !',
    film: 'Ratatouille',
    character: 'Auguste Gusteau',
    context: 'La devise de Gusteau que Rémy prend au mot… et qu’Anton Ego finit par comprendre.',
  },
  {
    quote: 'Abaisse le levier, Kronk ! Pas celui-là !!',
    film: 'Kuzco, l’empereur mégalo',
    character: 'Yzma',
    context: 'Le laboratoire secret du palais qui finit invariablement sur un piège à crocodiles.',
  },
  {
    quote: 'Le passé peut faire mal. Mais à mon sens, on peut soit le fuir, soit tout en apprendre.',
    film: 'Le Roi Lion',
    character: 'Rafiki',
    context: 'Le coup de bâton philosophique du mandrill sur la tête de Simba !',
  },
  {
    quote: 'J’ai un serpent dans ma botte !',
    film: 'Toy Story',
    character: 'Woody',
    context: 'L’une des phrases enregistrées quand on tire la ficelle dans le dos de Woody.',
  },
  {
    quote: 'Chérie, où est mon super-costume ?',
    film: 'Les Indestructibles',
    character: 'Frozone',
    context: 'La scène culte alors qu’un robot géant détruit le centre-ville.',
  },
  {
    quote: 'Certaines personnes valent bien qu’on fonde pour elles.',
    film: 'La Reine des Neiges',
    character: 'Olaf',
    context: 'Olaf réchauffe Anna devant la cheminée même s’il risque de fondre.',
  },
  {
    quote: 'Les poissons sont nos amis, pas de la nourriture !',
    film: 'Le Monde de Nemo',
    character: 'Bruce le requin',
    context: 'La devise du club des requins végétariens anonymes… jusqu’à la première goutte de sang.',
  },
  {
    quote: 'L’aventure est là-bas !',
    film: 'Là-haut',
    character: 'Ellie et Carl (et Charles Muntz)',
    context: 'La devise du club des explorateurs gravée dans le livre d’aventures.',
  },
  {
    quote: 'Ka-chow !',
    film: 'Cars',
    character: 'Flash McQueen',
    context: 'Le slogan éclair de Flash devant les photographes de la Piston Cup.',
  },
  {
    quote: 'C’est une vraie poêle à frire ! Qui savait ?',
    film: 'Raiponce',
    character: 'Flynn Rider',
    context: 'L’arme la plus redoutable (et comique) du royaume de Corona !',
  },
  {
    quote: 'Ouvre les yeux, je ne suis pas un monstre !',
    film: 'La Belle et la Bête',
    character: 'La Bête',
    context: 'Un classique intemporel sur la beauté intérieure.',
  },
  {
    quote: 'Moi, j’aime quand ça brille !',
    film: 'Vaiana, la légende du bout du monde',
    character: 'Tamatoa le crabe géant',
    context: 'Le crabe mégalo obsédé par l’or dans le Royaume des Monstres.',
  },
  {
    quote: 'Ne parlons pas de Bruno, no, no, no !',
    film: 'Encanto : La Fantastique Famille Madrigal',
    character: 'Pepa et la famille Madrigal',
    context: 'Le refrain que toute la famille interdit… avant de le chanter pendant 3 minutes.',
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

export function generateDisneyPackQuestions(): Question[] {
  const out: Question[] = [];
  let seq = 1;

  for (const q of CURATED_DISNEY_QUESTIONS) {
    out.push({
      id: `disney-cur-${seq++}`,
      category: 'disney',
      ...q,
    });
  }

  const rng = createSeededRng(202612049);

  // 1. Villains (~350 questions)
  const filmsWithVillains = DISNEY_FILMS.filter((f) => Boolean(f.villain));
  const seenVillains = new Set<string>();
  let cVillain = 0;
  let guard = 0;
  while (cVillain < 350 && guard < 20000) {
    guard++;
    const tIdx = Math.floor(rng() * filmsWithVillains.length);
    const target = filmsWithVillains[tIdx];
    const others = pickDistinctIndices(rng, filmsWithVillains.length, 3, tIdx);
    if (others.length < 3) continue;
    const opts: [string, string, string, string] = [
      target.villain!,
      filmsWithVillains[others[0]].villain!,
      filmsWithVillains[others[1]].villain!,
      filmsWithVillains[others[2]].villain!,
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${tIdx}|${others.slice().sort().join(',')}`;
    if (seenVillains.has(key)) continue;
    seenVillains.add(key);
    cVillain++;
    out.push({
      id: `disney-vil-${seq++}`,
      category: 'disney',
      subType: 'disney-villain',
      theme: 'Méchants mythiques de Disney & Pixar',
      difficulty: 'facile',
      prompt: `Qui est le grand méchant (ou antagoniste principal) dans « ${target.title} » (${target.year}) ?`,
      options: opts,
      correctIndex: 0,
      punchline: `${target.villain} affronte ${target.hero} dans « ${target.title} » !`,
    });
  }

  // 2. Sidekicks (~350 questions)
  const seenSidekicks = new Set<string>();
  let cSidekick = 0;
  guard = 0;
  while (cSidekick < 350 && guard < 20000) {
    guard++;
    const tIdx = Math.floor(rng() * DISNEY_FILMS.length);
    const target = DISNEY_FILMS[tIdx];
    const others = pickDistinctIndices(rng, DISNEY_FILMS.length, 3, tIdx);
    if (others.length < 3) continue;
    const opts: [string, string, string, string] = [
      target.sidekick,
      DISNEY_FILMS[others[0]].sidekick,
      DISNEY_FILMS[others[1]].sidekick,
      DISNEY_FILMS[others[2]].sidekick,
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${tIdx}|${others.slice().sort().join(',')}`;
    if (seenSidekicks.has(key)) continue;
    seenSidekicks.add(key);
    cSidekick++;
    out.push({
      id: `disney-side-${seq++}`,
      category: 'disney',
      subType: 'disney-sidekick',
      theme: 'Compagnons & Second rôles cultes',
      difficulty: 'facile',
      prompt: `Quel(s) fidèle(s) compagnon(s) accompagnent ${target.hero} dans « ${target.title} » ?`,
      options: opts,
      correctIndex: 0,
      punchline: `${target.sidekick} — incontournables dans « ${target.title} » (${target.year}) !`,
    });
  }

  // 3. Heroes (~320 questions)
  const seenHeroes = new Set<string>();
  let cHero = 0;
  guard = 0;
  while (cHero < 320 && guard < 20000) {
    guard++;
    const tIdx = Math.floor(rng() * DISNEY_FILMS.length);
    const target = DISNEY_FILMS[tIdx];
    const others = pickDistinctIndices(rng, DISNEY_FILMS.length, 3, tIdx);
    if (others.length < 3) continue;
    const opts: [string, string, string, string] = [
      target.hero,
      DISNEY_FILMS[others[0]].hero,
      DISNEY_FILMS[others[1]].hero,
      DISNEY_FILMS[others[2]].hero,
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${tIdx}|${others.slice().sort().join(',')}`;
    if (seenHeroes.has(key)) continue;
    seenHeroes.add(key);
    cHero++;
    out.push({
      id: `disney-hero-${seq++}`,
      category: 'disney',
      subType: 'disney-hero',
      theme: 'Héros & Héroïnes Disney / Pixar',
      difficulty: 'facile',
      prompt: `Quel héros ou duo principal porte l’histoire du film « ${target.title} » ?`,
      options: opts,
      correctIndex: 0,
      punchline: `${target.hero}, sorti en ${target.year} avec ${target.sidekick} !`,
    });
  }

  // 4. Settings (~320 questions)
  const seenSettings = new Set<string>();
  let cSet = 0;
  guard = 0;
  while (cSet < 320 && guard < 20000) {
    guard++;
    const tIdx = Math.floor(rng() * DISNEY_FILMS.length);
    const target = DISNEY_FILMS[tIdx];
    const others = pickDistinctIndices(rng, DISNEY_FILMS.length, 3, tIdx);
    if (others.length < 3) continue;
    const opts: [string, string, string, string] = [
      target.setting,
      DISNEY_FILMS[others[0]].setting,
      DISNEY_FILMS[others[1]].setting,
      DISNEY_FILMS[others[2]].setting,
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${tIdx}|${others.slice().sort().join(',')}`;
    if (seenSettings.has(key)) continue;
    seenSettings.add(key);
    cSet++;
    out.push({
      id: `disney-set-${seq++}`,
      category: 'disney',
      subType: 'disney-setting',
      theme: 'Univers & Lieux cultes Disney',
      difficulty: 'moyen',
      prompt: `Dans quel décor principal se déroule l’aventure de « ${target.title} » ?`,
      options: opts,
      correctIndex: 0,
      punchline: `Direction : ${target.setting} (${target.year}) !`,
    });
  }

  // 5. Chrono First (~360 questions) — strictly distinct years
  const seenChronoFirst = new Set<string>();
  let cFirst = 0;
  guard = 0;
  while (cFirst < 360 && guard < 25000) {
    guard++;
    const idx = pickDistinctIndices(rng, DISNEY_FILMS.length, 4);
    if (idx.length < 4) continue;
    const group = idx.map((i) => DISNEY_FILMS[i]);
    if (new Set(group.map((g) => g.year)).size !== 4) continue;
    const sorted = [...group].sort((a, b) => a.year - b.year);
    const key = idx.slice().sort().join(',');
    if (seenChronoFirst.has(key)) continue;
    seenChronoFirst.add(key);
    cFirst++;
    out.push({
      id: `disney-first-${seq++}`,
      category: 'disney',
      subType: 'disney-chrono-first',
      theme: 'Chronologie Disney & Pixar',
      difficulty: 'moyen',
      prompt: 'Lequel de ces films Disney / Pixar est sorti EN PREMIER au cinéma ?',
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

  // 6. Chrono Last (~320 questions) — strictly distinct years
  const seenChronoLast = new Set<string>();
  let cLast = 0;
  guard = 0;
  while (cLast < 320 && guard < 25000) {
    guard++;
    const idx = pickDistinctIndices(rng, DISNEY_FILMS.length, 4);
    if (idx.length < 4) continue;
    const group = idx.map((i) => DISNEY_FILMS[i]);
    if (new Set(group.map((g) => g.year)).size !== 4) continue;
    const sorted = [...group].sort((a, b) => b.year - a.year);
    const key = idx.slice().sort().join(',');
    if (seenChronoLast.has(key)) continue;
    seenChronoLast.add(key);
    cLast++;
    out.push({
      id: `disney-last-${seq++}`,
      category: 'disney',
      subType: 'disney-chrono-last',
      theme: 'Chronologie Disney & Pixar',
      difficulty: 'difficile',
      prompt: 'Lequel de ces films Disney / Pixar est le PLUS RÉCENT (sorti en dernier) ?',
      options: [
        sorted[0].title,
        sorted[1].title,
        sorted[2].title,
        sorted[3].title,
      ],
      correctIndex: 0,
      punchline: `${sorted[0].title} (${sorted[0].year}) est le plus récent, devant ${sorted[1].title} (${sorted[1].year}).`,
    });
  }

  // 7. Song -> Film (~350 questions) — ensure 4 distinct films
  const seenSongFilm = new Set<string>();
  let cSongFilm = 0;
  guard = 0;
  while (cSongFilm < 350 && guard < 25000) {
    guard++;
    const tIdx = Math.floor(rng() * DISNEY_SONGS.length);
    const target = DISNEY_SONGS[tIdx];
    const others = pickDistinctIndices(rng, DISNEY_SONGS.length, 3, tIdx);
    if (others.length < 3) continue;
    const opts: [string, string, string, string] = [
      target.film,
      DISNEY_SONGS[others[0]].film,
      DISNEY_SONGS[others[1]].film,
      DISNEY_SONGS[others[2]].film,
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${tIdx}|${opts.slice(1).sort().join(',')}`;
    if (seenSongFilm.has(key)) continue;
    seenSongFilm.add(key);
    cSongFilm++;
    out.push({
      id: `disney-songfilm-${seq++}`,
      category: 'disney',
      subType: 'disney-song-film',
      theme: 'Chansons cultes Disney (VF)',
      difficulty: 'facile',
      prompt: `Dans quel film Disney / Pixar chante-t-on le tube « ${target.song} » ?`,
      options: opts,
      correctIndex: 0,
      punchline: `« ${target.song} » — ${target.film}. ${target.note}`,
    });
  }

  // 8. Lyrics completion (~350 questions)
  const seenLyrics = new Set<string>();
  let cLyrics = 0;
  guard = 0;
  while (cLyrics < 350 && guard < 25000) {
    guard++;
    const tIdx = Math.floor(rng() * DISNEY_SONGS.length);
    const target = DISNEY_SONGS[tIdx];
    const others = pickDistinctIndices(rng, DISNEY_SONGS.length, 3, tIdx);
    if (others.length < 3) continue;
    const opts: [string, string, string, string] = [
      target.lineEnd,
      DISNEY_SONGS[others[0]].lineEnd,
      DISNEY_SONGS[others[1]].lineEnd,
      DISNEY_SONGS[others[2]].lineEnd,
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${tIdx}|${others.slice().sort().join(',')}`;
    if (seenLyrics.has(key)) continue;
    seenLyrics.add(key);
    cLyrics++;
    out.push({
      id: `disney-lyr-${seq++}`,
      category: 'disney',
      subType: 'disney-lyrics',
      theme: 'Paroles cultes Disney à compléter',
      difficulty: 'facile',
      prompt: `Complétez ces paroles de « ${target.song} » (${target.film}) : « ${target.lineStart} »`,
      options: opts,
      correctIndex: 0,
      punchline: `${target.lineStart} ${target.lineEnd} — ${target.note}`,
    });
  }

  // 9. Quote -> Character (~320 questions)
  const seenQuoteWho = new Set<string>();
  let cQuoteWho = 0;
  guard = 0;
  while (cQuoteWho < 320 && guard < 25000) {
    guard++;
    const tIdx = Math.floor(rng() * DISNEY_QUOTES.length);
    const target = DISNEY_QUOTES[tIdx];
    const others = pickDistinctIndices(rng, DISNEY_QUOTES.length, 3, tIdx);
    if (others.length < 3) continue;
    const opts: [string, string, string, string] = [
      target.character,
      DISNEY_QUOTES[others[0]].character,
      DISNEY_QUOTES[others[1]].character,
      DISNEY_QUOTES[others[2]].character,
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${tIdx}|${opts.slice(1).sort().join(',')}`;
    if (seenQuoteWho.has(key)) continue;
    seenQuoteWho.add(key);
    cQuoteWho++;
    out.push({
      id: `disney-qwho-${seq++}`,
      category: 'disney',
      subType: 'disney-quote-who',
      theme: 'Répliques cultes Disney & Pixar',
      difficulty: 'moyen',
      prompt: `Qui prononce cette réplique culte dans « ${target.film} » : « ${target.quote} » ?`,
      options: opts,
      correctIndex: 0,
      punchline: `${target.character} dans « ${target.film} » — ${target.context}`,
    });
  }

  // 10. Quote -> Film (~320 questions)
  const seenQuoteFilm = new Set<string>();
  let cQuoteFilm = 0;
  guard = 0;
  while (cQuoteFilm < 320 && guard < 25000) {
    guard++;
    const tIdx = Math.floor(rng() * DISNEY_QUOTES.length);
    const target = DISNEY_QUOTES[tIdx];
    const others = pickDistinctIndices(rng, DISNEY_QUOTES.length, 3, tIdx);
    if (others.length < 3) continue;
    const opts: [string, string, string, string] = [
      target.film,
      DISNEY_QUOTES[others[0]].film,
      DISNEY_QUOTES[others[1]].film,
      DISNEY_QUOTES[others[2]].film,
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${tIdx}|${opts.slice(1).sort().join(',')}`;
    if (seenQuoteFilm.has(key)) continue;
    seenQuoteFilm.add(key);
    cQuoteFilm++;
    out.push({
      id: `disney-qfilm-${seq++}`,
      category: 'disney',
      subType: 'disney-quote-film',
      theme: 'Répliques cultes Disney & Pixar',
      difficulty: 'facile',
      prompt: `Dans quel film Disney ou Pixar entend-on la réplique : « ${target.quote} » ?`,
      options: opts,
      correctIndex: 0,
      punchline: `Prononcée par ${target.character} dans « ${target.film} » — ${target.context}`,
    });
  }

  // 11. Find TRUE trivia fact (~320 questions)
  const seenTrueFact = new Set<string>();
  let cTrue = 0;
  guard = 0;
  while (cTrue < 320 && guard < 25000) {
    guard++;
    const tIdx = Math.floor(rng() * DISNEY_TRIVIA_FACTS.length);
    const others = pickDistinctIndices(rng, DISNEY_TRIVIA_FACTS.length, 3, tIdx);
    if (others.length < 3) continue;
    const target = DISNEY_TRIVIA_FACTS[tIdx];
    const opts: [string, string, string, string] = [
      target.trueStmt,
      DISNEY_TRIVIA_FACTS[others[0]].falseStmt,
      DISNEY_TRIVIA_FACTS[others[1]].falseStmt,
      DISNEY_TRIVIA_FACTS[others[2]].falseStmt,
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${tIdx}|${others.slice().sort().join(',')}`;
    if (seenTrueFact.has(key)) continue;
    seenTrueFact.add(key);
    cTrue++;
    out.push({
      id: `disney-true-${seq++}`,
      category: 'disney',
      subType: 'disney-fact-true',
      theme: 'Secrets de studio Disney & Pixar',
      difficulty: target.difficulty,
      prompt: 'Lequel de ces 4 secrets sur les studios Disney / Pixar est VRAI ?',
      options: opts,
      correctIndex: 0,
      punchline: target.explanation,
    });
  }

  // 12. Find FALSE trivia fact (~250 questions)
  const seenFalseFact = new Set<string>();
  let cFalse = 0;
  guard = 0;
  while (cFalse < 250 && guard < 25000) {
    guard++;
    const fIdx = Math.floor(rng() * DISNEY_TRIVIA_FACTS.length);
    const others = pickDistinctIndices(rng, DISNEY_TRIVIA_FACTS.length, 3, fIdx);
    if (others.length < 3) continue;
    const target = DISNEY_TRIVIA_FACTS[fIdx];
    const opts: [string, string, string, string] = [
      target.falseStmt,
      DISNEY_TRIVIA_FACTS[others[0]].trueStmt,
      DISNEY_TRIVIA_FACTS[others[1]].trueStmt,
      DISNEY_TRIVIA_FACTS[others[2]].trueStmt,
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${fIdx}|${others.slice().sort().join(',')}`;
    if (seenFalseFact.has(key)) continue;
    seenFalseFact.add(key);
    cFalse++;
    out.push({
      id: `disney-false-${seq++}`,
      category: 'disney',
      subType: 'disney-fact-false',
      theme: 'Secrets Disney · Vrai ou Intox ?',
      difficulty: 'difficile',
      prompt: 'Parmi ces 4 affirmations sur Disney et Pixar, laquelle est une INTOX inventée ?',
      options: opts,
      correctIndex: 0,
      punchline: `Intox ! La vraie histoire : ${target.explanation}`,
    });
  }

  return out;
}
