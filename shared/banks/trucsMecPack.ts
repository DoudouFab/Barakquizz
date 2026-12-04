import type { DifficultyLevel, Question } from '../types';

/**
 * Catégorie « Trucs de Mec » :
 * Bricolage, mécanique auto, barbecue, gaming, ciné d'action, codes de potes
 * et mythes masculins du dimanche. Zéro blabla, zéro indice gratuit.
 */

type CuratedMecItem = Omit<Question, 'id' | 'category'>;

const CURATED_MEC_QUESTIONS: CuratedMecItem[] = [
  {
    subType: 'mec-curated',
    theme: 'Auto & Tableau de bord',
    difficulty: 'facile',
    prompt: 'Comment savoir de quel côté se trouve la trappe à carburant d’une voiture de location sans même descendre ?',
    options: [
      'La petite flèche triangulaire à côté de l’icône pompe à essence sur le tableau de bord',
      'C’est toujours du côté opposé au pot d’échappement',
      'La couleur du voyant de réserve l’indique',
      'Le côté du bouchon d’huile sous le capot',
    ],
    correctIndex: 0,
    punchline: 'Le meilleur secret d’automobiliste depuis 1986 : regarde la petite flèche à côté du logo pompe !',
  },
  {
    subType: 'mec-curated',
    theme: 'Bricolage & Clés',
    difficulty: 'moyen',
    prompt: 'Quelle taille de clé plate correspond exactement à un écrou ou boulon hexagonal standard M8 ?',
    options: ['13 mm', '10 mm', '15 mm', '17 mm'],
    correctIndex: 0,
    punchline: 'M6 = clé de 10 (celle qu’on perd tout le temps !), M8 = clé de 13, M12 = clé de 19 !',
  },
  {
    subType: 'mec-curated',
    theme: 'Bricolage · Visseuse',
    difficulty: 'facile',
    prompt: 'À quoi sert la bague numérotée de 1 à 20 juste derrière le mandrin d’une perceuse-visseuse ?',
    options: [
      'Régler le limiteur de couple pour arrêter de serrer avant de fendre le bois ou foirer la vis',
      'Choisir le diamètre du foret en millimètres',
      'Afficher le pourcentage de batterie restant',
      'Bloquer la marche arrière en mode percussion',
    ],
    correctIndex: 0,
    punchline: 'Finis les pas de vis explosés dans du contreplaqué Ikea : passe-la sur le petit foret uniquement pour percer !',
  },
  {
    subType: 'mec-curated',
    theme: 'Auto & Huile moteur',
    difficulty: 'moyen',
    prompt: 'Que signifie la lettre « W » sur un bidon d’huile moteur « 10W-40 » ?',
    options: [
      'Winter (viscosité à froid en hiver)',
      'Weight (poids total de l’additif)',
      'Watt (résistance électrique thermique)',
      'Waterproof (protection contre la condensation)',
    ],
    correctIndex: 0,
    punchline: '10W = fluidité au démarrage à froid en hiver ; 40 = tenue de l’huile moteur bien chaud à 100 °C !',
  },
  {
    subType: 'mec-curated',
    theme: 'Auto & Pneus',
    difficulty: 'difficile',
    prompt: 'Sur un flanc de pneu « 205/55 R16 », que mesure le nombre « 55 » ?',
    options: [
      'La hauteur du flanc exprimée en pourcentage de la largeur (55 % de 205 mm)',
      'La hauteur exacte du pneu en millimètres',
      'La charge maximale de 550 kg par roue',
      'La profondeur minimale de sculpture à 5,5 mm',
    ],
    correctIndex: 0,
    punchline: '205 mm de large, hauteur = 55 % de 205 mm, structure Radiale, jante de 16 pouces !',
  },
  {
    subType: 'mec-curated',
    theme: 'Barbecue & Viande',
    difficulty: 'facile',
    prompt: 'Pourquoi ne faut-il JAMAIS piquer les saucisses ou merguez avec une fourchette sur le barbecue ?',
    options: [
      'Le gras et le jus s’échappent, sèchent la viande et provoquent de grosses flammes sur les braises',
      'Le métal de la fourchette refroidit la grille en fonte',
      'Ça annule le goût fumé du charbon de bois',
      'Le boyau risque d’exploser seulement quand il est percé',
    ],
    correctIndex: 0,
    punchline: 'Toujours la pince ! (Et ne pas oublier les deux petits clics à vide obligatoires pour la calibrer.)',
  },
  {
    subType: 'mec-curated',
    theme: 'Barbecue & Cuisson',
    difficulty: 'moyen',
    prompt: 'Pourquoi laisser reposer une grosse côte à l’os 5 à 10 minutes sous papier alu après l’avoir sortie du grill ?',
    options: [
      'Pour que les fibres se détendent et que le jus se répartisse au lieu de finir dans l’assiette au premier coup de couteau',
      'Pour terminer la cuisson de la croûte extérieure',
      'Pour faire baisser le taux de sel de surface',
      'Pour éviter que le couteau ne se voile à chaud',
    ],
    correctIndex: 0,
    punchline: 'Couper tout de suite = mare rouge sur la planche et viande sèche ; 7 minutes de repos = steak parfait !',
  },
  {
    subType: 'mec-curated',
    theme: 'Électricité belge (RGIE)',
    difficulty: 'moyen',
    prompt: 'En électricité domestique belge, à quoi correspond obligatoirement le fil bicolore vert et jaune ?',
    options: [
      'La mise à la terre (protection)',
      'Le conducteur neutre',
      'La phase principale 230 V',
      'Le fil pilote du thermostat',
    ],
    correctIndex: 0,
    punchline: 'Vert/jaune = Terre, Bleu = Neutre, Brun/Noir/Gris = Phase ! (Vérifie quand même au testeur avant de toucher.)',
  },
  {
    subType: 'mec-curated',
    theme: 'Gaming culte · Konami',
    difficulty: 'facile',
    prompt: 'Quelle est la séquence exacte du légendaire « Code Konami » ?',
    options: [
      'Haut, Haut, Bas, Bas, Gauche, Droite, Gauche, Droite, B, A',
      'Haut, Bas, Haut, Bas, Gauche, Droite, A, B',
      'Gauche, Droite, Haut, Bas, Carré, Croix, Rond',
      'Haut, Haut, Gauche, Droite, Bas, Bas, Start, Select',
    ],
    correctIndex: 0,
    punchline: 'Inventé en 1986 par Kazuhisa Hashimoto sur Gradius et immortalisé dans Contra (30 vies d’un coup) !',
  },
  {
    subType: 'mec-curated',
    theme: 'Bricolage · Visserie',
    difficulty: 'moyen',
    prompt: 'À quoi reconnaît-on visuellement un embout « Torx » (T15, T20, T25…) ?',
    options: [
      'Une empreinte en forme d’étoile à 6 branches',
      'Une fente droite classique',
      'Une croix simple à 4 branches',
      'Un carré plein à 4 côtés',
    ],
    correctIndex: 0,
    punchline: 'Torx = l’étoile à 6 branches qui ne dérape presque jamais comparée au vieux cruciforme !',
  },
  {
    subType: 'mec-curated',
    theme: 'Bricolage · Placo',
    difficulty: 'moyen',
    prompt: 'Quelle cheville s’écarte en parapluie derrière une plaque de plâtre (Gyproc/Placo) pour tenir une étagère lourde ?',
    options: [
      'La cheville métallique à expansion (type Molly)',
      'La cheville à frapper en nylon lisse',
      'Le goujon d’ancrage pour béton armé',
      'La cheville bois cannelée',
    ],
    correctIndex: 0,
    punchline: 'La cheville Molly (avec la pince à sertir) sauve ton meuble TV d’un atterrissage nocturne sur le parquet !',
  },
  {
    subType: 'mec-curated',
    theme: 'Ciné d’action · Die Hard',
    difficulty: 'facile',
    prompt: 'Dans « Piège de cristal » (Die Hard, 1988), quel cri lâche John McClane dans les conduits d’aération du Nakatomi Plaza ?',
    options: [
      '« Yippee-ki-yay, pauvre con ! »',
      '« Hasta la vista, baby ! »',
      '« I’ll be back ! »',
      '« Ne touche jamais à ma bagnole ! »',
    ],
    correctIndex: 0,
    punchline: 'Et oui, c’est officiellement un film de Noël pour la moitié de la planète !',
  },
  {
    subType: 'mec-curated',
    theme: 'Ciné d’action · Fast & Furious',
    difficulty: 'facile',
    prompt: 'Quel mot répète obsessionnellement Dominic Toretto dans toute la saga « Fast & Furious » comme excuse à n’importe quelle cascade impossible ?',
    options: ['« La famille »', '« Le turbo »', '« L’asphalte »', '« Le respect »'],
    correctIndex: 0,
    punchline: 'Même en envoyant une Pontiac Fiero dans l’espace en 2021, rien ne bat la famille et une Corona bien fraîche !',
  },
  {
    subType: 'mec-curated',
    theme: 'Ciné d’action · John Wick',
    difficulty: 'moyen',
    prompt: 'Quel événement déclenche la vengeance absolue de John Wick dans le tout premier film (2014) ?',
    options: [
      'Le vol de sa Mustang 1969 et la mort du chiot beagle laissé par sa femme défunte',
      'L’enlèvement de son frère jumeau à Rome',
      'Une dette de poker perdue au Continental',
      'La destruction de son costume sur mesure',
    ],
    correctIndex: 0,
    punchline: 'Règle n°1 du cinéma d’action : ne JAMAIS toucher au chien de Keanu Reeves.',
  },
  {
    subType: 'mec-curated',
    theme: 'Gaming & Réseau',
    difficulty: 'moyen',
    prompt: 'En jeu vidéo en ligne, à quoi correspond concrètement un « ping » à 180 ms ?',
    options: [
      'Le temps aller-retour du signal entre ton PC/console et le serveur (gros lag garanti)',
      'Le nombre d’images affichées par seconde à l’écran',
      'La température du processeur graphique en jeu',
      'Le taux de compression audio du chat vocal',
    ],
    correctIndex: 0,
    punchline: 'À 15 ms tu gagnes le duel ; à 180 ms tu es déjà mort derrière un mur depuis deux secondes !',
  },
  {
    subType: 'mec-curated',
    theme: 'Codes de potes',
    difficulty: 'facile',
    prompt: 'Règle non écrite sacrée sur trois urinoirs alignés quand un mec est déjà installé tout à gauche :',
    options: [
      'Prendre impérativement celui tout à droite pour laisser un urinoir tampon au milieu',
      'Se coller directement à celui du milieu pour discuter',
      'Attendre dehors que la pièce soit vide',
      'Choisir celui du milieu pour montrer son assurance',
    ],
    correctIndex: 0,
    punchline: 'S’installer au milieu quand les deux bouts sont libres déclenche l’alerte rouge immédiate !',
  },
  {
    subType: 'mec-curated',
    theme: 'Bricolage & Montage',
    difficulty: 'facile',
    prompt: 'Quand un meuble en kit est enfin monté mais qu’il reste quatre vis et trois chevilles en bois sur le tapis :',
    options: [
      '« C’est des pièces de rechange, ça bougera pas ! » (puis on les met dans le pot à vis)',
      'On démonte intégralement l’armoire pour tout reprendre',
      'On appelle directement le service après-vente suédois',
      'On jette le meuble et on passe au suivant',
    ],
    correctIndex: 0,
    punchline: 'Tant que l’étagère ne tangue pas trop quand on pousse un coup du pied, c’est validé par l’ingénierie !',
  },
  {
    subType: 'mec-curated',
    theme: 'Ciné culte · Fight Club',
    difficulty: 'facile',
    prompt: 'Quelle est la première règle du « Fight Club » ?',
    options: [
      'Il est interdit de parler du Fight Club',
      'Pas de chaussures ni de montre sur le ring',
      'Un seul combat par samedi soir',
      'Toujours saluer son adversaire avant le gong',
    ],
    correctIndex: 0,
    punchline: 'Et la deuxième règle : il est interdit de parler du Fight Club !',
  },
  {
    subType: 'mec-curated',
    theme: 'Barbecue & Température',
    difficulty: 'difficile',
    prompt: 'Quelle température à cœur au thermomètre donne un steak de bœuf parfaitement « saignant » ?',
    options: ['52 à 55 °C', '38 à 40 °C', '72 à 75 °C', '90 °C'],
    correctIndex: 0,
    punchline: '52–55 °C saignant, ~60 °C à point, 70 °C+ tu viens de cuisiner une semelle de chaussure !',
  },
  {
    subType: 'mec-curated',
    theme: 'Codes & Tech',
    difficulty: 'facile',
    prompt: 'Pourquoi aucun mec ne jette jamais la vieille boîte à chaussures pleine de câbles Péritel, chargeurs Nokia et vis orphelines ?',
    options: [
      '« Le jour où on en aura besoin dans 9 ans, on sera bien contents de l’avoir gardé ! »',
      'Parce que le cuivre intérieur vaut 400 € à la revente',
      'Par obligation légale de garantie constructeur',
      'Pour calibrer le poids des cartons au déménagement',
    ],
    correctIndex: 0,
    punchline: 'Le Saint Graal : le jour où quelqu’un cherche enfin un vieux câble VGA, tu sors le carton en triomphe.',
  },
];

interface MecToolEntry {
  item: string;
  domain: string;
  role: string;
  note: string;
  difficulty: DifficultyLevel;
}

const MEC_TOOLS_DATA: MecToolEntry[] = [
  {
    item: 'La clé Allen (six pans mâle)',
    domain: 'Bricolage',
    role: 'Petite clé coudée en L à section hexagonale indispensable pour monter presque tous les meubles en kit',
    note: 'Le tiroir de cuisine en contient généralement douze identiques.',
    difficulty: 'facile',
  },
  {
    item: 'La pince multiprise',
    domain: 'Bricolage & Plomberie',
    role: 'Pince à mâchoire crantée réglable sur plusieurs crans pour serrer tuyaux, écrous ou siphons',
    note: 'L’outil universel qui dépanne 80 % des fuites d’évier.',
    difficulty: 'facile',
  },
  {
    item: 'Le ruban Téflon (PTFE)',
    domain: 'Plomberie',
    role: 'Ruban blanc très fin enroulé sur un filetage de raccord d’eau pour assurer l’étanchéité sans fuite',
    note: 'Toujours l’enrouler dans le sens où l’on va visser pour qu’il ne se déroule pas !',
    difficulty: 'moyen',
  },
  {
    item: 'Le niveau à bulle',
    domain: 'Bricolage',
    role: 'Règle munie de fioles liquides pour vérifier qu’une étagère est parfaitement horizontale ou verticale',
    note: 'Même si ton mur de maison belge de 1920, lui, n’est jamais d’équerre.',
    difficulty: 'facile',
  },
  {
    item: 'La douille de 10 mm',
    domain: 'Mécanique',
    role: 'L’embout de cliquet le plus utilisé sur une voiture ou moto… et le premier qui disparaît de la mallette',
    note: 'Mème mondial des mécanos : la 10 mm finit toujours dans une autre dimension.',
    difficulty: 'facile',
  },
  {
    item: 'La clé dynamométrique',
    domain: 'Mécanique & Vélo',
    role: 'Clé spéciale qui fait « clic » une fois atteint le couple exact en Nm pour ne rien casser ni desserrer',
    note: 'Vitale pour serrer jantes alu, culasses ou cadres carbone !',
    difficulty: 'difficile',
  },
  {
    item: 'Le multimètre',
    domain: 'Électricité',
    role: 'Appareil de poche avec deux pointes servant à mesurer tension (Volts), courant et continuité d’un fil',
    note: 'Évite de tester un fusible grillé au petit bonheur la chance.',
    difficulty: 'moyen',
  },
  {
    item: 'Le wd-40 (dégrippant)',
    domain: 'Atelier & Garage',
    role: 'Aérosol mythique pensé au départ pour chasser l’humidité des fusées Atlas et débloquer tout écrou rouillé',
    note: 'Règle de l’atelier : si ça doit bouger et que ça bloque -> WD-40 ; si ça bouge trop -> scotch gris.',
    difficulty: 'facile',
  },
  {
    item: 'Le ruban Gaffer / Duct Tape gris',
    domain: 'Bricolage & Système D',
    role: 'Adhésif toilé ultra-résistant capable de réparer provisoirement un pare-chocs, une tente ou un tuyau',
    note: 'Même Mark Watney sur Mars s’en sert pour colmater son casque !',
    difficulty: 'facile',
  },
  {
    item: 'La cheminée d’allumage BBQ',
    domain: 'Barbecue',
    role: 'Cylindre métallique à trous permettant d’embraser du charbon de bois vite et sans goût de pétrole',
    note: 'Deux journaux en boule dessous, zéro allume-feu chimique sur tes côtes de porc !',
    difficulty: 'facile',
  },
  {
    item: 'Le câble de démarrage (pinces croco)',
    domain: 'Auto & Panne',
    role: 'Gros câbles rouge et noir pour relier la batterie à plat à celle d’une voiture donneuse',
    note: 'Rouge sur le + ! Et pince noire sur une masse métallique loin de la batterie à plat.',
    difficulty: 'moyen',
  },
  {
    item: 'L’embout Pozidriv (PZ2)',
    domain: 'Visserie',
    role: 'Embout cruciforme doté de quatre petites ailettes supplémentaires entre les branches pour les vis bois modernes',
    note: 'Utiliser un Phillips classique sur une vis Pozidriv abîme la tête dès que ça force !',
    difficulty: 'difficile',
  },
  {
    item: 'Le cric hydraulique + chandelles',
    domain: 'Mécanique auto',
    role: 'Duo obligatoire pour soulever une voiture puis sécuriser le châssis avant de glisser la tête dessous',
    note: 'Règle de survie : ne JAMAIS travailler sous une auto tenue uniquement par un cric.',
    difficulty: 'moyen',
  },
  {
    item: 'Le pied à coulisse',
    domain: 'Atelier & Précision',
    role: 'Règle coulissante à becs servant à mesurer au dixième de millimètre un diamètre extérieur, intérieur ou une profondeur',
    note: 'Indispensable quand on cherche quelle mèche ou quel joint acheter.',
    difficulty: 'moyen',
  },
  {
    item: 'La scie à onglet',
    domain: 'Menuiserie',
    role: 'Scie montée sur plateau pivotant gradué pour couper plinthes et cadres pile à 45°',
    note: 'Parce que couper une plinthe à 45° à la main finit toujours avec un jour de 4 mm.',
    difficulty: 'moyen',
  },
  {
    item: 'La pâte thermique',
    domain: 'PC & Gaming',
    role: 'Pâte grise appliquée en petit pois entre le processeur et le ventirad pour évacuer la chaleur',
    note: 'Sans elle, le PC monte à 100 °C et se coupe en trois minutes.',
    difficulty: 'moyen',
  },
  {
    item: 'Le différentiel 30 mA',
    domain: 'Tableau électrique',
    role: 'Disjoncteur sensible qui coupe instantanément le courant dès qu’une fuite passe par la terre (ou une main mouillée)',
    note: 'Obligatoire en Belgique pour protéger salle de bain, machine à laver et prises humides !',
    difficulty: 'difficile',
  },
  {
    item: 'La vis à placo noire (filetage fin)',
    domain: 'Bricolage',
    role: 'Vis phosphatée à tête trompette conçue pour affleurer le carton sans le déchirer',
    note: 'Noire = anti-corrosion sous l’enduit.',
    difficulty: 'difficile',
  },
];

interface MecSituationPair {
  setup: string;
  punchline: string;
  note: string;
  difficulty?: DifficultyLevel;
}

const MEC_SITUATIONS: MecSituationPair[] = [
  {
    setup: 'Pourquoi tout mec qui attrape une pince de barbecue fait-il systématiquement « clic-clic » deux fois dans le vide ?',
    punchline: 'Test de calibrage universel obligatoire avant de toucher la moindre chipolata !',
    note: 'Personne n’a jamais retourné une viande sans cliquer d’abord.',
  },
  {
    setup: 'Combien de temps dure une conversation téléphonique complète entre deux meilleurs potes mecs ?',
    punchline: '18 secondes : « Ça va ? — Ouais et toi ? — Nickel, 19h au café ? — Chaud. — À tantôt. »',
    note: 'Efficacité maximale, zéro détail superflu sur les sentiments.',
  },
  {
    setup: 'Première réaction d’un groupe de cinq mecs dès qu’un pote ouvre son capot de voiture sur un parking :',
    punchline: 'Les quatre autres se penchent autour, fixent le moteur en hochant la tête et murmurent « Ouais, sûrement l’alternateur… »',
    note: 'Même si aucun des cinq ne sait où se trouve la batterie.',
  },
  {
    setup: 'À quoi reconnaît-on qu’un bricoleur vient de finir une étape majeure du montage d’un meuble ?',
    punchline: 'Il pose les mains sur les hanches, recule d’un mètre et lâche un « Bon, ben ça bougera plus ça ! »',
    note: 'Phrase magique obligatoire pour valider la solidité.',
  },
  {
    setup: 'Que fait un mec dès qu’il s’apprête à charger une grosse caisse dans le coffre de son auto ?',
    punchline: 'Il tend une sangle de 2 mètres, tape deux fois dessus et déclare « Là, ça bouge plus d’un millimètre ! »',
    note: 'Incantation physique qui multiplie la résistance par dix.',
  },
  {
    setup: 'Pourquoi les mecs achètent-ils 90 % du temps leurs chaussettes, t-shirts et caleçons par lots de 6 identiques ?',
    punchline: 'Moins de tri au lavage : si une chaussette noire disparaît, les onze autres restent compatibles !',
    note: 'Logistique textile de génie.',
  },
  {
    setup: 'Traduction de « J’ai quasiment fini de tout ranger dans le garage » après quatre heures seul :',
    punchline: 'Il a déplacé trois cartons de gauche à droite et passé deux heures à retrouver ses embouts Torx !',
    note: 'Et démonté un vieux grille-pain par curiosité.',
  },
  {
    setup: 'Que signifie « Juste une dernière partie avant d’aller dormir » à 23h15 sur console ?',
    punchline: '« On ne se couche pas sur une défaite » -> il est maintenant 2h40 du matin !',
    note: 'Spirale infernale certifiée Warzone / FIFA / Rocket League.',
  },
  {
    setup: 'Réflexe d’un mec qui croise une belle pierre plate au bord de la Meuse ou de la mer du Nord :',
    punchline: 'Il ramasse le galet, cherche une vague calme et tente le record mondial de ricochets !',
    note: 'Peu importe qu’il ait 8 ou 54 ans.',
  },
  {
    setup: 'Pourquoi les mecs lisent-ils seulement la notice d’un meuble quand ils en sont à la moitié ?',
    punchline: 'Parce que la notice est une suggestion jusqu’à ce que la porte du placard soit montée à l’envers !',
    note: 'Le tournevis ne quitte la main qu’en ultime recours.',
  },
  {
    setup: 'Comment s’installe une hiérarchie silencieuse dès qu’un barbecue s’allume chez des potes ?',
    punchline: 'Un chef se proclame maître des braises avec une bière à la main et quatre conseillers critiquent sa technique !',
    note: '« T’as mis trop de charbon », « Non, retourne pas déjà la côte ! »',
  },
  {
    setup: 'Quel exploit d’équilibre un mec préfère-t-il toujours tenter plutôt que de faire deux trajets voiture-cuisine ?',
    punchline: 'Porter 11 sacs de courses d’un coup en se coupant la circulation des doigts jusqu’à l’entrée !',
    note: 'Un vrai mec ne fait JAMAIS deux voyages pour les courses.',
  },
  {
    setup: 'Pourquoi un tout petit rhume à 37,6 °C transforme certains gars en héros tragiques sur le canapé ?',
    punchline: 'Le légendaire « rhume d’homme » où la couverture polaire et le pronostic vital sont engagés 48h !',
    note: 'Prévoir bouillon chaud et télécommande à portée de bras.',
  },
  {
    setup: 'Que fait un mec dans un supermarché quand on lui a donné une liste de quatre articles précis ?',
    punchline: 'Il revient en 8 minutes avec deux des quatre articles, trois packs de bières en promo et un fromage qui pue !',
    note: 'Mais il a trouvé une visseuse Parkside dans l’allée centrale.',
  },
  {
    setup: 'Pourquoi fixer un peloton de cyclistes à la télé pendant trois heures un dimanche après-midi fait-il autant de bien ?',
    punchline: 'C’est l’excuse ultime pour faire une sieste de 90 minutes en disant « Je suivais l’étape ! »',
    note: 'Réveil miraculeux pile à 2 km de l’arrivée.',
  },
  {
    setup: 'Que répond un mec quand on lui demande pourquoi il regarde pendant 10 minutes une pelleteuse creuser une tranchée en rue ?',
    punchline: 'Fascination pure et ancestrale devant une grosse machine qui casse du béton !',
    note: 'Phénomène connu chez les garçons de 3 à 88 ans.',
  },
];

interface MecPopWorkEntry {
  title: string;
  year: number;
  kind: string;
  hook: string;
  signature: string;
}

const MEC_POP_WORKS: MecPopWorkEntry[] = [
  {
    title: 'Piège de cristal (Die Hard)',
    year: 1988,
    kind: 'Film d’action',
    hook: 'Un flic new-yorkais pieds nus dézingue des terroristes tout seul dans un gratte-ciel à Noël',
    signature: 'John McClane, Hans Gruber et « Yippee-ki-yay ! »',
  },
  {
    title: 'Terminator 2 : Le Jugement dernier',
    year: 1991,
    kind: 'Film d’action / SF',
    hook: 'Un vieux cyborg reprogrammé en moto protège un ado contre un assassin en métal liquide',
    signature: 'Le fusil à pompe sur Harley-Davidson et le pouce levé dans la lave',
  },
  {
    title: 'Gladiator',
    year: 2000,
    kind: 'Péplum culte',
    hook: 'Un général romain trahi devient esclave et soulève le Colisée pour venger sa famille',
    signature: 'Maximus, « Mon nom est Maximus Decimus Meridius » et le champ de blé',
  },
  {
    title: 'Fight Club',
    year: 1999,
    kind: 'Film culte',
    hook: 'Un salarié insomniaque fonde un club de baston clandestin avec un vendeur de savon déjanté',
    signature: 'Tyler Durden, le Projet Chaos et les deux premières règles',
  },
  {
    title: 'Top Gun',
    year: 1986,
    kind: 'Film culte',
    hook: 'Des pilotes de chasse F-14 s’affrontent en vol et au beach-volley sur « Danger Zone »',
    signature: 'Maverick, Goose, les lunettes Aviator et le blouson en cuir',
  },
  {
    title: 'Rocky',
    year: 1976,
    kind: 'Film culte',
    hook: 'Un boxeur amateur de Philadelphie obtient sa chance contre le champion du monde poids lourd',
    signature: 'Les marches du musée en survêt gris et « Adrienne ! »',
  },
  {
    title: 'Fast & Furious',
    year: 2001,
    kind: 'Saga auto/action',
    hook: 'Un flic infiltre les courses de rue nocturnes à Los Angeles autour de bolides au protoxyde d’azote',
    signature: 'Brian O’Conner, Dominic Toretto et la Dodge Charger 1970',
  },
  {
    title: 'John Wick',
    year: 2014,
    kind: 'Film d’action',
    hook: 'Un tueur à gages retraité reprend du service après le meurtre de son chien et le vol de sa Mustang',
    signature: 'L’hôtel Continental, les pièces d’or et le crayon de bois',
  },
  {
    title: 'Heat',
    year: 1995,
    kind: 'Polar d’action',
    hook: 'Un braqueur méticuleux et un flic obsessionnel s’affrontent dans une fusillade culte en plein L.A.',
    signature: 'Al Pacino et Robert De Niro face à face autour d’un café',
  },
  {
    title: 'Mad Max : Fury Road',
    year: 2015,
    kind: 'Action post-apo',
    hook: 'Une course-poursuite de deux heures dans le désert avec un guitariste lance-flammes sur un camion',
    signature: 'Imperator Furiosa, Max Rockatansky et les War Boys',
  },
  {
    title: 'Grand Theft Auto: San Andreas',
    year: 2004,
    kind: 'Jeu vidéo culte',
    hook: 'CJ rentre à Los Santos pour reprendre Grove Street et entend « Ah shit, here we go again »',
    signature: 'Les codes de triche notés sur une feuille quadrillée et le jetpack',
  },
  {
    title: 'Counter-Strike (CS 1.6 / CS2)',
    year: 2000,
    kind: 'Jeu vidéo culte',
    hook: 'Terroristes et antiterroristes s’affrontent sur de_dust2 à coup d’AWP et de « Rush B ! »',
    signature: 'La bombe C4 posée sur site A et les flashbangs dans les yeux des alliés',
  },
  {
    title: 'GoldenEye 007 (Nintendo 64)',
    year: 1997,
    kind: 'Jeu vidéo culte',
    hook: 'Quatre potes en écran splitté se disputent sur qui a le droit de prendre Oddjob',
    signature: 'Le Pistolet d’or qui tue en un coup et les mines de proximité',
  },
  {
    title: 'Kaamelott',
    year: 2005,
    kind: 'Série culte',
    hook: 'Le roi Arthur désespère chaque jour devant l’incompétence catastrophique des chevaliers de la Table Ronde',
    signature: 'Perceval, Karadoc, Léodagan et « C’est pas faux »',
  },
];

interface MecFactEntry {
  trueStmt: string;
  falseStmt: string;
  explanation: string;
  difficulty: DifficultyLevel;
}

const MEC_TRIVIA_FACTS: MecFactEntry[] = [
  {
    trueStmt: 'La petite flèche à côté du logo pompe à essence sur le tableau de bord indique de quel côté se trouve la trappe à carburant',
    falseStmt: 'En Europe, la trappe à carburant est légalement obligée de se trouver du côté droit sur toutes les voitures',
    explanation: 'Certaines marques (surtout japonaises ou anciennes) la mettent à gauche, d’autres à droite : la petite flèche ne ment jamais !',
    difficulty: 'facile',
  },
  {
    trueStmt: 'Se raser la barbe plus souvent ne la fait pas repousser plus vite ni plus épaisse',
    falseStmt: 'Raser sa barbe à rebrousse-poil deux fois par semaine stimule les follicules et double son épaisseur',
    explanation: 'Le rasoir coupe le poil en biseau net à la surface, donnant juste une sensation plus rêche au toucher à la repousse !',
    difficulty: 'facile',
  },
  {
    trueStmt: 'Une étude scientifique contrôlée a montré que boire la bière avant ou après le vin ne change rien à la gueule de bois',
    falseStmt: 'La science confirme formellement que boire du vin avant la bière évite toujours la gueule de bois le lendemain',
    explanation: '« Vin sur bière délabre, bière sur vin fait du bien » est un mythe : seule la quantité totale d’alcool ingérée compte !',
    difficulty: 'moyen',
  },
  {
    trueStmt: 'En football, les chaussures à crampons vissés interchangeables ont été popularisées par Adi Dassler pour la finale du Mondial 1954',
    falseStmt: 'Les protège-tibias et crampons métalliques ont été inventés seulement après la Coupe du monde 1978',
    explanation: 'Sous la pluie battante à Berne en 1954, les crampons vissés d’Adidas ont aidé l’Allemagne à battre la Hongrie !',
    difficulty: 'difficile',
  },
  {
    trueStmt: 'Dans la majorité des immeubles récents, le bouton « Fermer les portes » de l’ascenseur est souvent désactivé pour le grand public',
    falseStmt: 'Appuyer simultanément sur l’étage souhaité et « Fermer les portes » lance un mode express sans arrêt intermédiaire',
    explanation: 'Sur la plupart des modèles civils modernes, le bouton est réservé aux pompiers avec clé prioritaire et sert surtout d’effet placebo !',
    difficulty: 'moyen',
  },
  {
    trueStmt: 'Le WD-40 tire son nom de « Water Displacement, 40th formula » créé en 1953 pour les fusées spatiales',
    falseStmt: 'Le WD-40 contient à l’origine 40 % d’huile de moteur recyclée et de cire d’abeille',
    explanation: 'Les 39 premiers essais avaient échoué : le 40e essai contre l’humidité sur les missiles Atlas a fait le tour du monde !',
    difficulty: 'moyen',
  },
  {
    trueStmt: 'Les briquettes de barbecue brûlent plus longtemps à chaleur constante que le charbon de bois en morceaux, mais mettent plus de temps à démarrer',
    falseStmt: 'Le charbon de bois naturel monte moins haut en température que les briquettes industrielles',
    explanation: 'Charbon pur = départ rapide et chaleur vive pour saisir un steak ; briquettes = longue cuisson lente de travers de porc !',
    difficulty: 'moyen',
  },
  {
    trueStmt: 'Les cheveux poussent en moyenne d’environ 1 à 1,5 cm par mois et la calvitie masculine est liée à la sensibilité des follicules à la DHT',
    falseStmt: 'Porter une casquette de baseball tous les jours étouffe scientifiquement les racines et provoque la calvitie',
    explanation: 'La casquette ne provoque pas la calvitie androgénétique : c’est la génétique et la DHT !',
    difficulty: 'facile',
  },
  {
    trueStmt: 'Une clé dynamométrique sert à serrer un boulon au couple exact sans dépasser la limite prévue',
    falseStmt: 'Le « couple » (Nm) et la « puissance » (ch) d’un moteur automobile mesurent exactement la même valeur dans deux unités différentes',
    explanation: 'Le couple donne la force brute d’accélération/traction dès bas régime ; la puissance combine couple et vitesse de rotation !',
    difficulty: 'moyen',
  },
  {
    trueStmt: 'Chez les hommes, la différence d’espérance de vie s’explique en partie par des comportements plus risqués et des facteurs biologiques liés aux chromosomes et hormones',
    falseStmt: 'Aucun mammifère mâle sur Terre ne présente une espérance de vie inférieure à celle des femelles',
    explanation: 'Chez la majorité des mammifères aussi, les femelles vivent en moyenne plus longtemps que les mâles !',
    difficulty: 'difficile',
  },
  {
    trueStmt: 'L’inventeur de la console PlayStation travaillait à l’origine chez Sony sur un lecteur CD pensé pour Nintendo',
    falseStmt: 'Microsoft a lancé la première Xbox trois ans avant l’arrivée de la toute première PlayStation',
    explanation: 'PlayStation est sortie fin 1994 au Japon (après la rupture avec Nintendo) ; la Xbox date de 2001 !',
    difficulty: 'moyen',
  },
  {
    trueStmt: 'Ouvrir le bouchon du liquide de refroidissement moteur encore brûlant peut projeter un geyser de vapeur bouillante sous pression',
    falseStmt: 'Verser directement de l’eau glacée dans un moteur en surchauffe immédiate est la meilleure méthode recommandée par les garagistes',
    explanation: 'Le choc thermique entre eau glacée et bloc moteur brûlant peut carrément fendre la culasse !',
    difficulty: 'facile',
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

export function generateTrucsMecPackQuestions(): Question[] {
  const out: Question[] = [];
  let seq = 1;

  for (const q of CURATED_MEC_QUESTIONS) {
    out.push({
      id: `mec-cur-${seq++}`,
      category: 'trucs_mec',
      ...q,
    });
  }

  const rng = createSeededRng(202612062);

  // 1. Description -> Tool / Tech item (~550 questions)
  const seenTool = new Set<string>();
  let cTool = 0;
  let guard = 0;
  while (cTool < 550 && guard < 25000) {
    guard++;
    const tIdx = Math.floor(rng() * MEC_TOOLS_DATA.length);
    const target = MEC_TOOLS_DATA[tIdx];
    const others = pickDistinctIndices(rng, MEC_TOOLS_DATA.length, 3, tIdx);
    if (others.length < 3) continue;
    const opts: [string, string, string, string] = [
      target.item,
      MEC_TOOLS_DATA[others[0]].item,
      MEC_TOOLS_DATA[others[1]].item,
      MEC_TOOLS_DATA[others[2]].item,
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${tIdx}|${others.slice().sort().join(',')}`;
    if (seenTool.has(key)) continue;
    seenTool.add(key);
    cTool++;
    out.push({
      id: `mec-tool-${seq++}`,
      category: 'trucs_mec',
      subType: 'mec-outil-find',
      theme: `Trucs de Mec · ${target.domain}`,
      difficulty: target.difficulty,
      prompt: `${target.domain} — quel outil ou accessoire : « ${target.role} » ?`,
      options: opts,
      correctIndex: 0,
      punchline: `${target.item} ! ${target.note}`,
    });
  }

  // 2. Tool -> Role (~550 questions)
  const seenRole = new Set<string>();
  let cRole = 0;
  guard = 0;
  while (cRole < 550 && guard < 25000) {
    guard++;
    const tIdx = Math.floor(rng() * MEC_TOOLS_DATA.length);
    const target = MEC_TOOLS_DATA[tIdx];
    const others = pickDistinctIndices(rng, MEC_TOOLS_DATA.length, 3, tIdx);
    if (others.length < 3) continue;
    const opts: [string, string, string, string] = [
      target.role,
      MEC_TOOLS_DATA[others[0]].role,
      MEC_TOOLS_DATA[others[1]].role,
      MEC_TOOLS_DATA[others[2]].role,
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${tIdx}|${others.slice().sort().join(',')}`;
    if (seenRole.has(key)) continue;
    seenRole.add(key);
    cRole++;
    out.push({
      id: `mec-role-${seq++}`,
      category: 'trucs_mec',
      subType: 'mec-outil-role',
      theme: `Atelier & Auto · ${target.domain}`,
      difficulty: target.difficulty === 'facile' ? 'moyen' : target.difficulty,
      prompt: `À quoi sert exactement « ${target.item} » ?`,
      options: opts,
      correctIndex: 0,
      punchline: `${target.item} : ${target.note}`,
    });
  }

  // 3. Bro-codes & Sunday DIY punchlines (~700 questions)
  const seenSit = new Set<string>();
  let cSit = 0;
  guard = 0;
  while (cSit < 700 && guard < 30000) {
    guard++;
    const tIdx = Math.floor(rng() * MEC_SITUATIONS.length);
    const target = MEC_SITUATIONS[tIdx];
    const others = pickDistinctIndices(rng, MEC_SITUATIONS.length, 3, tIdx);
    if (others.length < 3) continue;
    const opts: [string, string, string, string] = [
      target.punchline,
      MEC_SITUATIONS[others[0]].punchline,
      MEC_SITUATIONS[others[1]].punchline,
      MEC_SITUATIONS[others[2]].punchline,
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${tIdx}|${others.slice().sort().join(',')}`;
    if (seenSit.has(key)) continue;
    seenSit.add(key);
    cSit++;
    out.push({
      id: `mec-sit-${seq++}`,
      category: 'trucs_mec',
      subType: 'mec-galere-chute',
      theme: 'Trucs de Mec · Codes & Galères',
      difficulty: target.difficulty ?? (cSit % 3 === 0 ? 'moyen' : 'facile'),
      prompt: target.setup,
      options: opts,
      correctIndex: 0,
      punchline: `${target.punchline} (${target.note})`,
    });
  }

  // 4. Action Movies & Gaming Hook -> Title (~450 questions)
  const seenPop = new Set<string>();
  let cPop = 0;
  guard = 0;
  while (cPop < 450 && guard < 25000) {
    guard++;
    const tIdx = Math.floor(rng() * MEC_POP_WORKS.length);
    const target = MEC_POP_WORKS[tIdx];
    const others = pickDistinctIndices(rng, MEC_POP_WORKS.length, 3, tIdx);
    if (others.length < 3) continue;
    const opts: [string, string, string, string] = [
      target.title,
      MEC_POP_WORKS[others[0]].title,
      MEC_POP_WORKS[others[1]].title,
      MEC_POP_WORKS[others[2]].title,
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${tIdx}|${others.slice().sort().join(',')}`;
    if (seenPop.has(key)) continue;
    seenPop.add(key);
    cPop++;
    out.push({
      id: `mec-pop-${seq++}`,
      category: 'trucs_mec',
      subType: 'mec-pop-work',
      theme: 'Films d’action & Gaming culte',
      difficulty: 'moyen',
      prompt: `${target.kind} — quel titre correspond à : « ${target.hook} » ?`,
      options: opts,
      correctIndex: 0,
      punchline: `${target.title} (${target.year}) — ${target.signature} !`,
    });
  }

  // 5. Chrono First & Last (~300 + 250)
  const seenFirst = new Set<string>();
  let cFirst = 0;
  guard = 0;
  while (cFirst < 300 && guard < 20000) {
    guard++;
    const idx = pickDistinctIndices(rng, MEC_POP_WORKS.length, 4);
    if (idx.length < 4) continue;
    const group = idx.map((i) => MEC_POP_WORKS[i]);
    if (new Set(group.map((g) => g.year)).size !== 4) continue;
    const sorted = [...group].sort((a, b) => a.year - b.year);
    const key = idx.slice().sort().join(',');
    if (seenFirst.has(key)) continue;
    seenFirst.add(key);
    cFirst++;
    out.push({
      id: `mec-first-${seq++}`,
      category: 'trucs_mec',
      subType: 'mec-chrono-first',
      theme: 'Chronologie Action & Gaming',
      difficulty: 'moyen',
      prompt: 'Lequel de ces classiques action ou gaming est sorti EN PREMIER ?',
      options: [sorted[0].title, sorted[1].title, sorted[2].title, sorted[3].title],
      correctIndex: 0,
      punchline: `${sorted[0].title} (${sorted[0].year}), avant ${sorted[1].title} (${sorted[1].year}).`,
    });
  }

  const seenLast = new Set<string>();
  let cLast = 0;
  guard = 0;
  while (cLast < 250 && guard < 20000) {
    guard++;
    const idx = pickDistinctIndices(rng, MEC_POP_WORKS.length, 4);
    if (idx.length < 4) continue;
    const group = idx.map((i) => MEC_POP_WORKS[i]);
    if (new Set(group.map((g) => g.year)).size !== 4) continue;
    const sorted = [...group].sort((a, b) => b.year - a.year);
    const key = idx.slice().sort().join(',');
    if (seenLast.has(key)) continue;
    seenLast.add(key);
    cLast++;
    out.push({
      id: `mec-last-${seq++}`,
      category: 'trucs_mec',
      subType: 'mec-chrono-last',
      theme: 'Chronologie Action & Gaming',
      difficulty: 'difficile',
      prompt: 'Lequel de ces classiques action ou gaming est le PLUS RÉCENT ?',
      options: [sorted[0].title, sorted[1].title, sorted[2].title, sorted[3].title],
      correctIndex: 0,
      punchline: `${sorted[0].title} (${sorted[0].year}), devant ${sorted[1].title} (${sorted[1].year}).`,
    });
  }

  // 6. True vs False 4-option facts (~250 + 250)
  const seenTrue = new Set<string>();
  let cTrue = 0;
  guard = 0;
  while (cTrue < 250 && guard < 20000) {
    guard++;
    const tIdx = Math.floor(rng() * MEC_TRIVIA_FACTS.length);
    const others = pickDistinctIndices(rng, MEC_TRIVIA_FACTS.length, 3, tIdx);
    if (others.length < 3) continue;
    const target = MEC_TRIVIA_FACTS[tIdx];
    const opts: [string, string, string, string] = [
      target.trueStmt,
      MEC_TRIVIA_FACTS[others[0]].falseStmt,
      MEC_TRIVIA_FACTS[others[1]].falseStmt,
      MEC_TRIVIA_FACTS[others[2]].falseStmt,
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${tIdx}|${others.slice().sort().join(',')}`;
    if (seenTrue.has(key)) continue;
    seenTrue.add(key);
    cTrue++;
    out.push({
      id: `mec-true-${seq++}`,
      category: 'trucs_mec',
      subType: 'mec-fact-true',
      theme: 'Auto, Bricolage & Mythes',
      difficulty: target.difficulty,
      prompt: 'Trois légendes urbaines, un fait réel. Lequel est VRAI ?',
      options: opts,
      correctIndex: 0,
      punchline: target.explanation,
    });
  }

  const seenFalse = new Set<string>();
  let cFalse = 0;
  guard = 0;
  while (cFalse < 250 && guard < 20000) {
    guard++;
    const fIdx = Math.floor(rng() * MEC_TRIVIA_FACTS.length);
    const others = pickDistinctIndices(rng, MEC_TRIVIA_FACTS.length, 3, fIdx);
    if (others.length < 3) continue;
    const target = MEC_TRIVIA_FACTS[fIdx];
    const opts: [string, string, string, string] = [
      target.falseStmt,
      MEC_TRIVIA_FACTS[others[0]].trueStmt,
      MEC_TRIVIA_FACTS[others[1]].trueStmt,
      MEC_TRIVIA_FACTS[others[2]].trueStmt,
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${fIdx}|${others.slice().sort().join(',')}`;
    if (seenFalse.has(key)) continue;
    seenFalse.add(key);
    cFalse++;
    out.push({
      id: `mec-false-${seq++}`,
      category: 'trucs_mec',
      subType: 'mec-fact-intox',
      theme: 'Auto, Bricolage · Repère l’Intox !',
      difficulty: 'difficile',
      prompt: 'Trois faits vrais, un mythe de comptoir bidon. Repère l’INTOX !',
      options: opts,
      correctIndex: 0,
      punchline: `Intox ! ${target.explanation}`,
    });
  }

  // 7. Vrai ou Faux uniques
  for (let i = 0; i < MEC_TRIVIA_FACTS.length; i++) {
    const f = MEC_TRIVIA_FACTS[i];
    out.push({
      id: `mec-vf-t-${seq++}`,
      category: 'trucs_mec',
      subType: 'mec-vf',
      theme: 'Trucs de Mec · Vrai ou Faux ?',
      difficulty: f.difficulty,
      prompt: `Vrai ou Faux : ${f.trueStmt}.`,
      options: ['Vrai', 'Faux'],
      correctIndex: 0,
      punchline: `Vrai ! ${f.explanation}`,
    });
    out.push({
      id: `mec-vf-f-${seq++}`,
      category: 'trucs_mec',
      subType: 'mec-vf',
      theme: 'Trucs de Mec · Vrai ou Faux ?',
      difficulty: f.difficulty,
      prompt: `Vrai ou Faux : ${f.falseStmt}.`,
      options: ['Vrai', 'Faux'],
      correctIndex: 1,
      punchline: `Faux ! ${f.explanation}`,
    });
  }

  // 8. Binary duels Trucs de Mec
  const binaryMecQuestions: Array<Omit<Question, 'id' | 'category'>> = [
    {
      subType: 'mec-binary',
      theme: 'Trucs de Mec · Duel binaire',
      difficulty: 'facile',
      prompt: 'Pour desserrer un écrou hexagonal M8 standard, quelle clé prends-tu ?',
      options: ['Clé de 13', 'Clé de 17'],
      correctIndex: 0,
      punchline: 'Clé de 13 mm pour du M8 (et clé de 10 pour du M6) !',
    },
    {
      subType: 'mec-binary',
      theme: 'Trucs de Mec · Duel binaire',
      difficulty: 'moyen',
      prompt: 'Se raser plus souvent fait-il repousser la barbe plus vite et plus drue ?',
      options: ['Oui', 'Non'],
      correctIndex: 1,
      punchline: 'Non ! Le rasoir coupe juste le bout en biseau net à la surface.',
    },
    {
      subType: 'mec-binary',
      theme: 'Trucs de Mec · Duel binaire',
      difficulty: 'facile',
      prompt: 'En électricité belge, quelle couleur est strictement réservée au fil de Terre ?',
      options: ['Vert et jaune', 'Bleu clair'],
      correctIndex: 0,
      punchline: 'Vert/jaune = Terre ; Bleu = Neutre ; Brun ou Noir = Phase !',
    },
    {
      subType: 'mec-binary',
      theme: 'Trucs de Mec · Duel binaire',
      difficulty: 'moyen',
      prompt: 'Boire la bière avant ou après le vin change-t-il l’intensité de la gueule de bois ?',
      options: ['Oui, l’ordre change tout', 'Non, seule la quantité d’alcool compte'],
      correctIndex: 1,
      punchline: 'Mythe démoli par la science : seule la dose totale d’éthanol décide du réveil !',
    },
    {
      subType: 'mec-binary',
      theme: 'Trucs de Mec · Duel binaire',
      difficulty: 'facile',
      prompt: 'Quel outil possède une empreinte en étoile à 6 branches ?',
      options: ['Clé Torx', 'Clé Allen'],
      correctIndex: 0,
      punchline: 'Torx = étoile à 6 branches ; Allen = hexagone 6 pans !',
    },
    {
      subType: 'mec-binary',
      theme: 'Trucs de Mec · Duel binaire',
      difficulty: 'moyen',
      prompt: 'Au barbecue, pour une cuisson longue à chaleur constante de grosses pièces, que préférer ?',
      options: ['Les briquettes', 'Le petit charbon rapide'],
      correctIndex: 0,
      punchline: 'Les briquettes durent bien plus longtemps ; le charbon pur chauffe plus vite pour saisir un steak.',
    },
    {
      subType: 'mec-binary',
      theme: 'Trucs de Mec · Duel binaire',
      difficulty: 'facile',
      prompt: 'Pour retourner des merguez sur la grille sans perte de jus ni flammes, utilise-t-on :',
      options: ['La pince', 'La fourchette à viande'],
      correctIndex: 0,
      punchline: 'La pince toujours — et deux petits clics à vide avant de commencer !',
    },
    {
      subType: 'mec-binary',
      theme: 'Trucs de Mec · Duel binaire',
      difficulty: 'moyen',
      prompt: 'Quelle console est sortie EN PREMIER au monde ?',
      options: ['PlayStation 1', 'Xbox première génération'],
      correctIndex: 0,
      punchline: 'La PlayStation 1 date de fin 1994 au Japon ; la Xbox est sortie en 2001 !',
    },
    {
      subType: 'mec-binary',
      theme: 'Trucs de Mec · Duel binaire',
      difficulty: 'facile',
      prompt: 'La petite flèche à côté du logo pompe sur le compteur indique-t-elle le côté de la trappe à carburant ?',
      options: ['Oui', 'Non'],
      correctIndex: 0,
      punchline: 'Oui ! Plus jamais besoin de te garer du mauvais côté de la pompe en voiture de prêt.',
    },
    {
      subType: 'mec-binary',
      theme: 'Trucs de Mec · Duel binaire',
      difficulty: 'moyen',
      prompt: 'Dans un jeu de tir en ligne, vaut-il mieux avoir un ping de 12 ms ou de 160 ms ?',
      options: ['12 ms', '160 ms'],
      correctIndex: 0,
      punchline: 'Plus le ping est bas, plus la connexion répond vite au serveur !',
    },
    {
      subType: 'mec-binary',
      theme: 'Trucs de Mec · Duel binaire',
      difficulty: 'facile',
      prompt: 'Porter une casquette tous les jours rend-il scientifiquement chauve ?',
      options: ['Oui', 'Non'],
      correctIndex: 1,
      punchline: 'Non, c’est purement génétique et hormonal (la casquette cache juste les dégâts) !',
    },
    {
      subType: 'mec-binary',
      theme: 'Trucs de Mec · Duel binaire',
      difficulty: 'difficile',
      prompt: 'Pour une vis bois moderne de type Pozidriv (PZ2), un embout Phillips standard (PH2) suffit-il sans abîmer l’empreinte ?',
      options: ['Oui, identique', 'Non, ça dérape plus facilement'],
      correctIndex: 1,
      punchline: 'Non ! Le Pozidriv a quatre ailettes supplémentaires : prendre le mauvais embout foire vite la vis.',
    },
  ];

  for (const bq of binaryMecQuestions) {
    out.push({
      id: `mec-bin-${seq++}`,
      category: 'trucs_mec',
      ...bq,
    });
  }

  return out;
}
