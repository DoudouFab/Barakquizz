import type { DifficultyLevel, Question } from '../types';

/**
 * Catégorie « Lois belges, Droits & Pièges » :
 * Droit belge du quotidien, pièges de comptoir, Code de la route vicieux,
 * voisinage, conso et légendes urbaines. Zéro blabla, zéro indice gratuit.
 */

type CuratedBelgianLawItem = Omit<Question, 'id' | 'category'>;

const CURATED_BELGIAN_LAW_QUESTIONS: CuratedBelgianLawItem[] = [
  {
    subType: 'loi-curated',
    theme: 'Apéro & Code de la route belge',
    difficulty: 'moyen',
    prompt: 'Tu roules bourré sur ta tondeuse autoportée sur la voie publique en Belgique. Que risque ton permis B ?',
    options: [
      'Un retrait ou une déchéance de ton permis voiture',
      'Rien, une tondeuse n’a pas de plaque',
      'Une simple amende communale de 50 €',
      'Rien tant que tu restes sous 15 km/h',
    ],
    correctIndex: 0,
    punchline: 'Tout engin motorisé sur la voie publique compte comme véhicule : le juge peut faire sauter ton permis B !',
  },
  {
    subType: 'loi-curated',
    theme: 'Piège de la route belge',
    difficulty: 'difficile',
    prompt: 'Un piéton s’engage sur un passage zébré sans feux quand un tram arrive. Qui a priorité en Belgique ?',
    options: [
      'Le tram, toujours',
      'Le piéton, car le passage clouté prime',
      'Le premier entré dans le carrefour',
      'Le piéton le jour, le tram la nuit',
    ],
    correctIndex: 0,
    punchline: 'Un tram ne s’arrête pas sur 2 mètres : l’article 40bis lui donne priorité absolue, même sur passage zébré.',
  },
  {
    subType: 'loi-curated',
    theme: 'Apéro & Fiscalité belge',
    difficulty: 'difficile',
    prompt: 'Brasser 80 L de bière dans son garage pour sa conso perso en Belgique : légal ?',
    options: [
      'Oui sans déclaration, mais interdit de distiller son propre peket',
      'Interdit sans numéro de TVA et contrôle des douanes',
      'Autorisé seulement jusqu’à 10 litres par an',
      'Interdit en Wallonie, autorisé en Flandre',
    ],
    correctIndex: 0,
    punchline: 'Bière et vin maison pour soi, ça passe ! Sors un alambic pour faire de la gnôle sans accises et les douanes débarquent.',
  },
  {
    subType: 'loi-curated',
    theme: 'Friterie & Paiements belges',
    difficulty: 'difficile',
    prompt: 'Un friturier belge peut-il refuser que tu paies ton cornet avec 75 pièces de 5 cents ?',
    options: [
      'Oui, au-delà de 50 pièces par paiement',
      'Non, il doit accepter jusqu’à 500 pièces',
      'Oui, sauf si les pièces sont en rouleaux',
      'Non, seuls 1 et 2 cents peuvent être refusés',
    ],
    correctIndex: 0,
    punchline: 'Règlement UE : max 50 pièces par transaction. Au-delà, il peut te montrer la porte avec ta mitraille !',
  },
  {
    subType: 'loi-curated',
    theme: 'Radar & Outrage en Belgique',
    difficulty: 'moyen',
    prompt: 'Doigt d’honneur net devant un radar fixe en Belgique : que risques-tu ?',
    options: [
      'Des poursuites pour outrage envers la police',
      'Rien tant que tu respectes la limitation',
      'Juste une majoration automatique de 25 €',
      'L’annulation du PV pour atteinte à ton image',
    ],
    correctIndex: 0,
    punchline: 'Plusieurs conducteurs belges ont pris cher au tribunal de police pour ce petit geste artistique !',
  },
  {
    subType: 'loi-curated',
    theme: 'Guindaille & Sommeil en voiture',
    difficulty: 'difficile',
    prompt: 'Tu dors bourré au volant, moteur éteint mais clé sur le contact pour le chauffage. Risques-tu un retrait de permis ?',
    options: [
      'Oui, la clé sur le contact suffit souvent à te considérer « en état de conduire »',
      'Non tant que le frein à main est tiré',
      'Non sauf si les phares sont allumés',
      'Uniquement si ta ceinture est bouclée',
    ],
    correctIndex: 0,
    punchline: 'Astuce de survie : dors derrière ou côté passager, et mets les clés dans ta poche ou le coffre !',
  },
  {
    subType: 'loi-curated',
    theme: 'État civil & Prénoms belges',
    difficulty: 'moyen',
    prompt: 'En Belgique, l’état civil peut-il refuser qu’on appelle son bébé « Lucifer » ou « Nutella » ?',
    options: [
      'Oui, s’il juge que le prénom nuit à l’enfant',
      'Non, liberté absolue des parents depuis 1987',
      'Oui, seuls les prénoms du calendrier sont admis',
      'Seulement après vote du conseil communal',
    ],
    correctIndex: 0,
    punchline: 'Fini la liste des saints depuis 1987, mais la commune bloque toujours les prénoms humiliants ou ridicules.',
  },
  {
    subType: 'loi-curated',
    theme: 'Alcool & Âge légal en Belgique',
    difficulty: 'moyen',
    prompt: 'À 17 ans en Belgique, quel alcool peux-tu légalement commander au bar ?',
    options: [
      'Une bière trappiste à 10°, mais pas une canette gin-tonic à 5°',
      'Uniquement des bières à moins de 3°',
      'Un whisky-coca dilué sous 6°',
      'Aucun alcool : tout est interdit avant 18 ans',
    ],
    correctIndex: 0,
    punchline: 'Logique belge : 16 ans pour bière/vin (même à 11°), 18 ans pour le moindre prémix distillé à 4,5° !',
  },
  {
    subType: 'loi-curated',
    theme: 'Voisinage en Belgique',
    difficulty: 'difficile',
    prompt: 'Les branches du voisin dépassent chez toi. Peux-tu les couper toi-même directement selon le Code civil belge ?',
    options: [
      'Non : mise en demeure écrite puis 60 jours d’attente d’abord',
      'Oui, dès que ça dépasse chez toi',
      'Oui, uniquement entre octobre et mars',
      'Jamais, seul un agent communal peut couper',
    ],
    correctIndex: 0,
    punchline: 'Livre 3 du Code civil : pas de sécateur impulsif ! Recommandé + 60 jours d’attente d’abord.',
  },
  {
    subType: 'loi-curated',
    theme: 'Voisinage & Fruits qui tombent',
    difficulty: 'moyen',
    prompt: 'Le pommier du voisin fait tomber des pommes sur ta pelouse. À qui appartiennent-elles ?',
    options: [
      'À toi si elles sont tombées seules, sans droit de les cueillir',
      'Toujours au voisin',
      'Au premier qui les cueille sur la branche',
      'Moitié-moitié selon le Code rural',
    ],
    correctIndex: 0,
    punchline: 'Interdit de secouer l’arbre, mais si la pomme tombe toute seule sur ton gazon, c’est cadeau !',
  },
  {
    subType: 'loi-curated',
    theme: 'Rue & Amende SAC',
    difficulty: 'moyen',
    prompt: 'Uriner contre un mur en sortie de café à Bruxelles ou Liège : jusqu’à combien monte l’amende SAC ?',
    options: [
      '350 à 500 €',
      '25 € fixes',
      '0 € passé minuit',
      'Simple avertissement la première fois',
    ],
    correctIndex: 0,
    punchline: 'Manneken-Pis a une dérogation en bronze depuis 1619 ; toi, tu prends plusieurs centaines d’euros !',
  },
  {
    subType: 'loi-curated',
    theme: 'Code de la route & Frontière linguistique',
    difficulty: 'moyen',
    prompt: 'Hors agglo, sur une nationale à une bande sans panneau : quelle est la limite par défaut en Flandre vs en Wallonie ?',
    options: [
      '70 km/h en Flandre, 90 km/h en Wallonie',
      '90 km/h partout en Belgique',
      '80 km/h en Flandre, 90 km/h en Wallonie',
      '70 km/h en Wallonie, 90 km/h en Flandre',
    ],
    correctIndex: 0,
    punchline: 'Le piège à Wallons distraits le plus rentable du royaume : 70 au nord, 90 au sud !',
  },
  {
    subType: 'loi-curated',
    theme: 'Travail & Pauses en Belgique',
    difficulty: 'moyen',
    prompt: 'En Belgique (18 ans+), à partir de combien d’heures d’affilée la loi impose-t-elle obligatoirement une pause d’au moins 15 minutes ?',
    options: [
      'Dès plus de 6 heures continues',
      'Toutes les 2 heures',
      'Uniquement après 9 heures continues',
      'Dès 4 heures de travail',
    ],
    correctIndex: 0,
    punchline: 'Après 6 heures d’affilée, le patron doit lâcher au moins un quart d’heure ; le reste dépend de ton secteur !',
  },
  {
    subType: 'loi-curated',
    theme: 'Droits & Objets trouvés',
    difficulty: 'difficile',
    prompt: 'Garder un billet de 50 € trouvé par terre en rue sans le déclarer est en théorie…',
    options: [
      'Un délit de cel frauduleux (article 508 du Code pénal)',
      '100 % légal sous 100 € sans portefeuille',
      'Légal après 24 heures sans réclamation',
      'Légal si personne ne t’a vu',
    ],
    correctIndex: 0,
    punchline: 'Personne ne file au commissariat pour 50 balles anonymes… mais en théorie, le Code pénal appelle ça du cel frauduleux !',
  },
  {
    subType: 'loi-curated',
    theme: 'Code de la route & Vélo bourré',
    difficulty: 'difficile',
    prompt: 'Contrôlé bourré à vélo en Belgique : un juge peut-il suspendre ton permis voiture ?',
    options: [
      'Oui, c’est légalement possible (rare mais prévu)',
      'Non, impossible de toucher au permis B',
      'Seulement sur vélo électrique',
      'Non, il n’y a pas de taux d’alcool à vélo',
    ],
    correctIndex: 0,
    punchline: 'À vélo aussi tu es « conducteur » : le juge peut limiter le retrait au vélo… ou l’étendre au permis B !',
  },
  {
    subType: 'loi-curated',
    theme: 'Histoire des lois belges',
    difficulty: 'difficile',
    prompt: 'Que faisait la célèbre « loi Vandervelde » (1919-1983) dans les cafés belges ?',
    options: [
      'Elle interdisait de servir du spiritueux au verre au bistrot (achat mini de 2 L en magasin)',
      'Elle fermait tous les cafés à 21h30',
      'Elle taxait chaque verre sans sous-bock',
      'Elle interdisait de chanter au comptoir',
    ],
    correctIndex: 0,
    punchline: 'Génie belge : interdit de boire un peket au café, mais tu pouvais embarquer 2 litres d’un coup chez le caviste !',
  },
  {
    subType: 'loi-curated',
    theme: 'Communes & Déménagement',
    difficulty: 'difficile',
    prompt: 'Délai légal pour déclarer un déménagement à ta nouvelle commune belge ?',
    options: ['8 jours ouvrables', '30 jours calendrier', '48 heures', 'Avant la fin du trimestre'],
    correctIndex: 0,
    punchline: '8 jours ouvrables ! Après quoi l’agent de quartier vient compter tes brosses à dents.',
  },
  {
    subType: 'loi-curated',
    theme: 'Voiture & Équipement belge',
    difficulty: 'moyen',
    prompt: 'Quels deux équipements sont obligatoires en voiture en Belgique mais PAS obligatoires en France ?',
    options: [
      'L’extincteur et la boîte de secours',
      'Le gilet fluo et le triangle',
      'La roue de secours et le cric',
      'Deux éthylotests et une lampe',
    ],
    correctIndex: 0,
    punchline: 'Même périmé depuis 2014 sous ton siège, l’extincteur reste contrôlé au contrôle technique belge !',
  },
  {
    subType: 'loi-curated',
    theme: 'Consommation & Arrondi',
    difficulty: 'moyen',
    prompt: 'Addition en cash de 14,92 € en Belgique : combien paies-tu après l’arrondi légal aux 5 cents ?',
    options: ['14,90 €', '14,95 €', '15,00 €', '14,92 € (pas d’arrondi en Horeca)'],
    correctIndex: 0,
    punchline: '1-2 tombent à 0 ; 3-4 montent à 5 ; 6-7 tombent à 5 ; 8-9 montent à 10. Par carte, ça reste au centime !',
  },
  {
    subType: 'loi-curated',
    theme: 'Code de la route & Téléphone',
    difficulty: 'moyen',
    prompt: 'À l’arrêt dans un bouchon, tu prends ton GSM en main pour changer de chanson. Amende belge immédiate ?',
    options: [
      '174 € (infraction du 3e degré)',
      '0 € car la voiture est immobile',
      '58 € car tu ne téléphones pas',
      'Toléré sous 5 km/h',
    ],
    correctIndex: 0,
    punchline: 'Même au feu rouge ou à l’arrêt dans les bouchons : GSM hors support fixe = 174 € + frais !',
  },
  {
    subType: 'loi-curated',
    theme: 'Code de la route & Alcool pro',
    difficulty: 'difficile',
    prompt: 'Quel est le taux maximal d’alcool autorisé pour un chauffeur de camion ou de bus en Belgique ?',
    options: ['0,2 g/l de sang', '0,5 g/l de sang', '0,0 g/l strict absolu', '0,8 g/l de sang'],
    correctIndex: 0,
    punchline: '0,2 g/l seulement pour les pros : après une praline à la liqueur, ils serrent déjà les fesses.',
  },
  {
    subType: 'loi-curated',
    theme: 'Constitution & Mariage belge',
    difficulty: 'difficile',
    prompt: 'En Belgique, peut-on se marier uniquement à l’église sans passer d’abord à la commune ?',
    options: [
      'Non : le mariage civil doit obligatoirement précéder le religieux (art. 21)',
      'Oui, avec deux témoins majeurs',
      'Oui depuis 2010 dans n’importe quel ordre',
      'Oui en Wallonie si le bourgmestre signe après',
    ],
    correctIndex: 0,
    punchline: 'Article 21 de la Constitution : d’abord le bourgmestre, ensuite seulement les cloches !',
  },
  {
    subType: 'loi-curated',
    theme: 'Droit du travail & Déconnexion',
    difficulty: 'moyen',
    prompt: 'Ton patron t’écrit le dimanche à 22h30 (boîte belge de 20+ salariés). Quel droit te couvre depuis 2023 ?',
    options: [
      'Le droit à la déconnexion (aucune obligation de répondre hors horaire)',
      'Le droit à 3 h sup automatiques rien qu’en lisant',
      'Un jour de congé compensatoire obligatoire',
      'Aucun si tu as un GSM de société',
    ],
    correctIndex: 0,
    punchline: 'Laisse-le en « vu » jusqu’à lundi 9h00 avec la conscience parfaitement tranquille !',
  },
  {
    subType: 'loi-curated',
    theme: 'Baux & Animaux domestiques',
    difficulty: 'difficile',
    prompt: 'Ton bail écrit « Tout animal interdit ». Le proprio peut-il vraiment te virer pour un chat calme ?',
    options: [
      'Non : les juges écartent souvent l’interdiction absolue sans nuisance',
      'Oui, un contrat signé prime toujours',
      'Oui, sauf caution de 3 mois en plus',
      'Non à Bruxelles, oui en Wallonie',
    ],
    correctIndex: 0,
    punchline: 'Les juges de paix protègent la vie privée : interdire tout animal d’office tient rarement la route !',
  },
];

interface BelgianLawRuleEntry {
  topic: string;
  rule: string;
  wrongs: [string, string, string];
  note: string;
  difficulty: DifficultyLevel;
}

const BELGIAN_LAW_RULES: BelgianLawRuleEntry[] = [
  {
    topic: 'le contenu obligatoire du coffre en Belgique',
    rule: 'Triangle, gilet fluo, extincteur et boîte de secours',
    wrongs: [
      'Deux éthylotests, triangle et lampe rouge',
      'Gilet fluo, triangle, couverture thermique et roue de secours',
      'Extincteur, ampoules de rechange et marteau brise-vitre',
    ],
    note: 'Contrairement à la France, extincteur et trousse de secours restent obligatoires en Belgique !',
    difficulty: 'moyen',
  },
  {
    topic: 'la majorité civile belge avant 1990',
    rule: '21 ans (abaissée à 18 ans seulement en 1990)',
    wrongs: [
      '18 ans depuis 1830',
      '20 ans jusqu’en 2002',
      '19 ans pour les hommes et 21 ans pour les femmes',
    ],
    note: 'Tu votais à 18 ans dès 1981 mais il fallait attendre 21 ans pour être majeur civil jusqu’en 1990 !',
    difficulty: 'difficile',
  },
  {
    topic: 'le délai pour déclarer une naissance à la commune',
    rule: '15 jours calendrier',
    wrongs: ['5 jours ouvrables', '30 jours calendrier', '48 heures'],
    note: '15 jours pour arrêter de négocier le prénom et filer à la maison communale !',
    difficulty: 'moyen',
  },
  {
    topic: 'la durée par défaut d’un bail de résidence principale',
    rule: '9 ans (sauf bail courte durée de max 3 ans)',
    wrongs: [
      '3 ans reconduits d’année en année',
      '1 an avec préavis de 15 jours',
      '6 ans en Wallonie et 3 ans à Bruxelles',
    ],
    note: 'Même si on commence souvent par un bail d’un an ou trois ans, le bail belge de base dure 9 ans !',
    difficulty: 'moyen',
  },
  {
    topic: 'le nombre de jours fériés légaux nationaux par an',
    rule: '10 jours fériés légaux',
    wrongs: ['11 jours fériés légaux', '12 jours fériés légaux', '9 jours fériés légaux'],
    note: '10 jours tout pile (les fêtes des Communautés ne sont pas fériées dans le privé) !',
    difficulty: 'difficile',
  },
  {
    topic: 'le casque sur un speed pedelec (45 km/h) en Belgique',
    rule: 'Obligatoire (casque vélo ou cyclomoteur homologué)',
    wrongs: [
      'Facultatif dès 18 ans comme en vélo normal',
      'Obligatoire uniquement hors agglo',
      'Facultatif sous 35 km/h sur piste cyclable',
    ],
    note: 'Sur un vélo à 25 km/h c’est conseillé ; à 45 km/h sans casque, c’est prune directe.',
    difficulty: 'moyen',
  },
  {
    topic: 'un supplément facturé pour paiement Bancontact',
    rule: 'Strictement interdit pour les cartes grand public',
    wrongs: [
      'Autorisé jusqu’à 0,50 € sous 10 €',
      'Autorisé en friterie s’il est affiché',
      'Autorisé pour Visa/Mastercard mais pas Bancontact',
    ],
    note: 'Fini le « +50 cents sous 10 € » : c’est illégal en Belgique !',
    difficulty: 'moyen',
  },
  {
    topic: 'la structure fédérale de la Belgique',
    rule: '3 Régions et 3 Communautés',
    wrongs: [
      '3 Régions et 2 Communautés',
      '2 Régions et 3 Communautés',
      '4 Régions et 3 Communautés',
    ],
    note: 'Wallonie, Flandre, Bruxelles + Communautés française, flamande et germanophone. Impossible à expliquer sobre !',
    difficulty: 'moyen',
  },
  {
    topic: 'le tapage diurne chez soi en Belgique',
    rule: 'Sanctionnable à toute heure (même à 14h)',
    wrongs: [
      'Toléré librement avant 22h00',
      'Autorisé jusqu’à minuit le week-end',
      'Verbalisable uniquement avec un sonomètre',
    ],
    note: 'Le mythe du « avant 22h j’ai tous les droits » coûte cher à pas mal de DJs de terrasse !',
    difficulty: 'moyen',
  },
  {
    topic: 'le port obligatoire de la carte d’identité (eID)',
    rule: 'Délivrée à 12 ans, obligatoire sur soi dès 15 ans',
    wrongs: [
      'Obligatoire sur soi seulement à 18 ans',
      'Délivrée à 16 ans, facultative avant 21 ans',
      'Obligatoire sur soi dès 12 ans',
    ],
    note: 'Dès 15 ans, oublier son eID lors d’un contrôle peut valoir une amende !',
    difficulty: 'difficile',
  },
  {
    topic: 'le minimum légal de congés payés (temps plein 5 j/sem)',
    rule: '20 jours ouvrables (4 semaines)',
    wrongs: [
      '25 jours ouvrables (5 semaines)',
      '18 jours + 2 d’ancienneté',
      '15 jours hors jours fériés',
    ],
    note: 'En France c’est 5 semaines ; en Belgique le plancher légal est de 4 semaines (20 jours).',
    difficulty: 'moyen',
  },
  {
    topic: 'le premier contrôle technique d’une voiture neuve',
    rule: 'À 4 ans d’âge',
    wrongs: ['À 2 ans d’âge', 'À 5 ans d’âge', 'Dès la 1re année pour un diesel'],
    note: '4 ans tranquille avec une caisse neuve, puis passage régulier chez Autosécurité ou GOCA !',
    difficulty: 'moyen',
  },
  {
    topic: 'les feux antibrouillard arrière en Belgique',
    rule: 'Obligatoires si vue < 100 m (ou forte pluie), interdits sinon',
    wrongs: [
      'Autorisés dès qu’il pleut un peu la nuit',
      'Obligatoires sur autoroute sous 300 m',
      'Laissés au choix libre du conducteur',
    ],
    note: 'Les laisser allumés sous une petite bruine aveugle toute la file et coûte une amende !',
    difficulty: 'moyen',
  },
  {
    topic: 'la distance pour dépasser un cycliste en Belgique',
    rule: '1 mètre en agglo et 1,50 mètre hors agglo',
    wrongs: [
      '1,50 mètre partout en ville comme dehors',
      '80 cm en ville et 1,20 m dehors',
      'Aucune distance chiffrée dans le Code',
    ],
    note: '1 m en ville, 1,5 m dehors : raser un cycliste du dimanche coûte très cher.',
    difficulty: 'moyen',
  },
  {
    topic: 'la trottinette électrique depuis 2022 en Belgique',
    rule: '16 ans min, 1 personne max, 25 km/h, interdite sur trottoir',
    wrongs: [
      '14 ans min, tolérée à deux avec casque',
      'Aucun âge min, max 15 km/h sur trottoir',
      '18 ans min avec plaque obligatoire',
    ],
    note: 'Fini le duo romantique à 25 km/h sur le trottoir !',
    difficulty: 'moyen',
  },
  {
    topic: 'la règle de la « tirette » dans les files ralenties',
    rule: 'Légalement obligatoire (1 voiture de chaque bande en alternance)',
    wrongs: [
      'Simple politesse sans obligation légale',
      'Obligatoire sur autoroute uniquement',
      'La bande de droite passe 2 voitures avant de céder',
    ],
    note: 'Dans le Code depuis 2014 : coller le pare-chocs pour bloquer l’autre file est illégal !',
    difficulty: 'moyen',
  },
  {
    topic: 'l’âge pour le théorique puis le pratique du permis B',
    rule: 'Théorie dès 17 ans, pratique dès 18 ans',
    wrongs: [
      'Théorie et pratique dès 17 ans',
      '18 ans même pour la théorie',
      '16 ans théorie, 17 ans seul avec un L',
    ],
    note: 'Tu conduis avec papa dès 17 ans, mais sans lui il faut attendre tes 18 bougies.',
    difficulty: 'moyen',
  },
  {
    topic: 'l’interdiction totale de fumer dans les cafés belges',
    rule: 'En vigueur depuis le 1er juillet 2011',
    wrongs: [
      'Depuis le 1er janvier 2007 avec les restos',
      'Depuis le 1er janvier 2015',
      'Depuis 2004 dans tout l’Horeca',
    ],
    note: 'Les restos ont arrêté en 2007, les cafés ont résisté jusqu’en juillet 2011 !',
    difficulty: 'difficile',
  },
];

interface BelgianLawFactEntry {
  trueStmt: string;
  falseStmt: string;
  explanation: string;
  difficulty: DifficultyLevel;
}

const BELGIAN_LAW_FACTS: BelgianLawFactEntry[] = [
  {
    trueStmt: 'Aucun acte du Roi n’a d’effet sans la signature d’un ministre',
    falseStmt: 'Le Roi peut bloquer une loi fédérale pendant un an s’il refuse de signer',
    explanation: 'Article 106 : le Roi règne mais ne gouverne pas (et en 1990, on l’a contourné en 36 h sur l’avortement) !',
    difficulty: 'moyen',
  },
  {
    trueStmt: 'Un cycliste très ivre peut parfois se voir retirer son permis voiture en Belgique',
    falseStmt: 'Conduire pieds nus ou en tongs est explicitement interdit par le Code belge',
    explanation: 'Aucune loi ne vise les tongs ou pieds nus (tant que tu gardes le contrôle) — mais le vélo bourré peut coûter le permis B !',
    difficulty: 'difficile',
  },
  {
    trueStmt: 'À 16 ans en Belgique, on peut acheter une bière à 11° mais pas un prémix rhum-coca à 4,5°',
    falseStmt: 'La bière 0,0 % est interdite aux moins de 16 ans comme toute bière brassée',
    explanation: 'Distinction « fermenté (16+) vs distillé (18+) » : la 0,0 % est libre, les prémix sont à 18+ !',
    difficulty: 'moyen',
  },
  {
    trueStmt: 'En Belgique, celui qui vient de droite garde sa priorité même après s’être arrêté au carrefour',
    falseStmt: 'Un conducteur qui marque l’arrêt complet perd automatiquement sa priorité de droite',
    explanation: 'Avant 2007 c’était vrai ! Depuis mars 2007, il garde sa priorité même s’il s’arrête par prudence.',
    difficulty: 'difficile',
  },
  {
    trueStmt: 'Le Code civil belge classe les animaux comme « êtres vivants doués de sensibilité », plus comme des objets',
    falseStmt: 'Il faut déclarer la naissance d’un chiot à la maison communale dans les 15 jours',
    explanation: 'L’identification passe par DogID/CatID chez le véto, pas à l’état civil communal !',
    difficulty: 'moyen',
  },
  {
    trueStmt: 'Un commerçant belge peut refuser un paiement contenant plus de 50 pièces de monnaie',
    falseStmt: 'Une amende routière reçue plus de 14 jours après le flash est automatiquement annulée',
    explanation: 'Après 14 jours, le PV perd juste sa « force probante particulière », il reste parfaitement valable !',
    difficulty: 'difficile',
  },
  {
    trueStmt: 'En Belgique, une période d’attente (sperperiode) interdit d’annoncer des rabais juste avant les soldes',
    falseStmt: 'Les magasins belges ont interdiction de faire la moindre promo « -30 % » hors janvier et juillet',
    explanation: 'Les promos sont permises toute l’année, sauf le mot « soldes » et durant la sperperiode avant janvier/juillet !',
    difficulty: 'difficile',
  },
  {
    trueStmt: 'Un changement d’adresse doit être déclaré à la commune belge dans les 8 jours ouvrables',
    falseStmt: 'Un locataire qui achète une maison est automatiquement dispensé des 3 mois de préavis',
    explanation: 'Acheter une maison ne supprime ni les 3 mois de préavis, ni les éventuelles indemnités !',
    difficulty: 'difficile',
  },
  {
    trueStmt: 'La Belgique a légalisé le mariage entre personnes de même sexe dès 2003 (2e pays au monde)',
    falseStmt: 'Le vote aux élections fédérales belges n’est plus obligatoire depuis 2018',
    explanation: 'La Flandre a supprimé l’obligation aux communales dès 2024, mais au fédéral et en Wallonie le vote reste obligatoire !',
    difficulty: 'moyen',
  },
  {
    trueStmt: 'La garantie légale d’un appareil neuf en Belgique est de 2 ans minimum',
    falseStmt: 'Tout achat en magasin physique offre 14 jours de rétractation légale pour changer d’avis',
    explanation: 'Les 14 jours ne visent que les achats à distance (Internet/téléphone), jamais la boutique physique !',
    difficulty: 'moyen',
  },
  {
    trueStmt: 'On peut filmer un contrôle de police en rue en Belgique sans entraver les agents (mais attention avant de publier)',
    falseStmt: 'Filmer un policier en rue entraîne automatiquement la confiscation du smartphone',
    explanation: 'Filmer est légal sans gêner ; c’est diffuser les visages non floutés qui pose souci (droit à l’image / RGPD).',
    difficulty: 'difficile',
  },
  {
    trueStmt: 'La Constitution belge impose le mariage civil avant tout mariage religieux',
    falseStmt: 'La Brabançonne officielle ne possède des paroles reconnues qu’en français',
    explanation: 'La Brabançonne existe officiellement dans les trois langues nationales : FR, NL et DE !',
    difficulty: 'moyen',
  },
  {
    trueStmt: 'Prévenir d’un contrôle par appels de phares peut être sanctionné en Belgique pour usage abusif des feux',
    falseStmt: 'Utiliser Waze pour voir les zones radar est interdit en Belgique au même titre qu’un brouilleur',
    explanation: 'Les détecteurs/brouilleurs d’ondes sont illégaux, mais les apps GPS communautaires restent tolérées !',
    difficulty: 'moyen',
  },
  {
    trueStmt: 'Un tram a priorité en Belgique même sur un piéton sur un passage zébré sans feux',
    falseStmt: 'Dépasser un bus à l’arrêt en ville impose de rouler à max 20 km/h sur toute la rue',
    explanation: 'Prudence et priorité au bus qui quitte son arrêt en agglo, mais aucune règle de 20 km/h sur toute la rue.',
    difficulty: 'difficile',
  },
];

interface BelgianLawTrapEntry {
  question: string;
  answer: string;
  wrong1: string;
  wrong2: string;
  wrong3: string;
  punchline: string;
  difficulty: DifficultyLevel;
}

const BELGIAN_LAW_TRAPS: BelgianLawTrapEntry[] = [
  {
    question: 'Un cycliste doit-il rouler sur une piste cyclable bleue D7 couverte de verre brisé et de trous ?',
    answer: 'Non, seulement si elle est praticable et à droite dans son sens',
    wrong1: 'Oui, toujours quel que soit l’état',
    wrong2: 'Oui, sauf en peloton de 15+ cyclistes',
    wrong3: 'Non, les panneaux bleus sont facultatifs depuis 2018',
    punchline: 'Le Code précise « praticable » : si la piste ressemble à la Lune, reste sur la chaussée !',
    difficulty: 'difficile',
  },
  {
    question: 'Que risque un conducteur belge qui prévient d’un contrôle alcool par appels de phares ?',
    answer: 'Une amende pour usage abusif des feux de route',
    wrong1: 'Rien, liberté d’expression routière',
    wrong2: 'Saisie du véhicule sur-le-champ',
    wrong3: 'Amende uniquement si c’est un contrôle vitesse',
    punchline: 'Pas de morse anti-képi avec les grands phares : c’est verbalisable !',
    difficulty: 'moyen',
  },
  {
    question: 'Achat d’un casque en boutique physique en Belgique : le vendeur doit-il rembourser si tu changes d’avis 2 h plus tard ?',
    answer: 'Non : pas de rétractation légale de 14 jours en magasin physique',
    wrong1: 'Oui, pendant 14 jours avec ticket intact',
    wrong2: 'Oui, au minimum en bon d’achat de 6 mois',
    wrong3: 'Oui, pendant 48 h si la boîte est neuve',
    punchline: 'En magasin physique, échange ou remboursement = geste commercial, jamais une obligation !',
    difficulty: 'moyen',
  },
  {
    question: 'Tapage au djembé dans le jardin un mardi à 15h00 en Belgique : la police peut-elle verbaliser ?',
    answer: 'Oui, le tapage diurne est punissable dès qu’il gêne anormalement',
    wrong1: 'Non, aucune infraction entre 7h et 22h',
    wrong2: 'Seulement au-dessus de 100 décibels',
    wrong3: 'Non, sauf trois plaintes de rues différentes',
    punchline: 'Zéro immunité avant 22h : si tu fais vibrer les verres du voisin à 15h, tu risques le PV.',
    difficulty: 'moyen',
  },
  {
    question: 'Quel magistrat belge tranche les conflits de loyer, de haies ou de dettes jusqu’à 5 000 € ?',
    answer: 'Le juge de paix',
    wrong1: 'Le procureur du Roi',
    wrong2: 'Le bourgmestre',
    wrong3: 'Le tribunal de première instance',
    punchline: 'Le juge de paix, arbitre officiel des embrouilles de voisinage et de proprio !',
    difficulty: 'moyen',
  },
  {
    question: 'Quelle juridiction belge peut annuler une loi fédérale ou un décret qui viole la Constitution ?',
    answer: 'La Cour constitutionnelle',
    wrong1: 'La Cour de cassation',
    wrong2: 'Le Conseil d’État seul',
    wrong3: 'Le Sénat en séance plénière',
    punchline: 'La Cour constitutionnelle a le dernier mot pour retoquer les lois qui dérapent !',
    difficulty: 'difficile',
  },
  {
    question: 'En Belgique, à partir de quelle taille un enfant voyage-t-il en voiture sans rehausseur ni siège auto ?',
    answer: '1,35 mètre',
    wrong1: '1,50 mètre',
    wrong2: 'Dès 10 ans quelle que soit sa taille',
    wrong3: '1,20 mètre à l’arrière uniquement',
    punchline: '1,35 mètre en Belgique (1,50 m dans certains pays voisins) : vérifie avant de partir !',
    difficulty: 'moyen',
  },
  {
    question: 'Un bac de Jupiler est étiqueté 9,99 € en rayon au lieu de 19,99 €. Le magasin belge doit-il te le vendre à 9,99 € ?',
    answer: 'Oui en principe, sauf si l’erreur est grossière et flagrante',
    wrong1: 'Oui toujours, même une Ferrari à 10 €',
    wrong2: 'Jamais, seul le prix scanné en caisse compte',
    wrong3: 'Oui, mais avec preuve d’huissier',
    punchline: 'Erreur crédible = au bénéfice du client ; télé OLED à 0,10 € = le juge refuse !',
    difficulty: 'difficile',
  },
  {
    question: 'Jeune conducteur en Belgique : quel est ton taux légal maximal d’alcool (permis B non pro) ?',
    answer: '0,5 ‰ (seuls les pros bus/camion/taxi sont à 0,2 ‰)',
    wrong1: '0,0 ‰ pendant 3 ans',
    wrong2: '0,2 ‰ pendant 2 ans',
    wrong3: '0,8 ‰ en semaine',
    punchline: 'Contrairement à la France (0,2 ‰ jeune permis), la Belgique reste à 0,5 ‰ pour tout permis B.',
    difficulty: 'difficile',
  },
  {
    question: 'Quel mécanisme éteint une dette civile ou une action en justice après un certain nombre d’années sans réclamation ?',
    answer: 'La prescription',
    wrong1: 'La forclusion royale de 365 jours',
    wrong2: 'La péremption cantonale de 5 ans',
    wrong3: 'L’amnistie du 21 juillet',
    punchline: 'La prescription ! Attention, une mise en demeure d’huissier bien placée peut relancer le compteur.',
    difficulty: 'moyen',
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

export function generateLoisBelgesPackQuestions(): Question[] {
  const out: Question[] = [];
  let seq = 1;

  for (const q of CURATED_BELGIAN_LAW_QUESTIONS) {
    out.push({
      id: `loisbe-cur-${seq++}`,
      category: 'lois_belges',
      ...q,
    });
  }

  const rng = createSeededRng(202612047);

  // 1. Direct rule questions (all 3 distractors strictly match the SAME rule topic)
  const seenRulePairs = new Set<string>();
  let cRules = 0;
  let guard = 0;
  while (cRules < 450 && guard < 20000) {
    guard++;
    const tIdx = Math.floor(rng() * BELGIAN_LAW_RULES.length);
    const target = BELGIAN_LAW_RULES[tIdx];
    const order = cRules % 3;
    const w = target.wrongs;
    const finalOpts: [string, string, string, string] =
      order === 0
        ? [target.rule, w[0], w[1], w[2]]
        : order === 1
          ? [target.rule, w[1], w[2], w[0]]
          : [target.rule, w[2], w[0], w[1]];
    const key = `${tIdx}|${order}`;
    if (seenRulePairs.has(key)) continue;
    seenRulePairs.add(key);
    cRules++;
    out.push({
      id: `loisbe-rule-${seq++}`,
      category: 'lois_belges',
      subType: 'loi-be-rule',
      theme: 'Droit & Règles belges du quotidien',
      difficulty: target.difficulty,
      prompt: `Loi belge — ${target.topic} : quelle est la règle ?`,
      options: finalOpts,
      correctIndex: 0,
      punchline: target.note,
    });
  }

  // 2. Reverse rule matching (~650 questions)
  const seenReverse = new Set<string>();
  let cRev = 0;
  guard = 0;
  while (cRev < 650 && guard < 25000) {
    guard++;
    const tIdx = Math.floor(rng() * BELGIAN_LAW_RULES.length);
    const target = BELGIAN_LAW_RULES[tIdx];
    const others = pickDistinctIndices(rng, BELGIAN_LAW_RULES.length, 3, tIdx);
    if (others.length < 3) continue;
    const opts: [string, string, string, string] = [
      target.topic.charAt(0).toUpperCase() + target.topic.slice(1),
      BELGIAN_LAW_RULES[others[0]].topic.charAt(0).toUpperCase() +
        BELGIAN_LAW_RULES[others[0]].topic.slice(1),
      BELGIAN_LAW_RULES[others[1]].topic.charAt(0).toUpperCase() +
        BELGIAN_LAW_RULES[others[1]].topic.slice(1),
      BELGIAN_LAW_RULES[others[2]].topic.charAt(0).toUpperCase() +
        BELGIAN_LAW_RULES[others[2]].topic.slice(1),
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${tIdx}|${others.slice().sort().join(',')}`;
    if (seenReverse.has(key)) continue;
    seenReverse.add(key);
    cRev++;
    out.push({
      id: `loisbe-rev-${seq++}`,
      category: 'lois_belges',
      subType: 'loi-be-reverse',
      theme: 'Droit belge · À quel sujet ?',
      difficulty: 'moyen',
      prompt: `À quoi s’applique cette règle belge : « ${target.rule} » ?`,
      options: opts,
      correctIndex: 0,
      punchline: target.note,
    });
  }

  // 3. Pair matching (~750 questions)
  const seenPair = new Set<string>();
  let cPair = 0;
  guard = 0;
  while (cPair < 750 && guard < 30000) {
    guard++;
    const idx = pickDistinctIndices(rng, BELGIAN_LAW_RULES.length, 4);
    if (idx.length < 4) continue;
    const key = idx.slice().sort().join(',');
    if (seenPair.has(key)) continue;
    const r0 = BELGIAN_LAW_RULES[idx[0]];
    const r1 = BELGIAN_LAW_RULES[idx[1]];
    const r2 = BELGIAN_LAW_RULES[idx[2]];
    const r3 = BELGIAN_LAW_RULES[idx[3]];
    const opts: [string, string, string, string] = [
      `${r0.topic} → ${r0.rule}`,
      `${r1.topic} → ${r2.rule}`,
      `${r2.topic} → ${r3.rule}`,
      `${r3.topic} → ${r1.rule}`,
    ];
    if (new Set(opts).size !== 4) continue;
    seenPair.add(key);
    cPair++;
    out.push({
      id: `loisbe-pair-${seq++}`,
      category: 'lois_belges',
      subType: 'loi-be-pair',
      theme: 'Lois belges · Vrai duo ?',
      difficulty: 'moyen',
      prompt: 'Quelle association « Sujet → Règle belge » est vraie ?',
      options: opts,
      correctIndex: 0,
      punchline: r0.note,
    });
  }

  // 4. Find TRUE Belgian law fact (~700 questions)
  const seenTrue = new Set<string>();
  let cTrue = 0;
  guard = 0;
  while (cTrue < 700 && guard < 25000) {
    guard++;
    const tIdx = Math.floor(rng() * BELGIAN_LAW_FACTS.length);
    const others = pickDistinctIndices(rng, BELGIAN_LAW_FACTS.length, 3, tIdx);
    if (others.length < 3) continue;
    const target = BELGIAN_LAW_FACTS[tIdx];
    const opts: [string, string, string, string] = [
      target.trueStmt,
      BELGIAN_LAW_FACTS[others[0]].falseStmt,
      BELGIAN_LAW_FACTS[others[1]].falseStmt,
      BELGIAN_LAW_FACTS[others[2]].falseStmt,
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${tIdx}|${others.slice().sort().join(',')}`;
    if (seenTrue.has(key)) continue;
    seenTrue.add(key);
    cTrue++;
    out.push({
      id: `loisbe-true-${seq++}`,
      category: 'lois_belges',
      subType: 'loi-be-true',
      theme: 'Vraies lois vs Légendes urbaines',
      difficulty: target.difficulty,
      prompt: 'Trois légendes urbaines, une vraie loi belge. Laquelle est VRAIE ?',
      options: opts,
      correctIndex: 0,
      punchline: target.explanation,
    });
  }

  // 5. Find FALSE Belgian legal myth (~600 questions)
  const seenFalse = new Set<string>();
  let cFalse = 0;
  guard = 0;
  while (cFalse < 600 && guard < 25000) {
    guard++;
    const fIdx = Math.floor(rng() * BELGIAN_LAW_FACTS.length);
    const others = pickDistinctIndices(rng, BELGIAN_LAW_FACTS.length, 3, fIdx);
    if (others.length < 3) continue;
    const target = BELGIAN_LAW_FACTS[fIdx];
    const opts: [string, string, string, string] = [
      target.falseStmt,
      BELGIAN_LAW_FACTS[others[0]].trueStmt,
      BELGIAN_LAW_FACTS[others[1]].trueStmt,
      BELGIAN_LAW_FACTS[others[2]].trueStmt,
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${fIdx}|${others.slice().sort().join(',')}`;
    if (seenFalse.has(key)) continue;
    seenFalse.add(key);
    cFalse++;
    out.push({
      id: `loisbe-false-${seq++}`,
      category: 'lois_belges',
      subType: 'loi-be-intox',
      theme: 'Lois belges · Vrai ou Intox ?',
      difficulty: 'difficile',
      prompt: 'Trois vraies lois belges, une légende de comptoir. Repère l’INTOX !',
      options: opts,
      correctIndex: 0,
      punchline: `Piège ! ${target.explanation}`,
    });
  }

  // 6. Legal traps & institutions (same-topic distractors only)
  const seenTrap = new Set<string>();
  let cTrap = 0;
  guard = 0;
  while (cTrap < 300 && guard < 15000) {
    guard++;
    const tIdx = Math.floor(rng() * BELGIAN_LAW_TRAPS.length);
    const target = BELGIAN_LAW_TRAPS[tIdx];
    const variant = cTrap % 3;
    const opts: [string, string, string, string] =
      variant === 0
        ? [target.answer, target.wrong1, target.wrong2, target.wrong3]
        : variant === 1
          ? [target.answer, target.wrong2, target.wrong3, target.wrong1]
          : [target.answer, target.wrong3, target.wrong1, target.wrong2];
    const key = `${tIdx}|${variant}`;
    if (seenTrap.has(key)) continue;
    seenTrap.add(key);
    cTrap++;
    out.push({
      id: `loisbe-trap-${seq++}`,
      category: 'lois_belges',
      subType: 'loi-be-trap',
      theme: 'Pièges juridiques & Institutions belges',
      difficulty: target.difficulty,
      prompt: target.question,
      options: opts,
      correctIndex: 0,
      punchline: target.punchline,
    });
  }

  // 7. Vrai ou Faux sur les lois belges (unique statements)
  for (let i = 0; i < BELGIAN_LAW_FACTS.length; i++) {
    const f = BELGIAN_LAW_FACTS[i];
    out.push({
      id: `loisbe-vf-t-${seq++}`,
      category: 'lois_belges',
      subType: 'loi-be-vf',
      theme: 'Lois belges · Vrai ou Faux ?',
      difficulty: f.difficulty,
      prompt: `Vrai ou Faux : ${f.trueStmt}.`,
      options: ['Vrai', 'Faux'],
      correctIndex: 0,
      punchline: `Vrai ! ${f.explanation}`,
    });
    out.push({
      id: `loisbe-vf-f-${seq++}`,
      category: 'lois_belges',
      subType: 'loi-be-vf',
      theme: 'Lois belges · Vrai ou Faux ?',
      difficulty: f.difficulty,
      prompt: `Vrai ou Faux : ${f.falseStmt}.`,
      options: ['Vrai', 'Faux'],
      correctIndex: 1,
      punchline: `Faux ! ${f.explanation}`,
    });
  }

  // 8. Binary choice traps in Belgian law
  const binaryLawQuestions: Array<Omit<Question, 'id' | 'category'>> = [
    {
      subType: 'loi-be-binary',
      theme: 'Lois belges · Choix binaire',
      difficulty: 'facile',
      prompt: 'Commander une Chimay Bleue (9°) à 17 ans dans un café belge :',
      options: ['Légal', 'Illégal'],
      correctIndex: 0,
      punchline: 'Bière et vin sont autorisés dès 16 ans en Belgique (peu importe le degré) !',
    },
    {
      subType: 'loi-be-binary',
      theme: 'Lois belges · Choix binaire',
      difficulty: 'facile',
      prompt: 'Acheter une canette rhum-cola à 4,5° à 17 ans en supermarché belge :',
      options: ['Légal', 'Illégal'],
      correctIndex: 1,
      punchline: 'Les spiritueux et prémix distillés restent interdits avant 18 ans !',
    },
    {
      subType: 'loi-be-binary',
      theme: 'Lois belges · Choix binaire',
      difficulty: 'moyen',
      prompt: 'Brasser 60 litres de bière chez soi pour sa conso perso en Belgique :',
      options: ['Légal', 'Illégal'],
      correctIndex: 0,
      punchline: 'Légal sans déclaration pour la bière maison (contrairement à la distillation d’alcool fort) !',
    },
    {
      subType: 'loi-be-binary',
      theme: 'Lois belges · Choix binaire',
      difficulty: 'moyen',
      prompt: 'Distiller son propre peket dans son garage en Belgique sans autorisation :',
      options: ['Légal', 'Illégal'],
      correctIndex: 1,
      punchline: 'La distillation sans licence ni paiement d’accises est strictement interdite !',
    },
    {
      subType: 'loi-be-binary',
      theme: 'Lois belges · Choix binaire',
      difficulty: 'moyen',
      prompt: 'Hors agglo sans panneau sur une route à 1 bande en Flandre : limite par défaut ?',
      options: ['70 km/h', '90 km/h'],
      correctIndex: 0,
      punchline: '70 km/h en Flandre (et en Région bruxelloise), 90 km/h en Wallonie !',
    },
    {
      subType: 'loi-be-binary',
      theme: 'Lois belges · Choix binaire',
      difficulty: 'moyen',
      prompt: 'Un piéton sur passage zébré sans feux face à un tram en Belgique : qui a priorité ?',
      options: ['Le tram', 'Le piéton'],
      correctIndex: 0,
      punchline: 'Le tram a priorité absolue sur le piéton, même sur passage zébré sans feu !',
    },
    {
      subType: 'loi-be-binary',
      theme: 'Lois belges · Choix binaire',
      difficulty: 'moyen',
      prompt: 'Un commerçant belge facture +0,50 € pour un paiement Bancontact de 4 € :',
      options: ['Autorisé', 'Interdit'],
      correctIndex: 1,
      punchline: 'Les suppléments pour paiement par carte grand public sont interdits en Belgique !',
    },
    {
      subType: 'loi-be-binary',
      theme: 'Lois belges · Choix binaire',
      difficulty: 'facile',
      prompt: 'Conduire pieds nus ou en tongs en Belgique est-il formellement interdit par la loi ?',
      options: ['Oui', 'Non'],
      correctIndex: 1,
      punchline: 'Aucun texte n’interdit les tongs, tant que tu gardes la maîtrise du véhicule !',
    },
    {
      subType: 'loi-be-binary',
      theme: 'Lois belges · Choix binaire',
      difficulty: 'moyen',
      prompt: 'Changer d’avis 48 h après avoir acheté des chaussures en boutique physique : le magasin doit-il rembourser ?',
      options: ['Oui', 'Non'],
      correctIndex: 1,
      punchline: 'Les 14 jours de rétractation légaux ne s’appliquent qu’aux achats à distance, pas en magasin !',
    },
    {
      subType: 'loi-be-binary',
      theme: 'Lois belges · Choix binaire',
      difficulty: 'moyen',
      prompt: 'Prendre son GSM en main à l’arrêt dans un embouteillage sur autoroute belge :',
      options: ['Autorisé', 'Interdit'],
      correctIndex: 1,
      punchline: 'Même à l’arrêt dans une file ou au feu rouge : 174 € d’amende !',
    },
    {
      subType: 'loi-be-binary',
      theme: 'Lois belges · Choix binaire',
      difficulty: 'difficile',
      prompt: 'Un conducteur qui s’arrête à un carrefour perd-il sa priorité de droite en Belgique ?',
      options: ['Oui', 'Non'],
      correctIndex: 1,
      punchline: 'Depuis 2007, il conserve sa priorité de droite même après avoir marqué l’arrêt !',
    },
    {
      subType: 'loi-be-binary',
      theme: 'Lois belges · Choix binaire',
      difficulty: 'moyen',
      prompt: 'Des pommes tombent toutes seules de l’arbre du voisin sur ta pelouse : à qui appartiennent-elles ?',
      options: ['À toi', 'Au voisin'],
      correctIndex: 0,
      punchline: 'Tombées naturellement sur ton terrain, elles sont à toi (interdit de secouer l’arbre par contre) !',
    },
    {
      subType: 'loi-be-binary',
      theme: 'Lois belges · Choix binaire',
      difficulty: 'difficile',
      prompt: 'En Belgique, l’âge du mariage civil peut-il précéder ou suivre le mariage religieux au choix ?',
      options: ['Civil d’abord obligatoirement', 'Au choix'],
      correctIndex: 0,
      punchline: 'Article 21 de la Constitution : passage obligatoire chez le bourgmestre avant l’église !',
    },
    {
      subType: 'loi-be-binary',
      theme: 'Lois belges · Choix binaire',
      difficulty: 'moyen',
      prompt: 'À l’arrêt en Wallonie, faire du tapage à la tronçonneuse à 14h un mardi :',
      options: ['Autorisé', 'Interdit'],
      correctIndex: 1,
      punchline: 'Le tapage diurne est punissable à toute heure s’il gêne anormalement le voisinage !',
    },
    {
      subType: 'loi-be-binary',
      theme: 'Lois belges · Choix binaire',
      difficulty: 'difficile',
      prompt: 'En Belgique, où la limite par défaut hors agglo sans panneau est-elle à 90 km/h ?',
      options: ['Wallonie', 'Flandre'],
      correctIndex: 0,
      punchline: '90 km/h en Wallonie contre 70 km/h en Flandre !',
    },
    {
      subType: 'loi-be-binary',
      theme: 'Lois belges · Choix binaire',
      difficulty: 'difficile',
      prompt: 'Un friturier belge peut-il refuser un paiement composé de 80 pièces de 5 cents ?',
      options: ['Oui', 'Non'],
      correctIndex: 0,
      punchline: 'Oui ! Le règlement européen plafonne à 50 pièces maximum par paiement.',
    },
  ];

  for (const bq of binaryLawQuestions) {
    out.push({
      id: `loisbe-bin-${seq++}`,
      category: 'lois_belges',
      ...bq,
    });
  }

  return out;
}
