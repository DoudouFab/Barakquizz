import type { DifficultyLevel, Question } from '../types';

/**
 * Catégorie « Mythes, Légendes & Contes » :
 * Dossiers gratinés de mythologie (grecque, nordique, égyptienne),
 * folklore belge et vraies versions glauques des contes originaux.
 * Zéro question d'école primaire, zéro blabla, zéro indice gratuit.
 */

type CuratedMythItem = Omit<Question, 'id' | 'category'>;

const CURATED_MYTH_QUESTIONS: CuratedMythItem[] = [
  {
    subType: 'myth-curated',
    theme: 'Mythologie nordique',
    difficulty: 'moyen',
    prompt: 'Comment Thor récupère-t-il son marteau Mjöllnir volé par le géant Thrym ?',
    options: [
      'Il se déguise en mariée (en Freyja) et s’enfile un bœuf entier au banquet',
      'Il échange son char contre le marteau à la loyale',
      'Il endort le géant avec de l’hydromel empoisonné',
      'Odin l’endort en sacrifiant son second œil',
    ],
    correctIndex: 0,
    punchline: 'Le dieu du tonnerre en robe de mariée qui rote après un bœuf : la mythologie nordique ne rigole pas !',
  },
  {
    subType: 'myth-curated',
    theme: 'Mythologie nordique',
    difficulty: 'difficile',
    prompt: 'Comment Loki a-t-il engendré Sleipnir, le cheval à 8 pattes d’Odin ?',
    options: [
      'En se transformant lui-même en jument et en mettant bas',
      'En cousant deux chevaux morts avec des fils d’or',
      'En croisant un loup géant avec un aigle d’Asgard',
      'En volant l’œuf d’un dragon marin',
    ],
    correctIndex: 0,
    punchline: 'Pour saboter un pari, Loki a séduit un étalon en jument… et a accouché du cheval de son propre boss !',
  },
  {
    subType: 'myth-curated',
    theme: 'Mythologie grecque',
    difficulty: 'difficile',
    prompt: 'Selon Hésiode, d’où naît exactement Aphrodite dans l’écume de la mer ?',
    options: [
      'Des testicules tranchés d’Ouranos jetés à l’eau par Cronos',
      'D’une larme de Zeus tombée près de Chypre',
      'D’une coquille Saint-Jacques bénie par Poséidon',
      'Du sang d’un dauphin sacré',
    ],
    correctIndex: 0,
    punchline: 'Moins poétique que les cartes postales : la déesse de l’amour sort tout droit d’une castration céleste !',
  },
  {
    subType: 'myth-curated',
    theme: 'Contes non censurés · Grimm',
    difficulty: 'moyen',
    prompt: 'Dans « Cendrillon » des frères Grimm, que font les deux demi-sœurs pour entrer dans la pantoufle ?',
    options: [
      'L’une se coupe un orteil, l’autre un bout de talon (puis des pigeons leur crèvent les yeux)',
      'Elles graissent la chaussure au saindoux',
      'Elles payent un cordonnier pour élargir la pointure',
      'Elles cassent la pantoufle avant l’arrivée du prince',
    ],
    correctIndex: 0,
    punchline: 'La version Disney a zappé les bouts de pieds coupés au couteau et les yeux picorés à la sortie de l’église !',
  },
  {
    subType: 'myth-curated',
    theme: 'Contes non censurés · Andersen',
    difficulty: 'moyen',
    prompt: 'Comment finit « La Petite Sirène » dans le conte original d’Andersen ?',
    options: [
      'Elle refuse de tuer le prince et se dissout en écume de mer',
      'Elle épouse le prince après avoir noyé la rivale',
      'Elle récupère sa queue et règne sur les océans',
      'Elle devient statue de sel sur le port',
    ],
    correctIndex: 0,
    punchline: 'Et à chaque pas sur terre, ses jambes lui donnaient l’impression de marcher sur des lames de couteau ! Ambiance.',
  },
  {
    subType: 'myth-curated',
    theme: 'Contes non censurés · Perrault',
    difficulty: 'difficile',
    prompt: 'Chez Perrault, que veut faire la belle-mère ogresse de la Belle au bois dormant aux deux enfants ?',
    options: [
      'Les manger à la « sauce Robert » pendant que le prince chasse',
      'Les enfermer 100 ans dans un fuseau',
      'Les vendre aux pirates barbaresques',
      'Les changer en crapauds dans les douves',
    ],
    correctIndex: 0,
    punchline: 'Dans le vrai conte, le prince se réveille vite… mais sa mère essaie littéralement de bouffer ses petits-enfants !',
  },
  {
    subType: 'myth-curated',
    theme: 'Contes non censurés · Grimm',
    difficulty: 'difficile',
    prompt: 'Quel supplice subit la Méchante Reine au mariage de Blanche-Neige chez les frères Grimm ?',
    options: [
      'On lui chausse des souliers de fer chauffés à blanc et elle danse jusqu’à mourir',
      'Elle tombe d’une falaise sous l’orage',
      'Elle est changée en corbeau',
      'Elle boit son propre poison par erreur',
    ],
    correctIndex: 0,
    punchline: 'Les frères Grimm n’étaient pas vraiment fans des demi-mesures pédagogiques.',
  },
  {
    subType: 'myth-curated',
    theme: 'Mythologie égyptienne',
    difficulty: 'difficile',
    prompt: 'Quand Osiris est découpé en 14 morceaux par Seth, quel morceau Isis ne retrouve-t-elle jamais ?',
    options: [
      'Son phallus (avalé par un poisson du Nil)',
      'Son œil gauche',
      'Son cœur',
      'Sa main droite',
    ],
    correctIndex: 0,
    punchline: 'Isis lui en a fabriqué un tout neuf en or (véridique) pour concevoir Horus !',
  },
  {
    subType: 'myth-curated',
    theme: 'Mythologie égyptienne',
    difficulty: 'difficile',
    prompt: 'Chez les Égyptiens, qu’arrive-t-il au cœur du défunt s’il pèse plus lourd que la plume de Maât ?',
    options: [
      'Il est dévoré sur place par Ammit (hybride crocodile-lion-hippopotame)',
      'Il revient sur Terre réincarné en scarabée',
      'Il pagaie pour l’éternité sur le Nil souterrain',
      'Il paie une taxe d’or à Anubis',
    ],
    correctIndex: 0,
    punchline: 'La « Grande Dévoreuse » engloutit ton cœur et c’est la mort définitive. Pas de deuxième chance.',
  },
  {
    subType: 'myth-curated',
    theme: 'Folklore belge · Dinant',
    difficulty: 'moyen',
    prompt: 'Quelle monture mythique des Quatre Fils Aymon aurait fendu un rocher à Dinant d’un coup de sabot ?',
    options: ['Bayard', 'Sleipnir', 'Pégase', 'Bucéphale'],
    correctIndex: 0,
    punchline: 'Le fameux Rocher Bayard : un saut par-dessus la Meuse avec quatre chevaliers sur le dos pour semer Charlemagne !',
  },
  {
    subType: 'myth-curated',
    theme: 'Folklore belge · Mons',
    difficulty: 'moyen',
    prompt: 'Au Doudou de Mons (Lumeçon), que tente d’arracher la foule pour s’assurer un an de chance ?',
    options: [
      'Des crins de la queue du dragon',
      'Une plume du casque de saint Georges',
      'Un grelot du collier du cheval',
      'Un ruban rouge de la lance',
    ],
    correctIndex: 0,
    punchline: 'Bagarre folklorique garantie chaque Trinité à Mons pour trois crins de queue !',
  },
  {
    subType: 'myth-curated',
    theme: 'Folklore belge · Liège',
    difficulty: 'moyen',
    prompt: 'Selon la légende liégeoise d’Outremeuse, d’où serait né le célèbre Tchantchès ?',
    options: [
      'D’entre deux pavés (d’où son franc-parler et sa soif de peket)',
      'D’une cuve de bière trappiste',
      'D’un haut-fourneau de Seraing',
      'D’un œuf pondu sous le Pont des Arches',
    ],
    correctIndex: 0,
    punchline: 'Tête dure en bois, chapeau noir et verre de peket : la légende dit même qu’il a grandi en quelques heures !',
  },
  {
    subType: 'myth-curated',
    theme: 'Folklore belge · Anvers',
    difficulty: 'moyen',
    prompt: 'Selon la légende d’Anvers (Antwerpen), que fait le Romain Brabo au géant Druon Antigoon ?',
    options: [
      'Il lui coupe la main et la jette dans l’Escaut (« hand werpen »)',
      'Il l’enferme sous la cathédrale',
      'Il lui fait boire toute la bière du port',
      'Il l’envoie se noyer en mer du Nord',
    ],
    correctIndex: 0,
    punchline: '« Hand werpen » = jeter la main -> Antwerpen (et les fameux biscuits en forme de main) !',
  },
  {
    subType: 'myth-curated',
    theme: 'Folklore belge · Ardennes',
    difficulty: 'moyen',
    prompt: 'Dans les grottes wallonnes (Rochefort, Dinant), que déposaient jadis les villageois pour que les Nutons réparent leurs objets ?',
    options: [
      'Un peu de pain, du beurre ou du lait devant l’entrée',
      'Une pièce d’or et du charbon',
      'Trois branches de gui séché',
      'Un verre de peket et du tabac',
    ],
    correctIndex: 0,
    punchline: 'Des petits lutins bosseurs et discrets — à condition de ne jamais les espionner !',
  },
  {
    subType: 'myth-curated',
    theme: 'Mythologie grecque',
    difficulty: 'moyen',
    prompt: 'Quel supplice subit Tantale aux Enfers (qui a donné « le supplice de Tantale ») ?',
    options: [
      'Eau et fruits à portée de main qui reculent dès qu’il veut boire ou manger',
      'Pousser un rocher en haut d’une côte sans fin',
      'Se faire dévorer le foie chaque matin par un aigle',
      'Tisser une toile défaite chaque nuit',
    ],
    correctIndex: 0,
    punchline: 'Mérité : il avait tué et cuisiné son propre fils Pélops en ragoût pour piéger les dieux à table !',
  },
  {
    subType: 'myth-curated',
    theme: 'Mythologie grecque',
    difficulty: 'moyen',
    prompt: 'Quand Persée tranche la tête de Méduse, quelles deux créatures jaillissent de son cou ?',
    options: [
      'Pégase (le cheval ailé) et le géant Chrysaor',
      'Cerbère et l’Hydre de Lerne',
      'Le Phénix et le Sphinx',
      'Scylla et Charybde',
    ],
    correctIndex: 0,
    punchline: 'Pégase est littéralement né du sang d’une Gorgone décapitée — sympa l’image.',
  },
  {
    subType: 'myth-curated',
    theme: 'Mythologie nordique',
    difficulty: 'difficile',
    prompt: 'Quelle plante ridicule tue le dieu invincible Baldr sur un coup tordu de Loki ?',
    options: ['Une fléchette de gui', 'Une épine de rose noire', 'Une tige de pissenlit', 'Une feuille de fougère'],
    correctIndex: 0,
    punchline: 'Sa mère avait fait jurer à tout l’univers de ne pas le blesser… sauf au gui, jugé trop inoffensif !',
  },
  {
    subType: 'myth-curated',
    theme: 'Mythologie grecque',
    difficulty: 'difficile',
    prompt: 'Dans la guerre de Troie, pourquoi le talon d’Achille était-il son seul point faible ?',
    options: [
      'Sa mère Thétis le tenait par le talon en le trempant dans le Styx',
      'Apollon lui avait lancé une malédiction à la naissance',
      'Il portait des sandales maudites forgées par Héphaïstos',
      'C’est le seul endroit où Pâris a tiré deux flèches',
    ],
    correctIndex: 0,
    punchline: 'Jamais oublier de mouiller le talon quand tu trempes ton gamin dans un fleuve magique.',
  },
  {
    subType: 'myth-curated',
    theme: 'Contes classiques · Perrault',
    difficulty: 'difficile',
    prompt: 'Dans « Barbe-Bleue » de Perrault, quel détail trahit l’épouse qui a ouvert le cabinet interdit ?',
    options: [
      'Une tache de sang sur la clé qui reparaît toujours quand on la frotte',
      'Un perroquet qui répète ce qu’elle a vu',
      'Le portrait du mur qui se met à pleurer',
      'Une mèche de cheveux restée dans la serrure',
    ],
    correctIndex: 0,
    punchline: '« Clé fée » : tu frottes d’un côté, le sang revient de l’autre ! Ambiance cave pas rassurante.',
  },
  {
    subType: 'myth-curated',
    theme: 'Mythologie grecque',
    difficulty: 'moyen',
    prompt: 'Comment s’appelle le chien à trois têtes qui garde l’entrée des Enfers grecs ?',
    options: ['Cerbère', 'Orthos', 'Fenrir', 'Anubis'],
    correctIndex: 0,
    punchline: 'Endormi à la lyre par Orphée et traîné dehors à mains nues par Héraclès !',
  },
];

interface MythDeityOrHeroEntry {
  name: string;
  tradition: string;
  domainOrRole: string;
  attributeOrStory: string;
  difficulty: DifficultyLevel;
}

const MYTH_CHARACTERS: MythDeityOrHeroEntry[] = [
  {
    name: 'Poséidon',
    tradition: 'Mythologie grecque',
    domainOrRole: 'Dieu des mers, des tempêtes et des séismes',
    attributeOrStory: 'Père de Pégase et du cyclope Polyphème, il manie un trident',
    difficulty: 'moyen',
  },
  {
    name: 'Hadès',
    tradition: 'Mythologie grecque',
    domainOrRole: 'Maître des Enfers et des richesses souterraines',
    attributeOrStory: 'Enlève Perséphone grâce à une grenade magique',
    difficulty: 'moyen',
  },
  {
    name: 'Athéna',
    tradition: 'Mythologie grecque',
    domainOrRole: 'Déesse de la sagesse et de la stratégie guerrière',
    attributeOrStory: 'Sortie tout armée du crâne fendu de Zeus, liée à la chouette',
    difficulty: 'moyen',
  },
  {
    name: 'Hermès',
    tradition: 'Mythologie grecque',
    domainOrRole: 'Messager des dieux, patron des voyageurs et des voleurs',
    attributeOrStory: 'Sandales ailées et caducée à deux serpents',
    difficulty: 'moyen',
  },
  {
    name: 'Dionysos',
    tradition: 'Mythologie grecque',
    domainOrRole: 'Dieu de la vigne, du vin, de l’ivresse et du théâtre',
    attributeOrStory: 'Cousu dans la cuisse de Zeus après la mort de sa mère Sémélé',
    difficulty: 'difficile',
  },
  {
    name: 'Héphaïstos',
    tradition: 'Mythologie grecque',
    domainOrRole: 'Dieu boiteux du feu et des forgerons divins',
    attributeOrStory: 'Pris sa femme Aphrodite au piège dans un filet invisible avec Arès',
    difficulty: 'difficile',
  },
  {
    name: 'Odin',
    tradition: 'Mythologie nordique',
    domainOrRole: 'Chef d’Asgard, dieu borgne de la magie et des pendus',
    attributeOrStory: 'Sacrifie un œil pour boire à la source de sagesse Mímir',
    difficulty: 'moyen',
  },
  {
    name: 'Loki',
    tradition: 'Mythologie nordique',
    domainOrRole: 'Dieu métamorphe de la ruse et du chaos',
    attributeOrStory: 'Père du loup Fenrir, du serpent Jörmungandr et de Hel',
    difficulty: 'moyen',
  },
  {
    name: 'Freyja',
    tradition: 'Mythologie nordique',
    domainOrRole: 'Déesse de l’amour, de la beauté et de la magie seid',
    attributeOrStory: 'Se déplace dans un char tiré par deux grands chats',
    difficulty: 'difficile',
  },
  {
    name: 'Heimdall',
    tradition: 'Mythologie nordique',
    domainOrRole: 'Veilleur du pont arc-en-ciel Bifröst',
    attributeOrStory: 'Entend pousser l’herbe et garde le cor Gjallarhorn pour le Ragnarök',
    difficulty: 'difficile',
  },
  {
    name: 'Anubis',
    tradition: 'Mythologie égyptienne',
    domainOrRole: 'Dieu de l’embaumement et peseur des cœurs',
    attributeOrStory: 'Tête de chacal noir veillant sur la balance devant Maât',
    difficulty: 'moyen',
  },
  {
    name: 'Thot',
    tradition: 'Mythologie égyptienne',
    domainOrRole: 'Dieu de l’écriture, des scribes et de la Lune',
    attributeOrStory: 'Tête d’ibis (ou babouin) consignant le verdict des âmes',
    difficulty: 'difficile',
  },
  {
    name: 'Seth',
    tradition: 'Mythologie égyptienne',
    domainOrRole: 'Dieu du désert, des orages et du désordre',
    attributeOrStory: 'Assassine son frère Osiris et disperse ses 14 morceaux',
    difficulty: 'difficile',
  },
  {
    name: 'Sisyphe',
    tradition: 'Mythologie grecque',
    domainOrRole: 'Roi de Corinthe qui trompa deux fois la Mort',
    attributeOrStory: 'Condamné à pousser sans fin un rocher qui retombe au sommet',
    difficulty: 'moyen',
  },
  {
    name: 'Orphée',
    tradition: 'Mythologie grecque',
    domainOrRole: 'Poète et musicien descendant aux Enfers par amour',
    attributeOrStory: 'Perd Eurydice en se retournant une seconde trop tôt avant la sortie',
    difficulty: 'moyen',
  },
  {
    name: 'Cassandre',
    tradition: 'Mythologie grecque',
    domainOrRole: 'Princesse troyenne prophétesse jamais crue',
    attributeOrStory: 'Maudite par Apollon pour avoir refusé ses avances',
    difficulty: 'difficile',
  },
  {
    name: 'Merlin',
    tradition: 'Légendes arthuriennes',
    domainOrRole: 'Prophète, enchanteur et stratège d’Arthur',
    attributeOrStory: 'Piégé à jamais par la fée Viviane dans une prison d’air en Brocéliande',
    difficulty: 'moyen',
  },
];

interface TaleOrCreatureEntry {
  title: string;
  origin: string;
  signatureDetail: string;
  moralOrHook: string;
  difficulty: DifficultyLevel;
}

const TALES_AND_CREATURES: TaleOrCreatureEntry[] = [
  {
    title: 'Barbe-Bleue',
    origin: 'Charles Perrault',
    signatureDetail: 'Une jeune mariée découvre les cadavres des anciennes épouses dans un cabinet interdit',
    moralOrHook: 'La clé tachée de sang refuse de redevenir propre malgré le récurage',
    difficulty: 'moyen',
  },
  {
    title: 'Le Joueur de flûte de Hamelin',
    origin: 'Légende allemande (Grimm)',
    signatureDetail: 'Un musicien débarrasse une ville de ses rats puis réclame son dû',
    moralOrHook: 'Les notables refusant de payer, il revient enlever tous les enfants du village',
    difficulty: 'moyen',
  },
  {
    title: 'Le Chat botté',
    origin: 'Charles Perrault',
    signatureDetail: 'Un félin rusé fait passer son maître ruiné pour le Marquis de Carabas',
    moralOrHook: 'L’ogre se change en souris pour frimer… et se fait bouffer direct',
    difficulty: 'moyen',
  },
  {
    title: 'Le Sphinx de Thèbes',
    origin: 'Mythologie grecque',
    signatureDetail: 'Monstre ailé posant une énigme mortelle sur un animal à 4, 2 puis 3 pattes',
    moralOrHook: 'Œdipe répond « L’Homme », provoquant le suicide du monstre',
    difficulty: 'moyen',
  },
  {
    title: 'La Bête du Gévaudan',
    origin: 'Légende française (XVIIIe s.)',
    signatureDetail: 'Prédateur canidé ayant tué une centaine de personnes en Lozère entre 1764 et 1767',
    moralOrHook: 'Abattue en 1767 par Jean Chastel avec une balle bénite selon la légende',
    difficulty: 'moyen',
  },
  {
    title: 'Le Doudou de Mons',
    origin: 'Folklore du Hainaut',
    signatureDetail: 'Saint Georges affronte un dragon sur la Grand-Place chaque dimanche de la Trinité',
    moralOrHook: 'La foule se bat pour arracher des crins de la queue du dragon',
    difficulty: 'moyen',
  },
  {
    title: 'Les Macralles de Vielsalm',
    origin: 'Folklore ardennais',
    signatureDetail: 'Sorcières légendaires tenant sabbat autour des fagots et myrtilles de Haute-Ardenne',
    moralOrHook: 'Fêtées chaque 20 juillet à Vielsalm avec procès humoristique des notables',
    difficulty: 'difficile',
  },
  {
    title: 'Le Chevalier Bayard',
    origin: 'Chanson des Quatre Fils Aymon (Dinant)',
    signatureDetail: 'Monture géante capable de porter quatre frères en armure d’un seul bond',
    moralOrHook: 'Aurait fendu le célèbre rocher dinantais avant d’échapper à Charlemagne',
    difficulty: 'moyen',
  },
  {
    title: 'Les Sirènes de l’Odyssée',
    origin: 'Mythologie grecque',
    signatureDetail: 'Enchanteresses attirant les navires sur les récifs par leur chant irrésistible',
    moralOrHook: 'Elles avaient à l’origine un corps d’oiseau avant de devenir poissons au Moyen Âge',
    difficulty: 'difficile',
  },
  {
    title: 'La Jarre de Pandore',
    origin: 'Mythe grec (Hésiode)',
    signatureDetail: 'Récipient scellé remis aux humains contenant tous les fléaux du monde',
    moralOrHook: 'Une fois ouvert par curiosité, seule l’Espérance reste coincée tout au fond',
    difficulty: 'moyen',
  },
  {
    title: 'Le Roi Midas',
    origin: 'Mythe grec de Phrygie',
    signatureDetail: 'Souverain avide obtenant de Dionysos que tout ce qu’il touche vire à l’or massif',
    moralOrHook: 'Meurt presque de faim quand son pain et son vin deviennent métal dur',
    difficulty: 'moyen',
  },
  {
    title: 'Tchantchès d’Outremeuse',
    origin: 'Folklore liégeois',
    signatureDetail: 'Pantin au grand nez amateur de peket devenu porte-parole du peuple de Liège',
    moralOrHook: 'Né entre deux pavés selon la légende, capable de tenir tête à Charlemagne',
    difficulty: 'difficile',
  },
  {
    title: 'Le Wendigo',
    origin: 'Légendes algonquiennes',
    signatureDetail: 'Esprit affamé d’Amérique du Nord né de l’anthropophagie en plein hiver glacial',
    moralOrHook: 'Plus il dévore d’humains, plus sa taille et sa faim grandissent',
    difficulty: 'difficile',
  },
  {
    title: 'Baba Yaga',
    origin: 'Contes slaves',
    signatureDetail: 'Sorcière osseuse vivant dans une isba montée sur des pattes de poulet géantes',
    moralOrHook: 'Vole dans un mortier en effaçant ses traces avec un balai',
    difficulty: 'difficile',
  },
];

interface MythFactEntry {
  trueStmt: string;
  falseStmt: string;
  explanation: string;
  difficulty: DifficultyLevel;
}

/**
 * Les falseStmt sont de VRAIES idées reçues culturelles/historiques crédibles !
 */
const MYTH_TRIVIA_FACTS: MythFactEntry[] = [
  {
    trueStmt: 'Dans la Genèse biblique, le fruit défendu mangé par Ève n’est jamais nommé « pomme »',
    falseStmt: 'La Bible précise explicitement qu’Ève et Adam ont croqué une pomme rouge',
    explanation: 'Le texte parle juste du « fruit de l’arbre » ! La pomme vient d’un jeu de mots latin entre malum (mal) et mālum (pomme).',
    difficulty: 'difficile',
  },
  {
    trueStmt: 'Les vrais Vikings n’ont jamais porté de casques à cornes au combat (invention d’opéra du XIXe s.)',
    falseStmt: 'Les guerriers vikings portaient tous des casques à deux cornes de taureau sur leurs drakkars',
    explanation: 'Un seul casque viking complet retrouvé (Gjermundbu) : rond, en fer, zéro corne ! Les cornes datent de Wagner en 1876.',
    difficulty: 'moyen',
  },
  {
    trueStmt: 'Dans la Bible, aucun texte ne dit qu’il y avait exactement trois Rois mages',
    falseStmt: 'L’Évangile selon Matthieu cite nommément les trois mages Melchior, Gaspard et Balthazar',
    explanation: 'Matthieu parle de trois cadeaux (or, encens, myrrhe), d’où la tradition des trois rois et leurs noms inventés des siècles plus tard !',
    difficulty: 'difficile',
  },
  {
    trueStmt: 'En anglais, Wednesday, Thursday et Friday viennent des dieux nordiques Odin, Thor et Frigg',
    falseStmt: 'En anglais, Thursday vient de la planète Terre et Friday du roi Frédéric',
    explanation: 'Odin’s day (Wednesday), Thor’s day (Thursday), Frigg’s day (Friday) !',
    difficulty: 'moyen',
  },
  {
    trueStmt: 'L’Iliade d’Homère s’arrête avant l’épisode du Cheval de Troie (raconté plus tard dans l’Odyssée et l’Énéide)',
    falseStmt: 'La ruse complète du Cheval de Troie occupe les trois derniers chants de l’Iliade d’Homère',
    explanation: 'L’Iliade finit aux funérailles d’Hector : le fameux cheval arrive après !',
    difficulty: 'difficile',
  },
  {
    trueStmt: 'Les frères Grimm n’inventaient pas leurs contes : ils étaient linguistes et collectaient la tradition orale',
    falseStmt: 'Les frères Grimm ont écrit leurs contes de toutes pièces pour une revue de Munich en 1848',
    explanation: 'Jacob et Wilhelm Grimm ont recueilli des récits populaires (et pas mal édulcoré au fil des éditions) !',
    difficulty: 'moyen',
  },
  {
    trueStmt: 'Platon est le tout premier auteur connu à décrire l’Atlantide (vers 360 av. J.-C.)',
    falseStmt: 'Les prêtres égyptiens ont gravé le récit de l’Atlantide dans la pyramide de Khéops',
    explanation: 'Aucune trace de l’Atlantide avant le Timée et le Critias de Platon !',
    difficulty: 'moyen',
  },
  {
    trueStmt: 'La fameuse « photo du chirurgien » du Loch Ness (1934) était un canular fait avec un sous-marin jouet',
    falseStmt: 'Les archives écossaises possèdent une mâchoire fossilisée attribuée au monstre du Loch Ness en 1934',
    explanation: 'En 1994, un complice sur son lit de mort a avoué la supercherie du sous-marin jouet en plastique !',
    difficulty: 'moyen',
  },
  {
    trueStmt: 'Chez les Grecs anciens, une pièce (obole) sous la langue du mort payait le passeur Charon sur le Styx',
    falseStmt: 'Dans le mythe grec, Charon refusait tout paiement et exigeait une confession écrite',
    explanation: 'Pas d’obole = tu restes bloqué cent ans sur la rive des Enfers !',
    difficulty: 'moyen',
  },
  {
    trueStmt: 'À l’origine chez Perrault, Cendrillon porte bien une pantoufle de « verre » (pas de fourrure de vair)',
    falseStmt: 'Charles Perrault avait écrit « pantoufle de vair » et les imprimeurs ont fait une faute en « verre »',
    explanation: 'Hypothèse popularisée par Balzac au XIXe s., mais les éditions originales de 1697 disent bel et bien « verre » (pour montrer la magie) !',
    difficulty: 'difficile',
  },
  {
    trueStmt: 'En Grèce antique, les Sirènes avaient à l’origine un corps d’oiseau et non une queue de poisson',
    falseStmt: 'Chez Homère, les Sirènes de l’Odyssée sont décrites avec des écailles dorées et une queue de dauphin',
    explanation: 'Mi-femmes mi-oiseaux chez les Grecs ! La queue de poisson est une fusion médiévale.',
    difficulty: 'difficile',
  },
  {
    trueStmt: 'En Wallonie, les « Macralles » de Vielsalm sont les sorcières légendaires d’Ardenne',
    falseStmt: 'En Belgique, « Macralle » est le nom médiéval donné au dragon du Lumeçon de Mons',
    explanation: 'À Mons c’est le Doudou ; à Vielsalm, ce sont les Macralles sur leurs balais !',
    difficulty: 'moyen',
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

export function generateMythesLegendesPackQuestions(): Question[] {
  const out: Question[] = [];
  let seq = 1;

  for (const q of CURATED_MYTH_QUESTIONS) {
    out.push({
      id: `myth-cur-${seq++}`,
      category: 'mythes_legendes',
      ...q,
    });
  }

  const rng = createSeededRng(202612053);

  // 1. Domain -> Deity / Hero (~500 questions)
  const seenDom = new Set<string>();
  let cDom = 0;
  let guard = 0;
  while (cDom < 500 && guard < 25000) {
    guard++;
    const tIdx = Math.floor(rng() * MYTH_CHARACTERS.length);
    const target = MYTH_CHARACTERS[tIdx];
    const others = pickDistinctIndices(rng, MYTH_CHARACTERS.length, 3, tIdx);
    if (others.length < 3) continue;
    const opts: [string, string, string, string] = [
      target.name,
      MYTH_CHARACTERS[others[0]].name,
      MYTH_CHARACTERS[others[1]].name,
      MYTH_CHARACTERS[others[2]].name,
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${tIdx}|${others.slice().sort().join(',')}`;
    if (seenDom.has(key)) continue;
    seenDom.add(key);
    cDom++;
    out.push({
      id: `myth-dom-${seq++}`,
      category: 'mythes_legendes',
      subType: 'myth-deity-role',
      theme: `${target.tradition} · Dieux & Héros`,
      difficulty: target.difficulty,
      prompt: `${target.tradition} — qui est : « ${target.domainOrRole} » ?`,
      options: opts,
      correctIndex: 0,
      punchline: `${target.name} — ${target.attributeOrStory}.`,
    });
  }

  // 2. Attribute / Story -> Deity / Hero (~500 questions)
  const seenAttr = new Set<string>();
  let cAttr = 0;
  guard = 0;
  while (cAttr < 500 && guard < 25000) {
    guard++;
    const tIdx = Math.floor(rng() * MYTH_CHARACTERS.length);
    const target = MYTH_CHARACTERS[tIdx];
    const others = pickDistinctIndices(rng, MYTH_CHARACTERS.length, 3, tIdx);
    if (others.length < 3) continue;
    const opts: [string, string, string, string] = [
      target.name,
      MYTH_CHARACTERS[others[0]].name,
      MYTH_CHARACTERS[others[1]].name,
      MYTH_CHARACTERS[others[2]].name,
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${tIdx}|${others.slice().sort().join(',')}`;
    if (seenAttr.has(key)) continue;
    seenAttr.add(key);
    cAttr++;
    out.push({
      id: `myth-attr-${seq++}`,
      category: 'mythes_legendes',
      subType: 'myth-deity-attr',
      theme: 'Attributs & Légendes mythologiques',
      difficulty: target.difficulty === 'facile' ? 'moyen' : target.difficulty,
      prompt: `À qui associe-t-on ceci : « ${target.attributeOrStory} » ?`,
      options: opts,
      correctIndex: 0,
      punchline: `${target.name} (${target.tradition}) : ${target.domainOrRole}.`,
    });
  }

  // 3. Pair matching Deity -> Role (~550 questions)
  const seenPair = new Set<string>();
  let cPair = 0;
  guard = 0;
  while (cPair < 550 && guard < 30000) {
    guard++;
    const idx = pickDistinctIndices(rng, MYTH_CHARACTERS.length, 4);
    if (idx.length < 4) continue;
    const key = idx.slice().sort().join(',');
    if (seenPair.has(key)) continue;
    const m0 = MYTH_CHARACTERS[idx[0]];
    const m1 = MYTH_CHARACTERS[idx[1]];
    const m2 = MYTH_CHARACTERS[idx[2]];
    const m3 = MYTH_CHARACTERS[idx[3]];
    const opts: [string, string, string, string] = [
      `${m0.name} → ${m0.domainOrRole}`,
      `${m1.name} → ${m2.domainOrRole}`,
      `${m2.name} → ${m3.domainOrRole}`,
      `${m3.name} → ${m1.domainOrRole}`,
    ];
    if (new Set(opts).size !== 4) continue;
    seenPair.add(key);
    cPair++;
    out.push({
      id: `myth-pair-${seq++}`,
      category: 'mythes_legendes',
      subType: 'myth-pair',
      theme: 'Mythologies · Vrai duo ?',
      difficulty: 'moyen',
      prompt: 'Quelle association « Figure mythologique → Rôle » est vraie ?',
      options: opts,
      correctIndex: 0,
      punchline: `${m0.name} (${m0.tradition}) : ${m0.domainOrRole}.`,
    });
  }

  // 4. Tales & Creatures signature detail -> Title (~450 questions)
  const seenTale = new Set<string>();
  let cTale = 0;
  guard = 0;
  while (cTale < 450 && guard < 25000) {
    guard++;
    const tIdx = Math.floor(rng() * TALES_AND_CREATURES.length);
    const target = TALES_AND_CREATURES[tIdx];
    const others = pickDistinctIndices(rng, TALES_AND_CREATURES.length, 3, tIdx);
    if (others.length < 3) continue;
    const opts: [string, string, string, string] = [
      target.title,
      TALES_AND_CREATURES[others[0]].title,
      TALES_AND_CREATURES[others[1]].title,
      TALES_AND_CREATURES[others[2]].title,
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${tIdx}|${others.slice().sort().join(',')}`;
    if (seenTale.has(key)) continue;
    seenTale.add(key);
    cTale++;
    out.push({
      id: `myth-tale-${seq++}`,
      category: 'mythes_legendes',
      subType: 'myth-tale-find',
      theme: 'Contes classiques & Créatures',
      difficulty: target.difficulty,
      prompt: `Quel conte ou légende : « ${target.signatureDetail} » ?`,
      options: opts,
      correctIndex: 0,
      punchline: `${target.title} (${target.origin}) — ${target.moralOrHook}`,
    });
  }

  // 5. Tales & Creatures hook -> Detail (~450 questions)
  const seenHook = new Set<string>();
  let cHook = 0;
  guard = 0;
  while (cHook < 450 && guard < 25000) {
    guard++;
    const tIdx = Math.floor(rng() * TALES_AND_CREATURES.length);
    const target = TALES_AND_CREATURES[tIdx];
    const others = pickDistinctIndices(rng, TALES_AND_CREATURES.length, 3, tIdx);
    if (others.length < 3) continue;
    const opts: [string, string, string, string] = [
      target.moralOrHook,
      TALES_AND_CREATURES[others[0]].moralOrHook,
      TALES_AND_CREATURES[others[1]].moralOrHook,
      TALES_AND_CREATURES[others[2]].moralOrHook,
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${tIdx}|${others.slice().sort().join(',')}`;
    if (seenHook.has(key)) continue;
    seenHook.add(key);
    cHook++;
    out.push({
      id: `myth-hook-${seq++}`,
      category: 'mythes_legendes',
      subType: 'myth-tale-hook',
      theme: 'Chutes & Détails de contes',
      difficulty: 'moyen',
      prompt: `Quel détail ou chute concerne « ${target.title} » ?`,
      options: opts,
      correctIndex: 0,
      punchline: `${target.title} (${target.origin}) : ${target.signatureDetail}.`,
    });
  }

  // 6. True Myth & Legend facts (~500 questions)
  const seenTrue = new Set<string>();
  let cTrue = 0;
  guard = 0;
  while (cTrue < 500 && guard < 25000) {
    guard++;
    const tIdx = Math.floor(rng() * MYTH_TRIVIA_FACTS.length);
    const others = pickDistinctIndices(rng, MYTH_TRIVIA_FACTS.length, 3, tIdx);
    if (others.length < 3) continue;
    const target = MYTH_TRIVIA_FACTS[tIdx];
    const opts: [string, string, string, string] = [
      target.trueStmt,
      MYTH_TRIVIA_FACTS[others[0]].falseStmt,
      MYTH_TRIVIA_FACTS[others[1]].falseStmt,
      MYTH_TRIVIA_FACTS[others[2]].falseStmt,
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${tIdx}|${others.slice().sort().join(',')}`;
    if (seenTrue.has(key)) continue;
    seenTrue.add(key);
    cTrue++;
    out.push({
      id: `myth-true-${seq++}`,
      category: 'mythes_legendes',
      subType: 'myth-fact-true',
      theme: 'Mythes, Contes & Folklore',
      difficulty: target.difficulty,
      prompt: 'Trois mythes inventés, un fait réel. Lequel est VRAI ?',
      options: opts,
      correctIndex: 0,
      punchline: target.explanation,
    });
  }

  // 7. False Myth & Legend intox (~400 questions)
  const seenFalse = new Set<string>();
  let cFalse = 0;
  guard = 0;
  while (cFalse < 400 && guard < 25000) {
    guard++;
    const fIdx = Math.floor(rng() * MYTH_TRIVIA_FACTS.length);
    const others = pickDistinctIndices(rng, MYTH_TRIVIA_FACTS.length, 3, fIdx);
    if (others.length < 3) continue;
    const target = MYTH_TRIVIA_FACTS[fIdx];
    const opts: [string, string, string, string] = [
      target.falseStmt,
      MYTH_TRIVIA_FACTS[others[0]].trueStmt,
      MYTH_TRIVIA_FACTS[others[1]].trueStmt,
      MYTH_TRIVIA_FACTS[others[2]].trueStmt,
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${fIdx}|${others.slice().sort().join(',')}`;
    if (seenFalse.has(key)) continue;
    seenFalse.add(key);
    cFalse++;
    out.push({
      id: `myth-false-${seq++}`,
      category: 'mythes_legendes',
      subType: 'myth-fact-intox',
      theme: 'Légendes · Vrai ou Intox ?',
      difficulty: 'difficile',
      prompt: 'Trois infos vraies sur les mythes, une idée reçue bidon. Repère l’INTOX !',
      options: opts,
      correctIndex: 0,
      punchline: `Intox ! ${target.explanation}`,
    });
  }

  // 8. Vrai ou Faux Mythes & Légendes (sans indice entre parenthèses)
  const cleanStatement = (s: string) => s.replace(/\s*\([^)]*\)/g, '').trim();
  for (let i = 0; i < MYTH_TRIVIA_FACTS.length; i++) {
    const f = MYTH_TRIVIA_FACTS[i];
    out.push({
      id: `myth-vf-t-${seq++}`,
      category: 'mythes_legendes',
      subType: 'myth-vf',
      theme: 'Mythes & Légendes · Vrai ou Faux ?',
      difficulty: f.difficulty,
      prompt: `Vrai ou Faux : ${cleanStatement(f.trueStmt)}.`,
      options: ['Vrai', 'Faux'],
      correctIndex: 0,
      punchline: `Vrai ! ${f.explanation}`,
    });
    out.push({
      id: `myth-vf-f-${seq++}`,
      category: 'mythes_legendes',
      subType: 'myth-vf',
      theme: 'Mythes & Légendes · Vrai ou Faux ?',
      difficulty: f.difficulty,
      prompt: `Vrai ou Faux : ${cleanStatement(f.falseStmt)}.`,
      options: ['Vrai', 'Faux'],
      correctIndex: 1,
      punchline: `Faux ! ${f.explanation}`,
    });
  }

  // 9. Binary duels Mythes & Contes
  const binaryMythQuestions: Array<Omit<Question, 'id' | 'category'>> = [
    {
      subType: 'myth-binary',
      theme: 'Mythologies · Duel binaire',
      difficulty: 'facile',
      prompt: 'À quelle mythologie appartient Loki, le dieu de la ruse ?',
      options: ['Mythologie nordique', 'Mythologie grecque'],
      correctIndex: 0,
      punchline: 'Loki appartient à la mythologie nordique (Asgard, Thor, Odin) !',
    },
    {
      subType: 'myth-binary',
      theme: 'Mythologies · Duel binaire',
      difficulty: 'facile',
      prompt: 'À quelle mythologie appartient Hermès, le messager aux sandales ailées ?',
      options: ['Mythologie grecque', 'Mythologie nordique'],
      correctIndex: 0,
      punchline: 'Hermès est un dieu de l’Olympe grec (équivalent romain : Mercure) !',
    },
    {
      subType: 'myth-binary',
      theme: 'Mythologies · Duel binaire',
      difficulty: 'moyen',
      prompt: 'Dans l’édition originale de Charles Perrault (1697), en quoi est faite la pantoufle de Cendrillon ?',
      options: ['En verre', 'En fourrure (vair)'],
      correctIndex: 0,
      punchline: 'Bel et bien en « verre » dès 1697 (le « vair » fut inventé bien plus tard) !',
    },
    {
      subType: 'myth-binary',
      theme: 'Mythologies · Duel binaire',
      difficulty: 'difficile',
      prompt: 'En Grèce antique chez Homère, quelle forme ont les Sirènes ?',
      options: ['Femme-oiseau', 'Femme-poisson'],
      correctIndex: 0,
      punchline: 'Femmes à corps d’oiseau ! La queue de poisson est apparue bien plus tard au Moyen Âge.',
    },
    {
      subType: 'myth-binary',
      theme: 'Mythologies · Duel binaire',
      difficulty: 'moyen',
      prompt: 'Qui a publié le conte original de « Barbe-Bleue » et du « Chat botté » ?',
      options: ['Charles Perrault', 'Les frères Grimm'],
      correctIndex: 0,
      punchline: 'Charles Perrault dans ses « Contes de ma mère l’Oye » en 1697 !',
    },
    {
      subType: 'myth-binary',
      theme: 'Mythologies · Duel binaire',
      difficulty: 'facile',
      prompt: 'Dans quel ville belge fête-t-on le Lumeçon (combat de saint Georges contre le Dragon) ?',
      options: ['Mons', 'Dinant'],
      correctIndex: 0,
      punchline: 'Le Doudou de Mons chaque dimanche de la Trinité !',
    },
    {
      subType: 'myth-binary',
      theme: 'Mythologies · Duel binaire',
      difficulty: 'moyen',
      prompt: 'Chez les Égyptiens, quel dieu à tête de chacal préside la pesée du cœur des morts ?',
      options: ['Anubis', 'Thot'],
      correctIndex: 0,
      punchline: 'Anubis veille sur la balance ; Thot (tête d’ibis) note le verdict !',
    },
    {
      subType: 'myth-binary',
      theme: 'Mythologies · Duel binaire',
      difficulty: 'facile',
      prompt: 'Les vrais guerriers vikings portaient-ils des casques à cornes au combat ?',
      options: ['Oui', 'Non'],
      correctIndex: 1,
      punchline: 'Jamais ! C’est une invention théâtrale des opéras de Wagner au XIXe siècle.',
    },
    {
      subType: 'myth-binary',
      theme: 'Mythologies · Duel binaire',
      difficulty: 'moyen',
      prompt: 'Où situe-t-on le célèbre Rocher fendu par le cheval Bayard ?',
      options: ['Dinant', 'Liège'],
      correctIndex: 0,
      punchline: 'À Dinant, au bord de la Meuse !',
    },
    {
      subType: 'myth-binary',
      theme: 'Mythologies · Duel binaire',
      difficulty: 'difficile',
      prompt: 'L’épisode du Cheval de Troie figure-t-il déjà dans l’Iliade d’Homère ?',
      options: ['Oui', 'Non'],
      correctIndex: 1,
      punchline: 'L’Iliade s’arrête avant : le Cheval est raconté dans l’Odyssée puis l’Énéide !',
    },
  ];

  for (const bq of binaryMythQuestions) {
    out.push({
      id: `myth-bin-${seq++}`,
      category: 'mythes_legendes',
      ...bq,
    });
  }

  return out;
}
