import type { Question } from '../types';

type CuratedWtfItem = Omit<Question, 'id' | 'category'>;

const CURATED_WTF_QUESTIONS: CuratedWtfItem[] = [
  {
    subType: 'wtf-langue',
    theme: 'Paradoxes de la langue française',
    difficulty: 'facile',
    prompt: 'Pourquoi « hibou » commence-t-il par un « h » si c’est pour ne jamais l’entendre ?',
    options: [
      'C’est un h aspiré venu du hululement (« hub- ») qui bloque la liaison (« des hiboux »)',
      'Parce que les moines belges ajoutaient un h devant chaque oiseau de nuit',
      'Pour éviter qu’il ne rime avec « boue » dans les poèmes classiques',
      'Parce qu’on le prononçait « khibou » jusqu’à la Révolution française',
    ],
    correctIndex: 0,
    punchline:
      'Le « h » de hibou est un h aspiré onomatopéique : il empêche de dire « des z-hiboux » !',
  },
  {
    subType: 'wtf-langue',
    theme: 'Paradoxes de la langue française',
    difficulty: 'facile',
    prompt: 'Pourquoi le mot « abrégé » est-il plus long que le mot « court » ?',
    options: [
      'Il vient du latin « abbreviare » (ad + brevis) qui ajoute préfixe et suffixe sans copier la taille du mot',
      'Parce que l’Académie française l’a allongé au XVIIe siècle pour punir les paresseux',
      'Parce qu’il fallait assez de lettres pour tenir sur les couvertures des vieux livres',
      'C’est une erreur d’imprimerie de Gutenberg entre « brévé » et « abrégé »',
    ],
    correctIndex: 0,
    punchline:
      'Les mots ne ressemblent pas à ce qu’ils décrivent : « minuscule » a d’ailleurs plus de lettres que « géant » !',
  },
  {
    subType: 'wtf-langue',
    theme: 'Paradoxes de la langue française',
    difficulty: 'moyen',
    prompt:
      'Pourquoi la peur des longs mots s’appelle-t-elle « hippopotomonstrosesquippedaliophobie » (36 lettres) ?',
    options: [
      'C’est un trait d’humour volontaire de linguistes qui ont collé « hippopotame » et « monstre » devant sesquipédalien',
      'C’était le vrai nom du médecin grec qui a découvert cette phobie à Athènes',
      'Parce que les dictionnaires facturent les mots médicaux au nombre de syllabes',
      'Il faut la lire à voix haute sans respirer pour guérir le patient d’un coup',
    ],
    correctIndex: 0,
    punchline:
      'Un pur troll de linguistes : « sesquipédalien » voulait déjà dire « long d’un pied et demi » chez le poète Horace !',
  },
  {
    subType: 'wtf-langue',
    theme: 'Paradoxes de la langue française',
    difficulty: 'moyen',
    prompt:
      'Pourquoi les mots « zozotement » et « sigmatisme » sont-ils si durs à dire quand on zozote ?',
    options: [
      '« Zozoter » imite le défaut phonétique et « sigmatisme » vient du grec « sigma » (la lettre S)',
      'Parce que les orthophonistes voulaient un mot-test rapide à l’oral',
      'C’est un nom inventé par Molière pour piéger un acteur dans Le Bourgeois gentilhomme',
      'Parce que la lettre Z était interdite en début de mot avant 1850',
    ],
    correctIndex: 0,
    punchline:
      'Double peine verbale : le mot décrit précisément la lettre qu’il t’oblige à prononcer !',
  },
  {
    subType: 'wtf-langue',
    theme: 'Paradoxes de la langue française',
    difficulty: 'facile',
    prompt:
      'Pourquoi « dyslexique » s’écrit-il avec un « y », un « x » et des pièges pour ceux qui ont du mal avec les mots ?',
    options: [
      'Il associe le grec « dys- » (difficulté) et « lexis » (mot), créant une ironie étymologique involontaire',
      'Pour tester directement si un élève repère le « y » caché dans la phrase',
      'Parce que la lettre « i » était déjà prise par le mot « disloquée »',
      'C’est un mot anglais emprunté au vocabulaire des imprimeurs londoniens',
    ],
    correctIndex: 0,
    punchline:
      'Entre dyslexie, dysorthographie et bégaiement, les troubles du langage ont les noms les plus vaches possibles !',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Mystères du quotidien & Animaux',
    difficulty: 'facile',
    prompt: 'Pourquoi les girafes ont-elles un si long cou (tout en gardant seulement 7 vertèbres comme nous) ?',
    options: [
      'Pour brouter les cimes des acacias et impressionner les femelles lors des combats de cou entre mâles',
      'Pour garder la tête au sec pendant la saison des pluies en Afrique centrale',
      'Parce que leurs poumons descendent jusque dans les oreilles',
      'Pour pouvoir boire directement debout sans jamais écarter les pattes',
    ],
    correctIndex: 0,
    punchline:
      'Incroyable mais vrai : une girafe possède exactement 7 vertèbres cervicales, comme toi… mais chacune mesure jusqu’à 25 cm !',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Mystères du quotidien',
    difficulty: 'facile',
    prompt:
      'Si un pull en laine rétrécit au lavage, pourquoi les moutons ne rétrécissent-ils pas sous la pluie ?',
    options: [
      'Leur toison est protégée par la lanoline imperméable et la pluie est froide sans essorage en tambour',
      'Parce que les moutons gonflent d’air chaud dès qu’ils sentent l’orage arriver',
      'Parce que la laine vivante rétrécit uniquement quand elle touche du savon de Marseille',
      'Les moutons rétrécissent bien de 10 % chaque hiver puis regonflent au printemps',
    ],
    correctIndex: 0,
    punchline:
      'Sans eau chaude ni brassage mécanique pour feutrer les écailles de la fibre, la lanoline garde le mouton au chaud et à la bonne taille !',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Histoire & Logique du quotidien',
    difficulty: 'moyen',
    prompt: 'Pourquoi roule-t-on à droite sur la route en Belgique et dans la plupart des pays ?',
    options: [
      'Napoléon a imposé la droite en Europe (cochers assis à gauche, fouet à droite) contre l’ancien usage médiéval',
      'Parce que les voitures américaines de 1908 avaient toutes le volant bloqué à gauche',
      'Pour éviter que les cyclistes ne croisent les piétons côté soleil',
      'C’est une décision de l’Union européenne votée à Bruxelles en 1958',
    ],
    correctIndex: 0,
    punchline:
      'Au Moyen Âge, on tenait plutôt la gauche à cheval pour dégainer l’épée de la main droite ; Napoléon a renversé la norme sur le continent !',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Histoire & Architecture WTF',
    difficulty: 'moyen',
    prompt:
      'Pourquoi les escaliers des châteaux forts sont-ils étroits, en colimaçon horaire et aux marches parfois inégales ?',
    options: [
      'Pour faire trébucher les assaillants et bloquer leur bras droit armé d’une épée contre le pilier central',
      'Parce que les tailleurs de pierre travaillaient sans mètre ruban au Moyen Âge',
      'Pour empêcher les chevaux du seigneur de monter dormir à l’étage',
      'Pour faire économiser du chauffage en hiver dans les tours rondes',
    ],
    correctIndex: 0,
    punchline:
      'Le défenseur en haut gardait le bras droit libre pour frapper, alors que l’attaquant droitier tapait son épée dans le mur central !',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Histoire & Architecture WTF',
    difficulty: 'facile',
    prompt: 'Pourquoi les meurtrières des châteaux forts sont-elles si longues et ultra-fines ?',
    options: [
      'Pour laisser tirer un archer depuis l’intérieur avec un grand angle tout en bloquant les flèches ennemies',
      'Pour servir de boîtes aux lettres géantes aux messagers à cheval',
      'Pour laisser passer uniquement les chats qui chassaient les souris du donjon',
      'Parce que les vitres larges coûtaient trop cher avant l’invention du plastique',
    ],
    correctIndex: 0,
    punchline:
      'Étroites dehors, très évasées dedans : maximum de champ de tir pour le garde, quasi zéro cible pour l’ennemi !',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Mystères du quotidien',
    difficulty: 'facile',
    prompt: 'Pourquoi existe-t-il encore le changement d’heure été / hiver ?',
    options: [
      'Instauré après le choc pétrolier des années 1970 pour profiter du jour le soir et économiser l’éclairage',
      'Pour laisser une heure de sommeil bonus aux vaches laitières en octobre',
      'Parce que la rotation de la Terre ralentit de 60 minutes chaque semestre',
      'Pour synchroniser nos montres avec les satellites GPS américains',
    ],
    correctIndex: 0,
    punchline:
      'Avec les ampoules LED modernes, l’économie d’énergie est devenue minuscule — mais tout le monde continue à dérégler son four deux fois par an !',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Mystères du quotidien & Animaux',
    difficulty: 'facile',
    prompt: 'Pourquoi les poules n’ont-elles pas de bras ?',
    options: [
      'Chez les oiseaux, issus des dinosaures à plumes, les membres antérieurs ont évolué en ailes',
      'Parce qu’elles s’en servaient trop pour tricher au poker de ferme',
      'Parce que leurs œufs n’auraient plus la place de passer sous leur plumage',
      'Elles en ont deux minuscules cachés sous le bec qui sortent la nuit',
    ],
    correctIndex: 0,
    punchline:
      'Une poule a bien les mêmes os que ton bras (humérus, radius, cubitus)… transformés en aile de poulet panée !',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Histoire & Animaux disparus',
    difficulty: 'facile',
    prompt: 'Pourquoi les dodos de l’île Maurice ont-ils complètement disparu en moins d’un siècle ?',
    options: [
      'Sans prédateur naturel, ils ne fuyaient pas les marins et leurs œufs au sol ont été dévorés par les rats et cochons importés',
      'Une éruption volcanique géante a fait disparaître l’île Maurice en 1702',
      'Ils ont tous essayé de migrer à la nage vers la Belgique en plein hiver',
      'Ils étaient allergiques aux noix de coco tombées des palmiers',
    ],
    correctIndex: 0,
    punchline:
      'Zéro peur de l’homme + un nid posé par terre + rats, chiens et cochons arrivés par bateau : le pauvre dodo n’avait aucune chance !',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Mystères du quotidien',
    difficulty: 'moyen',
    prompt: 'Pourquoi nos doigts fripent-ils dans le bain ou sous la douche prolongée ?',
    options: [
      'Le système nerveux resserre les vaisseaux sanguins pour créer des rainures anti-dérapantes sous l’eau',
      'La peau boit deux litres d’eau tiède comme une éponge de cuisine',
      'C’est une réaction allergique bénigne au calcaire du robinet',
      'Pour signaler qu’il est temps d’éteindre le chauffe-eau',
    ],
    correctIndex: 0,
    punchline:
      'C’est un super-pouvoir d’évolution : des doigts ridés attrapent des objets mouillés beaucoup plus efficacement, comme des pneus pluie !',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Mystères du quotidien',
    difficulty: 'facile',
    prompt: 'Pourquoi la pizza est-elle ronde, livrée dans une boîte carrée, et mangée en triangles ?',
    options: [
      'La pâte étalée tourne rond, le carton carré se plie en 2 secondes et le triangle permet une part égale avec croûte',
      'Une loi italienne de 1889 interdit formellement les cartons ronds',
      'Pour rappeler les trois formes géométriques apprises à l’école primaire',
      'Pour laisser de la place aux quatre coins pour ranger la moutarde',
    ],
    correctIndex: 0,
    punchline:
      'En plus, les coins vides de la boîte carrée servent exactement à glisser les doigts pour soulever la part chaude !',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Mystères du quotidien',
    difficulty: 'moyen',
    prompt: 'Pourquoi les touches d’un clavier ne sont-elles pas rangées dans l’ordre A-B-C-D ?',
    options: [
      'Pour espacer les lettres fréquentes afin d’éviter que les tiges des vieilles machines à écrire ne s’emmêlent',
      'Pour que les espions ennemis ne puissent pas lire par-dessus l’épaule',
      'C’est l’ordre exact du nombre de lettres dans le prénom de l’inventeur',
      'Pour obliger tout le monde à regarder ses doigts en tapant',
    ],
    correctIndex: 0,
    punchline:
      'Le QWERTY/AZERTY a été conçu en 1873 pour ralentir un peu les collisions mécaniques — et on le garde encore sur nos smartphones !',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Mystères du quotidien',
    difficulty: 'facile',
    prompt: 'Pourquoi les glaçons flottent-ils dans ton verre d’apéro alors que presque tous les solides coulent ?',
    options: [
      'En gelant, les molécules d’eau forment un cristal avec des espaces vides : la glace devient moins dense que l’eau',
      'Parce que le frigo injecte du gaz hélium dans le bac à glaçons',
      'Parce que la glace déteste toucher le fond du verre par principe',
      'Uniquement grâce aux bulles de pastis ou de limonade dessous',
    ],
    correctIndex: 0,
    punchline:
      'Sans cette anomalie de l’eau, les lacs gèleraient par le fond et toute la vie aquatique disparaîtrait en hiver !',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Mystères du quotidien',
    difficulty: 'facile',
    prompt: 'Pourquoi le bâillement est-il si contagieux même quand on le lit en ce moment même ?',
    options: [
      'Des neurones miroirs déclenchent un réflexe d’empathie sociale hérité pour synchroniser la vigilance du groupe',
      'Parce que le bâilleur aspire tout l’oxygène de la pièce et te force à compenser',
      'C’est un virus bénin transmis par les courants d’air du salon',
      'Parce que les oreilles se débouchent par Wi-Fi biologique',
    ],
    correctIndex: 0,
    punchline:
      'Avoue-le : tu viens d’avoir envie de bâiller juste en lisant cette question ! Même les chiens bâillent quand leur maître bâille.',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Mystères du quotidien',
    difficulty: 'moyen',
    prompt: 'Pourquoi nos veines paraissent-elles bleues sous la peau alors que notre sang est rouge ?',
    options: [
      'La peau absorbe la lumière rouge et réfléchit surtout la lumière bleue qui ne pénètre pas aussi profondément',
      'Parce que le sang sans oxygène devient bleu fluo dans les veines',
      'À cause du chlore contenu dans l’eau du robinet',
      'Parce que les veines sont fabriquées en tissu bleu foncé',
    ],
    correctIndex: 0,
    punchline:
      'Ton sang n’est JAMAIS bleu (il passe juste du rouge vif au rouge sombre) : c’est une pure illusion d’optique de ta peau !',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Mystères du quotidien',
    difficulty: 'moyen',
    prompt: 'Pourquoi les horloges tournent-elles dans le sens dit « horaire » (de gauche à droite en haut) ?',
    options: [
      'Elles ont copié le déplacement de l’ombre sur les cadrans solaires dans l’hémisphère Nord',
      'Parce que 90 % des horlogers suisses étaient droitiers',
      'Pour tourner dans le même sens que les roues des trains à vapeur',
      'C’est un choix au hasard de Jules César en -45 av. J.-C.',
    ],
    correctIndex: 0,
    punchline:
      'Si l’horlogerie mécanique avait été inventée en Australie ou au Chili, toutes nos montres tourneraient aujourd’hui à l’envers !',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Mystères du quotidien',
    difficulty: 'facile',
    prompt: 'Pourquoi la colle ultra-forte ne colle-t-elle pas à l’intérieur de son propre tube ?',
    options: [
      'Sans contact avec l’air (humidité ou évaporation du solvant), la réaction chimique qui la durcit ne démarre pas',
      'Parce que le plastique du tube est recouvert d’huile de friteuse',
      'Parce que la colle dort tant qu’elle reste dans le noir',
      'Elle colle bien dedans, c’est juste qu’elle attend qu’on presse fort',
    ],
    correctIndex: 0,
    punchline:
      'Laisse le bouchon mal vissé deux jours et l’air va vite te prouver qu’elle colle très bien dedans aussi !',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Mystères du quotidien & Animaux',
    difficulty: 'facile',
    prompt: 'Pourquoi les flamants roses sont-ils roses ?',
    options: [
      'À cause des pigments caroténoïdes contenus dans les crevettes et micro-algues qu’ils mangent',
      'Parce qu’ils prennent des coups de soleil en restant sur une patte',
      'Ils naissent blancs puis rougissent de honte à l’âge adulte',
      'Pour se camoufler devant les couchers de soleil de Camargue',
    ],
    correctIndex: 0,
    punchline:
      'Nés gris-blancs, ils se teintent naturellement par leur assiette — un peu comme si tu devenais orange à force de manger des carottes !',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Mystères du quotidien',
    difficulty: 'facile',
    prompt: 'Pourquoi l’oignon nous fait-il pleurer dès qu’on le découpe ?',
    options: [
      'Les cellules tranchées libèrent un gaz soufré qui forme un léger acide sulfurique au contact de nos larmes',
      'Parce que l’oignon libère une odeur tellement triste qu’on compatit',
      'Des micro-éclats de pelure sautent directement sous les paupières',
      'Parce que nos yeux essaient de rincer la lame du couteau',
    ],
    correctIndex: 0,
    punchline:
      'C’est une arme chimique anti-prédateurs : passe l’oignon 15 minutes au frais avant, la réaction ralentit nettement !',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Mystères du quotidien',
    difficulty: 'moyen',
    prompt: 'Pourquoi entend-on « le bruit de la mer » en collant un grand coquillage à son oreille ?',
    options: [
      'Le coquillage agit comme une caisse de résonance qui amplifie les bruits ambiants de la pièce',
      'C’est le sang qui coule bruyamment dans notre lobe d’oreille',
      'Le coquillage garde l’écho enregistré des vagues pendant 100 ans',
      'De minuscules grains de sable vibrent encore au fond de la spirale',
    ],
    correctIndex: 0,
    punchline:
      'Fais le test avec une tasse ou un bocal vide : tu entendras exactement la même « mer » chez toi à Namur !',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Mystères du quotidien',
    difficulty: 'moyen',
    prompt: 'Pourquoi les hublots d’avion ont-ils tous un minuscule trou percé en bas de la vitre ?',
    options: [
      'Pour équilibrer la pression d’air entre la vitre intérieure et la vitre extérieure très épaisse, et éviter le givre',
      'Pour laisser passer un fil de fer si l’hôtesse perd les clés',
      'Pour aspirer la poussière de la cabine vers l’extérieur',
      'C’est le reste du clou utilisé lors du montage à l’usine',
    ],
    correctIndex: 0,
    punchline:
      'Ce « bleed hole » empêche la vitre intérieure d’exploser et garde ta photo de nuages sans buée !',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Mystères du quotidien',
    difficulty: 'moyen',
    prompt: 'Pourquoi les boutons des chemises d’hommes sont-ils à droite et ceux des femmes à gauche ?',
    options: [
      'Autrefois les femmes aisées se faisaient boutonner par une servante face à elles (donc côté droit pour la servante)',
      'Pour que les couples ne confondent jamais leurs chemises au séchage',
      'Parce que la loi textile belge de 1892 l’exige pour la TVA',
      'Pour aligner les poches côté cœur chez les femmes uniquement',
    ],
    correctIndex: 0,
    punchline:
      'Tandis que les messieurs s’habillaient seuls (et gardaient la main droite libre pour dégainer l’épée par la gauche) !',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Mystères du quotidien',
    difficulty: 'moyen',
    prompt: 'Pourquoi une tartine beurrée tombe-t-elle presque toujours côté beurre sur le carrelage ?',
    options: [
      'La hauteur d’une table standard (~75 cm) donne juste le temps d’effectuer un demi-tour en tombant',
      'Le beurre est fortement attiré par le champ magnétique terrestre',
      'Parce que les miettes du dessus servent de gouvernail aérien',
      'C’est une loi purement psychologique, elle tombe à 50/50 exact',
    ],
    correctIndex: 0,
    punchline:
      'La physique valide Murphy : avec une table haute de 3 mètres, elle finirait son tour complet et tomberait côté sec !',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Mystères du quotidien',
    difficulty: 'facile',
    prompt: 'Pourquoi est-il quasiment impossible de se chatouiller soi-même ?',
    options: [
      'Ton cervelet prédit le mouvement de tes mains et annule la sensation de surprise avant même le contact',
      'Parce que tes doigts sont immunisés contre ton propre épiderme',
      'Parce qu’on se retient inconsciemment de rire quand on est seul',
      'Parce qu’il faut deux personnes pour fermer le circuit électrique du rire',
    ],
    correctIndex: 0,
    punchline:
      'Le rire de chatouille repose sur l’effet de surprise et la détection d’une attaque extérieure : impossible de piéger ton propre cerveau !',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Mystères du quotidien',
    difficulty: 'facile',
    prompt: 'Pourquoi la banane est-elle courbée en arc de cercle ?',
    options: [
      'Elle pousse d’abord vers le bas puis se redresse vers la lumière du soleil (géotropisme négatif)',
      'Pour tenir plus facilement dans la main des singes sans glisser',
      'À cause du vent tropical qui souffle toujours du même côté',
      'Parce que les producteurs plient les régimes avec des élastiques',
    ],
    correctIndex: 0,
    punchline:
      'Le poids du régime tire vers le sol mais chaque banane remonte chercher les rayons du soleil — d’où le virage parfait !',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Mystères du quotidien & Animaux',
    difficulty: 'facile',
    prompt: 'Pourquoi les pigeons hochent-ils la tête d’avant en arrière en marchant ?',
    options: [
      'Pour stabiliser leur image visuelle fixe entre deux pas, leurs yeux ne pouvant pas suivre vite en mouvement',
      'Pour écouter les vers de terre sous le pavé des places publiques',
      'Ils comptent le rythme de leurs propres pas comme au métronome',
      'Parce qu’ils ont du mal à équilibrer le poids de leur bec',
    ],
    correctIndex: 0,
    punchline:
      'En réalité leur tête ne « recule » pas : elle reste immobile dans l’espace pendant que leur corps avance, puis rattrape d’un coup sec !',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Mystères du quotidien',
    difficulty: 'facile',
    prompt: 'Pourquoi le papier d’aluminium a-t-il une face brillante et une face mate ?',
    options: [
      'Les deux dernières feuilles sont laminées ensemble face à face : le côté rouleau brille, le côté contact reste mat',
      'La face brillante est faite pour réfléchir les ondes 5G des voisins',
      'Il faut toujours mettre le côté mat sur les aliments chauds sinon c’est toxique',
      'La face mate est enduite de téflon pour ne pas coller au fromage',
    ],
    correctIndex: 0,
    punchline:
      'Côté mat ou côté brillant en cuisine ? Ça n’a pratiquement aucune importance, c’est juste la trace du dernier passage au laminoir !',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Mystères du quotidien',
    difficulty: 'facile',
    prompt: 'Pourquoi le ciel est-il bleu en journée mais les nuages paraissent-ils blancs ?',
    options: [
      'Les molécules d’air diffusent surtout le bleu, tandis que les grosses gouttes des nuages diffusent toutes les couleurs ensemble',
      'Parce que les océans projettent leur couleur bleue vers le haut comme un miroir',
      'Parce que les nuages sont faits de vapeur de lait refroidie',
      'Le ciel est noir, seul le soleil est bleu vu depuis la Terre',
    ],
    correctIndex: 0,
    punchline:
      'Toutes les couleurs mélangées donnent du blanc : c’est pour ça que les nuages sont blancs (et gris en dessous quand ils bloquent la lumière) !',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Mystères du quotidien',
    difficulty: 'moyen',
    prompt: 'Pourquoi les miroirs inversent-ils la gauche et la droite mais pas le haut et le bas ?',
    options: [
      'Ils n’inversent ni gauche ni droite : ils inversent l’axe avant/arrière (ton nez pointe face à toi)',
      'Parce que nos deux yeux sont posés côte à côte à l’horizontale',
      'À cause de la gravité qui bloque l’image verticale du verre',
      'Parce que le mercure derrière le miroir est étalé de haut en bas',
    ],
    correctIndex: 0,
    punchline:
      'Lève la main droite : l’image lève la main du MÊME côté ! C’est toi qui te tournes mentalement face à ton reflet sur l’axe horizontal.',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Mystères du quotidien',
    difficulty: 'facile',
    prompt: 'Pourquoi dit-on « Allô » pour répondre au téléphone ?',
    options: [
      'Thomas Edison a popularisé « Hallo » (dérivé de l’anglais « Hello ») face au « Ahoy ! » proposé par Alexander Graham Bell',
      'C’est une abréviation française de « À l’écoute, l’autre ? »',
      'Pour vérifier si la ligne faisait de l’écho sur les lettres « A » et « O »',
      'C’est le prénom de la première opératrice téléphonique de Paris',
    ],
    correctIndex: 0,
    punchline:
      'À deux doigts près, on décrocherait tous aujourd’hui en criant « Ahoy ! » comme des pirates belges !',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Mystères du quotidien',
    difficulty: 'facile',
    prompt: 'Pourquoi les chaussettes disparaissent-elles mystérieusement dans la machine à laver ?',
    options: [
      'Les petites pièces textiles glissent souvent entre le tambour tournant et le joint en caoutchouc du hublot',
      'La pompe de vidange dissout exactement une chaussette par trimestre',
      'L’électricité statique les téléporte sous le lit avant l’essorage',
      'Elles rétrécissent jusqu’à devenir invisibles à l’œil nu',
    ],
    correctIndex: 0,
    punchline:
      'Regarde sous le joint gris en caoutchouc de ton lave-linge : c’est là que vivent toutes tes chaussettes célibataires !',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Mystères du quotidien & Corps humain',
    difficulty: 'moyen',
    prompt: 'Pourquoi les ongles de nos mains poussent-ils 2 à 3 fois plus vite que ceux de nos pieds ?',
    options: [
      'Nos doigts ont une meilleure circulation sanguine et reçoivent bien plus de micro-chocs stimulant la kératine',
      'Pour nous empêcher de mettre des chaussettes trouées trop vite',
      'Parce que les mains sont plus près du cœur et du soleil que les pieds',
      'Les ongles des pieds ne poussent que pendant l’été en tongs',
    ],
    correctIndex: 0,
    punchline:
      'Et bonus WTF : sur ta main dominante (droite si tu es droitier), les ongles poussent encore plus vite parce que tu tapes plus souvent avec !',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Mystères du quotidien & Animaux',
    difficulty: 'facile',
    prompt: 'Pourquoi les zèbres ont-ils des rayures noires et blanches ?',
    options: [
      'Principalement pour brouiller la vue des taons et mouches tsé-tsé qui n’arrivent plus à atterrir dessus',
      'Pour se camoufler facilement derrière les passages piétons de la savane',
      'Parce qu’ils ont pris des coups de soleil à travers les grilles du zoo',
      'Pour indiquer leur âge exact selon le nombre de bandes',
    ],
    correctIndex: 0,
    punchline:
      'Des chercheurs ont même peint des vaches façon zèbre : elles se sont fait piquer deux fois moins par les mouches !',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Mystères du quotidien',
    difficulty: 'facile',
    prompt: 'Pourquoi les fenêtres des gratte-ciel ne s’ouvrent-elles pas, ou seulement d’un centimètre ?',
    options: [
      'Pour éviter les courants d’air violents en altitude, protéger la clim et limiter les risques de chute',
      'Parce que les architectes oublient toujours de dessiner les poignées',
      'Pour empêcher les pigeons d’entrer prendre le café à la cafétéria',
      'Parce que le verre utilisé colle définitivement au cadre après séchage',
    ],
    correctIndex: 0,
    punchline:
      'À 200 mètres de haut, ouvrir deux fenêtres opposées transformerait tout l’open space en soufflerie de Formule 1 !',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Mystères du quotidien & Corps humain',
    difficulty: 'facile',
    prompt: 'Pourquoi le poivre nous fait-il éternuer dès qu’on le respire de trop près ?',
    options: [
      'La pipérine irrite directement les nerfs du nez, qui déclenche l’expulsion réflexe de l’intrus',
      'Parce que les grains de poivre grattent mécaniquement les narines comme des puces',
      'C’est une allergie mondiale commune à 98 % de l’humanité',
      'Pour avertir les autres convives que le steak est trop assaisonné',
    ],
    correctIndex: 0,
    punchline:
      'La pipérine active les mêmes capteurs nerveux que la douleur — et atchoum, ton nez vide la salle en un dixième de seconde !',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Mystères du quotidien',
    difficulty: 'facile',
    prompt: 'Pourquoi la mer est-elle salée mais pas les rivières qui s’y jettent ?',
    options: [
      'Les rivières dissolvent très peu de sels des roches, mais comme seule l’eau pure s’évapore des océans, le sel s’accumule',
      'Parce que les baleines rejettent 10 tonnes de sel de mer par jour',
      'Une ancienne comète de sel marin est tombée dans l’Atlantique',
      'Pour empêcher les poissons de rouiller au fond de l’eau',
    ],
    correctIndex: 0,
    punchline:
      'Les rivières contiennent en fait une infime trace de sel — mais l’océan joue le rôle d’une immense casserole qui réduit depuis des milliards d’années !',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Mystères du quotidien',
    difficulty: 'moyen',
    prompt: 'Pourquoi les astronautes grandissent-ils de 3 à 5 cm dans l’espace ?',
    options: [
      'Sans gravité pour écraser la colonne vertébrale, les disques entre les vertèbres se détendent et s’espacent',
      'Parce que leur combinaison spatiale étire leurs jambes pendant le décollage',
      'À cause de la nourriture lyophilisée ultra-riche en calcium',
      'C’est une illusion due aux caméras grand-angle de l’ISS',
    ],
    correctIndex: 0,
    punchline:
      'Dès leur retour sur Terre, la gravité les tasse de nouveau en quelques jours — finie la carrière en NBA !',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Mystères du quotidien & Animaux',
    difficulty: 'facile',
    prompt: 'Pourquoi les éléphants sont-ils parmi les rares mammifères incapables de sauter ?',
    options: [
      'Leurs os massifs et pattes droites dépourvues de ressorts casseraient à l’atterrissage sous plusieurs tonnes',
      'Parce qu’ils ont le vertige dès qu’ils quittent le sol de plus de 5 cm',
      'Parce que leurs grandes oreilles feraient effet parachute à l’envers',
      'Un éléphant saute très bien mais uniquement la nuit quand personne ne regarde',
    ],
    correctIndex: 0,
    punchline:
      'Pour survivre à 5 tonnes, l’éléphant garde toujours au moins un pied au sol même quand il trotte vite !',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Mystères du quotidien & Animaux',
    difficulty: 'facile',
    prompt: 'Pourquoi les chiens tournent-ils plusieurs fois en rond avant de se coucher sur le canapé ?',
    options: [
      'Un réflexe ancestral de loup pour tasser les hautes herbes, vérifier l’absence de serpents et caler la place au vent',
      'Pour recharger leur boussole interne avant la sieste',
      'Parce qu’ils ne savent jamais où se trouve l’oreiller',
      'Pour étourdir légèrement les puces avant de dormir',
    ],
    correctIndex: 0,
    punchline:
      'Même sur un plaid Ikea tout plat de 30 €, Médor continue d’aplatir la savane préhistorique !',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Mystères du quotidien & Corps humain',
    difficulty: 'moyen',
    prompt: 'Pourquoi le soleil fait-il bronzer notre peau mais éclaircit-il nos cheveux ?',
    options: [
      'Les cellules vivantes de la peau produisent de la mélanine pour se protéger, alors que le cheveu mort perd son pigment détruit par les UV',
      'Parce que les cheveux absorbent la couleur blanche des nuages',
      'La peau boit le soleil tandis que les cheveux le reflètent comme du verre',
      'C’est uniquement dû au sel de mer et au chlore de la piscine',
    ],
    correctIndex: 0,
    punchline:
      'Ton bronzage est un bouclier vivant ; tes mèches blondes d’été sont simplement de la kératine morte décolorée par les UV !',
  },
  {
    subType: 'wtf-langue',
    theme: 'Paradoxes de la langue française',
    difficulty: 'facile',
    prompt: 'Pourquoi le mot « palindrome » n’est-il lui-même PAS un palindrome ?',
    options: [
      'Comme « abrégé » ou « monosyllabique », le mot décrit une propriété grammaticale sans l’appliquer à son nom grec',
      'Parce qu’on l’écrivait « emordnilap » en vieux français jusqu’en 1750',
      'Parce qu’un seul mot palindrome (kayak) suffit déjà au dictionnaire',
      'Si si, en le lisant à l’envers en wallon liégeois ça fonctionne parfaitement',
    ],
    correctIndex: 0,
    punchline:
      'En passant, lire « palindrome » à l’envers donne « emordnilap » — le vrai nom anglais des mots qui en forment un autre à l’envers (comme « trac » / « cart ») !',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Mystères du quotidien',
    difficulty: 'facile',
    prompt: 'Pourquoi les paquets de chips sont-ils toujours à moitié remplis d’air ?',
    options: [
      'Ce n’est pas de l’air mais de l’azote protecteur qui évite l’oxydation et amortit les chocs pendant le transport',
      'Uniquement pour arnaquer les clients sur la taille du rayon apéro',
      'Pour que le sachet flotte s’il tombe dans la piscine pendant un barbecue',
      'Parce que les machines à frites oublient la moitié de la dose',
    ],
    correctIndex: 0,
    punchline:
      'Sans cet azote gonflé, tu ouvrirais un sachet plein de miettes rances au goût de carton — même si ça reste rageant à l’ouverture !',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Mystères du quotidien',
    difficulty: 'moyen',
    prompt: 'Pourquoi nos oreilles et notre nez continuent-ils de paraître grandir toute notre vie ?',
    options: [
      'Le cartilage reste souple et s’affaisse légèrement sous l’effet de la gravité avec l’âge',
      'Parce qu’on entend et qu’on sent de plus en plus de choses en vieillissant',
      'Les os du nez sont les seuls os à pousser après 70 ans',
      'À cause des lunettes qui tirent les oreilles vers le bas',
    ],
    correctIndex: 0,
    punchline:
      'Ce n’est pas une vraie croissance osseuse, juste la gravité qui étire doucement ton cartilage mou d’environ 0,2 mm par an !',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Mystères du quotidien',
    difficulty: 'facile',
    prompt: 'Pourquoi met-on des trous dans l’Emmental ?',
    options: [
      'Les bactéries propioniques libèrent du gaz carbonique pendant l’affinage, piégé dans la pâte souple du fromage',
      'Pour économiser 15 % de lait de vache par meule suisse',
      'Ce sont des empreintes de souris élevées spécialement dans les caves',
      'Pour pouvoir y planter des cure-dents plus facilement à l’apéro',
    ],
    correctIndex: 0,
    punchline:
      'Fun fact : depuis que le lait moderne est ultra-filtré, les trous ont failli disparaître… on ajoute parfois une pincée de foin microscopique pour lancer les bulles !',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Mystères du quotidien',
    difficulty: 'facile',
    prompt: 'Pourquoi les feux stop et feux rouges sont-ils universellement rouges ?',
    options: [
      'Le rouge a la plus grande longueur d’onde visible : il traverse le brouillard et s’aperçoit de plus loin',
      'Parce que c’était la seule ampoule colorée disponible sur les trains de 1840',
      'Pour imiter la couleur de la colère d’un conducteur énervé',
      'Parce que le vert était déjà réservé aux boulangeries',
    ],
    correctIndex: 0,
    punchline:
      'C’est aussi pour ça qu’on l’associe depuis des siècles au sang, au danger et à l’arrêt immédiat !',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Mystères du quotidien',
    difficulty: 'moyen',
    prompt: 'Pourquoi nos articulations (doigts, genoux) font-elles « crac » quand on les étire ?',
    options: [
      'Une baisse soudaine de pression forme et fait éclater une micro-bulle de gaz dans le liquide synovial',
      'Ce sont deux os secs qui frottent et s’effritent un petit peu à chaque fois',
      'Un nerf coincé claque comme un élastique de bureau',
      'De petits cailloux de calcium se brisent dans le tendon',
    ],
    correctIndex: 0,
    punchline:
      'Et un médecin a craqué sa main gauche pendant 60 ans sans jamais craquer la droite : zéro arthrose en plus ! (Par contre ça agace la table.)',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Mystères du quotidien & Cuisine',
    difficulty: 'facile',
    prompt: 'Pourquoi le pop-corn éclate-t-il violemment quand on chauffe le maïs ?',
    options: [
      'La goutte d’eau piégée dans l’enveloppe dure se change en vapeur sous pression et fait exploser l’amidon',
      'Parce que les grains de maïs sont allergiques aux poêles en téflon',
      'De minuscules poches d’huile explosent comme des pétards miniatures',
      'Le maïs soufflé absorbe l’oxygène de la cuisine à 180 °C',
    ],
    correctIndex: 0,
    punchline:
      'Chaque grain de maïs à pop-corn est en fait une cocotte-minute miniature — s’il est trop sec, il reste bêtement au fond du bol !',
  },
  {
    subType: 'wtf-everyday',
    theme: 'Mystères du quotidien',
    difficulty: 'moyen',
    prompt: 'Pourquoi la glace colle-t-elle instantanément aux doigts ou à la langue humide ?',
    options: [
      'La fine couche d’eau sur la peau gèle en une fraction de seconde au contact du froid glacial',
      'Parce que le congélateur génère une charge électrique statique collante',
      'La glace aspire l’air entre les empreintes digitales comme une ventouse',
      'Le froid rétracte les pores de la peau autour des cristaux',
    ],
    correctIndex: 0,
    punchline:
      'D’où la règle d’or : ne jamais lécher un poteau gelé en hiver comme dans les films !',
  },
];

interface WordParadoxItem {
  word: string;
  paradox: string;
  note: string;
}

const WORD_PARADOX_DATA: WordParadoxItem[] = [
  { word: 'Hibou', paradox: 'Prend un « h » aspiré qu’on n’entend jamais (mais qui bloque la liaison « les-z-hiboux »)', note: 'Du hululement « hub- ».' },
  { word: 'Abrégé', paradox: 'Est plus long de lettres que le mot « court » alors qu’il signifie « raccourci »', note: 'Du latin abbreviare.' },
  { word: 'Hippopotomonstrosesquippedaliophobie', paradox: 'Compte 36 lettres pour désigner… la phobie des mots trop longs', note: 'Un troll volontaire de linguistes.' },
  { word: 'Dyslexique', paradox: 'Comporte un « y », un « x » et des lettres pièges pour décrire un trouble de la lecture', note: 'Racines grecques dys- + lexis.' },
  { word: 'Zozotement', paradox: 'Est rempli de sons « z » difficiles pour ceux qui zozotent', note: 'Pure ironie phonétique.' },
  { word: 'Sigmatisme', paradox: 'Nom médical du zozotement qui commence par un « s » sifflant', note: 'Vient du grec sigma (S).' },
  { word: 'Bégaiement', paradox: 'Mot long et saccadé qui évoque un trouble de l’élocution fluide', note: 'Souvent redouté à l’oral.' },
  { word: 'Monosyllabique', paradox: 'Contient 6 syllabes pour qualifier un mot d’une seule syllabe', note: 'Paradoxe lexical classique.' },
  { word: 'Palindrome', paradox: 'Désigne un mot lisible dans les deux sens mais ne l’est pas lui-même', note: 'Contrairement à « kayak » ou « radar ».' },
  { word: 'Minuscule', paradox: 'Contient presque deux fois plus de lettres que le mot « géant »', note: '9 lettres contre 5 !' },
  { word: 'Infini', paradox: 'Est un mot assez court qui se termine bel et bien par une fin nette', note: 'Et qui commence par « in- ».' },
  { word: 'Phonétique', paradox: 'S’écrit avec « ph » et « qu » au lieu de s’écrire comme ça se prononce (« fonétik »)', note: 'Héritage grec exigeant.' },
  { word: 'Orthographe', paradox: 'Empile « th » et « ph » pour désigner l’art d’écrire sans faute', note: 'Orthos + graphein.' },
  { word: 'Mnémotechnique', paradox: 'Commence par « mn » très facile à oublier ou écorcher alors qu’il sert à retenir', note: 'Vient de Mnémosyne.' },
  { word: 'Amnésie', paradox: 'Nom savant dont tout le monde a déjà oublié comment il s’orthographie exactement', note: 'Un classique du Scrabble.' },
  { word: 'Imprononçable', paradox: 'Se prononce finalement de façon fluide et sans grand blocage', note: 'Sauf après trois bières.' },
  { word: 'Inexplicable', paradox: 'Mot précis qu’on utilise pour expliquer qu’on ne peut rien expliquer', note: 'Boucle logique du quotidien.' },
  { word: 'Indescriptible', paradox: 'Sert littéralement à décrire quelque chose en une seule étiquette', note: 'Paradoxe rhétorique.' },
  { word: 'Aphonie', paradox: 'Désigne la perte complète de la voix mais s’écrit avec un « ph » sonore', note: 'A- (sans) + phonê (voix).' },
  { word: 'Onomatopée', paradox: 'Sert à imiter des bruits concrets alors que le mot lui-même n’imite aucun son', note: '6 syllabes bien sages.' },
  { word: 'Chuchoter', paradox: 'Enchaîne des consonnes claquantes (« ch-ch-t ») pour parler tout bas', note: 'Presque chuchoté d’avance.' },
  { word: 'Silencieux', paradox: 'Fait siffler deux « s » et finir par « x » pour décrire l’absence de bruit', note: 'Sifflement obligatoire.' },
  { word: 'Verbe', paradox: 'Est grammaticalement un nom commun masculin, jamais un verbe', note: 'Tout comme « adjectif ».' },
  { word: 'Adjectif', paradox: 'Est classé dans le dictionnaire comme un nom masculin et non un adjectif', note: 'Excepté dans « proposition adjective ».' },
  { word: 'Pluriel', paradox: 'S’écrit au singulier sans aucun « s » à la fin', note: 'Alors que « plusieurs » en prend un.' },
  { word: 'Singulier', paradox: 'N’a rien de si exceptionnel comme mot tout seul', note: 'Sauf quand il passe au pluriel.' },
  { word: 'Oxymore', paradox: 'Mot sobre et uni pour désigner l’alliance de deux contraires (« obscure clarté »)', note: 'Du grec oxys + moros.' },
  { word: 'Euphémisme', paradox: 'Mot un peu pompeux pour dire qu’on adoucit une parole dure', note: 'Au lieu de dire les choses cash.' },
  { word: 'Pléonasme', paradox: 'Mot savant utile pour te reprendre dès que tu dis « monter en haut »', note: 'Ou « descendre en bas ».' },
  { word: 'Anacoluthe', paradox: 'Rupture de construction de phrase dont le nom ressemble déjà à une phrase cassée', note: 'Chère au capitaine Haddock !' },
  { word: 'Dysorthographie', paradox: 'Alignement redoutable de « y », « th » et « ph » pour désigner les fautes d’orthographe', note: 'Piège de dictée niveau boss.' },
  { word: 'Acronyme', paradox: 'Mot entier pour qualifier une abréviation qu’on lit comme un mot', note: 'Ex. : OVNIs ou SIDA.' },
  { word: 'Papier peint', paradox: 'S’appelle « peint » alors qu’on l’achète imprimé en rouleau et qu’on le colle au mur', note: 'Héritage des papiers peints à la main.' },
  { word: 'Eau de Cologne', paradox: 'Ne se boit surtout pas malgré le mot « eau » en tête', note: 'Et elle vient d’un Italien installé à Cologne !' },
  { word: 'Chauve-souris', paradox: 'N’est absolument pas une souris et possède plein de poils (pas chauve du tout)', note: 'Déformation de « choue-souris » (chouette-souris).' },
  { word: 'Cochon d’Inde', paradox: 'N’est ni un cochon ni originaire d’Inde (il vient des Andes en Amérique du Sud)', note: 'Double erreur de marins.' },
];

interface EverydayMysteryPair {
  question: string;
  shortAnswer: string;
  note: string;
}

const EVERYDAY_MYSTERY_PAIRS: EverydayMysteryPair[] = [
  { question: 'Pourquoi les girafes ont-elles un si long cou ?', shortAnswer: 'Atteindre les cimes des acacias et combats de cou entre mâles', note: 'Toujours 7 vertèbres comme nous.' },
  { question: 'Pourquoi les moutons ne rétrécissent-ils pas sous la pluie ?', shortAnswer: 'La lanoline imperméable et l’eau froide sans essorage en tambour', note: 'Pas de feutrage à chaud.' },
  { question: 'Pourquoi roule-t-on à droite en Belgique ?', shortAnswer: 'Uniformisation imposée par Napoléon (cochers à gauche, fouet à droite)', note: 'Contre l’usage médiéval à gauche.' },
  { question: 'Pourquoi les escaliers des châteaux tournent-ils souvent serrés ?', shortAnswer: 'Bloquer le bras droit armé des assaillants qui montent', note: 'Avantage au défenseur en haut.' },
  { question: 'Pourquoi les meurtrières des châteaux sont-elles longues et fines ?', shortAnswer: 'Tirer à couvert avec un large angle intérieur et bloquer les flèches', note: 'Ouverture mince dehors, évasée dedans.' },
  { question: 'Pourquoi existe-t-il un changement d’heure été/hiver ?', shortAnswer: 'Économiser l’éclairage du soir depuis la crise pétrolière de 1973', note: 'Gain devenu faible avec les LED.' },
  { question: 'Pourquoi les poules n’ont-elles pas de bras ?', shortAnswer: 'Leurs membres antérieurs ont évolué en ailes chez les oiseaux', note: 'Même squelette transformé.' },
  { question: 'Pourquoi le dodo a-t-il disparu si vite ?', shortAnswer: 'Aucune peur de l’homme et œufs au sol dévorés par les rats importés', note: 'Éteint vers 1681 à Maurice.' },
  { question: 'Pourquoi nos doigts fripent-ils dans le bain ?', shortAnswer: 'Réflexe nerveux créant des rainures anti-dérapantes sous l’eau', note: 'Comme des pneus pluie.' },
  { question: 'Pourquoi la pizza ronde arrive dans une boîte carrée ?', shortAnswer: 'Carton plat facile à plier en 2 secondes et coins libres pour la saisir', note: 'Puis coupée en triangles.' },
  { question: 'Pourquoi nos claviers sont en AZERTY / QWERTY ?', shortAnswer: 'Éviter que les marteaux des anciennes machines à écrire ne s’entrechoquent', note: 'Héritage mécanique de 1873.' },
  { question: 'Pourquoi les glaçons flottent-ils dans l’eau ?', shortAnswer: 'Les cristaux de glace ont des vides qui les rendent moins denses', note: 'Sauve la vie des lacs en hiver.' },
  { question: 'Pourquoi le bâillement est-il contagieux ?', shortAnswer: 'Empathie des neurones miroirs pour synchroniser le groupe', note: 'Même en lisant le mot !' },
  { question: 'Pourquoi nos veines semblent bleues si le sang est rouge ?', shortAnswer: 'La peau absorbe le rouge et renvoie le bleu en surface', note: 'Le sang humain n’est jamais bleu.' },
  { question: 'Pourquoi les horloges tournent-elles dans ce sens ?', shortAnswer: 'Elles copient l’ombre du cadran solaire dans l’hémisphère Nord', note: 'Inversé au sud !' },
  { question: 'Pourquoi la colle ne colle-t-elle pas dans le tube ?', shortAnswer: 'Sans air ni évaporation du solvant, la réaction chimique reste bloquée', note: 'Laisse ouvert et ça sèche vite.' },
  { question: 'Pourquoi les flamants roses sont-ils roses ?', shortAnswer: 'Pigments caroténoïdes des crevettes et algues qu’ils avalent', note: 'Ils naissent pourtant blancs-gris.' },
  { question: 'Pourquoi l’oignon fait-il pleurer quand on le coupe ?', shortAnswer: 'Un gaz soufré libéré forme un acide léger sur les larmes', note: 'Moins piquant s’il sort du frigo.' },
  { question: 'Pourquoi entend-on « la mer » dans un coquillage ?', shortAnswer: 'Sa cavité résonne et amplifie les bruits ambiants de la pièce', note: 'Identique dans un mug vide.' },
  { question: 'Pourquoi les hublots d’avion ont un minuscule trou ?', shortAnswer: 'Équilibrer la pression entre les vitres et éviter le givre ou la buée', note: 'Appelé « bleed hole ».' },
  { question: 'Pourquoi les boutons des chemises femmes sont à gauche ?', shortAnswer: 'Héritage des servantes qui boutonnaient les dames face à elles', note: 'Les hommes s’habillaient seuls.' },
  { question: 'Pourquoi une tartine tombe côté beurre par terre ?', shortAnswer: 'La hauteur d’une table (~75 cm) donne juste le temps d’un demi-tour', note: 'Physique pure, pas de malédiction.' },
  { question: 'Pourquoi ne peut-on pas se chatouiller soi-même ?', shortAnswer: 'Le cervelet anticipe le geste et coupe l’effet de surprise', note: 'Impossible de se surprendre.' },
  { question: 'Pourquoi la banane est-elle courbée ?', shortAnswer: 'Elle pousse d’abord vers le bas puis remonte vers le soleil', note: 'Géotropisme négatif.' },
  { question: 'Pourquoi les pigeons hochent la tête en marchant ?', shortAnswer: 'Maintenir leur vision stable fixe entre chaque pas en avant', note: 'Le corps rattrape la tête.' },
  { question: 'Pourquoi le papier d’alu a une face brillante et une mate ?', shortAnswer: 'Deux feuilles passent ensemble au laminoir face contre face', note: 'Peu d’impact en cuisine.' },
  { question: 'Pourquoi le ciel est-il bleu mais les nuages blancs ?', shortAnswer: 'L’air diffuse le bleu ; les gouttes des nuages diffusent toutes les couleurs', note: 'Mélange total = blanc.' },
  { question: 'Pourquoi un miroir inverse gauche/droite et pas haut/bas ?', shortAnswer: 'Il inverse uniquement la profondeur (l’axe avant-arrière face à nous)', note: 'C’est toi qui te tournes en pensée.' },
  { question: 'Pourquoi dit-on « Allô » au téléphone ?', shortAnswer: 'Thomas Edison a imposé « Hallo » contre le « Ahoy ! » de Graham Bell', note: 'On a frôlé le cri de pirate.' },
  { question: 'Pourquoi des chaussettes disparaissent-elles à la lessive ?', shortAnswer: 'Elles glissent entre le tambour et le joint gris du hublot', note: 'Regarde dans le caoutchouc !' },
  { question: 'Pourquoi les ongles des mains poussent plus vite que aux pieds ?', shortAnswer: 'Meilleure irrigation sanguine et chocs fréquents sur les doigts', note: 'Et encore plus sur la main droite.' },
  { question: 'Pourquoi les zèbres ont-ils des rayures ?', shortAnswer: 'Perturber la vue et l’atterrissage des mouches tsé-tsé et taons', note: 'Protection anti-piqûres.' },
  { question: 'Pourquoi le poivre fait-il éternuer ?', shortAnswer: 'La pipérine irrite les terminaisons nerveuses de la muqueuse nasale', note: 'Réflexe d’expulsion immédiat.' },
  { question: 'Pourquoi la mer est-elle salée mais pas les rivières ?', shortAnswer: 'L’eau pure s’évapore des océans et y laisse concentrer les sels', note: 'Accumulé depuis des milliards d’années.' },
  { question: 'Pourquoi les astronautes grandissent-ils en orbite ?', shortAnswer: 'Sans gravité, les disques entre leurs vertèbres se détendent', note: '+3 à 5 cm temporaires.' },
  { question: 'Pourquoi les éléphants ne savent-ils pas sauter ?', shortAnswer: 'Poids colossal et pattes droites sans ressort qui céderaient au choc', note: 'Toujours un pied au sol.' },
  { question: 'Pourquoi les chiens tournent en rond avant de dormir ?', shortAnswer: 'Réflexe de loup pour tasser les herbes et chasser d’éventuels intrus', note: 'Même sur un coussin mou.' },
  { question: 'Pourquoi le soleil brunit la peau mais blondit les cheveux ?', shortAnswer: 'La peau vivante fabrique de la mélanine ; les UV cassent le pigment du cheveu mort', note: 'Deux réactions opposées.' },
  { question: 'Pourquoi met-on de l’air dans les paquets de chips ?', shortAnswer: 'C’est de l’azote qui évite le rancissement et protège de l’écrasement', note: 'Anti-miettes et anti-oxydation.' },
  { question: 'Pourquoi nos oreilles grandissent-elles encore âgées ?', shortAnswer: 'Le cartilage souple s’étire et s’affaisse doucement sous la gravité', note: 'Environ 0,2 mm par an.' },
  { question: 'Pourquoi l’Emmental a-t-il des trous ?', shortAnswer: 'Des bactéries dégagent des bulles de CO2 piégées pendant l’affinage', note: 'Pâte souple = beaux yeux ronds.' },
  { question: 'Pourquoi les feux stop sont-ils toujours rouges ?', shortAnswer: 'Sa grande longueur d’onde reste la plus visible de loin et dans le brouillard', note: 'Norme ferroviaire puis routière.' },
  { question: 'Pourquoi nos articulations font-elles « crac » ?', shortAnswer: 'Formation et éclatement d’une micro-bulle de gaz dans le liquide articulaire', note: 'Ne donne pas d’arthrose.' },
  { question: 'Pourquoi le pop-corn explose-t-il à la poêle ?', shortAnswer: 'La vapeur d’eau piégée sous la coque dure fait exploser l’amidon', note: 'Une mini cocotte-minute.' },
  { question: 'Pourquoi un glaçon colle-t-il aux doigts mouillés ?', shortAnswer: 'L’humidité de la peau gèle instantanément à la surface glacée', note: 'Ne jamais lécher une rampe gelée !' },
  { question: 'Pourquoi les chats pétrissent-ils leurs plaids ?', shortAnswer: 'Réflexe de chaton qui massait le ventre maternel pour avoir du lait', note: 'Signe de bien-être total.' },
  { question: 'Pourquoi les oiseaux ont-ils des fientes blanches ?', shortAnswer: 'Ils évacuent l’acide urique blanc avec les selles par un orifice unique', note: 'Le fameux cloaque.' },
  { question: 'Pourquoi a-t-on envie d’uriner quand il fait très froid ?', shortAnswer: 'Le corps resserre les vaisseaux des membres et la pression sanguine filtre plus vite aux reins', note: 'Diurèse du froid.' },
  { question: 'Pourquoi les sourcils existent-ils sur notre front ?', shortAnswer: 'Dévier la sueur et la pluie loin des yeux tout en servant nos expressions', note: 'Gouttières intégrées.' },
  { question: 'Pourquoi met-on des miroirs dans les vieux ascenseurs ?', shortAnswer: 'Occuper l’esprit des passagers pour faire paraître l’attente plus courte', note: 'Astuce psychologique des gratte-ciel.' },
  { question: 'Pourquoi le ciel devient-il rouge-orange au coucher du soleil ?', shortAnswer: 'La lumière traverse plus d’atmosphère : le bleu est dispersé, seuls les rouges passent', note: 'Diffusion de Rayleigh.' },
  { question: 'Pourquoi la bière ou le soda mousse quand on tape sur le goulot ?', shortAnswer: 'L’onde de choc crée des milliers de micro-bulles qui remontent libérer le CO2 d’un coup', note: 'Vieille blague de comptoir.' },
];

const TRUE_WTF_STATEMENTS: string[] = [
  'Les bananes sont naturellement légèrement radioactives à cause de leur potassium-40.',
  'Les requins existaient sur Terre avant l’apparition des arbres et avant les anneaux de Saturne.',
  'Une pieuvre possède trois cœurs et neuf cerveaux (un central et un dans chaque bras).',
  'Le miel retrouvé dans des tombes égyptiennes vieilles de 3 000 ans est toujours comestible.',
  'Le briquet a été inventé en 1823, quelques années avant les allumettes modernes à friction.',
  'Cléopâtre a vécu plus proche de l’invention de l’iPhone que de la grande pyramide de Gizeh.',
  'Sur la planète Vénus, une journée dure plus longtemps qu’une année entière.',
  'Un nuage cumulus moyen pèse environ 500 tonnes, soit autant qu’une centaine d’éléphants.',
  'Les wombats australiens font des crottes en forme de cubes parfaits pour qu’elles ne roulent pas.',
  'Les empreintes digitales du koala ressemblent tellement aux nôtres qu’elles peuvent tromper un microscope.',
  'La Belgique a déjà passé 541 jours sans gouvernement fédéral en 2010-2011 (record mondial battu ensuite à 652 jours).',
  'L’université d’Oxford est plus ancienne de plus de 200 ans que l’Empire aztèque.',
  'Le cœur d’une baleine bleue est aussi grand qu’une petite voiture et bat seulement 8 à 10 fois par minute.',
  'Les loutres de mer se tiennent la main en dormant pour ne pas dériver loin l’une de l’autre.',
  'Il existe plus de combinaisons possibles dans un jeu de 52 cartes que d’atomes sur la planète Terre.',
  'Le mot « hippopotomonstrosesquippedaliophobie » désigne officiellement la peur des mots longs.',
  'Les girafes n’ont que 7 vertèbres cervicales dans leur immense cou, exactement le même nombre que les humains.',
  'Les chauves-souris tournent presque toujours à gauche en sortant d’une grotte.',
  'La tour Eiffel grandit d’environ 15 centimètres en été sous l’effet de la dilatation du métal.',
  'Le citron contient proportionnellement plus de sucre que la fraise.',
  'Les vaches ont des meilleures amies dans le troupeau et stressent quand on les sépare.',
  'Une journée sur Mercure entre deux levers de soleil dure l’équivalent de deux années mercuriennes.',
  'À la naissance, les bébés humains possèdent environ 300 os qui fusionnent peu à peu vers 206 os adultes.',
  'Le vrai cri du pygargue (l’aigle emblème américain) dans les films est souvent doublé par une buse plus majestueuse.',
  'On trouve plus de flamants roses en plastique dans les jardins que de vrais flamants roses sauvages sur Terre.',
  'La ville de Bruges possède toujours un robinet souterrain qui achemine directement de la bière sous les pavés.',
];

const MYTH_WTF_STATEMENTS: string[] = [
  'Le canard est le seul animal sur Terre dont le « coin-coin » ne produit physiquement aucun écho.',
  'L’être humain n’utilise en moyenne que 10 % de son cerveau dans sa vie quotidienne.',
  'Se raser ou se couper les cheveux les fait repousser biologiquement deux fois plus épais et foncés.',
  'La Grande Muraille de Chine est parfaitement visible à l’œil nu depuis la surface de la Lune.',
  'Un chewing-gum avalé met obligatoirement sept années entières à être digéré dans l’estomac.',
  'La mémoire d’un poisson rouge s’efface complètement toutes les trois secondes exactes.',
  'Napoléon Bonaparte était un homme minuscule qui dépassait à peine 1,48 mètre.',
  'Les autruches enfouissent vraiment toute leur tête dans le sable dès qu’un prédateur approche.',
  'La foudre ne peut physiquement jamais frapper deux fois exactement le même bâtiment.',
  'Un taureau charge spécifiquement parce qu’il déteste la teinte rouge de la cape du torero.',
  'Réveiller doucement un somnambule en pleine nuit provoque automatiquement un arrêt cardiaque.',
  'Les chauves-souris sont complètement aveugles et n’ont aucun nerf optique fonctionnel.',
  'Les caméléons changent de couleur principalement pour copier le motif exact d’un papier peint.',
  'Les ongles et cheveux d’un défunt continuent réellement de pousser pendant plusieurs semaines.',
  'Il faut attendre au moins deux heures après le repas sinon on coule à pic dans l’eau.',
  'Les lézards perdent leur queue volontairement pour pouvoir respirer sous l’eau pendant l’été.',
  'Mettre une petite cuillère en argent dans le goulot du champagne garde les bulles intactes huit jours.',
  'Si on touche un oisillon tombé du nid, sa mère l’abandonne aussitôt à cause de l’odeur humaine.',
  'L’alcool réchauffe vraiment le corps en profondeur quand il gèle dehors la nuit.',
  'L’eau du robinet tourne toujours dans un sens opposé au nord et au sud dès qu’on vide un petit lavabo.',
  'Les souris raffolent par-dessus tout du fromage bien fort plutôt que des céréales sucrées.',
  'Ajouter de l’huile dans l’eau bouillante empêche les spaghettis de coller une fois égouttés.',
  'Les tournesols adultes suivent le soleil toute la journée en tournant leur grosse fleur à 180 degrés.',
  'Éternuer avec les yeux ouverts fait obligatoirement sortir les globes oculaires des orbites.',
  'La langue humaine est divisée en quatre zones strictes dédiées chacune à une seule saveur.',
  'En Belgique, un décret royal interdit aux friteries d’ouvrir avant midi le dimanche.',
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

export function generateQuestionsWtfQuestions(): Question[] {
  const out: Question[] = [];
  let seq = 1;

  // 1. Handcrafted curated WTF everyday questions
  for (const item of CURATED_WTF_QUESTIONS) {
    if (new Set(item.options).size !== 4) continue;
    out.push({
      ...item,
      id: `wtf-curated-${seq++}`,
      category: 'questions_wtf',
    });
  }

  const rng = createSeededRng(20261204);

  // 2. Direct word paradox questions (1 per item)
  for (let i = 0; i < WORD_PARADOX_DATA.length; i++) {
    const target = WORD_PARADOX_DATA[i];
    const others = pickDistinctIndices(rng, WORD_PARADOX_DATA.length, 3, i);
    if (others.length < 3) continue;
    const opts: [string, string, string, string] = [
      target.paradox,
      WORD_PARADOX_DATA[others[0]].paradox,
      WORD_PARADOX_DATA[others[1]].paradox,
      WORD_PARADOX_DATA[others[2]].paradox,
    ];
    if (new Set(opts).size !== 4) continue;
    out.push({
      id: `wtf-word-direct-${seq++}`,
      category: 'questions_wtf',
      subType: 'wtf-langue',
      theme: 'Paradoxes de la langue française',
      difficulty: 'facile',
      prompt: `Quel paradoxe totalement WTF cache le mot « ${target.word} » ?`,
      options: opts,
      correctIndex: 0,
      punchline: `« ${target.word} » : ${target.paradox}. (${target.note})`,
    });
  }

  // 3. Reverse word paradox match (~850 distinct questions)
  const seenWordMatch = new Set<string>();
  let cWordMatch = 0;
  let guard = 0;
  while (cWordMatch < 850 && guard < 35000) {
    guard++;
    const tIdx = Math.floor(rng() * WORD_PARADOX_DATA.length);
    const target = WORD_PARADOX_DATA[tIdx];
    const others = pickDistinctIndices(rng, WORD_PARADOX_DATA.length, 3, tIdx);
    if (others.length < 3) continue;
    const key = `${tIdx}|${others.slice().sort().join(',')}`;
    if (seenWordMatch.has(key)) continue;
    const opts: [string, string, string, string] = [
      target.word,
      WORD_PARADOX_DATA[others[0]].word,
      WORD_PARADOX_DATA[others[1]].word,
      WORD_PARADOX_DATA[others[2]].word,
    ];
    if (new Set(opts).size !== 4) continue;
    seenWordMatch.add(key);
    cWordMatch++;
    out.push({
      id: `wtf-wordmatch-${seq++}`,
      category: 'questions_wtf',
      subType: 'wtf-word-match',
      theme: 'Mots pièges & Paradoxes',
      difficulty: 'facile',
      prompt: `Quel mot français correspond à ce paradoxe : « ${target.paradox} » ?`,
      options: opts,
      correctIndex: 0,
      punchline: `C’est bien « ${target.word} » — ${target.note}`,
    });
  }

  // 4. Word -> Paradox true pair vs 3 mixed pairs (~750 distinct questions)
  const seenWordPair = new Set<string>();
  let cWordPair = 0;
  guard = 0;
  while (cWordPair < 750 && guard < 35000) {
    guard++;
    const idx = pickDistinctIndices(rng, WORD_PARADOX_DATA.length, 4);
    if (idx.length < 4) continue;
    const key = idx.slice().sort().join(',');
    if (seenWordPair.has(key)) continue;
    const w0 = WORD_PARADOX_DATA[idx[0]];
    const w1 = WORD_PARADOX_DATA[idx[1]];
    const w2 = WORD_PARADOX_DATA[idx[2]];
    const w3 = WORD_PARADOX_DATA[idx[3]];
    const opts: [string, string, string, string] = [
      `${w0.word} → ${w0.paradox}`,
      `${w1.word} → ${w2.paradox}`,
      `${w2.word} → ${w3.paradox}`,
      `${w3.word} → ${w1.paradox}`,
    ];
    if (new Set(opts).size !== 4) continue;
    seenWordPair.add(key);
    cWordPair++;
    out.push({
      id: `wtf-wordpair-${seq++}`,
      category: 'questions_wtf',
      subType: 'wtf-word-pair',
      theme: 'Mots & Ironies · Vrai duo ?',
      difficulty: 'moyen',
      prompt:
        'Quelle association « Mot → Paradoxe linguistique » est VRAIE (les 3 autres mélangent deux mots) ?',
      options: opts,
      correctIndex: 0,
      punchline: `${w0.word} → ${w0.paradox}. (${w0.note})`,
    });
  }

  // 5. Reverse everyday mystery: shortAnswer -> which WTF question (~900 distinct questions)
  const seenMysteryRev = new Set<string>();
  let cMysteryRev = 0;
  guard = 0;
  while (cMysteryRev < 900 && guard < 40000) {
    guard++;
    const tIdx = Math.floor(rng() * EVERYDAY_MYSTERY_PAIRS.length);
    const target = EVERYDAY_MYSTERY_PAIRS[tIdx];
    const others = pickDistinctIndices(rng, EVERYDAY_MYSTERY_PAIRS.length, 3, tIdx);
    if (others.length < 3) continue;
    const key = `${tIdx}|${others.slice().sort().join(',')}`;
    if (seenMysteryRev.has(key)) continue;
    const opts: [string, string, string, string] = [
      target.question,
      EVERYDAY_MYSTERY_PAIRS[others[0]].question,
      EVERYDAY_MYSTERY_PAIRS[others[1]].question,
      EVERYDAY_MYSTERY_PAIRS[others[2]].question,
    ];
    if (new Set(opts).size !== 4) continue;
    seenMysteryRev.add(key);
    cMysteryRev++;
    out.push({
      id: `wtf-mystrev-${seq++}`,
      category: 'questions_wtf',
      subType: 'wtf-mystery-reverse',
      theme: 'Questions WTF · Retrouve la question !',
      difficulty: 'moyen',
      prompt: `À quelle grande question WTF du quotidien répond cette explication : « ${target.shortAnswer} » ?`,
      options: opts,
      correctIndex: 0,
      punchline: `${target.question} → ${target.shortAnswer} (${target.note})`,
    });
  }

  // 6. True Question -> Answer pair vs 3 scrambled pairs (~950 distinct questions)
  const seenMysteryPair = new Set<string>();
  let cMysteryPair = 0;
  guard = 0;
  while (cMysteryPair < 950 && guard < 45000) {
    guard++;
    const idx = pickDistinctIndices(rng, EVERYDAY_MYSTERY_PAIRS.length, 4);
    if (idx.length < 4) continue;
    const key = idx.slice().sort().join(',');
    if (seenMysteryPair.has(key)) continue;
    const m0 = EVERYDAY_MYSTERY_PAIRS[idx[0]];
    const m1 = EVERYDAY_MYSTERY_PAIRS[idx[1]];
    const m2 = EVERYDAY_MYSTERY_PAIRS[idx[2]];
    const m3 = EVERYDAY_MYSTERY_PAIRS[idx[3]];
    const opts: [string, string, string, string] = [
      `${m0.question} → ${m0.shortAnswer}`,
      `${m1.question} → ${m2.shortAnswer}`,
      `${m2.question} → ${m3.shortAnswer}`,
      `${m3.question} → ${m1.shortAnswer}`,
    ];
    if (new Set(opts).size !== 4) continue;
    seenMysteryPair.add(key);
    cMysteryPair++;
    out.push({
      id: `wtf-mystpair-${seq++}`,
      category: 'questions_wtf',
      subType: 'wtf-mystery-pair',
      theme: 'Logique du quotidien · Qui va avec quoi ?',
      difficulty: 'moyen',
      prompt:
        'Quelle paire « Question WTF → Vraie explication » est exacte (les 3 autres mélangent les réponses) ?',
      options: opts,
      correctIndex: 0,
      punchline: `${m0.question} → ${m0.shortAnswer} (${m0.note})`,
    });
  }

  // 7. Spot the TRUE WTF fact among 3 false popular myths (~450 distinct questions)
  const seenTrue = new Set<string>();
  let cTrue = 0;
  guard = 0;
  while (cTrue < 450 && guard < 25000) {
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
      difficulty: 'facile',
      prompt:
        'Lequel de ces 4 trucs improbables est 100 % VRAI (les 3 autres sont des mythes urbains faux) ?',
      options: opts,
      correctIndex: 0,
      punchline: `C’est bien vrai : ${TRUE_WTF_STATEMENTS[tIdx]}`,
    });
  }

  // 8. Spot the FALSE popular myth among 3 true WTF facts (~450 distinct questions)
  const seenMyth = new Set<string>();
  let cMyth = 0;
  guard = 0;
  while (cMyth < 450 && guard < 25000) {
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
      prompt:
        'Laquelle de ces 4 affirmations que tout le monde croit est en réalité FAUSSE (les 3 autres sont vraies) ?',
      options: opts,
      correctIndex: 0,
      punchline: `L’intox était bien : « ${MYTH_WTF_STATEMENTS[mIdx]} » !`,
    });
  }

  return out;
}
