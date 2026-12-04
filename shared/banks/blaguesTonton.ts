import type { Question } from '../types';

/**
 * Catégorie « Blagues à Tonton & Blagues à Papa » :
 * Uniquement des blagues où l’on attend la CHUTE en réponse :
 * - Blagues à Papa & Tonton (setup -> chute)
 * - Monsieur & Madame (setup -> prénom + nom)
 * - Les Combles des Métiers (setup -> chute)
 * Zéro blabla, zéro indice spoiler, > 3 600 questions uniques.
 */

const CURATED_BLAGUES_DATA: Array<Omit<Question, 'id' | 'category'>> = [
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Classiques)',
    difficulty: 'facile',
    prompt: 'Qu’est-ce qui est jaune et qui attend ?',
    options: [
      'Jonathan !',
      'Un poussin devant un feu rouge',
      'Un cornet de frites refroidi',
      'Un canari en salle d’attente',
    ],
    correctIndex: 0,
    punchline: '« Jaune attend » = Jonathan !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Classiques)',
    difficulty: 'facile',
    prompt: 'Qu’est-ce qui est vert, qui monte et qui descend ?',
    options: [
      'Un petit pois dans un ascenseur !',
      'Un poireau sur un trampoline',
      'Une grenouille sur un toboggan',
      'Un cornichon en montagne russe',
    ],
    correctIndex: 0,
    punchline: 'Un grand classique qui met tout le monde d’accord.',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Classiques)',
    difficulty: 'facile',
    prompt: 'Que fait une fraise sur un cheval ?',
    options: [
      'Tagada !',
      'De la confiture secouée',
      'Elle tient les rênes',
      'Du galop aromatisé',
    ],
    correctIndex: 0,
    punchline: 'Tagada, tagada !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Classiques)',
    difficulty: 'facile',
    prompt: 'Quel est le fruit préféré des avocats ?',
    options: [
      'L’amande !',
      'La banane flambée',
      'Le melon d’eau',
      'La framboise sauvage',
    ],
    correctIndex: 0,
    punchline: 'L’amende bien salée à la sortie du tribunal !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Classiques)',
    difficulty: 'moyen',
    prompt: 'Quel est le point commun entre un clou et un boxeur ?',
    options: [
      'Plus on tape dessus, plus ils s’enfoncent !',
      'Ils finissent tous les deux au tapis',
      'Ils ont la tête dure',
      'Il faut un marteau pour les calmer',
    ],
    correctIndex: 0,
    punchline: 'Plus on tape dessus, plus ça s’enfonce !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Classiques)',
    difficulty: 'facile',
    prompt: 'Pourquoi les plongeurs se jettent-ils toujours en arrière du bateau ?',
    options: [
      'Sinon ils tomberaient dans le bateau !',
      'Pour ne pas éclabousser le capitaine',
      'Pour tester la profondeur des palmes',
      'À cause du poids de la bouteille',
    ],
    correctIndex: 0,
    punchline: 'Logique imparable validée par 100 % des Tontons.',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Classiques)',
    difficulty: 'facile',
    prompt: 'Que dit un zéro à un huit ?',
    options: [
      '« Sympa ta ceinture ! »',
      '« T’as grossi du milieu toi ! »',
      '« On dirait un sablier cassé ! »',
      '« Tu te prends pour l’infini ? »',
    ],
    correctIndex: 0,
    punchline: 'Une ceinture bien serrée après le troisième verre !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Classiques)',
    difficulty: 'facile',
    prompt: 'Que dit une maman tomate à son bébé tomate à la traîne ?',
    options: [
      '« Ketchup ! »',
      '« Dépêche-toi avant la bolognaise ! »',
      '« Roule plus vite ! »',
      '« Attention au couteau ! »',
    ],
    correctIndex: 0,
    punchline: '« Catch up ! » → « Ketchup ! »',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Classiques)',
    difficulty: 'facile',
    prompt: 'Qu’est-ce qu’un squelette dans un placard ?',
    options: [
      'Un champion de cache-cache oublié depuis 50 ans !',
      'Un invité qui attend l’apéro',
      'Le contrôleur des impôts en visite',
      'Un mannequin au régime sec',
    ],
    correctIndex: 0,
    punchline: 'Personne n’a pensé à regarder dans le placard du couloir.',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Animaux)',
    difficulty: 'facile',
    prompt: 'Pourquoi les flamants roses dorment-ils sur une seule patte ?',
    options: [
      'Parce que s’ils levaient les deux, ils tomberaient !',
      'Pour sécher leurs orteils au soleil',
      'Parce que l’eau est trop froide',
      'Pour faire du yoga dans les marais',
    ],
    correctIndex: 0,
    punchline: 'Essaie de lever les deux jambes en même temps pour voir !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Animaux)',
    difficulty: 'facile',
    prompt: 'Que fait un crocodile qui croise une femelle ?',
    options: [
      'Il Lacoste !',
      'Il sort le sac à main',
      'Il verse une larme de joie',
      'Il lui offre des bottes en cuir',
    ],
    correctIndex: 0,
    punchline: '« Il l’accoste » — validé au polo à petit croco.',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Animaux)',
    difficulty: 'facile',
    prompt: 'Comment appelle-t-on un chien sans pattes ?',
    options: [
      'On ne l’appelle pas, on va le chercher !',
      'Un chien-saucisse',
      'Un tapis qui aboie',
      'Un basset modèle sport',
    ],
    correctIndex: 0,
    punchline: 'Cruel mais terriblement efficace autour d’un barbecue.',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Animaux)',
    difficulty: 'facile',
    prompt: 'Que dit un escargot sur le dos d’une tortue ?',
    options: [
      '« Wouhouuu, doucement avec la vitesse ! »',
      '« À gauche au prochain rond-point ! »',
      '« Mets ton clignotant pour doubler ! »',
      '« C’est cher le Uber ici ! »',
    ],
    correctIndex: 0,
    punchline: 'Vitesse de pointe : 0,3 km/h !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Animaux)',
    difficulty: 'moyen',
    prompt: 'Quelle est la différence entre un pigeon ?',
    options: [
      'Il a les deux pattes pareilles, surtout la gauche !',
      'L’un vole plus haut que l’autre n’a d’ailes',
      'Il roucoule uniquement devant les friteries',
      'Le gris a deux plumes de plus',
    ],
    correctIndex: 0,
    punchline: 'L’absurde pur qui bloque toujours quelqu’un à table.',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Animaux)',
    difficulty: 'facile',
    prompt: 'Que fait une vache avec les yeux fermés ?',
    options: [
      'Du lait concentré !',
      'Du fromage blanc',
      'Une sieste au beurre doux',
      'De la crème fraîche allégée',
    ],
    correctIndex: 0,
    punchline: 'Et si elle saute sur place ? Du milk-shake !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Animaux)',
    difficulty: 'facile',
    prompt: 'Pourquoi les poissons vivent-ils dans l’eau salée ?',
    options: [
      'Dans l’eau poivrée, ils éternueraient !',
      'Les frites ne poussent pas sous la mer',
      'Pour se conserver jusqu’au vendredi',
      'Ils ont oublié le sel sur la plage',
    ],
    correctIndex: 0,
    punchline: 'Atchoum sous les vagues !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Jeux de mots)',
    difficulty: 'facile',
    prompt: 'Comment appelle-t-on un boomerang qui ne revient pas ?',
    options: [
      'Un bâton !',
      'Un boomerang timide',
      'Une branche en CDI',
      'Un frisbee cassé',
    ],
    correctIndex: 0,
    punchline: 'Tout simplement un bout de bois.',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Jeux de mots)',
    difficulty: 'moyen',
    prompt: 'Comment appelle-t-on un chat tombé dans un pot de peinture à Noël ?',
    options: [
      'Un chat-peint de Noël !',
      'Un matou guirlande',
      'Un félin fluo',
      'Un tigre de crèche',
    ],
    correctIndex: 0,
    punchline: 'Un sapin de Noël version moustaches !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Jeux de mots)',
    difficulty: 'facile',
    prompt: 'Comment appelle-t-on un nain qui bosse à la poste ?',
    options: [
      'Un nain-posteur !',
      'Un timbre-express',
      'Un colis prioritaire',
      'Un petit facteur à roulettes',
    ],
    correctIndex: 0,
    punchline: 'Et s’il porte une baguette ? Un pain nain !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Jeux de mots)',
    difficulty: 'facile',
    prompt: 'Qu’est-ce qui est transparent et sent la carotte ?',
    options: [
      'Un pet de lapin !',
      'Une vitre de potager',
      'De la soupe filtrée',
      'Un fantôme végétarien',
    ],
    correctIndex: 0,
    punchline: 'Léger, discret et 100 % Tonton Roger.',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Tonton',
    difficulty: 'moyen',
    prompt: 'Quel est le point commun entre un spermatozoïde et un avocat ?',
    options: [
      'Un seul sur des millions finit par devenir un être humain !',
      'Ils nagent tous les deux en costume noir',
      'Ils coûtent une fortune à la sortie',
      'On les croise surtout dans de sales affaires',
    ],
    correctIndex: 0,
    punchline: 'Blague à Tonton niveau ceinture noire !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Tonton',
    difficulty: 'moyen',
    prompt: 'Quel est le point commun entre des hémorroïdes et un sapin de Noël ?',
    options: [
      'Ils piquent tous les deux quand on s’assoit dessus !',
      'On ne les sort qu’une fois par an',
      'Il faut des guirlandes pour oublier',
      'On les expose dans le salon en décembre',
    ],
    correctIndex: 0,
    punchline: 'À éviter de tester en pyjama !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Jeux de mots)',
    difficulty: 'facile',
    prompt: 'Que dit un citron qui braque une banque ?',
    options: [
      '« Plus un zeste ! »',
      '« Haut les pépins ! »',
      '« Donnez tout le jus ! »',
      '« On presse tout le monde au sol ! »',
    ],
    correctIndex: 0,
    punchline: '« Plus un zeste, ou je presse la détente ! »',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Jeux de mots)',
    difficulty: 'moyen',
    prompt: 'Quel est le sport le plus silencieux du monde ?',
    options: [
      'Le para-chut !',
      'La natation en apnée',
      'Le golf sur moquette',
      'Le ping-pong sans balle',
    ],
    correctIndex: 0,
    punchline: 'Chuuut… le para-CHUT !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Jeux de mots)',
    difficulty: 'facile',
    prompt: 'Pourquoi les girafes ont-elles un si long cou ?',
    options: [
      'Parce qu’elles sentent des pieds !',
      'Pour mater la télé du voisin',
      'Pour brouter les nuages sucrés',
      'Parce qu’elles ont avalé une règle',
    ],
    correctIndex: 0,
    punchline: 'Mieux vaut éloigner la truffe de ses propres chaussettes.',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Jeux de mots)',
    difficulty: 'facile',
    prompt: 'Que fait une vache avec une calculatrice ?',
    options: [
      'Des meuh-tiplications !',
      'Elle calcule le prix du beurre',
      'Elle vérifie sa date de péremption',
      'Elle divise le pré en quatre',
    ],
    correctIndex: 0,
    punchline: 'Championne de meuh-thématiques !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Jeux de mots)',
    difficulty: 'facile',
    prompt: 'Qu’est-ce qui tombe en hiver avec un gros « splatch » ?',
    options: [
      'Une vache qui fait du ski !',
      'Un bonhomme de neige maladroit',
      'Un frigo tombé d’un avion',
      'Une boule de glace vanille',
    ],
    correctIndex: 0,
    punchline: 'Surtout quand elle oublie ses bâtons sur le télésiège.',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Tonton',
    difficulty: 'facile',
    prompt: 'Pourquoi les poules n’ont-elles pas de seins ?',
    options: [
      'Parce que les coqs n’ont pas de mains !',
      'Parce qu’elles pondent des œufs',
      'Pour courir plus vite dans la cour',
      'Leurs plumes cachent déjà tout',
    ],
    correctIndex: 0,
    punchline: 'La favorite de Tonton Gérard depuis 1987 !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Tonton',
    difficulty: 'facile',
    prompt: 'Quelle différence entre un thermomètre rectal et buccal ?',
    options: [
      'Le goût !',
      'Deux degrés et demi d’écart',
      'La longueur du capuchon',
      'La couleur de l’écran',
    ],
    correctIndex: 0,
    punchline: 'Toujours bien nettoyer l’embout avant usage !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Tonton',
    difficulty: 'facile',
    prompt: 'Quelle différence entre une bière et une belle-mère ?',
    options: [
      'La bière, tu peux l’enfermer à la cave sans qu’elle râle !',
      'La bière coûte moins cher à Noël',
      'La bière mousse quand on la secoue',
      'La bière se sert bien fraîche',
    ],
    correctIndex: 0,
    punchline: 'À éviter si belle-maman est assise en face !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Classiques)',
    difficulty: 'moyen',
    prompt: 'Comment appelle-t-on un ours sans dents ?',
    options: [
      'Un ours gummi !',
      'Un ours à la soupe',
      'Un grizzly sans souci',
      'Un nounours de vitrine',
    ],
    correctIndex: 0,
    punchline: 'Tout mou dans le paquet de bonbons !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Classiques)',
    difficulty: 'facile',
    prompt: 'Que répond un canard en entrant dans une boulangerie ?',
    options: [
      '« Coin-coin ! »',
      '« Une baguette bien cuite ! »',
      '« Vous prenez les tickets resto ? »',
      '« Des miettes sans gluten svp ! »',
    ],
    correctIndex: 0,
    punchline: 'Un canard ne parle pas français, évidemment !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Classiques)',
    difficulty: 'facile',
    prompt: 'Qu’est-ce qu’un « canife » ?',
    options: [
      'Un petit fien !',
      'Un couteau suisse pour chien',
      'Un canard sportif',
      'Un café mousseux',
    ],
    correctIndex: 0,
    punchline: 'Et un hibou dans une marmite ? Un hibou-bou !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Classiques)',
    difficulty: 'moyen',
    prompt: 'Qu’est-ce qu’un rat à queue très courte ?',
    options: [
      'Un raccourci !',
      'Un hamster déguisé',
      'Une souris en mini-jupe',
      'Un rat sans batterie',
    ],
    correctIndex: 0,
    punchline: 'Un « rat-courci » !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Classiques)',
    difficulty: 'facile',
    prompt: 'Que dit une imprimante qui tombe à l’eau ?',
    options: [
      '« J’ai papier ! »',
      '« Cartouche vide ! »',
      '« Au secours, je coule en A4 ! »',
      '« Bourrage papier en cours ! »',
    ],
    correctIndex: 0,
    punchline: '« J’ai pas pied ! »',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Classiques)',
    difficulty: 'facile',
    prompt: 'Quel est le pays le plus cool du monde ?',
    options: [
      'Le Yémen !',
      'La Belgique après 3 chopes',
      'Le Chili con carne',
      'La Norvège en hiver',
    ],
    correctIndex: 0,
    punchline: 'Yeah man ! Le Yémen en lunettes noires.',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Classiques)',
    difficulty: 'facile',
    prompt: 'Quel est le dessert préféré des dinosaures ?',
    options: [
      'Le tiramisu-rex !',
      'La mousse jurassique',
      'La tarte aux météorites',
      'Le crumble de cailloux',
    ],
    correctIndex: 0,
    punchline: 'Dur de tenir la cuillère avec ses tout petits bras.',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Tonton',
    difficulty: 'facile',
    prompt: 'Un type crie au bar : « Quand je bois, tout le monde boit ! » Que dit-il à l’addition ?',
    options: [
      '« Quand je paye, tout le monde paye ! »',
      'Il file discrètement par les toilettes',
      'Il sort un billet Monopoly',
      'Il prétend fêter son anniversaire demain',
    ],
    correctIndex: 0,
    punchline: 'Technique certifiée pour lancer une tournée sans se ruiner.',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Tonton',
    difficulty: 'facile',
    prompt: '« Docteur, j’ai mal partout dès que je touche mon genou, mon front ou mon ventre ! » Diagnostic ?',
    options: [
      '« Vous avez le doigt cassé ! »',
      '« Trop de frites hier soir ! »',
      '« C’est l’âge, mon bon monsieur ! »',
      '« Arrêtez de vous toucher partout ! »',
    ],
    correctIndex: 0,
    punchline: 'Zéro ordonnance, 25 € la consultation !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Tonton',
    difficulty: 'moyen',
    prompt: 'Deux potes bourrés se disputent si c’est la Lune ou le Soleil à 2h du mat. Un passant répond :',
    options: [
      '« Désolé les gars, je ne suis pas du quartier ! »',
      '« C’est un lampadaire en panne ! »',
      '« Attendez le lever du jour pour voir ! »',
      '« Vous avez abusé du peket ! »',
    ],
    correctIndex: 0,
    punchline: 'Réplique légendaire de fin de guindaille.',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Tonton',
    difficulty: 'facile',
    prompt: '« Chérie, j’ai gagné au Lotto, fais tes valises ! » — « Je prends été ou hiver ? »',
    options: [
      '« Prends tout, tu dégages ! »',
      '« Prends ton maillot, direction Blankenberge ! »',
      '« Rien du tout, on rachète la friterie ! »',
      '« Juste ton pyjama, j’ai gagné 4 euros ! »',
    ],
    correctIndex: 0,
    punchline: 'Grand classique du barbecue depuis 1982 !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Tonton',
    difficulty: 'moyen',
    prompt: '« Serveur, il y a une mouche qui nage dans ma bière ! »',
    options: [
      '« Chut ! Sinon tout le monde va en réclamer une ! »',
      '« Elle adore la trappiste brune ! »',
      '« Je vais lui chercher une bouée ! »',
      '« Supplément protéines offert par la maison ! »',
    ],
    correctIndex: 0,
    punchline: 'Ou « Pas de souci, elle ne boira pas beaucoup ! »',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Tonton',
    difficulty: 'moyen',
    prompt: '« Tu m’aimes uniquement parce que j’ai hérité d’une villa et d’un gros compte ? »',
    options: [
      '« Mais non, je t’aimerais pareil quel que soit celui dont tu aurais hérité ! »',
      '« Oui, et aussi pour ta vieille Golf TDI ! »',
      '« Uniquement le jour des courses ! »',
      '« Tais-toi et passe la sauce andalouse ! »',
    ],
    correctIndex: 0,
    punchline: 'L’amour pur, vrai et désintéressé.',
  },
];

interface JokePairItem {
  setup: string;
  punchline: string;
  note: string;
  difficulty?: 'facile' | 'moyen';
}

const JOKE_PAIRS_DATA: JokePairItem[] = [
  { setup: 'Qu’est-ce qui est jaune et qui attend ?', punchline: 'Jonathan !', note: '« Jaune attend » = Jonathan.' },
  { setup: 'Qu’est-ce qui est vert, qui monte et qui descend ?', punchline: 'Un petit pois dans un ascenseur !', note: 'Classique éternel.' },
  { setup: 'Que fait une fraise sur un cheval ?', punchline: 'Tagada !', note: 'La fraise Tagada au galop !' },
  { setup: 'Quel est le fruit préféré des avocats ?', punchline: 'L’amande !', note: 'L’amende du tribunal.' },
  { setup: 'Que dit un zéro à un huit ?', punchline: '« Sympa ta ceinture ! »', note: 'Bien serrée au milieu.' },
  { setup: 'Que dit une maman tomate à son bébé tomate ?', punchline: '« Ketchup ! »', note: 'Catch up / Ketchup !' },
  { setup: 'Que fait un crocodile qui croise une femelle ?', punchline: 'Il Lacoste !', note: 'Il l’accoste !' },
  { setup: 'Que fait une vache avec les yeux fermés ?', punchline: 'Du lait concentré !', note: '100 % concentration laitière.' },
  { setup: 'Comment appelle-t-on un boomerang qui ne revient pas ?', punchline: 'Un bâton !', note: 'Juste un bout de bois.' },
  { setup: 'Comment appelle-t-on un chat tombé dans la peinture à Noël ?', punchline: 'Un chat-peint de Noël !', note: 'Un sapin moustachu.' },
  { setup: 'Comment appelle-t-on un nain à la poste ?', punchline: 'Un nain-posteur !', note: 'L’imposteur du guichet.' },
  { setup: 'Qu’est-ce qui est transparent et sent la carotte ?', punchline: 'Un pet de lapin !', note: 'Léger et discret.' },
  { setup: 'Que dit un citron qui braque une banque ?', punchline: '« Plus un zeste ! »', note: 'Haut les pépins !' },
  { setup: 'Quel est le sport le plus silencieux ?', punchline: 'Le para-chut !', note: 'Chuuut !', difficulty: 'moyen' },
  { setup: 'Pourquoi les girafes ont-elles un si long cou ?', punchline: 'Parce qu’elles sentent des pieds !', note: 'Mieux vaut éloigner le nez.' },
  { setup: 'Que fait une vache avec une calculatrice ?', punchline: 'Des meuh-tiplications !', note: 'Reine du calcul mental.' },
  { setup: 'Qu’est-ce qui tombe blanc en hiver avec « splatch » ?', punchline: 'Une vache qui fait du ski !', note: 'Sans bâtons.' },
  { setup: 'Que dit un mur à un autre mur ?', punchline: '« On se retrouve au coin ! »', note: 'Rendez-vous à l’angle droit.' },
  { setup: 'Pourquoi les poules n’ont-elles pas de seins ?', punchline: 'Parce que les coqs n’ont pas de mains !', note: 'Validée par Tonton Gérard.' },
  { setup: 'Quelle différence entre un thermomètre buccal et rectal ?', punchline: 'Le goût !', note: 'À ne jamais confondre.' },
  { setup: 'Comment appelle-t-on un ours sans dents ?', punchline: 'Un ours gummi !', note: 'Tout mou en gélatine !', difficulty: 'moyen' },
  { setup: 'Qu’est-ce qu’un « canife » ?', punchline: 'Un petit fien !', note: 'Ouaf en miniature.' },
  { setup: 'Qu’est-ce qu’un rat à queue très courte ?', punchline: 'Un raccourci !', note: 'Le rat-courci.', difficulty: 'moyen' },
  { setup: 'Que dit une imprimante qui tombe à l’eau ?', punchline: '« J’ai papier ! »', note: 'J’ai pas pied !' },
  { setup: 'Quel est le pays le plus cool du monde ?', punchline: 'Le Yémen !', note: 'Yeah man !' },
  { setup: 'Quel est le dessert préféré des dinosaures ?', punchline: 'Le tiramisu-rex !', note: 'Gare aux petits bras.' },
  { setup: 'Que fait une ampoule qui rate son examen ?', punchline: 'Elle est grillée !', note: 'Coupure directe.' },
  { setup: 'Que fait un citron qui court vite ?', punchline: 'Du jus pressé !', note: 'Toujours servi frais.' },
  { setup: 'Qu’est-ce qu’un yaourt dans la forêt ?', punchline: 'Un yaourt nature !', note: 'Entre deux sapins.' },
  { setup: 'Que dit une noisette qui tombe à l’eau ?', punchline: '« Au secours, je me noix ! »', note: 'Pas de bouée.' },
  { setup: 'Pourquoi le hibou est-il si heureux ?', punchline: 'Parce que sa femme est chouette !', note: 'Un couple au top.' },
  { setup: 'Que fait une fraise sur une moto sans casque ?', punchline: 'De la marmelade !', note: 'Surtout au premier virage.' },
  { setup: 'Qu’est-ce qu’un hibou dans une marmite ?', punchline: 'Un hibou-bou !', note: 'Ça bout dans le chaudron.' },
  { setup: 'Quel est l’animal le plus à la mode ?', punchline: 'Le mouton, parce qu’il suit toujours !', note: 'Tendance laine d’hiver.', difficulty: 'moyen' },
  { setup: 'Que fait un poussin de 200 kilos ?', punchline: 'PIOUUUU !', note: 'Version basse baryton.' },
  { setup: 'Qu’est-ce qu’une chauve-souris avec une perruque ?', punchline: 'Une souris !', note: 'Calvitie réglée.' },
  { setup: 'Qu’est-ce qu’un boomerang qui revient super vite ?', punchline: 'Une gifle dans la nuque !', note: 'Attention au retour.' },
  { setup: 'Quel est le point commun entre un sapin et un curé ?', punchline: 'Les boules sont pour la déco !', note: 'Spéciale repas de Noël.', difficulty: 'moyen' },
  { setup: 'Comment appelle-t-on un ascenseur en Chine ?', punchline: 'En appuyant sur le bouton !', note: 'Comme partout ailleurs fieu !' },
  { setup: 'Qu’est-ce qui a deux bosses et grelotte ?', punchline: 'Un chameau au pôle Nord !', note: 'Pull en laine recommandé.' },
  { setup: 'Que demande un footballeur chez le coiffeur ?', punchline: '« Faites-moi une coupe du monde ! »', note: 'Avec du gel !' },
  { setup: 'Quel est le poisson le plus drôle de l’océan ?', punchline: 'Le poisson-clown !', note: 'Némo valide.' },
  { setup: 'Que fait une clé USB à la plage ?', punchline: 'Elle bronze sur son port !', note: 'Gare au sable.' },
  { setup: 'Comment appelle-t-on un chien magicien ?', punchline: 'Un labracadabrador !', note: 'Tour de baguette instantané.' },
  { setup: 'Quel est le légume le plus courageux ?', punchline: 'Le poireau : toujours droit dans ses bottes !', note: 'Même dans la soupe.', difficulty: 'moyen' },
  { setup: 'Qu’est-ce qui a des dents mais ne mord jamais ?', punchline: 'Un peigne !', note: 'Sauf dans les nœuds.' },
  { setup: 'Qu’est-ce qui court mais ne marche jamais ?', punchline: 'Une rivière !', note: 'Toujours pressée.' },
  { setup: 'Pourquoi les Belges vont parfois en pyjama à moto ?', punchline: 'Pour mieux prendre les virages couchés !', note: 'Classique de comptoir.', difficulty: 'moyen' },
  { setup: 'Quel est le point commun entre un slip et un avocat ?', punchline: 'Ça protège des mauvaises affaires… ou ça soutient les bourses !', note: 'Niveau bar du coin.', difficulty: 'moyen' },
  { setup: 'Que fait un Schtroumpf qui tombe ?', punchline: 'Il se fait un bleu !', note: 'Discret sous la peau.' },
  { setup: 'Pourquoi un squelette n’ose jamais se battre ?', punchline: 'Il n’a pas les tripes !', note: 'Courage osseux.' },
  { setup: 'Que fait une baleine qui a mauvaise humeur ?', punchline: 'Elle fait des vagues !', note: 'Caprice marin.' },
  { setup: 'Comment reconnaît-on un motard joyeux ?', punchline: 'Aux moucherons collés sur ses dents !', note: 'Casque ouvert obligatoire.', difficulty: 'moyen' },
  { setup: 'Pourquoi un livre de maths est-il toujours déprimé ?', punchline: 'Parce qu’il a plein de problèmes !', note: 'Pas de solution miracle.' },
  { setup: 'Que dit une brique à une autre brique ?', punchline: '« Tu viens, on va faire le mur ! »', note: 'Évasion du chantier.', difficulty: 'moyen' },
  { setup: 'Quel animal a le plus de dents ?', punchline: 'La petite souris !', note: 'Sous tous les oreillers.', difficulty: 'moyen' },
  { setup: 'Comment appelle-t-on un crocodile qui mène l’enquête ?', punchline: 'Un investi-gator !', note: 'Dossier classé.', difficulty: 'moyen' },
  { setup: 'Pourquoi les plombiers ne racontent jamais de secrets ?', punchline: 'Ils ont peur des fuites !', note: 'Discrétion tuyautée.' },
  { setup: 'Que dit un café avant d’aller au lit ?', punchline: '« À demain matin, j’ai la pression ! »', note: 'Expresso serré.', difficulty: 'moyen' },
  { setup: 'Qu’est-ce qui passe à travers une vitre sans la casser ?', punchline: 'La lumière !', note: 'Rapide et silencieuse.', difficulty: 'moyen' },
];

interface MrMmeItem {
  surname: string;
  firstName: string;
  childLabel: string;
  gender: 'M' | 'F' | 'PL';
  punMeaning: string;
}

const MR_MME_DATA: MrMmeItem[] = [
  { surname: 'Honnête', firstName: 'Camille', childLabel: 'une fille', gender: 'F', punMeaning: 'camionnette' },
  { surname: 'Croche', firstName: 'Sarah', childLabel: 'une fille', gender: 'F', punMeaning: 'ça raccroche' },
  { surname: 'Terrieur', firstName: 'Alain & Alex', childLabel: 'deux fils', gender: 'PL', punMeaning: 'à l’intérieur / à l’extérieur' },
  { surname: 'Covert', firstName: 'Harry', childLabel: 'un fils', gender: 'M', punMeaning: 'haricot vert' },
  { surname: 'Touille', firstName: 'Sacha', childLabel: 'un fils', gender: 'M', punMeaning: 'ça chatouille' },
  { surname: 'Gorithme', firstName: 'Al', childLabel: 'un fils', gender: 'M', punMeaning: 'algorithme' },
  { surname: 'Enfaillite', firstName: 'Mélusine', childLabel: 'une fille', gender: 'F', punMeaning: 'mets l’usine en faillite' },
  { surname: 'Clette', firstName: 'Lara', childLabel: 'une fille', gender: 'F', punMeaning: 'la raclette' },
  { surname: 'Zèle', firstName: 'Mademoi', childLabel: 'une fille', gender: 'F', punMeaning: 'Mademoiselle' },
  { surname: 'Nanas', firstName: 'Judas', childLabel: 'un fils', gender: 'M', punMeaning: 'jus d’ananas' },
  { surname: 'Ouille', firstName: 'Jacques', childLabel: 'un fils', gender: 'M', punMeaning: 'Jacquouille' },
  { surname: 'Égout', firstName: 'Sam', childLabel: 'un fils', gender: 'M', punMeaning: 'ça me dégoûte' },
  { surname: 'Kiri', firstName: 'Henri', childLabel: 'un fils', gender: 'M', punMeaning: 'Hara-kiri' },
  { surname: 'Delabrosse', firstName: 'Adam', childLabel: 'un fils', gender: 'M', punMeaning: 'à dents de la brosse' },
  { surname: 'Fraîche', firstName: 'Sara', childLabel: 'une fille', gender: 'F', punMeaning: 'ça rafraîchit' },
  { surname: 'Time', firstName: 'Justin', childLabel: 'un fils', gender: 'M', punMeaning: 'just in time (pile à l’heure)' },
  { surname: 'Ptitgoutte', firstName: 'Justin', childLabel: 'un fils', gender: 'M', punMeaning: 'juste une petite goutte' },
  { surname: 'Pelle', firstName: 'Sarah', childLabel: 'une fille', gender: 'F', punMeaning: 'ça rappelle' },
  { surname: 'Courci', firstName: 'Sarah', childLabel: 'une fille', gender: 'F', punMeaning: 'ça raccourcit' },
  { surname: 'Kette', firstName: 'Claire', childLabel: 'une fille', gender: 'F', punMeaning: 'claquette' },
  { surname: 'Versaire', firstName: 'Annie', childLabel: 'une fille', gender: 'F', punMeaning: 'anniversaire' },
  { surname: 'Mal', firstName: 'Annie', childLabel: 'une fille', gender: 'F', punMeaning: 'animal' },
  { surname: 'Ptitcoup', firstName: 'Boivin', childLabel: 'un fils', gender: 'M', punMeaning: 'bois un petit coup' },
  { surname: 'Chon', firstName: 'Capu', childLabel: 'une fille', gender: 'F', punMeaning: 'capuchon' },
  { surname: 'Kiroul', firstName: 'Pierre', childLabel: 'un fils', gender: 'M', punMeaning: 'pierre qui roule' },
  { surname: 'Coptère', firstName: 'Élie', childLabel: 'un fils', gender: 'M', punMeaning: 'hélicoptère' },
  { surname: 'Chaussette', firstName: 'Yvon', childLabel: 'un fils', gender: 'M', punMeaning: 'ils vont sans chaussettes' },
  { surname: 'Lair', firstName: 'Jean', childLabel: 'un fils', gender: 'M', punMeaning: 'j’en ai l’air' },
  { surname: 'Bricot', firstName: 'Judas', childLabel: 'un fils', gender: 'M', punMeaning: 'jus d’abricot' },
  { surname: 'Range', firstName: 'Judas', childLabel: 'un fils', gender: 'M', punMeaning: 'jus d’orange' },
  { surname: 'Poire', firstName: 'Judas', childLabel: 'un fils', gender: 'M', punMeaning: 'jus de poire' },
  { surname: 'Titefleur', firstName: 'Marguerite', childLabel: 'une fille', gender: 'F', punMeaning: 'la fleur marguerite' },
  { surname: 'Pique', firstName: 'Aude', childLabel: 'une fille', gender: 'F', punMeaning: 'eau de pique' },
  { surname: 'Javel', firstName: 'Aude', childLabel: 'une fille', gender: 'F', punMeaning: 'eau de Javel' },
  { surname: 'Cologne', firstName: 'Aude', childLabel: 'une fille', gender: 'F', punMeaning: 'eau de Cologne' },
  { surname: 'Toilette', firstName: 'Aude', childLabel: 'une fille', gender: 'F', punMeaning: 'eau de toilette' },
  { surname: 'Balle', firstName: 'Jean', childLabel: 'un fils', gender: 'M', punMeaning: 'j’emballe' },
  { surname: 'Bon', firstName: 'Jean', childLabel: 'un fils', gender: 'M', punMeaning: 'jambon' },
  { surname: 'Nym', firstName: 'Anne & Géro', childLabel: 'deux enfants', gender: 'PL', punMeaning: 'anonyme / géronimo' },
  { surname: 'Flemme', firstName: 'Gérard', childLabel: 'un fils', gender: 'M', punMeaning: 'j’ai la flemme' },
  { surname: 'Menfin', firstName: 'Gérard', childLabel: 'un fils', gender: 'M', punMeaning: 'Gaston Lagaffe — M’enfin !' },
  { surname: 'Menvussa', firstName: 'Gérard', childLabel: 'un fils', gender: 'M', punMeaning: 'j’ai rarement vu ça' },
  { surname: 'Naifaim', firstName: 'Jean', childLabel: 'un fils', gender: 'M', punMeaning: 'j’ai faim' },
  { surname: 'Nai-marre', firstName: 'Jean', childLabel: 'un fils', gender: 'M', punMeaning: 'j’en ai marre' },
  { surname: 'Pignon', firstName: 'Cham', childLabel: 'un fils', gender: 'M', punMeaning: 'champignon' },
  { surname: 'Buteur', firstName: 'Jean', childLabel: 'un fils', gender: 'M', punMeaning: 'j’en bute un' },
  { surname: 'Rien', firstName: 'Jean-Sébastien', childLabel: 'un fils', gender: 'M', punMeaning: 'j’en sais rien' },
  { surname: 'Paille', firstName: 'Botte de', childLabel: 'une fille', gender: 'F', punMeaning: 'botte de paille' },
  { surname: 'Trou', firstName: 'Bouchon de', childLabel: 'un fils', gender: 'M', punMeaning: 'bouche un trou' },
  { surname: 'Chocolat', firstName: 'Tablette de', childLabel: 'une fille', gender: 'F', punMeaning: 'tablette de chocolat' },
  { surname: 'Zarella', firstName: 'Maud', childLabel: 'une fille', gender: 'F', punMeaning: 'mozzarella' },
  { surname: 'Vitesse', firstName: 'Amédée', childLabel: 'un fils', gender: 'M', punMeaning: 'à toute vitesse' },
  { surname: 'Daccord', firstName: 'Thierry', childLabel: 'un fils', gender: 'M', punMeaning: 't’es d’accord / Thierry' },
  { surname: 'Stache', firstName: 'Piste', childLabel: 'une fille', gender: 'F', punMeaning: 'pistache' },
  { surname: 'Cul', firstName: 'Fanny', childLabel: 'une fille', gender: 'F', punMeaning: 'fanny au babyfoot / cul' },
  { surname: 'Tine', firstName: 'Clément', childLabel: 'un fils', gender: 'M', punMeaning: 'clémentine' },
  { surname: 'Masse', firstName: 'Thomas', childLabel: 'un fils', gender: 'M', punMeaning: 'tomate / Thomas' },
  { surname: 'Gomme', firstName: 'Eva', childLabel: 'une fille', gender: 'F', punMeaning: 'et va gomme' },
  { surname: 'Deuf', firstName: 'John', childLabel: 'un fils', gender: 'M', punMeaning: 'jaune d’œuf' },
  { surname: 'Pute', firstName: 'Mégane', childLabel: 'une fille', gender: 'F', punMeaning: 'mégaphone / vanne de comptoir' },
  { surname: 'Titebière', firstName: 'Sam', childLabel: 'un fils', gender: 'M', punMeaning: 'ça m’tite bière / p’tite bière' },
];

const DECOY_FIRSTNAMES_M = [
  'Lucas', 'Hugo', 'Nathan', 'Enzo', 'Thomas', 'Louis', 'Arthur', 'Gabriel',
  'Raphaël', 'Paul', 'Jules', 'Adam', 'Théo', 'Maxime', 'Clément', 'Bastien',
  'Kévin', 'Dylan', 'Gérard', 'Jean', 'Justin', 'Harry', 'Sacha', 'Henri',
  'Gaston', 'Patrick', 'Michel', 'Didier',
];

const DECOY_FIRSTNAMES_F = [
  'Emma', 'Léa', 'Chloé', 'Manon', 'Jade', 'Inès', 'Lina', 'Zoé',
  'Clara', 'Alice', 'Mila', 'Julie', 'Laura', 'Sophie', 'Marie', 'Camille',
  'Sarah', 'Claire', 'Annie', 'Aude', 'Maud', 'Lara', 'Marguerite', 'Céline',
];

const DECOY_FIRSTNAMES_PL = [
  'Lucas & Hugo', 'Emma & Léa', 'Paul & Jules', 'Théo & Enzo',
  'Jean & Pierre', 'Claire & Sarah', 'Maxime & Bastien', 'Chloé & Manon',
  'Harry & Sacha', 'Gérard & Didier', 'Kévin & Dylan', 'Tom & Jerry',
];

interface CombleItem {
  job: string;
  punchline: string;
  difficulty?: 'facile' | 'moyen';
}

const COMBLES_DATA: CombleItem[] = [
  { job: 'un électricien', punchline: 'Ne pas être au courant !' },
  { job: 'un jardinier', punchline: 'Raconter des salades !' },
  { job: 'un plombier', punchline: 'Avoir une fuite de mémoire !' },
  { job: 'un serrurier', punchline: 'Rester coincé dehors sans ses clés !' },
  { job: 'un coiffeur', punchline: 'Se faire des cheveux blancs !' },
  { job: 'un boulanger', punchline: 'Ne plus avoir un radis pour payer le pain !', difficulty: 'moyen' },
  { job: 'un boucher', punchline: 'Avoir une tête de lard et rester dans le pétrin !', difficulty: 'moyen' },
  { job: 'un horloger', punchline: 'Ne pas avoir une seconde à perdre !' },
  { job: 'un opticien', punchline: 'Ne rien voir venir à deux mètres !' },
  { job: 'un dentiste', punchline: 'Se casser une dent sur une carotte !' },
  { job: 'un menuisier', punchline: 'Avoir une gueule de bois et dormir comme une planche !' },
  { job: 'un facteur', punchline: 'Ne plus avoir d’adresse pour rentrer chez lui !' },
  { job: 'un pilote d’avion', punchline: 'Avoir la tête dans les nuages !' },
  { job: 'un prof de maths', punchline: 'Ne plus pouvoir compter sur ses élèves !' },
  { job: 'un pompier', punchline: 'Se faire virer parce qu’il a mis le feu !', difficulty: 'moyen' },
  { job: 'un peintre', punchline: 'Se retrouver au pied du mur sans pinceau !' },
  { job: 'un pêcheur', punchline: 'Noyer le poisson quand on l’interroge !' },
  { job: 'un photographe', punchline: 'Développer une allergie au flash !' },
  { job: 'un musicien', punchline: 'Se faire chanter par son patron !', difficulty: 'moyen' },
  { job: 'un cuisinier', punchline: 'Faire un four dès le premier service !', difficulty: 'moyen' },
  { job: 'un chauffeur de bus', punchline: 'Perdre le fil de sa ligne sans GPS !', difficulty: 'moyen' },
  { job: 'un couturier', punchline: 'Avoir un fil à la patte et perdre ses boutons !' },
  { job: 'un juge', punchline: 'Ne pas savoir trancher son steak !', difficulty: 'moyen' },
  { job: 'un banquier', punchline: 'Ne présenter aucun intérêt !' },
  { job: 'un garagiste', punchline: 'Tomber en panne sèche sur l’autoroute !' },
  { job: 'un poissonnier', punchline: 'Faire la queue dès 6h du matin !', difficulty: 'moyen' },
  { job: 'un astronaute', punchline: 'Être complètement dans la lune !' },
  { job: 'un sportif', punchline: 'Manquer d’air après trois marches !' },
  { job: 'un agriculteur', punchline: 'Ramasser un râteau au bal du village !', difficulty: 'moyen' },
  { job: 'un pharmacien', punchline: 'Être malade comme un chien sans sirop !' },
  { job: 'un architecte', punchline: 'Bâtir des châteaux en Espagne sans permis !', difficulty: 'moyen' },
  { job: 'un comptable', punchline: 'Perdre le fil de ses comptes dès la 2e bière !' },
  { job: 'un magicien', punchline: 'Disparaître au moment où arrive l’addition !' },
  { job: 'un chasseur', punchline: 'Rater l’apéro et rentrer bredouille !', difficulty: 'moyen' },
  { job: 'un vitrier', punchline: 'Ne pas voir le coup venir !', difficulty: 'moyen' },
  { job: 'un cordonnier', punchline: 'Prendre ses jambes à son cou pieds nus !', difficulty: 'moyen' },
  { job: 'un imprimeur', punchline: 'Manquer de caractère devant son chef !', difficulty: 'moyen' },
  { job: 'un déménageur', punchline: 'Se faire mettre à la porte sans carton !', difficulty: 'moyen' },
  { job: 'un barman', punchline: 'Être complètement pompette avec de l’eau plate !', difficulty: 'moyen' },
  { job: 'un chauffeur de taxi', punchline: 'Se faire mener en bateau par son client !', difficulty: 'moyen' },
  { job: 'un détective', punchline: 'Perdre la trace de ses propres clés !', difficulty: 'moyen' },
  { job: 'un boulanger-pâtissier', punchline: 'Mettre la main à la pâte… et recevoir un pain !', difficulty: 'moyen' },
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

export function generateBlaguesTontonQuestions(): Question[] {
  const out: Question[] = [];
  let seq = 1;

  // 1. Handcrafted curated Blagues à Papa & Tonton
  for (const item of CURATED_BLAGUES_DATA) {
    if (new Set(item.options).size !== 4) continue;
    out.push({
      ...item,
      id: `tonton-curated-${seq++}`,
      category: 'blagues_tonton',
    });
  }

  const rng = createSeededRng(19860401);

  // 2. Direct Setup -> Chute jokes (~1,450 distinct questions)
  const seenDirect = new Set<string>();
  let cDirect = 0;
  let guard = 0;
  while (cDirect < 1450 && guard < 45000) {
    guard++;
    const tIdx = Math.floor(rng() * JOKE_PAIRS_DATA.length);
    const target = JOKE_PAIRS_DATA[tIdx];
    const others = pickDistinctIndices(rng, JOKE_PAIRS_DATA.length, 3, tIdx);
    if (others.length < 3) continue;
    const opts: [string, string, string, string] = [
      target.punchline,
      JOKE_PAIRS_DATA[others[0]].punchline,
      JOKE_PAIRS_DATA[others[1]].punchline,
      JOKE_PAIRS_DATA[others[2]].punchline,
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${tIdx}|${others.slice().sort().join(',')}`;
    if (seenDirect.has(key)) continue;
    seenDirect.add(key);
    cDirect++;
    out.push({
      id: `tonton-papa-${seq++}`,
      category: 'blagues_tonton',
      subType: 'blague-papa',
      theme: 'Blagues à Papa & Chutes',
      difficulty: target.difficulty ?? (cDirect % 3 === 0 ? 'moyen' : 'facile'),
      prompt: target.setup,
      options: opts,
      correctIndex: 0,
      punchline: `${target.punchline} — ${target.note}`,
    });
  }

  // 3. Monsieur & Madame Setup -> Child Name Punchline (~1,200 questions)
  const seenMr = new Set<string>();
  let cMr = 0;
  guard = 0;
  while (cMr < 1200 && guard < 40000) {
    guard++;
    const tIdx = Math.floor(rng() * MR_MME_DATA.length);
    const target = MR_MME_DATA[tIdx];
    const pool =
      target.gender === 'M'
        ? DECOY_FIRSTNAMES_M
        : target.gender === 'F'
          ? DECOY_FIRSTNAMES_F
          : DECOY_FIRSTNAMES_PL;
    const cleanPool = pool.filter(
      (f) => f.toLowerCase() !== target.firstName.toLowerCase()
    );
    const dIdx = pickDistinctIndices(rng, cleanPool.length, 3);
    if (dIdx.length < 3) continue;

    const correctName = `${target.firstName} ${target.surname}`;
    const opts: [string, string, string, string] = [
      correctName,
      `${cleanPool[dIdx[0]]} ${target.surname}`,
      `${cleanPool[dIdx[1]]} ${target.surname}`,
      `${cleanPool[dIdx[2]]} ${target.surname}`,
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${tIdx}|${dIdx.slice().sort().join(',')}`;
    if (seenMr.has(key)) continue;
    seenMr.add(key);
    cMr++;

    const pronounVerb =
      target.gender === 'M'
        ? 'Comment s’appelle-t-il ?'
        : target.gender === 'F'
          ? 'Comment s’appelle-t-elle ?'
          : 'Comment s’appellent-ils ?';

    out.push({
      id: `tonton-mrmme-${seq++}`,
      category: 'blagues_tonton',
      subType: 'blague-mrmme',
      theme: 'Monsieur & Madame',
      difficulty: cMr % 2 === 0 ? 'moyen' : 'facile',
      prompt: `M. et Mme ${target.surname} ont ${target.childLabel}. ${pronounVerb}`,
      options: opts,
      correctIndex: 0,
      punchline: `« ${correctName} » → ${target.punMeaning} !`,
    });
  }

  // 4. Direct Comble Setup -> Funny Punchline (~950 questions)
  const seenComble = new Set<string>();
  let cComble = 0;
  guard = 0;
  while (cComble < 950 && guard < 35000) {
    guard++;
    const tIdx = Math.floor(rng() * COMBLES_DATA.length);
    const target = COMBLES_DATA[tIdx];
    const others = pickDistinctIndices(rng, COMBLES_DATA.length, 3, tIdx);
    if (others.length < 3) continue;
    const opts: [string, string, string, string] = [
      target.punchline,
      COMBLES_DATA[others[0]].punchline,
      COMBLES_DATA[others[1]].punchline,
      COMBLES_DATA[others[2]].punchline,
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${tIdx}|${others.slice().sort().join(',')}`;
    if (seenComble.has(key)) continue;
    seenComble.add(key);
    cComble++;
    out.push({
      id: `tonton-comble-${seq++}`,
      category: 'blagues_tonton',
      subType: 'blague-comble',
      theme: 'Les Combles des Métiers',
      difficulty: target.difficulty ?? (cComble % 2 === 0 ? 'moyen' : 'facile'),
      prompt: `Quel est le comble pour ${target.job} ?`,
      options: opts,
      correctIndex: 0,
      punchline: `Le comble pour ${target.job} : ${target.punchline}`,
    });
  }

  return out;
}
