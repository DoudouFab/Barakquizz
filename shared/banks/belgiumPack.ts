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

// ==================================================
// 1. BELGICISMES & EXPRESSIONS BELGES (75 * 2 = 150)
// ==================================================
const BELGICISMS: Array<{ expr: string; meaning: string; note: string }> = [
  { expr: 'dracher (ou une drache)', meaning: 'Pleuvoir à verse, tomber une pluie battante', note: 'La fameuse « drache nationale » du 21 juillet !' },
  { expr: 'un brol', meaning: 'Un désordre, du bric-à-brac ou un objet quelconque', note: '« Range ton brol avant que les invités arrivent ! »' },
  { expr: 'une carabistouille', meaning: 'Une bêtise, une blague ou un mensonge inoffensif', note: 'Popularisé jusqu’au sommet de l’État par Charles Michel.' },
  { expr: 'un ket (ou ketje)', meaning: 'Un gamin, un enfant (surtout à Bruxelles)', note: 'Du néerlandais bruxellois « ketje ».' },
  { expr: 'un dikkenek', meaning: 'Un vantard, quelqu’un qui se la pète (littéralement « gros cou »)', note: 'Culte grâce à François Damiens et Jean-Luc Couchard.' },
  { expr: 'un baraki', meaning: 'Un beauf caricatural (origine : habitant de baraque foraine)', note: 'Souvent accompagné d’une canette de Cara Pils à la main.' },
  { expr: 'guindailler', meaning: 'Faire la fête toute la nuit en buvant copieusement', note: 'Sport national des étudiants belges en folklore.' },
  { expr: 'un kot', meaning: 'Un logement ou une chambre d’étudiant', note: 'Où l’on passe plus de temps à faire des soupers pâtes qu’à étudier.' },
  { expr: 'une loque à reloqueter', meaning: 'Une serpillière pour nettoyer le sol', note: 'À ne pas confondre avec « une loque à poussière » (chiffon).' },
  { expr: 'un essuie', meaning: 'Une serviette de bain ou un torchon de cuisine', note: 'Chez nous, un torchon sert à nettoyer par terre, pas à essuyer la vaisselle !' },
  { expr: 'un torchon', meaning: 'Une serpillière (pour laver le sol)', note: 'Grand classique des malentendus entre Belges et Français en vacances.' },
  { expr: 'une farde', meaning: 'Un classeur ou une chemise pour ranger des feuilles', note: 'Indispensable à l’école avec un bloc de feuilles quadrillées.' },
  { expr: 'un bic', meaning: 'N’importe quel stylo à bille (même d’une autre marque)', note: '« Tu sais me prêter un bic ? »' },
  { expr: 'une latte', meaning: 'Une règle graduée pour tracer des traits', note: 'Mais pas pour se frapper avec.' },
  { expr: 'du papier collant', meaning: 'Du ruban adhésif (Scotch)', note: 'Beaucoup plus clair et logique quand on y pense.' },
  { expr: 'une chique', meaning: 'Un chewing-gum (ou un bonbon dur à sucer selon la région)', note: '« T’as pas une chique à la menthe ? »' },
  { expr: 'un pistolet', meaning: 'Un petit pain rond et croustillant du dimanche matin', note: 'Avec du beurre salé, du fromage ou de l’américain préparé !' },
  { expr: 'de l’américain préparé', meaning: 'De la viande hachée crue assaisonnée (tartare assaisonné)', note: 'Le roi incontesté du pistolet et du sandwich club.' },
  { expr: 'une mitraillette', meaning: 'Une demi-baguette garnie de viande, frites et sauce', note: 'Inventée à Bruxelles dans les années 1970 : patrimoine national.' },
  { expr: 'un cramique', meaning: 'Un pain brioché aux raisins secs', note: 'Un délice grillé avec un peu de beurre fermier.' },
  { expr: 'une couque', meaning: 'Une viennoiserie (ou un pain au chocolat : couque au chocolat)', note: 'À Bruxelles on dit couque, en France ils se battent entre pain au chocolat et chocolatine.' },
  { expr: 'une gosette', meaning: 'Un chausson feuilleté garni de compote ou de fruits', note: 'Gosette aux pommes ou aux abricots à la boulangerie.' },
  { expr: 'à tantôt', meaning: 'À tout à l’heure (plus tard dans la journée)', note: 'Tantôt désigne aussi bien ce qui vient de se passer que ce qui va arriver bientôt !' },
  { expr: 'avoir bon', meaning: 'Se sentir bien, prendre du plaisir dans une situation', note: '« Oufti, qu’est-ce qu’on a bon ici au soleil ! »' },
  { expr: 'tirer son plan', meaning: 'Se débrouiller par ses propres moyens', note: '« Allez fieu, tire ton plan ! »' },
  { expr: 'il fait cru', meaning: 'Il fait froid et humide', note: 'La météo belge d’octobre à avril, en résumé.' },
  { expr: 'ça goute', meaning: 'Il commence à tomber quelques petites gouttes de pluie', note: 'Étape 1 avant qu’il ne drache.' },
  { expr: 'du chipotage', meaning: 'Du bricolage hasardeux ou du pinaillage inutile', note: '« Arrête de chipoter avec ton GSM ! »' },
  { expr: 'un GSM', meaning: 'Un téléphone portable / smartphone', note: 'Global System for Mobile Communications — le vrai terme pro.' },
  { expr: 'savoir (au lieu de pouvoir)', meaning: 'Être capable physiquement ou matériellement de faire quelque chose', note: '« Tu sais me passer le sel ? » — « Oui je sais, mais je ne veux pas ! »' },
  { expr: 's’il vous plaît (en donnant un objet)', meaning: '« Tenez / Voilà » quand on tend quelque chose à quelqu’un', note: 'Du néerlandais « alsjeblieft » !' },
  { expr: 'une clenche (ou clinche)', meaning: 'Une poignée de porte', note: '« Appuie sur la clenche pour ouvrir ! »' },
  { expr: 'un sac (ou sachet) de frites', meaning: 'Un cornet / paquet de frites (ou un sac plastique)', note: 'Et non, on ne dit pas un sachet dans le sens de poche.' },
  { expr: 'des slaches (ou pantoufles)', meaning: 'Des claquettes / tongs d’intérieur', note: 'Portées fièrement avec des chaussettes blanches jusqu’au jardin.' },
  { expr: 'aller à la toilette', meaning: 'Aller aux toilettes (au singulier en Belgique !)', note: 'Un seul trône suffit quand on est bien élevé.' },
  { expr: 'un bonbon (pour un biscuit)', meaning: 'Un biscuit sec / gâteau sec (en Wallonie)', note: '« Tu veux un bonbon avec ton café ? » — et on sort des spéculoos.' },
  { expr: 'une aubette', meaning: 'Un abribus ou un kiosque à journaux', note: 'Mot d’origine wallonne devenu officiel en Belgique.' },
  { expr: 'un bourgmestre', meaning: 'Le maire d’une commune', note: 'Titre officiel dans toute la Belgique.' },
  { expr: 'un échevin', meaning: 'Un adjoint au bourgmestre (adjoint au maire)', note: 'Avec un collège communal.' },
  { expr: 'un minerval', meaning: 'Les frais d’inscription à l’université ou haute école', note: 'Beaucoup plus doux qu’aux États-Unis !' },
  { expr: 'brosser un cours', meaning: 'Sécher un cours à l’école ou à l’unif', note: 'Parfois pour aller boire un verre en terrasse.' },
  { expr: 'buser (ou être busé)', meaning: 'Rater un examen', note: 'Contraire : « réussir en première sess’ ».' },
  { expr: 'un stûût (stuut)', meaning: 'Un problème, un hic ou un mauvais coup', note: '« Y’a un stûût avec la tireuse à bière ! »' },
  { expr: 'une blinde', meaning: 'Énormément, en très grande quantité', note: '« Y’avait une blinde de monde à la kermesse ! »' },
  { expr: 'aller à la côte', meaning: 'Aller à la mer (Ostende, Blankenberge, Knokke, La Panne...)', note: 'Avec le cuistax sur la digue !' },
  { expr: 'un cuistax', meaning: 'Un petit véhicule à pédales à 4 roues loué sur la digue', note: 'Le plus gros embouteillage de la Côte belge chaque été.' },
  { expr: 'oufti !', meaning: 'Interjection liégeoise exprimant la surprise ou l’admiration', note: 'Équivalent liégeois absolu de « Oh la vache ! ».' },
  { expr: 'fieu (mon fieu)', meaning: 'Mon pote, mon gars, mon fils', note: '« Allez fieu, on remet la petite dernière ! »' },
  { expr: 'ça clenche !', meaning: 'Ça fonctionne super bien / ça dépote', note: 'Ou « ça roule ma poule ».' },
  { expr: 'se ramasser une pelle (ou une gamelle)', meaning: 'Tomber lourdement par terre', note: 'Surtout sur les pavés mouillés de la Grand-Place.' },
  { expr: 'être bleu (ou bleu-blanc) / un bleu', meaning: 'Un étudiant de première année lors du baptême étudiant', note: 'Avant de porter la penne ou la calotte !' },
  { expr: 'un pèkèt (peket)', meaning: 'Une eau-de-vie de genièvre traditionnelle wallonne', note: 'Indispensable aux Fêtes de Wallonie à Namur ou au 15 août à Liège !' },
  { expr: 'une couque de Dinant', meaning: 'Un biscuit très dur au miel cuit dans un moule en bois', note: 'À laisser fondre doucement plutôt que d’y laisser une molaire.' },
  { expr: 'un rawette (une rawette)', meaning: 'Un petit supplément gratuit, un petit peu plus', note: '« Remets-moi une petite rawette de sauce andalouse ! »' },
  { expr: 'ça va aller, hein !', meaning: '« T’inquiète, ça va le faire ! »', note: 'Avec le « hein » final obligatoire en fin de phrase.' },
  { expr: 'septante', meaning: 'Soixante-dix (70)', note: 'Tellement plus logique que « soixante-dix ».' },
  { expr: 'nonante', meaning: 'Quatre-vingt-dix (90)', note: 'Tellement plus logique que « quatre-vingt-dix ».' },
  { expr: 'quatre-vingts (en Belgique)', meaning: '80 (et non « huitante » qui est suisse !)', note: 'Piège classique : en Belgique on dit septante, QUATRE-VINGTS et nonante !' },
  { expr: 'du filet américain', meaning: 'De la viande de bœuf crue hachée (tartare)', note: 'Souvent préparé avec câpres, oignons et sauce.' },
  { expr: 'une chicon (chicons au gratin)', meaning: 'Une endive (roulée dans du jambon avec béchamel et fromage)', note: 'À Bruxelles, on dit chicon, jamais endive !' },
];

// ==================================================
// 2. BELGIQUE : PROVINCES, CHEFS-LIEUX & VILLES (11 + 30)
// ==================================================
const BELGIAN_PROVINCES = [
  { name: 'Brabant wallon', capital: 'Wavre', region: 'Wallonie' },
  { name: 'Hainaut', capital: 'Mons', region: 'Wallonie' },
  { name: 'Liège', capital: 'Liège', region: 'Wallonie' },
  { name: 'Luxembourg (province belge)', capital: 'Arlon', region: 'Wallonie' },
  { name: 'Namur', capital: 'Namur', region: 'Wallonie' },
  { name: 'Anvers', capital: 'Anvers', region: 'Flandre' },
  { name: 'Brabant flamand', capital: 'Louvain (Leuven)', region: 'Flandre' },
  { name: 'Flandre-Occidentale', capital: 'Bruges (Brugge)', region: 'Flandre' },
  { name: 'Flandre-Orientale', capital: 'Gand (Gent)', region: 'Flandre' },
  { name: 'Limbourg', capital: 'Hasselt', region: 'Flandre' },
];

const BELGIAN_CITIES_AND_FACTS = [
  { city: 'Bruxelles', zip: '1000', specialty: 'Manneken-Pis, Grand-Place et Atomium', province: 'Région de Bruxelles-Capitale' },
  { city: 'Anvers', zip: '2000', specialty: 'Grand port diamantaire et cathédrale Notre-Dame', province: 'Anvers' },
  { city: 'Liège', zip: '4000', specialty: 'La Cité Ardente, les boulets et la montagne de Bueren', province: 'Liège' },
  { city: 'Gand', zip: '9000', specialty: 'Le Château des Comtes et les cuberdons', province: 'Flandre-Orientale' },
  { city: 'Charleroi', zip: '6000', specialty: 'Le Pays Noir, le Spirou et les carolos', province: 'Hainaut' },
  { city: 'Namur', zip: '5000', specialty: 'La Citadelle, capitale de la Wallonie et les Fêtes de Wallonie', province: 'Namur' },
  { city: 'Mons', zip: '7000', specialty: 'Le Doudou (Ducasse) et le Beffroi', province: 'Hainaut' },
  { city: 'Bruges', zip: '8000', specialty: 'La Venise du Nord et ses canaux médiévaux', province: 'Flandre-Occidentale' },
  { city: 'Louvain (Leuven)', zip: '3000', specialty: 'La plus ancienne université de Belgique (1425) et Stella Artois', province: 'Brabant flamand' },
  { city: 'Louvain-la-Neuve', zip: '1348', specialty: 'Ville universitaire piétonne fondée fin des années 60 et les 24h vélo', province: 'Brabant wallon' },
  { city: 'Wavre', zip: '1300', specialty: 'Le Maca et Walibi Belgium', province: 'Brabant wallon' },
  { city: 'Tournai', zip: '7500', specialty: 'La Cathédrale aux cinq clochers et le Pont des Trous', province: 'Hainaut' },
  { city: 'Arlon', zip: '6700', specialty: 'Le Maitrank et chef-lieu de la province de Luxembourg', province: 'Luxembourg' },
  { city: 'Dinant', zip: '5500', specialty: 'Les couques, la citadelle et Adolphe Sax', province: 'Namur' },
  { city: 'Bastogne', zip: '6600', specialty: 'Le Mardasson et la Bataille des Ardennes (1944)', province: 'Luxembourg' },
  { city: 'Spa', zip: '4900', specialty: 'Les thermes (qui ont donné le mot « spa » !) et le circuit F1', province: 'Liège' },
  { city: 'Ostende', zip: '8400', specialty: 'La Reine des plages sur la mer du Nord', province: 'Flandre-Occidentale' },
  { city: 'Hasselt', zip: '3500', specialty: 'La capitale du genièvre (Jenever) et Pukkelpop', province: 'Limbourg' },
  { city: 'Binche', zip: '7130', specialty: 'Le Carnaval des Gilles qui lancent des oranges sanguines', province: 'Hainaut' },
  { city: 'Durbuy', zip: '6940', specialty: 'Surnommée « la plus petite ville du monde »', province: 'Luxembourg' },
  { city: 'Waterloo', zip: '1410', specialty: 'La Butte du Lion et la défaite de Napoléon en 1815', province: 'Brabant wallon' },
  { city: 'Chimay', zip: '6460', specialty: 'L’abbaye de Scourmont, sa bière trappiste et ses fromages', province: 'Hainaut' },
];

// ==================================================
// 3. HISTOIRE & FIGURES BELGES (40+ questions)
// ==================================================
const BELGIAN_HISTORY_FIGURES: Array<{
  prompt: string;
  answer: string;
  wrongs: [string, string, string];
  punchline: string;
  cat: 'histoire_geo' | 'culture_g' | 'pop_culture' | 'sport_jeux';
}> = [
  {
    prompt: 'En quelle année la Belgique a-t-elle proclamé son indépendance (Révolution belge à Bruxelles) ?',
    answer: '1830',
    wrongs: ['1815', '1848', '1914'],
    punchline: 'Après la représentation de « La Muette de Portici » à La Monnaie en août 1830 !',
    cat: 'histoire_geo',
  },
  {
    prompt: 'Quel jour célèbre-t-on officiellement la Fête nationale belge (serment de Léopold Ier en 1831) ?',
    answer: 'Le 21 juillet',
    wrongs: ['Le 14 juillet', 'Le 27 septembre', 'Le 15 novembre'],
    punchline: 'Le 21 juillet ! Et la veille, tout le monde va au Bal national Place du Jeu de Balle.',
    cat: 'histoire_geo',
  },
  {
    prompt: 'Quel a été le tout premier roi des Belges en 1831 ?',
    answer: 'Léopold Ier',
    wrongs: ['Albert Ier', 'Léopold II', 'Baudouin'],
    punchline: 'Léopold de Saxe-Cobourg-Gotha a prêté serment le 21 juillet 1831.',
    cat: 'histoire_geo',
  },
  {
    prompt: 'Comment s’appelle l’actuel roi des Belges (monté sur le trône en 2013) ?',
    answer: 'Philippe',
    wrongs: ['Albert II', 'Laurent', 'Baudouin II'],
    punchline: 'Le roi Philippe, époux de la reine Mathilde et père de la princesse Élisabeth.',
    cat: 'histoire_geo',
  },
  {
    prompt: 'Quel roi belge était surnommé « le Roi-Chevalier » durant la Première Guerre mondiale ?',
    answer: 'Albert Ier',
    wrongs: ['Léopold II', 'Léopold III', 'Baudouin'],
    punchline: 'Il a tenu le front de l’Yser aux côtés des soldats belges entre 1914 et 1918.',
    cat: 'histoire_geo',
  },
  {
    prompt: 'Combien de langues officielles compte officiellement la Belgique au niveau fédéral ?',
    answer: '3 langues (français, néerlandais, allemand)',
    wrongs: ['2 langues (français et néerlandais)', '4 langues (avec l’anglais)', '1 seule langue officielle'],
    punchline: 'N’oublions jamais nos amis de la Communauté germanophone (Eupen / Saint-Vith) !',
    cat: 'histoire_geo',
  },
  {
    prompt: 'Quel célèbre instrument de musique a été inventé vers 1840 par le Belge Adolphe Sax (né à Dinant) ?',
    answer: 'Le saxophone',
    wrongs: ['L’accordéon', 'La clarinette', 'Le trombone'],
    punchline: 'Dinant en est tellement fière que le pont sur la Meuse est bordé de saxophones géants.',
    cat: 'histoire_geo',
  },
  {
    prompt: 'Quel prêtre et physicien belge (professeur à Louvain) a formulé en 1927 la théorie de l’atome primitif, ancêtre du Big Bang ?',
    answer: 'Georges Lemaître',
    wrongs: ['Zénobe Gramme', 'Ernest Solvay', 'Léo Baekeland'],
    punchline: 'Albert Einstein lui-même a fini par applaudir la théorie de Georges Lemaître !',
    cat: 'histoire_geo',
  },
  {
    prompt: 'Pour quelle grande exposition universelle l’Atomium de Bruxelles a-t-il été construit ?',
    answer: 'L’Exposition universelle de 1958 (Expo 58)',
    wrongs: ['L’Exposition de 1935', 'L’Exposition de 1967', 'L’Exposition de 1889'],
    punchline: 'Il représente un cristal élémentaire de fer agrandi 165 milliards de fois !',
    cat: 'histoire_geo',
  },
  {
    prompt: 'Combien de sphères composent exactement l’Atomium à Bruxelles ?',
    answer: '9 sphères',
    wrongs: ['7 sphères', '8 sphères', '12 sphères'],
    punchline: '9 sphères reliées par 20 tubes (avec ascenseur rapide et vue sur tout Bruxelles).',
    cat: 'histoire_geo',
  },
  {
    prompt: 'En quelle année Napoléon Bonaparte a-t-il été définitivement vaincu à Waterloo (au sud de Bruxelles) ?',
    answer: '18 juin 1815',
    wrongs: ['14 juillet 1812', '2 décembre 1805', '21 juillet 1830'],
    punchline: 'Face aux armées de Wellington et de Blücher — la Butte du Lion veille toujours sur la plaine.',
    cat: 'histoire_geo',
  },
  {
    prompt: 'Comment s’appelle la « petite sœur » féminine du Manneken-Pis installée près de la rue des Bouchers à Bruxelles ?',
    answer: 'Jeanneke-Pis',
    wrongs: ['Manneke-Poes', 'Zinneke-Pis', 'Filleke-Pis'],
    punchline: 'Et il y a même un chien qui fait pipi contre un poteau : Het Zinneke (Zinneke-Pis) !',
    cat: 'histoire_geo',
  },
  {
    prompt: 'Comment s’appelle l’hymne national belge ?',
    answer: 'La Brabançonne',
    wrongs: ['Le Chant des Wallons', 'Le Lion des Flandres', 'La Bruxelloise'],
    punchline: 'Écrit par Jenneval en 1830 sur la musique de François Van Campenhout.',
    cat: 'histoire_geo',
  },
  {
    prompt: 'Dans quel ordre exact apparaissent les trois couleurs du drapeau belge (en partant de la hampe / gauche) ?',
    answer: 'Noir, jaune, rouge',
    wrongs: ['Rouge, jaune, noir', 'Jaune, noir, rouge', 'Noir, rouge, jaune'],
    punchline: 'Noir à gauche, jaune au milieu, rouge à droite (attention, l’Allemagne a ses bandes horizontales !).',
    cat: 'histoire_geo',
  },
  {
    prompt: 'Quel est le surnom affectueux du célèbre petit garçon en bronze qui fait pipi au coin de la rue de l’Étuve à Bruxelles ?',
    answer: 'Manneken-Pis (le Petit Julien)',
    wrongs: ['Ketje-Pis', 'Ptit-Lou', 'Gamin-Bru'],
    punchline: 'Sa garde-robe compte plus de 1 100 costumes différents !',
    cat: 'histoire_geo',
  },
  {
    prompt: 'Quel dessinateur belge a créé « Les Aventures de Tintin » en 1929 ?',
    answer: 'Hergé (Georges Remi)',
    wrongs: ['Peyo', 'André Franquin', 'Edgar P. Jacobs'],
    punchline: 'Et le professeur Tournesol a même son propre modèle dans la réalité (Auguste Piccard) !',
    cat: 'pop_culture',
  },
  {
    prompt: 'Quel auteur belge de BD a créé « Les Schtroumpfs » en 1958 ?',
    answer: 'Peyo (Pierre Culliford)',
    wrongs: ['Hergé', 'Morris', 'Franquin'],
    punchline: 'Né lors d’un dîner quand Peyo a demandé à Franquin : « Passe-moi le… schtroumpf ! » (la salière).',
    cat: 'pop_culture',
  },
  {
    prompt: 'Quel dessinateur belge a créé le cow-boy « Lucky Luke » (qui tire plus vite que son ombre) ?',
    answer: 'Morris (Maurice De Bevere)',
    wrongs: ['Hergé', 'Uderzo', 'Peyo'],
    punchline: 'Épaulé au scénario par le génial René Goscinny !',
    cat: 'pop_culture',
  },
  {
    prompt: 'Quel génie belge de la BD a créé « Gaston Lagaffe » et le « Marsupilami » ?',
    answer: 'André Franquin',
    wrongs: ['Will', 'Jijé', 'Jean Roba'],
    punchline: 'M’enfin ! Sans oublier ses célèbres « Idées noires ».',
    cat: 'pop_culture',
  },
  {
    prompt: 'Quel peintre surréaliste belge a peint « Ceci n’est pas une pipe » (La Trahison des images) ?',
    answer: 'René Magritte',
    wrongs: ['Paul Delvaux', 'James Ensor', 'Pierre Alechinsky'],
    punchline: '« Ceci n’est pas une pipe… c’est une image d’une pipe ! »',
    cat: 'culture_g',
  },
  {
    prompt: 'Quel immense chanteur belge a interprété « Ne me quitte pas », « Amsterdam » et « Le Plat Pays » ?',
    answer: 'Jacques Brel',
    wrongs: ['Adamo', 'Arno', 'Claude Barzotti'],
    punchline: 'Le Grand Jojo et Jacques Brel : deux piliers de la chanson belge.',
    cat: 'pop_culture',
  },
  {
    prompt: 'Quel film belge cultissime de 1992 suit Benoît Poelvoorde dans le rôle du tueur philosophe Ben ?',
    answer: 'C’est arrivé près de chez vous',
    wrongs: ['Dikkenek', 'Les Convoyeurs attendent', 'Toto le héros'],
    punchline: '« Et puis gamin, t’as pas vu ma gamelle ?! » — tourné à Namur et en Wallonie avec un minuscule budget.',
    cat: 'pop_culture',
  },
  {
    prompt: 'Dans le film belge « Dikkenek » (2006), quel acteur incarne l’inoubliable Claudy Focan, directeur des abattoirs d’Anderlecht ?',
    answer: 'François Damiens',
    wrongs: ['Benoît Poelvoorde', 'Bouli Lanners', 'Jean-Luc Couchard'],
    punchline: '« T’es tendu Natacha ! Tu veux une chiclette ? »',
    cat: 'pop_culture',
  },
  {
    prompt: 'Quel acteur belge d’origine bruxelloise, célèbre pour ses coups de pied retournés et « être aware », a tourné Bloodsport et Timecop ?',
    answer: 'Jean-Claude Van Damme (JCVD)',
    wrongs: ['Matthias Schoenaerts', 'Jérémie Renier', 'Olivier Gourmet'],
    punchline: '1 + 1 = 1… ou peut-être 11, selon JCVD !',
    cat: 'pop_culture',
  },
  {
    prompt: 'Quel cycliste belge légendaire, surnommé « Le Cannibale », a remporté 5 Tours de France et 5 Giros ?',
    answer: 'Eddy Merckx',
    wrongs: ['Rik Van Looy', 'Tom Boonen', 'Remco Evenepoel'],
    punchline: '525 victoires professionnelles : le plus grand palmarès de l’histoire du cyclisme mondial.',
    cat: 'sport_jeux',
  },
  {
    prompt: 'Quelle athlète belge spécialiste de l’heptathlon a remporté l’or olympique à Rio (2016), Tokyo (2021) et Paris (2024) ?',
    answer: 'Nafissatou Thiam',
    wrongs: ['Tia Hellebaut', 'Kim Gevaert', 'Cynthia Bolingo'],
    punchline: 'Trois titres olympiques d’affilée en heptathlon : une légende absolue du sport belge !',
    cat: 'sport_jeux',
  },
  {
    prompt: 'Quelle joueuse de tennis belge originaire de Rochefort a remporté 4 fois Roland-Garros et l’or olympique en 2004 ?',
    answer: 'Justine Henin',
    wrongs: ['Kim Clijsters', 'Yanina Wickmayer', 'Elise Mertens'],
    punchline: 'Son revers à une main reste l’un des plus beaux de l’histoire du tennis !',
    cat: 'sport_jeux',
  },
  {
    prompt: 'Quel circuit automobile belge situé dans les Ardennes possède le célèbre enchaînement du Raidillon de l’Eau Rouge ?',
    answer: 'Spa-Francorchamps',
    wrongs: ['Zolder', 'Nivelles-Baulers', 'Mettet'],
    punchline: 'Considéré par presque tous les pilotes de F1 comme le plus beau circuit du monde !',
    cat: 'sport_jeux',
  },
  {
    prompt: 'Quel joueur belge a été élu meilleur joueur de Premier League et capitaine de Manchester City et des Diables Rouges ?',
    answer: 'Kevin De Bruyne (ou Vincent Kompany / Eden Hazard)',
    wrongs: ['Marouane Fellaini', 'Nacer Chadli', 'Thomas Meunier'],
    punchline: 'Une génération dorée qui a emmené la Belgique à la 3e place mondiale en 2018 !',
    cat: 'sport_jeux',
  },
  {
    prompt: 'Quelle position historique les Diables Rouges ont-ils atteinte à la Coupe du monde 2018 en Russie ?',
    answer: '3e place (victoire 2-0 contre l’Angleterre)',
    wrongs: ['2e place (finalistes)', 'Quarts de finale', '4e place'],
    punchline: 'Meilleur résultat de l’histoire de la Belgique en Coupe du monde !',
    cat: 'sport_jeux',
  },
  {
    prompt: 'Quel jeu de cartes traditionnel wallon et belge se joue avec 24 cartes et un atout choisi pour remporter des levées ?',
    answer: 'Le Couyon (ou Couillon)',
    wrongs: ['La Canasta', 'Le Bridge anglais', 'Le Rami'],
    punchline: 'Attention à celui qui « renonce » ou oublie de couper au comptoir du café !',
    cat: 'sport_jeux',
  },
  {
    prompt: 'Quelle course cycliste belge mythique, surnommée « La Doyenne », relie Liège à Bastogne et retour ?',
    answer: 'Liège-Bastogne-Liège',
    wrongs: ['Le Tour des Flandres', 'La Flèche wallonne', 'Gand-Wevelgem'],
    punchline: 'Créée en 1892, avec la terrible côte de la Redoute !',
    cat: 'sport_jeux',
  },
];

// ==================================================
// 4. BEAUF / BARAKI / COMPTOIR BELGE (30 questions)
// ==================================================
const BELGIAN_BEAUF_HUMOR: Array<{
  prompt: string;
  answer: string;
  wrongs: [string, string, string];
  punchline: string;
}> = [
  {
    prompt: 'Selon la légende de toutes les kermesses wallonnes, quelle bière mythique en canette verte tient le baraki de compétition dès 10h du matin ?',
    answer: 'Une Cara Pils (tiède de préférence)',
    wrongs: ['Une Westvleteren 12', 'Un champagne millésimé', 'Un thé glacé bio'],
    punchline: '« C’est d’la Cara, fieu ! » — immortalisée par le fameux reportage Strip-Tease.',
  },
  {
    prompt: 'Dans une friterie belge, quelle est la commande ultime pour caler n’importe quel estomac après une guindaille ?',
    answer: 'Une mitraillette fricadelle sauce andalouse',
    wrongs: ['Une salade quinoa-avocat', 'Trois bâtonnets de carotte', 'Un sushi saumon'],
    punchline: 'Frites dedans, fricadelle fendue, et sauce qui coule partout sur les doigts.',
  },
  {
    prompt: 'Que répond automatiquement un Belge quand quelqu’un demande s’il pleut dehors ?',
    answer: '« Non, ça drache ! »',
    wrongs: ['« Il y a quelques précipitations ! »', '« On dirait la Côte d’Azur ! »', '« C’est de la bruine normande ! »'],
    punchline: 'Avec une petite laine par-dessus le tee-shirt, au cas où.',
  },
  {
    prompt: 'Quel est le véritable sport national sur la digue de Blankenberge ou d’Ostende dès qu’il y a un rayon de soleil ?',
    answer: 'Faire la course en cuistax en klaxonnant les piétons',
    wrongs: ['Le ski nautique extrême', 'Le polo sur sable', 'La plongée en eaux claires'],
    punchline: 'Suivi d’une gaufre chaude et d’une glace avant de reprendre la E40 dans les bouchons.',
  },
  {
    prompt: 'Que contient officiellement une fricadelle selon le secret le mieux gardé des friteries belges ?',
    answer: 'Personne ne le sait vraiment… et il vaut mieux ne pas poser la question',
    wrongs: ['100 % filet pur de bœuf wagyu', 'Du saumon de Norvège', 'Uniquement du tofu bio'],
    punchline: 'Chut, c’est bon quand c’est bien cuit dans le blanc de bœuf, pose pas de questions !',
  },
  {
    prompt: 'Quelle est la règle sacrée concernant la cuisson des vraies frites belges ?',
    answer: 'Deux bains de cuisson (d’abord précuisson douce, puis saisie bien chaude, idéalement au blanc de bœuf)',
    wrongs: ['Un passage de 4 minutes au micro-ondes', 'Cuisson à l’eau bouillante', 'Un seul bain tiède à l’huile d’olive'],
    punchline: 'Croustillantes dehors, fondantes dedans : ne touchez pas à notre patrimoine UNESCO !',
  },
  {
    prompt: 'Quelle phrase sort inévitablement Tonton Marcel quand un Français ose appeler nos frites « French fries » ?',
    answer: '« Les frites sont BELGES, hein fieu ! »',
    wrongs: ['« Oui, elles viennent de Marseille ! »', '« C’est sûrement américain ! »', '« Peu importe, mets du ketchup ! »'],
    punchline: 'Sujet extrêmement sensible à table : ne lancez jamais ce débat après deux Orval.',
  },
  {
    prompt: 'Dans quel ordre sacré les Belges commandent-ils à la friterie quand la file sort jusque sur le trottoir ?',
    answer: 'On réfléchit 15 minutes et on change quand même d’avis devant le comptoir pour la sauce',
    wrongs: ['On commande en silence par SMS', 'On prend uniquement une petite frite sans sel', 'On repart sans manger'],
    punchline: '« Et avec ceci ? — Mets-moi encore une viandelle et un mexicano, allez ! »',
  },
  {
    prompt: 'Quel accessoire indispensable orne le tableau de bord du beauf belge sur le chemin du camping à Durbuy ?',
    answer: 'Une peluche ou un autocollant des Diables Rouges qui date de 2018',
    wrongs: ['Un diffuseur de lavande bio', 'Un sextant de marine', 'Un livre de poésie'],
    punchline: 'Et les rétroviseurs encore équipés de leurs housses noir-jaune-rouge légèrement décolorées.',
  },
  {
    prompt: 'Quand un Belge veut dire « Tenez ! » en vous tendant une bière fraîche, que dit-il presque toujours ?',
    answer: '« S’il vous plaît ! »',
    wrongs: ['« Merci beaucoup ! »', '« Bon appétit ! »', '« À la revoyure ! »'],
    punchline: 'Un mystère absolu pour nos voisins français qui répondent « Merci… mais pourquoi tu me dis s’il te plaît ? ».',
  },
  {
    prompt: 'Quelle émission documentaire belge légendaire a immortalisé les personnages les plus lunaires et attachants du pays ?',
    answer: 'Strip-Tease (et Tout ça ne nous rendra pas le Congo)',
    wrongs: ['Top Chef Belgique', 'Fort Boyard', 'Des racines et des ailes'],
    punchline: '« La soucoupe et le perroquet », « Docteur Lulu », « Faut pas pousser » : du pur génie télévisuel belge.',
  },
  {
    prompt: 'Complétez ce célèbre slogan de soirée étudiante ou de guindaille en Belgique : « À la bonne vôtre... »',
    answer: '« ...et à la prochaine tournée, hein fieu ! »',
    wrongs: ['« ...et au lit à 21h ! »', '« ...un verre d’eau tiède pour tout le monde ! »', '« ...demain on court un marathon ! »'],
    punchline: 'Avec le traditionnel « Santé ! » en se regardant droit dans les yeux.',
  },
  {
    prompt: 'Quelle phrase prononce le papa belge quand il regarde la facture de chauffage en plein mois de novembre ?',
    answer: '« Mets un gros pull en laine, il fait pas si cru dans le salon ! »',
    wrongs: ['« Montons le thermostat à 26 degrés ! »', '« Ouvrons toutes les fenêtres pour aérer ! »', '« On va vivre dans le frigo ! »'],
    punchline: '« Et éteins la lumière dans le hall, c’est pas le Palais royal ici ! »',
  },
  {
    prompt: 'Dans un café belge, que fait un vrai connaisseur quand on lui sert une bière spéciale avec son verre officiel ?',
    answer: 'Il vérifie qu’elle est bien servie dans le BON verre de la marque (et sinon il râle gentiment)',
    wrongs: ['Il la boit directement au goulot', 'Il rajoute trois glaçons dedans', 'Il la verse dans un mug à café'],
    punchline: 'Servir une Orval dans un verre de Jupiler est considéré comme un crime de lèse-majesté en Belgique.',
  },
  {
    prompt: 'Que répond-on en Belgique quand quelqu’un demande l’heure à 19h45 ?',
    answer: '« Huit heures moins quart ! » (sans le « le »)',
    wrongs: ['« Dix-neuf heures quarante-cinq précises ! »', '« Quatre heures et demie ! »', '« Demain tantôt ! »'],
    punchline: 'Simple, rapide, efficace — et à 20h10, « huit heures dix » !',
  },
  {
    prompt: 'Quel est le réflexe immédiat de toute famille belge dès le premier week-end de soleil à 19 degrés ?',
    answer: 'Sortir le barbecue, les brochettes et bloquer la E411 direction les Ardennes ou la E40 vers la Côte',
    wrongs: ['Rester enfermé à regarder la pluie', 'Faire du ski de fond', 'Peindre la cave'],
    punchline: 'Deux heures de file à Bierges pour finir au soleil avec une bonne bière fraîche.',
  },
];

// ==================================================
// 5. APÉRO, BIÈRES TRAPPISTES & BOUFFE BELGE (30 * 2)
// ==================================================
const BELGIAN_BEERS_AND_FOOD: Array<{
  item: string;
  fact: string;
  origin: string;
  punchline: string;
}> = [
  { item: 'l’Orval', fact: 'Bière trappiste célèbre pour son verre calice et son logo de truite avec un anneau d’or', origin: 'Gaume (Province de Luxembourg)', punchline: 'Seule trappiste à n’avoir qu’une seule bière grand public, refermentée en bouteille.' },
  { item: 'la Chimay Bleue', fact: 'Bière trappiste brune puissante (9°) brassée à l’abbaye de Scourmont', origin: 'Chimay (Hainaut)', punchline: 'Existe aussi en Rouge (7°), Triple/Blanche (8°) et Dorée (4,8°) !' },
  { item: 'la Rochefort 10', fact: 'Bière trappiste brune corsée à 11,3° avec capsule bleue', origin: 'Rochefort (Namur)', punchline: 'Un monument à déguster doucement au coin du feu.' },
  { item: 'la Westmalle Tripel', fact: 'Souvent considérée comme la « mère de toutes les triples » trappistes (9,5°)', origin: 'Malle (Anvers)', punchline: 'Brassée par les moines trappistes depuis 1934 sous cette forme.' },
  { item: 'la Westvleteren 12', fact: 'Bière trappiste ultra-rare sans étiquette, souvent élue meilleure bière du monde', origin: 'Vleteren (Flandre-Occidentale)', punchline: 'Vendue uniquement sur réservation directe à l’abbaye Saint-Sixte !' },
  { item: 'la Chouffe', fact: 'Bière blonde dorée reconnaissable à son petit lutin Marcel au bonnet rouge', origin: 'Achouffe (Ardennes / Luxembourg)', punchline: 'Attention aux 8° qui passent tout seuls comme du petit lait.' },
  { item: 'la Duvel', fact: 'Bière blonde forte (8,5°) dont le nom signifie « Diable » en dialecte flamand', origin: 'Puurs-Sint-Amands (Anvers)', punchline: 'Célèbre pour son col de mousse généreux et son verre tulipe.' },
  { item: 'la Kwak', fact: 'Bière ambrée célèbre pour son verre en forme de sablier posé sur un support en bois', origin: 'Buggenhout (Flandre-Orientale)', punchline: 'Si vous buvez trop vite, elle fait « KWAK ! » dans votre nez !' },
  { item: 'la Kriek Lambic', fact: 'Bière de fermentation spontanée macérée avec de vraies cerises acides', origin: 'Pajottenland / Vallée de la Senne (Bruxelles)', punchline: 'Acidulée, rafraîchissante et 100 % typique de la région bruxelloise.' },
  { item: 'les boulets à la liégeoise', fact: 'Grosses boulettes de viande nappées d’une sauce aigre-douce au sirop de Liège et raisins secs', origin: 'Liège', punchline: 'Indissociables d’une grosse portion de frites et de mayonnaise !' },
  { item: 'le waterzooi', fact: 'Mijoté crémeux de poulet (ou de poisson) aux légumes et bouillon lié à la crème et au jaune d’œuf', origin: 'Gand (Flandre-Orientale)', punchline: 'À l’origine préparé avec du poisson de l’Escaut avant de devenir célèbre au poulet.' },
  { item: 'le stoemp', fact: 'Purée rustique de pommes de terre écrasées avec des légumes (carottes, poireaux, choux...)', origin: 'Bruxelles', punchline: 'Servi traditionnellement avec une grosse saucisse de campagne ou du boudin.' },
  { item: 'les tomates-crevettes', fact: 'Tomates farcies de petites crevettes grises de la mer du Nord mélangées à la mayonnaise', origin: 'Côte belge / Bruxelles', punchline: 'L’entrée royale de toutes les brasseries belges.' },
  { item: 'la dame blanche', fact: 'Glace vanille arrosée de chocolat noir fondu bien chaud et chantilly', origin: 'Belgique (brasseries)', punchline: 'Le dessert obligatoire pour finir en beauté.' },
  { item: 'la gaufre de Liège', fact: 'Gaufre dense, ronde et caramélisée grâce aux gros morceaux de sucre perlé', origin: 'Liège', punchline: 'À manger bien chaude directement dans la rue (sans sucre impalpable) !' },
  { item: 'la gaufre de Bruxelles', fact: 'Grande gaufre rectangulaire très légère et croustillante, servie avec chantilly ou sucre impalpable', origin: 'Bruxelles', punchline: 'Plus légère que la liégeoise — idéale avec des fraises.' },
  { item: 'le speculoos', fact: 'Biscuit croquant brun parfumé à la cassonade, cannelle et épices d’hiver', origin: 'Flandre / Belgique', punchline: 'Décliné même en pâte à tartiner qui rend fou toute l’Europe.' },
  { item: 'le cuberdon', fact: 'Confiserie conique violette (surnommée « chapeau de curé » ou « neuzeke ») au cœur coulant à la framboise', origin: 'Gand / Flandre', punchline: 'Impossible à exporter facilement car il cristallise en quelques semaines !' },
  { item: 'les chicons au gratin', fact: 'Endives braisées enroulées dans du jambon, nappées de béchamel et gratinées au fromage', origin: 'Belgique (Bruxelles / Wallonie)', punchline: 'Le plat d’hiver réconfortant n°1 en Belgique.' },
  { item: 'l’anguille au vert', fact: 'Spécialité flamande d’anguilles cuites dans une sauce verte aux herbes fraîches', origin: 'Région de l’Escaut (Flandre)', punchline: 'Cerfeuil, oseille, persil, menthe et estragon.' },
  { item: 'le pâté gaumais', fact: 'Tourte dorée farcie de viande de porc marinée au vin blanc et aux épices', origin: 'Gaume (Virton / Luxembourg)', punchline: 'Protégé par une IGP européenne, à manger chaud ou froid !' },
  { item: 'la tarte au maton', fact: 'Tarte feuilletée garnie de lait caillé (maton), œufs et amandes', origin: 'Grammont / Geraardsbergen (Flandre-Orientale)', punchline: 'Première pâtisserie belge à avoir décroché une IGP européenne !' },
  { item: 'la tarte al djote', fact: 'Tarte salée garnie de bettes, fromage frais fermenté (boulette de Nivelles), persil et beurre', origin: 'Nivelles (Brabant wallon)', punchline: 'Servie brûlante avec une noix de beurre fondu dessus !' },
  { item: 'le boudin blanc de Liège', fact: 'Saucisse blanche moelleuse parfumée à la marjolaine', origin: 'Liège', punchline: 'Délicieux poêlé avec de la compote de pommes.' },
];

export function generateBelgiumPackQuestions(): Question[] {
  const out: Question[] = [];

  // 1. Belgicisms (60 * 2 = 120 questions alternating beauf / histoire_geo)
  const allMeanings = BELGICISMS.map((b) => b.meaning);
  const allExprs = BELGICISMS.map((b) => b.expr);
  BELGICISMS.forEach((b, idx) => {
    const wrongMeanings = seededPick(
      allMeanings.filter((m) => m !== b.meaning),
      `bm-${idx}`,
      3
    );
    out.push({
      id: `be-idiom-m-${idx}`,
      category: idx % 2 === 0 ? 'beauf' : 'histoire_geo',
      prompt: `En bon belge, que signifie l’expression « ${b.expr} » ?`,
      options: [b.meaning, wrongMeanings[0], wrongMeanings[1], wrongMeanings[2]],
      correctIndex: 0,
      punchline: b.note,
    });

    const wrongExprs = seededPick(
      allExprs.filter((e) => e !== b.expr),
      `be-${idx}`,
      3
    );
    out.push({
      id: `be-idiom-e-${idx}`,
      category: idx % 2 === 0 ? 'histoire_geo' : 'beauf',
      prompt: `Quel belgicisme veut dire : « ${b.meaning} » ?`,
      options: [b.expr, wrongExprs[0], wrongExprs[1], wrongExprs[2]],
      correctIndex: 0,
      punchline: `« ${b.expr} » ! ${b.note}`,
    });
  });

  // 2. Belgian Provinces -> chef-lieu & region (20 questions)
  const allCaps = BELGIAN_PROVINCES.map((p) => p.capital);
  const allProvs = BELGIAN_PROVINCES.map((p) => p.name);
  BELGIAN_PROVINCES.forEach((p, idx) => {
    const wrongCaps = seededPick(
      allCaps.filter((c) => c !== p.capital),
      `bpc-${idx}`,
      3
    );
    out.push({
      id: `be-prov-cap-${idx}`,
      category: 'histoire_geo',
      prompt: `Quel est le chef-lieu de la province belge de « ${p.name} » ?`,
      options: [p.capital, wrongCaps[0], wrongCaps[1], wrongCaps[2]],
      correctIndex: 0,
      punchline: `${p.capital} est le chef-lieu de la province de ${p.name} (${p.region}).`,
    });

    if (p.name !== p.capital) {
      const wrongProvs = seededPick(
        allProvs.filter((n) => n !== p.name),
        `bpn-${idx}`,
        3
      );
      out.push({
        id: `be-prov-name-${idx}`,
        category: 'histoire_geo',
        prompt: `De quelle province belge la ville de ${p.capital} est-elle le chef-lieu ?`,
        options: [p.name, wrongProvs[0], wrongProvs[1], wrongProvs[2]],
        correctIndex: 0,
        punchline: `${p.capital} est le chef-lieu du ${p.name} (${p.region}) !`,
      });
    }
  });

  // 3. Belgian Cities -> postal code, province & specialty (66 questions)
  const allZips = BELGIAN_CITIES_AND_FACTS.map((c) => c.zip);
  const allCityNames = BELGIAN_CITIES_AND_FACTS.map((c) => c.city);
  BELGIAN_CITIES_AND_FACTS.forEach((c, idx) => {
    const wrongZips = seededPick(
      allZips.filter((z) => z !== c.zip),
      `bcz-${idx}`,
      3
    );
    out.push({
      id: `be-city-zip-${idx}`,
      category: 'histoire_geo',
      prompt: `Quel est le code postal de la ville belge de ${c.city} ?`,
      options: [c.zip, wrongZips[0], wrongZips[1], wrongZips[2]],
      correctIndex: 0,
      punchline: `${c.city} = ${c.zip} (${c.province}) : ${c.specialty}.`,
    });

    const wrongCities = seededPick(
      allCityNames.filter((n) => n !== c.city),
      `bcs-${idx}`,
      3
    );
    out.push({
      id: `be-city-spec-${idx}`,
      category: 'histoire_geo',
      prompt: `Quelle ville belge est célèbre pour : ${c.specialty.toLowerCase()} ?`,
      options: [c.city, wrongCities[0], wrongCities[1], wrongCities[2]],
      correctIndex: 0,
      punchline: `C’est ${c.city} (${c.zip}, ${c.province}) !`,
    });
  });

  // 4. Belgian History & Famous Belgians (32 questions)
  BELGIAN_HISTORY_FIGURES.forEach((item, idx) => {
    out.push({
      id: `be-hist-${idx}`,
      category: item.cat,
      prompt: item.prompt,
      options: [item.answer, item.wrongs[0], item.wrongs[1], item.wrongs[2]],
      correctIndex: 0,
      punchline: item.punchline,
    });
  });

  // 5. Belgian Beauf / Baraki / Friterie Humor (16 questions)
  BELGIAN_BEAUF_HUMOR.forEach((item, idx) => {
    out.push({
      id: `be-baraki-${idx}`,
      category: 'beauf',
      prompt: item.prompt,
      options: [item.answer, item.wrongs[0], item.wrongs[1], item.wrongs[2]],
      correctIndex: 0,
      punchline: item.punchline,
    });
  });

  // 6. Belgian Beers & Terroir Food (24 * 2 = 48 questions)
  const origins = Array.from(new Set(BELGIAN_BEERS_AND_FOOD.map((x) => x.origin)));
  const items = BELGIAN_BEERS_AND_FOOD.map((x) => x.item.replace(/^(l’|la |le |les )/, ''));
  BELGIAN_BEERS_AND_FOOD.forEach((bf, idx) => {
    const wrongOrig = seededPick(
      origins.filter((o) => o !== bf.origin),
      `bfo-${idx}`,
      3
    );
    out.push({
      id: `be-food-orig-${idx}`,
      category: 'apero',
      prompt: `De quelle ville ou région de Belgique provient ${bf.item} ?`,
      options: [bf.origin, wrongOrig[0], wrongOrig[1], wrongOrig[2]],
      correctIndex: 0,
      punchline: `${bf.item} (${bf.origin}) : ${bf.punchline}`,
    });

    const wrongItems = seededPick(
      items.filter((it) => it !== bf.item.replace(/^(l’|la |le |les )/, '')),
      `bfi-${idx}`,
      3
    );
    out.push({
      id: `be-food-fact-${idx}`,
      category: 'apero',
      prompt: `Quelle spécialité ou bière belge correspond à cette description : « ${bf.fact} » ?`,
      options: [
        bf.item.replace(/^(l’|la |le |les )/, ''),
        wrongItems[0],
        wrongItems[1],
        wrongItems[2],
      ],
      correctIndex: 0,
      punchline: `${bf.item} (${bf.origin}) : ${bf.punchline}`,
    });
  });

  return out;
}
