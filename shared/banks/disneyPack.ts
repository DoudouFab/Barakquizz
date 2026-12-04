import type { DifficultyLevel, Question } from '../types';

/**
 * Catégorie « Disney, Classiques & Pixar » :
 * Vrais pièges Disney/Pixar, secrets tordus de studio, détails méconnus et chansons VF.
 * Zéro blabla, zéro spoiler dans le titre du film, zéro question niveau maternelle.
 */

type CuratedDisneyItem = Omit<Question, 'id' | 'category'>;

const CURATED_DISNEY_QUESTIONS: CuratedDisneyItem[] = [
  {
    subType: 'disney-curated',
    theme: 'Classiques Disney · Le Roi Lion',
    difficulty: 'difficile',
    prompt: 'Dans l’univers officiel du « Roi Lion », quel était le vrai prénom de Scar avant sa cicatrice ?',
    options: ['Taka (« déchet » en swahili)', 'Kovu', 'Nuka', 'Zira'],
    correctIndex: 0,
    punchline: 'Ses parents l’ont appelé « Taka » (déchet/ordure en swahili) dès la naissance… pas étonnant qu’il ait mal tourné !',
  },
  {
    subType: 'disney-curated',
    theme: 'Classiques Disney · La Belle au bois dormant',
    difficulty: 'difficile',
    prompt: 'Combien de lignes de dialogue prononce environ la princesse Aurore dans tout « La Belle au bois dormant » ?',
    options: ['Seulement 18 répliques (~18 min à l’écran)', 'Plus de 120 répliques', 'Aucune : elle est muette tout le film', 'Environ 65 répliques'],
    correctIndex: 0,
    punchline: '18 répliques en tout et pour tout ! Ce sont les trois fées et Maléfique qui font tout le boulot.',
  },
  {
    subType: 'disney-curated',
    theme: 'Classiques Disney · Dumbo',
    difficulty: 'moyen',
    prompt: 'Pourquoi Dumbo hallucine-t-il des éléphants roses dans le classique de 1941 ?',
    options: [
      'Il boit par erreur dans un baquet d’eau où des clowns ont renversé du champagne',
      'Il mange des cacahuètes avariées de la ménagerie',
      'Il respire de la fumée d’encens de l’hypnotiseur',
      'Il a pris un coup de soleil sous le chapiteau',
    ],
    correctIndex: 0,
    punchline: 'Une grosse cuite au champagne à 2 semaines d’existence pour un éléphanteau : sacré film pour enfants de 1941 !',
  },
  {
    subType: 'disney-curated',
    theme: 'Classiques Disney · Pinocchio',
    difficulty: 'moyen',
    prompt: 'Dans « Pinocchio » (1940), en quoi finissent transformés les garçons qui abusent de la bière, des cigares et du billard sur l’Île aux Plaisirs ?',
    options: [
      'En ânes vendus aux mines de sel',
      'En marionnettes de bois muettes',
      'En mouettes sur les falaises',
      'En cochons de ferme',
    ],
    correctIndex: 0,
    punchline: 'La scène la plus flippante de l’enfance des années 90 : quand Crapule pousse son premier braiment !',
  },
  {
    subType: 'disney-curated',
    theme: 'Pixar · Ratatouille',
    difficulty: 'difficile',
    prompt: 'Quel est le vrai nom gastronomique du plat sophistiqué que Rémy sert à Anton Ego dans « Ratatouille » ?',
    options: [
      'Un confit byaldi',
      'Un tian provençal royal',
      'Une moussaka niçoise',
      'Une caponata confite',
    ],
    correctIndex: 0,
    punchline: 'Recette créée par Michel Guérard et adaptée pour Pixar par le chef trois étoiles Thomas Keller !',
  },
  {
    subType: 'disney-curated',
    theme: 'Classiques Disney · Mickey',
    difficulty: 'moyen',
    prompt: 'Pour quelle raison pratique les animateurs de Disney ont-ils donné 4 doigts (et des gants blancs) à Mickey ?',
    options: [
      '4 doigts coûtent moins cher à dessiner (5 fait « régime de bananes ») et les gants se détachent sur son corps noir',
      'Par superstition contre le chiffre 5 dans les années 1920',
      'Parce que le gant cachait une bague de fiançailles',
      'Pour éviter de payer un droit d’image à Charlie Chaplin',
    ],
    correctIndex: 0,
    punchline: 'Walt disait qu’à 5 doigts sur une souris, la main ressemblait à un régime de bananes — et zéro gants = bras invisibles sur fond noir !',
  },
  {
    subType: 'disney-curated',
    theme: 'Classiques Disney · Vaiana',
    difficulty: 'difficile',
    prompt: 'Pourquoi Disney a-t-il rebaptisé « Moana » en « Vaiana » en Europe en 2016 ?',
    options: [
      'Marque déposée en Europe (et homonymie gênante en Italie avec l’actrice X Moana Pozzi)',
      'Pour imiter la prononciation polynésienne',
      'Parce qu’un autre film français portait déjà ce titre',
      'À la suite d’un sondage des cinémas belges',
    ],
    correctIndex: 0,
    punchline: 'Éviter que les gamins tapent le nom d’une star du X italienne sur Google en cherchant la peluche : décision sage !',
  },
  {
    subType: 'disney-curated',
    theme: 'Classiques Disney · Aladdin',
    difficulty: 'difficile',
    prompt: 'Pourquoi Robin Williams a-t-il boycotter Disney juste après le triomphe d’« Aladdin » (1992) ?',
    options: [
      'Disney a utilisé sa voix du Génie pour vendre des jouets et pubs McDo malgré sa clause écrite d’interdiction',
      'Il voulait jouer Jafar au lieu du Génie',
      'Disney a coupé deux de ses chansons au montage',
      'Il n’avait pas été payé pour la suite en vidéo',
    ],
    correctIndex: 0,
    punchline: 'Il avait accepté le tarif syndical mini contre une promesse : « Pas de marchandising sur ma voix ». Disney l’a trahi, il a claqué la porte.',
  },
  {
    subType: 'disney-curated',
    theme: 'Classiques Disney · La Reine des Neiges',
    difficulty: 'moyen',
    prompt: 'Quel rebondissement de scénario a provoqué la chanson « Let It Go / Libérée, Délivrée » pendant la prod ?',
    options: [
      'Elsa était écrite comme une pure méchante ; la chanson l’a transformée en héroïne incomprise',
      'Olaf devait mourir à la fin du deuxième acte',
      'Anna et Elsa devaient être simples voisines de village',
      'Kristoff devait trahir Anna avec Hans',
    ],
    correctIndex: 0,
    punchline: 'Quand les réalisateurs ont entendu le refrain, ils ont jeté le vieux script où Elsa attaquait le royaume avec des bonshommes de neige tueurs !',
  },
  {
    subType: 'disney-curated',
    theme: 'Classiques Disney · Les 101 Dalmatiens',
    difficulty: 'moyen',
    prompt: 'Combien de chiots mettent bas Pongo et Perdita eux-mêmes (avant de récupérer les 84 autres) ?',
    options: ['15 chiots', '12 chiots', '18 chiots', '9 chiots'],
    correctIndex: 0,
    punchline: '2 parents + 15 chiots + 84 chiots achetés/sauvés = 101 dalmatiens tout pile !',
  },
  {
    subType: 'disney-curated',
    theme: 'Classiques Disney · La Belle au bois dormant',
    difficulty: 'difficile',
    prompt: 'Sous quel faux prénom les trois fées cachent-elles la princesse Aurore dans la forêt ?',
    options: ['Églantine (Briar Rose)', 'Marguerite', 'Violette', 'Capucine'],
    correctIndex: 0,
    punchline: 'Églantine en VF (Briar Rose en VO) jusqu’à la piqûre du fuseau à 16 ans !',
  },
  {
    subType: 'disney-curated',
    theme: 'Classiques Disney · Raiponce',
    difficulty: 'moyen',
    prompt: 'Quel est le véritable nom de Flynn Rider dans « Raiponce » ?',
    options: ['Eugène Fitzherbert', 'Édouard Deville', 'Henri Lancaster', 'Arthur Pendragon'],
    correctIndex: 0,
    punchline: 'Eugène Fitzherbert ! Et il ne pardonne toujours pas qu’on rate son nez sur les avis de recherche.',
  },
  {
    subType: 'disney-curated',
    theme: 'Classiques Disney · Le Roi Lion',
    difficulty: 'moyen',
    prompt: 'Comment Frank Welker a-t-il enregistré les rugissements de Mufasa et Simba dans « Le Roi Lion » ?',
    options: [
      'En rugissant lui-même dans une grosse poubelle métallique (mixé avec des cris de tigres)',
      'Avec de vrais lions du Serengeti filmés de nuit',
      'En passant des cris d’éléphants au ralenti',
      'Avec une contrebasse frottée au papier de verre',
    ],
    correctIndex: 0,
    punchline: 'Les vrais lions font un bruit trop sec au micro : un gars qui gueule dans une poubelle en ferraille rendait mieux !',
  },
  {
    subType: 'disney-curated',
    theme: 'Pixar · Toy Story',
    difficulty: 'difficile',
    prompt: 'Pourquoi « Toy Story » a-t-il failli être annulé en plein développement lors du « Vendredi Noir » de 1993 ?',
    options: [
      'Woody avait été écrit comme un tyran odieux que tout le monde détestait',
      'Le logiciel 3D plantait toutes les trois images',
      'Mattel avait menacé Pixar d’un procès pour Barbie',
      'Tom Hanks voulait quitter le projet',
    ],
    correctIndex: 0,
    punchline: 'Dans le premier script, Woody balançait Buzz par la fenêtre exprès sans remords : Disney a failli tout fermer !',
  },
  {
    subType: 'disney-curated',
    theme: 'Classiques Disney · La Petite Sirène',
    difficulty: 'difficile',
    prompt: 'Quelle artiste drag queen américaine mythique a servi de modèle visuel pour créer Ursula ?',
    options: ['Divine', 'RuPaul', 'Cher', 'Grace Jones'],
    correctIndex: 0,
    punchline: 'Sourcils arqués, fard bleu et attitude de diva poulpe : Ursula est un hommage direct à Divine !',
  },
  {
    subType: 'disney-curated',
    theme: 'Classiques Disney · Les Aristochats',
    difficulty: 'moyen',
    prompt: 'Quel est le nom complet du chat de gouttière roublard qui aide Duchesse à rentrer à Paris ?',
    options: [
      'Abraham de Lacy Giuseppe Casey Thomas O’Malley',
      'Scat Cat de Montmartre',
      'Edgar Balthazar III',
      'Toulouse O’Brien',
    ],
    correctIndex: 0,
    punchline: '« Thomas O’Malley, chat de gouttière ! » — Son nom complet met un quart d’heure à chanter.',
  },
  {
    subType: 'disney-curated',
    theme: 'Classiques Disney · Kuzco',
    difficulty: 'moyen',
    prompt: 'En quel animal l’empereur Kuzco est-il transformé par le poison raté d’Yzma ?',
    options: ['Un lama', 'Un alpaga', 'Un tapir', 'Un capybara'],
    correctIndex: 0,
    punchline: '« Un lama ?! Il devait mourir !! » — La meilleure erreur d’étiquette d’armoire à poisons de Disney.',
  },
  {
    subType: 'disney-curated',
    theme: 'Pixar · Monstres & Cie',
    difficulty: 'moyen',
    prompt: 'Dans « Monstres & Cie », quel détail anodin trahit Léon (Randall) même quand il se rend invisible ?',
    options: [
      'Il suffit de le frapper pour faire apparaître les motifs de la surface derrière lui',
      'Ses lunettes restent visibles dans le noir',
      'Sa queue cliquette quand il court',
      'Il sent toujours la chaussette de bébé',
    ],
    correctIndex: 0,
    punchline: '« Tiens, ça ressemble au papier peint du salon de Bouh… »',
  },
  {
    subType: 'disney-curated',
    theme: 'Classiques Disney · Blanche-Neige',
    difficulty: 'difficile',
    prompt: 'Quel trophée insolite Walt Disney reçut-il aux Oscars 1939 pour « Blanche-Neige » ?',
    options: [
      'Une grande statuette + sept minuscules statuettes en escalier',
      'Un Oscar en verre soufflé',
      'Huit Oscars techniques séparés',
      'Une médaille d’or sans statuette',
    ],
    correctIndex: 0,
    punchline: 'Remis par la jeune Shirley Temple en personne !',
  },
  {
    subType: 'disney-curated',
    theme: 'Pixar · Vice-Versa',
    difficulty: 'moyen',
    prompt: 'Quelles sont les cinq émotions de base présentes dès le premier « Vice-Versa » (2015) ?',
    options: [
      'Joie, Tristesse, Colère, Peur et Dégoût',
      'Joie, Anxiété, Ennui, Fierté et Jalousie',
      'Bonheur, Honte, Courage, Calme et Surprise',
      'Amour, Rage, Rire, Panique et Espoir',
    ],
    correctIndex: 0,
    punchline: 'Anxiété, Envie, Ennui et Embarras débarquent seulement à la puberté dans « Vice-Versa 2 » !',
  },
  {
    subType: 'disney-curated',
    theme: 'Classiques Disney · Tarzan',
    difficulty: 'moyen',
    prompt: 'Quel chanteur britannique a chanté lui-même en français toute la BO de « Tarzan » (1999) ?',
    options: ['Phil Collins', 'Elton John', 'Sting', 'George Michael'],
    correctIndex: 0,
    punchline: 'Phil Collins a enregistré les chansons en anglais, français, allemand, espagnol ET italien !',
  },
  {
    subType: 'disney-curated',
    theme: 'Pixar · Secrets de studio',
    difficulty: 'difficile',
    prompt: 'À quoi renvoie le code « A113 » caché dans presque tous les films Pixar ?',
    options: [
      'Au numéro de la salle d’animation de l’école CalArts des fondateurs',
      'À l’anniversaire du premier ordinateur Pixar',
      'Au code postal d’Emeryville en Californie',
      'À la durée en minutes du premier court-métrage',
    ],
    correctIndex: 0,
    punchline: 'La salle de classe mythique de John Lasseter, Brad Bird et Pete Docter !',
  },
];

interface DisneyFilmEntry {
  title: string;
  year: number;
  hero: string;
  villain?: string;
  sidekick: string;
  setting: string;
}

const DISNEY_FILMS: DisneyFilmEntry[] = [
  {
    title: 'Blanche-Neige et les Sept Nains',
    year: 1937,
    hero: 'Blanche-Neige',
    villain: 'La Méchante Reine (Grimhilde)',
    sidekick: 'Simplet et ses six frères mineurs',
    setting: 'Une chaumière au fond de la forêt enchantée',
  },
  {
    title: 'Pinocchio',
    year: 1940,
    hero: 'Pinocchio',
    villain: 'Stromboli et Grand Coquin',
    sidekick: 'Jiminy Cricket',
    setting: 'L’atelier de Geppetto et l’Île aux Plaisirs',
  },
  {
    title: 'Dumbo',
    year: 1941,
    hero: 'Dumbo l’éléphanteau',
    sidekick: 'Timothée la petite souris',
    setting: 'Le chapiteau du cirque ambulant',
  },
  {
    title: 'Cendrillon',
    year: 1950,
    hero: 'Cendrillon',
    villain: 'Madame de Trémaine',
    sidekick: 'Jac et Gus les souris',
    setting: 'Le manoir de la marâtre et le grand bal royal',
  },
  {
    title: 'Alice au pays des merveilles',
    year: 1951,
    hero: 'Alice',
    villain: 'La Reine de Cœur',
    sidekick: 'Le Chat du Cheshire et le Lapin Blanc',
    setting: 'Le labyrinthe de cartes et le thé du Chapelier',
  },
  {
    title: 'Peter Pan',
    year: 1953,
    hero: 'Peter Pan',
    villain: 'Le Capitaine Crochet',
    sidekick: 'La Fée Clochette',
    setting: 'Le Pays Imaginaire (Neverland)',
  },
  {
    title: 'La Belle et le Clochard',
    year: 1955,
    hero: 'Lady (la chienne cocker)',
    villain: 'Tante Sarah et les siamois Si et Am',
    sidekick: 'Jock le terrier et César le limier',
    setting: 'Une ville américaine et l’arrière-cour de chez Tony',
  },
  {
    title: 'La Belle au bois dormant',
    year: 1959,
    hero: 'La Princesse Aurore',
    villain: 'Maléfique',
    sidekick: 'Flora, Pâquerette et Pimprenelle',
    setting: 'La Montagne Interdite et le château du roi Stéphane',
  },
  {
    title: 'Les 101 Dalmatiens',
    year: 1961,
    hero: 'Pongo et Perdita',
    villain: 'Cruella d’Enfer',
    sidekick: 'Le Sergent Tibs et le Colonel',
    setting: 'Londres et le manoir lugubre d’Enfer',
  },
  {
    title: 'Merlin l’Enchanteur',
    year: 1963,
    hero: 'Moustique (le futur roi Arthur)',
    villain: 'Madame Mim',
    sidekick: 'Archimède le hibou ronchon',
    setting: 'La tour pleine de livres en Angleterre médiévale',
  },
  {
    title: 'Le Livre de la Jungle',
    year: 1967,
    hero: 'Mowgli',
    villain: 'Shere Khan le tigre',
    sidekick: 'Baloo l’ours et Bagheera la panthère',
    setting: 'La jungle indienne et le temple des singes',
  },
  {
    title: 'Les Aristochats',
    year: 1970,
    hero: 'Duchesse et Thomas O’Malley',
    villain: 'Edgar le majordome',
    sidekick: 'Scat Cat et Roquefort la souris',
    setting: 'Les toits de Paris et une villa cossue',
  },
  {
    title: 'Robin des Bois',
    year: 1973,
    hero: 'Robin des Bois',
    villain: 'Le Prince Jean et le Shérif de Nottingham',
    sidekick: 'Petit Jean l’ours',
    setting: 'La forêt de Sherwood et Nottingham',
  },
  {
    title: 'Les Aventures de Bernard et Bianca',
    year: 1977,
    hero: 'Bernard et Bianca',
    villain: 'Madame Médusa',
    sidekick: 'Orville l’albatros et Évinrude la libellule',
    setting: 'Le Bayou du Diable en Louisiane',
  },
  {
    title: 'La Petite Sirène',
    year: 1989,
    hero: 'Ariel',
    villain: 'Ursula la sorcière des mers',
    sidekick: 'Polochon le poisson et Sébastien le crabe',
    setting: 'Le royaume sous-marin d’Atlantica',
  },
  {
    title: 'La Belle et la Bête',
    year: 1991,
    hero: 'Belle',
    villain: 'Gaston',
    sidekick: 'Lumière le chandelier et Big Ben la pendule',
    setting: 'Un village français et un château maudit',
  },
  {
    title: 'Aladdin',
    year: 1992,
    hero: 'Aladdin',
    villain: 'Jafar',
    sidekick: 'Abu le singe et le Tapis volant',
    setting: 'Agrabah et la Caverne aux Merveilles',
  },
  {
    title: 'Le Roi Lion',
    year: 1994,
    hero: 'Simba',
    villain: 'Scar',
    sidekick: 'Timon le suricate et Pumbaa le phacochère',
    setting: 'La Terre des Lions et le cimetière d’éléphants',
  },
  {
    title: 'Toy Story',
    year: 1995,
    hero: 'Woody et Buzz l’Éclair',
    villain: 'Sid Phillips le voisin sadique',
    sidekick: 'Rex le dinosaure et Zigzag le chien',
    setting: 'La chambre d’Andy et le resto Pizza Planet',
  },
  {
    title: 'Le Bossu de Notre-Dame',
    year: 1996,
    hero: 'Quasimodo',
    villain: 'Le Juge Claude Frollo',
    sidekick: 'La Rocaille, La Muraille et La Volière',
    setting: 'Les tours de Notre-Dame de Paris au XVe s.',
  },
  {
    title: 'Hercule',
    year: 1997,
    hero: 'Hercule',
    villain: 'Hadès le dieu des Enfers',
    sidekick: 'Philoctète le satyre et Pégase',
    setting: 'La Grèce antique, Thèbes et le Mont Olympe',
  },
  {
    title: 'Mulan',
    year: 1998,
    hero: 'Fa Mulan',
    villain: 'Shan Yu le chef des Huns',
    sidekick: 'Mushu le dragon et Cri-Kee le criquet',
    setting: 'La Chine impériale et les cols enneigés',
  },
  {
    title: 'Tarzan',
    year: 1999,
    hero: 'Tarzan',
    villain: 'Clayton le chasseur',
    sidekick: 'Tok la gorille et Tantor l’éléphant',
    setting: 'La jungle africaine et la cabane dans les arbres',
  },
  {
    title: 'Kuzco, l’empereur mégalo',
    year: 2000,
    hero: 'L’empereur Kuzco',
    villain: 'Yzma (et Kronk)',
    sidekick: 'Pacha le paysan',
    setting: 'L’empire inca dans les Andes',
  },
  {
    title: 'Monstres & Cie',
    year: 2001,
    hero: 'Sulli et Bob Razowski',
    villain: 'Léon Bogue (Randall) et Waternoose',
    sidekick: 'La petite fille surnommée Bouh',
    setting: 'Monstropolis et l’usine de terreur',
  },
  {
    title: 'Lilo & Stitch',
    year: 2002,
    hero: 'Lilo et Expérience 626',
    villain: 'Le Capitaine Gantu',
    sidekick: 'Jumba et Pikly',
    setting: 'L’île de Kauai à Hawaï',
  },
  {
    title: 'Le Monde de Nemo',
    year: 2003,
    hero: 'Marin le poisson-clown',
    sidekick: 'Dory la chirurgien amnésique',
    setting: 'La Grande Barrière de corail et Sydney',
  },
  {
    title: 'Les Indestructibles',
    year: 2004,
    hero: 'Bob Parr (M. Indestructible)',
    villain: 'Syndrome (Buddy Pine)',
    sidekick: 'Frozone et Edna Mode',
    setting: 'Metroville et une île volcanique secrète',
  },
  {
    title: 'Cars',
    year: 2006,
    hero: 'Flash McQueen',
    villain: 'Chick Hicks',
    sidekick: 'Martin la dépanneuse rouillée',
    setting: 'Radiator Springs sur la Route 66',
  },
  {
    title: 'Ratatouille',
    year: 2007,
    hero: 'Rémy le rat gourmet',
    villain: 'Le chef Skinner',
    sidekick: 'Alfredo Linguini et Émile',
    setting: 'Les cuisines du restaurant Gusteau à Paris',
  },
  {
    title: 'WALL-E',
    year: 2008,
    hero: 'WALL-E et EVE',
    villain: 'AUTO (le pilote automatique)',
    sidekick: 'M-O le robot nettoyeur et Hal le cafard',
    setting: 'Une Terre jonchée de déchets et le vaisseau Axiom',
  },
  {
    title: 'Là-haut',
    year: 2009,
    hero: 'Carl Fredricksen',
    villain: 'Charles Muntz',
    sidekick: 'Russell le scout et Dug le chien',
    setting: 'Les chutes du Paradis en Amérique du Sud',
  },
  {
    title: 'Raiponce',
    year: 2010,
    hero: 'Raiponce',
    villain: 'Mère Gothel',
    sidekick: 'Pascal le caméléon et Maximus le cheval',
    setting: 'Le royaume de Corona et une tour cachée',
  },
  {
    title: 'Rebelle',
    year: 2012,
    hero: 'La Princesse Mérida',
    villain: 'Mor’du l’ours démon',
    sidekick: 'Les triplés Harris, Hubert et Hamish',
    setting: 'Les Highlands d’Écosse au Moyen Âge',
  },
  {
    title: 'La Reine des Neiges',
    year: 2013,
    hero: 'Elsa et Anna',
    villain: 'Le Prince Hans des Îles du Sud',
    sidekick: 'Olaf et Sven le renne',
    setting: 'Le royaume nordique d’Arendelle',
  },
  {
    title: 'Les Nouveaux Héros',
    year: 2014,
    hero: 'Hiro Hamada',
    villain: 'Yokai (le prof Callaghan)',
    sidekick: 'Baymax le robot gonflable',
    setting: 'La métropole San Fransokyo',
  },
  {
    title: 'Vice-Versa',
    year: 2015,
    hero: 'Joie et Tristesse',
    sidekick: 'Bing Bong l’ami en barbe à papa',
    setting: 'Le Quartier Cérébral de Riley',
  },
  {
    title: 'Zootopie',
    year: 2016,
    hero: 'Judy Hopps et Nick Wilde',
    villain: 'Dawn Bellwether',
    sidekick: 'Flash le paresseux et le Chef Bogo',
    setting: 'La métropole animale Zootopie',
  },
  {
    title: 'Coco',
    year: 2017,
    hero: 'Miguel Rivera',
    villain: 'Ernesto de la Cruz',
    sidekick: 'Héctor et Dante le chien nu',
    setting: 'Santa Cecilia et le Monde des Ancêtres',
  },
  {
    title: 'Encanto : La Fantastique Famille Madrigal',
    year: 2021,
    hero: 'Mirabel Madrigal',
    sidekick: 'Antonio et le toucan Pico',
    setting: 'La Casita cachée dans les montagnes de Colombie',
  },
];

function hasTitleOverlap(title: string, candidate: string): boolean {
  const norm = (s: string) =>
    s
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length >= 4 && !['princesse', 'empereur', 'jeune', 'petite', 'petit', 'chat', 'chien', 'ours'].includes(w));
  const tWords = new Set(norm(title));
  return norm(candidate).some((w) => tWords.has(w));
}

interface DisneySongEntry {
  song: string;
  film: string;
  lineStart: string;
  lineEnd: string;
  note: string;
}

const DISNEY_SONGS: DisneySongEntry[] = [
  {
    song: 'Libérée, Délivrée',
    film: 'La Reine des Neiges',
    lineStart: 'Libérée, délivrée...',
    lineEnd: 'Je ne mentirai plus jamais !',
    note: 'Chantée en VF par Anaïs Delva en 2013.',
  },
  {
    song: 'Hakuna Matata',
    film: 'Le Roi Lion',
    lineStart: 'Hakuna Matata, mais quelle phrase magnifique ! Hakuna Matata...',
    lineEnd: 'Quel chant fantastique !',
    note: 'Le duo Timon et Pumbaa (1994).',
  },
  {
    song: 'L’Histoire de la vie',
    film: 'Le Roi Lion',
    lineStart: 'C’est l’histoire de la vie...',
    lineEnd: 'Le cycle éternel !',
    note: 'Scène d’ouverture sur le Rocher des Lions.',
  },
  {
    song: 'Je voudrais déjà être roi',
    film: 'Le Roi Lion',
    lineStart: 'Je voudrais déjà être...',
    lineEnd: 'Roi !',
    note: 'Simba jeune qui rend Zazu fou.',
  },
  {
    song: 'Ce rêve bleu',
    film: 'Aladdin',
    lineStart: 'Je vais t’offrir un monde...',
    lineEnd: 'Aux mille et une splendeurs !',
    note: 'Oscar de la meilleure chanson en 1993.',
  },
  {
    song: 'Je suis ton meilleur ami',
    film: 'Aladdin',
    lineStart: 'Mon ami, t’as vraiment un ami...',
    lineEnd: 'Comme moi !',
    note: 'Le numéro jazz du Génie.',
  },
  {
    song: 'Prince Ali',
    film: 'Aladdin',
    lineStart: 'Prince Ali, oui c’est bien lui...',
    lineEnd: 'Ali Ababoua !',
    note: 'Le défilé dans les rues d’Agrabah.',
  },
  {
    song: 'Sous l’océan',
    film: 'La Petite Sirène',
    lineStart: 'Sous l’océan, sous l’océan, doudou c’est bien mieux...',
    lineEnd: 'Tout le monde est heureux, sous l’océan !',
    note: 'Sébastien le crabe en mode calypso.',
  },
  {
    song: 'Partir là-bas',
    film: 'La Petite Sirène',
    lineStart: 'Je voudrais partir là-bas...',
    lineEnd: 'Voir le monde d’en haut et marcher !',
    note: 'Le rêve d’Ariel dans sa grotte.',
  },
  {
    song: 'Histoire éternelle',
    film: 'La Belle et la Bête',
    lineStart: 'Histoire éternelle, qu’on ne croit jamais...',
    lineEnd: 'De deux inconnus qu’un geste imprévu rapproche en secret !',
    note: 'La valse dans la salle de bal.',
  },
  {
    song: 'C’est la fête',
    film: 'La Belle et la Bête',
    lineStart: 'C’est la fête, c’est la fête...',
    lineEnd: 'Service garanti parfait !',
    note: 'Lumière mène la vaisselle du château.',
  },
  {
    song: 'Il en faut peu pour être heureux',
    film: 'Le Livre de la Jungle',
    lineStart: 'Il en faut peu pour être heureux, vraiment très peu pour être heureux...',
    lineEnd: 'Il faut se satisfaire du nécessaire !',
    note: 'L’hymne chill de Baloo sur la rivière.',
  },
  {
    song: 'Être un homme comme vous',
    film: 'Le Livre de la Jungle',
    lineStart: 'Oh ! Oubidou ! Je voudrais être comme vous...',
    lineEnd: 'Marcher comme vous, parler comme vous !',
    note: 'Le Roi Louie swingue dans les ruines.',
  },
  {
    song: 'Tout le monde veut devenir un cat',
    film: 'Les Aristochats',
    lineStart: 'Tout le monde veut devenir un cat, parce qu’un chat quand il est cat...',
    lineEnd: 'Retombe sur ses pattes !',
    note: 'Le bœuf jazz sur les toits de Paris.',
  },
  {
    song: 'Comme un homme',
    film: 'Mulan',
    lineStart: 'Sois plus violent que le cours du torrent, sois plus puissant...',
    lineEnd: 'Que les ouragans !',
    note: 'L’entraînement musclé du capitaine Shang.',
  },
  {
    song: 'L’Air du vent',
    film: 'Pocahontas',
    lineStart: 'As-tu déjà entendu le loup hurler à la lune bleue...',
    lineEnd: 'Ou demandé au lynx pourquoi il sourit ?!',
    note: 'Oscar de la meilleure chanson en 1996.',
  },
  {
    song: 'Un jour mon prince viendra',
    film: 'Blanche-Neige et les Sept Nains',
    lineStart: 'Un jour mon prince viendra, un jour on s’aimera...',
    lineEnd: 'Dans son château heureux, s’en allant tous les deux !',
    note: 'Première chanson romantique culte Disney (1937).',
  },
  {
    song: 'Je suis ton ami',
    film: 'Toy Story',
    lineStart: 'Je suis ton ami, oui je suis ton ami...',
    lineEnd: 'Si la route te semble longue et dure !',
    note: 'Chantée en VF par CharlÉlie Couture.',
  },
  {
    song: 'Le Bleu lumière',
    film: 'Vaiana, la légende du bout du monde',
    lineStart: 'Le ciel appelle la mer et moi je pars...',
    lineEnd: 'Là-bas tout au bout du monde !',
    note: 'Vaiana franchit enfin le récif.',
  },
  {
    song: 'Ne parlons pas de Bruno',
    film: 'Encanto : La Fantastique Famille Madrigal',
    lineStart: 'Ne parlons pas de Bruno...',
    lineEnd: 'No, no, no !',
    note: 'N°1 des ventes US devant Libérée, Délivrée.',
  },
  {
    song: 'Où est la vraie vie ?',
    film: 'Raiponce',
    lineStart: '7h00 du matin, je nettoie le sol et puis je balaie...',
    lineEnd: 'Et je cire !',
    note: 'La routine de Raiponce dans sa tour.',
  },
  {
    song: 'De zéro en héros',
    film: 'Hercule',
    lineStart: 'En moins de temps qu’il n’en faut pour dire...',
    lineEnd: 'Zéro ! Hercule devint un vrai héros !',
    note: 'Les cinq Muses version gospel.',
  },
  {
    song: 'Ne me quitte pas (Remember Me)',
    film: 'Coco',
    lineStart: 'Ne m’oublie pas, même si je dois m’en aller loin de toi...',
    lineEnd: 'Ne m’oublie pas, et garde-moi tout près de toi !',
    note: 'La berceuse écrite par Héctor pour Coco.',
  },
  {
    song: 'Je veux savoir',
    film: 'Tarzan',
    lineStart: 'Je veux savoir, pourquoi ces inconnus...',
    lineEnd: 'Qui me ressemblent tant sont venus !',
    note: 'Chantée en français par Phil Collins lui-même.',
  },
  {
    song: 'Quand on prie la bonne étoile',
    film: 'Pinocchio',
    lineStart: 'Quand on prie la bonne étoile, rien n’est impossible...',
    lineEnd: 'Le ciel accomplit tous les vœux !',
    note: 'L’hymne officiel des génériques Disney.',
  },
];

interface DisneyFactEntry {
  trueStmt: string;
  falseStmt: string;
  explanation: string;
  difficulty: DifficultyLevel;
}

/**
 * Les falseStmt sont des légendes urbaines Disney célèbres et crédibles !
 */
const DISNEY_TRIVIA_FACTS: DisneyFactEntry[] = [
  {
    trueStmt: 'Walt Disney a prêté lui-même sa voix à Mickey Mouse pendant près de vingt ans',
    falseStmt: 'À sa mort en 1966, Walt Disney a été cryogénisé en secret dans un caisson californien',
    explanation: 'Mythe de la cryogénisation : Walt Disney a en réalité été incinéré le 17 décembre 1966 !',
    difficulty: 'moyen',
  },
  {
    trueStmt: 'Les rugissements du « Roi Lion » combinent des cris de tigres et la voix de Frank Welker dans une poubelle',
    falseStmt: 'Les réalisateurs du « Roi Lion » ont enregistré exclusivement de vrais lions sauvages au Kenya',
    explanation: 'Les vrais lions rugissaient trop mollement au micro : on a utilisé des tigres et une poubelle métallique !',
    difficulty: 'moyen',
  },
  {
    trueStmt: 'Elsa devait être la méchante de « La Reine des Neiges » jusqu’à la création de « Let It Go »',
    falseStmt: 'Dans le roman d’Andersen, la Reine des Neiges est la propre sœur aînée de la petite héroïne',
    explanation: 'Chez Andersen, la Reine des Neiges enlève Kay et n’a aucun lien familial avec Gerda !',
    difficulty: 'moyen',
  },
  {
    trueStmt: '« Toy Story » a failli être annulé en 1993 parce que Woody était jugé odieux et insupportable',
    falseStmt: 'Buzz l’Éclair devait s’appeler « Neil Armstrong Jr. » mais la NASA a bloqué le nom',
    explanation: 'Woody était un tyran dans le 1er script ; quant à Buzz, son prénom vient de Buzz Aldrin !',
    difficulty: 'difficile',
  },
  {
    trueStmt: 'Le code « A113 » caché chez Pixar correspond au numéro d’une salle de classe de CalArts',
    falseStmt: 'Les fameux lemmings qui sautent d’une falaise dans le docu Disney « Le Désert blanc » faisaient une migration naturelle',
    explanation: 'Scandale avéré : l’équipe Disney de 1958 a poussé et jeté des lemmings achetés pour fabriquer la scène !',
    difficulty: 'difficile',
  },
  {
    trueStmt: 'La lampe sautillante et le ballon étoilé de Pixar viennent d’un court-métrage de 1986 (Luxo Jr.)',
    falseStmt: 'Le logo de la lampe Pixar a été créé spécialement pour « Monstres & Cie » en 2001',
    explanation: 'Luxo Jr. date de 1986, bien avant Toy Story et Monstres & Cie !',
    difficulty: 'moyen',
  },
  {
    trueStmt: 'Pour « Tarzan » (1999), Phil Collins a enregistré lui-même ses chansons en français',
    falseStmt: 'La BO française de « Tarzan » a été interprétée par Jean-Jacques Goldman',
    explanation: 'C’est bien Phil Collins qui chante en français (avec son petit accent britannique charmant) !',
    difficulty: 'moyen',
  },
  {
    trueStmt: 'Dans « Aladdin », les animateurs se sont inspirés du visage de Tom Cruise pour dessiner Aladdin',
    falseStmt: 'Dans « Aladdin », le personnage de Jasmine est visuellement inspiré de Julia Roberts',
    explanation: 'Jasmine a été dessinée d’après Jennifer Connelly (et la sœur de l’animateur Mark Henn), pas Julia Roberts !',
    difficulty: 'difficile',
  },
  {
    trueStmt: 'Le camion « Pizza Planet » apparaît caché en clin d’œil dans presque tous les films Pixar',
    falseStmt: 'La camionnette Pizza Planet n’a plus jamais été montrée après « Toy Story 1 »',
    explanation: 'On la retrouve partout, même sculptée en bois dans « Rebelle » au Moyen Âge !',
    difficulty: 'moyen',
  },
  {
    trueStmt: 'Pour « Blanche-Neige », Walt Disney reçut un Oscar spécial avec 1 grande statuette et 7 minuscules',
    falseStmt: '« Blanche-Neige et les Sept Nains » fit un tel flop en 1937 que Disney perdit ses studios',
    explanation: 'Blanche-Neige fut le plus gros succès de l’histoire du cinéma à sa sortie en 1937 !',
    difficulty: 'moyen',
  },
  {
    trueStmt: 'Dans « Zootopie », le présentateur du JT change d’espèce animale selon le pays de sortie',
    falseStmt: '« Le Roi Lion » est l’adaptation officielle d’une pièce écrite par Molière',
    explanation: 'C’est « Hamlet » de Shakespeare qui inspire Le Roi Lion (et pas Molière) !',
    difficulty: 'moyen',
  },
  {
    trueStmt: 'Dans « Vice-Versa », le personnage de Joie ne projette aucune ombre au sol',
    falseStmt: 'Dans « Bambi », le chasseur qui tue la mère apparaît dans la scène finale du procès',
    explanation: 'L’Homme n’apparaît jamais à l’écran dans Bambi : c’est une menace invisible !',
    difficulty: 'difficile',
  },
  {
    trueStmt: 'Disney a rebaptisé « Moana » en « Vaiana » en Europe pour des raisons de marque et d’homonymie',
    falseStmt: 'Disneyland Paris a ouvert ses portes à Marne-la-Vallée en 1986',
    explanation: 'Euro Disneyland a ouvert en avril 1992 (pas 1986) !',
    difficulty: 'moyen',
  },
  {
    trueStmt: 'Dans « Le Livre de la Jungle », les quatre vautours coiffés en bol parodient les Beatles',
    falseStmt: 'Les Beatles ont refusé de doubler les vautours uniquement parce qu’ils réclamaient 10 millions de dollars',
    explanation: 'Ils avaient déjà l’accord de principe du manager, mais John Lennon a dit non car il ne voulait pas faire un film d’animation Disney !',
    difficulty: 'difficile',
  },
];

interface DisneyQuoteEntry {
  quote: string;
  film: string;
  character: string;
  context: string;
}

const DISNEY_QUOTES: DisneyQuoteEntry[] = [
  {
    quote: 'Vers l’infini et au-delà !',
    film: 'Toy Story',
    character: 'Buzz l’Éclair',
    context: 'Devise du ranger de l’espace.',
  },
  {
    quote: 'Miroir, miroir sur le mur, qui a beauté parfaite et pure ?',
    film: 'Blanche-Neige et les Sept Nains',
    character: 'La Méchante Reine',
    context: 'Le déclencheur de toute la jalousie royale.',
  },
  {
    quote: 'Je t’ai à l’œil, Razowski. Toujours à l’œil.',
    film: 'Monstres & Cie',
    character: 'Germaine',
    context: 'La secrétaire limace qui surveille les dossiers !',
  },
  {
    quote: 'Pas de cape !',
    film: 'Les Indestructibles',
    character: 'Edna Mode',
    context: 'Règle n°1 contre les accidents de turbine.',
  },
  {
    quote: 'Nage droit devant toi, nage droit devant toi !',
    film: 'Le Monde de Nemo',
    character: 'Dory',
    context: 'Le mantra anti-amnésie au fond de l’océan.',
  },
  {
    quote: 'Longue vie au roi.',
    film: 'Le Roi Lion',
    character: 'Scar',
    context: 'Juste avant de lâcher Mufasa dans le ravin.',
  },
  {
    quote: 'Déshonneur sur toi, déshonneur sur ta vache !',
    film: 'Mulan',
    character: 'Mushu',
    context: 'Le dragon vexe prend des notes.',
  },
  {
    quote: 'Tu n’as jamais eu un ami comme moi !',
    film: 'Aladdin',
    character: 'Le Génie',
    context: 'Show jazz dans la Caverne aux Merveilles.',
  },
  {
    quote: 'Tout le monde peut cuisiner !',
    film: 'Ratatouille',
    character: 'Auguste Gusteau',
    context: 'La devise gravée sur son livre.',
  },
  {
    quote: 'Abaisse le levier, Kronk ! Pas celui-là !!',
    film: 'Kuzco, l’empereur mégalo',
    character: 'Yzma',
    context: 'L’entrée secrète qui finit dans les crocodiles.',
  },
  {
    quote: 'Le passé peut faire mal. Mais à mon sens, on peut soit le fuir, soit tout en apprendre.',
    film: 'Le Roi Lion',
    character: 'Rafiki',
    context: 'Le coup de bâton du mandrill sur Simba !',
  },
  {
    quote: 'J’ai un serpent dans ma botte !',
    film: 'Toy Story',
    character: 'Woody',
    context: 'Phrase vocale quand on tire sa ficelle.',
  },
  {
    quote: 'Chérie, où est mon super-costume ?',
    film: 'Les Indestructibles',
    character: 'Frozone',
    context: 'Pendant qu’un robot géant rase la ville.',
  },
  {
    quote: 'Certaines personnes valent bien qu’on fonde pour elles.',
    film: 'La Reine des Neiges',
    character: 'Olaf',
    context: 'Devant la cheminée avec Anna.',
  },
  {
    quote: 'Les poissons sont nos amis, pas de la nourriture !',
    film: 'Le Monde de Nemo',
    character: 'Bruce le requin',
    context: 'Club des requins végétariens anonymes.',
  },
  {
    quote: 'L’aventure est là-bas !',
    film: 'Là-haut',
    character: 'Ellie et Carl',
    context: 'Devise du carnet d’aventures.',
  },
  {
    quote: 'Ka-chow !',
    film: 'Cars',
    character: 'Flash McQueen',
    context: 'Le slogan devant les photographes.',
  },
  {
    quote: 'C’est une vraie poêle à frire ! Qui savait ?',
    film: 'Raiponce',
    character: 'Flynn Rider',
    context: 'L’arme la plus redoutable de Corona.',
  },
  {
    quote: 'Moi, j’aime quand ça brille !',
    film: 'Vaiana, la légende du bout du monde',
    character: 'Tamatoa le crabe géant',
    context: 'Le crabe obsédé par l’or.',
  },
  {
    quote: 'Ne parlons pas de Bruno, no, no, no !',
    film: 'Encanto : La Fantastique Famille Madrigal',
    character: 'Pepa et la famille Madrigal',
    context: 'Le refrain que tout le monde chante malgré l’interdiction.',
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

export function generateDisneyPackQuestions(): Question[] {
  const out: Question[] = [];
  let seq = 1;

  for (const q of CURATED_DISNEY_QUESTIONS) {
    out.push({
      id: `disney-cur-${seq++}`,
      category: 'disney',
      ...q,
    });
  }

  const rng = createSeededRng(202612049);

  // 1. Villains (no year spoiler!) (~350 questions)
  const filmsWithVillains = DISNEY_FILMS.filter((f) => Boolean(f.villain));
  const seenVillains = new Set<string>();
  let cVillain = 0;
  let guard = 0;
  while (cVillain < 350 && guard < 20000) {
    guard++;
    const tIdx = Math.floor(rng() * filmsWithVillains.length);
    const target = filmsWithVillains[tIdx];
    const others = pickDistinctIndices(rng, filmsWithVillains.length, 3, tIdx);
    if (others.length < 3) continue;
    const opts: [string, string, string, string] = [
      target.villain!,
      filmsWithVillains[others[0]].villain!,
      filmsWithVillains[others[1]].villain!,
      filmsWithVillains[others[2]].villain!,
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${tIdx}|${others.slice().sort().join(',')}`;
    if (seenVillains.has(key)) continue;
    seenVillains.add(key);
    cVillain++;
    out.push({
      id: `disney-vil-${seq++}`,
      category: 'disney',
      subType: 'disney-villain',
      theme: 'Méchants mythiques de Disney & Pixar',
      difficulty: 'moyen',
      prompt: `Qui est le méchant principal de « ${target.title} » ?`,
      options: opts,
      correctIndex: 0,
      punchline: `${target.villain} (${target.year}) face à ${target.hero} !`,
    });
  }

  // 2. Sidekicks (only non-spoiling titles!) (~320 questions)
  const sidekickFilms = DISNEY_FILMS.filter((f) => !hasTitleOverlap(f.title, f.sidekick));
  const seenSidekicks = new Set<string>();
  let cSidekick = 0;
  guard = 0;
  while (cSidekick < 320 && guard < 20000) {
    guard++;
    const tIdx = Math.floor(rng() * sidekickFilms.length);
    const target = sidekickFilms[tIdx];
    const others = pickDistinctIndices(rng, sidekickFilms.length, 3, tIdx);
    if (others.length < 3) continue;
    const opts: [string, string, string, string] = [
      target.sidekick,
      sidekickFilms[others[0]].sidekick,
      sidekickFilms[others[1]].sidekick,
      sidekickFilms[others[2]].sidekick,
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${tIdx}|${others.slice().sort().join(',')}`;
    if (seenSidekicks.has(key)) continue;
    seenSidekicks.add(key);
    cSidekick++;
    out.push({
      id: `disney-side-${seq++}`,
      category: 'disney',
      subType: 'disney-sidekick',
      theme: 'Compagnons & Second rôles cultes',
      difficulty: 'moyen',
      prompt: `Quel acolyte épaule le héros dans « ${target.title} » ?`,
      options: opts,
      correctIndex: 0,
      punchline: `${target.sidekick} — incontournables dans « ${target.title} » (${target.year}) !`,
    });
  }

  // 3. Heroes (ONLY films whose title doesn't give away the hero!) (~280 questions)
  const nonSpoilerHeroFilms = DISNEY_FILMS.filter((f) => !hasTitleOverlap(f.title, f.hero));
  const seenHeroes = new Set<string>();
  let cHero = 0;
  guard = 0;
  while (cHero < 280 && guard < 20000) {
    guard++;
    const tIdx = Math.floor(rng() * nonSpoilerHeroFilms.length);
    const target = nonSpoilerHeroFilms[tIdx];
    const others = pickDistinctIndices(rng, nonSpoilerHeroFilms.length, 3, tIdx);
    if (others.length < 3) continue;
    const opts: [string, string, string, string] = [
      target.hero,
      nonSpoilerHeroFilms[others[0]].hero,
      nonSpoilerHeroFilms[others[1]].hero,
      nonSpoilerHeroFilms[others[2]].hero,
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${tIdx}|${others.slice().sort().join(',')}`;
    if (seenHeroes.has(key)) continue;
    seenHeroes.add(key);
    cHero++;
    out.push({
      id: `disney-hero-${seq++}`,
      category: 'disney',
      subType: 'disney-hero',
      theme: 'Héros & Héroïnes Disney / Pixar',
      difficulty: 'moyen',
      prompt: `Quel héros porte l’histoire de « ${target.title} » ?`,
      options: opts,
      correctIndex: 0,
      punchline: `${target.hero} (${target.year}) avec ${target.sidekick} !`,
    });
  }

  // 4. Settings (~320 questions)
  const seenSettings = new Set<string>();
  let cSet = 0;
  guard = 0;
  while (cSet < 320 && guard < 20000) {
    guard++;
    const tIdx = Math.floor(rng() * DISNEY_FILMS.length);
    const target = DISNEY_FILMS[tIdx];
    const others = pickDistinctIndices(rng, DISNEY_FILMS.length, 3, tIdx);
    if (others.length < 3) continue;
    const opts: [string, string, string, string] = [
      target.setting,
      DISNEY_FILMS[others[0]].setting,
      DISNEY_FILMS[others[1]].setting,
      DISNEY_FILMS[others[2]].setting,
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${tIdx}|${others.slice().sort().join(',')}`;
    if (seenSettings.has(key)) continue;
    seenSettings.add(key);
    cSet++;
    out.push({
      id: `disney-set-${seq++}`,
      category: 'disney',
      subType: 'disney-setting',
      theme: 'Univers & Lieux cultes Disney',
      difficulty: 'moyen',
      prompt: `Quel est le décor principal de « ${target.title} » ?`,
      options: opts,
      correctIndex: 0,
      punchline: `${target.setting} (${target.year}) !`,
    });
  }

  // 5. Chrono First (~360 questions)
  const seenChronoFirst = new Set<string>();
  let cFirst = 0;
  guard = 0;
  while (cFirst < 360 && guard < 25000) {
    guard++;
    const idx = pickDistinctIndices(rng, DISNEY_FILMS.length, 4);
    if (idx.length < 4) continue;
    const group = idx.map((i) => DISNEY_FILMS[i]);
    if (new Set(group.map((g) => g.year)).size !== 4) continue;
    const sorted = [...group].sort((a, b) => a.year - b.year);
    const key = idx.slice().sort().join(',');
    if (seenChronoFirst.has(key)) continue;
    seenChronoFirst.add(key);
    cFirst++;
    out.push({
      id: `disney-first-${seq++}`,
      category: 'disney',
      subType: 'disney-chrono-first',
      theme: 'Chronologie Disney & Pixar',
      difficulty: 'moyen',
      prompt: 'Lequel de ces films Disney / Pixar est sorti EN PREMIER ?',
      options: [sorted[0].title, sorted[1].title, sorted[2].title, sorted[3].title],
      correctIndex: 0,
      punchline: `${sorted[0].title} (${sorted[0].year}), avant ${sorted[1].title} (${sorted[1].year}).`,
    });
  }

  // 6. Chrono Last (~320 questions)
  const seenChronoLast = new Set<string>();
  let cLast = 0;
  guard = 0;
  while (cLast < 320 && guard < 25000) {
    guard++;
    const idx = pickDistinctIndices(rng, DISNEY_FILMS.length, 4);
    if (idx.length < 4) continue;
    const group = idx.map((i) => DISNEY_FILMS[i]);
    if (new Set(group.map((g) => g.year)).size !== 4) continue;
    const sorted = [...group].sort((a, b) => b.year - a.year);
    const key = idx.slice().sort().join(',');
    if (seenChronoLast.has(key)) continue;
    seenChronoLast.add(key);
    cLast++;
    out.push({
      id: `disney-last-${seq++}`,
      category: 'disney',
      subType: 'disney-chrono-last',
      theme: 'Chronologie Disney & Pixar',
      difficulty: 'difficile',
      prompt: 'Lequel de ces films Disney / Pixar est le PLUS RÉCENT ?',
      options: [sorted[0].title, sorted[1].title, sorted[2].title, sorted[3].title],
      correctIndex: 0,
      punchline: `${sorted[0].title} (${sorted[0].year}), devant ${sorted[1].title} (${sorted[1].year}).`,
    });
  }

  // 7. Song -> Film (~350 questions)
  const seenSongFilm = new Set<string>();
  let cSongFilm = 0;
  guard = 0;
  while (cSongFilm < 350 && guard < 25000) {
    guard++;
    const tIdx = Math.floor(rng() * DISNEY_SONGS.length);
    const target = DISNEY_SONGS[tIdx];
    const others = pickDistinctIndices(rng, DISNEY_SONGS.length, 3, tIdx);
    if (others.length < 3) continue;
    const opts: [string, string, string, string] = [
      target.film,
      DISNEY_SONGS[others[0]].film,
      DISNEY_SONGS[others[1]].film,
      DISNEY_SONGS[others[2]].film,
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${tIdx}|${opts.slice(1).sort().join(',')}`;
    if (seenSongFilm.has(key)) continue;
    seenSongFilm.add(key);
    cSongFilm++;
    out.push({
      id: `disney-songfilm-${seq++}`,
      category: 'disney',
      subType: 'disney-song-film',
      theme: 'Chansons cultes Disney (VF)',
      difficulty: 'moyen',
      prompt: `Dans quel film entend-on « ${target.song} » ?`,
      options: opts,
      correctIndex: 0,
      punchline: `« ${target.song} » — ${target.film}. ${target.note}`,
    });
  }

  // 8. Lyrics completion (~350 questions)
  const seenLyrics = new Set<string>();
  let cLyrics = 0;
  guard = 0;
  while (cLyrics < 350 && guard < 25000) {
    guard++;
    const tIdx = Math.floor(rng() * DISNEY_SONGS.length);
    const target = DISNEY_SONGS[tIdx];
    const others = pickDistinctIndices(rng, DISNEY_SONGS.length, 3, tIdx);
    if (others.length < 3) continue;
    const opts: [string, string, string, string] = [
      target.lineEnd,
      DISNEY_SONGS[others[0]].lineEnd,
      DISNEY_SONGS[others[1]].lineEnd,
      DISNEY_SONGS[others[2]].lineEnd,
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${tIdx}|${others.slice().sort().join(',')}`;
    if (seenLyrics.has(key)) continue;
    seenLyrics.add(key);
    cLyrics++;
    out.push({
      id: `disney-lyr-${seq++}`,
      category: 'disney',
      subType: 'disney-lyrics',
      theme: 'Paroles cultes Disney à compléter',
      difficulty: 'facile',
      prompt: `Complète (« ${target.song} ») : « ${target.lineStart} »`,
      options: opts,
      correctIndex: 0,
      punchline: `${target.lineStart} ${target.lineEnd} — ${target.note}`,
    });
  }

  // 9. Quote -> Character (without film spoiler if obvious, clean and tight!) (~320 questions)
  const seenQuoteWho = new Set<string>();
  let cQuoteWho = 0;
  guard = 0;
  while (cQuoteWho < 320 && guard < 25000) {
    guard++;
    const tIdx = Math.floor(rng() * DISNEY_QUOTES.length);
    const target = DISNEY_QUOTES[tIdx];
    const others = pickDistinctIndices(rng, DISNEY_QUOTES.length, 3, tIdx);
    if (others.length < 3) continue;
    const opts: [string, string, string, string] = [
      target.character,
      DISNEY_QUOTES[others[0]].character,
      DISNEY_QUOTES[others[1]].character,
      DISNEY_QUOTES[others[2]].character,
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${tIdx}|${opts.slice(1).sort().join(',')}`;
    if (seenQuoteWho.has(key)) continue;
    seenQuoteWho.add(key);
    cQuoteWho++;
    out.push({
      id: `disney-qwho-${seq++}`,
      category: 'disney',
      subType: 'disney-quote-who',
      theme: 'Répliques cultes Disney & Pixar',
      difficulty: 'moyen',
      prompt: `Qui balance cette réplique : « ${target.quote} » ?`,
      options: opts,
      correctIndex: 0,
      punchline: `${target.character} dans « ${target.film} » — ${target.context}`,
    });
  }

  // 10. Quote -> Film (~320 questions)
  const seenQuoteFilm = new Set<string>();
  let cQuoteFilm = 0;
  guard = 0;
  while (cQuoteFilm < 320 && guard < 25000) {
    guard++;
    const tIdx = Math.floor(rng() * DISNEY_QUOTES.length);
    const target = DISNEY_QUOTES[tIdx];
    const others = pickDistinctIndices(rng, DISNEY_QUOTES.length, 3, tIdx);
    if (others.length < 3) continue;
    const opts: [string, string, string, string] = [
      target.film,
      DISNEY_QUOTES[others[0]].film,
      DISNEY_QUOTES[others[1]].film,
      DISNEY_QUOTES[others[2]].film,
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${tIdx}|${opts.slice(1).sort().join(',')}`;
    if (seenQuoteFilm.has(key)) continue;
    seenQuoteFilm.add(key);
    cQuoteFilm++;
    out.push({
      id: `disney-qfilm-${seq++}`,
      category: 'disney',
      subType: 'disney-quote-film',
      theme: 'Répliques cultes Disney & Pixar',
      difficulty: 'moyen',
      prompt: `Dans quel film entend-on : « ${target.quote} » ?`,
      options: opts,
      correctIndex: 0,
      punchline: `${target.character} dans « ${target.film} » — ${target.context}`,
    });
  }

  // 11. Find TRUE trivia fact (~320 questions)
  const seenTrueFact = new Set<string>();
  let cTrue = 0;
  guard = 0;
  while (cTrue < 320 && guard < 25000) {
    guard++;
    const tIdx = Math.floor(rng() * DISNEY_TRIVIA_FACTS.length);
    const others = pickDistinctIndices(rng, DISNEY_TRIVIA_FACTS.length, 3, tIdx);
    if (others.length < 3) continue;
    const target = DISNEY_TRIVIA_FACTS[tIdx];
    const opts: [string, string, string, string] = [
      target.trueStmt,
      DISNEY_TRIVIA_FACTS[others[0]].falseStmt,
      DISNEY_TRIVIA_FACTS[others[1]].falseStmt,
      DISNEY_TRIVIA_FACTS[others[2]].falseStmt,
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${tIdx}|${others.slice().sort().join(',')}`;
    if (seenTrueFact.has(key)) continue;
    seenTrueFact.add(key);
    cTrue++;
    out.push({
      id: `disney-true-${seq++}`,
      category: 'disney',
      subType: 'disney-fact-true',
      theme: 'Secrets de studio Disney & Pixar',
      difficulty: target.difficulty,
      prompt: 'Trois légendes bidon sur Disney/Pixar, un vrai secret. Lequel est VRAI ?',
      options: opts,
      correctIndex: 0,
      punchline: target.explanation,
    });
  }

  // 12. Find FALSE trivia fact (~250 questions)
  const seenFalseFact = new Set<string>();
  let cFalse = 0;
  guard = 0;
  while (cFalse < 250 && guard < 25000) {
    guard++;
    const fIdx = Math.floor(rng() * DISNEY_TRIVIA_FACTS.length);
    const others = pickDistinctIndices(rng, DISNEY_TRIVIA_FACTS.length, 3, fIdx);
    if (others.length < 3) continue;
    const target = DISNEY_TRIVIA_FACTS[fIdx];
    const opts: [string, string, string, string] = [
      target.falseStmt,
      DISNEY_TRIVIA_FACTS[others[0]].trueStmt,
      DISNEY_TRIVIA_FACTS[others[1]].trueStmt,
      DISNEY_TRIVIA_FACTS[others[2]].trueStmt,
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${fIdx}|${others.slice().sort().join(',')}`;
    if (seenFalseFact.has(key)) continue;
    seenFalseFact.add(key);
    cFalse++;
    out.push({
      id: `disney-false-${seq++}`,
      category: 'disney',
      subType: 'disney-fact-false',
      theme: 'Secrets Disney · Vrai ou Intox ?',
      difficulty: 'difficile',
      prompt: 'Trois vrais secrets Disney/Pixar, une légende urbaine. Repère l’INTOX !',
      options: opts,
      correctIndex: 0,
      punchline: `Intox ! ${target.explanation}`,
    });
  }

  // 13. Vrai ou Faux Disney & Pixar
  const cleanDisneyStmt = (s: string) => s.replace(/\s*\([^)]*\)/g, '').trim();
  for (let i = 0; i < DISNEY_TRIVIA_FACTS.length; i++) {
    const f = DISNEY_TRIVIA_FACTS[i];
    out.push({
      id: `disney-vf-t-${seq++}`,
      category: 'disney',
      subType: 'disney-vf',
      theme: 'Disney & Pixar · Vrai ou Faux ?',
      difficulty: f.difficulty,
      prompt: `Vrai ou Faux : ${cleanDisneyStmt(f.trueStmt)}.`,
      options: ['Vrai', 'Faux'],
      correctIndex: 0,
      punchline: `Vrai ! ${f.explanation}`,
    });
    out.push({
      id: `disney-vf-f-${seq++}`,
      category: 'disney',
      subType: 'disney-vf',
      theme: 'Disney & Pixar · Vrai ou Faux ?',
      difficulty: f.difficulty,
      prompt: `Vrai ou Faux : ${cleanDisneyStmt(f.falseStmt)}.`,
      options: ['Vrai', 'Faux'],
      correctIndex: 1,
      punchline: `Faux ! ${f.explanation}`,
    });
  }

  // 14. Binary duels Disney Animation vs Pixar + traps
  const binaryDisneyQuestions: Array<Omit<Question, 'id' | 'category'>> = [
    {
      subType: 'disney-binary',
      theme: 'Disney vs Pixar · Duel binaire',
      difficulty: 'facile',
      prompt: 'Quel studio a produit « Toy Story » (1995) ?',
      options: ['Pixar', 'Walt Disney Animation'],
      correctIndex: 0,
      punchline: 'Pixar ! Le tout premier long-métrage 100 % en images de synthèse.',
    },
    {
      subType: 'disney-binary',
      theme: 'Disney vs Pixar · Duel binaire',
      difficulty: 'facile',
      prompt: 'Quel studio a produit « La Reine des Neiges » (2013) ?',
      options: ['Walt Disney Animation', 'Pixar'],
      correctIndex: 0,
      punchline: 'Walt Disney Animation Studios (pas Pixar) !',
    },
    {
      subType: 'disney-binary',
      theme: 'Disney vs Pixar · Duel binaire',
      difficulty: 'moyen',
      prompt: 'Quel studio a créé « Raiponce » (2010) ?',
      options: ['Walt Disney Animation', 'Pixar'],
      correctIndex: 0,
      punchline: 'Walt Disney Animation Studios — souvent confondu avec Pixar à cause de la 3D !',
    },
    {
      subType: 'disney-binary',
      theme: 'Disney vs Pixar · Duel binaire',
      difficulty: 'moyen',
      prompt: 'Quel studio a réalisé « Vice-Versa » (2015) ?',
      options: ['Pixar', 'Walt Disney Animation'],
      correctIndex: 0,
      punchline: 'Pixar Animation Studios (réalisé par Pete Docter) !',
    },
    {
      subType: 'disney-binary',
      theme: 'Disney vs Pixar · Duel binaire',
      difficulty: 'moyen',
      prompt: 'Quel studio a créé « Les Nouveaux Héros » (Baymax) ?',
      options: ['Walt Disney Animation', 'Pixar'],
      correctIndex: 0,
      punchline: 'Walt Disney Animation Studios (inspiré d’un comics Marvel) !',
    },
    {
      subType: 'disney-binary',
      theme: 'Disney vs Pixar · Duel binaire',
      difficulty: 'moyen',
      prompt: 'Quel studio a produit « Zootopie » (2016) ?',
      options: ['Walt Disney Animation', 'Pixar'],
      correctIndex: 0,
      punchline: 'Walt Disney Animation Studios !',
    },
    {
      subType: 'disney-binary',
      theme: 'Disney vs Pixar · Duel binaire',
      difficulty: 'facile',
      prompt: 'Quel studio a créé « Coco » (2017) ?',
      options: ['Pixar', 'Walt Disney Animation'],
      correctIndex: 0,
      punchline: 'Pixar ! Oscar du meilleur film d’animation en 2018.',
    },
    {
      subType: 'disney-binary',
      theme: 'Disney vs Pixar · Duel binaire',
      difficulty: 'moyen',
      prompt: 'Quel studio a réalisé « Vaiana » (2016) ?',
      options: ['Walt Disney Animation', 'Pixar'],
      correctIndex: 0,
      punchline: 'Walt Disney Animation Studios !',
    },
    {
      subType: 'disney-binary',
      theme: 'Disney vs Pixar · Duel binaire',
      difficulty: 'moyen',
      prompt: 'Combien de doigts possède Mickey Mouse à chaque main ?',
      options: ['4 doigts', '5 doigts'],
      correctIndex: 0,
      punchline: '4 doigts seulement : Walt trouvait que 5 doigts ressemblaient à un régime de bananes !',
    },
    {
      subType: 'disney-binary',
      theme: 'Disney vs Pixar · Duel binaire',
      difficulty: 'facile',
      prompt: 'Walt Disney a-t-il vraiment été cryogénisé à sa mort en 1966 ?',
      options: ['Oui', 'Non'],
      correctIndex: 1,
      punchline: 'Pure légende urbaine : il a été incinéré le 17 décembre 1966 en Californie !',
    },
    {
      subType: 'disney-binary',
      theme: 'Disney vs Pixar · Duel binaire',
      difficulty: 'moyen',
      prompt: 'Qui est sorti EN PREMIER au cinéma ?',
      options: ['Aladdin', 'Le Roi Lion'],
      correctIndex: 0,
      punchline: 'Aladdin est sorti en 1992, Le Roi Lion en 1994 !',
    },
    {
      subType: 'disney-binary',
      theme: 'Disney vs Pixar · Duel binaire',
      difficulty: 'difficile',
      prompt: 'Quelle tragédie de Shakespeare a inspiré le scénario du « Roi Lion » ?',
      options: ['Hamlet', 'Macbeth'],
      correctIndex: 0,
      punchline: 'Hamlet ! Oncle meurtrier, fantôme du père et prince exilé qui hésite à revenir.',
    },
  ];

  for (const bq of binaryDisneyQuestions) {
    out.push({
      id: `disney-bin-${seq++}`,
      category: 'disney',
      ...bq,
    });
  }

  return out;
}
