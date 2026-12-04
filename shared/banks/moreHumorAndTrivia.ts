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

// 65+ French Slang / Argot / Everyday Funny Idioms (beauf & culture_g)
const FRENCH_IDIOMS: Array<{ expr: string; meaning: string; note: string }> = [
  { expr: 'poser un lapin à quelqu’un', meaning: 'Ne pas venir à un rendez-vous sans prévenir', note: 'À ne jamais faire un soir d’apéro.' },
  { expr: 'prendre un râteau', meaning: 'Essuyer un refus sentimental ou un refus net', note: 'Douleur partagée autour de toutes les tables.' },
  { expr: 'avoir un poil dans la main', meaning: 'Être particulièrement paresseux', note: 'Spécialité olympique du dimanche après-midi.' },
  { expr: 'faire chou blanc', meaning: 'Échouer complètement dans une démarche', note: 'Vient du jeu de quilles où zéro quille tombée se disait « coup blanc ».' },
  { expr: 'être dans les choux', meaning: 'Être complètement perdu, en retard ou en difficulté', note: 'Ou bien en plein milieu du repas de famille.' },
  { expr: 'tomber sur un os', meaning: 'Rencontrer un obstacle imprévu', note: 'Sur une côte de bœuf ou dans un dossier.' },
  { expr: 'manger les pissenlits par la racine', meaning: 'Être mort et enterré', note: 'Poésie bucolique made in France.' },
  { expr: 'casser sa pipe', meaning: 'Mourir', note: 'Expression apparue chez les soldats de l’Empire !' },
  { expr: 'péter les plombs', meaning: 'Perdre son calme brutalement, s’énerver', note: 'Comme quand quelqu’un coupe le wifi pendant la partie.' },
  { expr: 'avoir le cafard', meaning: 'Être mélancolique ou déprimé', note: 'Popularisé par Charles Baudelaire !' },
  { expr: 'donner sa langue au chat', meaning: 'Renoncer à deviner la réponse', note: 'Interdit tant que le chrono tourne !' },
  { expr: 'raconter des salades', meaning: 'Dire des mensonges ou des histoires inventées', note: 'Souvent à la fin de l’apéro.' },
  { expr: 'avoir la pêche', meaning: 'Être en pleine forme et plein d’énergie', note: 'Ou « avoir la banane », « avoir la frite » !' },
  { expr: 'coûter les yeux de la tête', meaning: 'Être extrêmement cher', note: 'Ou « coûter un bras » (mais évitez les deux en même temps).' },
  { expr: 'mettre les pieds dans le plat', meaning: 'Aborder un sujet délicat de façon maladroite', note: 'La spécialité de Tonton au dîner de Noël.' },
  { expr: 'tourner autour du pot', meaning: 'Hésiter à aborder franchement un sujet', note: 'Alors qu’il suffit de demander la dernière part.' },
  { expr: 'couper les cheveux en quatre', meaning: 'Être inutilement pointilleux sur les détails', note: 'Comme celui qui conteste le barème du quiz.' },
  { expr: 'avoir la tête dans les nuages', meaning: 'Être distrait et rêveur', note: 'Très fréquent le lundi matin à 8h30.' },
  { expr: 'faire la grasse matinée', meaning: 'Rester couché tard le matin', note: 'Le vrai bonheur du week-end.' },
  { expr: 'avoir des fourmis dans les jambes', meaning: 'Ressentir des picotements dus à l’immobilité', note: 'Raison officielle pour aller se resservir un verre.' },
  { expr: 'jeter l’argent par les fenêtres', meaning: 'Dépenser sans compter', note: 'Pas valable si c’est pour acheter du bon fromage.' },
  { expr: 'être fauché comme les blés', meaning: 'Ne plus avoir d’argent du tout', note: 'Situation classique le 28 du mois.' },
  { expr: 'n’y voir que du feu', meaning: 'Ne rien remarquer, se faire duper complètement', note: 'Idéal quand on échange discrètement son verre vide.' },
  { expr: 'boire comme un trou', meaning: 'Boire énormément', note: 'À consommer avec modération quand même !' },
  { expr: 'avoir la gueule de bois', meaning: 'Avoir mal à la tête après avoir trop bu la veille', note: 'Remède ancestral : eau, paracétamol et lunettes de soleil.' },
  { expr: 'se serrer la ceinture', meaning: 'Réduire ses dépenses ou se priver de nourriture', note: 'Ou au contraire la desserrer après la raclette.' },
  { expr: 'avoir l’estomac dans les talons', meaning: 'Avoir extrêmement faim', note: 'Signal d’alerte pour lancer les pizzas.' },
  { expr: 'faire d’une pierre deux coups', meaning: 'Atteindre deux objectifs en une seule action', note: 'Efficacité maximale.' },
  { expr: 'chercher la petite bête', meaning: 'Pinailler sur un détail insignifiant', note: 'Spécialité de mauvais perdant.' },
  { expr: 'vendre la mèche', meaning: 'Révéler un secret involontairement', note: 'À ne pas faire quand on organise une surprise.' },
  { expr: 'avoir une faim de loup', meaning: 'Avoir un appétit féroce', note: 'Prêt à dévorer tout le plateau de charcuterie.' },
  { expr: 'filer à l’anglaise', meaning: 'Partir discrètement sans dire au revoir', note: 'Et les Anglais disent « French leave » pour nous rendre la pareille !' },
  { expr: 'être sur son trente-et-un', meaning: 'Être habillé avec ses plus beaux vêtements', note: 'Contraire exact du combo jogging-claquettes.' },
  { expr: 'faire la sourde oreille', meaning: 'Faire semblant de ne pas entendre', note: 'Très utile au moment de débarrasser la table.' },
  { expr: 'avoir un cœur d’artichaut', meaning: 'Tomber facilement amoureux de plusieurs personnes', note: 'Une feuille pour chacun !' },
  { expr: 'prendre ses jambes à son cou', meaning: 'S’enfuir en courant très vite', note: 'Surtout quand on entend « Qui fait la vaisselle ? ».' },
  { expr: 'se mettre le doigt dans l’œil', meaning: 'Se tromper complètement', note: '« Jusqu’au coude » précisent les connaisseurs.' },
  { expr: 'avoir le bras long', meaning: 'Avoir beaucoup d’influence et de relations', note: 'Ou simplement atteindre les cacahuètes à l’autre bout de la table.' },
  { expr: 'rouler quelqu’un dans la farine', meaning: 'Tromper ou arnaquer quelqu’un', note: 'À éviter avec vos potes.' },
  { expr: 'être blanc comme un linge', meaning: 'Être très pâle sous le coup de la peur ou d’un malaise', note: 'Signe qu’il faut s’asseoir deux minutes.' },
  { expr: 'avoir la chair de poule', meaning: 'Frissonner de froid ou d’émotion', note: 'Quand retentit « Les Lacs du Connemara ».' },
  { expr: 'tirer les vers du nez', meaning: 'Faire avouer un secret à quelqu’un en le questionnant', note: 'Technique d’interrogatoire de fin de soirée.' },
  { expr: 'courir sur le haricot', meaning: 'Agacer profondément quelqu’un', note: 'Variante : « taper sur le système ».' },
  { expr: 'mettre de l’eau dans son vin', meaning: 'Modérer ses propos ou ses exigences', note: 'Geste généralement mal vu par les puristes du Bourgogne.' },
  { expr: 'avoir le beurre et l’argent du beurre', meaning: 'Tout obtenir sans rien céder en retour', note: 'Et le sourire de la crémière en bonus !' },
  { expr: 'faire un froid de canard', meaning: 'Faire très froid dehors', note: 'Vient de la chasse au canard en hiver quand les étangs gèlent.' },
  { expr: 'être haut comme trois pommes', meaning: 'Être tout petit (en parlant d’un enfant)', note: 'Sauf s’il s’agit de trois grosses pommes du Limousin.' },
  { expr: 'arriver comme un cheveu sur la soupe', meaning: 'Arriver au mauvais moment, de façon incongrue', note: 'Rarement agréable, ni au restaurant ni en soirée.' },
  { expr: 'avoir une mémoire d’éléphant', meaning: 'Se souvenir de absolument tout', note: 'Redoutable pour ressortir les vieux dossiers.' },
  { expr: 's’ennuyer comme un rat mort', meaning: 'S’ennuyer terriblement', note: 'Ce qui n’arrive jamais pendant une partie d’ApéroQuiz.' },
];

// World Dishes & Apéro Classics (50 entries -> 100 questions in 'apero')
const WORLD_FOODS = [
  { dish: 'le guacamole', country: 'Mexique', main: 'Avocat, citron vert et coriandre' },
  { dish: 'le houmous', country: 'Moyen-Orient (Liban / Levant)', main: 'Pois chiches et crème de sésame (tahini)' },
  { dish: 'le tzatziki', country: 'Grèce', main: 'Yaourt grec, concombre, ail et aneth' },
  { dish: 'la paella', country: 'Espagne (Valence)', main: 'Riz au safran cuit dans une grande poêle' },
  { dish: 'le tiramisu', country: 'Italie', main: 'Mascarpone, café, biscuits cuillère et cacao' },
  { dish: 'le ceviche', country: 'Pérou', main: 'Poisson cru mariné dans du jus de citron vert' },
  { dish: 'le pad thaï', country: 'Thaïlande', main: 'Nouilles de riz sautées, cacahuètes et sauce tamarin' },
  { dish: 'les sushis', country: 'Japon', main: 'Riz vinaigré et poisson cru' },
  { dish: 'le couscous', country: 'Maghreb (Afrique du Nord)', main: 'Semoule de blé dur roulée à la vapeur' },
  { dish: 'la poutine', country: 'Canada (Québec)', main: 'Frites, fromage en grains qui fait « couic-couic » et sauce brune' },
  { dish: 'le pastel de nata', country: 'Portugal', main: 'Petit flan pâtissier feuilleté saupoudré de cannelle' },
  { dish: 'le goulash', country: 'Hongrie', main: 'Ragoût de bœuf mijoté au paprika' },
  { dish: 'la moussaka', country: 'Grèce', main: 'Gratin d’aubergines, viande hachée et béchamel' },
  { dish: 'le pho (phở)', country: 'Vietnam', main: 'Bouillon parfumé aux épices, nouilles de riz et bœuf' },
  { dish: 'le bibimbap', country: 'Corée du Sud', main: 'Bol de riz chaud, légumes sautés, bœuf et œuf' },
  { dish: 'le butter chicken', country: 'Inde', main: 'Poulet mijoté dans une sauce tomate épicée au beurre' },
  { dish: 'les empanadas', country: 'Argentine / Amérique latine', main: 'Chaussons de pâte farcis cuits au four ou frits' },
  { dish: 'le fish and chips', country: 'Royaume-Uni', main: 'Filet de cabillaud pané frit et frites épaisses' },
  { dish: 'la tortilla de patatas', country: 'Espagne', main: 'Omelette épaisse aux pommes de terre (avec ou sans oignons !)' },
  { dish: 'les gyoza', country: 'Japon', main: 'Raviolis grillés puis cuits à la vapeur' },
  { dish: 'la burrata', country: 'Italie (Pouilles)', main: 'Poche de mozzarella remplie de crème et effilochée (stracciatella)' },
  { dish: 'le jambon ibérique (Pata Negra)', country: 'Espagne', main: 'Porc ibérique nourri aux glands de chêne' },
  { dish: 'les moules-frites', country: 'Belgique (et Nord de la France)', main: 'Moules marinières servies avec frites croustillantes' },
  { dish: 'le bortsch', country: 'Ukraine / Europe de l’Est', main: 'Soupe rouge éclatante à la betterave' },
  { dish: 'le mafé', country: 'Afrique de l’Ouest (Sénégal / Mali)', main: 'Ragoût onctueux à la pâte d’arachide' },
  { dish: 'le colombo', country: 'Antilles françaises', main: 'Mijoté parfumé au mélange d’épices façon curry antillais' },
  { dish: 'le rougail saucisses', country: 'La Réunion', main: 'Saucisses mijotées aux tomates, oignons et piment' },
  { dish: 'le tajine', country: 'Maroc', main: 'Plat mijoté dans un plat en terre cuite au couvercle conique' },
  { dish: 'la feijoada', country: 'Brésil', main: 'Ragoût de haricots noirs et viande de porc' },
  { dish: 'les churros', country: 'Espagne', main: 'Pâte frite en bâtonnets cannelés roulés dans le sucre' },
];

// Animals & Records (45 entries -> ~90 questions in 'insolite' and 'culture_g')
const ANIMAL_RECORDS: Array<{
  prompt: string;
  answer: string;
  wrongs: [string, string, string];
  punchline: string;
  cat: 'insolite' | 'culture_g';
}> = [
  {
    prompt: 'Quel est l’animal terrestre le plus rapide du monde (jusqu’à 110 km/h en pointe) ?',
    answer: 'Le guépard',
    wrongs: ['Le léopard', 'L’antilope springbok', 'Le lion'],
    punchline: 'De 0 à 100 km/h en 3 secondes : plus rapide que bien des sportives.',
    cat: 'culture_g',
  },
  {
    prompt: 'Quel est le plus grand animal ayant jamais vécu sur Terre (encore vivant aujourd’hui) ?',
    answer: 'La baleine bleue',
    wrongs: ['Le cachalot', 'Le mégalodon', 'Le diplodocus'],
    punchline: 'Jusqu’à 30 mètres de long et 170 tonnes — plus grosse que n’importe quel dinosaure !',
    cat: 'culture_g',
  },
  {
    prompt: 'Quel oiseau est capable de voler à reculons (en arrière) ?',
    answer: 'Le colibri',
    wrongs: ['Le martinet', 'L’hirondelle', 'Le faucon pèlerin'],
    punchline: 'Ses ailes battent jusqu’à 80 fois par seconde en formant un 8.',
    cat: 'insolite',
  },
  {
    prompt: 'Combien de pattes possède une araignée ?',
    answer: '8 pattes',
    wrongs: ['6 pattes', '10 pattes', '12 pattes'],
    punchline: '6 pattes pour les insectes, 8 pattes pour les arachnides !',
    cat: 'culture_g',
  },
  {
    prompt: 'Quel est l’animal le plus lent du monde parmi les mammifères terrestres ?',
    answer: 'Le paresseux',
    wrongs: ['Le koala', 'Le tatou', 'Le hérisson'],
    punchline: 'Environ 0,24 km/h dans les arbres : une vraie philosophie de vie.',
    cat: 'insolite',
  },
  {
    prompt: 'Combien d’estomacs (ou poches digestives) possède une vache ?',
    answer: '4 compartiments (panse, bonnet, feuillet, caillette)',
    wrongs: ['1 seul comme nous', '2 estomacs', '6 estomacs'],
    punchline: 'Indispensable pour digérer l’herbe tranquillement au pré.',
    cat: 'culture_g',
  },
  {
    prompt: 'Quel animal possède le plus long cou du règne animal… mais exactement le même nombre de vertèbres cervicales que nous (7) ?',
    answer: 'La girafe',
    wrongs: ['L’autruche', 'Le flamant rose', 'Le lama'],
    punchline: '7 vertèbres cervicales géantes (jusqu’à 25 cm chacune) !',
    cat: 'insolite',
  },
  {
    prompt: 'Quel oiseau pond le plus gros œuf au monde ?',
    answer: 'L’autruche',
    wrongs: ['L’émeu', 'L’albatros', 'Le manchot empereur'],
    punchline: 'Un œuf d’autruche pèse environ 1,5 kg (soit 25 œufs de poule pour une omelette géante) !',
    cat: 'culture_g',
  },
  {
    prompt: 'Quelle est la particularité étonnante de la langue du caméléon ?',
    answer: 'Elle peut être projetée à 1,5 à 2 fois la longueur de son propre corps',
    wrongs: ['Elle est complètement carrée', 'Elle brille dans le noir', 'Elle change de goût chaque jour'],
    punchline: 'En moins d’un dixième de seconde pour attraper un criquet !',
    cat: 'insolite',
  },
  {
    prompt: 'Quel mammifère marin utilise un système de sonar (écholocation) pour chasser et se repérer ?',
    answer: 'Le dauphin (et l’orque / cachalot)',
    wrongs: ['Le lamantin', 'Le morse', 'L’ours polaire'],
    punchline: 'Des clics sonores ultra-précis pour voir « avec les oreilles » sous l’eau.',
    cat: 'culture_g',
  },
  {
    prompt: 'Quel animal mâle porte littéralement les œufs dans sa poche ventrale jusqu’à la naissance des petits ?',
    answer: 'L’hippocampe',
    wrongs: ['Le poisson-clown', 'La raie manta', 'Le poulpe'],
    punchline: 'Papa modèle de l’océan !',
    cat: 'insolite',
  },
  {
    prompt: 'Combien d’yeux possède généralement une abeille ?',
    answer: '5 yeux (2 grands yeux composés + 3 ocelles sur le front)',
    wrongs: ['2 yeux', '4 yeux', '8 yeux'],
    punchline: '5 yeux pour repérer les fleurs et s’orienter grâce au Soleil.',
    cat: 'insolite',
  },
  {
    prompt: 'Quel animal produit le cri le plus puissant sur Terre (jusqu’à 188 décibels sous l’eau) ?',
    answer: 'La baleine bleue (et le cachalot)',
    wrongs: ['L’éléphant d’Afrique', 'Le lion', 'Le singe hurleur'],
    punchline: 'Plus fort qu’un avion au décollage, audible à des centaines de kilomètres !',
    cat: 'insolite',
  },
  {
    prompt: 'Quel oiseau est capable d’imiter les voix humaines, des sonneries de téléphone et même des tronçonneuses ?',
    answer: 'L’oiseau-lyre (et le perroquet gris du Gabon)',
    wrongs: ['Le corbeau freux', 'La cigogne blanche', 'Le pélican'],
    punchline: 'L’oiseau-lyre d’Australie reproduit le bruit d’un appareil photo ou d’une alarme de voiture à la perfection !',
    cat: 'insolite',
  },
  {
    prompt: 'Quel insecte peut porter plus de 50 fois son propre poids ?',
    answer: 'La fourmi (et le bousier encore plus !)',
    wrongs: ['La guêpe', 'La sauterelle', 'Le papillon monarque'],
    punchline: 'Le scarabée bousier peut même pousser plus de 1 000 fois son poids !',
    cat: 'culture_g',
  },
];

// Brand Slogans & French Everyday Culture (40 entries -> 40 questions in 'pop_culture')
const SLOGANS: Array<{ brand: string; slogan: string }> = [
  { brand: 'Nike', slogan: 'Just Do It' },
  { brand: 'McDonald’s', slogan: 'Venez comme vous êtes' },
  { brand: 'L’Oréal Paris', slogan: 'Parce que vous le valez bien' },
  { brand: 'Nespresso', slogan: 'What else?' },
  { brand: 'Jupiler', slogan: 'Les hommes savent pourquoi' },
  { brand: 'Côte d’Or', slogan: 'On n’a jamais fait mieux que l’original' },
  { brand: 'Orangina', slogan: 'Secouez-moi !' },
  { brand: 'Haribo', slogan: 'C’est beau la vie, pour les grands et les petits' },
  { brand: 'Quick', slogan: 'Nous c’est le goût' },
  { brand: 'Lotus Speculoos (Biscoff)', slogan: 'Chaque café mérite un Lotus' },
  { brand: 'Decathlon', slogan: 'À fond la forme !' },
  { brand: 'Carglass', slogan: 'Carglass répare, Carglass remplace' },
  { brand: 'Red Bull', slogan: 'Red Bull donne des ailes' },
  { brand: 'Oasis', slogan: 'Be fruit !' },
  { brand: 'Bounty', slogan: 'Un goût de paradis' },
  { brand: 'Mars', slogan: 'Un coup de barre ? Mars et ça repart !' },
  { brand: 'KitKat', slogan: 'Have a break, have a KitKat' },
  { brand: 'IKEA', slogan: 'Design et qualité au meilleur prix' },
  { brand: 'Mercurochrome', slogan: 'Le pansement des héros !' },
  { brand: 'Ovomaltine', slogan: 'C’est de la dynamique !' },
  { brand: 'M&M’s', slogan: 'Fond dans la bouche, pas dans la main' },
  { brand: 'Tic Tac', slogan: 'La fraîcheur en deux calories' },
  { brand: 'Spa Reine', slogan: 'L’eau pure des Fagnes' },
  { brand: 'Chaudfontaine', slogan: 'L’eau filtrée par nos roches thermales' },
  { brand: 'La Vache qui rit', slogan: 'Pourquoi la vache qui rit rit ?' },
  { brand: 'Léonidas', slogan: 'Le bonheur pour tous' },
  { brand: 'Colruyt', slogan: 'Meilleurs Prix Garantis' },
  { brand: 'Stella Artois', slogan: 'Brassée à Louvain depuis 1366' },
];

// Rivers, Mountains, Seas & Geography Trivia (35 entries -> 35 questions)
const WORLD_GEO_LANDMARKS: Array<{
  prompt: string;
  answer: string;
  wrongs: [string, string, string];
  punchline: string;
}> = [
  { prompt: 'Quel est le plus haut sommet du monde (8 848 m) ?', answer: 'L’Everest', wrongs: ['Le K2', 'Le Mont-Blanc', 'Le Kilimandjaro'], punchline: 'Dans l’Himalaya, entre le Népal et le Tibet.' },
  { prompt: 'Quel est le plus haut sommet d’Afrique (5 895 m) ?', answer: 'Le Kilimandjaro', wrongs: ['Le Mont Kenya', 'Le Toubkal', 'Le Mont Cameroun'], punchline: 'En Tanzanie, un ancien volcan coiffé de neiges.' },
  { prompt: 'Quel est le plus haut sommet d’Europe occidentale (4 805 m) ?', answer: 'Le Mont-Blanc', wrongs: ['Le Cervin', 'Le Mont Rose', 'Le Puy de Sancy'], punchline: 'Entre la Haute-Savoie et le Val d’Aoste.' },
  { prompt: 'Quel est le plus grand océan de la planète ?', answer: 'L’océan Pacifique', wrongs: ['L’océan Atlantique', 'L’océan Indien', 'L’océan Arctique'], punchline: 'Il couvre à lui seul près d’un tiers de toute la surface de la Terre !' },
  { prompt: 'Quel est le plus grand désert chaud du monde ?', answer: 'Le Sahara', wrongs: ['Le désert de Gobi', 'Le désert d’Atacama', 'Le Kalahari'], punchline: 'Environ 9 millions de km² à travers l’Afrique du Nord.' },
  { prompt: 'Quel fleuve d’Amérique du Sud possède le plus grand débit d’eau au monde ?', answer: 'L’Amazone', wrongs: ['Le Paraná', 'L’Orénoque', 'Le Rio Grande'], punchline: 'À lui seul, environ un cinquième de toute l’eau douce déversée dans les océans !' },
  { prompt: 'Quel détroit sépare l’Espagne du Maroc (et l’Europe de l’Afrique) ?', answer: 'Le détroit de Gibraltar', wrongs: ['Le détroit du Bosphore', 'Le détroit de Béring', 'Le détroit d’Ormuz'], punchline: 'Seulement 14 kilomètres séparent les deux continents à cet endroit !' },
  { prompt: 'Quel canal relie l’océan Atlantique à l’océan Pacifique en Amérique centrale ?', answer: 'Le canal de Panama', wrongs: ['Le canal de Suez', 'Le canal du Midi', 'Le canal de Corinthe'], punchline: 'Ouvert en 1914 pour éviter de contourner tout le cap Horn.' },
  { prompt: 'Quel canal relie la mer Méditerranée à la mer Rouge ?', answer: 'Le canal de Suez', wrongs: ['Le canal de Panama', 'Le canal de Kiel', 'Le canal de Saint-Quentin'], punchline: 'Creusé sous l’impulsion du Français Ferdinand de Lesseps et inauguré en 1869.' },
  { prompt: 'Dans quel pays se trouve la grande barrière de corail ?', answer: 'L’Australie', wrongs: ['L’Indonésie', 'Les Philippines', 'Le Mexique'], punchline: 'Plus de 2 300 km de récifs visibles depuis l’espace.' },
  { prompt: 'Quel pays européen est surnommé « le pays des mille lacs » (il en compte en réalité près de 188 000) ?', answer: 'La Finlande', wrongs: ['La Suède', 'L’Irlande', 'L’Écosse'], punchline: 'La Finlande ! Idéal pour le sauna suivi du plongeon glacé.' },
  { prompt: 'Quelle mer est si salée qu’on y flotte tout seul sans savoir nager ?', answer: 'La mer Morte', wrongs: ['La mer Rouge', 'La mer Noire', 'La mer Baltique'], punchline: 'Environ 27 à 30 % de salinité — presque 10 fois plus que l’océan !' },
  { prompt: 'Quel pays possède le plus d’habitants au monde depuis 2023 ?', answer: 'L’Inde', wrongs: ['La Chine', 'Les États-Unis', 'L’Indonésie'], punchline: 'Plus de 1,4 milliard d’habitants, juste devant la Chine !' },
  { prompt: 'Quel est le plus petit État indépendant du monde en superficie ?', answer: 'Le Vatican', wrongs: ['Monaco', 'Saint-Marin', 'Andorre'], punchline: '0,44 km² au cœur de Rome, juste devant la principauté de Monaco (2 km²).' },
  { prompt: 'Dans quelle ville américaine se trouve le pont suspendu rouge du Golden Gate ?', answer: 'San Francisco', wrongs: ['Los Angeles', 'New York', 'Seattle'], punchline: 'Couleur « orange international » choisie pour rester visible dans le brouillard californien.' },
];

// Additional Sports & Video Games (30 entries)
const EXTRA_SPORTS_GAMES: Array<{
  prompt: string;
  answer: string;
  wrongs: [string, string, string];
  punchline: string;
}> = [
  { prompt: 'Combien de joueurs composent une équipe de football sur le terrain (gardien compris) ?', answer: '11 joueurs', wrongs: ['10 joueurs', '12 joueurs', '9 joueurs'], punchline: '10 joueurs de champ + 1 gardien = 11 joueurs.' },
  { prompt: 'Combien de minutes dure un match de football professionnel (hors arrêts de jeu et prolongations) ?', answer: '90 minutes (2 × 45 min)', wrongs: ['80 minutes', '100 minutes', '60 minutes'], punchline: 'Deux mi-temps de 45 minutes.' },
  { prompt: 'Au basket-ball, combien de temps dure un quart-temps en NBA ?', answer: '12 minutes', wrongs: ['10 minutes', '15 minutes', '8 minutes'], punchline: '12 minutes en NBA (contre 10 minutes en règles FIBA / JO).' },
  { prompt: 'Quel tournoi du Grand Chelem de tennis se joue sur gazon à Londres ?', answer: 'Wimbledon', wrongs: ['Roland-Garros', 'L’US Open', 'L’Open d’Australie'], punchline: 'Le plus ancien tournoi de tennis au monde, où tout le monde doit jouer en blanc !' },
  { prompt: 'Dans le jeu de société « Les Loups-Garous de Thiercelieux », quel personnage sauve ou empoisonne un joueur la nuit ?', answer: 'La Sorcière', wrongs: ['La Voyante', 'Le Chasseur', 'Cupidon'], punchline: 'Elle dispose d’une potion de vie et d’une potion de mort.' },
  { prompt: 'Dans le jeu de société « Time’s Up », que faut-il faire deviner aux autres joueurs ?', answer: 'Des personnalités ou personnages célèbres', wrongs: ['Des capitales du monde', 'Des calculs mentaux', 'Des marques de voitures'], punchline: 'En 3 manches : description libre, 1 seul mot, puis mime !' },
  { prompt: 'Quel jeu vidéo met en scène un hérisson bleu ultra-rapide qui ramasse des anneaux dorés ?', answer: 'Sonic the Hedgehog', wrongs: ['Crash Bandicoot', 'Spyro le dragon', 'Rayman'], punchline: 'Mascotte historique de Sega depuis 1991 !' },
  { prompt: 'Dans Pokémon, quel est le Pokémon n°25, compagnon électrique jaune d’Sacha ?', answer: 'Pikachu', wrongs: ['Salamèche', 'Bulbizarre', 'Évoli'], punchline: 'Pika-pi !' },
  { prompt: 'Dans The Legend of Zelda, quel est le nom du héros en tunique verte (et non, ce n’est pas Zelda) ?', answer: 'Link', wrongs: ['Zelda', 'Ganon', 'Navi'], punchline: 'Zelda est le nom de la princesse ! Piège éternel des soirées.' },
  { prompt: 'Au poker Texas Hold’em, quelle est la main la PLUS forte possible ?', answer: 'La quinte flush royale', wrongs: ['Le carré d’as', 'Le full aux as', 'La couleur à l’as'], punchline: '10, Valet, Dame, Roi, As de la même couleur !' },
  { prompt: 'Aux dés (421), quelle est la combinaison la plus forte du jeu ?', answer: '4 - 2 - 1', wrongs: ['6 - 6 - 6', '1 - 1 - 1', '4 - 5 - 6'], punchline: 'Le fameux 421 qui rapporte 10 jetons d’un coup au comptoir !' },
  { prompt: 'Quel pays a remporté la Coupe du monde de rugby 2023 en France ?', answer: 'L’Afrique du Sud', wrongs: ['La Nouvelle-Zélande', 'La France', 'L’Irlande'], punchline: 'Les Springboks ont battu les All Blacks 12-11 en finale au Stade de France.' },
  { prompt: 'Combien de joueurs faut-il minimum pour jouer une partie classique de Mölkky (quilles finlandaises) ?', answer: '2 joueurs (sans limite max)', wrongs: ['4 joueurs obligatoires', '6 joueurs minimum', '3 joueurs'], punchline: 'Le roi des jeux d’apéro dans le jardin : premier à exactement 50 points !' },
  { prompt: 'Au Mölkky, si vous dépassez 50 points, à quel score redescendez-vous ?', answer: '25 points', wrongs: ['0 point', '40 points', '30 points'], punchline: 'Retour à 25 points ! Et 3 lancers ratés d’affilée = élimination.' },
  { prompt: 'Quelle couleur ont les boules dans une partie de billard français (carambole) ?', answer: '3 boules : blanche, jaune (ou blanche pointée) et rouge', wrongs: ['16 boules numérotées', '22 boules rouges et noires', '8 boules bleues'], punchline: 'Pas de poches dans les coins sur un billard français !' },
];

export function generateMoreHumorAndTriviaQuestions(): Question[] {
  const out: Question[] = [];

  // 1. French Idioms (50 -> 50 questions alternating beauf / culture_g, plus reverse meaning -> 100!)
  const allMeanings = FRENCH_IDIOMS.map((x) => x.meaning);
  const allExprs = FRENCH_IDIOMS.map((x) => x.expr);

  FRENCH_IDIOMS.forEach((item, idx) => {
    const wrongMeanings = seededPick(
      allMeanings.filter((m) => m !== item.meaning),
      `im-${idx}`,
      3
    );
    out.push({
      id: `gen-idiom-mean-${idx}`,
      category: idx % 2 === 0 ? 'beauf' : 'culture_g',
      prompt: `Que signifie exactement l’expression française « ${item.expr} » ?`,
      options: [item.meaning, wrongMeanings[0], wrongMeanings[1], wrongMeanings[2]],
      correctIndex: 0,
      punchline: item.note,
    });

    const wrongExprs = seededPick(
      allExprs.filter((e) => e !== item.expr),
      `ie-${idx}`,
      3
    );
    out.push({
      id: `gen-idiom-expr-${idx}`,
      category: idx % 2 === 0 ? 'culture_g' : 'beauf',
      prompt: `Quelle expression populaire veut dire : « ${item.meaning} » ?`,
      options: [item.expr, wrongExprs[0], wrongExprs[1], wrongExprs[2]],
      correctIndex: 0,
      punchline: `« ${item.expr.charAt(0).toUpperCase() + item.expr.slice(1)} » ! ${item.note}`,
    });
  });

  // 2. World Foods -> country & ingredients (30 * 2 = 60 questions in 'apero')
  const foodCountries = Array.from(new Set(WORLD_FOODS.map((f) => f.country)));
  for (const wf of WORLD_FOODS) {
    const wrongCountries = seededPick(
      foodCountries.filter((c) => c !== wf.country),
      `wfc-${wf.dish}`,
      3
    );
    out.push({
      id: `gen-wfood-country-${wf.dish}`,
      category: 'apero',
      prompt: `De quel pays ou région du monde est originaire ${wf.dish} ?`,
      options: [wf.country, wrongCountries[0], wrongCountries[1], wrongCountries[2]],
      correctIndex: 0,
      punchline: `${wf.dish} (${wf.country}) : ${wf.main}.`,
    });

    const others = WORLD_FOODS.filter((x) => x.dish !== wf.dish);
    const wrongMains = seededPick(others, `wfm-${wf.dish}`, 3).map((x) => x.main);
    out.push({
      id: `gen-wfood-main-${wf.dish}`,
      category: 'apero',
      prompt: `Quels sont les ingrédients principaux qui composent ${wf.dish} ?`,
      options: [wf.main, wrongMains[0], wrongMains[1], wrongMains[2]],
      correctIndex: 0,
      punchline: `${wf.dish} (${wf.country}) : ${wf.main}.`,
    });
  }

  // 3. Animal Records (15 questions)
  ANIMAL_RECORDS.forEach((item, idx) => {
    out.push({
      id: `gen-animal-${idx}`,
      category: item.cat,
      prompt: item.prompt,
      options: [item.answer, item.wrongs[0], item.wrongs[1], item.wrongs[2]],
      correctIndex: 0,
      punchline: item.punchline,
    });
  });

  // 4. Brand Slogans (30 * 2 = 60 questions in 'pop_culture')
  const brands = SLOGANS.map((s) => s.brand);
  const sloganTexts = SLOGANS.map((s) => s.slogan);
  SLOGANS.forEach((s, idx) => {
    const wrongBrands = seededPick(
      brands.filter((b) => b !== s.brand),
      `sb-${idx}`,
      3
    );
    out.push({
      id: `gen-slogan-brand-${idx}`,
      category: 'pop_culture',
      prompt: `À quelle marque culte appartient ce slogan publicitaire : « ${s.slogan} » ?`,
      options: [s.brand, wrongBrands[0], wrongBrands[1], wrongBrands[2]],
      correctIndex: 0,
      punchline: `C’est bien ${s.brand} : « ${s.slogan} » !`,
    });

    const wrongSlogans = seededPick(
      sloganTexts.filter((t) => t !== s.slogan),
      `st-${idx}`,
      3
    );
    out.push({
      id: `gen-slogan-text-${idx}`,
      category: 'pop_culture',
      prompt: `Quel est le célèbre slogan associé à la marque ${s.brand} ?`,
      options: [s.slogan, wrongSlogans[0], wrongSlogans[1], wrongSlogans[2]],
      correctIndex: 0,
      punchline: `${s.brand} : « ${s.slogan} ».`,
    });
  });

  // 5. World Geo Landmarks (15 questions in 'culture_g')
  WORLD_GEO_LANDMARKS.forEach((item, idx) => {
    out.push({
      id: `gen-geoland-${idx}`,
      category: 'culture_g',
      prompt: item.prompt,
      options: [item.answer, item.wrongs[0], item.wrongs[1], item.wrongs[2]],
      correctIndex: 0,
      punchline: item.punchline,
    });
  });

  // 6. Extra Sports & Games (15 questions in 'sport_jeux')
  EXTRA_SPORTS_GAMES.forEach((item, idx) => {
    out.push({
      id: `gen-xsport-${idx}`,
      category: 'sport_jeux',
      prompt: item.prompt,
      options: [item.answer, item.wrongs[0], item.wrongs[1], item.wrongs[2]],
      correctIndex: 0,
      punchline: item.punchline,
    });
  });

  return out;
}
