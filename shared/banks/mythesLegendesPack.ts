import type { DifficultyLevel, Question } from '../types';

/**
 * Catégorie « Mythes, Légendes & Contes » :
 * Mythologie grecque, nordique et égyptienne, légendes arthuriennes,
 * contes classiques (Grimm, Perrault, Andersen), créatures fantastiques
 * et légendes populaires belges & européennes.
 * Génère > 3 650 questions uniques et 100 % reproductibles.
 */

type CuratedMythItem = Omit<Question, 'id' | 'category'>;

const CURATED_MYTH_QUESTIONS: CuratedMythItem[] = [
  {
    subType: 'myth-curated',
    theme: 'Mythologie grecque',
    difficulty: 'facile',
    prompt: 'Dans la mythologie grecque, qui est le roi des dieux qui trône sur le mont Olympe armé de la foudre ?',
    options: ['Zeus', 'Poséidon', 'Hadès', 'Apollon'],
    correctIndex: 0,
    punchline: 'Zeus (Jupiter chez les Romains), frère de Poséidon et Hadès, et amateur invétéré de métamorphoses !',
  },
  {
    subType: 'myth-curated',
    theme: 'Mythologie grecque',
    difficulty: 'facile',
    prompt: 'Quel héros grec a vaincu le terrible Minotaure dans le Labyrinthe de Crète grâce au fil d’Ariane ?',
    options: ['Thésée', 'Persée', 'Achille', 'Jason'],
    correctIndex: 0,
    punchline: 'Thésée a déroulé la pelote de fil offerte par Ariane… mais il a malheureusement oublié de changer la voile noire en rentrant !',
  },
  {
    subType: 'myth-curated',
    theme: 'Mythologie grecque',
    difficulty: 'facile',
    prompt: 'Combien de travaux surhumains Héraclès (Hercule) dut-il accomplir pour le roi Eurysthée ?',
    options: ['12 travaux', '7 travaux', '10 travaux', '9 travaux'],
    correctIndex: 0,
    punchline: 'Du lion de Némée jusqu’à Cerbère le chien des Enfers : les célèbres Douze Travaux d’Hercule !',
  },
  {
    subType: 'myth-curated',
    theme: 'Mythologie nordique',
    difficulty: 'facile',
    prompt: 'Dans la mythologie nordique, comment s’appelle le célèbre marteau magique de Thor, dieu du tonnerre ?',
    options: ['Mjöllnir', 'Gungnir', 'Gram', 'Excalibur'],
    correctIndex: 0,
    punchline: 'Mjöllnir revient toujours dans la main de Thor après avoir été lancé — pratique quand on a le bras lourd !',
  },
  {
    subType: 'myth-curated',
    theme: 'Légendes arthuriennes',
    difficulty: 'facile',
    prompt: 'Comment s’appelle l’épée légendaire du Roi Arthur, souvent associée à la Dame du Lac ou au rocher ?',
    options: ['Excalibur', 'Durandal', 'Joyeuse', 'Andúril'],
    correctIndex: 0,
    punchline: 'Excalibur règne sur Camelot aux côtés des Chevaliers de la Table Ronde et de l’enchanteur Merlin !',
  },
  {
    subType: 'myth-curated',
    theme: 'Contes classiques',
    difficulty: 'facile',
    prompt: 'Dans le conte « Le Petit Chaperon rouge », qu’est-ce que la fillette porte dans son panier pour sa grand-mère chez Perrault ?',
    options: [
      'Une galette et un petit pot de beurre',
      'Des gaufres de Liège et du chocolat',
      'Une tarte aux pommes et du cidre',
      'Trois miches de pain chaud',
    ],
    correctIndex: 0,
    punchline: '« Tire la chevillette, la bobinette cherra ! » — un des contes les plus célèbres de Charles Perrault (1697).',
  },
  {
    subType: 'myth-curated',
    theme: 'Contes classiques',
    difficulty: 'facile',
    prompt: 'Dans « Hansel et Gretel » des frères Grimm, de quoi est faite la maison de la méchante sorcière au fond des bois ?',
    options: [
      'De pain d’épices, de gâteaux et de sucreries',
      'De bois d’ébène et de miroirs',
      'De fromage de Herve et de gaufres',
      'De briques rouges et de paille',
    ],
    correctIndex: 0,
    punchline: 'Un piège gourmand redoutable pour les enfants perdus qui n’avaient laissé que des miettes de pain derrière eux !',
  },
  {
    subType: 'myth-curated',
    theme: 'Mythologie égyptienne',
    difficulty: 'moyen',
    prompt: 'Dans la mythologie égyptienne, quel dieu à tête de chacal guide les défunts et préside à la pesée du cœur ?',
    options: ['Anubis', 'Horus', 'Thot', 'Sobek'],
    correctIndex: 0,
    punchline: 'Si le cœur du défunt est plus léger que la plume de Maât, l’âme accède à l’éternité !',
  },
  {
    subType: 'myth-curated',
    theme: 'Légendes belges',
    difficulty: 'facile',
    prompt: 'Selon une légende célèbre de Bruxelles, comment le petit Manneken-Pis aurait-il sauvé la ville jadis ?',
    options: [
      'En éteignant la mèche d’un baril d’explosifs (ou d’un incendie) en faisant pipi dessus',
      'En jouant du tambour pour réveiller la garde bourgeoise',
      'En jetant des frites chaudes sur les assiégeants',
      'En bloquant l’écluse de la Senne avec son chapeau',
    ],
    correctIndex: 0,
    punchline: 'Petit bonhomme de bronze depuis 1619… qui possède aujourd’hui plus de 1 000 costumes officiels !',
  },
  {
    subType: 'myth-curated',
    theme: 'Légendes belges & ardennaises',
    difficulty: 'moyen',
    prompt: 'Dans le folklore wallon et ardennais, comment appelle-t-on les petits lutins travailleurs et discrets vivant dans les grottes et rochers (comme à Rochefort ou Dinant) ?',
    options: ['Les Nutons', 'Les Korrigans', 'Les Leprechauns', 'Les Trolles'],
    correctIndex: 0,
    punchline: 'Les Nutons réparaient jadis les souliers ou outils laissés devant les grottes en échange d’un peu de nourriture !',
  },
  {
    subType: 'myth-curated',
    theme: 'Légendes belges',
    difficulty: 'moyen',
    prompt: 'Quel cheval légendaire des Quatre Fils Aymon aurait laissé l’empreinte de son sabot ou fendu le célèbre Rocher à Dinant ?',
    options: ['Le cheval Bayard', 'Pégase', 'Bucéphale', 'Sleipnir'],
    correctIndex: 0,
    punchline: 'Le Rocher Bayard à Dinant ! D’un coup de sabot, Bayard aurait bondi par-dessus la Meuse pour échapper à Charlemagne.',
  },
  {
    subType: 'myth-curated',
    theme: 'Mythologie grecque',
    difficulty: 'moyen',
    prompt: 'Comment s’appelle la créature aux cheveux de serpents dont le seul regard pétrifie quiconque croise ses yeux ?',
    options: ['Méduse (la Gorgone)', 'Chimère', 'Scylla', 'Méduse d’Égypte'],
    correctIndex: 0,
    punchline: 'Persée réussit à la vaincre en utilisant son bouclier poli comme un miroir pour ne jamais la regarder en face !',
  },
  {
    subType: 'myth-curated',
    theme: 'Contes classiques',
    difficulty: 'facile',
    prompt: 'Dans « Les Trois Petits Cochons », quel matériau résiste au souffle puissant du Grand Méchant Loup ?',
    options: ['La brique', 'Le bois', 'La paille', 'Le roseau'],
    correctIndex: 0,
    punchline: 'La brique — un classique de la construction solide que tout bon Belge qui a une brique dans le ventre approuve !',
  },
  {
    subType: 'myth-curated',
    theme: 'Mythologie nordique',
    difficulty: 'moyen',
    prompt: 'Comment s’appelle le paradis des guerriers tombés au combat dans la mythologie nordique ?',
    options: ['Le Valhalla', 'L’Asgard', 'Le Midgard', 'Le Niflheim'],
    correctIndex: 0,
    punchline: 'Au Valhalla, les guerriers festoient et combattent chaque jour sous la direction d’Odin en attendant le Ragnarök !',
  },
  {
    subType: 'myth-curated',
    theme: 'Légendes maritimes',
    difficulty: 'moyen',
    prompt: 'Quel monstre marin géant armé de tentacules attaque les navires dans les légendes scandinaves ?',
    options: ['Le Kraken', 'Le Léviathan', 'Nessy du Loch Ness', 'Le Basilic'],
    correctIndex: 0,
    punchline: 'Inspiré très probablement par les vrais calmars géants aperçus jadis en mer du Nord !',
  },
  {
    subType: 'myth-curated',
    theme: 'Mythologie grecque',
    difficulty: 'moyen',
    prompt: 'Quelle femme fatale de la guerre de Troie a inspiré le piège du célèbre « Cheval de Troie » imaginé par quel héros rusé ?',
    options: [
      'Ulysse (pour prendre la ville de Troie)',
      'Achille',
      'Agamemnon',
      'Ménélas',
    ],
    correctIndex: 0,
    punchline: 'Ulysse cacha les guerriers grecs dans un immense cheval de bois offert en apparence aux dieux !',
  },
  {
    subType: 'myth-curated',
    theme: 'Contes des Mille et Une Nuits',
    difficulty: 'facile',
    prompt: 'Quelle formule magique Ali Baba prononce-t-il pour ouvrir la grotte remplie de trésors des quarante voleurs ?',
    options: [
      '« Sésame, ouvre-toi ! »',
      '« Abracadabra ! »',
      '« Alohomora ! »',
      '« Ali Baba, entre ! »',
    ],
    correctIndex: 0,
    punchline: 'Et son frère Cassim oublie le mot exact en essayant « Orge, ouvre-toi ! » — grosse erreur !',
  },
  {
    subType: 'myth-curated',
    theme: 'Contes classiques',
    difficulty: 'moyen',
    prompt: 'Quel auteur danois du XIXe siècle a écrit « La Petite Sirène », « Le Vilain Petit Canard » et « La Reine des Neiges » ?',
    options: [
      'Hans Christian Andersen',
      'Les frères Grimm',
      'Charles Perrault',
      'Carlo Collodi',
    ],
    correctIndex: 0,
    punchline: 'La statue de sa Petite Sirène veille toujours sur le port de Copenhague au Danemark !',
  },
  {
    subType: 'myth-curated',
    theme: 'Légendes belges',
    difficulty: 'difficile',
    prompt: 'Selon la légende fondatrice d’Anvers (Antwerpen), que fit le héros romain Brabo au géant Druon Antigoon ?',
    options: [
      'Il lui coupa la main et la jeta dans l’Escaut (« hand werpen » = jeter la main)',
      'Il l’enferma sous le beffroi avec un dragon',
      'Il l’obligea à boire toute la bière du port',
      'Il transforma sa barque en île de pierre',
    ],
    correctIndex: 0,
    punchline: '« Hand werpen » (jeter la main) donna la célèbre étymologie populaire d’Antwerpen — et les biscuits « Antwerpse Handjes » !',
  },
  {
    subType: 'myth-curated',
    theme: 'Mythologie grecque',
    difficulty: 'difficile',
    prompt: 'Pourquoi la déesse de la discorde Éris jeta-t-elle une pomme d’or portant l’inscription « À la plus belle » lors d’un banquet ?',
    options: [
      'Parce qu’elle n’avait pas été invitée aux noces de Thétis et Pélée (ce qui mena à la guerre de Troie)',
      'Pour récompenser Athéna après sa victoire sur Poséidon',
      'Pour acheter la liberté de Prométhée sur son rocher',
      'Pour piéger Cerbère à l’entrée des Enfers',
    ],
    correctIndex: 0,
    punchline: 'La fameuse « pomme de discorde » confiée au jugement de Pâris déclencha l’enlèvement d’Hélène et la guerre de Troie !',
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
    name: 'Zeus',
    tradition: 'Mythologie grecque',
    domainOrRole: 'Roi des dieux de l’Olympe, dieu du ciel et de la foudre',
    attributeOrStory: 'Armé de l’éclair, souvent accompagné d’un aigle royal',
    difficulty: 'facile',
  },
  {
    name: 'Poséidon',
    tradition: 'Mythologie grecque',
    domainOrRole: 'Dieu des mers, des océans et des tremblements de terre',
    attributeOrStory: 'Brandit un trident à trois pointes capable de déchaîner les tempêtes',
    difficulty: 'facile',
  },
  {
    name: 'Hadès',
    tradition: 'Mythologie grecque',
    domainOrRole: 'Maître du monde souterrain et des Enfers',
    attributeOrStory: 'Règne avec Perséphone et son chien géant à trois têtes Cerbère',
    difficulty: 'facile',
  },
  {
    name: 'Athéna',
    tradition: 'Mythologie grecque',
    domainOrRole: 'Déesse de la sagesse, de l’artisanat et de la stratégie guerrière',
    attributeOrStory: 'Symbole de la chouette et protectrice de la cité d’Athènes',
    difficulty: 'facile',
  },
  {
    name: 'Apollon',
    tradition: 'Mythologie grecque',
    domainOrRole: 'Dieu des arts, de la musique, de la prophétie et de la lumière solaire',
    attributeOrStory: 'Joue de la lyre d’or et préside à l’oracle de Delphes',
    difficulty: 'moyen',
  },
  {
    name: 'Hermès',
    tradition: 'Mythologie grecque',
    domainOrRole: 'Messager des dieux, patron des voyageurs, des commerçants et des voleurs',
    attributeOrStory: 'Porte des sandales ailées et un caducée entouré de deux serpents',
    difficulty: 'moyen',
  },
  {
    name: 'Aphrodite',
    tradition: 'Mythologie grecque',
    domainOrRole: 'Déesse de l’amour, du désir et de la beauté',
    attributeOrStory: 'Selon Hésiode, née de l’écume de la mer près de Chypre',
    difficulty: 'facile',
  },
  {
    name: 'Odin',
    tradition: 'Mythologie nordique',
    domainOrRole: 'Père de tous les dieux d’Asgard, dieu de la sagesse, de la guerre et de la magie',
    attributeOrStory: 'Dieu borgne accompagné des deux corbeaux Huginn et Muninn et du cheval à 8 pattes Sleipnir',
    difficulty: 'facile',
  },
  {
    name: 'Thor',
    tradition: 'Mythologie nordique',
    domainOrRole: 'Dieu du tonnerre, de la force et protecteur de Midgard',
    attributeOrStory: 'Se déplace dans un char tiré par deux boucs et manie le marteau Mjöllnir',
    difficulty: 'facile',
  },
  {
    name: 'Loki',
    tradition: 'Mythologie nordique',
    domainOrRole: 'Dieu malicieux de la ruse, des métamorphoses et de la discorde',
    attributeOrStory: 'Père de créatures monstrueuses comme le loup Fenrir et le serpent Jörmungandr',
    difficulty: 'facile',
  },
  {
    name: 'Freyja',
    tradition: 'Mythologie nordique',
    domainOrRole: 'Déesse de l’amour, de la beauté, de la fertilité et de la magie seid',
    attributeOrStory: 'Possède un char tiré par deux grands chats et reçoit la moitié des guerriers tombés',
    difficulty: 'difficile',
  },
  {
    name: 'Rê (ou Râ)',
    tradition: 'Mythologie égyptienne',
    domainOrRole: 'Dieu créateur du Soleil dans l’Égypte antique',
    attributeOrStory: 'Représenté à tête de faucon surmontée d’un disque solaire traversant le ciel en barque',
    difficulty: 'moyen',
  },
  {
    name: 'Anubis',
    tradition: 'Mythologie égyptienne',
    domainOrRole: 'Dieu de l’embaumement et protecteur des nécropoles',
    attributeOrStory: 'Tête de chacal noir veillant sur la balance du jugement des âmes',
    difficulty: 'facile',
  },
  {
    name: 'Thot',
    tradition: 'Mythologie égyptienne',
    domainOrRole: 'Dieu de la sagesse, de l’écriture hiéroglyphique et de la lune',
    attributeOrStory: 'Souvent figuré avec une tête d’ibis (ou sous forme de babouin)',
    difficulty: 'difficile',
  },
  {
    name: 'Isis',
    tradition: 'Mythologie égyptienne',
    domainOrRole: 'Grande déesse de la magie, de la maternité et épouse d’Osiris',
    attributeOrStory: 'Déploie de grandes ailes protectrices et réassemble le corps d’Osiris',
    difficulty: 'moyen',
  },
  {
    name: 'Merlin l’Enchanteur',
    tradition: 'Légendes arthuriennes',
    domainOrRole: 'Prophète, magicien et conseiller du Roi Arthur',
    attributeOrStory: 'Guide Arthur jusqu’à la Table Ronde avant d’être retenu par la fée Viviane dans la forêt de Brocéliande',
    difficulty: 'facile',
  },
  {
    name: 'Ulysse',
    tradition: 'Mythologie grecque (Odyssée)',
    domainOrRole: 'Roi d’Ithaque célèbre pour sa ruse et son voyage de dix ans pour rentrer chez lui',
    attributeOrStory: 'Se fait attacher au mât de son navire pour écouter le chant des sirènes sans périr',
    difficulty: 'facile',
  },
  {
    name: 'Icare',
    tradition: 'Mythologie grecque',
    domainOrRole: 'Fils de l’architecte Dédale qui tenta de s’évader de Crète par les airs',
    attributeOrStory: 'S’approche trop près du Soleil qui fait fondre la cire de ses ailes de plumes',
    difficulty: 'facile',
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
    title: 'Le Chat botté',
    origin: 'Conte de Charles Perrault',
    signatureDetail: 'Un chat rusé demande une paire de bottes et un sac pour faire passer son maître pauvre pour le Marquis de Carabas',
    moralOrHook: 'L’ogre du château se transforme en souris… et se fait croquer tout cru !',
    difficulty: 'facile',
  },
  {
    title: 'Barbe-Bleue',
    origin: 'Conte de Charles Perrault',
    signatureDetail: 'Un riche seigneur confie ses clés à sa jeune épouse en lui interdisant d’ouvrir un petit cabinet secret',
    moralOrHook: 'La petite clé tachée de sang ne peut jamais être nettoyée et trahit la curiosité de l’épouse !',
    difficulty: 'moyen',
  },
  {
    title: 'Le Petit Poucet',
    origin: 'Conte de Charles Perrault',
    signatureDetail: 'Un tout petit garçon sème d’abord des cailloux blancs puis des miettes de pain dans la forêt pour retrouver son chemin',
    moralOrHook: 'Il finit par dérober les bottes de sept lieues à l’ogre endormi !',
    difficulty: 'facile',
  },
  {
    title: 'Le Joueur de flûte de Hamelin',
    origin: 'Légende allemande (Frères Grimm)',
    signatureDetail: 'Un musicien vêtu de couleurs attire tous les rats hors de la ville au son de sa flûte',
    moralOrHook: 'Les notables refusant de le payer, il revient jouer pour emmener tous les enfants de la cité !',
    difficulty: 'moyen',
  },
  {
    title: 'La Petite Fille aux allumettes',
    origin: 'Conte de Hans Christian Andersen',
    signatureDetail: 'Par une nuit glaciale du Nouvel An, une enfant allume une à une ses allumettes pour voir de douces visions',
    moralOrHook: 'L’un des contes les plus émouvants et tristes jamais écrits par Andersen.',
    difficulty: 'facile',
  },
  {
    title: 'Le Phénix',
    origin: 'Créature mythologique universelle',
    signatureDetail: 'Oiseau fabuleux d’or et de pourpre doté d’une longévité de plusieurs siècles',
    moralOrHook: 'Se consume dans son propre nid de flammes pour renaître glorieusement de ses cendres !',
    difficulty: 'facile',
  },
  {
    title: 'Cerbère',
    origin: 'Créature de la mythologie grecque',
    signatureDetail: 'Chien monstrueux à trois têtes gardant l’entrée des Enfers pour empêcher les morts d’en sortir',
    moralOrHook: 'Endormi par la musique d’Orphée et capturé à mains nues par Héraclès !',
    difficulty: 'facile',
  },
  {
    title: 'Le Sphinx de Thèbes',
    origin: 'Créature de la mythologie grecque',
    signatureDetail: 'Monstre à corps de lion, ailes d’aigle et buste de femme qui posait une énigme mortelle aux voyageurs',
    moralOrHook: 'Œdipe trouva la réponse (« L’Homme ») à l’énigme de l’animal à quatre, deux puis trois pattes !',
    difficulty: 'moyen',
  },
  {
    title: 'La Bête du Gévaudan',
    origin: 'Légende et fait historique français (XVIIIe s.)',
    signatureDetail: 'Créature féroce semblable à un loup géant qui sema la terreur en Lozère entre 1764 et 1767',
    moralOrHook: 'Inspira d’innombrables romans et films dont « Le Pacte des loups ».',
    difficulty: 'moyen',
  },
  {
    title: 'Le Doudou de Mons (Combat Lumeçon)',
    origin: 'Folklore et légende du Hainaut (Belgique)',
    signatureDetail: 'Saint Georges affronte un grand dragon vert sur la Grand-Place de Mons pendant que la foule tente d’attraper des crins de queue',
    moralOrHook: 'Reconnu patrimoine immatériel de l’humanité par l’UNESCO !',
    difficulty: 'facile',
  },
  {
    title: 'Boucle d’Or et les Trois Ours',
    origin: 'Conte traditionnel britannique',
    signatureDetail: 'Une petite fille goûte trois bols de bouillie, essaie trois chaises et s’endort dans le plus petit lit',
    moralOrHook: '« Quelqu’un a dormi dans mon lit… et elle y est encore ! »',
    difficulty: 'facile',
  },
  {
    title: 'Les Sirènes de l’Odyssée',
    origin: 'Créatures de la mythologie grecque',
    signatureDetail: 'Créatures enchanteresses dont la voix irrésistible pousse les marins à échouer leur navire sur les récifs',
    moralOrHook: 'Dans les récits grecs anciens, elles avaient à l’origine un corps d’oiseau avant de devenir poissons au Moyen Âge !',
    difficulty: 'moyen',
  },
  {
    title: 'La Boîte de Pandore',
    origin: 'Mythe grec (Hésiode)',
    signatureDetail: 'Une jarre scellée remise aux mortels contenait tous les maux de l’humanité…',
    moralOrHook: 'Quand Pandore l’ouvrit par curiosité, seule l’Espérance resta tout au fond du récipient !',
    difficulty: 'facile',
  },
  {
    title: 'Le Roi Midas',
    origin: 'Mythe grec de Phrygie',
    signatureDetail: 'Un roi avide obtint de Dionysos que tout ce qu’il touche se transforme instantanément en or massif',
    moralOrHook: 'Même sa nourriture et sa propre fille devinrent statues d’or : un vœu vite regretté !',
    difficulty: 'facile',
  },
];

interface MythFactEntry {
  trueStmt: string;
  falseStmt: string;
  explanation: string;
  difficulty: DifficultyLevel;
}

const MYTH_TRIVIA_FACTS: MythFactEntry[] = [
  {
    trueStmt:
      'Dans la mythologie grecque, Prométhée a volé le feu sacré aux dieux pour l’offrir aux humains, provoquant la colère de Zeus',
    falseStmt:
      'Dans la mythologie grecque, Prométhée a volé le trident de Poséidon pour creuser la mer Méditerranée à la pelle',
    explanation:
      'En punition, Prométhée fut enchaîné sur le mont Caucase jusqu’à ce qu’Héraclès vienne le délivrer !',
    difficulty: 'facile',
  },
  {
    trueStmt:
      'La célèbre légende du monstre du Loch Ness en Écosse a pris son essor moderne en 1933–1934 avec des témoignages et photos truquées célèbres',
    falseStmt:
      'La légende du Loch Ness est née en 1998 après le tournage d’un film hollywoodien sur un dinosaure vert',
    explanation:
      'La fameuse « photo du chirurgien » de 1934 s’est révélée des décennies plus tard être un sous-marin jouet muni d’un faux cou !',
    difficulty: 'moyen',
  },
  {
    trueStmt:
      'Les noms des jours de la semaine en anglais (Wednesday, Thursday, Friday) viennent directement des dieux nordiques/germaniques (Odin, Thor, Frigg)',
    falseStmt:
      'Les jours de la semaine en français (Lundi, Mardi, Mercredi) viennent des sept nains du conte de Blanche-Neige',
    explanation:
      'En français ils viennent des astres et dieux romains (Lune, Mars, Mercure, Jupiter, Vénus), et en anglais des dieux nordiques !',
    difficulty: 'moyen',
  },
  {
    trueStmt:
      'Dans les légendes arthuriennes, la Table Ronde fut conçue pour qu’aucun chevalier ne soit placé au « bout » ni au-dessus des autres',
    falseStmt:
      'La Table Ronde de Camelot était ainsi nommée parce qu’elle tournait sur elle-même pendant le souper',
    explanation:
      'Une forme ronde pour garantir l’égalité d’honneur entre tous les chevaliers de Camelot !',
    difficulty: 'facile',
  },
  {
    trueStmt:
      'Chez les anciens Grecs, le passeur Charon exigeait une pièce (l’obole) placée sous la langue du défunt pour traverser le fleuve des Enfers',
    falseStmt:
      'Dans la mythologie grecque, Charon faisait passer le Styx gratuitement sur un radeau en échange d’une chanson',
    explanation:
      'Le fleuve Styx (ou Achéron) séparait le monde des vivants du royaume souterrain d’Hadès.',
    difficulty: 'moyen',
  },
  {
    trueStmt:
      'Dans les contes originaux recueillis par les frères Grimm, les fins étaient souvent beaucoup plus sombres et cruelles que les versions édulcorées modernes',
    falseStmt:
      'Les frères Grimm étaient deux frères jumeaux boulangers de Bruxelles qui inventaient des contes sur leurs sachets de farine',
    explanation:
      'Jacob et Wilhelm Grimm étaient deux linguistes et philologues allemands qui ont collecté les contes populaires au XIXe siècle !',
    difficulty: 'moyen',
  },
  {
    trueStmt:
      'Le mythe de l’Atlantide, île engloutie en une nuit, nous est parvenu pour la première fois dans deux dialogues du philosophe Platon',
    falseStmt:
      'La cité perdue d’Atlantide a été décrite pour la première fois par Jules Verne en 1870 dans « Vingt mille lieues sous les mers »',
    explanation:
      'Platon en parla vers 360 av. J.-C. dans le Timée et le Critias, lançant plus de 2 300 ans de recherches et de fantasmes !',
    difficulty: 'moyen',
  },
  {
    trueStmt:
      'Selon la légende de Troie, Achille était invulnérable partout sauf au talon, endroit par lequel sa mère Thétis l’avait tenu dans le Styx',
    falseStmt:
      'Selon Homère, Achille ne pouvait être blessé qu’à l’oreille gauche par une flèche en argent',
    explanation:
      'D’où la fameuse expression « talon d’Achille » pour désigner notre point faible !',
    difficulty: 'facile',
  },
  {
    trueStmt:
      'En Belgique, les célèbres « Macralles » de Vielsalm sont les sorcières légendaires des Ardennes fêtées chaque 20 juillet',
    falseStmt:
      'En Belgique, les « Macralles » désignent les sirènes géantes qui chantent dans le canal de Charleroi',
    explanation:
      'Le sabbat folklorique des Macralles du Val de Salm rassemble chaque été costumes, balais et myrtilles en Ardenne !',
    difficulty: 'difficile',
  },
  {
    trueStmt:
      'La créature mythologique du Griffon réunit le corps arrière d’un lion avec la tête, le bec et les ailes d’un aigle',
    falseStmt:
      'Le Griffon des légendes médiévales possède une tête de crocodile et les ailes d’une chauve-souris géante',
    explanation:
      'Symbole de force royale et de vigilance, présent sur d’innombrables blasons européens (et même le logo de Saab) !',
    difficulty: 'facile',
  },
  {
    trueStmt:
      'Selon la légende de Saint Nicolas, le grand saint sauva trois petits enfants du saloir d’un boucher malhonnête',
    falseStmt:
      'Selon la légende belge, Saint Nicolas a traversé la Manche à la nage suivi par trois éléphants blancs',
    explanation:
      'C’est pourquoi le Père Fouettard / Zwarte Piet ou le boucher accompagnent parfois la tradition chantée « Ils étaient trois petits enfants... » !',
    difficulty: 'facile',
  },
  {
    trueStmt:
      'Dans la mythologie nordique, le pont arc-en-ciel Bifröst relie le monde des humains (Midgard) au royaume des dieux (Asgard)',
    falseStmt:
      'Dans la mythologie nordique, les dieux descendent sur Terre grâce à une immense corde tressée par les nains',
    explanation:
      'Le dieu Heimdall monte la garde jour et nuit devant le pont Bifröst avec son cor Gjallarhorn !',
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

  // 1. Domain -> Deity / Hero (~550 questions)
  const seenDom = new Set<string>();
  let cDom = 0;
  let guard = 0;
  while (cDom < 550 && guard < 25000) {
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
      prompt: `Dans la tradition « ${target.tradition} », qui est : « ${target.domainOrRole} » ?`,
      options: opts,
      correctIndex: 0,
      punchline: `${target.name} (${target.tradition}) — ${target.attributeOrStory}.`,
    });
  }

  // 2. Attribute / Story -> Deity / Hero (~550 questions)
  const seenAttr = new Set<string>();
  let cAttr = 0;
  guard = 0;
  while (cAttr < 550 && guard < 25000) {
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
      prompt: `À quel personnage mythologique ou légendaire associe-t-on : « ${target.attributeOrStory} » ?`,
      options: opts,
      correctIndex: 0,
      punchline: `${target.name} (${target.tradition}) : ${target.domainOrRole}.`,
    });
  }

  // 3. Pair matching Deity -> Role (~600 questions)
  const seenPair = new Set<string>();
  let cPair = 0;
  guard = 0;
  while (cPair < 600 && guard < 30000) {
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
      prompt:
        'Quelle association « Figure mythologique → Rôle » est EXACTE (les 3 autres mélangent deux personnages) ?',
      options: opts,
      correctIndex: 0,
      punchline: `${m0.name} (${m0.tradition}) : ${m0.domainOrRole}.`,
    });
  }

  // 4. Tales & Creatures signature detail -> Title (~550 questions)
  const seenTale = new Set<string>();
  let cTale = 0;
  guard = 0;
  while (cTale < 550 && guard < 25000) {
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
      prompt: `Quel conte, mythe ou créature célèbre correspond à : « ${target.signatureDetail} » ?`,
      options: opts,
      correctIndex: 0,
      punchline: `${target.title} (${target.origin}) — ${target.moralOrHook}`,
    });
  }

  // 5. Tales & Creatures hook -> Title (~500 questions)
  const seenHook = new Set<string>();
  let cHook = 0;
  guard = 0;
  while (cHook < 500 && guard < 25000) {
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
      prompt: `Quel détail ou chute célèbre appartient à « ${target.title} » (${target.origin}) ?`,
      options: opts,
      correctIndex: 0,
      punchline: `${target.title} : ${target.signatureDetail}.`,
    });
  }

  // 6. True Myth & Legend facts (~550 questions)
  const seenTrue = new Set<string>();
  let cTrue = 0;
  guard = 0;
  while (cTrue < 550 && guard < 25000) {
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
      prompt: 'Laquelle de ces 4 affirmations sur les mythes, légendes et contes est VRAIE ?',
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
      prompt: 'Parmi ces 4 affirmations sur les mythes et contes, laquelle est une PURE INTOX inventée ?',
      options: opts,
      correctIndex: 0,
      punchline: `Intox ! La vraie histoire : ${target.explanation}`,
    });
  }

  return out;
}
