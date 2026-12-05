import type { DifficultyLevel, Question } from '../types';

/**
 * Catégorie « Harry Potter & Animaux Fantastiques » :
 * Univers du Wizarding World complet : Poudlard, sortilèges, Horcruxes,
 * créatures magiques de Norbert Dragonneau, MACUSA, Grindelwald & pièges de fans.
 */

type CuratedHpItem = Omit<Question, 'id' | 'category'>;

const CURATED_HP_QUESTIONS: CuratedHpItem[] = [
  {
    subType: 'hp-curated',
    theme: 'Harry Potter · Les Reliques de la Mort',
    difficulty: 'moyen',
    prompt: 'Quels sont les trois objets légendaires qui composent les Reliques de la Mort ?',
    options: [
      'La Baguette de Sureau, la Pierre de Résurrection et la Cape d’Invisibilité',
      'L’Épée de Gryffondor, le Choixpeau et la Coupe de Poufsouffle',
      'Le Miroir du Risèd, le Retourneur de Temps et la Carte du Maraudeur',
      'La Baguette de Sureau, le Phénix Fumseck et le Chaudron d’Or',
    ],
    correctIndex: 0,
    punchline: 'Les trois frères Peverell ont demandé chacun un cadeau à la Mort — un seul a fini vieux et serein !',
  },
  {
    subType: 'hp-curated',
    theme: 'Harry Potter · Les Maraudeurs',
    difficulty: 'facile',
    prompt: 'Quelle phrase prononcée baguette en main permet d’effacer la Carte du Maraudeur pour qu’elle redevienne un parchemin vierge ?',
    options: [
      '« Méfait accompli »',
      '« Nox »',
      '« Finite Incantatem »',
      '« Obliviate »',
    ],
    correctIndex: 0,
    punchline: 'Parfait pour cacher à Rogue que tu sais exactement où il traîne dans les couloirs à 2 h du matin.',
  },
  {
    subType: 'hp-curated',
    theme: 'Harry Potter · Les Maraudeurs',
    difficulty: 'moyen',
    prompt: 'Dans l’ordre exact des surnoms des Maraudeurs (Lunard, Queudver, Patmol, Cornedrue), qui est « Cornedrue » (Prongs) ?',
    options: [
      'James Potter',
      'Sirius Black',
      'Remus Lupin',
      'Peter Pettigrow',
    ],
    correctIndex: 0,
    punchline: 'James se transformait en cerf (cornes de cerf = Cornedrue), Sirius en chien noir (Patmol), Lupin en loup-garou (Lunard) et Pettigrow en rat (Queudver) !',
  },
  {
    subType: 'hp-curated',
    theme: 'Animaux Fantastiques · Norbert Dragonneau',
    difficulty: 'moyen',
    prompt: 'Dans « Les Animaux Fantastiques », quel métier exerce Jacob Kowalski avant de croiser la valise de Norbert Dragonneau à New York ?',
    options: [
      'Ouvrier dans une conserverie, rêvant d’ouvrir sa propre boulangerie',
      'Banquier à la Steen National Bank',
      'Chauffeur de taxi à Manhattan',
      'Détective privé au service du MACUSA',
    ],
    correctIndex: 0,
    punchline: 'Son refus de prêt bancaire l’a mené droit aux Niffleurs, puis à la plus belle boulangerie de pâtisseries magiques de New York !',
  },
  {
    subType: 'hp-curated',
    theme: 'Animaux Fantastiques · Créatures',
    difficulty: 'facile',
    prompt: 'Quelle petite créature à fourrure noire et bec de canard raffole de tout ce qui brille au point de cacher bijoux et pièces dans sa poche ventrale ?',
    options: [
      'Le Niffleur',
      'Le Botruc',
      'Le Demiguise',
      'Le Veaudelune',
    ],
    correctIndex: 0,
    punchline: 'Impossible de le lâcher dans une bijouterie ou près de la monnaie de l’addition au bar !',
  },
  {
    subType: 'hp-curated',
    theme: 'Animaux Fantastiques · Norbert Dragonneau',
    difficulty: 'difficile',
    prompt: 'Comment s’appelle le petit Botruc vert particulièrement attachant et anxieux que Norbert garde toujours dans la poche de sa veste ?',
    options: [
      'Pickett',
      'Dougal',
      'Frank',
      'Teddy',
    ],
    correctIndex: 0,
    punchline: 'Pickett adore crocheter les serrures… mais déteste qu’on essaie de le troquer pour s’échapper !',
  },
  {
    subType: 'hp-curated',
    theme: 'Harry Potter · Maisons & Fondateurs',
    difficulty: 'moyen',
    prompt: 'Quel animal figure sur le blason officiel de la maison Serdaigle (Ravenclaw) dans les livres originaux (souvent confondu avec un corbeau à cause des films) ?',
    options: [
      'Un aigle',
      'Un faucon pèlerin',
      'Une chouette harfang',
      'Un hibou grand-duc',
    ],
    correctIndex: 0,
    punchline: 'Et ses vraies couleurs dans les livres sont bleu et bronze, pas bleu et argent ! Le piège classique des fans.',
  },
  {
    subType: 'hp-curated',
    theme: 'Harry Potter · Sortilèges & Potions',
    difficulty: 'moyen',
    prompt: 'Quelle potion d’une extrême complexité permet de prendre l’apparence physique d’une autre personne pendant une heure (avec un cheveu ou un morceau d’ongle) ?',
    options: [
      'Le Polynectar',
      'Le Felix Felicis',
      'L’Amortentia',
      'Le Veritaserum',
    ],
    correctIndex: 0,
    punchline: 'Évite juste d’y glisser un poil de chat par erreur comme Hermione dans la Chambre des Secrets !',
  },
  {
    subType: 'hp-curated',
    theme: 'Harry Potter · Baguettes magiques',
    difficulty: 'difficile',
    prompt: 'Quel cœur magique très particulier partagent les baguettes d’Harry Potter et de Lord Voldemort ?',
    options: [
      'Une plume de queue du même phénix, Fumseck (Fawkes)',
      'Un crin de licorne de la Forêt Interdite',
      'Un ventricule de dragon Boutefeu chinois',
      'Un cheveu de Vélane',
    ],
    correctIndex: 0,
    punchline: 'Fumseck n’a donné que deux plumes dans toute sa vie : les baguettes sœurs, provoquant le Priori Incantatum !',
  },
  {
    subType: 'hp-curated',
    theme: 'Animaux Fantastiques · Le Monde Sorcier US',
    difficulty: 'moyen',
    prompt: 'Quel terme utilisent les sorciers américains (MACUSA) pour désigner les non-sorciers là où les Britanniques disent « Moldu » ?',
    options: [
      'Non-Maj',
      'Cracmol',
      'Sang-Mêlé',
      'Cancrelat',
    ],
    correctIndex: 0,
    punchline: 'En France, dans « Les Crimes de Grindelwald », on dit aussi « Non-Magique » !',
  },
  {
    subType: 'hp-curated',
    theme: 'Animaux Fantastiques · Créatures',
    difficulty: 'moyen',
    prompt: 'Quelle créature serpentine à ailes de Norbert Dragonneau est « choranaptyxique », c’est-à-dire capable de grandir ou rétrécir pour remplir n’importe quel espace ?',
    options: [
      'L’Occamy',
      'L’Oiseau-Tonnerre (Thunderbird)',
      'Le Zouwu',
      'Le Graphorne',
    ],
    correctIndex: 0,
    punchline: 'Et ses œufs ont une coquille en argent pur — de quoi rendre jaloux tous les Niffleurs du quartier !',
  },
  {
    subType: 'hp-curated',
    theme: 'Harry Potter · Quidditch',
    difficulty: 'facile',
    prompt: 'Combien de points rapporte la capture du Vif d’or au Quidditch (ce qui met également fin au match) ?',
    options: ['150 points', '100 points', '200 points', '50 points'],
    correctIndex: 0,
    punchline: 'Assez pour permettre à Viktor Krum d’attraper le Vif d’or… tout en perdant quand même la finale contre l’Irlande !',
  },
  {
    subType: 'hp-curated',
    theme: 'Harry Potter · Personnages & Famille',
    difficulty: 'moyen',
    prompt: 'Sous quel nom complet de jeune fille Minerva McGonagall ou Hermione Granger ne s’appellent-elles PAS — mais quel est le deuxième prénom d’Hermione ?',
    options: [
      'Jean',
      'rose',
      'Jane',
      'Marie',
    ],
    correctIndex: 0,
    punchline: 'Hermione Jean Granger (en hommage à sa famille, et identique au deuxième prénom de Dolores Ombrage dans certains guides !).',
  },
  {
    subType: 'hp-curated',
    theme: 'Harry Potter · Poudlard',
    difficulty: 'difficile',
    prompt: 'Comment s’appelle le concierge de Poudlard qui déteste les élèves, mais qui possède une chatte baptisée Miss Teigne ?',
    options: [
      'Argus Rusard (Argus Filch)',
      'Horace Slughorn',
      'Mondingus Fletcher',
      'Cuthbert Binns',
    ],
    correctIndex: 0,
    punchline: 'C’est un Cracmol (né de parents sorciers mais sans magie) qui essaie en cachette la méthode « Vitamagic ».',
  },
  {
    subType: 'hp-curated',
    theme: 'Animaux Fantastiques · Les Secrets de Dumbledore',
    difficulty: 'moyen',
    prompt: 'Quelle créature mythique dans « Les Secrets de Dumbledore » peut voir dans l’âme humaine et s’incliner devant la personne au cœur le plus pur pour désigner le chef suprême des sorciers ?',
    options: [
      'Le Qilin',
      'Le Kelpie',
      'Le Sombral',
      'Le Matagot',
    ],
    correctIndex: 0,
    punchline: 'Même Grindelwald avait monté une entourloupe de zombi sur un bébé Qilin pour truquer l’élection au Bhoutan !',
  },
  {
    subType: 'hp-curated',
    theme: 'Harry Potter · Horcruxes',
    difficulty: 'difficile',
    prompt: 'Qui détruit finalement le diadème de Serdaigle (ou plus exactement provoque sa destruction par le Feudeymon dans la Salle sur Demande) ?',
    options: [
      'Vincent Crabbe (avec le Feudeymon mal maîtrisé)',
      'Ron Weasley avec un crochet de Basilic',
      'Neville Londubat avec l’épée de Gryffondor',
      'Albus Dumbledore avec la bague de Gaunt',
    ],
    correctIndex: 0,
    punchline: 'Crabbe a lancé un Feudeymon qu’il ne savait pas arrêter — le sortilège infernal a fini le boulot du trio !',
  },
  {
    subType: 'hp-curated',
    theme: 'Harry Potter · Créatures magiques',
    difficulty: 'moyen',
    prompt: 'Quelle condition sinistre permet de voir réellement les Sombrals, ces chevaux ailés squelettiques qui tirent les diligences de Poudlard ?',
    options: [
      'Avoir vu quelqu’un mourir et avoir assimilé la mort',
      'Avoir survécu à un sortilège de Mort',
      'Être né sous la pleine lune d’octobre',
      'Avoir bu du sang de licorne',
    ],
    correctIndex: 0,
    punchline: 'Harry ne les voyait pas dans les tomes 1 à 4 — puis la mort de Cédric Diggory a tout changé dès le tome 5.',
  },
  {
    subType: 'hp-curated',
    theme: 'Harry Potter · Lieux cultes',
    difficulty: 'facile',
    prompt: 'Quel numéro de quai secret à la gare de King’s Cross faut-il traverser entre les voies 9 et 10 pour monter dans le Poudlard Express ?',
    options: ['La voie 9 ¾', 'La voie 10 ½', 'La voie 7 ¾', 'La voie 12 ¼'],
    correctIndex: 0,
    punchline: 'Le chariot qui rentre dans le mur de briques : la base avant la première gorgée de Bièraubeurre !',
  },
  {
    subType: 'hp-curated',
    theme: 'Animaux Fantastiques · Le Passé de Norbert',
    difficulty: 'difficile',
    prompt: 'Dans quelle maison de Poudlard Norbert Dragonneau (Newt Scamander) a-t-il été envoyé dans sa jeunesse ?',
    options: [
      'Poufsouffle (Hufflepuff)',
      'Gryffondor',
      'Serdaigle',
      'Serpentard',
    ],
    correctIndex: 0,
    punchline: 'Et il a porté l’écharpe jaune et noire de Poufsouffle avec fierté — un des plus grands héros de la maison !',
  },
  {
    subType: 'hp-curated',
    theme: 'Animaux Fantastiques · Paris magique',
    difficulty: 'difficile',
    prompt: 'Dans « Les Crimes de Grindelwald », quels grands félins noirs aux yeux bleus gardent le hall du Ministère des Affaires Magiques français à Paris ?',
    options: [
      'Les Matagots',
      'Les Nundus',
      'Les Manticores',
      'Les Zouwu',
    ],
    correctIndex: 0,
    punchline: 'Calmes tant qu’on ne les attaque pas… mais si tu les frappes, ils se multiplient à l’infini façon boss de fin !',
  },
  {
    subType: 'hp-curated',
    theme: 'Harry Potter · Les Weasley',
    difficulty: 'moyen',
    prompt: 'Dans l’ordre de naissance, qui est l’aîné absolu des sept enfants Weasley ?',
    options: [
      'Bill Weasley',
      'Charlie Weasley',
      'Percy Weasley',
      'Fred Weasley',
    ],
    correctIndex: 0,
    punchline: 'L’ordre exact : Bill, Charlie, Percy, Fred & George (jumeaux), Ron et Ginny !',
  },
  {
    subType: 'hp-curated',
    theme: 'Harry Potter · Les Sortilèges Impardonnables',
    difficulty: 'facile',
    prompt: 'Lequel de ces trois sortilèges ne fait PAS partie des Sortilèges Impardonnables ?',
    options: [
      'Sectumsempra',
      'Avada Kedavra',
      'Endoloris (Crucio)',
      'Imperium (Imperio)',
    ],
    correctIndex: 0,
    punchline: 'Sectumsempra est un sortilège maison inventé par le « Prince de Sang-Mêlé » (Severus Rogue) — ultra violent, mais pas classé Impardonnable !',
  },
  {
    subType: 'hp-curated',
    theme: 'Harry Potter · Cinéma & Coulisses',
    difficulty: 'difficile',
    prompt: 'Combien de fois Daniel Radcliffe a-t-il cassé ou usé des lunettes rondes et baguettes pendant le tournage des 8 films Harry Potter ?',
    options: [
      'Environ 160 paires de lunettes et plus de 60 à 70 baguettes (il jouait de la batterie avec)',
      'Une seule paire gardée du début à la fin',
      'Exactement 8 paires, une par film',
      'Aucune, elles étaient toutes ajoutées en 3D',
    ],
    correctIndex: 0,
    punchline: 'Il tapait le rythme sur ses cuisses entre les prises avec ses baguettes jusqu’à les casser en deux !',
  },
  {
    subType: 'hp-curated',
    theme: 'Harry Potter · Les Fantômes de Poudlard',
    difficulty: 'moyen',
    prompt: 'Quel est le surnom complet du fantôme de la maison Gryffondor (incarné par John Cleese) ?',
    options: [
      'Nick Quasi-Sans-Tête (Sir Nicholas de Mimsy-Porpington)',
      'Le Baron Sanglant',
      'Le Moine Gras',
      'Peeves le Poltergeist',
    ],
    correctIndex: 0,
    punchline: '45 coups de hache émoussée dans la nuque et un tendon encore attaché : même chez les fantômes, les syndicats de décapités refusent son adhésion !',
  },
  {
    subType: 'hp-curated',
    theme: 'Animaux Fantastiques · Le Pacte de Sang',
    difficulty: 'difficile',
    prompt: 'Pourquoi Albus Dumbledore ne pouvait-il pas affronter directement Gellert Grindelwald pendant des décennies ?',
    options: [
      'Ils avaient scellé un Pacte de Sang dans leur jeunesse dans une fiole enchantée',
      'Grindelwald possédait la Pierre de Résurrection',
      'Le Ministère britannique le lui avait interdit par décret',
      'Dumbledore ignorait où se cachait Grindelwald',
    ],
    correctIndex: 0,
    punchline: 'Et c’est encore ce bon vieux Niffleur de Norbert qui a piqué la fiole du Pacte de Sang pendant le rassemblement au Père-Lachaise !',
  },
  {
    subType: 'hp-curated',
    theme: 'Harry Potter · Langage & Secrets',
    difficulty: 'facile',
    prompt: 'Quel don rare hérité de Salazar Serpentard et partagé temporairement par Harry lui permet de parler aux serpents ?',
    options: [
      'Le Fourchelang (Parseltongue)',
      'La Legilimancie',
      'L’Occlumancie',
      'La Métamorphomagie',
    ],
    correctIndex: 0,
    punchline: 'Utile pour libérer un boa au zoo sur son cousin Dudley dès les 15 premières minutes !',
  },
  {
    subType: 'hp-curated',
    theme: 'Animaux Fantastiques · Créatures',
    difficulty: 'moyen',
    prompt: 'Quel comportement drôle mais risqué caractérise l’Éruptif, ce gigantesque animal proche du rhinocéros dans la valise de Norbert ?',
    options: [
      'Sa corne contient un fluide explosif qui fait sauter tout ce qu’il perce (et il s’emballe au parfum musqué)',
      'Il crache des bulles de glace bleue',
      'Il vole grâce à ses oreilles géantes',
      'Il se transforme en bloc de granit la nuit',
    ],
    correctIndex: 0,
    punchline: 'La scène où Norbert fait la danse de l’accouplement de l’Éruptif à Central Park reste un sommet d’absurde !',
  },
  {
    subType: 'hp-curated',
    theme: 'Harry Potter · Gringotts',
    difficulty: 'moyen',
    prompt: 'Quelle créature mythique garde les coffres les plus profonds et sécurisés de la banque Gringotts sous Londres ?',
    options: [
      'Un dragon Pansedefer ukrainien aveugle et enchaîné',
      'Un Basilic géant',
      'Un chien à trois têtes nommé Touffu',
      'Un troupeau de Sombrals',
    ],
    correctIndex: 0,
    punchline: 'Et Hermione, Harry et Ron s’échappent carrément en grimpant sur son dos à travers la verrière !',
  },
];

// =========================================================================
// Procedural pools for deep replayability across Facile / Moyen / Difficile
// =========================================================================

interface SpellItem {
  incantation: string;
  effect: string;
  diff: DifficultyLevel;
  note: string;
}

const SPELLS_DATA: SpellItem[] = [
  { incantation: 'Expelliarmus', effect: 'Désarmer un adversaire en faisant voler sa baguette', diff: 'facile', note: 'Le sort signature d’Harry Potter du tome 2 jusqu’au duel final !' },
  { incantation: 'Expecto Patronum', effect: 'Invoquer un Patronus protecteur contre les Détraqueurs', diff: 'facile', note: 'Il faut penser au souvenir le plus heureux possible.' },
  { incantation: 'Wingardium Leviosa', effect: 'Faire léviter des objets dans les airs', diff: 'facile', note: '« Lévi-O-sa, pas Lévio-SA ! » — Hermione Granger.' },
  { incantation: 'Alohomora', effect: 'Déverrouiller les portes et serrures fermées', diff: 'facile', note: 'Sauf quand la porte est enchantée contre lui !' },
  { incantation: 'Lumos', effect: 'Allumer le bout de sa baguette comme une lampe torche', diff: 'facile', note: 'S’éteint avec son contraire : « Nox ».' },
  { incantation: 'Stupéfix (Stupefy)', effect: 'Étourdir et projeter un ennemi inconscient', diff: 'facile', note: 'Le sortilège de base de tous les Aurors et membres de l’A.D.' },
  { incantation: 'Riddikulus', effect: 'Transformer un Épouvantard en quelque chose de ridicule', diff: 'facile', note: 'Comme Rogue habillé avec les fringues et le sac à main de la grand-mère de Neville !' },
  { incantation: 'Accio', effect: 'Attirer un objet à distance vers soi', diff: 'facile', note: 'Pratique pour appeler son Éclair de Feu… ou une bière sur le comptoir !' },
  { incantation: 'Oubliettes (Obliviate)', effect: 'Effacer les souvenirs d’une personne (souvent un Moldu)', diff: 'moyen', note: 'Sort favori de Gilderoy Lockhart… qui a fini par s’effacer lui-même !' },
  { incantation: 'Protego', effect: 'Créer un bouclier magique déviant les sortilèges mineurs', diff: 'moyen', note: 'Indispensable en duel avant d’attaquer.' },
  { incantation: 'Rictusempra', effect: 'Provoquer d’irrésistibles chatouilles chez la cible', diff: 'moyen', note: 'Harry le lance sur Drago Malefoy lors du club de duel de 2e année.' },
  { incantation: 'Petrificus Totalus', effect: 'Pétrifier entièrement le corps de la victime (Saucissonnage)', diff: 'moyen', note: 'Neville y a droit dès la fin du premier tome par Hermione !' },
  { incantation: 'Reparo', effect: 'Réparer un objet cassé instantanément', diff: 'facile', note: '« Oculus Reparo ! » dès la première rencontre d’Harry et Hermione dans le train.' },
  { incantation: 'Legilimens', effect: 'Pénétrer dans l’esprit et les souvenirs d’autrui', diff: 'difficile', note: 'Rogue entraîne Harry à résister via son exact contraire : l’Occlumancie.' },
  { incantation: 'Piertotum Locomotor', effect: 'Animer les statues et armures de pierre pour défendre un lieu', diff: 'difficile', note: '« J’ai toujours rêvé d’utiliser ce sort ! » lance McGonagall à la bataille de Poudlard.' },
  { incantation: 'Muffliato', effect: 'Remplir les oreilles des voisins d’un bourdonnement pour discuter en secret', diff: 'difficile', note: 'Encore une invention géniale du Prince de Sang-Mêlé.' },
  { incantation: 'Spero Patronum / Aguamenti', effect: 'Faire jaillir un jet d’eau pure du bout de sa baguette', diff: 'moyen', note: 'Wait — le sortilège d’eau s’appelle tout simplement Aguamenti !' },
  { incantation: 'Bombarda Maxima', effect: 'Provoquer une explosion massive pour défoncer un mur', diff: 'moyen', note: 'Utilisé par Ombrage pour exploser le mur de la Salle sur Demande !' },
  { incantation: 'Confundo', effect: 'Susciter la confusion totale dans l’esprit d’une cible', diff: 'moyen', note: 'Hermione l’utilise discrètement sur Cormac McLaggen pendant les essais de gardien !' },
  { incantation: 'Serpensortia', effect: 'Faire surgir un serpent vivant du bout de sa baguette', diff: 'difficile', note: 'Drago Malefoy le lance en duel, révélant par accident que Harry parle Fourchelang.' },
  { incantation: 'Morsmordre', effect: 'Projeter la Marque des Ténèbres dans le ciel nocturne', diff: 'difficile', note: 'Utilisé par Barty Croupton Jr. lors de la Coupe du Monde de Quidditch.' },
  { incantation: 'Prior Incanto', effect: 'Révéler les derniers sorts lancés par une baguette', diff: 'difficile', note: 'C’est avec ce sort qu’Amos Diggory vérifie la baguette d’Harry dans le tome 4.' },
];

// Clean up SPELLS_DATA entry #17 label
SPELLS_DATA[16] = {
  incantation: 'Aguamenti',
  effect: 'Faire jaillir un puissant jet d’eau pure du bout de sa baguette',
  diff: 'moyen',
  note: 'Harry essaie désespérément de s’en servir dans la caverne du médaillon… sans succès tant la coupe est maudite !',
};

interface CreatureItem {
  name: string;
  universe: 'Harry Potter' | 'Animaux Fantastiques';
  trait: string;
  diff: DifficultyLevel;
}

const CREATURES_DATA: CreatureItem[] = [
  { name: 'Basilic', universe: 'Harry Potter', trait: 'Serpent géant dont le regard tue instantanément (ou pétrifie à travers un reflet)', diff: 'facile' },
  { name: 'Dobby', universe: 'Harry Potter', trait: 'Elfe de maison libéré grâce à une vieille chaussette cachée dans un journal', diff: 'facile' },
  { name: 'Fumseck (Fawkes)', universe: 'Harry Potter', trait: 'Phénix d’Albus Dumbledore dont les larmes guérissent les blessures mortelles', diff: 'facile' },
  { name: 'Buck (Hippolyte)', universe: 'Harry Potter', trait: 'Hippogriffe très susceptible qu’il faut saluer par une révérence avant d’approcher', diff: 'facile' },
  { name: 'Aragog', universe: 'Harry Potter', trait: 'Acromentule géante aveugle élevée en secret par Hagrid dans un placard', diff: 'moyen' },
  { name: 'Touffu (Fluffy)', universe: 'Harry Potter', trait: 'Chien géant à trois têtes qui s’endort immédiatement dès qu’on joue de la musique', diff: 'facile' },
  { name: 'Détraqueur', universe: 'Harry Potter', trait: 'Gardien d’Azkaban encapuchonné qui aspire tout bonheur et donne le Baiser d’âme', diff: 'facile' },
  { name: 'Épouvantard', universe: 'Harry Potter', trait: 'Créature métamorphe vivant dans les placards et prenant la forme de ta pire phobie', diff: 'facile' },
  { name: 'Niffleur', universe: 'Animaux Fantastiques', trait: 'Fouisseur à fourrure obsédé par les pièces d’or, montres et diamants', diff: 'facile' },
  { name: 'Botruc', universe: 'Animaux Fantastiques', trait: 'Petit gardien d’arbres en forme de brindille verte capable de crocheter des serrures', diff: 'moyen' },
  { name: 'Demiguise', universe: 'Animaux Fantastiques', trait: 'Singe argenté paisible capable de devenir invisible et de prédire l’avenir proche', diff: 'difficile' },
  { name: 'Oiseau-Tonnerre (Frank)', universe: 'Animaux Fantastiques', trait: 'Grand rapace d’Arizona à plusieurs paires d’ailes capable de déclencher des orages en vol', diff: 'moyen' },
  { name: 'Occamy', universe: 'Animaux Fantastiques', trait: 'Serpent ailé dont la taille s’adapte exactement à l’espace disponible', diff: 'moyen' },
  { name: 'Zouwu', universe: 'Animaux Fantastiques', trait: 'Félin chinois gigantesque à crinière colorée que Norbert apprivoise avec un plumeau à clochette', diff: 'difficile' },
  { name: 'Veaudelune (Mooncalf)', universe: 'Animaux Fantastiques', trait: 'Créature timide aux grands yeux globuleux qui exécute des danses complexes sous la pleine lune', diff: 'difficile' },
  { name: 'Grapcorne', universe: 'Animaux Fantastiques', trait: 'Bête massive à peau plus dure que celle d’un dragon et tentacules autour de la gueule', diff: 'difficile' },
  { name: 'Swooping Evil (Démonzémerveille)', universe: 'Animaux Fantastiques', trait: 'Reptile ailé bleu et vert sorti d’un cocon dont le venin dilué efface les mauvais souvenirs', diff: 'difficile' },
  { name: 'Kelpie', universe: 'Animaux Fantastiques', trait: 'Démon des eaux qui prend l’apparence d’un cheval à crinière de roseaux pour noyer ses cavaliers', diff: 'difficile' },
  { name: 'Mandragore', universe: 'Harry Potter', trait: 'Plante magique à tête de bébé hurlant dont le cri adulte est mortel sans casque antibruit', diff: 'facile' },
  { name: 'Lutins de Cornouailles', universe: 'Harry Potter', trait: 'Petits diablotins bleu électrique que Gilderoy Lockhart lâche par erreur en plein cours', diff: 'moyen' },
];

interface CharacterItem {
  name: string;
  house: 'Gryffondor' | 'Serpentard' | 'Serdaigle' | 'Poufsouffle' | 'Aucune / Inconnue';
  patronus: string;
  fact: string;
  diff: DifficultyLevel;
}

const CHARACTERS_DATA: CharacterItem[] = [
  { name: 'Harry Potter', house: 'Gryffondor', patronus: 'Un Cerf', fact: 'Seul survivant connu au sortilège Avada Kedavra à sa naissance', diff: 'facile' },
  { name: 'Hermione Granger', house: 'Gryffondor', patronus: 'Une Loutre', fact: 'Née de parents moldus dentistes, future Ministre de la Magie', diff: 'facile' },
  { name: 'Ron Weasley', house: 'Gryffondor', patronus: 'Un Chien Jack Russell Terrier', fact: 'Détruit le médaillon de Serpentard grâce à l’épée de Gryffondor', diff: 'facile' },
  { name: 'Severus Rogue', house: 'Serpentard', patronus: 'Une Biche (identique à celle de Lily)', fact: 'Ancien « Prince de Sang-Mêlé », professeur de Potions puis de Défense', diff: 'moyen' },
  { name: 'Albus Dumbledore', house: 'Gryffondor', patronus: 'Un Phénix', fact: 'Vainqueur de Gellert Grindelwald en duel légendaire en 1945', diff: 'moyen' },
  { name: 'Luna Lovegood', house: 'Serdaigle', patronus: 'Un Lièvre', fact: 'Rédactrice au Chicaneur qui croit aux Nargoles et aux Ronflaks Cornus', diff: 'moyen' },
  { name: 'Norbert Dragonneau', house: 'Poufsouffle', patronus: 'Un Kelpie (selon les notes) / inconnu au cinéma', fact: 'Auteur du célèbre manuel « Vie et habitat des animaux fantastiques »', diff: 'moyen' },
  { name: 'Cédric Diggory', house: 'Poufsouffle', patronus: 'Non montré', fact: 'Champion de Poudlard au Tournoi des Trois Sorciers en 1994', diff: 'facile' },
  { name: 'Drago Malefoy', house: 'Serpentard', patronus: 'Aucun connu', fact: 'Devenu maître légitime de la Baguette de Sureau en désarmant Dumbledore', diff: 'moyen' },
  { name: 'Minerva McGonagall', house: 'Gryffondor', patronus: 'Un Chat tigré (avec lunettes)', fact: 'Animagus déclarée se transformant en chat gris tigré', diff: 'facile' },
  { name: 'Bellatrix Lestrange', house: 'Serpentard', patronus: 'Aucun connu', fact: 'Mangemort fanatique abattue par Molly Weasley lors de la bataille finale', diff: 'moyen' },
  { name: 'Nymphadora Tonks', house: 'Poufsouffle', patronus: 'Un Loup-Garou (par amour pour Remus Lupin)', fact: 'Métamorphomage pouvant changer couleur de cheveux et nez à volonté', diff: 'difficile' },
  { name: 'Garrick Ollivander', house: 'Serdaigle', patronus: 'Non montré', fact: 'Fabricant de baguettes célèbre officiant sur le Chemin de Traverse depuis 382 av. J.-C.', diff: 'difficile' },
  { name: 'Cho Chang', house: 'Serdaigle', patronus: 'Un Cygne', fact: 'Attrapeuse de Serdaigle et premier baiser d’Harry sous le gui', diff: 'moyen' },
  { name: 'Horace Slughorn', house: 'Serpentard', patronus: 'Non montré', fact: 'Fondateur du « Club de Slug » ayant involontairement expliqué les Horcruxes à Tom Jedusor', diff: 'difficile' },
];

interface HorcruxItem {
  object: string;
  creator: string;
  destroyer: string;
  diff: DifficultyLevel;
}

const HORCRUX_DATA: HorcruxItem[] = [
  { object: 'Le Journal intime de Tom Jedusor', creator: 'Voldemort (à 16 ans)', destroyer: 'Harry Potter (avec un crochet de Basilic)', diff: 'facile' },
  { object: 'La Bague des Gaunt (Pierre de Résurrection)', creator: 'Voldemort', destroyer: 'Albus Dumbledore (avec l’épée de Gryffondor)', diff: 'moyen' },
  { object: 'Le Médaillon de Salazar Serpentard', creator: 'Voldemort', destroyer: 'Ron Weasley (avec l’épée de Gryffondor)', diff: 'moyen' },
  { object: 'La Coupe de Helga Poufsouffle', creator: 'Voldemort', destroyer: 'Hermione Granger (avec un crochet de Basilic)', diff: 'moyen' },
  { object: 'Le Diadème de Rowena Serdaigle', creator: 'Voldemort', destroyer: 'Vincent Crabbe (Feudeymon dans la Salle sur Demande)', diff: 'difficile' },
  { object: 'Le serpent Nagini', creator: 'Voldemort (en 1994)', destroyer: 'Neville Londubat (avec l’épée de Gryffondor)', diff: 'facile' },
  { object: 'Harry Potter (Horcruxe involontaire)', creator: 'Voldemort en 1981', destroyer: 'Voldemort lui-même dans la Forêt Interdite', diff: 'moyen' },
];

interface TimelineItem {
  title: string;
  year: number;
  kind: 'Livre' | 'Film HP' | 'Film Animaux Fantastiques';
}

const TIMELINE_DATA: TimelineItem[] = [
  { title: 'Harry Potter à l’école des sorciers (livre)', year: 1997, kind: 'Livre' },
  { title: 'Harry Potter à l’école des sorciers (film)', year: 2001, kind: 'Film HP' },
  { title: 'Harry Potter et le Prisonnier d’Azkaban (film)', year: 2004, kind: 'Film HP' },
  { title: 'Harry Potter et la Coupe de Feu (film)', year: 2005, kind: 'Film HP' },
  { title: 'Harry Potter et les Reliques de la Mort (livre tome 7)', year: 2007, kind: 'Livre' },
  { title: 'Harry Potter et les Reliques de la Mort – Partie 2 (film)', year: 2011, kind: 'Film HP' },
  { title: 'Les Animaux Fantastiques (1er film à New York)', year: 2016, kind: 'Film Animaux Fantastiques' },
  { title: 'Les Animaux Fantastiques : Les Crimes de Grindelwald', year: 2018, kind: 'Film Animaux Fantastiques' },
  { title: 'Les Animaux Fantastiques : Les Secrets de Dumbledore', year: 2022, kind: 'Film Animaux Fantastiques' },
];

interface VfTrap {
  statement: string;
  isTrue: boolean;
  explanation: string;
  diff: DifficultyLevel;
}

const HP_VF_TRAPS: VfTrap[] = [
  {
    statement: 'Dans les films Harry Potter, Daniel Radcliffe portait des verres sans correction (ou vides) pour que les reflets ne gênent pas les caméras.',
    isTrue: true,
    explanation: 'Vrai ! Au début il n’y avait même aucun verre dans les montures, puis des verres neutres anti-reflets ou de la 3D.',
    diff: 'moyen',
  },
  {
    statement: 'Voldemort est le père biologique secret de Harry Potter dans les livres officiels.',
    isTrue: false,
    explanation: 'Faux ! C’est James Potter le père de Harry — contrairement à Star Wars, ici pas de « Je suis ton père ».',
    diff: 'facile',
  },
  {
    statement: 'Dans le premier film « Animaux Fantastiques », Johnny Depp n’apparaît sous les traits de Grindelwald que dans les toutes dernières minutes.',
    isTrue: true,
    explanation: 'Vrai ! Il se faisait passer pour Percival Graves (joué par Colin Farrell) tout le film avant d’être démasqué par Norbert !',
    diff: 'moyen',
  },
  {
    statement: 'Hedwige, la chouette d’Harry Potter, survivait jusqu’à l’épilogue dans le dernier livre.',
    isTrue: false,
    explanation: 'Faux ! Hedwige est tuée dès la bataille des Sept Potter au tout début des « Reliques de la Mort »… mouchoirs obligatoires.',
    diff: 'facile',
  },
  {
    statement: 'Queenie Goldstein possède un don naturel de Legilimancie (lire dans les pensées sans baguette) dès sa première apparition.',
    isTrue: true,
    explanation: 'Vrai ! C’est comme ça qu’elle devine tout de suite les rêves de boulangerie de Jacob Kowalski.',
    diff: 'moyen',
  },
  {
    statement: 'Dans la version originale anglaise des livres, Poudlard s’appelle « Hogwarts » et Rogue s’appelle « Snape ».',
    isTrue: true,
    explanation: 'Vrai ! C’est le traducteur français Jean-François Ménard qui a inventé « Poudlard », « Moldus », « Choixpeau » et « Fourchelang » !',
    diff: 'facile',
  },
  {
    statement: 'L’acteur qui joue Dumbledore dans les 8 films n’a jamais changé du premier au dernier volet.',
    isTrue: false,
    explanation: 'Faux ! Richard Harris a joué Dumbledore dans les films 1 et 2, puis Michael Gambon lui a succédé à partir du 3e film (plus Jude Law jeune dans les Animaux Fantastiques).',
    diff: 'moyen',
  },
  {
    statement: 'Dans « Les Animaux Fantastiques », la valise magique de Norbert possède un bouton « Spécial Moldus » qui cache ses créatures lors des fouilles de douane.',
    isTrue: true,
    explanation: 'Vrai ! Quand elle est sur mode Moldu, les douaniers n’y voient que des pyjamas, un réveil et un plan de New York !',
    diff: 'moyen',
  },
  {
    statement: 'Neville Londubat est né exactement le même jour (30 juillet 1980) ou le 30/31 juillet que Harry Potter — d’où le doute sur l’Élu de la prophétie.',
    isTrue: true,
    explanation: 'Vrai ! Neville est né le 30 juillet, Harry le 31 juillet : Voldemort a choisi Harry et marqué l’Élu lui-même.',
    diff: 'difficile',
  },
  {
    statement: 'Le nom de « Voldemort » a été inventé de toutes pièces sans aucun mot français dedans.',
    isTrue: false,
    explanation: 'Faux ! J.K. Rowling a étudié le français : « Vol de mort » vient directement de la langue de Molière (voler la mort / échapper à la mort) !',
    diff: 'facile',
  },
  {
    statement: 'Albus Dumbledore a une cicatrice au-dessus du genou gauche représentant exactement le plan du métro de Londres.',
    isTrue: true,
    explanation: 'Vrai ! Il s’en vante dès le tout premier chapitre du tome 1 devant Minerva McGonagall !',
    diff: 'difficile',
  },
  {
    statement: 'Tina Goldstein a épousé Jacob Kowalski à la fin de « Les Secrets de Dumbledore ».',
    isTrue: false,
    explanation: 'Faux ! C’est sa sœur Queenie Goldstein qui épouse Jacob à la boulangerie ; Tina est avec Norbert Dragonneau !',
    diff: 'moyen',
  },
];

function stableOffset(seed: number, mod: number): number {
  return ((seed * 2654435761) >>> 0) % mod;
}

export function generateHarryPotterPackQuestions(): Question[] {
  const out: Question[] = [];
  let seq = 1;

  // 1. Curated flagship questions
  CURATED_HP_QUESTIONS.forEach((item, idx) => {
    out.push({
      id: `hp-cur-${idx + 1}`,
      category: 'harry_potter',
      ...item,
    });
  });

  // 2. Spells -> match effect or find incantation
  SPELLS_DATA.forEach((spell, idx) => {
    const distractors = SPELLS_DATA.filter((s) => s.incantation !== spell.incantation);
    const d1 = distractors[stableOffset(idx + 3, distractors.length)];
    const d2 = distractors[(stableOffset(idx + 7, distractors.length) + 2) % distractors.length];
    const d3 = distractors[(stableOffset(idx + 13, distractors.length) + 5) % distractors.length];
    const uniqueOpts = Array.from(new Set([spell.incantation, d1.incantation, d2.incantation, d3.incantation]));
    if (uniqueOpts.length === 4) {
      out.push({
        id: `hp-spell-${seq++}`,
        category: 'harry_potter',
        subType: 'hp-spell-effect',
        theme: 'Sortilèges & Formules magiques',
        difficulty: spell.diff,
        prompt: `Quelle formule magique faut-il prononcer pour : « ${spell.effect} » ?`,
        options: uniqueOpts,
        correctIndex: 0,
        punchline: spell.note,
      });
    }
  });

  // 3. Creatures (HP + Animaux Fantastiques) -> identify creature or universe
  CREATURES_DATA.forEach((cr, idx) => {
    const pool = CREATURES_DATA.filter((c) => c.name !== cr.name);
    const chosen: string[] = [cr.name];
    let step = 1;
    while (chosen.length < 4 && step < pool.length * 3) {
      const candidate = pool[stableOffset(idx * 17 + step, pool.length)].name;
      if (!chosen.includes(candidate)) chosen.push(candidate);
      step++;
    }
    if (chosen.length === 4) {
      out.push({
        id: `hp-beast-${seq++}`,
        category: 'harry_potter',
        subType: 'hp-beast-trait',
        theme: `Créatures & Animaux Fantastiques · ${cr.universe}`,
        difficulty: cr.diff,
        prompt: `Quelle créature ou figure magique correspond à cette description : « ${cr.trait} » ?`,
        options: chosen,
        correctIndex: 0,
        punchline: `Repérée dans l’univers « ${cr.universe} » — Norbert Dragonneau l’a fichée dans son carnet !`,
      });
    }

    // Binary: Harry Potter vs Animaux Fantastiques
    out.push({
      id: `hp-bin-cr-${seq++}`,
      category: 'harry_potter',
      subType: 'hp-binary',
      theme: 'Harry Potter vs Animaux Fantastiques',
      difficulty: cr.diff === 'difficile' ? 'moyen' : 'facile',
      prompt: `Dans quelle saga cinéma cette créature joue-t-elle un rôle central en premier : « ${cr.name} » ?`,
      options: ['Harry Potter (saga originale)', 'Les Animaux Fantastiques'],
      correctIndex: cr.universe === 'Harry Potter' ? 0 : 1,
      punchline: `${cr.name} brille d’abord dans « ${cr.universe} » : ${cr.trait.toLowerCase()}.`,
    });
  });

  // 4. Characters -> House & Patronus
  const houses = ['Gryffondor', 'Serpentard', 'Serdaigle', 'Poufsouffle'];
  CHARACTERS_DATA.forEach((ch, idx) => {
    out.push({
      id: `hp-house-${seq++}`,
      category: 'harry_potter',
      subType: 'hp-character-house',
      theme: 'Maisons de Poudlard & Sorciers',
      difficulty: ch.diff,
      prompt: `À quelle maison de Poudlard appartient « ${ch.name} » ?`,
      options: [ch.house, ...houses.filter((h) => h !== ch.house)].slice(0, 4),
      correctIndex: 0,
      punchline: `${ch.name} (${ch.house}) : ${ch.fact}.`,
    });

    if (!ch.patronus.startsWith('Non') && !ch.patronus.startsWith('Aucun') && !ch.patronus.includes('inconnu')) {
      const otherPatronus = CHARACTERS_DATA.filter(
        (o) =>
          o.name !== ch.name &&
          !o.patronus.startsWith('Non') &&
          !o.patronus.startsWith('Aucun') &&
          !o.patronus.includes('inconnu') &&
          o.patronus !== ch.patronus
      );
      const pOpts: string[] = [ch.patronus];
      let s = 1;
      while (pOpts.length < 4 && s < 25) {
        const cand = otherPatronus[(idx + s) % otherPatronus.length]?.patronus;
        if (cand && !pOpts.includes(cand)) pOpts.push(cand);
        s++;
      }
      if (pOpts.length === 4) {
        out.push({
          id: `hp-pat-${seq++}`,
          category: 'harry_potter',
          subType: 'hp-character-patronus',
          theme: 'Patronus & Secrets des Sorciers',
          difficulty: ch.diff === 'facile' ? 'moyen' : 'difficile',
          prompt: `Quelle forme prend le Patronus corporel de ${ch.name} ?`,
          options: pOpts,
          correctIndex: 0,
          punchline: `${ch.name} invoque ${ch.patronus.toLowerCase()} — « Expecto Patronum ! »`,
        });
      }
    }
  });

  // 5. Horcruxes destroyers
  HORCRUX_DATA.forEach((hx, idx) => {
    const others = HORCRUX_DATA.filter((o) => o.destroyer !== hx.destroyer);
    const dOpts = [hx.destroyer];
    let step = 0;
    while (dOpts.length < 4 && step < others.length * 2) {
      const c = others[(idx + step) % others.length].destroyer;
      if (!dOpts.includes(c)) dOpts.push(c);
      step++;
    }
    if (dOpts.length === 4) {
      out.push({
        id: `hp-horcrux-${seq++}`,
        category: 'harry_potter',
        subType: 'hp-horcrux',
        theme: 'Les 7 Horcruxes de Voldemort',
        difficulty: hx.diff,
        prompt: `Qui détruit cet Horcruxe : « ${hx.object} » ?`,
        options: dOpts,
        correctIndex: 0,
        punchline: `Créé par ${hx.creator}, neutralisé par ${hx.destroyer} !`,
      });
    }
  });

  // 6. Chronology pairs
  for (let i = 0; i < TIMELINE_DATA.length - 3; i++) {
    const a = TIMELINE_DATA[i];
    const b = TIMELINE_DATA[i + 1];
    const c = TIMELINE_DATA[i + 2];
    const d = TIMELINE_DATA[i + 3];
    const group = [a, b, c, d];
    const earliest = [...group].sort((x, y) => x.year - y.year)[0];
    const latest = [...group].sort((x, y) => y.year - x.year)[0];

    out.push({
      id: `hp-chrono-first-${seq++}`,
      category: 'harry_potter',
      subType: 'hp-chrono-first',
      theme: 'Chronologie Wizarding World',
      difficulty: 'moyen',
      prompt: 'Lequel de ces titres « Harry Potter / Animaux Fantastiques » est sorti en PREMIER ?',
      options: group.map((g) => g.title),
      correctIndex: group.findIndex((g) => g.title === earliest.title) as 0 | 1 | 2 | 3,
      punchline: `Sorti en ${earliest.year} — un vrai repère de Moldus cinéphiles !`,
    });

    out.push({
      id: `hp-chrono-last-${seq++}`,
      category: 'harry_potter',
      subType: 'hp-chrono-last',
      theme: 'Chronologie Wizarding World',
      difficulty: 'difficile',
      prompt: 'Lequel de ces titres « Harry Potter / Animaux Fantastiques » est sorti le PLUS RÉCEMMENT ?',
      options: group.map((g) => g.title),
      correctIndex: group.findIndex((g) => g.title === latest.title) as 0 | 1 | 2 | 3,
      punchline: `Paru en ${latest.year} (${latest.kind}) !`,
    });
  }

  // 7. Vrai ou Faux traps
  HP_VF_TRAPS.forEach((trap) => {
    out.push({
      id: `hp-vf-${seq++}`,
      category: 'harry_potter',
      subType: 'hp-vf',
      theme: 'Wizarding World · Vrai ou Faux ?',
      difficulty: trap.diff,
      prompt: `Vrai ou Faux ? ${trap.statement}`,
      options: ['Vrai', 'Faux'],
      correctIndex: trap.isTrue ? 0 : 1,
      punchline: trap.explanation,
    });
  });

  return out;
}
