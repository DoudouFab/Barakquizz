import type { Question } from '../types';

/**
 * Catégorie « Humour Noir & Second Degré » :
 * Blagues cyniques à chute, phrases acides à compléter et faits macabres véridiques.
 * Zéro blabla, zéro matching sec, > 3 600 questions uniques.
 */

type CuratedDarkItem = Omit<Question, 'id' | 'category'>;

const CURATED_DARK_QUESTIONS: CuratedDarkItem[] = [
  {
    subType: 'noir-chute',
    theme: 'Humour noir & Sarcasme',
    difficulty: 'facile',
    prompt: 'Différence entre un optimiste, un pessimiste et un réaliste ?',
    options: [
      'L’optimiste espère, le pessimiste doute, le réaliste a déjà commandé la tournée',
      'L’optimiste boit du café, le pessimiste du thé, le réaliste de l’eau',
      'Ils commandent les mêmes frites mais se battent sur la sauce',
      'L’optimiste prend un parapluie, le pessimiste reste au lit',
    ],
    correctIndex: 0,
    punchline: 'Quand la fin du monde approche, autant vérifier le niveau du fût d’abord !',
  },
  {
    subType: 'noir-chute',
    theme: 'Humour macabre & Second degré',
    difficulty: 'facile',
    prompt: 'Que murmure un chirurgien trop honnête juste avant de vous endormir ?',
    options: [
      '« T’inquiète, c’est ma première fois… mais j’ai maté le tuto en 2x »',
      '« Respire fort, on se retrouve au dessert ! »',
      '« Plutôt musique classique ou silence total ? »',
      '« Mon réveil sonne dans dix minutes, on fonce ! »',
    ],
    correctIndex: 0,
    punchline: 'Le moment exact où ton rythme cardiaque double malgré l’anesthésie.',
  },
  {
    subType: 'noir-chute',
    theme: 'Cynisme & Boulot',
    difficulty: 'facile',
    prompt: 'Vraie définition d’une réunion qui « aurait pu être un e-mail » ?',
    options: [
      'Une prise d’otages légale d’une heure sans rançon ni café offert',
      'Un séminaire avec des croissants de la veille',
      'Un appel vidéo sans aucune caméra allumée',
      'Une pause café déguisée en PowerPoint',
    ],
    correctIndex: 0,
    punchline: 'Mention spéciale au collègue qui dit « juste une dernière question » à 17h59.',
  },
  {
    subType: 'noir-chute',
    theme: 'Humour noir & Épitaphes',
    difficulty: 'moyen',
    prompt: 'Épitaphe véridique gravée par l’humoriste Spike Milligan sur sa tombe :',
    options: [
      '« Je vous avais bien dit que j’étais malade »',
      '« Merci de ne pas piétiner la pelouse, je dors »',
      '« Enfin un coin calme sans Wi-Fi »',
      '« De retour lundi matin, laissez un mot »',
    ],
    correctIndex: 0,
    punchline: 'Gravée en gaélique pour que l’église accepte la blague !',
  },
  {
    subType: 'noir-chute',
    theme: 'Humour noir & Hôpital',
    difficulty: 'facile',
    prompt: 'Pire moment pour entendre ton dentiste lâcher « Oups… » ?',
    options: [
      'Juste après « Ne bougez surtout pas » avec la fraise à fond',
      'En lisant le devis de la mutuelle',
      'En ouvrant la porte de la salle d’attente',
      'Quand il cherche une radio dans son tiroir',
    ],
    correctIndex: 0,
    punchline: 'Et il continue à te poser des questions avec quatre doigts dans ta bouche !',
  },
  {
    subType: 'noir-chute',
    theme: 'Humour macabre & Second degré',
    difficulty: 'facile',
    prompt: 'Pourquoi ne jamais prêter 50 € à un amnésique pessimiste ?',
    options: [
      'Il oublie la dette… mais se souvient très bien que la vie est injuste',
      'Il perd toujours son code de carte',
      'Il confond les billets avec des tickets de tombola',
      'Il planque tout dans un tiroir secret',
    ],
    correctIndex: 0,
    punchline: 'Mémoire sélective niveau ceinture noire !',
  },
  {
    subType: 'noir-chute',
    theme: 'Cynisme & Comptoir',
    difficulty: 'facile',
    prompt: 'Comment appelle-t-on quelqu’un qui sourit à pleines dents le lundi à 7h30 ?',
    options: [
      'Un suspect dangereux à garder à l’œil',
      'Un athlète olympique du café noir',
      'Un vendeur de matelas qui teste sa came',
      'Un touriste perdu de fuseau horaire',
    ],
    correctIndex: 0,
    punchline: 'Personne n’est joyeux un lundi pluvieux sans mobile caché.',
  },
  {
    subType: 'noir-chute',
    theme: 'Humour macabre & Second degré',
    difficulty: 'facile',
    prompt: 'Que demande un vampire poli à l’infirmière de garde ?',
    options: [
      '« Quel est le menu du jour en poche A+ ou O- ? »',
      '« Vos rideaux occultants ferment bien ? »',
      '« Vous avez du gel hydroalcoolique sans ail ? »',
      '« Le chirurgien est-il végétarien ? »',
    ],
    correctIndex: 0,
    punchline: 'Service à la carte directe en perfusion !',
  },
  {
    subType: 'noir-chute',
    theme: 'Humour noir & Famille',
    difficulty: 'facile',
    prompt: 'À quel moment découvre-t-on enfin le vrai nombre de ses cousins éloignés ?',
    options: [
      'À l’ouverture du testament… ou quand tu gagnes au Lotto',
      'Quand tu achètes un studio à la Côte',
      'Pendant un tournoi de pétanque',
      'Quand tu prêtes ta camionnette',
    ],
    correctIndex: 0,
    punchline: 'Par contre pour monter un canapé au 4e, tu redeviens fils unique.',
  },
  {
    subType: 'noir-chute',
    theme: 'Humour noir & Pharmacie',
    difficulty: 'facile',
    prompt: 'Quelle phrase met autant en confiance qu’un parachute soldé à -80 % ?',
    options: [
      '« Ne lisez pas la notice des effets secondaires, ça gâche la journée »',
      '« Prenez un grand verre d’eau et respirez »',
      '« C’est normal si ça pique deux secondes »',
      '« Gardez bien le ticket de caisse ! »',
    ],
    correctIndex: 0,
    punchline: 'Effets possibles : vertiges, perte d’espoir et envie de fuir en forêt.',
  },
  {
    subType: 'noir-chute',
    theme: 'Humour macabre & Second degré',
    difficulty: 'facile',
    prompt: 'Pourquoi les fantômes sont-ils des menteurs catastrophiques ?',
    options: [
      'On voit à travers eux dès le premier mot !',
      'Ils parlent trop fort dans les couloirs',
      'Ils oublient la date de leurs funérailles',
      'Ils claquent les portes sans empreintes',
    ],
    correctIndex: 0,
    punchline: 'Transparence totale garantie !',
  },
  {
    subType: 'noir-chute',
    theme: 'Humour noir & Voyage',
    difficulty: 'facile',
    prompt: 'Traduction de « légères turbulences » annoncé par le pilote en plein plateau repas ?',
    options: [
      '« Tenez votre café, le voisin va découvrir votre menu de midi »',
      '« On frôle juste un nuage décoratif »',
      '« L’équipage vous offre une seconde tournée »',
      '« On gagne dix minutes grâce au vent arrière »',
    ],
    correctIndex: 0,
    punchline: 'Et les hôtesses arrêtent de sourire pile au même instant.',
  },
  {
    subType: 'noir-chute',
    theme: 'Cynisme & Amour',
    difficulty: 'facile',
    prompt: 'Différence entre un coup de foudre et un coup de jus sur le grille-pain ?',
    options: [
      'Le grille-pain ne te prend pas la moitié des meubles trois ans après',
      'Le grille-pain réchauffe au moins les tartines',
      'Le coup de jus dure seulement deux secondes',
      'Le grille-pain s’arrête quand on appuie sur Annuler',
    ],
    correctIndex: 0,
    punchline: 'Et personne ne réclame la garde alternée du grille-pain.',
  },
  {
    subType: 'noir-histoire',
    theme: 'Histoire sombre & Absurde',
    difficulty: 'moyen',
    prompt: 'En 1871, comment l’avocat Clement Vallandigham s’est-il tué en plein procès ?',
    options: [
      'En mimant comment la victime se serait tiré dessus… avec un pistolet chargé',
      'En avalant la pièce à conviction devant le jury',
      'En chutant de la tribune en imitant un acrobate',
      'En testant si un chandelier était vraiment inflammable',
    ],
    correctIndex: 0,
    punchline: 'Son client fut acquitté grâce à sa démonstration fatale !',
  },
  {
    subType: 'noir-histoire',
    theme: 'Histoire sombre & Absurde',
    difficulty: 'moyen',
    prompt: 'Quel exploit mortel a tenté Franz Reichelt à la tour Eiffel en 1912 ?',
    options: [
      'Sauter du 1er étage avec son « manteau-parachute » fait maison',
      'Descendre les marches en vélo sans freins',
      'Repeindre la flèche par temps d’orage',
      'Escalader les poutres avec des ventouses en cuir',
    ],
    correctIndex: 0,
    punchline: 'Toujours tester le prototype avec un sac de sable AVANT soi.',
  },
  {
    subType: 'noir-histoire',
    theme: 'Histoire sombre & Absurde',
    difficulty: 'moyen',
    prompt: 'Au XIXe siècle, à quoi servait la cloche reliée à une ficelle dans certains cercueils ?',
    options: [
      'Sonner si un « mort » se réveillait enterré vivant',
      'Alerter le gardien contre les voleurs de bijoux',
      'Mesurer l’humidité dans le caveau',
      'Fêter l’anniversaire du défunt en automne',
    ],
    correctIndex: 0,
    punchline: 'Les fameux « cercueils de sécurité » anti-enterrement vivant !',
  },
  {
    subType: 'noir-histoire',
    theme: 'Histoire sombre & Absurde',
    difficulty: 'difficile',
    prompt: 'Selon la légende antique, de quoi est mort le dramaturge grec Eschyle ?',
    options: [
      'Un rapace a lâché une tortue sur son crâne chauve, le prenant pour un caillou',
      'D’un fou rire incontrôlable devant sa propre statue',
      'Étouffé avec un noyau d’olive en plein monologue',
      'Écrasé par un décor mal fixé au théâtre d’Athènes',
    ],
    correctIndex: 0,
    punchline: 'Le premier crash aérien de tortue documenté de l’Antiquité.',
  },
  {
    subType: 'noir-histoire',
    theme: 'Histoire sombre & Absurde',
    difficulty: 'moyen',
    prompt: 'Comment est mort le bourgmestre autrichien Hans Steininger en 1567 ?',
    options: [
      'Il a trébuché sur sa propre barbe de 1,40 m en fuyant un incendie',
      'Noyé dans un fût de bière en vérifiant le fond',
      'Écrasé par sa propre statue en bronze',
      'Tombé dans les douves en comptant les cygnes',
    ],
    correctIndex: 0,
    punchline: 'Sa barbe géante est toujours exposée au musée de Braunau !',
  },
  {
    subType: 'noir-histoire',
    theme: 'Histoire sombre & Absurde',
    difficulty: 'moyen',
    prompt: 'Quel liquide a provoqué une inondation mortelle dans les rues de Londres en 1814 ?',
    options: [
      '1,4 million de litres de bière brune après l’explosion d’une cuve',
      'Du sirop d’érable chaud échappé d’un navire',
      'De la soupe bouillante d’une caserne entière',
      'Du vinaigre stocké sous la Tamise',
    ],
    correctIndex: 0,
    punchline: 'Le « London Beer Flood » détruisit deux maisons et fit 8 morts.',
  },
  {
    subType: 'noir-chute',
    theme: 'Humour noir & Murphy',
    difficulty: 'facile',
    prompt: 'Quand tombe précisément en panne ton lave-linge selon la loi de Murphy ?',
    options: [
      'Le lendemain de la fin de garantie, cuve pleine un dimanche à 22h',
      'Un mardi midi juste après les soldes',
      'Quand le tambour est vide et propre',
      'Deux semaines avant d’acheter le modèle suivant',
    ],
    correctIndex: 0,
    punchline: 'Obsolescence programmée réglée au chronomètre suisse !',
  },
];

interface DarkPair {
  setup: string;
  punchline: string;
  note: string;
  difficulty?: 'facile' | 'moyen';
}

const DARK_PAIRS: DarkPair[] = [
  { setup: 'Pourquoi les cimetières sont-ils entourés d’une grille ?', punchline: 'Parce que tout le monde meurt d’envie d’y entrer !', note: 'Jeu de mots macabre.' },
  { setup: 'Que fait un squelette devant une mauvaise nouvelle ?', punchline: 'Il n’en a rien dans le ventre !', note: 'Anatomie minimaliste.' },
  { setup: 'Point commun entre un mauvais médecin et une mauvaise blague ?', punchline: 'Quand c’est raté, personne n’en sort vivant !', note: 'Humour de salle de garde.' },
  { setup: 'Pourquoi les croque-morts ont-ils un moral d’acier ?', punchline: 'Ils sont sûrs de ne jamais manquer de clients !', note: 'Marché à 100 %.' },
  { setup: 'Que répond un pessimiste à « Bon courage pour aujourd’hui » ?', punchline: '« Merci, je le garde pour demain quand ce sera pire »', note: 'Prudence émotionnelle.' },
  { setup: 'Pourquoi ne jamais confier un secret à un corbillard ?', punchline: 'Il finit toujours par l’enterrer six pieds sous terre !', note: 'Discrétion définitive.' },
  { setup: 'Comment doubler d’un coup la valeur d’un frigo vide ?', punchline: 'Glisser un billet de 20 € dedans !', note: 'Économie de fin de mois.' },
  { setup: 'Pourquoi le réveil de 6h45 est-il une arme blanche ?', punchline: 'Il assassine tes rêves à bout portant !', note: 'Légitime défense.' },
  { setup: 'Que te répond le banquier avant de refuser ton crédit ?', punchline: '« On reste très confiants… surtout pour nos propres frais »', note: 'Chaleur humaine.' },
  { setup: 'Vraie fonction du bouton « Fermer les portes » dans l’ascenseur ?', punchline: 'Occuper des gens pressés qui n’ont aucun contrôle sur leur destin', note: 'Placebo vertical.', difficulty: 'moyen' },
  { setup: 'Pourquoi la foudre ne frappe jamais deux fois au même endroit ?', punchline: 'Après le premier coup, il ne reste plus grand-chose à viser !', note: 'Efficacité pure.' },
  { setup: 'Seul avantage d’une mémoire de poisson rouge à un dîner raté ?', punchline: 'Tu peux te resservir deux fois en oubliant que c’est infect !', note: 'L’oubli est un don.' },
  { setup: 'Que fait un avocat qui se réveille dans un cercueil ?', punchline: 'Il fait appel du jugement dernier !', note: 'Procédure d’urgence.' },
  { setup: 'Pourquoi la facture du garagiste ressemble à un film d’horreur ?', punchline: 'Un bruit bizarre, une porte qui s’ouvre, et tu finis en larmes sans un rond !', note: '« Juste une vidange ».' },
  { setup: 'Différence entre un château hanté et mon compte en banque ?', punchline: 'Dans le château, on trouve parfois un vieux trésor !', note: 'Triste bilan.' },
  { setup: 'Que penserait un GPS sarcastique quand tu rates ta sortie ?', punchline: '« Recalcul de l’itinéraire… comme tous tes choix depuis 2018 »', note: 'Navigation existentielle.' },
  { setup: 'Pourquoi un parachutiste n’a jamais peur de rater son second saut ?', punchline: 'La seconde erreur ne figure dans aucun CV !', note: 'Fiabilité à sens unique.' },
  { setup: 'Comment repérer un interne après 36 heures de garde ?', punchline: 'Il tape son code de carte bleue sur le stéthoscope !', note: 'Alerte caféine.' },
  { setup: 'Point commun entre un régime strict et un donjon ?', punchline: 'De l’eau tiède, des regards tristes et l’espoir qu’on livre une pizza !', note: 'Souffrance volontaire.' },
  { setup: 'Pourquoi les tortues vivent-elles plus de 150 ans ?', punchline: 'Elles ne lisent jamais les commentaires en ligne !', note: 'Sérénité blindée.' },
  { setup: 'Que dit ton PC quand tu cliques sur Sauvegarder juste avant la coupure ?', punchline: '« Fallait faire Ctrl+S il y a quatre heures, champion ! »', note: 'Tragédie en un clic.' },
  { setup: 'Traduction immobilière de « studio cosy et atypique » ?', punchline: '9 m² où tu fais cuire tes pâtes sous le pommeau de douche !', note: 'Optimisation du loyer.' },
  { setup: 'Pourquoi un vampire déteste les buffets d’entreprise ?', punchline: 'Tout le monde lui propose la sauce à l’ail maison !', note: 'Intolérance mortelle.' },
  { setup: 'Vrai nom du bouton « Snooze » sur un réveil ?', punchline: 'Le simulateur d’espoir de 9 minutes avant la trahison !', note: 'Procrastination.' },
  { setup: 'Pourquoi les plantes vertes meurent chez les gens stressés ?', punchline: 'Elles préfèrent partir plutôt que d’écouter encore un appel Teams !', note: 'Démission verte.' },
  { setup: 'Comment appeler la seconde où ton téléphone tombe vers le carrelage ?', punchline: 'Une demi-seconde de prière universelle toutes religions confondues !', note: 'Loi de la tartine vitrée.' },
  { setup: 'Pourquoi tant de statues grecques n’ont-elles plus de bras ?', punchline: 'Elles ont essayé de monter un meuble suédois sans notice !', note: 'Archéologie du dimanche.' },
  { setup: 'Différence entre un optimiste et un philosophe au casino ?', punchline: 'Le philosophe sait déjà qu’il rentre à pied avant même d’entrer !', note: 'Lucidité tardive.' },
  { setup: 'Que répond le service client après 42 minutes de musique horrible ?', punchline: '« Tous nos conseillers sont occupés, au revoir » — bip !', note: 'Torture légale.' },
  { setup: 'Pourquoi un squelette n’entre jamais dans un bar pour se battre ?', punchline: 'Il n’a tout simplement pas les tripes !', note: 'Pacifisme osseux.' },
  { setup: 'Quel est le seul moment où tout le monde devient sprinter olympique ?', punchline: 'Quand une guêpe tourne autour de ta bière en terrasse !', note: 'Sprint synchronisé.' },
  { setup: 'Que te répond l’imprimante du bureau pour ton dossier urgent de 17h58 ?', punchline: '« Bourrage papier dans un bac qui n’existe même pas ! »', note: 'Elle sent la peur.' },
  { setup: 'Pourquoi les chats te fixent-ils dans le noir depuis l’armoire ?', punchline: 'Ils vérifient si tu as déjà légué les croquettes dans ton testament !', note: 'Planification féline.' },
  { setup: 'Secret des gens qui répètent « l’argent ne fait pas le bonheur » ?', punchline: 'Ils vérifient quand même que leur gros virement est passé avant !', note: 'Sagesse confortable.' },
  { setup: 'À quel moment précis la batterie de ta voiture lâche-t-elle ?', punchline: 'De nuit, sous une drache battante, loin de tout et à 1 % de réseau !', note: 'Savoir-vivre mécanique.' },
  { setup: 'Pourquoi un zombie ne mange jamais de politicien véreux ?', punchline: 'Il cherche avant tout de la matière grise !', note: 'Régime strict.' },
  { setup: 'Que te dit ton dos au réveil passé 35 ans ?', punchline: '« Tu as dormi 3 mm de travers, tu vas payer pendant quatre jours ! »', note: 'Avertissement vertébral.' },
  { setup: 'Preuve que les dinosaures n’avaient pas d’assurance vie ?', punchline: 'La clause « chute d’astéroïde géant » n’était pas couverte !', note: 'Petites lignes du contrat.' },
  { setup: 'Différence entre un parachute et un mariage raté ?', punchline: 'Le parachute, tu as intérêt à ce qu’il s’ouvre du premier coup !', note: 'Vol plané risqué.' },
  { setup: 'Pourquoi ne faut-il jamais fêter ses 90 ans avec trop de bougies ?', punchline: 'Le gâteau finit par coûter plus cher en extincteurs !', note: 'Sécurité incendie.' },
  { setup: 'Quel est le point commun entre un cercueil et une réunion Zoom ?', punchline: 'On espère toujours que quelqu’un coupe le micro avant la fin !', note: 'Silence éternel.', difficulty: 'moyen' },
  { setup: 'Que dit la Faucheuse en vacances à la Côte belge ?', punchline: '« Super, il pleut encore, je vais lire sous ma capuche ! »', note: 'Repos mérité.' },
  { setup: 'Pourquoi un hypocondriaque adore lire les symptômes sur Internet ?', punchline: 'Passer d’un petit rhume à 48h à vivre met du piment dans sa journée !', note: 'Docteur Web frappe fort.', difficulty: 'moyen' },
  { setup: 'Différence entre un thermomètre cassé et un collègue toxique ?', punchline: 'Le thermomètre finit au moins à la poubelle le jour même !', note: 'Tri sélectif.', difficulty: 'moyen' },
  { setup: 'Pourquoi les avis de décès sont toujours écrits en petits caractères ?', punchline: 'Pour que les vieux voisins sortent leurs lunettes avec suspense !', note: 'Lecture matinale.', difficulty: 'moyen' },
  { setup: 'Que fait un pessimiste quand il gagne au Lotto ?', punchline: 'Il vérifie de suite combien le fisc va lui reprendre !', note: 'Réalisme belge.', difficulty: 'moyen' },
];

interface DarkFact {
  trueStmt: string;
  falseStmt: string;
  explanation: string;
  difficulty?: 'facile' | 'moyen' | 'difficile';
}

const DARK_HISTORY_FACTS: DarkFact[] = [
  {
    trueStmt: 'En 1871, l’avocat Clement Vallandigham s’est tué au tribunal en mimant le tir accidentel censé innocenter son client',
    falseStmt: 'En 1871, un juge écossais a condamné son propre avocat à 30 jours de prison pour avoir bâillé durant le verdict',
    explanation: 'Son client fut acquitté grâce à cette démonstration fatale.',
  },
  {
    trueStmt: 'En 1814 à Londres, une cuve géante a explosé et lancé 1,4 million de litres de bière brune dans les rues, faisant 8 victimes',
    falseStmt: 'En 1814 à Dublin, une cuve de vinaigre de cidre a inondé un tribunal et obligé le jury à siéger sur les toits',
    explanation: 'Le « London Beer Flood » détruisit deux maisons dans St Giles.',
  },
  {
    trueStmt: 'En 1912, le tailleur Franz Reichelt a sauté de la tour Eiffel pour tester son manteau-parachute maison et s’est tué devant les caméras',
    falseStmt: 'En 1912, un horloger lyonnais s’est lancé depuis Notre-Dame avec deux parapluies soudés et a atterri sur une péniche sans blessure',
    explanation: 'Son saut tragique fut filmé par les actualités Pathé.',
  },
  {
    trueStmt: 'Au XIXe siècle, des « cercueils de sécurité » avaient une cloche au-dessus de la tombe pour sonner en cas d’enterrement vivant',
    falseStmt: 'Au XIXe siècle, les cimetières londoniens installaient une trappe d’aération en verre pour vérifier l’état des fleurs chaque mois',
    explanation: 'La peur d’être enterré vivant inspirait des dizaines de brevets.',
  },
  {
    trueStmt: 'En 1567, le maire autrichien Hans Steininger aurait trébuché sur sa barbe de 1,40 m lors d’un incendie et s’est brisé la nuque',
    falseStmt: 'En 1567, un bourgmestre flamand s’est cassé la jambe en fuyant une inondation à cheval sur un tonneau de harengs',
    explanation: 'Sa barbe est encore conservée au musée de Braunau am Inn.',
  },
  {
    trueStmt: 'Au Moyen Âge et au XVIe siècle, cochons, rats ou charançons étaient parfois jugés au tribunal avec de vrais avocats commis d’office',
    falseStmt: 'Au XVIe siècle, un tribunal parisien a banni toutes les pies de la ville pendant sept ans pour vol répété d’argenterie',
    explanation: 'Des archives judiciaires européennes attestent de centaines de procès d’animaux.',
  },
  {
    trueStmt: 'En 1518 à Strasbourg, une « épidémie de danse » a poussé des centaines d’habitants à danser des semaines jusqu’à l’effondrement',
    falseStmt: 'En 1518 à Nuremberg, une « épidémie de mutisme » a empêché trois quartiers entiers de chanter pendant six mois',
    explanation: 'La manie dansante de 1518 reste un mystère historique célèbre.',
  },
  {
    trueStmt: 'En 1919 à Boston, une cuve de mélasse géante a explosé, lançant une vague sucrée à 56 km/h qui a tué 21 personnes',
    falseStmt: 'En 1919 à Chicago, un silo à farine géant a pris feu et recouvert le centre-ville de 12 cm de pain grillé chaud',
    explanation: 'Le « Great Molasses Flood » ravagea tout un quartier portuaire.',
  },
  {
    trueStmt: 'En Angleterre victorienne, certaines familles faisaient poser leurs défunts sur des photos souvenirs comme s’ils étaient encore vivants',
    falseStmt: 'En Angleterre victorienne, les portraits post-mortem devaient obligatoirement montrer les yeux peints en bleu vif sur le tirage',
    explanation: 'La photo coûtait une fortune, souvent prise pour la dernière fois.',
  },
  {
    trueStmt: 'Selon les récits antiques, le philosophe Chrysippe serait mort d’un fou rire après avoir vu un âne manger ses figues',
    falseStmt: 'Selon les récits antiques, Diogène aurait péri étouffé en voulant engloutir douze huîtres crues sans respirer pour un pari',
    explanation: 'Il aurait crié de donner du vin pur à l’âne avant de succomber !',
  },
  {
    trueStmt: 'En 1789, le Dr Guillotin n’a pas inventé la guillotine : il a seulement défendu une exécution mécanique jugée plus égalitaire',
    falseStmt: 'En 1789, le Dr Guillotin a d’abord testé son premier prototype pour découper les blocs de glace des hôpitaux parisiens',
    explanation: 'Antoine Louis et Tobias Schmidt ont conçu le mécanisme réel.',
  },
  {
    trueStmt: 'En 1687, le compositeur Lully s’est blessé le pied avec son lourd bâton de direction, déclenchant une gangrène mortelle',
    falseStmt: 'En 1687, le compositeur Rameau a perdu deux doigts après l’explosion d’une corde d’orgue tendue à l’opéra',
    explanation: 'On battait alors la mesure en frappant le sol avec une lourde canne.',
  },
  {
    trueStmt: 'Les « résurrectionnistes » du XVIIIe siècle déterraient des corps la nuit pour les revendre aux facultés d’anatomie',
    falseStmt: 'Les « veille-tombes » du XVIIIe siècle dormaient dans les caveaux pour guetter les revenants contre une pièce d’argent par nuit',
    explanation: 'La pénurie légale de cadavres alimentait ce trafic nocturne.',
  },
  {
    trueStmt: 'Au début du XXe siècle, du radium radioactif était vendu dans des crèmes et boissons tonifiantes « pour avoir bonne mine »',
    falseStmt: 'Au début du XXe siècle, du mercure parfumé à la menthe était prescrit en gouttes pour éclaircir les yeux des enfants',
    explanation: 'L’eau « Radithor » a causé la mort célèbre du sportif Eben Byers en 1932.',
  },
  {
    trueStmt: 'En 1993 à Toronto, l’avocat Garry Hoy s’est tué au 24e étage en prouvant que la vitre était incassable : le châssis a cédé entier',
    falseStmt: 'En 1988 à New York, un vitrier a chuté du 18e étage en testant une ventouse expérimentale devant des journalistes',
    explanation: 'La vitre ne s’est effectivement pas brisée… mais elle est sortie du cadre !',
    difficulty: 'difficile',
  },
  {
    trueStmt: 'En 1923, le jockey Frank Hayes a gagné une course à New York alors qu’il venait de faire une crise cardiaque fatale en selle',
    falseStmt: 'En 1923, un cheval sans cavalier a remporté le Grand Prix d’Ascot après avoir éjecté son jockey au tout premier virage',
    explanation: 'Son cheval Sweet Kiss passa la ligne en tête avant qu’on ne s’en aperçoive !',
  },
  {
    trueStmt: 'À Rome antique, l’urine humaine vieillie était collectée dans des jarres publiques pour blanchir les toges grâce à l’ammoniaque',
    falseStmt: 'À Rome antique, les sénateurs payaient un impôt spécial calculé sur le poids exact de leurs bijoux en or aux bains',
    explanation: 'L’empereur Vespasien taxa même ces urinoirs — « l’argent n’a pas d’odeur » !',
  },
  {
    trueStmt: 'En 1937, le magicien Arnold De Biere est mort sur scène juste avant le tour où il devait « mourir » puis ressusciter',
    falseStmt: 'En 1937, un prestidigitateur viennois a disparu dans une malle cadenassée et n’a été retrouvé que trois jours plus tard au port',
    explanation: 'Le public crut d’abord à une mise en scène macabre.',
  },
];

interface DarkQuote {
  start: string;
  end: string;
  authorOrRole: string;
  meaning: string;
}

const DARK_QUOTES: DarkQuote[] = [
  {
    authorOrRole: 'Épitaphe de Spike Milligan',
    start: 'Je vous avais bien dit',
    end: 'que j’étais malade !',
    meaning: 'L’ultime façon d’avoir le dernier mot face au médecin.',
  },
  {
    authorOrRole: 'Loi de Murphy (version smartphone)',
    start: 'Si quelque chose peut mal tourner,',
    end: 'ça arrive pile quand tu n’as plus de batterie !',
    meaning: 'Fatalisme numérique garanti.',
  },
  {
    authorOrRole: 'Règle de la tartine beurrée',
    start: 'Une tartine tombe toujours côté beurre,',
    end: 'proportionnellement au prix du tapis !',
    meaning: 'Gravité sélective.',
  },
  {
    authorOrRole: 'Devise du lundi matin',
    start: 'Le week-end dure 48 heures mais ressemble à',
    end: 'une pub qu’on ne peut pas passer !',
    meaning: 'Relativité temporelle cruelle.',
  },
  {
    authorOrRole: 'Sagesse de salle d’attente',
    start: 'Quand le dentiste murmure « petite piqûre »,',
    end: 'prépare déjà ton testament !',
    meaning: 'Euphémisme médical universel.',
  },
  {
    authorOrRole: 'Manuel du bricoleur',
    start: 'S’il reste trois vis après le montage,',
    end: 'c’est que tu viens d’alléger le modèle !',
    meaning: 'Optimisation involontaire.',
  },
  {
    authorOrRole: 'Cynisme immobilier',
    start: '« Quartier animé et plein de charme » =',
    end: 'sirènes à 3h du mat et escalier sans lumière !',
    meaning: 'Traduction officielle d’agence.',
  },
  {
    authorOrRole: 'Humour de testament',
    start: 'Je lègue toutes mes dettes à celui qui',
    end: 'aura souri en dernier à mon enterrement !',
    meaning: 'Générosité posthume.',
  },
  {
    authorOrRole: 'Manuel du vol low-cost',
    start: 'Ton bagage cabine dépasse de 2 mm :',
    end: 'merci de vendre un rein au comptoir !',
    meaning: 'Tarification aérienne.',
  },
  {
    authorOrRole: 'Règle de l’imprimante',
    start: 'Plus d’encre cyan :',
    end: 'impossible d’imprimer ce texte en noir et blanc !',
    meaning: 'Rançon bureautique assumée.',
  },
  {
    authorOrRole: 'Proverbe de fin de mois',
    start: 'Le vrai problème en fin de mois, c’est qu’il reste',
    end: 'beaucoup trop de mois à la fin du salaire !',
    meaning: 'Mathématiques douloureuses.',
  },
  {
    authorOrRole: 'Philosophie du squelette',
    start: 'À l’intérieur, on est tous déjà prêts pour Halloween',
    end: 'sans même acheter de costume !',
    meaning: 'Égalité osseuse absolue.',
  },
  {
    authorOrRole: 'Patient inquiet sur Google',
    start: 'Tu cherches un petit mal de tête sur Google :',
    end: 'diagnostic final entre 4 et 7 minutes restantes !',
    meaning: 'Docteur Web ne fait jamais dans le détail.',
  },
  {
    authorOrRole: 'Règle du parapluie',
    start: 'Si tu prends ton parapluie : grand soleil ; si tu l’oublies :',
    end: 'déluge biblique dès la sortie du métro !',
    meaning: 'Météo personnalisée.',
  },
  {
    authorOrRole: 'Humour de réunion',
    start: '« Ce dossier est hyper prioritaire »…',
    end: 'c’est pour ça qu’on l’enterre six mois !',
    meaning: 'Enterrement corporate de 1re classe.',
  },
  {
    authorOrRole: 'Maxime du grille-pain',
    start: 'Pain blanc pâle sur 2, charbon toxique sur 2,5 :',
    end: 'aucun niveau intermédiaire n’existe !',
    meaning: 'Binaire impitoyable.',
  },
  {
    authorOrRole: 'Sagesse de l’héritage',
    start: 'On ne connaît jamais sa famille tant qu’on n’a pas',
    end: 'partagé une vieille commode au grenier !',
    meaning: 'Diplomatie notariale.',
  },
  {
    authorOrRole: 'Loi de la file d’attente',
    start: 'Quelle que soit la caisse que tu choisis,',
    end: 'celle d’à côté avancera deux fois plus vite !',
    meaning: 'Loi fondamentale du supermarché.',
  },
  {
    authorOrRole: 'Philosophie du téléphone neuf',
    start: 'Tu n’as jamais rayé l’écran en deux ans…',
    end: 'jusqu’au jour exact où tu enlèves la coque pour la nettoyer !',
    meaning: 'Précision chirurgicale du destin.',
  },
  {
    authorOrRole: 'Cynisme du mariage',
    start: 'L’amour rend aveugle, mais le mariage',
    end: 'te rend brutalement la vue dès la première facture !',
    meaning: 'Ophtalmologie conjugale.',
  },
  {
    authorOrRole: 'Humour de régime',
    start: 'La meilleure façon de garder la ligne à table,',
    end: 'c’est de rester assis loin de la friteuse… et avec les yeux fermés !',
    meaning: 'Sacrifice héroïque.',
  },
  {
    authorOrRole: 'Maxime de la salle de sport',
    start: 'Mon abonnement à la salle est un don anonyme',
    end: 'pour financer la clim de gens plus motivés que moi !',
    meaning: 'Mécénat sportif mensuel.',
  },
  {
    authorOrRole: 'Règle de la messagerie vocale',
    start: 'Les trois mots les plus terrifiants de la langue française :',
    end: '« On doit parler. »',
    meaning: 'Frisson garanti avant même d’ouvrir le SMS.',
  },
  {
    authorOrRole: 'Sagesse du réfrigérateur',
    start: 'Ouvrir trois fois le frigo en dix minutes en espérant',
    end: 'qu’un plat gastronomique y soit apparu par magie !',
    meaning: 'Optimisme alimentaire.',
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
  while (result.length < count && guard < total * 12) {
    guard++;
    const idx = Math.floor(rng() * total);
    if (idx === exclude || result.includes(idx)) continue;
    result.push(idx);
  }
  return result;
}

export function generateHumourNoirQuestions(): Question[] {
  const out: Question[] = [];
  let seq = 1;

  for (const q of CURATED_DARK_QUESTIONS) {
    out.push({
      id: `noir-cur-${seq++}`,
      category: 'humour_noir',
      ...q,
    });
  }

  const rng = createSeededRng(20261204);

  // 1. Direct Dark Setup -> Cynical Punchline (~1,450 questions)
  const seenSetup = new Set<string>();
  let cSetup = 0;
  let guard = 0;
  while (cSetup < 1450 && guard < 45000) {
    guard++;
    const tIdx = Math.floor(rng() * DARK_PAIRS.length);
    const target = DARK_PAIRS[tIdx];
    const others = pickDistinctIndices(rng, DARK_PAIRS.length, 3, tIdx);
    if (others.length < 3) continue;
    const opts: [string, string, string, string] = [
      target.punchline,
      DARK_PAIRS[others[0]].punchline,
      DARK_PAIRS[others[1]].punchline,
      DARK_PAIRS[others[2]].punchline,
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${tIdx}|${others.slice().sort().join(',')}`;
    if (seenSetup.has(key)) continue;
    seenSetup.add(key);
    cSetup++;
    out.push({
      id: `noir-punch-${seq++}`,
      category: 'humour_noir',
      subType: 'noir-chute',
      theme: 'Humour noir & Répliques grinçantes',
      difficulty: target.difficulty ?? (cSetup % 3 === 0 ? 'moyen' : 'facile'),
      prompt: target.setup,
      options: opts,
      correctIndex: 0,
      punchline: `${target.punchline} (${target.note})`,
    });
  }

  // 2. Dark Maxim / Murphy Completions (~1,050 questions)
  const seenComp = new Set<string>();
  let cComp = 0;
  guard = 0;
  while (cComp < 1050 && guard < 35000) {
    guard++;
    const tIdx = Math.floor(rng() * DARK_QUOTES.length);
    const target = DARK_QUOTES[tIdx];
    const others = pickDistinctIndices(rng, DARK_QUOTES.length, 3, tIdx);
    if (others.length < 3) continue;
    const opts: [string, string, string, string] = [
      target.end,
      DARK_QUOTES[others[0]].end,
      DARK_QUOTES[others[1]].end,
      DARK_QUOTES[others[2]].end,
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${tIdx}|${others.slice().sort().join(',')}`;
    if (seenComp.has(key)) continue;
    seenComp.add(key);
    cComp++;
    out.push({
      id: `noir-comp-${seq++}`,
      category: 'humour_noir',
      subType: 'noir-citation',
      theme: 'Lois de Murphy & Phrases acides',
      difficulty: cComp % 2 === 0 ? 'moyen' : 'facile',
      prompt: `Complète : « ${target.start}... »`,
      options: opts,
      correctIndex: 0,
      punchline: `${target.authorOrRole} : « ${target.start} ${target.end} » — ${target.meaning}`,
    });
  }

  // 3. True dark historical fact vs credible fakes (~650 questions)
  const seenTrue = new Set<string>();
  let cTrue = 0;
  guard = 0;
  while (cTrue < 650 && guard < 25000) {
    guard++;
    const tIdx = Math.floor(rng() * DARK_HISTORY_FACTS.length);
    const others = pickDistinctIndices(rng, DARK_HISTORY_FACTS.length, 3, tIdx);
    if (others.length < 3) continue;
    const target = DARK_HISTORY_FACTS[tIdx];
    const opts: [string, string, string, string] = [
      target.trueStmt,
      DARK_HISTORY_FACTS[others[0]].falseStmt,
      DARK_HISTORY_FACTS[others[1]].falseStmt,
      DARK_HISTORY_FACTS[others[2]].falseStmt,
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${tIdx}|${others.slice().sort().join(',')}`;
    if (seenTrue.has(key)) continue;
    seenTrue.add(key);
    cTrue++;
    out.push({
      id: `noir-true-${seq++}`,
      category: 'humour_noir',
      subType: 'noir-histoire',
      theme: 'Histoire sombre véridique',
      difficulty: target.difficulty ?? 'moyen',
      prompt: 'Lequel de ces 4 faits macabres s’est VRAIMENT produit ?',
      options: opts,
      correctIndex: 0,
      punchline: target.explanation,
    });
  }

  // 4. Find the fake dark story among 3 real ones (~450 questions)
  const seenFalse = new Set<string>();
  let cFalse = 0;
  guard = 0;
  while (cFalse < 450 && guard < 25000) {
    guard++;
    const fIdx = Math.floor(rng() * DARK_HISTORY_FACTS.length);
    const others = pickDistinctIndices(rng, DARK_HISTORY_FACTS.length, 3, fIdx);
    if (others.length < 3) continue;
    const target = DARK_HISTORY_FACTS[fIdx];
    const opts: [string, string, string, string] = [
      target.falseStmt,
      DARK_HISTORY_FACTS[others[0]].trueStmt,
      DARK_HISTORY_FACTS[others[1]].trueStmt,
      DARK_HISTORY_FACTS[others[2]].trueStmt,
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${fIdx}|${others.slice().sort().join(',')}`;
    if (seenFalse.has(key)) continue;
    seenFalse.add(key);
    cFalse++;
    out.push({
      id: `noir-false-${seq++}`,
      category: 'humour_noir',
      subType: 'noir-intox',
      theme: 'Histoire sombre · Vrai ou Intox ?',
      difficulty: 'difficile',
      prompt: 'Lequel de ces 4 récits noirs est une INTOX inventée ?',
      options: opts,
      correctIndex: 0,
      punchline: `Intox repérée ! En revanche, l’anecdote réelle : ${target.explanation}`,
    });
  }

  // 5. Vrai ou Faux macabre & historique (unique, zéro doublon)
  for (let i = 0; i < DARK_HISTORY_FACTS.length; i++) {
    const f = DARK_HISTORY_FACTS[i];
    out.push({
      id: `noir-vf-t-${seq++}`,
      category: 'humour_noir',
      subType: 'noir-vf',
      theme: 'Humour noir · Vrai ou Faux ?',
      difficulty: f.difficulty ?? 'moyen',
      prompt: `Vrai ou Faux : ${f.trueStmt}.`,
      options: ['Vrai', 'Faux'],
      correctIndex: 0,
      punchline: `Vrai ! ${f.explanation}`,
    });
    out.push({
      id: `noir-vf-f-${seq++}`,
      category: 'humour_noir',
      subType: 'noir-vf',
      theme: 'Humour noir · Vrai ou Faux ?',
      difficulty: f.difficulty ?? 'difficile',
      prompt: `Vrai ou Faux : ${f.falseStmt}.`,
      options: ['Vrai', 'Faux'],
      correctIndex: 1,
      punchline: `Faux ! C’est inventé — en vrai : ${f.explanation}`,
    });
  }

  return out;
}
