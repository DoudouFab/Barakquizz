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

const ELEMENTS = [
  { symbol: 'H', name: 'Hydrogène', note: 'Élément n°1 de l’univers, carburant des étoiles.' },
  { symbol: 'He', name: 'Hélium', note: 'Donne une voix de canard quand on en respire (à éviter en conduisant).' },
  { symbol: 'Li', name: 'Lithium', note: 'Indispensable aux batteries de vos téléphones.' },
  { symbol: 'C', name: 'Carbone', note: 'Base de la vie… et des diamants !' },
  { symbol: 'N', name: 'Azote', note: 'Représente environ 78 % de l’air que l’on respire.' },
  { symbol: 'O', name: 'Oxygène', note: 'Environ 21 % de l’atmosphère terrestre.' },
  { symbol: 'Ne', name: 'Néon', note: 'Gaz rare célèbre pour les enseignes lumineuses.' },
  { symbol: 'Na', name: 'Sodium', note: 'Du latin « Natrium », présent dans le sel de table.' },
  { symbol: 'Mg', name: 'Magnésium', note: 'Idéal contre les crampes et la fatigue.' },
  { symbol: 'Al', name: 'Aluminium', note: 'Métal léger utilisé dans les canettes et avions.' },
  { symbol: 'Si', name: 'Silicium', note: 'Le roi des puces électroniques (Silicon Valley).' },
  { symbol: 'P', name: 'Phosphore', note: 'Utilisé jadis pour les allumettes.' },
  { symbol: 'S', name: 'Soufre', note: 'Reconnaissable à son odeur d’œuf pourri près des volcans.' },
  { symbol: 'Cl', name: 'Chlore', note: 'Bien connu des habitués de la piscine municipale.' },
  { symbol: 'K', name: 'Potassium', note: 'Du latin « Kalium », abondant dans la banane.' },
  { symbol: 'Ca', name: 'Calcium', note: 'Essentiel pour la solidité des os.' },
  { symbol: 'Fe', name: 'Fer', note: 'Du latin « Ferrum », donne sa couleur rouge au sang.' },
  { symbol: 'Cu', name: 'Cuivre', note: 'Métal rougeâtre des câbles électriques et alambics.' },
  { symbol: 'Zn', name: 'Zinc', note: 'Donne leur nom aux comptoirs de bistrot parisiens !' },
  { symbol: 'Ag', name: 'Argent', note: 'Du latin « Argentum », meilleur conducteur électrique.' },
  { symbol: 'Sn', name: 'Étain', note: 'Du latin « Stannum », allié au cuivre pour faire du bronze.' },
  { symbol: 'I', name: 'Iode', note: 'Abondant dans les algues et fruits de mer.' },
  { symbol: 'Pt', name: 'Platine', note: 'Métal précieux encore plus rare que l’or.' },
  { symbol: 'Au', name: 'Or', note: 'Du latin « Aurum », métal inaltérable par excellence.' },
  { symbol: 'Hg', name: 'Mercure', note: 'Du latin « Hydrargyrum », seul métal liquide à température ambiante.' },
  { symbol: 'Pb', name: 'Plomb', note: 'Du latin « Plumbum » (qui a donné « plombier »).' },
  { symbol: 'U', name: 'Uranium', note: 'Nommé d’après la planète Uranus.' },
];

const INVENTIONS = [
  { what: 'l’imprimerie à caractères mobiles en Europe', who: 'Johannes Gutenberg', when: 'vers 1450' },
  { what: 'le vaccin contre la rage', who: 'Louis Pasteur', when: 'en 1885' },
  { what: 'le téléphone', who: 'Alexander Graham Bell', when: 'en 1876' },
  { what: 'le cinématographe', who: 'les frères Lumière', when: 'en 1895' },
  { what: 'la pénicilline', who: 'Alexander Fleming', when: 'en 1928' },
  { what: 'le World Wide Web (HTML/HTTP)', who: 'Tim Berners-Lee', when: 'en 1989' },
  { what: 'la dynamite', who: 'Alfred Nobel', when: 'en 1867' },
  { what: 'le stéthoscope', who: 'René Laennec', when: 'en 1816' },
  { what: 'la pasteurisation', who: 'Louis Pasteur', when: 'au XIXe siècle' },
  { what: 'le braille', who: 'Louis Braille', when: 'en 1824' },
  { what: 'le parachute (premier saut testé)', who: 'Louis-Sébastien Lenormand', when: 'en 1783' },
  { what: 'la montgolfière', who: 'les frères Montgolfier', when: 'en 1783' },
  { what: 'le paratonnerre', who: 'Benjamin Franklin', when: 'en 1752' },
  { what: 'la pile électrique', who: 'Alessandro Volta', when: 'en 1800' },
  { what: 'la radioactivité (découverte avec Pierre Curie)', who: 'Marie Curie', when: 'fin XIXe siècle' },
  { what: 'le stylo à bille moderne', who: 'László Bíró', when: 'en 1938' },
  { what: 'la carte à puce', who: 'Roland Moreno', when: 'en 1974' },
  { what: 'le moteur Diesel', who: 'Rudolf Diesel', when: 'en 1893' },
  { what: 'la télévision mécanique', who: 'John Logie Baird', when: 'en 1926' },
  { what: 'le télescope réflecteur', who: 'Isaac Newton', when: 'en 1668' },
  { what: 'le vaccin contre la variole', who: 'Edward Jenner', when: 'en 1796' },
  { what: 'le moteur à courant alternatif polyphasé', who: 'Nikola Tesla', when: 'fin XIXe siècle' },
  { what: 'le morse (code télégraphique)', who: 'Samuel Morse', when: 'en 1837' },
  { what: 'la théorie de la relativité', who: 'Albert Einstein', when: 'en 1905 / 1915' },
  { what: 'le langage informatique Ada (premier programme)', who: 'Ada Lovelace', when: 'en 1843' },
];

const HISTORY_EVENTS = [
  { event: 'le sacre de Charlemagne comme empereur', date: '800', note: 'Le jour de Noël à Rome (Charlemagne était étroitement lié à Liège et Aix-la-Chapelle).' },
  { event: 'la bataille des Éperons d’or à Courtrai', date: '1302', note: 'Victoire des milices flamandes face à la chevalerie royale française.' },
  { event: 'la bataille de Waterloo (défaite de Napoléon)', date: '1815', note: 'Le 18 juin 1815, au sud de Bruxelles.' },
  { event: 'la Révolution belge et la proclamation d’indépendance de la Belgique', date: '1830', note: 'Suivie du serment de Léopold Ier le 21 juillet 1831.' },
  { event: 'la découverte de l’Amérique par Christophe Colomb', date: '1492', note: 'Alors qu’il cherchait la route des Indes.' },
  { event: 'le premier pas de l’Homme sur la Lune (Neil Armstrong)', date: '1969', note: 'Le 21 juillet 1969 — pile le jour de la Fête nationale belge !' },
  { event: 'la chute du mur de Berlin', date: '1989', note: 'Dans la nuit du 9 novembre 1989.' },
  { event: 'l’armistice de la Première Guerre mondiale', date: '1918', note: 'Le 11 novembre 1918 à 11h.' },
  { event: 'le débarquement allié en Normandie (D-Day)', date: '1944', note: 'Le 6 juin 1944.' },
  { event: 'le droit de vote accordé à toutes les femmes belges aux législatives', date: '1948', note: 'Loi votée le 27 mars 1948.' },
  { event: 'l’entrée en vigueur des billets et pièces en euro', date: '2002', note: 'Le 1er janvier 2002, adieu le franc belge !' },
  { event: 'l’Exposition universelle de Bruxelles (Expo 58) et l’Atomium', date: '1958', note: 'Symbole éternel de Bruxelles et de l’après-guerre.' },
  { event: 'la signature du Traité de Rome fondant la CEE (dont la Belgique est fondatrice)', date: '1957', note: 'Signé par la Belgique, la France, l’Italie, l’Allemagne, les Pays-Bas et le Luxembourg.' },
  { event: 'l’inauguration du premier chemin de fer d’Europe continentale (Bruxelles–Malines)', date: '1835', note: 'Le 5 mai 1835 : la Belgique était pionnière du rail sur le continent !' },
  { event: 'le couronnement de Napoléon Ier à Notre-Dame', date: '1804', note: 'Immortalisé par le célèbre tableau de Jacques-Louis David.' },
  { event: 'l’ouverture du tunnel sous la Manche', date: '1994', note: 'Reliant le continent au Royaume-Uni.' },
  { event: 'la révolution russe d’Octobre', date: '1917', note: 'En novembre selon notre calendrier grégorien !' },
  { event: 'la sortie du premier iPhone', date: '2007', note: 'Présenté par Steve Jobs en janvier 2007.' },
  { event: 'la création de la Région de Bruxelles-Capitale et fédéralisation officielle (révision)', date: '1989', note: 'La Belgique devient progressivement un État fédéral.' },
  { event: 'l’incendie de la cathédrale Notre-Dame de Paris', date: '2019', note: 'Le 15 avril 2019, avant sa superbe réouverture en décembre 2024.' },
];

const MONUMENTS = [
  { monument: 'le Colisée', city: 'Rome', country: 'Italie' },
  { monument: 'la Sagrada Família', city: 'Barcelone', country: 'Espagne' },
  { monument: 'l’Alhambra', city: 'Grenade', country: 'Espagne' },
  { monument: 'Big Ben (tour Elizabeth)', city: 'Londres', country: 'Royaume-Uni' },
  { monument: 'l’Acropole et le Parthénon', city: 'Athènes', country: 'Grèce' },
  { monument: 'la Porte de Brandebourg', city: 'Berlin', country: 'Allemagne' },
  { monument: 'l’Atomium', city: 'Bruxelles', country: 'Belgique' },
  { monument: 'le Taj Mahal', city: 'Agra', country: 'Inde' },
  { monument: 'Pétra (la cité rose)', city: 'Ma’an', country: 'Jordanie' },
  { monument: 'le Machu Picchu', city: 'région de Cusco', country: 'Pérou' },
  { monument: 'la Statue du Christ Rédempteur', city: 'Rio de Janeiro', country: 'Brésil' },
  { monument: 'l’Opéra aux voiles blanches', city: 'Sydney', country: 'Australie' },
  { monument: 'le Burj Khalifa', city: 'Dubaï', country: 'Émirats arabes unis' },
  { monument: 'Sainte-Sophie (Hagia Sophia)', city: 'Istanbul', country: 'Turquie' },
  { monument: 'la Porte de Menin (Menenpoort)', city: 'Ypres (Ieper)', country: 'Belgique' },
  { monument: 'la Montagne de Bueren (374 marches)', city: 'Liège', country: 'Belgique' },
  { monument: 'le Château des Comtes (Gravensteen)', city: 'Gand (Gent)', country: 'Belgique' },
  { monument: 'le Mémorial du Mardasson', city: 'Bastogne', country: 'Belgique' },
  { monument: 'le Plan incliné de Ronquières', city: 'Braine-le-Comte', country: 'Belgique' },
  { monument: 'l’Abbaye d’Orval', city: 'Florenville (Gaume)', country: 'Belgique' },
];

const FRENCH_LANGUAGE_TRAPS: Array<{
  prompt: string;
  answer: string;
  wrongs: [string, string, string];
  punchline: string;
}> = [
  {
    prompt: 'Quel est le genre grammatical correct du mot « tentacule » ?',
    answer: 'Masculin (un tentacule)',
    wrongs: ['Féminin (une tentacule)', 'Les deux sont acceptés', 'Invariable'],
    punchline: 'Eh oui ! On dit UN tentacule (comme UN pétale, UN haltère et UN testicule).',
  },
  {
    prompt: 'Quel est le genre grammatical exact du mot « après-midi » selon l’Académie française ?',
    answer: 'Masculin ou féminin (les deux sont corrects)',
    wrongs: ['Strictement masculin', 'Strictement féminin', 'Masculin au singulier, féminin au pluriel'],
    punchline: 'Un bon après-midi ou une bonne après-midi : personne n’a tort à la table !',
  },
  {
    prompt: 'Que signifie l’adjectif « pétri » dans « pétri de bonnes intentions » ?',
    answer: 'Rempli, imprégné',
    wrongs: ['Écrasé de fatigue', 'Paralysé de peur', 'Piégé par hasard'],
    punchline: 'Comme la pâte à pain pétrie de beurre !',
  },
  {
    prompt: 'Comment écrit-on correctement la locution « autant pour moi » (quand on reconnaît son erreur) ?',
    answer: '« Au temps pour moi » (et « autant pour moi » est toléré)',
    wrongs: ['Uniquement « Autant pour moi »', '« Ô temps pour moi »', '« Haut tant pour moi »'],
    punchline: 'À l’origine une expression militaire : on reprend le tempo (« au temps ! »).',
  },
  {
    prompt: 'Que signifie le mot français très chic « flagorneur » ?',
    answer: 'Qui flatte bassement pour obtenir quelque chose',
    wrongs: ['Qui sent mauvais après le sport', 'Qui conduit trop vite', 'Qui oublie toujours de payer sa tournée'],
    punchline: 'Synonyme de lèche-bottes, version Académie française.',
  },
  {
    prompt: 'Que désigne le mot « épitaphe » ?',
    answer: 'Une inscription gravée sur une pierre tombale',
    wrongs: ['Un chapeau de cardinal', 'Une figure de style poétique', 'Un os de la main'],
    punchline: 'À préparer avec humour dès maintenant : « Il a bien mangé, il a bien bu. »',
  },
  {
    prompt: 'Quel mot masculin devient féminin lorsqu’il passe au pluriel ?',
    answer: 'Amour, délice et orgue',
    wrongs: ['Chapeau, manteau et bureau', 'Table, chaise et armoire', 'Temps, vent et nuage'],
    punchline: 'Un grand amour, de folles amours ; un pur délice, des délices infinies ; un bel orgue, de grandes orgues !',
  },
  {
    prompt: 'Que signifie « couper la poire en deux » ?',
    answer: 'Faire un compromis équitable entre deux parties',
    wrongs: ['Partager le dessert sans couteau', 'Vexer quelqu’un au restaurant', 'Diviser l’addition par quatre'],
    punchline: 'Idéal quand personne n’est d’accord sur le choix de la pizza.',
  },
  {
    prompt: 'Que veut dire « avoir maille à partir avec quelqu’un » ?',
    answer: 'Avoir un différend ou une dispute avec quelqu’un',
    wrongs: ['Devoir lui prêter de la monnaie', 'Partir en vacances avec lui', 'Tricoter un pull ensemble'],
    punchline: 'La « maille » était jadis la plus petite pièce de monnaie, source d’embrouilles à partager !',
  },
  {
    prompt: 'Quel est le sens du mot « pusillanime » ?',
    answer: 'Peureux, qui manque de courage',
    wrongs: ['Très généreux', 'D’une taille gigantesque', 'Obsédé par la propreté'],
    punchline: 'Parfait pour taquiner celui qui hésite à goûter le piment extra-fort.',
  },
  {
    prompt: 'Que signifie l’expression « tomber dans les pommes » ?',
    answer: 'S’évanouir',
    wrongs: ['Avoir une chance incroyable', 'Glisser dans un verger', 'S’endormir devant la télé'],
    punchline: 'Viendrait de « tomber dans les pâmes » (se pâmer), transformé en pommes par jeu de mots.',
  },
  {
    prompt: 'Comment s’appelle un mot ou une phrase qui se lit indifféremment de gauche à droite et de droite à gauche (ex. KAYAK) ?',
    answer: 'Un palindrome',
    wrongs: ['Un oxymore', 'Une anaphore', 'Un pléonasme'],
    punchline: 'Exemple culte : « Élu par cette crapule » ou « Laval ».',
  },
  {
    prompt: 'Quelle figure de style consiste à associer deux mots contradictoires (ex. « une obscure clarté ») ?',
    answer: 'Un oxymore',
    wrongs: ['Une métaphore', 'Une hyperbole', 'Une litote'],
    punchline: 'Autre exemple célèbre : « Un silence assourdissant » ou « un apéro raisonnable ».',
  },
  {
    prompt: 'Que désigne un « nyctalope » ?',
    answer: 'Quelqu’un ou un animal capable de voir dans la pénombre',
    wrongs: ['Un collectionneur de timbres nocturnes', 'Un somnambule bavard', 'Un oiseau d’Australie'],
    punchline: '« Je savais bien que vous étiez nyctalope ! » (Réplique célèbre du Donjon de Naheulbeuk).',
  },
  {
    prompt: 'Que signifie le verbe « procrastiner » ?',
    answer: 'Remettre systématiquement au lendemain',
    wrongs: ['Cuisiner trop vite', 'Parler en dormant', 'Vérifier trois fois si la porte est fermée'],
    punchline: 'La discipline olympique de ceux qui rangent les verres de la soirée « demain matin ».',
  },
  {
    prompt: 'Quel est le pluriel correct de « un œil » (pour l’organe) ?',
    answer: 'Des yeux',
    wrongs: ['Des œils', 'Des yeus', 'Des œux'],
    punchline: 'Mais on dit bien des « œils-de-bœuf » pour les fenêtres rondes !',
  },
  {
    prompt: 'Que signifie « passer l’arme à gauche » ?',
    answer: 'Mourir',
    wrongs: ['Changer de camp politique', 'Devenir gaucher', 'Abandonner au poker'],
    punchline: 'Expression née à l’armée au XIXe siècle (ou au duel quand on changeait de main par faiblesse).',
  },
  {
    prompt: 'Que signifie « avoir la moutarde qui monte au nez » ?',
    answer: 'Commencer à s’énerver sérieusement',
    wrongs: ['Avoir très faim', 'Attraper un rhume', 'Pleurer devant un film'],
    punchline: 'Surtout quand quelqu’un pique la dernière olive de l’assiette.',
  },
  {
    prompt: 'Que désigne le mot « pétale » en français ?',
    answer: 'Un nom masculin (un pétale)',
    wrongs: ['Un nom féminin (une pétale)', 'Un nom invariable', 'Un adjectif'],
    punchline: 'Piège classique : on effeuille LES pétales, mais c’est bien UN pétale !',
  },
  {
    prompt: 'Que signifie l’expression « tirer le diable par la queue » ?',
    answer: 'Avoir du mal à joindre les deux bouts financièrement',
    wrongs: ['Provoquer quelqu’un inutilement', 'Tricher aux cartes', 'Faire une blague risquée'],
    punchline: 'Situation bien connue vers le 24 du mois.',
  },
];

const SCIENCE_FACTS: Array<{
  prompt: string;
  answer: string;
  wrongs: [string, string, string];
  punchline: string;
}> = [
  {
    prompt: 'À quelle température exacte l’eau pure bout-elle au niveau de la mer (pression standard) ?',
    answer: '100 °C',
    wrongs: ['90 °C', '110 °C', '85 °C'],
    punchline: '100 °C au niveau de la mer (et un peu moins au sommet du Mont-Blanc, vers 85 °C !).',
  },
  {
    prompt: 'Combien de dents compte une dentition humaine adulte complète (dents de sagesse incluses) ?',
    answer: '32 dents',
    wrongs: ['28 dents', '36 dents', '24 dents'],
    punchline: '32 dents (ou 28 si vous avez dû dire adieu aux 4 dents de sagesse).',
  },
  {
    prompt: 'Quel organe du corps humain produit la bile ?',
    answer: 'Le foie',
    wrongs: ['Le pancréas', 'La rate', 'L’estomac'],
    punchline: 'Le foie fabrique la bile, et la vésicule biliaire se contente de la stocker !',
  },
  {
    prompt: 'Quelle est la vitesse approximative de la lumière dans le vide ?',
    answer: '300 000 km/s',
    wrongs: ['30 000 km/s', '3 000 km/s', '150 000 km/h'],
    punchline: '299 792 458 mètres par seconde : environ 7,5 fois le tour de la Terre en une seconde.',
  },
  {
    prompt: 'Quel gaz les plantes absorbent-elles principalement lors de la photosynthèse ?',
    answer: 'Le dioxyde de carbone (CO₂)',
    wrongs: ['L’azote (N₂)', 'Le méthane (CH₄)', 'L’hélium (He)'],
    punchline: 'Elles absorbent du CO₂ et de l’eau, et nous rejettent gentiment de l’oxygène.',
  },
  {
    prompt: 'Combien de planètes compte officiellement notre système solaire depuis 2006 ?',
    answer: '8 planètes',
    wrongs: ['9 planètes', '7 planètes', '10 planètes'],
    punchline: 'Pluton a été reclassée en « planète naine » en 2006. Paix à son âme.',
  },
  {
    prompt: 'Quel est l’organe le plus lourd et le plus étendu du corps humain ?',
    answer: 'La peau',
    wrongs: ['Le foie', 'L’intestin grêle', 'Les poumons'],
    punchline: 'Environ 2 m² de surface et près de 4 kg chez l’adulte !',
  },
  {
    prompt: 'Combien de paires de chromosomes possède une cellule humaine normale ?',
    answer: '23 paires (46 chromosomes)',
    wrongs: ['24 paires (48 chromosomes)', '20 paires (40 chromosomes)', '18 paires (36 chromosomes)'],
    punchline: '23 paires de chromosomes (dont la 23e détermine le sexe biologique XX ou XY).',
  },
  {
    prompt: 'Quelle planète est surnommée « la planète rouge » à cause de l’oxyde de fer à sa surface ?',
    answer: 'Mars',
    wrongs: ['Vénus', 'Jupiter', 'Mercure'],
    punchline: 'Mars est littéralement recouverte de rouille !',
  },
  {
    prompt: 'Quelle est la planète la plus massive et la plus grande du système solaire ?',
    answer: 'Jupiter',
    wrongs: ['Saturne', 'Neptune', 'La Terre'],
    punchline: 'On pourrait mettre plus de 1 300 Terres à l’intérieur de Jupiter.',
  },
  {
    prompt: 'Comment appelle-t-on le passage direct d’un corps de l’état solide à l’état gazeux ?',
    answer: 'La sublimation',
    wrongs: ['La condensation', 'La liquéfaction', 'La vaporisation'],
    punchline: 'Comme la neige carbonique ou la glace sèche qui fume dans les soirées !',
  },
  {
    prompt: 'Quel groupe sanguin est appelé « donneur universel » pour les globules rouges ?',
    answer: 'O négatif (O-)',
    wrongs: ['AB positif (AB+)', 'A positif (A+)', 'B négatif (B-)'],
    punchline: 'O- peut donner ses globules rouges à tout le monde, tandis que AB+ est le receveur universel.',
  },
  {
    prompt: 'Combien d’os composent le squelette d’un être humain adulte ?',
    answer: '206 os',
    wrongs: ['156 os', '254 os', '312 os'],
    punchline: '206 os chez l’adulte (contre environ 270 à la naissance, certains se soudant ensuite).',
  },
  {
    prompt: 'Quel instrument mesure la pression atmosphérique (et sert à prévoir le temps) ?',
    answer: 'Le baromètre',
    wrongs: ['L’hygromètre', 'L’anémomètre', 'Le luxmètre'],
    punchline: 'L’anémomètre mesure le vent et l’hygromètre mesure l’humidité.',
  },
  {
    prompt: 'Dans l’air à 20 °C, à quelle vitesse approximative voyage le son ?',
    answer: 'Environ 340 m/s (1 224 km/h)',
    wrongs: ['Environ 100 m/s', 'Environ 3 000 m/s', 'Environ 1 500 m/s'],
    punchline: 'C’est pour ça qu’on compte les secondes entre l’éclair et le tonnerre (1 km toutes les 3 secondes).',
  },
];

export function generateCultureScienceLangQuestions(): Question[] {
  const out: Question[] = [];

  // 1. Chemical Elements -> symbol & name (27 * 2 = 54 questions)
  for (const el of ELEMENTS) {
    const others = ELEMENTS.filter((e) => e.symbol !== el.symbol);
    const wrongNames = seededPick(others, `eln-${el.symbol}`, 3).map((e) => e.name);
    out.push({
      id: `gen-el-name-${el.symbol}`,
      category: 'culture_g',
      prompt: `À quel élément chimique correspond le symbole « ${el.symbol} » dans le tableau périodique ?`,
      options: [el.name, wrongNames[0], wrongNames[1], wrongNames[2]],
      correctIndex: 0,
      punchline: `${el.symbol} = ${el.name}. ${el.note}`,
    });

    const wrongSyms = seededPick(others, `els-${el.symbol}`, 3).map((e) => e.symbol);
    out.push({
      id: `gen-el-sym-${el.symbol}`,
      category: 'culture_g',
      prompt: `Quel est le symbole chimique de l’élément « ${el.name} » ?`,
      options: [el.symbol, wrongSyms[0], wrongSyms[1], wrongSyms[2]],
      correctIndex: 0,
      punchline: `${el.name} s’écrit « ${el.symbol} ». ${el.note}`,
    });
  }

  // 2. Inventions -> who & when (25 * 2 = 50 questions)
  for (const inv of INVENTIONS) {
    const others = INVENTIONS.filter((x) => x.who !== inv.who);
    const wrongWho = seededPick(others, `iw-${inv.what}`, 3).map((x) => x.who);
    out.push({
      id: `gen-inv-who-${inv.who}-${inv.when}`,
      category: 'culture_g',
      prompt: `À qui attribue-t-on principalement l’invention ou la découverte de ${inv.what} ?`,
      options: [inv.who, wrongWho[0], wrongWho[1], wrongWho[2]],
      correctIndex: 0,
      punchline: `${inv.who} (${inv.when}) !`,
    });
  }

  // 3. History Events -> date (20 questions in histoire_geo)
  for (const ev of HISTORY_EVENTS) {
    const others = HISTORY_EVENTS.filter((x) => x.date !== ev.date);
    const wrongDates = seededPick(others, `hd-${ev.event}`, 3).map((x) => x.date);
    out.push({
      id: `gen-hist-${ev.date}-${ev.event.slice(0, 12)}`,
      category: 'histoire_geo',
      prompt: `En quelle année a eu lieu ${ev.event} ?`,
      options: [ev.date, wrongDates[0], wrongDates[1], wrongDates[2]],
      correctIndex: 0,
      punchline: `${ev.date} ! ${ev.note}`,
    });
  }

  // 4. Monuments -> city & country (20 questions in culture_g & histoire_geo)
  for (const m of MONUMENTS) {
    const others = MONUMENTS.filter((x) => x.city !== m.city);
    const wrongCities = seededPick(others, `mc-${m.monument}`, 3).map((x) => x.city);
    out.push({
      id: `gen-mon-${m.city}`,
      category: m.country === 'Belgique' ? 'histoire_geo' : 'culture_g',
      prompt: `Dans quelle ville (ou commune) peut-on visiter ${m.monument} ?`,
      options: [m.city, wrongCities[0], wrongCities[1], wrongCities[2]],
      correctIndex: 0,
      punchline: `${m.monument} se trouve à ${m.city} (${m.country}).`,
    });
  }

  // 5. French Language Traps (20 questions in culture_g)
  FRENCH_LANGUAGE_TRAPS.forEach((item, idx) => {
    out.push({
      id: `gen-lang-${idx}`,
      category: 'culture_g',
      prompt: item.prompt,
      options: [item.answer, item.wrongs[0], item.wrongs[1], item.wrongs[2]],
      correctIndex: 0,
      punchline: item.punchline,
    });
  });

  // 6. Science Facts (15 questions in culture_g)
  SCIENCE_FACTS.forEach((item, idx) => {
    out.push({
      id: `gen-sci-${idx}`,
      category: 'culture_g',
      prompt: item.prompt,
      options: [item.answer, item.wrongs[0], item.wrongs[1], item.wrongs[2]],
      correctIndex: 0,
      punchline: item.punchline,
    });
  });

  return out;
}
