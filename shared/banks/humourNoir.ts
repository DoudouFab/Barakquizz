import type { Question } from '../types';

/**
 * Catégorie « Humour Noir & Second Degré » :
 * Humour grinçant, autodérision macabre, cynisme de comptoir, épitaphes absurdes,
 * lois de Murphy, satire du quotidien et faits historiques sombres & improbables.
 * Génère > 3 600 questions uniques et 100 % reproductibles.
 */

type CuratedDarkItem = Omit<Question, 'id' | 'category'>;

const CURATED_DARK_QUESTIONS: CuratedDarkItem[] = [
  {
    subType: 'noir-chute',
    theme: 'Humour noir & Sarcasme',
    difficulty: 'facile',
    prompt: 'Quelle est la différence entre un optimiste, un pessimiste et un réaliste belge ?',
    options: [
      'L’optimiste croit que demain ira mieux, le pessimiste en doute, le réaliste a déjà commandé la tournée au cas où',
      'L’optimiste boit du café, le pessimiste du thé, le réaliste de l’eau tiède',
      'Ils commandent tous la même frite mais se disputent la sauce samouraï',
      'L’optimiste oublie son parapluie, le pessimiste oublie son manteau',
    ],
    correctIndex: 0,
    punchline:
      'Quand la fin du monde approche, autant vérifier si le frigo est plein avant de philosopher !',
  },
  {
    subType: 'noir-chute',
    theme: 'Humour macabre & Second degré',
    difficulty: 'facile',
    prompt: 'Que répond un chirurgien un peu trop honnête juste avant de vous endormir ?',
    options: [
      '« Ne vous inquiétez pas, c’est ma toute première fois… mais j’ai regardé le tuto en 2x »',
      '« Respirez profondément, on se retrouve au dessert ! »',
      '« Vous préférez la musique classique ou le silence total ? »',
      '« Mon réveil sonne dans dix minutes, on va faire vite ! »',
    ],
    correctIndex: 0,
    punchline: 'Le moment exact où ton rythme cardiaque double malgré l’anesthésie !',
  },
  {
    subType: 'noir-chute',
    theme: 'Cynisme & Boulot',
    difficulty: 'facile',
    prompt: 'Quelle est la vraie définition d’une réunion qui « aurait pu être un e-mail » ?',
    options: [
      'Une prise d’otages légale où personne ne paie de rançon mais tout le monde perd 1 heure de sa vie',
      'Un séminaire avec des croissants trop secs',
      'Un appel vidéo où personne n’allume sa caméra',
      'Une pause café déguisée en présentation PowerPoint',
    ],
    correctIndex: 0,
    punchline: 'Mention spéciale au collègue qui dit « juste une dernière petite question » à 17h59 !',
  },
  {
    subType: 'noir-chute',
    theme: 'Humour noir & Épitaphes',
    difficulty: 'facile',
    prompt: 'Quelle épitaphe véridique (célèbre) a choisi l’humoriste Spike Milligan sur sa tombe ?',
    options: [
      '« Je vous avais bien dit que j’étais malade » (en gaélique)',
      '« Prière de ne pas marcher sur la pelouse, j’essaie de dormir »',
      '« Enfin un endroit calme sans Wi-Fi »',
      '« Retour prévu lundi matin, laissez un message »',
    ],
    correctIndex: 0,
    punchline:
      'Véridique ! Il a fait graver « Dúirt mé leat go raibh mé breoite » en gaélique pour que l’église accepte la blague !',
  },
  {
    subType: 'noir-chute',
    theme: 'Humour noir & Hôpital',
    difficulty: 'facile',
    prompt: 'Quel est le pire moment pour entendre un dentiste murmurer « Oups… » ?',
    options: [
      'Juste après avoir dit « Ne bougez surtout pas » avec la fraise à pleine vitesse',
      'Pendant qu’il lit la facture de la mutuelle',
      'En ouvrant la porte de la salle d’attente',
      'Quand il cherche une nouvelle radio dans son tiroir',
    ],
    correctIndex: 0,
    punchline: 'Et dans ces cas-là, le dentiste continue à te poser des questions alors que tu as 4 doigts dans la bouche !',
  },
  {
    subType: 'noir-chute',
    theme: 'Humour macabre & Second degré',
    difficulty: 'facile',
    prompt: 'Pourquoi ne faut-il jamais prêter d’argent à un amnésique pessimiste ?',
    options: [
      'Il oublie qu’il te doit 50 euros… mais il se souvient très bien que la vie est injuste',
      'Parce qu’il perd toujours son code de carte bancaire',
      'Parce qu’il confond les billets avec des tickets de tombola',
      'Parce qu’il range ses dettes dans un tiroir secret',
    ],
    correctIndex: 0,
    punchline: 'Sélectivité mémorielle niveau ceinture noire !',
  },
  {
    subType: 'noir-chute',
    theme: 'Cynisme & Comptoir',
    difficulty: 'facile',
    prompt: 'Comment appelle-t-on quelqu’un qui garde toujours le sourire le lundi matin à 7h30 ?',
    options: [
      'Un suspect sérieux à surveiller de très près',
      'Un athlète olympique du petit-déjeuner',
      'Un vendeur de matelas qui teste sa propre marchandise',
      'Un touriste qui s’est trompé de fuseau horaire',
    ],
    correctIndex: 0,
    punchline: 'Personne n’est naturellement joyeux un lundi pluvieux sans un mobile caché !',
  },
  {
    subType: 'noir-chute',
    theme: 'Humour macabre & Second degré',
    difficulty: 'facile',
    prompt: 'Que demande un vampire poli avant de rentrer dans une chambre d’hôpital ?',
    options: [
      '« Quel est le menu du jour en poche A+ ou O- ? »',
      '« Est-ce que les rideaux ferment bien ? »',
      '« Vous avez du gel hydroalcoolique sans ail ? »',
      '« Le médecin de garde est-il végétarien ? »',
    ],
    correctIndex: 0,
    punchline: 'Service à la carte directe en perfusion !',
  },
  {
    subType: 'noir-chute',
    theme: 'Humour noir & Famille',
    difficulty: 'facile',
    prompt: 'À quel moment découvre-t-on vraiment le nombre exact de ses cousins éloignés ?',
    options: [
      'Le jour de l’ouverture d’un testament… ou quand tu gagnes au Lotto',
      'Quand tu achètes un appartement avec vue sur la mer',
      'Pendant un tournoi de pétanque au camping',
      'Le jour où tu prêtes ta camionnette pour un déménagement',
    ],
    correctIndex: 0,
    punchline: 'Étonnamment, pour t’aider à monter un canapé au 4e sans ascenseur, tu deviens soudain fils unique !',
  },
  {
    subType: 'noir-chute',
    theme: 'Humour noir & Pharmacie',
    difficulty: 'facile',
    prompt: 'Quelle phrase rassure autant qu’un parachute acheté en promotion à -80 % ?',
    options: [
      '« Ne lisez pas la notice des effets secondaires, ça va vous gâcher la journée »',
      '« Prenez un grand verre d’eau et respirez »',
      '« C’est normal si ça pique un petit peu au début »',
      '« Vous avez bien gardé le ticket de caisse ? »',
    ],
    correctIndex: 0,
    punchline: 'Effets possibles : somnolence, vertiges, perte d’espoir et envie subite de déménager en forêt.',
  },
  {
    subType: 'noir-chute',
    theme: 'Humour macabre & Second degré',
    difficulty: 'facile',
    prompt: 'Pourquoi les fantômes sont-ils de terribles menteurs ?',
    options: [
      'Parce qu’on voit littéralement à travers eux dès la première phrase',
      'Parce qu’ils parlent toujours trop fort dans les couloirs',
      'Parce qu’ils oublient toujours les dates de leurs propres funérailles',
      'Parce qu’ils claquent des portes sans laisser d’empreintes',
    ],
    correctIndex: 0,
    punchline: 'Transparence totale garantie !',
  },
  {
    subType: 'noir-chute',
    theme: 'Humour noir & Voyage',
    difficulty: 'facile',
    prompt: 'Que veut vraiment dire le pilote quand il annonce « légères turbulences » en plein repas ?',
    options: [
      '« Accrochez votre café, votre voisin va découvrir ce que vous avez mangé à midi »',
      '« On traverse juste un petit nuage décoratif »',
      '« L’équipage vous offre une seconde boisson gratuite »',
      '« On va arriver dix minutes en avance grâce au vent »',
    ],
    correctIndex: 0,
    punchline: 'Et bizarrement, les hôtesses arrêtent de sourire pile au même moment !',
  },
  {
    subType: 'noir-chute',
    theme: 'Cynisme & Amour',
    difficulty: 'facile',
    prompt: 'Quelle est la différence entre un coup de foudre et un coup de jus sur le grille-pain ?',
    options: [
      'Le grille-pain ne te coûte pas la moitié de tes meubles trois ans plus tard',
      'Le grille-pain réchauffe au moins les tartines le dimanche matin',
      'Le coup de jus dure seulement deux secondes',
      'Le grille-pain s’éteint quand on appuie sur Annuler',
    ],
    correctIndex: 0,
    punchline: 'Et personne ne garde la garde alternée du grille-pain !',
  },
  {
    subType: 'noir-histoire',
    theme: 'Histoire sombre & Absurde',
    difficulty: 'moyen',
    prompt: 'En 1871, comment le politicien américain Clement Vallandigham a-t-il involontairement perdu la vie en plein procès ?',
    options: [
      'En mimant comment la victime se serait tiré dessus par accident avec un pistolet… qu’il croyait déchargé',
      'En avalant la pièce à conviction pour prouver qu’elle était trop petite',
      'En tombant de la tribune alors qu’il imitait un funambule',
      'En voulant prouver qu’un chandelier du tribunal n’était pas inflammable',
    ],
    correctIndex: 0,
    punchline: 'Ironie suprême : son client a été acquitté grâce à la démonstration… mais son avocat n’a pas survécu au verdict !',
  },
  {
    subType: 'noir-histoire',
    theme: 'Histoire sombre & Absurde',
    difficulty: 'moyen',
    prompt: 'Pourquoi la tour Eiffel a-t-elle connu un drame en 1912 avec le tailleur Franz Reichelt ?',
    options: [
      'Il a sauté du 1er étage pour tester son propre « manteau-parachute » fait maison devant les caméras',
      'Il a tenté de descendre les escaliers en vélo sans freins pour un pari',
      'Il a voulu repeindre la flèche par temps d’orage avec une échelle en fer',
      'Il a essayé d’escalader la tour les yeux bandés avec des ventouses en cuir',
    ],
    correctIndex: 0,
    punchline: 'Moralité noire de 1912 : toujours tester un prototype avec un sac de sable AVANT de sauter soi-même.',
  },
  {
    subType: 'noir-histoire',
    theme: 'Histoire sombre & Absurde',
    difficulty: 'moyen',
    prompt: 'Au XIXe siècle, pourquoi certaines tombes étaient-elles équipées d’une petite cloche reliée à une ficelle à l’intérieur du cercueil ?',
    options: [
      'Par peur d’être enterré vivant avant la médecine moderne (les « cercueils de sécurité »)',
      'Pour avertir le gardien quand des voleurs de bijoux approchaient',
      'Pour mesurer le taux d’humidité dans le caveau familial',
      'Pour célébrer l’anniversaire du défunt chaque automne',
    ],
    correctIndex: 0,
    punchline: 'C’est de là que vient la légende du gardien qui veille « au cas où quelqu’un sonne de sous terre » !',
  },
  {
    subType: 'noir-histoire',
    theme: 'Histoire sombre & Absurde',
    difficulty: 'difficile',
    prompt: 'Selon la légende antique, de quoi est mort le dramaturge grec Eschyle en -456 av. J.-C. ?',
    options: [
      'Un gypaète barbu a lâché une tortue sur son crâne chauve, le prenant pour un rocher',
      'Il a ri sans pouvoir s’arrêter devant une statue ratée de lui-même',
      'Il s’est étouffé avec un noyau d’olive en récitant un monologue',
      'Un acteur l’a poussé dans le décor pendant la répétition d’une tragédie',
    ],
    correctIndex: 0,
    punchline: 'Le tout premier accident aérien de tortue documenté de l’Antiquité !',
  },
  {
    subType: 'noir-histoire',
    theme: 'Histoire sombre & Absurde',
    difficulty: 'moyen',
    prompt: 'Quelle bizarrerie historique a tué Hans Steininger en 1567, bourgmestre autrichien ?',
    options: [
      'Il a marché sur sa propre barbe de 1,40 mètre en fuyant un incendie dans l’escalier',
      'Il s’est noyé dans un tonneau de bière en voulant goûter le fond',
      'Il a été écrasé par sa propre statue en bronze mal fixée',
      'Il est tombé dans les douves en comptant des cygnes la nuit',
    ],
    correctIndex: 0,
    punchline: 'Sa barbe géante est encore conservée aujourd’hui dans un musée à Braunau am Inn !',
  },
  {
    subType: 'noir-histoire',
    theme: 'Histoire sombre & Absurde',
    difficulty: 'moyen',
    prompt: 'Comment s’est terminé l’étrange « procès des animaux » au Moyen Âge en Europe ?',
    options: [
      'Des cochons, rats ou chenilles étaient jugés au tribunal, parfois défendus par de vrais avocats puis condamnés',
      'On obligeait les animaux à payer une amende en sacs de blé',
      'Les chiens portaient la perruque du juge pendant le carnaval',
      'C’était uniquement une blague théâtrale jouée le 1er avril',
    ],
    correctIndex: 0,
    punchline: 'Le juriste Barthélemy de Chasseneuz s’est rendu célèbre au XVIe siècle en défendant… des rats poursuivis par l’évêché !',
  },
  {
    subType: 'noir-histoire',
    theme: 'Histoire sombre & Absurde',
    difficulty: 'moyen',
    prompt: 'En 1814, quel liquide improbablement mortel a provoqué une inondation destructrice dans les rues de Londres ?',
    options: [
      'Plus de 1,4 million de litres de bière brune après l’explosion d’une cuve géante',
      'Du sirop d’érable chaud échappé d’un navire marchand',
      'De la soupe à l’oignon bouillante d’une caserne entière',
      'Du vinaigre de cidre stocké sous la Tamise',
    ],
    correctIndex: 0,
    punchline: 'Le « London Beer Flood » de 1814 a détruit deux maisons et emporté huit personnes… noyées dans la porter !',
  },
  {
    subType: 'noir-histoire',
    theme: 'Histoire sombre & Absurde',
    difficulty: 'difficile',
    prompt: 'Au XVIIe siècle, comment a fini l’astronome Tycho Brahe selon la tradition (longtemps racontée à table) ?',
    options: [
      'Il aurait refusé de quitter un banquet royal pour uriner par politesse, provoquant une rupture de la vessie',
      'Il a fixé une éclipse solaire sans filtre pendant deux heures',
      'Il s’est endormi dans son télescope en plein hiver danois',
      'Il a confondu du mercure avec du vin blanc de Moselle',
    ],
    correctIndex: 0,
    punchline: 'La politesse poussée jusqu’à l’abnégation ultime — ne te retiens jamais pour un roi !',
  },
  {
    subType: 'noir-chute',
    theme: 'Humour macabre & Second degré',
    difficulty: 'facile',
    prompt: 'Que met-on sur la porte d’un médecin qui a un humour très noir ?',
    options: [
      '« Patient suivant ! Ou héritier suivant, selon l’heure »',
      '« Entrez sans frapper, la radio est déjà chaude »',
      '« Merci de patienter, votre carte Vitale chauffe »',
      '« Ici on soigne tout sauf la mauvaise humeur »',
    ],
    correctIndex: 0,
    punchline: 'Au moins la salle d’attente se vide deux fois plus vite !',
  },
  {
    subType: 'noir-chute',
    theme: 'Cynisme & Vie moderne',
    difficulty: 'facile',
    prompt: 'Quel est le point commun entre une promesse électorale et un parachute troué ?',
    options: [
      'Tu ne découvres la vérité qu’une fois qu’il est beaucoup trop tard pour remonter',
      'Les deux font beaucoup de bruit quand il y a du vent',
      'Ils sont tous les deux pliés par des stagiaires',
      'On les sort uniquement tous les cinq ans',
    ],
    correctIndex: 0,
    punchline: 'Et personne ne te rembourse le saut à l’arrivée !',
  },
  {
    subType: 'noir-chute',
    theme: 'Humour noir & Murphy',
    difficulty: 'facile',
    prompt: 'Selon la loi de Murphy appliquée aux appareils électroniques, quand tombe précisément en panne ton lave-linge ?',
    options: [
      'Le lendemain exact de la fin de garantie de 2 ans, cuve pleine à 22h un dimanche',
      'Un mardi midi juste après les soldes d’hiver',
      'Quand il est complètement vide et sec',
      'Deux semaines avant que tu n’achètes un nouveau modèle',
    ],
    correctIndex: 0,
    punchline: 'Obsolescence programmée au chronomètre suisse !',
  },
];

interface DarkPair {
  setup: string;
  punchline: string;
  note: string;
  difficulty?: 'facile' | 'moyen' | 'difficile';
}

const DARK_PAIRS: DarkPair[] = [
  {
    setup: 'Pourquoi les cimetières sont-ils toujours entourés d’une grille ?',
    punchline: 'Parce que tout le monde meurt d’envie d’y entrer !',
    note: 'Jeu de mots macabre classique.',
  },
  {
    setup: 'Que fait un squelette quand il reçoit une mauvaise nouvelle ?',
    punchline: 'Il n’en a rien dans le ventre !',
    note: 'Anatomie minimaliste.',
  },
  {
    setup: 'Quel est le point commun entre un mauvais médecin et une mauvaise blague ?',
    punchline: 'Quand c’est raté, personne n’en sort vivant dans la pièce !',
    note: 'Humour de salle de garde.',
  },
  {
    setup: 'Pourquoi les croque-morts ont-ils toujours un moral d’acier ?',
    punchline: 'Parce qu’ils sont certains de ne jamais manquer de clients !',
    note: 'Le seul marché à 100 % de pénétration.',
  },
  {
    setup: 'Que répond un pessimiste quand on lui souhaite « Bon courage pour aujourd’hui » ?',
    punchline: '« Merci, je vais le garder pour quand ça ira encore plus mal demain »',
    note: 'Gestion prudente des réserves émotionnelles.',
  },
  {
    setup: 'Pourquoi ne faut-il jamais confier un secret à un corbillard ?',
    punchline: 'Parce qu’il finit toujours par le transporter six pieds sous terre !',
    note: 'Discrétion définitive.',
  },
  {
    setup: 'Quelle est la meilleure façon de doubler la valeur de son vieux frigo vide ?',
    punchline: 'Mettre un billet de 20 euros dedans !',
    note: 'Économie de fin de mois.',
  },
  {
    setup: 'Pourquoi le réveil du lundi matin devrait-il être classé comme arme blanche ?',
    punchline: 'Parce qu’il tue tes rêves à bout portant à 6h45 !',
    note: 'Légitime défense du sommeil.',
  },
  {
    setup: 'Que dit un banquier avant de rejeter un prêt immobilier ?',
    punchline: '« Nous sommes très optimistes… surtout pour notre propre commission »',
    note: 'Chaleur humaine bancaire.',
  },
  {
    setup: 'Quelle est la vraie fonction du bouton « Fermer les portes » dans un ascenseur ?',
    punchline: 'Donner un faux sentiment de contrôle à des gens pressés qui ignorent l’inéluctable !',
    note: 'Expérience placebo verticale.',
  },
  {
    setup: 'Pourquoi dit-on que la foudre ne frappe jamais deux fois au même endroit ?',
    punchline: 'Parce qu’après le premier coup, il ne reste plus grand-chose à viser !',
    note: 'Efficacité météorologique.',
  },
  {
    setup: 'Quel est le seul avantage d’avoir une mémoire de poisson rouge lors d’un dîner raté ?',
    punchline: 'Tu peux te resservir deux fois en oubliant que c’était infect !',
    note: 'L’oubli est un don.',
  },
  {
    setup: 'Que fait un avocat quand il se réveille dans un cercueil fermé ?',
    punchline: 'Il demande immédiatement à faire appel du jugement dernier !',
    note: 'Procédure d’urgence.',
  },
  {
    setup: 'Pourquoi la facture du garagiste ressemble-t-elle à un film d’horreur ?',
    punchline: 'Tu entends un bruit bizarre, tu ouvres la porte et tu finis en larmes sans un sou !',
    note: '« Juste une petite vidange » — dernier mot célèbre.',
  },
  {
    setup: 'Quelle est la différence entre un château hanté et mon compte en banque ?',
    punchline: 'Dans le château hanté, au moins il y a parfois un vieux trésor caché !',
    note: 'Découvert paranormal.',
  },
  {
    setup: 'Que dit un logiciel de GPS sarcastique quand tu rates encore la sortie d’autoroute ?',
    punchline: '« Recalcul de l’itinéraire… comme tous tes choix de vie depuis 2018 »',
    note: 'Navigation existentielle.',
  },
  {
    setup: 'Pourquoi un parachutiste n’a-t-il jamais peur de se tromper deux fois dans sa carrière ?',
    punchline: 'Parce que la seconde erreur ne figure dans aucun CV !',
    note: 'Fiabilité statistique à sens unique.',
  },
  {
    setup: 'Comment reconnaît-on un médecin fatigué après une garde de 36 heures ?',
    punchline: 'Il tente de taper ton code de carte bleue sur le stéthoscope !',
    note: 'Urgence caféine niveau critique.',
  },
  {
    setup: 'Quel est le point commun entre une diète stricte et un séjour dans un donjon ?',
    punchline: 'De l’eau tiède, des regards tristes et l’espoir que quelqu’un passe avec une pizza !',
    note: 'Souffrance volontaire.',
  },
  {
    setup: 'Pourquoi les tortues vivent-elles plus de 150 ans ?',
    punchline: 'Parce qu’elles ne lisent jamais les commentaires sur les réseaux sociaux !',
    note: 'Sérénité blindée.',
  },
  {
    setup: 'Que répond ton ordinateur quand tu cliques sur « Sauvegarder » juste avant la coupure de courant ?',
    punchline: '« Trop tard, fallait appuyer sur Ctrl+S il y a quatre heures, champion ! »',
    note: 'Tragédie numérique en un acte.',
  },
  {
    setup: 'Quelle est la définition cynique d’un « appartement cosy et atypique » en annonce immobilière ?',
    punchline: '9 m² sous les toits où tu peux cuisiner des pâtes tout en prenant ta douche !',
    note: 'Optimisation extrême du loyer.',
  },
  {
    setup: 'Pourquoi un vampire déteste-t-il les repas d’entreprise au buffet froid ?',
    punchline: 'Parce que tout le monde lui demande s’il aime la sauce à l’ail maison !',
    note: 'Intolérance mortelle.',
  },
  {
    setup: 'Quel est le vrai nom du « bouton Snooze » sur un réveil ?',
    punchline: 'Le simulateur d’espoir de 9 minutes avant la trahison finale !',
    note: 'Procrastination matinale.',
  },
  {
    setup: 'Que dit la faucheuse quand elle part en vacances à la Côte belge ?',
    punchline: '« Ouf, il pleut encore, je vais rester lire sous ma capuche ! »',
    note: 'Repos mérité.',
  },
  {
    setup: 'Pourquoi les plantes vertes meurent-elles toujours chez les gens stressés ?',
    punchline: 'Elles préfèrent partir dignement plutôt que d’écouter encore un appel Teams !',
    note: 'Démission chlorophyllienne.',
  },
  {
    setup: 'Comment appelle-t-on le moment précis entre la chute d’un smartphone et son impact sur le carrelage ?',
    punchline: 'Une demi-seconde de prière universelle toutes religions confondues !',
    note: 'La loi de la tartine beurrée face vitre.',
  },
  {
    setup: 'Pourquoi les statues grecques n’ont-elles souvent plus de bras ?',
    punchline: 'Elles ont probablement essayé d’assembler un meuble suédois sans notice !',
    note: 'Archéologie du bricolage.',
  },
  {
    setup: 'Quelle est la différence entre un optimiste au casino et un philosophe ?',
    punchline: 'Le philosophe sait déjà qu’il va rentrer à pied avant même d’entrer !',
    note: 'Sagesse de fin de soirée.',
  },
  {
    setup: 'Que te répond le service client après 42 minutes de musique d’attente insupportable ?',
    punchline: '« Tous nos conseillers sont occupés, merci de rappeler plus tard » — bip !',
    note: 'Torture musicale légale.',
  },
  {
    setup: 'Pourquoi un squelette n’entre-t-il jamais dans un bar pour se battre ?',
    punchline: 'Il n’a tout simplement pas les tripes !',
    note: 'Pacifisme osseux.',
  },
  {
    setup: 'Quel est le seul moment où tout le monde devient soudain athlète olympique ?',
    punchline: 'Quand un guêpe tourne autour du verre de bière en terrasse !',
    note: 'Sprint synchronisé.',
  },
  {
    setup: 'Pourquoi la mort est-elle le meilleur thérapeute du dos selon les cyniques ?',
    punchline: 'Parce qu’après, tu es enfin parfaitement allongé sans jamais te relever trop vite !',
    note: 'Posture irréprochable.',
  },
  {
    setup: 'Que répond un imprimeur de bureau quand tu as une urgence absolue à 17h58 ?',
    punchline: '« Bourrage papier imaginaire dans un bac qui n’existe même pas ! »',
    note: 'Elle sent la peur.',
  },
  {
    setup: 'Pourquoi les chats te fixent-ils dans le noir depuis le haut de l’armoire ?',
    punchline: 'Ils vérifient simplement si tu as déjà rédigé le transfert des croquettes dans ton testament !',
    note: 'Planification féline.',
  },
  {
    setup: 'Quel est le vrai secret des gens qui disent « l’argent ne fait pas le bonheur » ?',
    punchline: 'Ils vérifient quand même que leur virement est bien arrivé avant de le répéter !',
    note: 'Philosophie confortable.',
  },
  {
    setup: 'Comment sait-on que la batterie de ta voiture va lâcher ?',
    punchline: 'Elle attend précisément que tu sois garé sous une pluie battante loin de chez toi sans réseau !',
    note: 'Savoir-vivre mécanique.',
  },
  {
    setup: 'Pourquoi un zombie ne mange-t-il jamais de politiciens corrompus ?',
    punchline: 'Parce qu’il cherche avant tout de la matière grise !',
    note: 'Régime strict.',
  },
  {
    setup: 'Que dit ton dos le matin quand tu as dépassé les 35 ans ?',
    punchline: '« Tu as dormi 3 millimètres de travers, tu vas payer pendant quatre jours ! »',
    note: 'Avertissement vertébral.',
  },
  {
    setup: 'Quelle est la meilleure preuve que les dinosaures n’avaient pas d’assurance vie ?',
    punchline: 'La clause « impact d’astéroïde géant » n’était pas couverte !',
    note: 'Petites lignes du contrat.',
  },
];

interface DarkFact {
  trueStmt: string;
  falseStmt: string;
  explanation: string;
  difficulty?: 'facile' | 'moyen' | 'difficile';
}

const DARK_HISTORY_FACTS: DarkFact[] = [
  {
    trueStmt:
      'En 1871, l’avocat Clement Vallandigham s’est mortellement blessé en plein tribunal en mimant comment la victime se serait tiré dessus par accident',
    falseStmt:
      'En 1871, un juge londonien a condamné un chandelier en bronze à trois mois de cachot pour avoir brûlé sa perruque',
    explanation: 'Son client fut acquitté mais Vallandigham succomba à sa propre démonstration.',
  },
  {
    trueStmt:
      'En 1814, l’explosion d’une cuve géante à Londres a provoqué une vague mortelle de 1,4 million de litres de bière dans la rue',
    falseStmt:
      'En 1814, une rivière de mayonnaise industrielle a bloqué le port d’Anvers pendant dix-neuf jours',
    explanation: 'Le « London Beer Flood » détruisit deux maisons dans le quartier de St Giles.',
  },
  {
    trueStmt:
      'En 1912, le tailleur Franz Reichelt a sauté du 1er étage de la tour Eiffel pour tester son manteau-parachute maison et n’a pas survécu',
    falseStmt:
      'En 1912, un inventeur belge a traversé la Manche dans une baignoire en fonte propulsée par des feux d’artifice',
    explanation: 'Son saut tragique fut même filmé par les actualités Pathé de l’époque.',
  },
  {
    trueStmt:
      'Au XIXe siècle, on fabriquait des « cercueils de sécurité » munis d’une cloche au cas où un mort apparent se réveillerait sous terre',
    falseStmt:
      'Au XIXe siècle, la loi obligeait les cimetières à installer des distributeurs d’eau chaude pour réchauffer les statues',
    explanation: 'La taphophobie (peur d’être enterré vivant) inspirait des brevets incroyables.',
  },
  {
    trueStmt:
      'En 1567, le bourgmestre autrichien Hans Steininger aurait trébuché sur sa propre barbe de 1,40 m lors d’un incendie et s’est rompu le cou',
    falseStmt:
      'En 1567, un duc espagnol est décédé après avoir voulu battre le record du monde de sieste debout sur une échasse',
    explanation: 'Sa barbe est toujours exposée au musée de Braunau am Inn.',
  },
  {
    trueStmt:
      'Au XVIe siècle, des procès d’animaux jugeaient réellement cochons, charançons ou rats devant un tribunal avec avocat commis d’office',
    falseStmt:
      'Au XVIe siècle, les escargots de Bourgogne devaient obtenir un passeport tamponné avant de traverser une route royale',
    explanation: 'Des archives judiciaires européennes attestent de centaines de procès contre des animaux.',
  },
  {
    trueStmt:
      'En 1518 à Strasbourg, une « épidémie de danse » a poussé des centaines d’habitants à danser sans arrêt pendant des semaines jusqu’à l’épuisement',
    falseStmt:
      'En 1518 à Strasbourg, toute la population a perdu l’usage de la voyelle E pendant quarante jours après une éclipse',
    explanation: 'La manie dansante de 1518 reste l’un des phénomènes collectifs les plus étranges d’Europe.',
  },
  {
    trueStmt:
      'En 1919 à Boston, une cuve de mélasse géante a explosé, lançant une vague sucrée à 56 km/h qui a fait 21 victimes',
    falseStmt:
      'En 1919 à Boston, 40 tonnes de fromage râpé se sont solidifiées sur un pont, le faisant tourner en toupie',
    explanation: 'Le « Great Molasses Flood » montre que même la mélasse chaude peut être mortelle.',
  },
  {
    trueStmt:
      'Le médecin médiéval utilisait parfois des saignées ou du mercure comme « remède miracle », aggravant souvent les malades au lieu de les guérir',
    falseStmt:
      'Les médecins médiévaux prescrivaient officiellement trois sauts en arrière dans une rivière gelée pour réparer un bras cassé',
    explanation: 'Pendant des siècles, la théorie des humeurs a justifié la saignée pour presque tout.',
  },
  {
    trueStmt:
      'En Angleterre victorienne, certaines familles faisaient poser leurs défunts sur des photos souvenirs comme s’ils étaient encore vivants',
    falseStmt:
      'En Angleterre victorienne, la reine obligeait tous les portraits peints à inclure un pigeon noir dans le coin droit',
    explanation: 'La photographie « post-mortem » était courante quand les clichés coûtaient une fortune.',
  },
  {
    trueStmt:
      'Selon les récits antiques, le philosophe Chrysippe de Soles serait mort d’un fou rire incontrôlable après avoir vu un âne manger des figues',
    falseStmt:
      'Selon les récits antiques, Socrate a inventé le premier tabouret à ressort pour réveiller ses élèves endormis',
    explanation: 'Il aurait demandé du vin pur pour l’âne et succombé à force de rire !',
  },
  {
    trueStmt:
      'À l’époque romaine, des gladiateurs vaincus buvaient parfois des cendres ou achetaient la sueur de champions vendue en fiole comme porte-bonheur',
    falseStmt:
      'À l’époque romaine, les perdants du Colisée devaient animer le banquet du vainqueur déguisés en amphores',
    explanation: 'Pline l’Ancien mentionne ces étranges croyances autour des arènes romaines.',
  },
  {
    trueStmt:
      'En 1789, le Dr Joseph-Ignace Guillotin n’a pas inventé la guillotine : il a plaidé pour une exécution mécanique jugée plus égalitaire et rapide',
    falseStmt:
      'En 1789, Guillotin a dessiné sa machine uniquement pour couper les pains rassis dans les hôpitaux parisiens',
    explanation: 'Le mécanisme fut mis au point par le chirurgien Antoine Louis et le facteur de clavecins Tobias Schmidt.',
  },
  {
    trueStmt:
      'En 1687, le compositeur Jean-Baptiste Lully s’est blessé le pied avec son lourd bâton de direction de chœur, causant une gangrène fatale',
    falseStmt:
      'En 1687, Lully a perdu la vie après qu’un clavecin en chêne massif soit tombé du balcon sur sa perruque',
    explanation: 'À l’époque, on battait la mesure en frappant le sol avec une lourde canne !',
  },
  {
    trueStmt:
      'Les « résurrectionnistes » du XVIIIe siècle déterraient discrètement des corps la nuit pour les vendre aux facultés d’anatomie',
    falseStmt:
      'Les « résurrectionnistes » du XVIIIe siècle vendaient des réveils mécaniques destinés à réveiller les momies égyptiennes',
    explanation: 'Avant le Anatomy Act de 1832, la pénurie légale de corps alimentait un vrai trafic nocturne.',
  },
  {
    trueStmt:
      'Au début du XXe siècle, du radium radioactif était vendu dans des crèmes de beauté et des boissons tonifiantes « pour avoir bonne mine »',
    falseStmt:
      'Au début du XXe siècle, les pharmacies vendaient de la poussière d’astéroïde importée du pôle Sud pour soigner la toux',
    explanation: 'L’eau radioactive « Radithor » causa notamment la mort célèbre du sportif Eben Byers en 1932.',
  },
  {
    trueStmt:
      'En 1974, un avocat du nom de Garry Hoy s’est tué au 24e étage à Toronto en voulant prouver à des stagiaires que les vitres étaient incassables',
    falseStmt:
      'En 1974, un architecte canadien a construit un gratte-ciel sans aucune porte de sortie par oubli sur le plan',
    explanation: 'C’est en 1993 à Toronto que Garry Hoy heurta la vitre : elle ne cassa pas, mais le châssis sortit du cadre.',
    difficulty: 'difficile',
  },
  {
    trueStmt:
      'En 1923, le jockey Frank Hayes a remporté une course hippique à New York alors qu’il avait fait une crise cardiaque fatale en pleine course',
    falseStmt:
      'En 1923, un cheval de course new-yorkais a été élu conseiller municipal avec 84 % des suffrages',
    explanation: 'Son cheval Sweet Kiss franchit la ligne en tête et Frank Hayes resta en selle jusqu’à l’arrivée !',
  },
  {
    trueStmt:
      'Sous l’Empire romain, l’urine humaine vieillie était collectée dans des jarres publiques pour blanchir les toges en raison de son ammoniaque',
    falseStmt:
      'Sous l’Empire romain, les sénateurs payaient un impôt en fonction du poids exact de leurs sandales en cuir',
    explanation: 'L’empereur Vespasien taxa même ces urinoirs publics — d’où l’expression « l’argent n’a pas d’odeur » !',
  },
  {
    trueStmt:
      'En 1937, le magicien Arnold De Biere est décédé sur scène juste avant de faire le tour où il devait « mourir » puis ressusciter',
    falseStmt:
      'En 1937, un prestidigitateur parisien a fait disparaître son propre chapeau et ne l’a jamais retrouvé malgré trois procès',
    explanation: 'Le public crut d’abord à une mise en scène tellement le timing était macabre.',
  },
];

interface DarkQuote {
  authorOrRole: string;
  quote: string;
  meaning: string;
}

const DARK_QUOTES: DarkQuote[] = [
  {
    authorOrRole: 'Epitaphe de Spike Milligan',
    quote: '« Je vous avais bien dit que j’étais malade »',
    meaning: 'L’ultime façon d’avoir le dernier mot face à son médecin.',
  },
  {
    authorOrRole: 'Loi de Murphy (version bar)',
    quote: '« Si quelque chose peut mal tourner, ça arrivera pile quand tu n’as plus de batterie »',
    meaning: 'Fatalisme technologique garanti.',
  },
  {
    authorOrRole: 'Règle de la tartine beurrée',
    quote: '« Une tartine tombe toujours du côté du beurre, proportionnellement au prix du tapis »',
    meaning: 'Gravité sélective.',
  },
  {
    authorOrRole: 'Devise du lundi matin',
    quote: '« Le week-end dure 48 heures mais ressemble à une pub qu’on ne peut pas passer »',
    meaning: 'Relativité temporelle cruelle.',
  },
  {
    authorOrRole: 'Sagesse de salle d’attente',
    quote: '« Quand le dentiste dit “petite piqûre”, prépare ton testament »',
    meaning: 'Euphémisme médical universel.',
  },
  {
    authorOrRole: 'Manuel du bricoleur du dimanche',
    quote: '« S’il reste trois vis après le montage, c’est que tu viens d’améliorer le modèle »',
    meaning: 'Optimisation involontaire.',
  },
  {
    authorOrRole: 'Cynisme immobilier',
    quote: '« “Quartier animé et plein de charme” = sirènes à 3h du matin et escalier sans lumière »',
    meaning: 'Traduction officielle d’agence.',
  },
  {
    authorOrRole: 'Humour de testament',
    quote: '« Je lègue toutes mes dettes à celui qui a souri en dernier à mon enterrement »',
    meaning: 'Générosité posthume.',
  },
  {
    authorOrRole: 'Manuel du vol low-cost',
    quote: '« Ton bagage cabine dépasse de 2 mm : merci de vendre un rein au comptoir »',
    meaning: 'Tarification dynamique aérienne.',
  },
  {
    authorOrRole: 'Règle de l’imprimante de bureau',
    quote: '« Pas d’encre cyan : impossible d’imprimer ce document en noir et blanc »',
    meaning: 'Rançon industrielle assumée.',
  },
  {
    authorOrRole: 'Proverbe de fin de mois',
    quote: '« Il reste encore beaucoup trop de mois à la fin de mon salaire »',
    meaning: 'Mathématiques douloureuses.',
  },
  {
    authorOrRole: 'Philosophie du squelette',
    quote: '« À l’intérieur, on est tous déjà prêts pour Halloween sans même acheter de déguisement »',
    meaning: 'Égalité osseuse absolue.',
  },
  {
    authorOrRole: 'Manuel du patient inquiet',
    quote: '« Chercher un petit mal de tête sur Internet : diagnostic final entre 4 et 7 minutes restantes »',
    meaning: 'Docteur Web ne fait jamais dans la nuance.',
  },
  {
    authorOrRole: 'Règle du parapluie',
    quote: '« Si tu le prends, grand soleil ; si tu l’oublies, déluge biblique à la sortie du métro »',
    meaning: 'Météo personnalisée.',
  },
  {
    authorOrRole: 'Humour de réunion',
    quote: '« Ce projet est très prioritaire… c’est pour ça qu’on en reparlera dans six mois »',
    meaning: 'Enterrement corporate de première classe.',
  },
  {
    authorOrRole: 'Maxime du grille-pain',
    quote: '« Blanc pâle à 2, charbon toxique à 2,5 : aucun niveau intermédiaire n’existe »',
    meaning: 'Binaire impitoyable.',
  },
  {
    authorOrRole: 'Sagesse de l’héritage',
    quote: '« On ne connaît jamais vraiment sa famille tant qu’on n’a pas partagé une vieille commode »',
    meaning: 'Diplomatie de grenier.',
  },
  {
    authorOrRole: 'Règle de la file d’attente',
    quote: '« Quelle que soit la caisse que tu choisis, celle d’à côté avancera deux fois plus vite »',
    meaning: 'Loi fondamentale du supermarché.',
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

  // 1. Complete the dark punchline (~750 questions)
  const seenSetup = new Set<string>();
  let cSetup = 0;
  let guard = 0;
  while (cSetup < 750 && guard < 25000) {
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
      difficulty: target.difficulty ?? 'facile',
      prompt: target.setup,
      options: opts,
      correctIndex: 0,
      punchline: `${target.punchline} (${target.note})`,
    });
  }

  // 2. Match setup from punchline (~650 questions)
  const seenRev = new Set<string>();
  let cRev = 0;
  guard = 0;
  while (cRev < 650 && guard < 25000) {
    guard++;
    const tIdx = Math.floor(rng() * DARK_PAIRS.length);
    const target = DARK_PAIRS[tIdx];
    const others = pickDistinctIndices(rng, DARK_PAIRS.length, 3, tIdx);
    if (others.length < 3) continue;
    const opts: [string, string, string, string] = [
      target.setup,
      DARK_PAIRS[others[0]].setup,
      DARK_PAIRS[others[1]].setup,
      DARK_PAIRS[others[2]].setup,
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${tIdx}|${others.slice().sort().join(',')}`;
    if (seenRev.has(key)) continue;
    seenRev.add(key);
    cRev++;
    out.push({
      id: `noir-rev-${seq++}`,
      category: 'humour_noir',
      subType: 'noir-reverse',
      theme: 'Humour noir · Retrouve la question !',
      difficulty: 'moyen',
      prompt: `Quelle question cynique appelle la chute : « ${target.punchline} » ?`,
      options: opts,
      correctIndex: 0,
      punchline: `${target.setup} → ${target.punchline}`,
    });
  }

  // 3. Pair matching (~750 questions)
  const seenPair = new Set<string>();
  let cPair = 0;
  guard = 0;
  while (cPair < 750 && guard < 30000) {
    guard++;
    const idx = pickDistinctIndices(rng, DARK_PAIRS.length, 4);
    if (idx.length < 4) continue;
    const key = idx.slice().sort().join(',');
    if (seenPair.has(key)) continue;
    const d0 = DARK_PAIRS[idx[0]];
    const d1 = DARK_PAIRS[idx[1]];
    const d2 = DARK_PAIRS[idx[2]];
    const d3 = DARK_PAIRS[idx[3]];
    const opts: [string, string, string, string] = [
      `${d0.setup} → ${d0.punchline}`,
      `${d1.setup} → ${d2.punchline}`,
      `${d2.setup} → ${d3.punchline}`,
      `${d3.setup} → ${d1.punchline}`,
    ];
    if (new Set(opts).size !== 4) continue;
    seenPair.add(key);
    cPair++;
    out.push({
      id: `noir-pair-${seq++}`,
      category: 'humour_noir',
      subType: 'noir-pair',
      theme: 'Humour noir · Vrai duo ?',
      difficulty: 'moyen',
      prompt:
        'Quelle paire « Situation → Chute grinçante » correspond à une VRAIE vanne d’humour noir (les 3 autres mélangent deux blagues) ?',
      options: opts,
      correctIndex: 0,
      punchline: `${d0.setup} → ${d0.punchline}`,
    });
  }

  // 4. Find the TRUE dark historical fact among 3 fabrications (~750 questions)
  const seenTrue = new Set<string>();
  let cTrue = 0;
  guard = 0;
  while (cTrue < 750 && guard < 25000) {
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
      theme: 'Histoire sombre & Faits macabres véridiques',
      difficulty: target.difficulty ?? 'moyen',
      prompt:
        'Lequel de ces 4 faits historiques macabres ou absurdes s’est VRAIMENT produit ?',
      options: opts,
      correctIndex: 0,
      punchline: target.explanation,
    });
  }

  // 5. Find the FAKE dark historical story among 3 true ones (~500 questions)
  const seenFalse = new Set<string>();
  let cFalse = 0;
  guard = 0;
  while (cFalse < 500 && guard < 25000) {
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
      prompt:
        'Parmi ces 4 récits improbables et noirs, lequel est une PURE INTOX inventée ?',
      options: opts,
      correctIndex: 0,
      punchline: `Celle-ci est fausse ! En revanche, l’anecdote voisine réelle : ${target.explanation}`,
    });
  }

  // 6. Cynical quotes & Murphy's laws (~450 questions)
  const seenQuote = new Set<string>();
  let cQuote = 0;
  guard = 0;
  while (cQuote < 450 && guard < 20000) {
    guard++;
    const tIdx = Math.floor(rng() * DARK_QUOTES.length);
    const others = pickDistinctIndices(rng, DARK_QUOTES.length, 3, tIdx);
    if (others.length < 3) continue;
    const target = DARK_QUOTES[tIdx];
    const opts: [string, string, string, string] = [
      target.quote,
      DARK_QUOTES[others[0]].quote,
      DARK_QUOTES[others[1]].quote,
      DARK_QUOTES[others[2]].quote,
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${tIdx}|${others.slice().sort().join(',')}`;
    if (seenQuote.has(key)) continue;
    seenQuote.add(key);
    cQuote++;
    out.push({
      id: `noir-quote-${seq++}`,
      category: 'humour_noir',
      subType: 'noir-citation',
      theme: 'Lois de Murphy & Citations grinçantes',
      difficulty: 'facile',
      prompt: `Quelle phrase cynique correspond à : « ${target.authorOrRole} » ?`,
      options: opts,
      correctIndex: 0,
      punchline: `${target.quote} — ${target.meaning}`,
    });
  }

  return out;
}
