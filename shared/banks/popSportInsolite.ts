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

const MOVIES_AND_QUOTES: Array<{
  film: string;
  director: string;
  year: string;
  quote?: string;
  character?: string;
}> = [
  { film: 'Astérix et Obélix : Mission Cléopâtre', director: 'Alain Chabat', year: '2002', quote: 'C’est une bonne situation ça, scribe ?', character: 'Otis' },
  { film: 'OSS 117 : Le Caire, nid d’espions', director: 'Michel Hazanavicius', year: '2006', quote: 'Comment est votre blanquette ?', character: 'Hubert Bonisseur de La Bath' },
  { film: 'La Cité de la Peur', director: 'Alain Berbérian', year: '1994', quote: 'Vous ne voulez pas un whisky d’abord ?', character: 'Serge Karamazov' },
  { film: 'Le Dîner de Cons', director: 'Francis Veber', year: '1998', quote: 'Il est mignon Monsieur Pignon, il est méchant Monsieur Brochant !', character: 'François Pignon' },
  { film: 'Les Bronzés font du ski', director: 'Patrice Leconte', year: '1979', quote: 'On ne sait jamais, sur un malentendu, ça peut marcher !', character: 'Jean-Claude Dusse' },
  { film: 'Les Visiteurs', director: 'Jean-Marie Poiré', year: '1993', quote: 'Merci la gueuse ! Tu es un laideron mais tu es bien bonne !', character: 'Jacquouille la Fripouille' },
  { film: 'Le Père Noël est une ordure', director: 'Jean-Marie Poiré', year: '1982', quote: 'C’est cela, oui...', character: 'Pierre Mortez' },
  { film: 'Les Trois Frères', director: 'Didier Bourdon et Bernard Campan', year: '1995', quote: '100 patates !', character: 'Didier Latour' },
  { film: 'La Haine', director: 'Mathieu Kassovitz', year: '1995', quote: 'Jusqu’ici tout va bien...', character: 'Hubert' },
  { film: 'Intouchables', director: 'Éric Toledano et Olivier Nakache', year: '2011', quote: 'Pas de bras, pas de chocolat !', character: 'Driss' },
  { film: 'Bienvenue chez les Ch’tis', director: 'Dany Boon', year: '2008', quote: 'C’est le Nord !', character: 'Antoine Bailleul' },
  { film: 'Le Fabuleux Destin d’Amélie Poulain', director: 'Jean-Pierre Jeunet', year: '2001', quote: 'Quand le doigt montre le ciel, l’imbécile regarde le doigt.', character: 'Amélie Poulain' },
  { film: 'La Grande Vadrouille', director: 'Gérard Oury', year: '1966', quote: 'Mais vous avez des chaussures qui grincent !', character: 'Augustin Bouvet' },
  { film: 'Les Tontons Flingueurs', director: 'Georges Lautner', year: '1963', quote: 'Les cons ça ose tout, c’est même à ça qu’on les reconnaît.', character: 'Fernand Naudin' },
  { film: 'Rrrrrrr!!!', director: 'Alain Chabat', year: '2004', quote: 'Il va faire tout noir ! — Ta gueule !', character: 'Pierre (le chef)' },
  { film: 'Dikkenek', director: 'Olivier Van Hoofstadt', year: '2006', quote: 'T’es tendu Natacha !', character: 'Claudy Focan' },
  { film: 'Brice de Nice', director: 'James Huth', year: '2005', quote: 'J’t’ai cassé !', character: 'Brice Agostini' },
  { film: 'Taxi', director: 'Gérard Pirès', year: '1998', quote: 'Alerte générale !', character: 'Émilien Coutant-Kerbalec' },
  { film: 'Le Cinquième Élément', director: 'Luc Besson', year: '1997', quote: 'Multipass !', character: 'Leeloo' },
  { film: 'Léon', director: 'Luc Besson', year: '1994' },
  { film: 'Pulp Fiction', director: 'Quentin Tarantino', year: '1994', quote: 'Royale with Cheese !', character: 'Vincent Vega' },
  { film: 'Jurassic Park', director: 'Steven Spielberg', year: '1993', quote: 'La vie trouve toujours un chemin.', character: 'Ian Malcolm' },
  { film: 'Titanic', director: 'James Cameron', year: '1997', quote: 'Je suis le roi du monde !', character: 'Jack Dawson' },
  { film: 'Matrix', director: 'Les Wachowski', year: '1999', quote: 'Tu prends la pilule bleue ou la pilule rouge ?', character: 'Morpheus' },
  { film: 'Forrest Gump', director: 'Robert Zemeckis', year: '1994', quote: 'La vie, c’est comme une boîte de chocolats...', character: 'Forrest Gump' },
  { film: 'Retour vers le futur', director: 'Robert Zemeckis', year: '1985', quote: 'Nom de Zeus !', character: 'Doc Emmett Brown' },
  { film: 'Le Seigneur des Anneaux : La Communauté de l’Anneau', director: 'Peter Jackson', year: '2001', quote: 'Vous ne passerez pas !', character: 'Gandalf' },
  { film: 'Gladiator', director: 'Ridley Scott', year: '2000', quote: 'Force et honneur !', character: 'Maximus' },
  { film: 'Inception', director: 'Christopher Nolan', year: '2010' },
  { film: 'Interstellar', director: 'Christopher Nolan', year: '2014' },
  { film: 'Le Parrain', director: 'Francis Ford Coppola', year: '1972', quote: 'Je vais lui faire une offre qu’il ne pourra pas refuser.', character: 'Don Vito Corleone' },
  { film: 'Shining', director: 'Stanley Kubrick', year: '1980', quote: 'Coucou, c’est Johnny !', character: 'Jack Torrance' },
  { film: 'La Soupe aux Choux', director: 'Jean Girault', year: '1981', quote: 'La Denrée !', character: 'Le Glaude' },
  { film: 'Le Gendarme de Saint-Tropez', director: 'Jean Girault', year: '1964', character: 'Ludovic Cruchot' },
  { film: 'Camping', director: 'Fabien Onteniente', year: '2006', quote: 'Alors on n’attend pas Patrick ?', character: 'Patrick Chirac' },
  { film: 'Qu’est-ce qu’on a fait au Bon Dieu ?', director: 'Philippe de Chauveron', year: '2014' },
  { film: 'Les Tuche', director: 'Olivier Baroux', year: '2011', quote: 'Tuche, comme Tuche !', character: 'Jeff Tuche' },
  { film: 'La Vérité si je mens !', director: 'Thomas Gilou', year: '1997' },
  { film: 'Un jour sans fin', director: 'Harold Ramis', year: '1993' },
  { film: 'The Truman Show', director: 'Peter Weir', year: '1998' },
];

const HIT_SONGS: Array<{
  title: string;
  artist: string;
  year: string;
  lyricHint?: string;
}> = [
  { title: 'Les Lacs du Connemara', artist: 'Michel Sardou', year: '1981', lyricHint: 'Terre brûlée au vent des landes de pierres...' },
  { title: 'Allumer le feu', artist: 'Johnny Hallyday', year: '1998', lyricHint: 'Tourner le temps à l’orage...' },
  { title: 'L’Aventurier', artist: 'Indochine', year: '1982', lyricHint: 'Égaré dans la vallée infernale, le héros s’appelle Bob Morane...' },
  { title: 'J’ai demandé à la lune', artist: 'Indochine', year: '2002', lyricHint: 'Et le soleil ne le sait pas...' },
  { title: 'Les Démons de minuit', artist: 'Émile & Images', year: '1986', lyricHint: 'Ils m’entraînent au bout de la nuit...' },
  { title: 'Nuit de folie', artist: 'Début de Soirée', year: '1988', lyricHint: 'Et tu chantes, chantes, chantes ce refrain qui te plaît...' },
  { title: 'Partenaire particulier', artist: 'Partenaire Particulier', year: '1985' },
  { title: 'Voyage, voyage', artist: 'Desireless', year: '1986', lyricHint: 'Au-dessus des vieux volcans...' },
  { title: 'La Tribu de Dana', artist: 'Manau', year: '1998', lyricHint: 'Dans la vallée, oh oh, de Dana...' },
  { title: 'Je danse le Mia', artist: 'IAM', year: '1993', lyricHint: 'Pas de danse mythique marseillais des années 80...' },
  { title: 'Tomber la chemise', artist: 'Zebda', year: '1998', lyricHint: 'Il faut tomber, tomber la chemise...' },
  { title: 'Dernière Danse', artist: 'Kyo', year: '2003', lyricHint: 'J’ai longtemps parcouru son corps...' },
  { title: 'Mistral Gagnant', artist: 'Renaud', year: '1985', lyricHint: 'À m’asseoir sur un banc cinq minutes avec toi...' },
  { title: 'Je te donne', artist: 'Jean-Jacques Goldman & Michael Jones', year: '1985' },
  { title: 'Quand la musique est bonne', artist: 'Jean-Jacques Goldman', year: '1982' },
  { title: 'Tourner les serviettes', artist: 'Patrick Sébastien', year: '2001' },
  { title: 'Les Sardines', artist: 'Patrick Sébastien', year: '2006', lyricHint: 'Ah qu’est-ce qu’on est serrés, au fond de cette boîte...' },
  { title: 'Papaoutai', artist: 'Stromae', year: '2013', lyricHint: 'Dites-moi d’où il vient, enfin je saurai où je vais...' },
  { title: 'Formidable', artist: 'Stromae', year: '2013' },
  { title: 'Alors on danse', artist: 'Stromae', year: '2009' },
  { title: 'Dernière danse (2013)', artist: 'Indila', year: '2013', lyricHint: 'Oh ma douce souffrance...' },
  { title: 'La Grenade', artist: 'Clara Luciani', year: '2018', lyricHint: 'Sous mon sein la grenade...' },
  { title: 'Balance ton quoi', artist: 'Angèle', year: '2018' },
  { title: 'Bande organisée', artist: '13’Organisé (Jul, SCH, Naps...)', year: '2020', lyricHint: 'En bande organisée, personne peut nous canaliser...' },
  { title: 'Ramenez la coupe à la maison', artist: 'Vegedream', year: '2018', lyricHint: 'C’est comment la France ? Merci les Bleus !' },
  { title: 'Bohemian Rhapsody', artist: 'Queen', year: '1975', lyricHint: 'Mama, just killed a man...' },
  { title: 'Billie Jean', artist: 'Michael Jackson', year: '1982', lyricHint: 'Billie Jean is not my lover...' },
  { title: 'Thriller', artist: 'Michael Jackson', year: '1982' },
  { title: 'Smells Like Teen Spirit', artist: 'Nirvana', year: '1991' },
  { title: 'Around the World', artist: 'Daft Punk', year: '1997' },
  { title: 'Get Lucky', artist: 'Daft Punk & Pharrell Williams', year: '2013' },
  { title: 'Wannabe', artist: 'Spice Girls', year: '1996', lyricHint: 'If you wanna be my lover...' },
  { title: 'I Will Survive', artist: 'Gloria Gaynor', year: '1978', lyricHint: 'At first I was afraid, I was petrified...' },
  { title: 'Dancing Queen', artist: 'ABBA', year: '1976' },
  { title: 'Macarena', artist: 'Los del Río', year: '1993', lyricHint: 'Dale a tu cuerpo alegría Macarena...' },
  { title: 'Chef, un p’tit verre on a soif !', artist: 'Le Grand Jojo', year: '1975', lyricHint: 'Jules César était un grand conquistador...' },
  { title: 'E Viva Mexico', artist: 'Le Grand Jojo', year: '1986' },
  { title: 'Ça plane pour moi', artist: 'Plastic Bertrand', year: '1977', lyricHint: 'Wham! Bam! Mon chat s’appelle Sacha...' },
  { title: 'Cœur de loup', artist: 'Philippe Lafontaine', year: '1989', lyricHint: 'N’approchez pas mon cœur de loup...' },
  { title: 'Sensualité', artist: 'Axelle Red', year: '1993' },
  { title: 'Les Yeux de ma mère', artist: 'Arno', year: '1995' },
  { title: 'Bruxelles je t’aime', artist: 'Angèle', year: '2021', lyricHint: 'Bruxelles je t’aime, tu m’avais manqué...' },
  { title: 'Santé', artist: 'Stromae', year: '2021', lyricHint: 'À ceux qui n’en ont pas...' },
  { title: 'Ne me quitte pas', artist: 'Jacques Brel', year: '1959' },
  { title: 'Tombe la neige', artist: 'Salvatore Adamo', year: '1963' },
];

const SPORT_EVENTS: Array<{
  prompt: string;
  answer: string;
  wrongs: [string, string, string];
  punchline: string;
}> = [
  {
    prompt: 'En quelle année l’équipe de France de football a-t-elle remporté sa deuxième Coupe du monde en Russie ?',
    answer: '2018',
    wrongs: ['2014', '2016', '2022'],
    punchline: '4-2 face à la Croatie à Moscou le 15 juillet 2018 !',
  },
  {
    prompt: 'Quel pays a remporté la Coupe du monde de football 2022 au Qatar ?',
    answer: 'L’Argentine',
    wrongs: ['La France', 'Le Brésil', 'La Croatie'],
    punchline: 'Une finale légendaire (3-3 puis tirs au but) avec un triplé de Kylian Mbappé.',
  },
  {
    prompt: 'Quel pays détient le record absolu de victoires en Coupe du monde masculine de football (5 titres) ?',
    answer: 'Le Brésil',
    wrongs: ['L’Allemagne', 'L’Italie', 'L’Argentine'],
    punchline: '1958, 1962, 1970, 1994 et 2002 : la Seleção reste devant l’Allemagne et l’Italie (4 titres).',
  },
  {
    prompt: 'Combien de fois Rafael Nadal a-t-il remporté le tournoi de Roland-Garros en simple messieurs ?',
    answer: '14 fois',
    wrongs: ['10 fois', '12 fois', '16 fois'],
    punchline: '14 coupes des Mousquetaires sur la terre battue parisienne : un record stratosphérique.',
  },
  {
    prompt: 'Quel nageur français a remporté 4 médailles d’or olympiques individuelles aux JO de Paris 2024 ?',
    answer: 'Léon Marchand',
    wrongs: ['Florent Manaudou', 'Yannick Agnel', 'Alain Bernard'],
    punchline: 'Léon Marchand a fait vibrer toute la France à Paris La Défense Arena !',
  },
  {
    prompt: 'Quel judoka français détient le record de médailles d’or olympiques chez les poids lourds (et 11 titres mondiaux) ?',
    answer: 'Teddy Riner',
    wrongs: ['David Douillet', 'Clarisse Agbegnenou', 'Thierry Rey'],
    punchline: 'Teddy Riner, sacré une nouvelle fois champion olympique à Paris en 2024 !',
  },
  {
    prompt: 'Dans quel sport utilise-t-on un « volant » plutôt qu’une balle ?',
    answer: 'Le badminton',
    wrongs: ['Le squash', 'Le padel', 'Le tennis de table'],
    punchline: 'Le volant en plumes d’oie peut dépasser les 400 km/h au smash !',
  },
  {
    prompt: 'Quel basketteur français a été choisi en n°1 de la draft NBA 2023 par les San Antonio Spurs ?',
    answer: 'Victor Wembanyama',
    wrongs: ['Tony Parker', 'Rudy Gobert', 'Nicolas Batum'],
    punchline: '« Wemby » et ses 2,24 m !',
  },
  {
    prompt: 'Combien de joueurs y a-t-il sur le terrain dans une équipe de basket-ball ?',
    answer: '5 joueurs',
    wrongs: ['6 joueurs', '7 joueurs', '4 joueurs'],
    punchline: '5 joueurs par équipe sur le parquet.',
  },
  {
    prompt: 'Combien de joueurs composent une équipe de handball sur le terrain (gardien inclus) ?',
    answer: '7 joueurs',
    wrongs: ['6 joueurs', '8 joueurs', '9 joueurs'],
    punchline: '6 joueurs de champ + 1 gardien = 7 joueurs (et beaucoup de titres pour la France !).',
  },
  {
    prompt: 'Combien de joueurs composent une équipe de volley-ball sur le terrain ?',
    answer: '6 joueurs',
    wrongs: ['5 joueurs', '7 joueurs', '8 joueurs'],
    punchline: '6 joueurs qui tournent dans le sens des aiguilles d’une montre.',
  },
  {
    prompt: 'Combien de trous compte un parcours de golf standard complet ?',
    answer: '18 trous',
    wrongs: ['12 trous', '24 trous', '15 trous'],
    punchline: '18 trous (parfois 9 sur les petits parcours).',
  },
  {
    prompt: 'Au bowling, comment appelle-t-on le fait de renverser toutes les quilles dès la première boule ?',
    answer: 'Un strike',
    wrongs: ['Un spare', 'Un split', 'Un turkey'],
    punchline: 'Un spare si on y arrive en deux boules, et un turkey pour trois strikes d’affilée !',
  },
  {
    prompt: 'Quelle ville a accueilli les Jeux olympiques d’été de 2024 ?',
    answer: 'Paris',
    wrongs: ['Los Angeles', 'Tokyo', 'Londres'],
    punchline: '100 ans après les JO de Paris 1924 (et rendez-vous à Los Angeles en 2028) !',
  },
  {
    prompt: 'Combien de points vaut un lancer franc réussi au basket-ball ?',
    answer: '1 point',
    wrongs: ['2 points', '3 points', '0,5 point'],
    punchline: '1 point par lancer franc, 2 points dans la raquette et 3 points derrière l’arc.',
  },
  {
    prompt: 'Quel joueur de tennis français est le dernier à avoir remporté Roland-Garros en simple messieurs (1983) ?',
    answer: 'Yannick Noah',
    wrongs: ['Henri Leconte', 'Guy Forget', 'Jo-Wilfried Tsonga'],
    punchline: '1983, Yannick Noah… et la France attend toujours son successeur !',
  },
  {
    prompt: 'Dans quel jeu vidéo incarne-t-on un plombier moustachu en salopette rouge ?',
    answer: 'Super Mario',
    wrongs: ['Sonic the Hedgehog', 'Crash Bandicoot', 'Rayman'],
    punchline: 'It’s-a me, Mario ! Créé par Shigeru Miyamoto en 1981.',
  },
  {
    prompt: 'Dans le jeu d’échecs, quelle pièce peut sauter par-dessus les autres pièces ?',
    answer: 'Le cavalier',
    wrongs: ['La tour', 'Le fou', 'La dame'],
    punchline: 'Le cavalier avance en « L » (2 cases + 1 case perpendiculaire).',
  },
  {
    prompt: 'Combien de cases compte un plateau d’échecs standard ?',
    answer: '64 cases (8 × 8)',
    wrongs: ['100 cases (10 × 10)', '49 cases (7 × 7)', '81 cases (9 × 9)'],
    punchline: '64 cases pour les échecs, et 100 cases pour le jeu de dames international !',
  },
  {
    prompt: 'Dans le jeu Monopoly édition belge classique (Bruxelles), quelle est la rue la PLUS chère du plateau (bleu foncé) ?',
    answer: 'Rue Neuve',
    wrongs: ['Avenue Louise', 'Boulevard de Waterloo', 'Rue Royale'],
    punchline: 'La Rue Neuve et la Meir d’Anvers en bleu foncé : le cauchemar financier du plateau belge !',
  },
  {
    prompt: 'Dans Pac-Man, que doit manger le petit rond jaune dans le labyrinthe ?',
    answer: 'Des pac-gommes et des fruits',
    wrongs: ['Des pièces d’or', 'Des champignons rouges', 'Des étoiles bleues'],
    punchline: 'Waka-waka-waka-waka !',
  },
  {
    prompt: 'Quel jeu vidéo battle royale a popularisé les danses et le bus volant ?',
    answer: 'Fortnite',
    wrongs: ['Apex Legends', 'Call of Duty: Warzone', 'PUBG'],
    punchline: 'On remercie toujours le chauffeur du bus avant de sauter.',
  },
  {
    prompt: 'Au jeu de Tarot français à 4 joueurs, combien de cartes composent le jeu complet ?',
    answer: '78 cartes',
    wrongs: ['52 cartes', '54 cartes', '64 cartes'],
    punchline: '56 cartes classiques + 21 atouts + l’Excuse = 78 cartes !',
  },
  {
    prompt: 'Dans Mario Kart, qui est le grand rival vert à la moustache pointue (ou plutôt violet) ? Non : qui est le frère de Mario ?',
    answer: 'Luigi',
    wrongs: ['Wario', 'Toad', 'Yoshi'],
    punchline: 'Luigi, le célèbre frère en vert qui mérite enfin le respect.',
  },
  {
    prompt: 'À quel jeu de société doit-on deviner « Le colonel Moutarde avec le chandelier dans la bibliothèque » ?',
    answer: 'Cluedo',
    wrongs: ['Risk', 'Mille Bornes', 'Dixit'],
    punchline: 'Le grand classique des enquêtes en famille les dimanches pluvieux.',
  },
];

const INSOLITE_WTF_FACTS: Array<{
  prompt: string;
  answer: string;
  wrongs: [string, string, string];
  punchline: string;
}> = [
  {
    prompt: 'Combien de temps dure la mémoire d’un poisson rouge selon les études scientifiques récentes ?',
    answer: 'Plusieurs mois (et pas seulement 3 secondes !)',
    wrongs: ['Exactement 3 secondes', '12 secondes pile', '2 minutes'],
    punchline: 'Le mythe des 3 secondes est totalement faux : on peut même leur apprendre à passer dans des cerceaux !',
  },
  {
    prompt: 'Quel animal a les empreintes digitales tellement proches des nôtres qu’on pourrait les confondre au microscope ?',
    answer: 'Le koala',
    wrongs: ['Le raton laveur', 'Le panda géant', 'Le kangourou'],
    punchline: 'Même des experts en police scientifique ont du mal à distinguer les empreintes d’un koala et d’un humain !',
  },
  {
    prompt: 'Quelle célèbre boisson gazeuse contenait à l’origine de minuscules traces de feuilles de coca jusqu’au début du XXe siècle ?',
    answer: 'Le Coca-Cola',
    wrongs: ['Le Orangina', 'Le Pepsi', 'Le Sprite'],
    punchline: 'Inventé en 1886 par le pharmacien John Pemberton comme « tonique » médical.',
  },
  {
    prompt: 'Quelle couleur voit-on principalement en premier sur les plumes des flamants roses à leur naissance ?',
    answer: 'Gris ou blanc (ils deviennent roses en mangeant des crevettes et algues)',
    wrongs: ['Rose fluo dès l’œuf', 'Bleu clair', 'Jaune poussin'],
    punchline: 'Ce sont les pigments caroténoïdes de leur nourriture qui les colorent progressivement !',
  },
  {
    prompt: 'Quel animal marin dort en se tenant la patte (la main) avec son partenaire pour ne pas dériver pendant la nuit ?',
    answer: 'La loutre de mer',
    wrongs: ['Le dauphin', 'Le phoque gris', 'L’otarie'],
    punchline: 'Trop mignon pour ne pas être placé dans un quiz d’apéro.',
  },
  {
    prompt: 'Combien de bananes faudrait-il manger d’un seul coup pour souffrir d’une dose dangereuse de radiation au potassium ?',
    answer: 'Plusieurs millions d’un coup (c’est totalement impossible !)',
    wrongs: ['12 bananes', '50 bananes', '150 bananes'],
    punchline: 'Vous aurez mal au ventre bien avant la moindre radioactivité.',
  },
  {
    prompt: 'Quel animal est biologiquement incapable de vomir (ce qui est dangereux pour eux) ?',
    answer: 'Le cheval (et les rats/souris)',
    wrongs: ['Le chien', 'Le chat', 'Le cochon'],
    punchline: 'Leur valve œsophagienne est si serrée que le reflux est impossible.',
  },
  {
    prompt: 'En 1997, quel jeu vidéo japonais a failli être interdit de vente aux États-Unis… non, quel jouet électronique a fait pleurer des millions d’enfants ?',
    answer: 'Le Tamagotchi',
    wrongs: ['Le Rubik’s Cube', 'Le Furby', 'La Game Boy'],
    punchline: 'Si tu oubliais de le nourrir pendant les cours de maths, bip-bip, c’était le drame.',
  },
  {
    prompt: 'Pourquoi la tour Eiffel grandit-elle d’environ 15 centimètres chaque été ?',
    answer: 'À cause de la dilatation thermique du fer sous la chaleur',
    wrongs: ['À cause du vent qui l’étire', 'Parce qu’on ajoute des couches de peinture', 'À cause des touristes au sommet'],
    punchline: 'Le fer puddlé se dilate quand il fait chaud et se rétracte en hiver !',
  },
  {
    prompt: 'Quel pays compte plus de pyramides antiques que l’Égypte ?',
    answer: 'Le Soudan',
    wrongs: ['Le Mexique', 'Le Pérou', 'La Grèce'],
    punchline: 'Plus de 200 pyramides nubiennes au Soudan, contre environ 120 en Égypte !',
  },
  {
    prompt: 'Lequel de ces deux événements s’est produit en premier dans l’Histoire ?',
    answer: 'La création de l’université d’Oxford (avant l’Empire aztèque !)',
    wrongs: ['La fondation de l’Empire aztèque', 'L’invention de l’imprimerie', 'La construction de la Tour Eiffel'],
    punchline: 'On enseignait déjà à Oxford dès 1096, plus de 300 ans avant la fondation de l’Empire aztèque (1428) !',
  },
  {
    prompt: 'Quelle université existe donc depuis plus longtemps que… non, quel animal était déjà éteint quand Cléopâtre vivait, ou vivait en même temps que les pyramides ?',
    answer: 'Les derniers mammouths laineux vivaient encore quand on bâtissait les pyramides d’Égypte !',
    wrongs: ['Les dinosaures T-Rex', 'Les dodos uniquement en Europe', 'Les tigres à dents de sabre au Moyen Âge'],
    punchline: 'Une petite population de mammouths survivait sur l’île Wrangel jusque vers -1700 av. J.-C. !',
  },
  {
    prompt: 'Quel objet courant a été breveté en 1974 par un professeur d’architecture hongrois pour expliquer la géométrie 3D à ses élèves ?',
    answer: 'Le Rubik’s Cube',
    wrongs: ['Le Lego', 'Le trombone', 'Le Spinner'],
    punchline: 'Ernő Rubik a lui-même mis un mois à résoudre son propre cube la première fois !',
  },
  {
    prompt: 'Quelle quantité de salive produit environ un être humain au cours de sa vie ?',
    answer: 'Environ 25 000 à 40 000 litres (de quoi remplir deux piscines gonflables)',
    wrongs: ['500 litres', '2 000 litres', '100 litres'],
    punchline: 'Surtout quand on sent l’odeur d’une bonne raclette en train de chauffer.',
  },
  {
    prompt: 'Quel légume (botaniquement un fruit) a été le premier cultivé dans l’espace par la NASA en 1995 ?',
    answer: 'La pomme de terre (plantée avec l’Université du Wisconsin)',
    wrongs: ['La courgette', 'L’artichaut', 'Le poireau'],
    punchline: 'De quoi préparer des frites cosmiques (après la laitue et les radis plus récemment).',
  },
  {
    prompt: 'Combien de temps dure le clignement d’œil moyen chez un humain (et combien par minute) ?',
    answer: 'On cligne des yeux environ 15 à 20 fois par minute',
    wrongs: ['2 fois par minute', '60 fois par minute', '1 fois toutes les 2 minutes'],
    punchline: 'Environ 10 % de notre temps éveillé se passe… les paupières fermées !',
  },
  {
    prompt: 'Quelle ville européenne possède plus de ponts que Venise (plus de 1 200 à 2 500 ponts) ?',
    answer: 'Hambourg (et Amsterdam aussi)',
    wrongs: ['Madrid', 'Athènes', 'Lisbonne'],
    punchline: 'Hambourg compte environ 2 500 ponts, bien loin devant les ~400 ponts de Venise !',
  },
  {
    prompt: 'Quel animal produit un lait de couleur blanche… sauf que chez l’hippopotame, quelle substance est parfois rose/rouge ?',
    answer: 'Sa sueur / sécrétion cutanée (qui sert d’écran solaire)',
    wrongs: ['Ses larmes', 'Ses dents', 'Sa salive'],
    punchline: 'L’hippopotame sécrète un liquide rougeâtre qui le protège du soleil et des bactéries.',
  },
  {
    prompt: 'À quelle hauteur (environ) une puce peut-elle sauter par rapport à sa propre taille ?',
    answer: 'Plus de 100 à 150 fois sa propre taille',
    wrongs: ['2 fois sa taille', '5 fois sa taille', '10 fois sa taille'],
    punchline: 'À l’échelle humaine, ça reviendrait à sauter par-dessus un immeuble de 50 étages !',
  },
  {
    prompt: 'Quel pays possède le drapeau national le plus vieux du monde encore utilisé sans interruption (depuis au moins le XIVe siècle) ?',
    answer: 'Le Danemark (le Dannebrog)',
    wrongs: ['La France', 'Les États-Unis', 'L’Australie'],
    punchline: 'Croix blanche sur fond rouge depuis le Moyen Âge !',
  },
];

export function generatePopSportInsoliteQuestions(): Question[] {
  const out: Question[] = [];

  // 1. Movies: director, year, quotes (~95 questions in 'pop_culture')
  const directors = Array.from(new Set(MOVIES_AND_QUOTES.map((m) => m.director)));
  const filmsList = MOVIES_AND_QUOTES.map((m) => m.film);

  for (const m of MOVIES_AND_QUOTES) {
    const wrongDirs = seededPick(
      directors.filter((d) => d !== m.director),
      `md-${m.film}`,
      3
    );
    out.push({
      id: `gen-movie-dir-${m.film}`,
      category: 'pop_culture',
      prompt: `Qui a réalisé le film culte « ${m.film} » (${m.year}) ?`,
      options: [m.director, wrongDirs[0], wrongDirs[1], wrongDirs[2]],
      correctIndex: 0,
      punchline: `« ${m.film} » a été réalisé par ${m.director} en ${m.year}.`,
    });

    if (m.quote) {
      const wrongFilms = seededPick(
        filmsList.filter((f) => f !== m.film),
        `mq-${m.film}`,
        3
      );
      out.push({
        id: `gen-movie-quote-${m.film}`,
        category: 'pop_culture',
        prompt: `De quel film provient cette réplique culte : « ${m.quote} » ?`,
        options: [m.film, wrongFilms[0], wrongFilms[1], wrongFilms[2]],
        correctIndex: 0,
        punchline: `${m.character ? m.character + ' dans ' : ''}« ${m.film} » (${m.year}) !`,
      });
    }
  }

  // 2. Hit Songs: artist & year (~55 questions in 'pop_culture')
  const artists = Array.from(new Set(HIT_SONGS.map((s) => s.artist)));
  const songTitles = HIT_SONGS.map((s) => s.title);

  for (const s of HIT_SONGS) {
    const wrongArtists = seededPick(
      artists.filter((a) => a !== s.artist),
      `sa-${s.title}`,
      3
    );
    out.push({
      id: `gen-song-art-${s.title}`,
      category: 'pop_culture',
      prompt: `Qui chante le tube incontournable « ${s.title} » (${s.year}) ?`,
      options: [s.artist, wrongArtists[0], wrongArtists[1], wrongArtists[2]],
      correctIndex: 0,
      punchline: `« ${s.title} » par ${s.artist} (${s.year}) !`,
    });

    if (s.lyricHint) {
      const wrongSongs = seededPick(
        songTitles.filter((t) => t !== s.title),
        `sl-${s.title}`,
        3
      );
      out.push({
        id: `gen-song-lyric-${s.title}`,
        category: 'pop_culture',
        prompt: `Quel tube commence ou contient ces paroles : « ${s.lyricHint} » ?`,
        options: [s.title, wrongSongs[0], wrongSongs[1], wrongSongs[2]],
        correctIndex: 0,
        punchline: `C’est « ${s.title} » de ${s.artist} (${s.year}) !`,
      });
    }
  }

  // 3. Sport & Jeux (25 questions + more)
  SPORT_EVENTS.forEach((item, idx) => {
    out.push({
      id: `gen-sport-${idx}`,
      category: 'sport_jeux',
      prompt: item.prompt,
      options: [item.answer, item.wrongs[0], item.wrongs[1], item.wrongs[2]],
      correctIndex: 0,
      punchline: item.punchline,
    });
  });

  // 4. Insolite & WTF (20 questions)
  INSOLITE_WTF_FACTS.forEach((item, idx) => {
    out.push({
      id: `gen-insol-${idx}`,
      category: 'insolite',
      prompt: item.prompt,
      options: [item.answer, item.wrongs[0], item.wrongs[1], item.wrongs[2]],
      correctIndex: 0,
      punchline: item.punchline,
    });
  });

  return out;
}
