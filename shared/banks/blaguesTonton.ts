import type { Question } from '../types';

/**
 * Catégorie « Blagues à Tonton & Blagues à Papa » :
 * Devinettes, blagues à chute, combles des métiers et « Monsieur & Madame » où il faut trouver la vraie chute !
 * Génère > 3 600 questions drôles et 100 % reproductibles.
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
    punchline: '« Jaune attend » = Jonathan ! Le monument absolu de l’humour paternel.',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Classiques)',
    difficulty: 'facile',
    prompt: 'Qu’est-ce qui est vert, qui monte et qui descend ?',
    options: [
      'Un petit pois dans un ascenseur !',
      'Un poireau sur un trampoline',
      'Une grenouille dans un toboggan',
      'Un cornichon en montagne russe',
    ],
    correctIndex: 0,
    punchline:
      'Et qu’est-ce qui est vert et qui pousse au fond du jardin ? Un extraterrestre constipé !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Classiques)',
    difficulty: 'facile',
    prompt: 'Que fait une fraise sur un cheval ?',
    options: [
      'Tagada !',
      'De la confiture secouée',
      'Elle tient les rênes avec sa queue',
      'Du galop aromatisé',
    ],
    correctIndex: 0,
    punchline: 'Tagada, tagada ! À crier bien fort autour de la table.',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Classiques)',
    difficulty: 'facile',
    prompt: 'Quel est le fruit préféré des avocats au tribunal ?',
    options: [
      'L’amande !',
      'La banane flambée',
      'Le melon d’eau',
      'La framboise sauvage',
    ],
    correctIndex: 0,
    punchline: 'L’amende bien salée à la sortie du contrôle routier !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Classiques)',
    difficulty: 'facile',
    prompt:
      'Quel est le point commun entre un clou et un boxeur qui se fait mettre K.O. ?',
    options: [
      'Plus on tape dessus, plus ils s’enfoncent !',
      'Ils finissent tous les deux au tapis',
      'Ils ont tous les deux une grosse tête en acier',
      'Il faut un marteau pour les réveiller',
    ],
    correctIndex: 0,
    punchline:
      'Et avec un clou tordu, ça marche encore mieux avec un plus gros marteau !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Classiques)',
    difficulty: 'facile',
    prompt: 'Pourquoi les plongeurs se jettent-ils toujours en arrière du bateau ?',
    options: [
      'Parce que s’ils se jetaient en avant, ils tomberaient dans le bateau !',
      'Pour ne pas éclabousser le capitaine',
      'Pour vérifier la profondeur avec les palmes',
      'À cause du poids de la bouteille d’oxygène',
    ],
    correctIndex: 0,
    punchline: 'Logique implacable validée par 100 % des Tontons à la Côte belge.',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Classiques)',
    difficulty: 'facile',
    prompt: 'Que dit un zéro à un huit ?',
    options: [
      '« Sympa ta nouvelle ceinture ! »',
      '« T’as grossi du milieu toi ! »',
      '« On dirait un sablier cassé ! »',
      '« Tu te prends pour l’infini ou quoi ? »',
    ],
    correctIndex: 0,
    punchline: 'Serrez bien la ceinture après la troisième tournée !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Classiques)',
    difficulty: 'facile',
    prompt:
      'Que dit une maman tomate à son petit bébé tomate qui traîne derrière ?',
    options: [
      '« Ketchup ! » (Catch up !)',
      '« Dépêche-toi avant la sauce bolognaise ! »',
      '« Roule plus vite, tu vas rougir ! »',
      '« Attention au couteau ! »',
    ],
    correctIndex: 0,
    punchline: '« Dépêche-toi, Ketchup ! » — bilingue anglais-tonton depuis 1994.',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Classiques)',
    difficulty: 'facile',
    prompt: 'Qu’est-ce qu’un squelette dans un placard ?',
    options: [
      'Quelqu’un qui a gagné à cache-cache il y a 50 ans !',
      'Un invité qui attend qu’on serve l’apéro',
      'Le contrôleur des impôts en visite',
      'Un mannequin au régime sec',
    ],
    correctIndex: 0,
    punchline: 'Champion du monde incontesté de cache-cache !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Classiques)',
    difficulty: 'facile',
    prompt: 'Pourquoi les flamants roses dorment-ils sur une seule patte ?',
    options: [
      'Parce que s’ils levaient les deux pattes, ils tomberaient !',
      'Pour sécher leurs orteils au soleil',
      'Parce que l’eau est trop froide pour deux pieds',
      'Pour faire du yoga dans les marais',
    ],
    correctIndex: 0,
    punchline:
      'Essayez donc de lever les deux jambes en même temps après trois chopes !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Animaux)',
    difficulty: 'facile',
    prompt:
      'Que fait un crocodile qui rencontre une superbe femelle crocodile ?',
    options: [
      'Il Lacoste !',
      'Il ouvre grand le sac à main',
      'Il verse une larme de joie',
      'Il lui offre des bottes en cuir',
    ],
    correctIndex: 0,
    punchline: '« Il l’accoste » — validé directement au polo à petit croco.',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Animaux)',
    difficulty: 'facile',
    prompt: 'Comment s’appelle un chien qui n’a pas de pattes ?',
    options: [
      'On ne l’appelle pas, on va le chercher !',
      'Un chien-sauces',
      'Un tapis qui aboie',
      'Un basset version sport',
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
      '« Tu mets le clignotant pour doubler ? »',
      '« C’est cher le Uber ici ! »',
    ],
    correctIndex: 0,
    punchline:
      '« Youhouuu, attention aux radars ! » — vitesse de pointe : 0,3 km/h.',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Animaux)',
    difficulty: 'facile',
    prompt: 'Quelle est la différence entre un pigeon ?',
    options: [
      'Il a les deux pattes pareilles, surtout la gauche !',
      'L’un vole plus haut que l’autre n’a d’ailes',
      'Il roucoule uniquement quand il a mangé des frites',
      'Le gris a deux plumes de plus que le blanc',
    ],
    correctIndex: 0,
    punchline:
      'La blague absurde officielle qui laisse toujours quelqu’un bloqué pendant 10 secondes à réfléchir.',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Animaux)',
    difficulty: 'facile',
    prompt: 'Que fait une vache quand elle a les yeux fermés ?',
    options: [
      'Du lait concentré !',
      'Du fromage blanc',
      'Une sieste au beurre doux',
      'De la crème fraîche allégée',
    ],
    correctIndex: 0,
    punchline: 'Et si elle secoue très fort son pis ? Du milk-shake !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Animaux)',
    difficulty: 'facile',
    prompt: 'Pourquoi les poissons vivent-ils dans l’eau salée ?',
    options: [
      'Parce que dans l’eau poivrée, ils éternueraient !',
      'Parce que les frites ne poussent pas sous la mer',
      'Pour se conserver jusqu’au vendredi',
      'Parce qu’ils ont oublié le sel sur le rivage',
    ],
    correctIndex: 0,
    punchline:
      'À sortir immédiatement devant une cassolette de poisson ou des moules-frites !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Jeux de mots)',
    difficulty: 'moyen',
    prompt: 'Comment appelle-t-on un boomerang qui ne revient pas ?',
    options: [
      'Un bâton !',
      'Un boomerang timide',
      'Une branche en CDI',
      'Un frisbee cassé',
    ],
    correctIndex: 0,
    punchline: 'Un simple bout de bois, tout simplement !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Jeux de mots)',
    difficulty: 'moyen',
    prompt:
      'Comment appelle-t-on un chat tombé dans un pot de peinture le jour de Noël ?',
    options: [
      'Un chat-peint de Noël !',
      'Un matou guirlande',
      'Un félin fluo',
      'Un tigre de crèche',
    ],
    correctIndex: 0,
    punchline: '« Un sapin de Noël » — Miaou de fin décembre garanti.',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Jeux de mots)',
    difficulty: 'facile',
    prompt: 'Comment appelle-t-on un nain qui travaille à la poste ?',
    options: [
      'Un nain-posteur !',
      'Un timbre-express',
      'Un colis prioritaire',
      'Un petit facteur à roulettes',
    ],
    correctIndex: 0,
    punchline: 'Et un nain qui porte une baguette ? Un pain nain !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Jeux de mots)',
    difficulty: 'moyen',
    prompt: 'Qu’est-ce qui est transparent et qui sent la carotte ?',
    options: [
      'Un pet de lapin !',
      'Une vitre de potager',
      'De la soupe passée au filtre',
      'Un fantôme végétarien',
    ],
    correctIndex: 0,
    punchline: 'Subtil, aérien, raffiné — 100 % certifié Tonton Roger.',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Tonton',
    difficulty: 'facile',
    prompt: 'Quel est le point commun entre un spermatozoïde et un avocat ?',
    options: [
      'Un seul sur plusieurs millions a une chance de devenir un être humain !',
      'Ils nagent tous les deux en costume noir',
      'Ils coûtent super cher à la sortie',
      'On les retrouve souvent dans de mauvaises affaires',
    ],
    correctIndex: 0,
    punchline:
      'Spéciale blague à Tonton niveau ceinture noire de fin de repas !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Tonton',
    difficulty: 'moyen',
    prompt:
      'Quel est le point commun entre des hémorroïdes et un sapin de Noël ?',
    options: [
      'Ils piquent tous les deux dès qu’on s’assoit dessus !',
      'On ne les sort qu’une fois par an pour la famille',
      'Il faut des guirlandes pour oublier la douleur',
      'On les met tous les deux dans le salon en décembre',
    ],
    correctIndex: 0,
    punchline:
      'Aïe ! Humour de tonton au coin du feu garanti 0 % classe et 100 % apéro.',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Jeux de mots)',
    difficulty: 'facile',
    prompt: 'Que dit un citron qui fait un braquage de banque ?',
    options: [
      '« Plus un zeste ! »',
      '« Haut les pépins ! »',
      '« Donnez-moi tout le jus ! »',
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
    punchline: 'Chuuut... le para-CHUT !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Jeux de mots)',
    difficulty: 'facile',
    prompt: 'Pourquoi les girafes ont-elles un si long cou ?',
    options: [
      'Parce qu’elles sentent des pieds !',
      'Pour regarder la télé chez le voisin',
      'Pour manger les nuages sucrés',
      'Parce qu’elles ont avalé une règle',
    ],
    correctIndex: 0,
    punchline:
      'Histoire de garder la tête bien loin de leurs propres chaussettes !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Jeux de mots)',
    difficulty: 'facile',
    prompt:
      'Quel est le métier d’un homme qui s’appelle Paul et qui a très froid ?',
    options: [
      'Paul Nord !',
      'Gardien de frigo',
      'Testeur de glaçons',
      'Vendeur de chaussettes en laine',
    ],
    correctIndex: 0,
    punchline: 'Et son frère qui habite au sud ? Paul Sud !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Classiques)',
    difficulty: 'facile',
    prompt: 'Qu’est-ce qui a 4 pattes le matin, 2 à midi et 3 le soir ?',
    options: [
      'L’homme (bébé à 4 pattes, adulte debout, vieux avec une canne)',
      'Un chien qui a mangé un tabouret',
      'Une chaise cassée après l’apéro',
      'Un baraki qui rentre de la kermesse',
    ],
    correctIndex: 0,
    punchline:
      'Le Sphinx version apéro — même Tonton Marcel connaît celle-là depuis la maternelle !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Classiques)',
    difficulty: 'facile',
    prompt:
      'De quelle couleur devient un petit pois quand il retient sa respiration très longtemps ?',
    options: ['Tout bleu !', 'Violet fluo', 'Jaune citron', 'Transparent'],
    correctIndex: 0,
    punchline:
      'Tout bleu ! Et s’il continue sous l’eau, il devient petit pois-son rouge !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Jeux de mots)',
    difficulty: 'facile',
    prompt: 'Que fait une vache avec une calculatrice ?',
    options: [
      'Elle fait des meuh-tiplications !',
      'Elle calcule le prix du beurre',
      'Elle vérifie sa date de péremption',
      'Elle divise le pré en quatre',
    ],
    correctIndex: 0,
    punchline: 'Les vaches sont championnes en meuh-thématiques !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Jeux de mots)',
    difficulty: 'facile',
    prompt:
      'Qu’est-ce qui est blanc, froid et qui tombe en hiver avec un bruit de « splatch » ?',
    options: [
      'Une vache qui fait du ski !',
      'Un bonhomme de neige maladroit',
      'Un frigo tombé d’un avion',
      'Une boule de glace vanille',
    ],
    correctIndex: 0,
    punchline:
      'Surtout quand elle oublie ses bâtons de ski sur le télésiège !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Jeux de mots)',
    difficulty: 'facile',
    prompt: 'Que dit un mur à un autre mur ?',
    options: [
      '« On se retrouve au coin ! »',
      '« T’as pas l’air dans ton assiette aujourd’hui ! »',
      '« Arrête de me faire de l’ombre ! »',
      '« Tu tiens encore la baraque ? »',
    ],
    correctIndex: 0,
    punchline: 'Et depuis, ils ne se sont plus jamais lâchés d’une brique !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Tonton',
    difficulty: 'facile',
    prompt: 'Pourquoi les poules n’ont-elles pas de seins ?',
    options: [
      'Parce que les coqs n’ont pas de mains !',
      'Parce qu’elles pondent des œufs au lieu d’allaiter',
      'Pour mieux courir dans le poulailler',
      'Parce que leurs plumes cachent déjà tout',
    ],
    correctIndex: 0,
    punchline:
      'La favorite numéro 1 de Tonton Gérard au dessert depuis 1987 !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Tonton',
    difficulty: 'facile',
    prompt:
      'Quelle est la différence entre un thermomètre rectal et un thermomètre buccal ?',
    options: [
      'Le goût !',
      'Deux degrés et demi d’écart',
      'La longueur du capuchon',
      'La couleur de l’écran digital',
    ],
    correctIndex: 0,
    punchline: 'Toujours bien nettoyer le bout avant de recommencer !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Tonton',
    difficulty: 'facile',
    prompt: 'Quelle est la différence entre une bière et une belle-mère ?',
    options: [
      'La bière, tu peux l’enfermer au frais dans la cave sans qu’elle râle !',
      'La bière coûte moins cher aux fêtes de Noël',
      'La bière a de la mousse blanche sur le dessus',
      'La bière se boit toujours dans un grand verre',
    ],
    correctIndex: 0,
    punchline:
      'À éviter de lire à voix haute si belle-maman est assise juste en face !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Classiques)',
    difficulty: 'facile',
    prompt: 'Comment appelle-t-on un ours qui n’a pas de dents ?',
    options: [
      'Un ours gummi (ours en gélatine) !',
      'Un ours à la soupe',
      'Un grizzly sans souci',
      'Un nounours de compagnie',
    ],
    correctIndex: 0,
    punchline: 'Tout mou, tout sucré dans le paquet d’Haribo !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Classiques)',
    difficulty: 'facile',
    prompt: 'Pourquoi les fantômes sont-ils de très mauvais menteurs ?',
    options: [
      'Parce qu’on voit directement à travers eux !',
      'Parce qu’ils font « Bouh » quand ils stressent',
      'Parce qu’ils oublient leurs draps blancs',
      'Parce qu’ils ne parlent que la nuit',
    ],
    correctIndex: 0,
    punchline: 'Transparents de la tête aux pieds !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Classiques)',
    difficulty: 'facile',
    prompt:
      'Pourquoi les mathématiciens détestent-ils aller à la plage en été ?',
    options: [
      'Parce qu’ils ont déjà assez souffert avec les sinus et les cosinus !',
      'Parce qu’il y a trop de grains de sable à compter',
      'Parce qu’ils ne nagent qu’en angle droit',
      'Parce que le soleil chauffe leurs calculatrices',
    ],
    correctIndex: 0,
    punchline: 'Sinus, cosinus et coup de soleil — le combo fatal !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Classiques)',
    difficulty: 'facile',
    prompt:
      'Que répond un canard qui entre dans une boulangerie pour demander du pain ?',
    options: [
      '« Coin-coin ! »',
      '« Une baguette bien cuite, merci ! »',
      '« Vous prenez les tickets resto ? »',
      '« Donnez-moi des miettes sans gluten ! »',
    ],
    correctIndex: 0,
    punchline:
      'Évidemment qu’il dit « Coin-coin » — un canard ne parle pas français !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Classiques)',
    difficulty: 'facile',
    prompt: 'Qu’est-ce qu’un « canife » ?',
    options: [
      'Un petit fien !',
      'Un couteau suisse pour chien',
      'Un canard qui fait du sport',
      'Un café avec du lait mousseux',
    ],
    correctIndex: 0,
    punchline:
      'Et qu’est-ce qu’un hibou dans une marmite ? Un hibou-bou !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Classiques)',
    difficulty: 'facile',
    prompt: 'Qu’est-ce qu’un rat avec une queue très courte ?',
    options: [
      'Un raccourci !',
      'Un hamster déguisé',
      'Une souris en mini-jupe',
      'Un rat sans batterie',
    ],
    correctIndex: 0,
    punchline: 'Un « rat-courci » ! Tout simplement génial.',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Classiques)',
    difficulty: 'facile',
    prompt: 'Que dit une imprimante qui tombe à l’eau ?',
    options: [
      '« J’ai papier ! » (J’ai pas pied !)',
      '« Cartouche vide ! »',
      '« Au secours, je coule en A4 ! »',
      '« Bourrage papier en cours ! »',
    ],
    correctIndex: 0,
    punchline:
      '« Au secours, j’ai papier ! » — 100 % blague de bureau du vendredi après-midi.',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Classiques)',
    difficulty: 'facile',
    prompt: 'Quel est le pays le plus cool du monde ?',
    options: [
      'Le Yémen (Yeah man !)',
      'La Belgique après 3 chopes',
      'Le Chili con carne',
      'La Norvège en hiver',
    ],
    correctIndex: 0,
    punchline: 'Yeah man ! Le Yémen en lunettes de soleil !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Classiques)',
    difficulty: 'facile',
    prompt: 'Quel est le dessert préféré des dinosaures ?',
    options: [
      'Le tiramisu-rex !',
      'La mousse au chocolat jurassique',
      'La tarte aux météorites',
      'Le crumble de cailloux',
    ],
    correctIndex: 0,
    punchline:
      'Attention à ses tout petits bras pour tenir la petite cuillère !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Classiques)',
    difficulty: 'facile',
    prompt: 'Que fait une ampoule quand elle rate son examen ?',
    options: [
      'Elle est grillée !',
      'Elle brille par son absence',
      'Elle change de watt de vie',
      'Elle pète un plomb dans le couloir',
    ],
    correctIndex: 0,
    punchline: 'Grillée direct à la première session de juin !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Classiques)',
    difficulty: 'facile',
    prompt:
      'Pourquoi ne faut-il jamais raconter de secret dans un champ de maïs ?',
    options: [
      'Parce que les épis ont des oreilles… et les champs ont des yeux (des patates) !',
      'Parce que le vent souffle jusqu’au village voisin',
      'Parce que les corbeaux répètent tout à la ferme',
      'Parce que le tracteur fait trop de bruit pour bien entendre',
    ],
    correctIndex: 0,
    punchline:
      'Les champs de patates ont des yeux et les épis écoutent tout !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Classiques)',
    difficulty: 'facile',
    prompt: 'Que fait un citron qui court très vite ?',
    options: [
      'Du jus pressé !',
      'Une course de zeste !',
      'Un sprint vitaminé',
      'De la limonade express',
    ],
    correctIndex: 0,
    punchline: 'Du jus bien pressé ! Toujours servir très frais.',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Classiques)',
    difficulty: 'facile',
    prompt: 'Comment fait une abeille pour s’enfuir discrètement ?',
    options: [
      'Elle s’envole en buzz-iness class !',
      'Elle pique un sprint sur un scooter',
      'Elle prend le miel-express',
      'Elle met ses lunettes de soleil jaunes',
    ],
    correctIndex: 0,
    punchline: 'En BUZZ-iness class ! Haha, celle-là pique un peu mais elle passe crème.',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Tonton',
    difficulty: 'facile',
    prompt:
      'Un gars rentre dans un bar belge et crie : « Patron, une bière gratuite pour tout le monde, quand je bois tout le monde boit ! » — Que fait-il au moment de payer ?',
    options: [
      'Il paye juste son verre et dit : « Quand je paye, tout le monde paye ! »',
      'Il s’enfuit en courant par les toilettes',
      'Il sort une carte Monopoly',
      'Il dit que c’est son anniversaire demain',
    ],
    correctIndex: 0,
    punchline:
      'La meilleure technique de comptoir pour lancer une tournée générale sans se ruiner !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Tonton',
    difficulty: 'facile',
    prompt:
      '« Docteur, j’ai mal partout ! Quand je touche mon genou j’ai mal, quand je touche mon front j’ai mal, quand je touche mon ventre j’ai mal ! » — Quel est le diagnostic ?',
    options: [
      '« Vous avez le doigt cassé ! »',
      '« Vous avez trop mangé de frites hier soir ! »',
      '« C’est l’âge, mon bon monsieur ! »',
      '« Arrêtez de vous toucher partout ! »',
    ],
    correctIndex: 0,
    punchline: 'Simple, rapide, zéro ordonnance — 25 € la consultation svp !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Tonton',
    difficulty: 'facile',
    prompt:
      'Deux potes sortent du café à 2h du mat : « Regarde la lune ! — Mais non, c’est le soleil ! » Ils demandent à un passant qui répond :',
    options: [
      '« Désolé les gars, je ne suis pas du quartier ! »',
      '« C’est un lampadaire en panne ! »',
      '« Attendez qu’on allume les phares pour voir ! »',
      '« Vous avez encore bu du peket vous deux ! »',
    ],
    correctIndex: 0,
    punchline:
      '« Désolé, j’habite pas ici ! » — légendaire réplique de fin de guindaille.',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Tonton',
    difficulty: 'facile',
    prompt:
      '« Chérie, j’ai gagné au Lotto ! Fais tes valises tout de suite ! » — « Oh génial, je prends des affaires d’été ou d’hiver ? » — Que répond le mari ?',
    options: [
      '« Prends tout, tu dégages ! »',
      '« Prends un maillot, on part à Blankenberge ! »',
      '« Prends rien, on rachète la friterie ! »',
      '« Prends juste ton pyjama, c’est un ticket à 2 € ! »',
    ],
    correctIndex: 0,
    punchline: 'Le grand classique numéro 1 des blagues de Tonton au BBQ !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Tonton',
    difficulty: 'facile',
    prompt:
      'Tonton Marcel demande à sa femme : « Tu m’aimes uniquement parce que j’ai hérité d’une maison et d’un gros compte en banque ? » Que répond-elle ?',
    options: [
      '« Mais non mon chéri, je t’aimerais pareil quel que soit celui dont tu aurais hérité ! »',
      '« Oui, et aussi pour ta vieille Golf TDI ! »',
      '« Seulement si tu fais les courses le samedi ! »',
      '« Tais-toi et passe-moi la sauce andalouse ! »',
    ],
    correctIndex: 0,
    punchline: 'L’amour vrai, pur et désintéressé !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Tonton',
    difficulty: 'facile',
    prompt:
      '« Serveur, il y a une mouche qui nage dans ma bière ! » — Que répond le serveur belge ?',
    options: [
      '« Ne criez pas si fort, sinon tout le monde va en vouloir une ! »',
      '« Elle adore la trappiste brune, Monsieur ! »',
      '« Attendez, je vais lui apporter une bouée ! »',
      '« C’est un supplément protéines offert par la maison ! »',
    ],
    correctIndex: 0,
    punchline: 'Ou encore : « Pas de souci, elle ne boira pas beaucoup ! »',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Classiques)',
    difficulty: 'facile',
    prompt: 'Qu’est-ce qu’un yaourt dans une forêt ?',
    options: [
      'Un yaourt nature !',
      'Une crème fraîche perdue',
      'Un petit-suisse en randonnée',
      'Un fromage blanc sauvage',
    ],
    correctIndex: 0,
    punchline: '100 % bio et en pleine nature !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Classiques)',
    difficulty: 'facile',
    prompt: 'Que fait une fraise qui fait du vélo sans les mains ?',
    options: [
      'De la marmelade !',
      'Du jus sans pulpe',
      'Un tour de taille',
      'Une compote de guidon',
    ],
    correctIndex: 0,
    punchline: 'Attention aux nids-de-poule sur la piste cyclable !',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Classiques)',
    difficulty: 'facile',
    prompt: 'Que dit une noisette qui tombe à l’eau ?',
    options: [
      '« Au secours, je me noix ! »',
      '« Passe-moi l’écureuil ! »',
      '« J’ai coquille percée ! »',
      '« C’est noisette ici ! »',
    ],
    correctIndex: 0,
    punchline: '« Au secours, je me NOIX ! » — et personne pour lui tendre la branche.',
  },
  {
    subType: 'blague-papa',
    theme: 'Blagues à Papa (Classiques)',
    difficulty: 'facile',
    prompt: 'Quel est l’animal le plus heureux du monde ?',
    options: [
      'Le hibou, parce que sa femme est chouette !',
      'Le canard, parce qu’il fait coin-coin dans son bain',
      'Le cochon, parce qu’il fait la sieste toute la journée',
      'Le chien, parce qu’il mange les croûtes de pizza',
    ],
    correctIndex: 0,
    punchline: 'Sa femme est vraiment chouette !',
  },
];

interface JokePairItem {
  setup: string;
  punchline: string;
  note: string;
}

const JOKE_PAIRS_DATA: JokePairItem[] = [
  { setup: 'Qu’est-ce qui est jaune et qui attend ?', punchline: 'Jonathan !', note: '« Jaune attend » = Jonathan.' },
  { setup: 'Qu’est-ce qui est vert, qui monte et qui descend ?', punchline: 'Un petit pois dans un ascenseur !', note: 'Le grand classique des petits pois.' },
  { setup: 'Que fait une fraise sur un cheval ?', punchline: 'Tagada !', note: 'La fraise Tagada au galop !' },
  { setup: 'Quel est le fruit préféré des avocats ?', punchline: 'L’amande !', note: 'L’amende (ou l’amande) du tribunal.' },
  { setup: 'Que dit un zéro à un huit ?', punchline: '« Sympa ta ceinture ! »', note: 'Le huit porte une jolie ceinture au milieu.' },
  { setup: 'Que dit une maman tomate à son bébé tomate ?', punchline: '« Ketchup ! »', note: 'Catch up / Ketchup !' },
  { setup: 'Que fait un crocodile qui croise une femelle ?', punchline: 'Il Lacoste !', note: 'Il l’accoste !' },
  { setup: 'Que fait une vache avec les yeux fermés ?', punchline: 'Du lait concentré !', note: '100 % concentration laitière.' },
  { setup: 'Comment appelle-t-on un boomerang qui ne revient pas ?', punchline: 'Un bâton !', note: 'Tout simplement un bout de bois.' },
  { setup: 'Comment appelle-t-on un chat tombé dans la peinture à Noël ?', punchline: 'Un chat-peint de Noël !', note: 'Un sapin de Noël moustachu.' },
  { setup: 'Comment appelle-t-on un nain à la poste ?', punchline: 'Un nain-posteur !', note: 'L’imposteur du guichet.' },
  { setup: 'Qu’est-ce qui est transparent et sent la carotte ?', punchline: 'Un pet de lapin !', note: 'Léger et discret.' },
  { setup: 'Que dit un citron qui braque une banque ?', punchline: '« Plus un zeste ! »', note: 'Haut les pépins, plus un zeste !' },
  { setup: 'Quel est le sport le plus silencieux ?', punchline: 'Le para-chut !', note: 'Chuuut en pleine descente.' },
  { setup: 'Pourquoi les girafes ont-elles un si long cou ?', punchline: 'Parce qu’elles sentent des pieds !', note: 'Mieux vaut éloigner la truffe.' },
  { setup: 'Que fait une vache avec une calculatrice ?', punchline: 'Des meuh-tiplications !', note: 'Championne de calcul mental.' },
  { setup: 'Qu’est-ce qui tombe blanc en hiver avec « splatch » ?', punchline: 'Une vache qui fait du ski !', note: 'Oubli des bâtons sur le télésiège.' },
  { setup: 'Que dit un mur à un autre mur ?', punchline: '« On se retrouve au coin ! »', note: 'Rendez-vous à l’angle droit.' },
  { setup: 'Pourquoi les poules n’ont-elles pas de seins ?', punchline: 'Parce que les coqs n’ont pas de mains !', note: 'Validée par Tonton Gérard.' },
  { setup: 'Quelle différence entre un thermomètre buccal et rectal ?', punchline: 'Le goût !', note: 'À ne surtout pas confondre.' },
  { setup: 'Comment appelle-t-on un ours sans dents ?', punchline: 'Un ours gummi !', note: 'Tout mou en gélatine !' },
  { setup: 'Qu’est-ce qu’un « canife » ?', punchline: 'Un petit fien !', note: 'Ouaf en miniature.' },
  { setup: 'Qu’est-ce qu’un rat à queue très courte ?', punchline: 'Un raccourci !', note: 'Le rat-courci.' },
  { setup: 'Que dit une imprimante qui tombe à l’eau ?', punchline: '« J’ai papier ! »', note: 'J’ai pas pied !' },
  { setup: 'Quel est le pays le plus cool du monde ?', punchline: 'Le Yémen !', note: 'Yeah man !' },
  { setup: 'Quel est le dessert préféré des dinosaures ?', punchline: 'Le tiramisu-rex !', note: 'Attention aux petits bras.' },
  { setup: 'Que fait une ampoule qui rate son examen ?', punchline: 'Elle est grillée !', note: 'Coupure de courant directe.' },
  { setup: 'Que fait un citron qui court vite ?', punchline: 'Du jus pressé !', note: 'Toujours servi frais.' },
  { setup: 'Qu’est-ce qu’un yaourt dans la forêt ?', punchline: 'Un yaourt nature !', note: 'Directement entre deux sapins.' },
  { setup: 'Que dit une noisette qui tombe à l’eau ?', punchline: '« Au secours, je me noix ! »', note: 'Pas de bouée dans l’écale.' },
  { setup: 'Pourquoi le hibou est-il si heureux ?', punchline: 'Parce que sa femme est chouette !', note: 'Un couple au top.' },
  { setup: 'Quel est le point commun entre une tomate et un train ?', punchline: 'Aucun, ils sont tous les deux rouges… non : c’est un fromage qui roule !', note: 'Laisse tomber, c’est du Tonton pur.' },
  { setup: 'Que fait une fraise sur une moto sans casque ?', punchline: 'De la marmelade !', note: 'Surtout au premier virage.' },
  { setup: 'Qu’est-ce qu’un hibou dans une marmite ?', punchline: 'Un hibou-bou !', note: 'Ça chauffe dans le chaudron.' },
  { setup: 'Quel est l’animal le plus à la mode ?', punchline: 'Le mouton… parce qu’il suit toujours !', note: 'Tendance laine d’hiver.' },
  { setup: 'Que fait un poussin de 200 kilos ?', punchline: 'PIOUUUU !', note: 'En version basse baryton.' },
  { setup: 'Qu’est-ce qu’une chauve-souris avec une perruque ?', punchline: 'Une souris !', note: 'Problème de calvitie réglé.' },
  { setup: 'Qu’est-ce qu’un boomerang qui revient super vite ?', punchline: 'Une gifle dans la nuque !', note: 'Attention au retour de bâton.' },
  { setup: 'Quel est le point commun entre un sapin et un curé ?', punchline: 'Les boules sont pour la déco !', note: 'Humour de fin de banquet de Noël.' },
  { setup: 'Comment appelle-t-on un ascenseur en Chine ?', punchline: 'En appuyant sur le bouton !', note: 'Comme partout ailleurs fieu !' },
  { setup: 'Qu’est-ce qui est petit, carré et jaune ?', punchline: 'Un petit cube de beurre !', note: 'Simple et sans piège.' },
  { setup: 'Pourquoi les Belges mettent-ils parfois un pyjama pour aller en moto ?', punchline: 'Pour mieux prendre les virages couchés !', note: 'Grand classique du comptoir.' },
  { setup: 'Qu’est-ce qui a deux bosses et qui est très froid ?', punchline: 'Un chameau au pôle Nord !', note: 'Pull en laine recommandé.' },
  { setup: 'Que demande un footballeur chez le coiffeur ?', punchline: '« Faites-moi une coupe du monde ! »', note: 'Avec du gel fixé !' },
  { setup: 'Que dit un oignon quand il se cogne ?', punchline: '« Aïe, ça pique les yeux ! »', note: 'Larmes automatiques.' },
  { setup: 'Qu’est-ce qui court sans jambes et murmure sans bouche ?', punchline: 'Une rivière !', note: 'Version poétique entre deux blagues lourdes.' },
  { setup: 'Quel est le poisson le plus drôle de l’océan ?', punchline: 'Le poisson-clown !', note: 'Némo valide.' },
  { setup: 'Que fait une clé USB à la plage ?', punchline: 'Elle bronze sur son port !', note: 'Attention au sable dans le connecteur.' },
  { setup: 'Qu’est-ce qu’un éléphant dans un magasin de porcelaine ?', punchline: 'Un client très coûteux !', note: 'Ticket de caisse salé.' },
  { setup: 'Comment appelle-t-on un chien magicien ?', punchline: 'Un labracadabrador !', note: 'Tour de baguette instantané.' },
  { setup: 'Que dit un arbre quand il perd toutes ses feuilles en automne ?', punchline: '« Je suis tout nu devant les voisins ! »', note: 'Pudeur végétale.' },
  { setup: 'Quel est le légume le plus courageux ?', punchline: 'Le poireau… il reste toujours droit dans ses bottes !', note: 'Même dans la soupe.' },
  { setup: 'Qu’est-ce qui a des dents mais ne mord jamais ?', punchline: 'Un peigne !', note: 'Sauf quand il tire les nœuds.' },
];

interface MrMmeItem {
  surname: string;
  firstName: string;
  childLabel: string;
  punMeaning: string;
}

const MR_MME_DATA: MrMmeItem[] = [
  { surname: 'Honnête', firstName: 'Camille', childLabel: 'une fille', punMeaning: 'camionnette' },
  { surname: 'Croche', firstName: 'Sarah', childLabel: 'une fille', punMeaning: 'ça raccroche' },
  { surname: 'Terrieur', firstName: 'Alain & Alex', childLabel: 'deux fils', punMeaning: 'à l’intérieur / à l’extérieur' },
  { surname: 'Covert', firstName: 'Harry', childLabel: 'un fils', punMeaning: 'haricot vert' },
  { surname: 'Touille', firstName: 'Sacha', childLabel: 'un fils', punMeaning: 'ça chatouille' },
  { surname: 'Gorithme', firstName: 'Al', childLabel: 'un fils', punMeaning: 'algorithme' },
  { surname: 'Enfaillite', firstName: 'Mélusine', childLabel: 'une fille', punMeaning: 'mets l’usine en faillite' },
  { surname: 'Clette', firstName: 'Lara', childLabel: 'une fille', punMeaning: 'la raclette' },
  { surname: 'Zèle', firstName: 'Mademoi', childLabel: 'une fille', punMeaning: 'Mademoiselle' },
  { surname: 'Nanas', firstName: 'Judas', childLabel: 'un fils', punMeaning: 'jus d’ananas' },
  { surname: 'Ouille', firstName: 'Jacques', childLabel: 'un fils', punMeaning: 'Jacquouille' },
  { surname: 'Égout', firstName: 'Sam', childLabel: 'un fils', punMeaning: 'ça me dégoûte' },
  { surname: 'Kiri', firstName: 'Henri', childLabel: 'un fils', punMeaning: 'Hara-kiri' },
  { surname: 'Delabrosse', firstName: 'Adam', childLabel: 'un fils', punMeaning: 'à dents de la brosse' },
  { surname: 'Fraîche', firstName: 'Sara', childLabel: 'une fille', punMeaning: 'ça rafraîchit' },
  { surname: 'Time', firstName: 'Justin', childLabel: 'un fils', punMeaning: 'just in time (pile à l’heure)' },
  { surname: 'Ptitgoutte', firstName: 'Justin', childLabel: 'un fils', punMeaning: 'juste une petite goutte' },
  { surname: 'Pelle', firstName: 'Sarah', childLabel: 'une fille', punMeaning: 'ça rappelle' },
  { surname: 'Courci', firstName: 'Sarah', childLabel: 'une fille', punMeaning: 'ça raccourcit' },
  { surname: 'Kette', firstName: 'Claire', childLabel: 'une fille', punMeaning: 'claquette' },
  { surname: 'Versaire', firstName: 'Annie', childLabel: 'une fille', punMeaning: 'anniversaire' },
  { surname: 'Mal', firstName: 'Annie', childLabel: 'une fille', punMeaning: 'animal' },
  { surname: 'Di', firstName: 'Samson', childLabel: 'un fils', punMeaning: 'sans son dix / sans sursis' },
  { surname: 'Ptitcoup', firstName: 'Boivin', childLabel: 'un fils', punMeaning: 'bois un petit coup' },
  { surname: 'Chon', firstName: 'Capu', childLabel: 'une fille', punMeaning: 'capuchon' },
  { surname: 'Kiroul', firstName: 'Pierre', childLabel: 'un fils', punMeaning: 'pierre qui roule' },
  { surname: 'Coptère', firstName: 'Élie', childLabel: 'un fils', punMeaning: 'hélicoptère' },
  { surname: 'Chaussette', firstName: 'Yvon', childLabel: 'un fils', punMeaning: 'ils vont sans chaussettes' },
  { surname: 'Lair', firstName: 'Jean', childLabel: 'un fils', punMeaning: 'j’en ai l’air' },
  { surname: 'Bricot', firstName: 'Judas', childLabel: 'un fils', punMeaning: 'jus d’abricot' },
  { surname: 'Range', firstName: 'Judas', childLabel: 'un fils', punMeaning: 'jus d’orange' },
  { surname: 'Poire', firstName: 'Judas', childLabel: 'un fils', punMeaning: 'jus de poire' },
  { surname: 'Titefleur', firstName: 'Marguerite', childLabel: 'une fille', punMeaning: 'la fleur marguerite' },
  { surname: 'Pique', firstName: 'Aude', childLabel: 'une fille', punMeaning: 'eau de pique' },
  { surname: 'Javel', firstName: 'Aude', childLabel: 'une fille', punMeaning: 'eau de Javel' },
  { surname: 'Cologne', firstName: 'Aude', childLabel: 'une fille', punMeaning: 'eau de Cologne' },
  { surname: 'Toilette', firstName: 'Aude', childLabel: 'une fille', punMeaning: 'eau de toilette' },
  { surname: 'Balle', firstName: 'Jean', childLabel: 'un fils', punMeaning: 'j’emballe' },
  { surname: 'Bon', firstName: 'Jean', childLabel: 'un fils', punMeaning: 'jambon' },
  { surname: 'Nym', firstName: 'Anne & Géro', childLabel: 'deux enfants', punMeaning: 'anonyme / géronimo' },
  { surname: 'Flemme', firstName: 'Gérard', childLabel: 'un fils', punMeaning: 'j’ai la flemme' },
  { surname: 'Menfin', firstName: 'Gérard', childLabel: 'un fils', punMeaning: 'Gaston Lagaffe — M’enfin !' },
  { surname: 'Menvussa', firstName: 'Gérard', childLabel: 'un fils', punMeaning: 'j’ai rarement vu ça' },
  { surname: 'Naifaim', firstName: 'Jean', childLabel: 'un fils', punMeaning: 'j’ai faim' },
  { surname: 'Nai-marre', firstName: 'Jean', childLabel: 'un fils', punMeaning: 'j’en ai marre' },
  { surname: 'Pignon', firstName: 'Cham', childLabel: 'un fils', punMeaning: 'champignon' },
  { surname: 'Buteur', firstName: 'Jean', childLabel: 'un fils', punMeaning: 'j’en bute un' },
  { surname: 'Rien', firstName: 'Jean-Sébastien', childLabel: 'un fils', punMeaning: 'j’en sais rien' },
  { surname: 'Paille', firstName: 'Botte de', childLabel: 'une fille', punMeaning: 'botte de paille' },
  { surname: 'Trou', firstName: 'Bouchon de', childLabel: 'un fils', punMeaning: 'bouche un trou' },
  { surname: 'Chocolat', firstName: 'Tablette de', childLabel: 'une fille', punMeaning: 'tablette de chocolat' },
  { surname: 'Zarella', firstName: 'Maud', childLabel: 'une fille', punMeaning: 'mozzarella' },
  { surname: 'Ta', firstName: 'Cécile', childLabel: 'une fille', punMeaning: 'c’est si l’heure / Cecita' },
  { surname: 'Vitesse', firstName: 'Amédée', childLabel: 'un fils', punMeaning: 'à toute vitesse' },
];

const FAKE_MR_MME_NAMES: string[] = [
  'Lucas Dupont',
  'Emma Martin',
  'Hugo Bernard',
  'Léa Laurent',
  'Thomas Lefèvre',
  'Chloé Moreau',
  'Nathan Leroy',
  'Manon Simon',
  'Enzo Garnier',
  'Camille Mercier',
  'Louis Lambert',
  'Jade Chevalier',
  'Arthur Bonnet',
  'Inès François',
  'Gabriel Girard',
  'Lina Fontaine',
  'Raphaël Rousseau',
  'Zoé Blanc',
  'Paul Guérin',
  'Clara Vincent',
  'Jules Perrin',
  'Alice Faure',
  'Adam Marchand',
  'Mila Dufour',
];

interface CombleItem {
  job: string;
  punchline: string;
}

const COMBLES_DATA: CombleItem[] = [
  { job: 'un électricien', punchline: 'Ne pas être au courant !' },
  { job: 'un jardinier', punchline: 'Raconter des salades !' },
  { job: 'un plombier', punchline: 'Avoir une fuite de mémoire !' },
  { job: 'un serrurier', punchline: 'Rester coincé à la porte de chez soi !' },
  { job: 'un coiffeur', punchline: 'Se faire des cheveux blancs !' },
  { job: 'un boulanger', punchline: 'Ne plus avoir un radis pour payer le pain !' },
  { job: 'un boucher', punchline: 'Avoir une tête de lard et rester dans le pétrin !' },
  { job: 'un horloger', punchline: 'Ne pas avoir une seconde à perdre !' },
  { job: 'un opticien', punchline: 'Ne rien voir venir à deux mètres !' },
  { job: 'un dentiste', punchline: 'Se casser une dent sur une carotte !' },
  { job: 'un menuisier', punchline: 'Avoir une gueule de bois et dormir comme une planche !' },
  { job: 'un facteur', punchline: 'Ne plus avoir d’adresse pour rentrer chez lui !' },
  { job: 'un pilote d’avion', punchline: 'Avoir la tête dans les nuages et atterrir en retard !' },
  { job: 'un professeur de maths', punchline: 'Ne plus pouvoir compter sur ses propres élèves !' },
  { job: 'un pompier', punchline: 'Se faire mettre à la porte parce qu’il a mis le feu !' },
  { job: 'un peintre', punchline: 'Se retrouver au pied du mur sans pinceau !' },
  { job: 'un pêcheur', punchline: 'Noyer le poisson quand on lui pose une question !' },
  { job: 'un photographe', punchline: 'Développer une allergie au flash !' },
  { job: 'un musicien', punchline: 'Se faire chanter par son patron toute la journée !' },
  { job: 'un cuisinier', punchline: 'Faire un four dès le premier service !' },
  { job: 'un chauffeur de bus', punchline: 'Ne pas connaître son chemin sans GPS !' },
  { job: 'un couturier', punchline: 'Avoir un fil à la patte et perdre ses boutons !' },
  { job: 'un juge', punchline: 'Ne pas savoir trancher pour choisir son dessert !' },
  { job: 'un banquier', punchline: 'Ne présenter aucun intérêt !' },
  { job: 'un garagiste', punchline: 'Tomber en panne sèche sur l’autoroute des vacances !' },
  { job: 'un poissonnier', punchline: 'Faire la queue dès 6h du matin !' },
  { job: 'un astronaute', punchline: 'Être complètement à côté de la plaque et dans la lune !' },
  { job: 'un sportif', punchline: 'Manquer d’air après trois marches d’escalier !' },
  { job: 'un agriculteur', punchline: 'Ramasser un râteau à chaque bal de village !' },
  { job: 'un pharmacien', punchline: 'Être malade comme un chien sans sirop sous la main !' },
  { job: 'un architecte', punchline: 'Bâtir des châteaux en Espagne sans permis !' },
  { job: 'un comptable', punchline: 'Perdre le fil de ses comptes dès la deuxième bière !' },
  { job: 'un magicien', punchline: 'Disparaître au moment où arrive l’addition !' },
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
  while (chosen.length < count && guard < poolLength * 8) {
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

  // 1. All curated direct Blagues à Papa & Tonton
  for (const item of CURATED_BLAGUES_DATA) {
    if (new Set(item.options).size !== 4) continue;
    out.push({
      ...item,
      id: `tonton-curated-${seq++}`,
      category: 'blagues_tonton',
    });
  }

  // 2. Direct Combles questions (one clean question per job)
  const rng = createSeededRng(19860401);
  for (let i = 0; i < COMBLES_DATA.length; i++) {
    const item = COMBLES_DATA[i];
    const distractors = pickDistinctIndices(rng, COMBLES_DATA.length, 3, i).map(
      (idx) => COMBLES_DATA[idx].punchline
    );
    if (distractors.length < 3) continue;
    const opts: [string, string, string, string] = [
      item.punchline,
      distractors[0],
      distractors[1],
      distractors[2],
    ];
    if (new Set(opts).size !== 4) continue;
    out.push({
      id: `tonton-comble-direct-${seq++}`,
      category: 'blagues_tonton',
      subType: 'blague-comble',
      theme: 'Les Combles des Métiers',
      difficulty: 'facile',
      prompt: `Quel est le comble pour ${item.job} ?`,
      options: opts,
      correctIndex: 0,
      punchline: `Le comble pour ${item.job} : ${item.punchline}`,
    });
  }

  // 3. Monsieur & Madame matching (~950 distinct combinations)
  const seenMrMatch = new Set<string>();
  let cMrMatch = 0;
  let guard = 0;
  while (cMrMatch < 950 && guard < 35000) {
    guard++;
    const tIdx = Math.floor(rng() * MR_MME_DATA.length);
    const target = MR_MME_DATA[tIdx];
    const othersIdx = pickDistinctIndices(rng, MR_MME_DATA.length, 3, tIdx);
    if (othersIdx.length < 3) continue;
    const key = `${tIdx}|${othersIdx.slice().sort().join(',')}`;
    if (seenMrMatch.has(key)) continue;
    const opts: [string, string, string, string] = [
      `${target.firstName} ${target.surname}`,
      `${MR_MME_DATA[othersIdx[0]].firstName} ${MR_MME_DATA[othersIdx[0]].surname}`,
      `${MR_MME_DATA[othersIdx[1]].firstName} ${MR_MME_DATA[othersIdx[1]].surname}`,
      `${MR_MME_DATA[othersIdx[2]].firstName} ${MR_MME_DATA[othersIdx[2]].surname}`,
    ];
    if (new Set(opts).size !== 4) continue;
    seenMrMatch.add(key);
    cMrMatch++;
    out.push({
      id: `tonton-mrmatch-${seq++}`,
      category: 'blagues_tonton',
      subType: 'blague-mrmme',
      theme: 'Monsieur & Madame',
      difficulty: 'facile',
      prompt: `Quel enfant « Monsieur et Madame » cache vraiment le jeu de mots « ${target.punMeaning} » ?`,
      options: opts,
      correctIndex: 0,
      punchline: `« ${target.firstName} ${target.surname} » -> ${target.punMeaning} !`,
    });
  }

  // 4. Spot the real Monsieur & Madame pun among 3 normal names (~700 distinct combinations)
  const seenMrTrue = new Set<string>();
  let cMrTrue = 0;
  guard = 0;
  while (cMrTrue < 700 && guard < 25000) {
    guard++;
    const target = MR_MME_DATA[Math.floor(rng() * MR_MME_DATA.length)];
    const dIdx = pickDistinctIndices(rng, FAKE_MR_MME_NAMES.length, 3);
    if (dIdx.length < 3) continue;
    const wLabel = `${target.firstName} ${target.surname}`;
    const opts: [string, string, string, string] = [
      wLabel,
      FAKE_MR_MME_NAMES[dIdx[0]],
      FAKE_MR_MME_NAMES[dIdx[1]],
      FAKE_MR_MME_NAMES[dIdx[2]],
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${wLabel}|${dIdx.slice().sort().join(',')}`;
    if (seenMrTrue.has(key)) continue;
    seenMrTrue.add(key);
    cMrTrue++;
    out.push({
      id: `tonton-mrtrue-${seq++}`,
      category: 'blagues_tonton',
      subType: 'blague-mrmme',
      theme: 'Monsieur & Madame',
      difficulty: 'facile',
      prompt:
        'Lequel de ces 4 noms « Monsieur & Madame » forme un VRAI calembour connu ?',
      options: opts,
      correctIndex: 0,
      punchline: `« ${wLabel} » -> ${target.punMeaning} !`,
    });
  }

  // 5. Find the right job for a given Comble punchline (~700 distinct combinations)
  const seenCombleJob = new Set<string>();
  let cCombleJob = 0;
  guard = 0;
  while (cCombleJob < 700 && guard < 25000) {
    guard++;
    const tIdx = Math.floor(rng() * COMBLES_DATA.length);
    const target = COMBLES_DATA[tIdx];
    const others = pickDistinctIndices(rng, COMBLES_DATA.length, 3, tIdx);
    if (others.length < 3) continue;
    const opts: [string, string, string, string] = [
      target.job.charAt(0).toUpperCase() + target.job.slice(1),
      COMBLES_DATA[others[0]].job.charAt(0).toUpperCase() +
        COMBLES_DATA[others[0]].job.slice(1),
      COMBLES_DATA[others[1]].job.charAt(0).toUpperCase() +
        COMBLES_DATA[others[1]].job.slice(1),
      COMBLES_DATA[others[2]].job.charAt(0).toUpperCase() +
        COMBLES_DATA[others[2]].job.slice(1),
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${tIdx}|${others.slice().sort().join(',')}`;
    if (seenCombleJob.has(key)) continue;
    seenCombleJob.add(key);
    cCombleJob++;
    out.push({
      id: `tonton-comblejob-${seq++}`,
      category: 'blagues_tonton',
      subType: 'blague-comble',
      theme: 'Les Combles des Métiers',
      difficulty: 'moyen',
      prompt: `À quel métier correspond le célèbre comble : « ${target.punchline} » ?`,
      options: opts,
      correctIndex: 0,
      punchline: `C’est bien ${target.job} : ${target.punchline}`,
    });
  }

  // 6. Match the right Setup -> Punchline joke pair (les 3 autres mélangent deux blagues !) (~950 questions)
  const seenPair = new Set<string>();
  let cPair = 0;
  guard = 0;
  while (cPair < 950 && guard < 40000) {
    guard++;
    const idx = pickDistinctIndices(rng, JOKE_PAIRS_DATA.length, 4);
    if (idx.length < 4) continue;
    const key = idx.slice().sort().join(',');
    if (seenPair.has(key)) continue;
    const j0 = JOKE_PAIRS_DATA[idx[0]];
    const j1 = JOKE_PAIRS_DATA[idx[1]];
    const j2 = JOKE_PAIRS_DATA[idx[2]];
    const j3 = JOKE_PAIRS_DATA[idx[3]];
    const opts: [string, string, string, string] = [
      `${j0.setup} → ${j0.punchline}`,
      `${j1.setup} → ${j2.punchline}`,
      `${j2.setup} → ${j3.punchline}`,
      `${j3.setup} → ${j1.punchline}`,
    ];
    if (new Set(opts).size !== 4) continue;
    seenPair.add(key);
    cPair++;
    out.push({
      id: `tonton-pair-${seq++}`,
      category: 'blagues_tonton',
      subType: 'blague-pair',
      theme: 'Blagues à Papa · Qui va avec quoi ?',
      difficulty: 'moyen',
      prompt:
        'Quelle paire « Devinette → Chute » correspond à une VRAIE blague à Papa (les 3 autres mélangent deux blagues) ?',
      options: opts,
      correctIndex: 0,
      punchline: `${j0.setup} → ${j0.punchline} (${j0.note})`,
    });
  }

  // 7. Match which setup ends with a given funny punchline (~450 questions)
  const seenReverse = new Set<string>();
  let cRev = 0;
  guard = 0;
  while (cRev < 450 && guard < 25000) {
    guard++;
    const tIdx = Math.floor(rng() * JOKE_PAIRS_DATA.length);
    const target = JOKE_PAIRS_DATA[tIdx];
    const others = pickDistinctIndices(rng, JOKE_PAIRS_DATA.length, 3, tIdx);
    if (others.length < 3) continue;
    const opts: [string, string, string, string] = [
      target.setup,
      JOKE_PAIRS_DATA[others[0]].setup,
      JOKE_PAIRS_DATA[others[1]].setup,
      JOKE_PAIRS_DATA[others[2]].setup,
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${tIdx}|${others.slice().sort().join(',')}`;
    if (seenReverse.has(key)) continue;
    seenReverse.add(key);
    cRev++;
    out.push({
      id: `tonton-rev-${seq++}`,
      category: 'blagues_tonton',
      subType: 'blague-reverse',
      theme: 'Blagues à Tonton · Retrouve la question !',
      difficulty: 'moyen',
      prompt: `Quelle devinette de Tonton se termine par la chute : « ${target.punchline} » ?`,
      options: opts,
      correctIndex: 0,
      punchline: `${target.setup} → ${target.punchline}`,
    });
  }

  return out;
}
