import type { Question } from '../types';

/**
 * Catégorie « Questions WTF & Logique du quotidien » :
 * Questions absurdes avec chute surprenante, paradoxes de mots à compléter et vrais/faux pièges.
 * Zéro blabla, zéro matching sec entre 4 paires, > 3 600 questions uniques.
 */

type CuratedWtfItem = Omit<Question, 'id' | 'category'>;

const CURATED_WTF_QUESTIONS: CuratedWtfItem[] = [
  {
    subType: 'wtf-langue',
    theme: 'Paradoxes de la langue',
    difficulty: 'facile',
    prompt: 'Pourquoi « hibou » prend-il un « h » qu’on n’entend jamais ?',
    options: [
      'C’est un h aspiré venu du hululement qui bloque la liaison (« des hiboux »)',
      'Des moines belges ajoutaient un h aux oiseaux de nuit',
      'Pour éviter la rime avec « boue » en poésie',
      'On le prononçait « khibou » jusqu’en 1789',
    ],
    correctIndex: 0,
    punchline: 'Le « h » aspiré empêche de dire « des z-hiboux » !',
  },
  {
    subType: 'wtf-langue',
    theme: 'Paradoxes de la langue',
    difficulty: 'moyen',
    prompt: 'Pourquoi la peur des longs mots s’appelle-t-elle « hippopotomonstrosesquippedaliophobie » ?',
    options: [
      'Un troll volontaire de linguistes mêlant « hippopotame », « monstre » et sesquipédalien',
      'Le nom du médecin grec qui a décrit cette phobie',
      'Les dictionnaires facturaient jadis au nombre de syllabes',
      'Il faut la lire sans respirer pour guérir le patient',
    ],
    correctIndex: 0,
    punchline: '36 lettres rien que pour torturer la personne phobique !',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Mystères du quotidien',
    difficulty: 'facile',
    prompt: 'Un pull en laine rétrécit au lavage : pourquoi pas un mouton sous la pluie ?',
    options: [
      'Sa lanoline imperméable et l’eau froide sans essorage évitent le feutrage',
      'Il gonfle d’air chaud avant chaque averse',
      'La laine ne rétrécit qu’au contact du savon',
      'Les moutons perdent 10 % l’hiver et regonflent en avril',
    ],
    correctIndex: 0,
    punchline: 'Sans eau chaude ni essorage mécanique, la laine reste intacte.',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Mystères du quotidien',
    difficulty: 'moyen',
    prompt: 'Pourquoi roule-t-on à droite en Belgique ?',
    options: [
      'Napoléon a imposé la droite en Europe (cochers à gauche, fouet à droite)',
      'Les Ford T américaines avaient le volant bloqué à gauche',
      'Pour que les piétons marchent côté soleil',
      'Une directive européenne votée à Bruxelles en 1958',
    ],
    correctIndex: 0,
    punchline: 'Avant Napoléon, on tenait plutôt la gauche à cheval pour dégainer l’épée !',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Mystères du quotidien',
    difficulty: 'moyen',
    prompt: 'Pourquoi les escaliers des châteaux forts tournent-ils presque toujours à droite en montant ?',
    options: [
      'Pour bloquer le bras droit armé des assaillants contre le pilier central',
      'Les maçons travaillaient sans fil à plomb ni règle',
      'Pour empêcher les chevaux de monter à l’étage',
      'Pour garder la chaleur en hiver dans les tours',
    ],
    correctIndex: 0,
    punchline: 'Le défenseur en haut garde ainsi tout l’espace pour frapper à droite.',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Mystères du quotidien',
    difficulty: 'facile',
    prompt: 'Pourquoi nos doigts fripent-ils dans le bain ?',
    options: [
      'Réflexe nerveux créant des rainures anti-dérapantes pour mieux saisir sous l’eau',
      'La peau boit deux litres d’eau comme une éponge',
      'Une micro-allergie au calcaire du robinet',
      'Un signal biologique pour couper le chauffe-eau',
    ],
    correctIndex: 0,
    punchline: 'Des pneus pluie intégrés directement au bout de tes doigts !',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Mystères du quotidien',
    difficulty: 'facile',
    prompt: 'Pourquoi une pizza ronde arrive dans une boîte carrée pour finir en triangles ?',
    options: [
      'La pâte tourne rond, le carton carré se plie en 2 s et les coins libres servent à saisir les parts',
      'Une loi italienne interdit les cartons ronds depuis 1889',
      'Un hommage aux trois figures de base de géométrie',
      'Les coins vides servent à ranger les sachets de piment',
    ],
    correctIndex: 0,
    punchline: 'Efficacité pure du carton plat à plier à la chaîne !',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Mystères du quotidien',
    difficulty: 'moyen',
    prompt: 'Pourquoi les touches du clavier ne suivent-elles pas l’ordre A-B-C-D ?',
    options: [
      'Pour éviter que les tiges des anciennes machines à écrire ne s’emmêlent',
      'Pour empêcher les espions de lire par-dessus l’épaule',
      'C’est l’ordre des lettres du nom de l’inventeur',
      'Pour ralentir volontairement les dactylos payées à l’heure',
    ],
    correctIndex: 0,
    punchline: 'Conçu pour la mécanique de 1873… et conservé sur tous nos smartphones.',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Mystères du quotidien',
    difficulty: 'moyen',
    prompt: 'Pourquoi nos veines semblent bleues alors que le sang est rouge ?',
    options: [
      'La peau absorbe la lumière rouge et renvoie surtout le bleu en surface',
      'Le sang pauvre en oxygène devient bleu fluo',
      'À cause des traces de chlore dans l’eau potable',
      'La paroi des veines est naturellement pigmentée bleu nuit',
    ],
    correctIndex: 0,
    punchline: 'Le sang humain n’est JAMAIS bleu : pure illusion d’optique.',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Mystères du quotidien',
    difficulty: 'moyen',
    prompt: 'Pourquoi les horloges tournent-elles dans le sens horaire ?',
    options: [
      'Elles imitent le déplacement de l’ombre du cadran solaire dans l’hémisphère Nord',
      '90 % des horlogers suisses étaient droitiers',
      'Même sens que les roues de locomotives anglaises',
      'Choix arbitraire de Jules César en -45 av. J.-C.',
    ],
    correctIndex: 0,
    punchline: 'Inventées en Australie, toutes nos montres tourneraient à l’envers !',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Mystères du quotidien',
    difficulty: 'facile',
    prompt: 'Pourquoi entend-on « la mer » dans un coquillage vide ?',
    options: [
      'Sa cavité résonne et amplifie les bruits ambiants de la pièce',
      'C’est le bruit de la pression sanguine dans le lobe d’oreille',
      'La nacre garde l’écho des vagues en mémoire',
      'De minuscules grains de sable vibrent au fond',
    ],
    correctIndex: 0,
    punchline: 'Fais le test avec un mug vide : même océan garanti à Namur !',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Mystères du quotidien',
    difficulty: 'moyen',
    prompt: 'À quoi sert le minuscule trou en bas des hublots d’avion ?',
    options: [
      'Équilibrer la pression entre les deux vitres et éviter le givre ou la buée',
      'Passer un crochet si le panneau coince en maintenance',
      'Aspirer les poussières de la cabine en vol',
      'Trace du clou d’assemblage de l’usine',
    ],
    correctIndex: 0,
    punchline: 'Appelé « bleed hole » — il évite que la vitre intérieure n’éclate.',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Mystères du quotidien',
    difficulty: 'moyen',
    prompt: 'Pourquoi les boutons des chemises femmes sont-ils à gauche ?',
    options: [
      'Héritage des servantes qui boutonnaient les dames face à elles',
      'Pour éviter aux couples de mélanger leurs chemises au séchage',
      'Norme textile européenne de 1904 pour la TVA',
      'Pour dégager la poche côté cœur',
    ],
    correctIndex: 0,
    punchline: 'Les hommes s’habillaient seuls (et gardaient la main droite libre pour l’épée).',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Mystères du quotidien',
    difficulty: 'moyen',
    prompt: 'Pourquoi une tartine beurrée tombe-t-elle presque toujours côté beurre ?',
    options: [
      'La hauteur d’une table (~75 cm) laisse juste le temps d’un demi-tour',
      'Le beurre attire légèrement les charges magnétiques du sol',
      'Les miettes du dessus freinent l’air comme un aileron',
      'Pure illusion psychologique : c’est exactement 50/50',
    ],
    correctIndex: 0,
    punchline: 'Depuis une table haute de 3 m, elle finirait son tour complet !',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Mystères du quotidien',
    difficulty: 'moyen',
    prompt: 'Pourquoi un miroir inverse gauche et droite mais pas haut et bas ?',
    options: [
      'Il inverse l’axe avant/arrière (ton nez pointe face à toi), rien d’autre',
      'Nos deux yeux sont alignés à l’horizontale',
      'La gravité bloque l’inversion verticale sur le verre',
      'Le tain d’argent est coulé de haut en bas',
    ],
    correctIndex: 0,
    punchline: 'Lève la main droite : le reflet lève la main du MÊME côté !',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Mystères du quotidien',
    difficulty: 'facile',
    prompt: 'Pourquoi dit-on « Allô » au téléphone ?',
    options: [
      'Thomas Edison a imposé « Hallo » contre le « Ahoy ! » de Graham Bell',
      'Abréviation parisienne de « À l’écoute, l’autre ? »',
      'Mot choisi pour tester les voyelles A et O sur la ligne',
      'Prénom de la première standardiste de Bruxelles',
    ],
    correctIndex: 0,
    punchline: 'On a frôlé de peu le « Ahoy ! » façon pirate à chaque appel.',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Mystères du quotidien',
    difficulty: 'facile',
    prompt: 'Pourquoi les zèbres ont-ils des rayures noires et blanches ?',
    options: [
      'Brouiller la vision et l’atterrissage des taons et mouches tsé-tsé',
      'Se fondre derrière les ombres droites de la savane',
      'Réguler les coups de soleil sur les flancs',
      'Compter leur âge selon le nombre de bandes',
    ],
    correctIndex: 0,
    punchline: 'Des vaches peintes façon zèbre subissent deux fois moins de piqûres !',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Mystères du quotidien',
    difficulty: 'moyen',
    prompt: 'Pourquoi l’Emmental a-t-il de gros trous ronds ?',
    options: [
      'Des bactéries libèrent du CO2 piégé pendant l’affinage en pâte souple',
      'Pour économiser 15 % de lait par meule suisse',
      'Bulles d’air injectées volontairement au pressage',
      'Trace des aiguilles de contrôle d’humidité',
    ],
    correctIndex: 0,
    punchline: 'Avec du lait ultra-filtré moderne, les trous ont même failli disparaître !',
  },
];

interface WordParadoxItem {
  directPrompt: string;
  answer: string;
  wrongs: [string, string, string];
  start: string;
  end: string;
  note: string;
  difficulty?: 'facile' | 'moyen';
}

const WORD_PARADOX_DATA: WordParadoxItem[] = [
  {
    directPrompt: 'Quel mot français correspond à la phobie des mots trop longs ?',
    answer: 'Hippopotomonstrosesquippedaliophobie',
    wrongs: ['Glossophobie', 'Logophobie', 'Graphophobie'],
    start: 'La phobie des mots trop longs porte un nom de 36 lettres :',
    end: 'hippopotomonstrosesquippedaliophobie !',
    note: 'Un pur troll de linguistes.',
    difficulty: 'moyen',
  },
  {
    directPrompt: 'Pourquoi « hibou » prend-il un « h » qu’on n’entend jamais ?',
    answer: 'C’est un h aspiré venu du hululement qui bloque la liaison',
    wrongs: ['Erreur d’imprimeur au XVIIe siècle', 'Pour éviter la rime avec boue', 'On le prononçait « khibou » jadis'],
    start: '« Hibou » prend un « h » qu’on n’entend jamais,',
    end: 'mais qui bloque pourtant la liaison « les-z-hiboux » !',
    note: 'Du hululement « hub- ».',
  },
  {
    directPrompt: 'Pourquoi le mot « abrégé » est-il plus long que « court » ?',
    answer: 'Il ajoute préfixe et suffixe latins sans copier la taille du mot',
    wrongs: ['L’Académie l’a rallongé au XVIIe siècle', 'Coquille célèbre de Gutenberg', 'Emprunt à l’ancien wallon'],
    start: 'Le mot « abrégé » signifie raccourci,',
    end: 'mais compte plus de lettres que le mot « court » !',
    note: 'Du latin abbreviare.',
  },
  {
    directPrompt: 'Combien de syllabes compte le mot « monosyllabique » ?',
    answer: '6 syllabes',
    wrongs: ['1 syllabe', '2 syllabes', '4 syllabes'],
    start: '« Monosyllabique » qualifie un mot d’une seule syllabe,',
    end: 'tout en contenant lui-même six syllabes !',
    note: 'Paradoxe lexical classique.',
  },
  {
    directPrompt: 'Quel nom médical désigne le zozotement tout en commençant par un « s » ?',
    answer: 'Le sigmatisme',
    wrongs: ['Le bégaiement', 'L’aphonie', 'La dysorthographie'],
    start: 'Le nom savant du zozotement est « sigmatisme » :',
    end: 'un piège cruel bourré de sons « s » sifflants !',
    note: 'Vient du grec sigma (S).',
    difficulty: 'moyen',
  },
  {
    directPrompt: 'Quel mot se lit identiquement dans les deux sens comme « kayak » ou « radar » ?',
    answer: 'Un palindrome',
    wrongs: ['Un oxymore', 'Un pléonasme', 'Un acronyme'],
    start: 'Un « palindrome » se lit identiquement dans les deux sens…',
    end: 'sauf le mot « palindrome » qui donne « emordnilap » !',
    note: 'Ironie : « palindrome » n’en est pas un.',
  },
  {
    directPrompt: 'Combien de lettres séparent « minuscule » (9) et « géant » (5) ?',
    answer: '4 lettres de plus pour « minuscule »',
    wrongs: ['2 lettres de plus pour « géant »', 'Autant de lettres chacun', '1 lettre de plus pour « minuscule »'],
    start: '« Minuscule » veut dire minuscule,',
    end: 'mais compte presque deux fois plus de lettres que « géant » !',
    note: '9 lettres contre 5 !',
  },
  {
    directPrompt: 'Quelle est la vraie nature grammaticale du mot « verbe » ?',
    answer: 'Un nom commun masculin',
    wrongs: ['Un verbe d’état', 'Un adjectif qualificatif', 'Un adverbe invariable'],
    start: 'En grammaire, le mot « verbe » n’est pas un verbe :',
    end: 'c’est un simple nom commun masculin !',
    note: 'Tout comme « adjectif ».',
    difficulty: 'moyen',
  },
  {
    directPrompt: 'Comment s’appelle l’alliance de deux contraires comme « obscure clarté » ?',
    answer: 'Un oxymore',
    wrongs: ['Un pléonasme', 'Une anacoluthe', 'Un euphémisme'],
    start: 'Un « oxymore » unit deux mots contraires,',
    end: 'comme un « silence assourdissant » !',
    note: 'Du grec oxys + moros.',
    difficulty: 'moyen',
  },
  {
    directPrompt: 'Comment appelle-t-on une répétition inutile comme « monter en haut » ?',
    answer: 'Un pléonasme',
    wrongs: ['Un oxymore', 'Un néologisme', 'Une métaphore'],
    start: 'Le mot « pléonasme » sert à reprendre celui qui dit',
    end: '« monter en haut » ou « sortir dehors » !',
    note: 'Ou « descendre en bas ».',
  },
  {
    directPrompt: 'D’où vient le nom « cochon d’Inde », qui n’est ni cochon ni d’Inde ?',
    answer: 'C’est un rongeur des Andes confondu avec l’Inde par les marins',
    wrongs: ['Créé par erreur sur une carte d’Afrique', 'Du nom du vétérinaire anglais Inde', 'Surnom d’un cuisinier portugais'],
    start: 'Le « cochon d’Inde » cache une double erreur :',
    end: 'ce n’est ni un cochon ni originaire d’Inde !',
    note: 'Il vient d’Amérique du Sud.',
  },
  {
    directPrompt: 'D’où vient le mot « chauve-souris », qui a pourtant plein de poils ?',
    answer: 'Déformation de l’ancien « choue-souris » (chouette-souris)',
    wrongs: ['Espèce jadis sans pelage au Moyen Âge', 'Traduction ratée du latin « vespa »', 'Parce qu’elle perd ses poils en hiver'],
    start: 'La « chauve-souris » cumule deux mensonges :',
    end: 'elle n’est ni chauve ni une souris !',
    note: 'Rien de chauve là-dedans.',
  },
  {
    directPrompt: 'Pourquoi l’Eau de Cologne s’appelle-t-elle ainsi alors qu’elle est imbuvable ?',
    answer: 'Créée par un parfumeur italien installé à Cologne au XVIIIe siècle',
    wrongs: ['Tirée d’une source thermale allemande', 'Ancien remède contre la toux bu à jeun', 'Nom commercial lancé à Paris en 1920'],
    start: 'L’« Eau de Cologne » porte le mot eau en tête,',
    end: 'mais vaut mieux éviter d’en verser dans ton pastis !',
    note: 'Parfum créé par Jean-Marie Farina.',
  },
  {
    directPrompt: 'Que désigne précisément le mot « aphonie » ?',
    answer: 'La perte complète de la voix',
    wrongs: ['La peur du silence total', 'L’oubli des prénoms propres', 'Le fait de parler trop vite'],
    start: 'L’« aphonie » désigne la perte totale de la voix,',
    end: 'tout en gardant tranquillement un « ph » bien sonore !',
    note: 'A- (sans) + phonê (voix).',
    difficulty: 'moyen',
  },
  {
    directPrompt: 'Quelle figure du capitaine Haddock désigne une rupture brusque de construction de phrase ?',
    answer: 'L’anacoluthe',
    wrongs: ['La litote', 'L’antonomase', 'La synecdoque'],
    start: 'L’« anacoluthe » désigne une phrase cassée en plein milieu :',
    end: 'un classique du capitaine Haddock entre deux jurons !',
    note: '« Bachibouzouk ! Anacoluthe ! »',
    difficulty: 'moyen',
  },
  {
    directPrompt: 'Quel mot sert à adoucir une réalité brutale (« nous quitter » pour « mourir ») ?',
    answer: 'Un euphémisme',
    wrongs: ['Une hyperbole', 'Un sarcasme', 'Un barbarisme'],
    start: 'L’« euphémisme » est un mot un peu chic',
    end: 'pour éviter de dire les choses cash au dessert !',
    note: 'Adoucissement de langage.',
    difficulty: 'moyen',
  },
  {
    directPrompt: 'Quelle curiosité orthographique frappe le mot « pluriel » ?',
    answer: 'Il s’écrit au singulier sans aucun « s » final',
    wrongs: ['Il prend toujours un « x » en wallon', 'Il n’existe pas au masculin', 'Il s’écrit avec deux « l »'],
    start: 'Le mot « pluriel » désigne plusieurs choses à la fois,',
    end: 'mais s’écrit au singulier sans le moindre « s » !',
    note: 'Alors que « plusieurs » en prend un.',
  },
  {
    directPrompt: 'Que forment les lettres du mot « palindrome » lues à l’envers (« emordnilap ») ?',
    answer: 'Le nom anglais des mots qui forment un autre mot à l’envers',
    wrongs: ['Un ancien plat hongrois', 'Une insulte du XIIIe siècle', 'Le nom d’un fromage grec'],
    start: 'Lire « palindrome » à l’envers donne « emordnilap » :',
    end: 'le vrai nom des mots réversibles comme « trac » et « cart » !',
    note: 'Bonus linguistique WTF.',
    difficulty: 'moyen',
  },
];

interface EverydayMysteryPair {
  question: string;
  shortAnswer: string;
  note: string;
  difficulty?: 'facile' | 'moyen';
}

const EVERYDAY_MYSTERY_PAIRS: EverydayMysteryPair[] = [
  { question: 'Pourquoi les girafes ont-elles un si long cou ?', shortAnswer: 'Atteindre les acacias et combats de cou entre mâles', note: 'Toujours 7 vertèbres comme nous.' },
  { question: 'Pourquoi les moutons ne rétrécissent-ils pas sous la pluie ?', shortAnswer: 'La lanoline imperméable et l’eau froide sans essorage', note: 'Pas de feutrage à chaud.' },
  { question: 'Pourquoi roule-t-on à droite en Belgique ?', shortAnswer: 'Napoléon a imposé la droite (cochers à gauche, fouet à droite)', note: 'Contre l’ancien usage médiéval.' },
  { question: 'Pourquoi les escaliers des châteaux tournent-ils serrés à droite ?', shortAnswer: 'Bloquer le bras droit armé des assaillants contre le pilier', note: 'Avantage au défenseur.' },
  { question: 'Pourquoi les meurtrières sont-elles longues et fines ?', shortAnswer: 'Tirer avec un large angle dedans tout en bloquant les flèches', note: 'Mince dehors, évasée dedans.' },
  { question: 'Pourquoi change-t-on encore d’heure été/hiver ?', shortAnswer: 'Économiser l’éclairage du soir depuis la crise pétrolière de 1973', note: 'Gain minime avec les LED.' },
  { question: 'Pourquoi les poules n’ont-elles pas de bras ?', shortAnswer: 'Leurs membres antérieurs ont évolué en ailes chez les oiseaux', note: 'Mêmes os transformés.' },
  { question: 'Pourquoi le dodo a-t-il disparu si vite ?', shortAnswer: 'Aucune peur de l’homme et œufs dévorés par les rats importés', note: 'Éteint vers 1681.' },
  { question: 'Pourquoi nos doigts fripent-ils dans le bain ?', shortAnswer: 'Réflexe nerveux créant des rainures anti-dérapantes sous l’eau', note: 'Effet pneu pluie.' },
  { question: 'Pourquoi la pizza ronde arrive dans une boîte carrée ?', shortAnswer: 'Carton plat rapide à plier et coins libres pour saisir la part', note: 'Efficacité logistique.' },
  { question: 'Pourquoi nos claviers sont en AZERTY / QWERTY ?', shortAnswer: 'Éviter que les marteaux des vieilles machines à écrire se bloquent', note: 'Héritage mécanique de 1873.' },
  { question: 'Pourquoi les glaçons flottent-ils dans l’eau ?', shortAnswer: 'La glace forme un cristal avec des vides qui la rend moins dense', note: 'Sauve les lacs en hiver.' },
  { question: 'Pourquoi le bâillement est-il si contagieux ?', shortAnswer: 'Neurones miroirs d’empathie pour synchroniser le groupe', note: 'Même en lisant ce mot !' },
  { question: 'Pourquoi nos veines paraissent bleues si le sang est rouge ?', shortAnswer: 'La peau absorbe le rouge et réfléchit le bleu en surface', note: 'Le sang n’est jamais bleu.' },
  { question: 'Pourquoi les horloges tournent-elles dans ce sens ?', shortAnswer: 'Elles copient l’ombre du cadran solaire dans l’hémisphère Nord', note: 'Inversé au sud !' },
  { question: 'Pourquoi la super-colle ne colle pas dans son tube ?', shortAnswer: 'Sans air ni évaporation du solvant, le durcissement ne démarre pas', note: 'Laisse ouvert pour voir !' },
  { question: 'Pourquoi les flamants roses sont-ils roses ?', shortAnswer: 'Pigments caroténoïdes des crevettes et algues avalées', note: 'Ils naissent blancs-gris.' },
  { question: 'Pourquoi l’oignon fait-il pleurer à la découpe ?', shortAnswer: 'Un gaz soufré forme un léger acide sur les larmes', note: 'Moins fort s’il sort du frigo.' },
  { question: 'Pourquoi entend-on « la mer » dans un coquillage ?', shortAnswer: 'Sa cavité résonne et amplifie les bruits ambiants de la pièce', note: 'Identique dans un mug vide.' },
  { question: 'Pourquoi les hublots d’avion ont un minuscule trou ?', shortAnswer: 'Équilibrer la pression entre les vitres et éviter la buée', note: 'Le « bleed hole ».' },
  { question: 'Pourquoi les boutons des chemises femmes sont à gauche ?', shortAnswer: 'Héritage des servantes qui boutonnaient les dames face à elles', note: 'Les hommes s’habillaient seuls.' },
  { question: 'Pourquoi la tartine tombe presque toujours côté beurre ?', shortAnswer: 'La hauteur d’une table (~75 cm) donne juste le temps d’un demi-tour', note: 'Pure physique !' },
  { question: 'Pourquoi est-il impossible de se chatouiller soi-même ?', shortAnswer: 'Le cervelet anticipe ton geste et coupe l’effet de surprise', note: 'Impossible de se surprendre.' },
  { question: 'Pourquoi la banane est-elle courbée ?', shortAnswer: 'Elle pousse vers le bas puis remonte chercher le soleil', note: 'Géotropisme négatif.' },
  { question: 'Pourquoi les pigeons hochent la tête en marchant ?', shortAnswer: 'Garder leur vue stable fixe entre chaque pas en avant', note: 'Le corps rattrape la tête.' },
  { question: 'Pourquoi l’aluminium a une face brillante et une mate ?', shortAnswer: 'Deux feuilles passent ensemble au laminoir face contre face', note: 'Aucune différence en cuisine.' },
  { question: 'Pourquoi le ciel est bleu mais les nuages blancs ?', shortAnswer: 'L’air diffuse le bleu ; les gouttes des nuages diffusent toutes les couleurs', note: 'Toutes les couleurs = blanc.' },
  { question: 'Pourquoi un miroir inverse gauche/droite mais pas haut/bas ?', shortAnswer: 'Il inverse uniquement la profondeur (l’axe avant-arrière face à toi)', note: 'C’est toi qui te tournes en pensée.' },
  { question: 'Pourquoi dit-on « Allô » au téléphone ?', shortAnswer: 'Thomas Edison a imposé « Hallo » face au « Ahoy ! » de Graham Bell', note: 'On a frôlé le cri de pirate.' },
  { question: 'Pourquoi des chaussettes disparaissent-elles au lavage ?', shortAnswer: 'Elles glissent entre le tambour et le joint gris du hublot', note: 'Vérifie sous le caoutchouc !' },
  { question: 'Pourquoi les ongles des mains poussent plus vite qu’aux pieds ?', shortAnswer: 'Meilleure circulation sanguine et micro-chocs fréquents', note: 'Encore plus vite à droite.' },
  { question: 'Pourquoi les zèbres ont-ils des rayures ?', shortAnswer: 'Perturber la vue et l’atterrissage des mouches tsé-tsé et taons', note: 'Anti-piqûres naturel.' },
  { question: 'Pourquoi le poivre fait-il éternuer ?', shortAnswer: 'La pipérine irrite les terminaisons nerveuses nasales', note: 'Expulsion réflexe immédiate.' },
  { question: 'Pourquoi la mer est-elle salée mais pas les rivières ?', shortAnswer: 'Seule l’eau pure s’évapore des océans, y laissant concentrer les sels', note: 'Accumulé sur des milliards d’années.' },
  { question: 'Pourquoi les astronautes grandissent-ils en orbite ?', shortAnswer: 'Sans gravité, les disques entre leurs vertèbres se détendent', note: '+3 à 5 cm temporaires.' },
  { question: 'Pourquoi les éléphants sont-ils incapables de sauter ?', shortAnswer: 'Poids colossal et pattes droites sans ressort qui casseraient', note: 'Toujours un pied au sol.' },
  { question: 'Pourquoi les chiens tournent-ils en rond avant de dormir ?', shortAnswer: 'Réflexe de loup pour tasser l’herbe et chasser d’éventuels intrus', note: 'Même sur un plaid Ikea.' },
  { question: 'Pourquoi le soleil brunit la peau mais éclaircit les cheveux ?', shortAnswer: 'La peau fabrique de la mélanine ; les UV détruisent le pigment du cheveu mort', note: 'Deux réactions opposées.', difficulty: 'moyen' },
  { question: 'Pourquoi met-on de l’air dans les paquets de chips ?', shortAnswer: 'De l’azote protecteur contre l’écrasement et le rancissement', note: 'Anti-miettes et anti-oxydation.' },
  { question: 'Pourquoi nos oreilles paraissent grandir toute la vie ?', shortAnswer: 'Le cartilage souple s’étire doucement sous la gravité', note: '~0,2 mm par an.' },
  { question: 'Pourquoi l’Emmental a-t-il des trous ?', shortAnswer: 'Des bactéries dégagent du CO2 piégé pendant l’affinage', note: 'Pâte souple = beaux yeux ronds.' },
  { question: 'Pourquoi les feux stop sont-ils rouges ?', shortAnswer: 'Sa grande longueur d’onde reste visible de loin et dans le brouillard', note: 'Norme ferroviaire puis routière.' },
  { question: 'Pourquoi nos articulations font-elles « crac » ?', shortAnswer: 'Formation et éclatement d’une micro-bulle de gaz dans la synovie', note: 'Ne donne pas d’arthrose.' },
  { question: 'Pourquoi le pop-corn éclate-t-il à la poêle ?', shortAnswer: 'La vapeur d’eau piégée sous la coque dure fait exploser l’amidon', note: 'Mini cocotte-minute.' },
  { question: 'Pourquoi un glaçon colle-t-il aux doigts mouillés ?', shortAnswer: 'L’humidité de la peau gèle instantanément à la surface glacée', note: 'Ne jamais lécher un poteau gelé !' },
  { question: 'Pourquoi les chats pétrissent-ils leur plaid ?', shortAnswer: 'Réflexe de chaton qui massait sa mère pour avoir du lait', note: 'Signe de bien-être.' },
  { question: 'Pourquoi les oiseaux ont-ils des fientes blanches ?', shortAnswer: 'Ils évacuent l’acide urique blanc avec les selles par un orifice unique', note: 'Le cloaque.', difficulty: 'moyen' },
  { question: 'Pourquoi a-t-on envie de pisser quand il fait très froid ?', shortAnswer: 'Le corps resserre les vaisseaux des membres et les reins filtrent plus vite', note: 'Diurèse du froid.', difficulty: 'moyen' },
  { question: 'Pourquoi avons-nous des sourcils ?', shortAnswer: 'Dévier la sueur et la pluie loin des yeux tout en servant nos expressions', note: 'Gouttières intégrées.' },
  { question: 'Pourquoi met-on des miroirs dans les vieux ascenseurs ?', shortAnswer: 'Occuper l’esprit des gens pour faire paraître l’attente plus courte', note: 'Astuce psychologique.' },
  { question: 'Pourquoi la bière mousse quand on tape sur le goulot ?', shortAnswer: 'L’onde de choc crée des micro-bulles qui libèrent tout le CO2 d’un coup', note: 'Vieux piège de comptoir.' },
];

const TRUE_WTF_STATEMENTS: string[] = [
  'Les bananes sont légèrement radioactives à cause de leur potassium-40.',
  'Les requins existaient sur Terre avant les arbres et les anneaux de Saturne.',
  'Une pieuvre possède trois cœurs et neuf cerveaux.',
  'Le miel retrouvé dans des tombes égyptiennes vieilles de 3 000 ans reste comestible.',
  'Le briquet a été inventé en 1823, quelques années avant les allumettes à friction.',
  'Cléopâtre a vécu plus proche de l’iPhone que de la grande pyramide de Gizeh.',
  'Sur Vénus, une journée dure plus longtemps qu’une année entière.',
  'Un nuage cumulus moyen pèse environ 500 tonnes, soit autant que 100 éléphants.',
  'Les wombats font des crottes cubiques pour qu’elles ne roulent pas.',
  'Les empreintes digitales du koala ressemblent tellement aux nôtres qu’elles peuvent tromper un expert.',
  'L’université d’Oxford est plus ancienne de 200 ans que l’Empire aztèque.',
  'Le cœur d’une baleine bleue est grand comme une petite voiture et bat 8 à 10 fois par minute.',
  'Les loutres de mer se tiennent la main en dormant pour ne pas dériver.',
  'Un jeu de 52 cartes offre plus de combinaisons qu’il n’y a d’atomes sur Terre.',
  'Les girafes n’ont que 7 vertèbres dans leur cou, autant qu’un humain.',
  'Les chauves-souris tournent presque toujours à gauche en sortant d’une grotte.',
  'La tour Eiffel grandit d’environ 15 cm l’été sous l’effet de la chaleur.',
  'Le citron contient plus de sucre que la fraise à poids égal.',
  'Les vaches ont des meilleures amies dans le troupeau et stressent quand on les sépare.',
  'Les bébés naissent avec environ 300 os qui fusionnent ensuite vers 206 os adultes.',
  'Le cri du pygargue américain au cinéma est presque toujours doublé par une buse.',
  'La ville de Bruges possède un pipeline souterrain qui transporte de la bière sous les pavés.',
];

const MYTH_WTF_STATEMENTS: string[] = [
  'Le « coin-coin » du canard est le seul cri animal incapable de produire un écho.',
  'L’être humain n’utilise en moyenne que 10 % de son cerveau.',
  'Se raser les poils ou cheveux les fait repousser deux fois plus épais et foncés.',
  'La Grande Muraille de Chine est visible à l’œil nu depuis la Lune.',
  'Un chewing-gum avalé met sept années entières à être digéré.',
  'La mémoire d’un poisson rouge s’efface complètement toutes les trois secondes.',
  'Napoléon Bonaparte était minuscule et mesurait à peine 1,48 mètre.',
  'Les autruches enfouissent la tête dans le sable dès qu’un prédateur approche.',
  'La foudre ne frappe jamais deux fois exactement le même bâtiment.',
  'Le taureau charge parce qu’il déteste spécifiquement la couleur rouge.',
  'Réveiller un somnambule provoque presque toujours un arrêt cardiaque.',
  'Les chauves-souris sont biologiquement aveugles et sans yeux fonctionnels.',
  'Les caméléons changent de couleur principalement pour copier le décor exact.',
  'Les ongles et cheveux continuent de pousser plusieurs semaines après la mort.',
  'Se baigner moins de deux heures après manger provoque forcément une hydrocution.',
  'Une cuillère en argent dans le goulot du champagne garde les bulles huit jours.',
  'Toucher un oisillon tombé du nid pousse sa mère à l’abandonner à cause de l’odeur.',
  'L’alcool réchauffe vraiment la température interne quand il gèle dehors.',
  'L’eau du lavabo tourne toujours en sens inverse selon l’hémisphère.',
  'Mettre de l’huile dans l’eau bouillante empêche les pâtes de coller après égouttage.',
  'Les tournesols adultes pivotent de 180° chaque jour pour suivre le soleil.',
  'La langue est divisée en quatre zones strictes réservées à une saveur chacune.',
];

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
  while (chosen.length < count && guard < poolLength * 12) {
    guard++;
    const idx = Math.floor(rng() * poolLength);
    if (idx !== forbiddenIndex && !chosen.includes(idx)) {
      chosen.push(idx);
    }
  }
  return chosen;
}

export function generateQuestionsWtfQuestions(): Question[] {
  const out: Question[] = [];
  let seq = 1;

  for (const item of CURATED_WTF_QUESTIONS) {
    if (new Set(item.options).size !== 4) continue;
    out.push({
      ...item,
      id: `wtf-curated-${seq++}`,
      category: 'questions_wtf',
    });
  }

  const rng = createSeededRng(20261204);

  // 1. Direct Everyday WTF Questions -> Surprising Chutes (~1,350 questions)
  const seenEver = new Set<string>();
  let cEver = 0;
  let guard = 0;
  while (cEver < 1350 && guard < 45000) {
    guard++;
    const tIdx = Math.floor(rng() * EVERYDAY_MYSTERY_PAIRS.length);
    const target = EVERYDAY_MYSTERY_PAIRS[tIdx];
    const others = pickDistinctIndices(rng, EVERYDAY_MYSTERY_PAIRS.length, 3, tIdx);
    if (others.length < 3) continue;
    const opts: [string, string, string, string] = [
      target.shortAnswer,
      EVERYDAY_MYSTERY_PAIRS[others[0]].shortAnswer,
      EVERYDAY_MYSTERY_PAIRS[others[1]].shortAnswer,
      EVERYDAY_MYSTERY_PAIRS[others[2]].shortAnswer,
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${tIdx}|${others.slice().sort().join(',')}`;
    if (seenEver.has(key)) continue;
    seenEver.add(key);
    cEver++;
    out.push({
      id: `wtf-ever-${seq++}`,
      category: 'questions_wtf',
      subType: 'wtf-everyday',
      theme: 'Mystères WTF du quotidien',
      difficulty: target.difficulty ?? (cEver % 3 === 0 ? 'moyen' : 'facile'),
      prompt: target.question,
      options: opts,
      correctIndex: 0,
      punchline: `${target.shortAnswer} (${target.note})`,
    });
  }

  // 2. Direct, clue-free Linguistic WTF questions (18 crisp direct questions)
  for (let i = 0; i < WORD_PARADOX_DATA.length; i++) {
    const target = WORD_PARADOX_DATA[i];
    const opts: [string, string, string, string] = [
      target.answer,
      target.wrongs[0],
      target.wrongs[1],
      target.wrongs[2],
    ];
    if (new Set(opts).size !== 4) continue;
    out.push({
      id: `wtf-word-${seq++}`,
      category: 'questions_wtf',
      subType: 'wtf-langue',
      theme: 'Langue & Pièges WTF',
      difficulty: target.difficulty ?? 'moyen',
      prompt: target.directPrompt,
      options: opts,
      correctIndex: 0,
      punchline: `${target.answer} — ${target.note}`,
    });
  }

  // 3. Paradox Sentence Completions (~950 questions)
  const seenComp = new Set<string>();
  let cComp = 0;
  guard = 0;
  while (cComp < 950 && guard < 35000) {
    guard++;
    const tIdx = Math.floor(rng() * WORD_PARADOX_DATA.length);
    const target = WORD_PARADOX_DATA[tIdx];
    const others = pickDistinctIndices(rng, WORD_PARADOX_DATA.length, 3, tIdx);
    if (others.length < 3) continue;
    const opts: [string, string, string, string] = [
      target.end,
      WORD_PARADOX_DATA[others[0]].end,
      WORD_PARADOX_DATA[others[1]].end,
      WORD_PARADOX_DATA[others[2]].end,
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${tIdx}|${others.slice().sort().join(',')}`;
    if (seenComp.has(key)) continue;
    seenComp.add(key);
    cComp++;
    out.push({
      id: `wtf-comp-${seq++}`,
      category: 'questions_wtf',
      subType: 'wtf-word-complete',
      theme: 'Paradoxes WTF à compléter',
      difficulty: cComp % 2 === 0 ? 'moyen' : 'facile',
      prompt: `Complète : « ${target.start}... »`,
      options: opts,
      correctIndex: 0,
      punchline: `${target.start} ${target.end} (${target.note})`,
    });
  }

  // 4. Spot TRUE WTF fact among 3 credible urban myths (~600 questions)
  const seenTrue = new Set<string>();
  let cTrue = 0;
  guard = 0;
  while (cTrue < 600 && guard < 25000) {
    guard++;
    const tIdx = Math.floor(rng() * TRUE_WTF_STATEMENTS.length);
    const fIdx = pickDistinctIndices(rng, MYTH_WTF_STATEMENTS.length, 3);
    if (fIdx.length < 3) continue;
    const key = `${tIdx}|${fIdx.slice().sort().join(',')}`;
    if (seenTrue.has(key)) continue;
    const opts: [string, string, string, string] = [
      TRUE_WTF_STATEMENTS[tIdx],
      MYTH_WTF_STATEMENTS[fIdx[0]],
      MYTH_WTF_STATEMENTS[fIdx[1]],
      MYTH_WTF_STATEMENTS[fIdx[2]],
    ];
    if (new Set(opts).size !== 4) continue;
    seenTrue.add(key);
    cTrue++;
    out.push({
      id: `wtf-true-${seq++}`,
      category: 'questions_wtf',
      subType: 'wtf-find-true',
      theme: 'Vrai WTF vs Idées reçues',
      difficulty: cTrue % 2 === 0 ? 'moyen' : 'facile',
      prompt: 'Lequel de ces 4 trucs improbables est 100 % VRAI ?',
      options: opts,
      correctIndex: 0,
      punchline: `100 % véridique : ${TRUE_WTF_STATEMENTS[tIdx]}`,
    });
  }

  // 5. Spot FALSE urban myth among 3 true WTF facts (~600 questions)
  const seenMyth = new Set<string>();
  let cMyth = 0;
  guard = 0;
  while (cMyth < 600 && guard < 25000) {
    guard++;
    const mIdx = Math.floor(rng() * MYTH_WTF_STATEMENTS.length);
    const tIdx = pickDistinctIndices(rng, TRUE_WTF_STATEMENTS.length, 3);
    if (tIdx.length < 3) continue;
    const key = `${mIdx}|${tIdx.slice().sort().join(',')}`;
    if (seenMyth.has(key)) continue;
    const opts: [string, string, string, string] = [
      MYTH_WTF_STATEMENTS[mIdx],
      TRUE_WTF_STATEMENTS[tIdx[0]],
      TRUE_WTF_STATEMENTS[tIdx[1]],
      TRUE_WTF_STATEMENTS[tIdx[2]],
    ];
    if (new Set(opts).size !== 4) continue;
    seenMyth.add(key);
    cMyth++;
    out.push({
      id: `wtf-myth-${seq++}`,
      category: 'questions_wtf',
      subType: 'wtf-find-myth',
      theme: 'Idées reçues · Piège WTF',
      difficulty: 'moyen',
      prompt: 'Laquelle de ces 4 affirmations populaires est FAUSSE ?',
      options: opts,
      correctIndex: 0,
      punchline: `L’intox était bien : « ${MYTH_WTF_STATEMENTS[mIdx]} » !`,
    });
  }

  // 6. Vrai ou Faux WTF (unique, clue-free)
  for (let i = 0; i < TRUE_WTF_STATEMENTS.length; i++) {
    const stmt = TRUE_WTF_STATEMENTS[i];
    out.push({
      id: `wtf-vf-t-${seq++}`,
      category: 'questions_wtf',
      subType: 'wtf-vf',
      theme: 'WTF · Vrai ou Faux ?',
      difficulty: i % 3 === 0 ? 'facile' : 'moyen',
      prompt: `Vrai ou Faux : ${stmt}`,
      options: ['Vrai', 'Faux'],
      correctIndex: 0,
      punchline: `Vrai ! ${stmt}`,
    });
  }

  for (let i = 0; i < MYTH_WTF_STATEMENTS.length; i++) {
    const stmt = MYTH_WTF_STATEMENTS[i];
    out.push({
      id: `wtf-vf-f-${seq++}`,
      category: 'questions_wtf',
      subType: 'wtf-vf',
      theme: 'WTF · Vrai ou Faux ?',
      difficulty: i % 3 === 0 ? 'moyen' : i % 3 === 1 ? 'facile' : 'difficile',
      prompt: `Vrai ou Faux : ${stmt}`,
      options: ['Vrai', 'Faux'],
      correctIndex: 1,
      punchline: `Faux ! C’est un pur mythe : « ${stmt} »`,
    });
  }

  // 7. Binary WTF duels
  const binaryWtfQuestions: Array<Omit<Question, 'id' | 'category'>> = [
    {
      subType: 'wtf-binary',
      theme: 'WTF · Duel binaire',
      difficulty: 'moyen',
      prompt: 'Qui a la plus grande superficie totale ?',
      options: ['La Russie', 'Pluton'],
      correctIndex: 0,
      punchline: 'La Russie (~17,1 millions km²) est plus vaste que toute la planète naine Pluton (~16,6 millions km²) !',
    },
    {
      subType: 'wtf-binary',
      theme: 'WTF · Duel binaire',
      difficulty: 'facile',
      prompt: 'À poids égal, qui contient le plus de sucre ?',
      options: ['Le citron', 'La fraise'],
      correctIndex: 0,
      punchline: 'Le citron contient souvent plus de sucre que la fraise, mais son acidité le masque complètement !',
    },
    {
      subType: 'wtf-binary',
      theme: 'WTF · Duel binaire',
      difficulty: 'moyen',
      prompt: 'Lequel a été inventé EN PREMIER ?',
      options: ['Le briquet', 'Les allumettes à friction'],
      correctIndex: 0,
      punchline: 'Döbereiner a inventé le briquet en 1823, trois ans avant les allumettes modernes de John Walker (1826) !',
    },
    {
      subType: 'wtf-binary',
      theme: 'WTF · Duel binaire',
      difficulty: 'moyen',
      prompt: 'Qu’y a-t-il en plus grand nombre ?',
      options: ['Des arbres sur Terre', 'Des étoiles dans la Voie lactée'],
      correctIndex: 0,
      punchline: 'Environ 3 000 milliards d’arbres sur Terre contre 100 à 400 milliards d’étoiles dans notre galaxie !',
    },
    {
      subType: 'wtf-binary',
      theme: 'WTF · Duel binaire',
      difficulty: 'facile',
      prompt: 'De la pluie, un mouton mouillé rétrécit-il comme un pull en laine ?',
      options: ['Oui', 'Non'],
      correctIndex: 1,
      punchline: 'Sa lanoline naturelle et l’eau froide sans essorage empêchent la laine de feutrer !',
    },
    {
      subType: 'wtf-binary',
      theme: 'WTF · Duel binaire',
      difficulty: 'facile',
      prompt: 'Peut-on vraiment se chatouiller soi-même et éclater de rire ?',
      options: ['Oui', 'Non'],
      correctIndex: 1,
      punchline: 'Ton cervelet anticipe ton propre mouvement et coupe l’effet de surprise !',
    },
    {
      subType: 'wtf-binary',
      theme: 'WTF · Duel binaire',
      difficulty: 'moyen',
      prompt: 'L’université d’Oxford ou l’Empire aztèque : qui est né EN PREMIER ?',
      options: ['L’université d’Oxford', 'L’Empire aztèque'],
      correctIndex: 0,
      punchline: 'On enseignait déjà à Oxford vers 1096, plus de 300 ans avant la fondation de Tenochtitlan !',
    },
    {
      subType: 'wtf-binary',
      theme: 'WTF · Duel binaire',
      difficulty: 'moyen',
      prompt: 'Un cheval est-il biologiquement capable de vomir ?',
      options: ['Oui', 'Non'],
      correctIndex: 1,
      punchline: 'Sa valve œsophagienne est trop puissante : un cheval ne peut pas vomir !',
    },
    {
      subType: 'wtf-binary',
      theme: 'WTF · Duel binaire',
      difficulty: 'difficile',
      prompt: 'La face brillante et la face mate du papier alu : y a-t-il une différence de cuisson ?',
      options: ['Oui', 'Non'],
      correctIndex: 1,
      punchline: 'Aucune différence ! L’aspect vient simplement du passage par paires dans le laminoir.',
    },
    {
      subType: 'wtf-binary',
      theme: 'WTF · Duel binaire',
      difficulty: 'facile',
      prompt: 'Les boutons d’une chemise homme sont-ils à droite ou à gauche ?',
      options: ['À droite', 'À gauche'],
      correctIndex: 0,
      punchline: 'À droite pour les hommes, à gauche pour les femmes !',
    },
    {
      subType: 'wtf-binary',
      theme: 'WTF · Duel binaire',
      difficulty: 'moyen',
      prompt: 'En quelle position compte-t-on le plus d’os ?',
      options: ['À la naissance', 'À l’âge adulte'],
      correctIndex: 0,
      punchline: 'Environ 300 os à la naissance contre 206 une fois soudés à l’âge adulte !',
    },
    {
      subType: 'wtf-binary',
      theme: 'WTF · Duel binaire',
      difficulty: 'difficile',
      prompt: 'Entre les requins et les anneaux de Saturne, qui existait EN PREMIER ?',
      options: ['Les requins', 'Les anneaux de Saturne'],
      correctIndex: 0,
      punchline: 'Les requins nagent depuis ~400 millions d’années ; les anneaux de Saturne seraient bien plus jeunes (~100 M d’années) !',
    },
  ];

  for (const bq of binaryWtfQuestions) {
    out.push({
      id: `wtf-bin-${seq++}`,
      category: 'questions_wtf',
      ...bq,
    });
  }

  return out;
}
