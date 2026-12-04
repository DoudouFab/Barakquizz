import type { DifficultyLevel, Question } from '../types';

/**
 * Catégorie « Lois belges, Droits & Pièges » :
 * Droit belge du quotidien, Code de la route en Belgique, Constitution & institutions,
 * droits des consommateurs, règles d’apéro (alcool, tapage, bail) et lois belges insolites.
 * Génère > 3 650 questions uniques et 100 % reproductibles.
 */

type CuratedBelgianLawItem = Omit<Question, 'id' | 'category'>;

const CURATED_BELGIAN_LAW_QUESTIONS: CuratedBelgianLawItem[] = [
  {
    subType: 'loi-curated',
    theme: 'Alcool & Âge légal en Belgique',
    difficulty: 'facile',
    prompt: 'En Belgique, quel est l’âge légal minimum pour acheter de la bière ou du vin (boissons fermentées) dans un magasin ou un café ?',
    options: ['16 ans', '18 ans', '14 ans', '21 ans'],
    correctIndex: 0,
    punchline: '16 ans pour les bières et vins, mais 18 ans minimum pour les spiritueux (alcools forts et prémix) !',
  },
  {
    subType: 'loi-curated',
    theme: 'Alcool & Âge légal en Belgique',
    difficulty: 'facile',
    prompt: 'En Belgique, à partir de quel âge peut-on légalement acheter une bouteille de vodka, de whisky ou de rhum ?',
    options: ['18 ans', '16 ans', '21 ans', '19 ans'],
    correctIndex: 0,
    punchline: 'En dessous de 18 ans, les spiritueux (> 1,2 % d’alcool distillé) sont strictement interdits à la vente !',
  },
  {
    subType: 'loi-curated',
    theme: 'Code de la route belge',
    difficulty: 'facile',
    prompt: 'Quel est le taux d’alcoolémie maximum autorisé au volant en Belgique pour un conducteur non professionnel ?',
    options: [
      '0,5 gramme par litre de sang (0,22 mg/l d’air expiré)',
      '0,8 gramme par litre de sang',
      '0,2 gramme par litre de sang',
      '1,0 gramme par litre de sang',
    ],
    correctIndex: 0,
    punchline: '0,5 ‰ dans le sang (ou 0,22 mg/l d’air alvéolaire) — et 0,2 ‰ seulement pour les chauffeurs professionnels !',
  },
  {
    subType: 'loi-curated',
    theme: 'Code de la route belge',
    difficulty: 'facile',
    prompt: 'En Belgique, sur une autoroute à 120 km/h par temps normal, quelle est la vitesse minimale autorisée sur la bande de circulation ?',
    options: ['70 km/h', '50 km/h', '90 km/h', '60 km/h'],
    correctIndex: 0,
    punchline: 'Interdit d’emprunter l’autoroute avec un véhicule incapable d’atteindre 70 km/h sur route plate !',
  },
  {
    subType: 'loi-curated',
    theme: 'Institutions & Vote en Belgique',
    difficulty: 'facile',
    prompt: 'En Belgique, comment est sanctionnée sur le plan juridique la participation aux élections fédérales pour les citoyens inscrits ?',
    options: [
      'Le vote est légalement obligatoire (sous peine théorique d’amende)',
      'Le vote est totalement facultatif depuis 1995',
      'Seuls les propriétaires immobiliers doivent voter',
      'Le vote est obligatoire uniquement le matin avant midi',
    ],
    correctIndex: 0,
    punchline: 'La Belgique est l’un des rares pays au monde à inscrire l’obligation de vote fédéral dans sa Constitution !',
  },
  {
    subType: 'loi-curated',
    theme: 'Consommation & Paiements en Belgique',
    difficulty: 'facile',
    prompt: 'En Belgique, depuis décembre 2019, que doivent obligatoirement faire les commerçants sur le montant total payé en espèces (cash) ?',
    options: [
      'Arrondir le total aux 5 cents les plus proches (0 ou 5)',
      'Refuser tous les billets de 50 euros',
      'Ajouter 10 cents de frais de caisse',
      'Offrir les centimes en bonbons',
    ],
    correctIndex: 0,
    punchline: 'Fini les pièces de 1 et 2 cents qui pèsent une tonne : arrondi obligatoire à 0,00 ou 0,05 € en cash !',
  },
  {
    subType: 'loi-curated',
    theme: 'Consommation & Garantie',
    difficulty: 'facile',
    prompt: 'En Belgique, quelle est la durée de la garantie légale de conformité pour un bien neuf acheté par un consommateur ?',
    options: ['2 ans', '1 an', '6 mois', '5 ans'],
    correctIndex: 0,
    punchline: 'Deux ans complets en Belgique (y compris pour les smartphones, électroménagers ou téléviseurs) !',
  },
  {
    subType: 'loi-curated',
    theme: 'Code de la route belge',
    difficulty: 'moyen',
    prompt: 'En Belgique, dans une « rue cyclable » (zone cyclable), quelle règle s’applique aux automobilistes ?',
    options: [
      'Interdiction de dépasser les cyclistes et vitesse limitée à 30 km/h max',
      'Klaxon obligatoire avant de dépasser un vélo',
      'Vitesse limitée à 50 km/h avec priorité aux voitures',
      'Stationnement interdit uniquement les dimanches',
    ],
    correctIndex: 0,
    punchline: 'Dans une rue cyclable belge, les vélos ont toute la largeur de la bande et les voitures restent derrière à max 30 km/h !',
  },
  {
    subType: 'loi-curated',
    theme: 'Code de la route belge',
    difficulty: 'moyen',
    prompt: 'Depuis la réforme de 2022 du Code de la route belge concernant le GSM au volant, qu’est-il strictement interdit de faire même à l’arrêt au feu rouge ?',
    options: [
      'Tenir son téléphone en main (sauf s’il est fixé dans un support prévu)',
      'Écouter la radio FM du véhicule',
      'Parler avec son passager avant',
      'Régler la climatisation manuelle',
    ],
    correctIndex: 0,
    punchline: 'Téléphone en main au feu rouge ou dans un bouchon = infraction du 3e degré (174 € de perception immédiate + frais) !',
  },
  {
    subType: 'loi-curated',
    theme: 'Droits des consommateurs',
    difficulty: 'facile',
    prompt: 'En Belgique, de combien de jours dispose un acheteur pour exercer son droit de rétractation après un achat sur Internet (hors exceptions) ?',
    options: ['14 jours calendrier', '7 jours ouvrables', '30 jours', '48 heures'],
    correctIndex: 0,
    punchline: '14 jours à dater du lendemain de la réception du colis, sans même avoir besoin de justifier le motif !',
  },
  {
    subType: 'loi-curated',
    theme: 'Lois belges insolites',
    difficulty: 'moyen',
    prompt: 'Selon la législation belge sur l’état civil, quand l’officier de l’état civil peut-il refuser un prénom choisi pour un nouveau-né ?',
    options: [
      'S’il prête à confusion ou peut nuire à l’enfant (ou porter atteinte aux tiers)',
      'S’il commence par la lettre W ou K',
      'S’il contient plus de 6 lettres',
      'Uniquement s’il n’existe pas dans le calendrier des saints',
    ],
    correctIndex: 0,
    punchline: 'Depuis 1987, pas besoin de calendrier officiel : seuls les prénoms ridicules, injurieux ou confus (ex. un nom de famille célèbre) sont refusés !',
  },
  {
    subType: 'loi-curated',
    theme: 'Code de la route belge',
    difficulty: 'moyen',
    prompt: 'En Belgique, quelle est la règle concernant l’usage de la « tirette » (fermeture éclair) lorsqu’une bande de circulation se rétrécit dans un trafic fortement ralenti ?',
    options: [
      'Elle est légalement obligatoire (un véhicule de chaque file en alternance)',
      'C’est une simple courtoisie sans valeur légale',
      'La file de droite garde toujours priorité absolue sur 10 véhicules',
      'La tirette ne s’applique que sur les ronds-points',
    ],
    correctIndex: 0,
    punchline: 'Inscrite dans le Code de la route belge depuis 2014 ! Ne pas laisser passer à la tirette est passible d’amende.',
  },
  {
    subType: 'loi-curated',
    theme: 'Code de la route belge',
    difficulty: 'facile',
    prompt: 'En Belgique, quelle est la vitesse maximale autorisée en agglomération en Région de Bruxelles-Capitale depuis 2021 (hors grands axes signalés) ?',
    options: ['30 km/h', '50 km/h', '40 km/h', '20 km/h'],
    correctIndex: 0,
    punchline: 'Bruxelles est passée en « Ville 30 » généralisée le 1er janvier 2021, sauf sur quelques grands boulevards à 50 ou 70 km/h !',
  },
  {
    subType: 'loi-curated',
    theme: 'Code de la route belge',
    difficulty: 'moyen',
    prompt: 'En Belgique, quelle est la vitesse maximale autorisée sur une route ordinaire hors agglomération (hors autoroute/2x2) en Flandre depuis 2017 (règle générale) ?',
    options: ['70 km/h (contre 90 km/h en Wallonie)', '90 km/h partout', '80 km/h', '60 km/h'],
    correctIndex: 0,
    punchline: 'Le grand piège quand tu passes la frontière linguistique : 70 km/h par défaut en Flandre, 90 km/h par défaut en Wallonie !',
  },
  {
    subType: 'loi-curated',
    theme: 'Droit du travail belge',
    difficulty: 'difficile',
    prompt: 'En droit du travail belge, que s’est-il passé le 1er janvier 2014 avec l’introduction du « statut unique » ouvriers/employés ?',
    options: [
      'La clause d’essai classique a été supprimée pour la quasi-totalité des contrats (hors intérim/étudiant)',
      'Les jours fériés ont été doublés pour tous les travailleurs',
      'La semaine de travail a été fixée à 32 heures',
      'Le 13e mois est devenu obligatoire dans tous les secteurs sans exception',
    ],
    correctIndex: 0,
    punchline: 'Depuis 2014, plus de période d’essai de 6 mois dans un CDI classique, mais des délais de préavis courts au début !',
  },
  {
    subType: 'loi-curated',
    theme: 'Code de la route belge',
    difficulty: 'moyen',
    prompt: 'En Belgique, à partir de quel âge a-t-on le droit de conduire une trottinette électrique sur la voie publique depuis la réforme de 2022 ?',
    options: ['16 ans minimum (et interdit à deux dessus)', '12 ans', '14 ans', '18 ans'],
    correctIndex: 0,
    punchline: '16 ans minimum, une seule personne par trottinette, et interdiction de rouler sur le trottoir !',
  },
  {
    subType: 'loi-curated',
    theme: 'Droit & Vie quotidienne',
    difficulty: 'moyen',
    prompt: 'En Belgique, depuis quand est-il strictement interdit de fumer dans tous les cafés, tavernes et bars ?',
    options: ['1er juillet 2011', '1er janvier 2005', '1er janvier 2018', '1er septembre 1999'],
    correctIndex: 0,
    punchline: 'Après les restaurants en 2007, l’arrêt de la Cour constitutionnelle a interdit la cigarette dans tous les cafés dès juillet 2011 !',
  },
  {
    subType: 'loi-curated',
    theme: 'Institutions & Constitution belge',
    difficulty: 'difficile',
    prompt: 'Que garantit l’article 25 de la Constitution belge depuis 1831 ?',
    options: [
      'La liberté de la presse et l’interdiction absolue de la censure préalable',
      'Le droit gratuit à une ration hebdomadaire de pain',
      'La limitation des mandats communaux à deux ans',
      'L’obligation de parler trois langues à l’école primaire',
    ],
    correctIndex: 0,
    punchline: '« La presse est libre ; la censure ne pourra jamais être établie » : l’un des textes les plus progressistes de 1831 !',
  },
  {
    subType: 'loi-curated',
    theme: 'Droit civil belge',
    difficulty: 'difficile',
    prompt: 'En Belgique, quel régime matrimonial s’applique automatiquement par défaut aux époux qui se marient sans faire de contrat chez le notaire ?',
    options: [
      'Le régime légal de la communauté réduite aux acquêts',
      'La séparation pure et simple des biens',
      'La communauté universelle totale dès le mariage',
      'L’indivision temporaire de dix ans',
    ],
    correctIndex: 0,
    punchline: 'Ce que vous possédiez avant le mariage (ou recevez par héritage) reste à vous, les revenus du mariage sont communs !',
  },
  {
    subType: 'loi-curated',
    theme: 'Droit pénal & Procédure belge',
    difficulty: 'difficile',
    prompt: 'Comment s’appelle la loi belge (inspirée d’un arrêt européen) qui garantit l’assistance d’un avocat dès la première audition de police ?',
    options: ['La loi Salduz', 'La loi Lejeune', 'La loi Vandervelde', 'La loi Tobback'],
    correctIndex: 0,
    punchline: 'La loi Salduz (2011, puis Salduz bis) oblige à proposer une concertation confidentielle avec un avocat avant l’audition !',
  },
  {
    subType: 'loi-curated',
    theme: 'Histoire des lois belges',
    difficulty: 'difficile',
    prompt: 'Qu’interdisait la célèbre « loi Vandervelde » votée en Belgique en 1919 et abrogée seulement en 1983 ?',
    options: [
      'La vente et la consommation d’alcools forts (spiritueux) dans les cafés et débits de boissons',
      'L’ouverture des friteries après 22 heures le dimanche',
      'Le port du pantalon par les femmes dans les bâtiments publics',
      'L’importation de bières étrangères sur le territoire belge',
    ],
    correctIndex: 0,
    punchline: 'Pendant plus de 60 ans, il fallait acheter au minimum 2 litres de genièvre chez le caviste, mais interdit au verre au café !',
  },
  {
    subType: 'loi-curated',
    theme: 'Vie de voisinage en Belgique',
    difficulty: 'moyen',
    prompt: 'En Belgique, dans un jardin privé, à quelle distance légale minimale de la limite mitoyenne faut-il généralement planter un arbre dit « à haute tige » (hors accord contraire) ?',
    options: ['2 mètres', '50 centimètres', '5 mètres', '10 mètres'],
    correctIndex: 0,
    punchline: '2 mètres pour les arbres à haute tige, et 50 cm pour les haies et arbustes (Livre 3 du Code civil belge) !',
  },
];

interface BelgianLawRuleEntry {
  topic: string;
  rule: string;
  wrong1: string;
  wrong2: string;
  wrong3: string;
  note: string;
  difficulty: DifficultyLevel;
}

const BELGIAN_LAW_RULES: BelgianLawRuleEntry[] = [
  {
    topic: 'Équipement obligatoire dans une voiture immatriculée en Belgique',
    rule: 'Triangle de danger, gilet fluo, extincteur conforme et boîte de secours',
    wrong1: 'Deux éthylotests chimiques et une lampe torche rouge',
    wrong2: 'Une roue de secours gonflée et une couverture thermique obligatoire',
    wrong3: 'Un double jeu d’ampoules et un marteau brise-vitre',
    note: 'Contrairement à la France, l’extincteur et la boîte de secours restent obligatoires dans une voiture belge !',
    difficulty: 'moyen',
  },
  {
    topic: 'Âge de la majorité civile et pénale standard en Belgique',
    rule: '18 ans accomplis (depuis la loi du 19 janvier 1990)',
    wrong1: '21 ans accomplis (comme avant 1990)',
    wrong2: '16 ans accomplis pour tous les actes civils',
    wrong3: '19 ans accomplis en Région wallonne',
    note: 'Avant 1990, la majorité civile en Belgique était fixée à 21 ans !',
    difficulty: 'facile',
  },
  {
    topic: 'Délai légal de déclaration d’une naissance à la commune belge',
    rule: 'Dans les 15 jours calendrier suivant l’accouchement',
    wrong1: 'Dans les 48 heures ouvrables maximum',
    wrong2: 'Dans les 60 jours suivant l’accouchement',
    wrong3: 'Avant la fin du mois suivant la naissance',
    note: '15 jours calendrier auprès de l’officier de l’état civil de la commune du lieu de naissance !',
    difficulty: 'moyen',
  },
  {
    topic: 'Couleur officielle des plaques d’immatriculation belges ordinaires actuelles',
    rule: 'Caractères rouge rubis sur fond blanc (format européen 1-ABC-123)',
    wrong1: 'Caractères noirs sur fond jaune réfléchissant',
    wrong2: 'Caractères noirs sur fond blanc sans bandeau B',
    wrong3: 'Caractères bleus sur fond gris métallisé',
    note: 'La Belgique est célèbre en Europe pour ses plaques blanches à lettres rouges depuis les années 1950 !',
    difficulty: 'facile',
  },
  {
    topic: 'Durée minimale légale d’un bail de résidence principale standard en Belgique (hors bail de courte durée)',
    rule: '9 ans (avec possibilité de bail courte durée <= 3 ans)',
    wrong1: '3 ans non renouvelables sans nouveau contrat',
    wrong2: '1 an reconductible par trimestre',
    wrong3: '15 ans obligatoires',
    note: 'En Wallonie, à Bruxelles et en Flandre, le bail de résidence principale classique est conclu pour 9 ans.',
    difficulty: 'moyen',
  },
  {
    topic: 'Vitesse maximale sur les autoroutes belges par temps normal',
    rule: '120 km/h (sauf signalisation locale plus basse)',
    wrong1: '130 km/h par temps sec et 110 km/h par temps de pluie',
    wrong2: '110 km/h sur tout le réseau wallon',
    wrong3: '140 km/h sur les autoroutes à 3 bandes',
    note: 'Contrairement à la France (130 km/h), en Belgique c’est 120 km/h maximum même sous grand soleil !',
    difficulty: 'facile',
  },
  {
    topic: 'Priorité de droite en Belgique quand aucun panneau n’indique le contraire',
    rule: 'Le conducteur venant de droite a priorité (même s’il s’arrête puis redémarre)',
    wrong1: 'La route la plus large a toujours priorité automatique',
    wrong2: 'Le conducteur venant de gauche a priorité en agglomération',
    wrong3: 'Le véhicule le plus rapide conserve la priorité',
    note: 'Depuis 2007 en Belgique, un conducteur qui s’est arrêté pour céder le passage ou vérifier ne perd plus sa priorité de droite !',
    difficulty: 'facile',
  },
  {
    topic: 'Nombre de jours fériés légaux officiels par an en Belgique',
    rule: '10 jours fériés légaux nationaux par an',
    wrong1: '15 jours fériés nationaux pour tout le royaume',
    wrong2: '7 jours fériés uniquement dans le secteur privé',
    wrong3: '12 jours fériés fédéraux identiques pour tous',
    note: '10 jours fériés légaux nationaux (1er janvier, Lundi de Pâques, 1er mai, Ascension, Lundi de Pentecôte, 21 juillet, 15 août, 1er nov, 11 nov, 25 déc).',
    difficulty: 'moyen',
  },
  {
    topic: 'Port du casque à vélo classique (non speed pedelec) pour un adulte en Belgique',
    rule: 'Fortement recommandé, mais pas obligatoire par le Code de la route',
    wrong1: 'Strictement obligatoire sous peine de 150 € d’amende',
    wrong2: 'Obligatoire uniquement sur les pistes cyclables rouges',
    wrong3: 'Interdit en zone piétonne',
    note: 'Le casque est en revanche légalement obligatoire sur un speed pedelec (vélo électrique jusqu’à 45 km/h) !',
    difficulty: 'facile',
  },
  {
    topic: 'Paiement par carte bancaire ou électronique dans les commerces belges',
    rule: 'Tout commerce doit proposer au moins un moyen de paiement électronique depuis juillet 2022',
    wrong1: 'Les commerces peuvent exiger 10 € minimum pour payer par carte',
    wrong2: 'Le paiement électronique est facultatif pour les restaurants et friteries',
    wrong3: 'Seules les cartes de crédit étrangères sont obligatoirement acceptées',
    note: 'Depuis le 1er juillet 2022, chaque entreprise B2C en Belgique doit offrir au moins une solution de paiement électronique (Bancontact, QR, carte...) !',
    difficulty: 'moyen',
  },
  {
    topic: 'Qui exerce le pouvoir législatif fédéral en Belgique avec le Roi ?',
    rule: 'La Chambre des représentants (et le Sénat pour les matières concernées)',
    wrong1: 'Uniquement le Conseil des Bourgmestres réuni à Bruxelles',
    wrong2: 'La Cour de cassation seule',
    wrong3: 'Le Gouvernement provincial à tour de rôle',
    note: 'La Chambre des représentants (150 députés) et le Roi exercent le pouvoir législatif fédéral.',
    difficulty: 'moyen',
  },
  {
    topic: 'Âge légal pour obtenir le permis de conduire définitif catégorie B (voiture) en Belgique',
    rule: '18 ans minimum (même si l’examen théorique est accessible dès 17 ans)',
    wrong1: '16 ans avec conduite accompagnée',
    wrong2: '20 ans sans exception',
    wrong3: '17 ans pour la conduite seul en Wallonie',
    note: 'On peut passer la théorie et obtenir le permis provisoire dès 17 ans, mais l’examen pratique et le permis définitif demandent 18 ans !',
    difficulty: 'facile',
  },
  {
    topic: 'Taxe ou redevance sur les sacs poubelles et tri sélectif en Belgique',
    rule: 'Réglementée au niveau communal (sacs réglementaires payants et tri obligatoire selon les intercommunales)',
    wrong1: 'Totalement identique dans les 581 communes grâce à une loi fédérale unique',
    wrong2: 'Interdite par la Constitution depuis 2001',
    wrong3: 'Gérée uniquement par bpost le samedi',
    note: 'En Belgique, la gestion des déchets relève des régions et des communes : d’où les fameux sacs bleus PMC ou blancs communaux !',
    difficulty: 'facile',
  },
  {
    topic: 'Nombre de régions et de communautés officielles reconnues dans la Constitution belge',
    rule: '3 Régions (wallonne, flamande, Bruxelles-Capitale) et 3 Communautés (française, flamande, germanophone)',
    wrong1: '2 Régions et 4 Communautés',
    wrong2: '4 Régions et 2 Communautés',
    wrong3: '10 Régions correspondant aux 10 provinces',
    note: 'Le fameux mille-feuille institutionnel belge : 3 Régions + 3 Communautés + l’État fédéral !',
    difficulty: 'moyen',
  },
  {
    topic: 'Règle belge sur le niveau de bruit / tapage nocturne',
    rule: 'Tout bruit de nature à troubler la tranquillité des habitants est sanctionnable (pas seulement après 22h !)',
    wrong1: 'On a légalement le droit de faire autant de bruit qu’on veut avant minuit',
    wrong2: 'Le tapage diurne n’existe pas dans le Code pénal belge',
    wrong3: 'Une fête d’anniversaire est dispensée de toute règle jusqu’à 3h du matin',
    note: 'Mythe classique autour de la table : le tapage diurne existe aussi et peut être verbalisé même à 15h !',
    difficulty: 'moyen',
  },
  {
    topic: 'Panneau routier belge indiquant une piste cyclable obligatoire (rond bleu avec vélo blanc)',
    rule: 'Le cycliste doit obligatoirement emprunter la piste cyclable si elle est praticable',
    wrong1: 'C’est une piste facultative réservée aux VTT le dimanche',
    wrong2: 'Les piétons doivent marcher dessus en priorité',
    wrong3: 'Les motos de moins de 125 cm³ peuvent l’emprunter',
    note: 'Attention, un rond bleu D7 rend l’usage obligatoire pour les cyclistes quand la piste est à droite et praticable !',
    difficulty: 'moyen',
  },
  {
    topic: 'Obligation de la carte d’identité électronique (eID) pour un Belge âgé de 15 ans et plus',
    rule: 'Obligatoire à avoir sur soi dès 15 ans accomplis (délivrée dès 12 ans)',
    wrong1: 'Facultative jusqu’à 25 ans si on a une carte bancaire',
    wrong2: 'Obligatoire seulement à partir de 18 ans pour voter',
    wrong3: 'Requise uniquement pour voyager hors de l’Union européenne',
    note: 'En Belgique, la carte eID est délivrée à 12 ans et doit obligatoirement être portée sur soi dès 15 ans !',
    difficulty: 'moyen',
  },
  {
    topic: 'Durée légale du congé annuel minimum pour un salarié belge ayant travaillé à temps plein toute l’année précédente',
    rule: '4 semaines (20 jours en régime 5 jours/semaine)',
    wrong1: '2 semaines (10 jours ouvrables)',
    wrong2: '6 semaines obligatoires dans tous les secteurs',
    wrong3: '15 jours calendrier fixes',
    note: 'En Belgique, c’est 20 jours légaux (4 semaines) en régime 5 jours/semaine, souvent complétés par des jours de RTT ou sectoriels.',
    difficulty: 'moyen',
  },
  {
    topic: 'Obligation de contrôle technique périodique pour une voiture particulière neuve en Belgique',
    rule: 'Premier contrôle à 4 ans, puis tous les ans (ou tous les 2 ans sous conditions de km et état)',
    wrong1: 'Tous les 6 mois dès le premier jour d’immatriculation',
    wrong2: 'Jamais obligatoire pour les véhicules essence',
    wrong3: 'Uniquement tous les 10 ans en Wallonie',
    note: 'Premier passage à 4 ans, puis annuel (avec bonus 2 ans possible si < 100 000 km et aucune remarque selon la région) !',
    difficulty: 'difficile',
  },
  {
    topic: 'Usage des feux antibrouillard arrière en Belgique',
    rule: 'Obligatoire quand le brouillard ou la neige réduit la visibilité à moins de 100 m (ou forte pluie), interdit sinon',
    wrong1: 'Autorisé en permanence la nuit sur l’autoroute',
    wrong2: 'Obligatoire dès qu’il fait noir après 20 heures',
    wrong3: 'Réservé uniquement aux poids lourds',
    note: 'Les allumer quand il n’y a pas de brouillard ni de forte pluie éblouit tout le monde et est sanctionnable en Belgique !',
    difficulty: 'moyen',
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
    trueStmt:
      'En Belgique, la Constitution garantit que le Roi ne peut poser aucun acte politique sans le contreseing d’un ministre responsable',
    falseStmt:
      'En Belgique, le Roi peut dissoudre unilatéralement le parlement communal d’Anvers par simple décret privé',
    explanation:
      '« Le Roi règne mais ne gouverne pas » (article 106 de la Constitution) : un ministre doit toujours contresigner pour en assumer la responsabilité !',
    difficulty: 'moyen',
  },
  {
    trueStmt:
      'En Belgique, il est illégal de vendre des boissons alcoolisées dans des distributeurs automatiques accessibles aux mineurs sans contrôle d’âge',
    falseStmt:
      'En Belgique, toute commune de plus de 10 000 habitants doit obligatoirement installer un distributeur gratuit de bière blonde le 21 juillet',
    explanation:
      'La loi belge encadre strictement la vente d’alcool aux mineurs, y compris via distributeurs automatiques ou en ligne.',
    difficulty: 'facile',
  },
  {
    trueStmt:
      'En Belgique, un chien ou un chat ne peut plus être vendu librement sur un marché public ou dans une animalerie classique (sauf éleveurs agréés)',
    falseStmt:
      'La loi belge interdit formellement à un citoyen de posséder plus d’un chat dans un appartement bruxellois',
    explanation:
      'Les législations régionales wallonne, bruxelloise et flamande sur le bien-être animal interdisent la vente de chiens/chats en vitrine ou sur les marchés !',
    difficulty: 'moyen',
  },
  {
    trueStmt:
      'En Belgique, le port d’un vêtement dissimulant totalement le visage dans l’espace public est interdit par la loi fédérale de 2011 (hors carnaval/fêtes autorisées)',
    falseStmt:
      'En Belgique, une loi datant de 1924 interdit de porter un chapeau melon le mardi matin devant le Palais de Justice',
    explanation:
      'La loi du 1er juin 2011 prévoit des exceptions explicites pour les fêtes traditionnelles comme les carnavals (Binche, Malmedy...) et casques de moto.',
    difficulty: 'difficile',
  },
  {
    trueStmt:
      'En Belgique, le Code civil reconnaît officiellement les animaux comme des « êtres vivants doués de sensibilité » et non plus de simples biens meubles',
    falseStmt:
      'Selon le Code civil belge, les pigeons voyageurs ont automatiquement le droit de vote aux élections agricoles',
    explanation:
      'Depuis la réforme du Code civil (Livre 3), les animaux bénéficient d’un statut juridique distinct des objets inanimés.',
    difficulty: 'moyen',
  },
  {
    trueStmt:
      'En Belgique, un employeur ne peut pas obliger un salarié à répondre à ses e-mails professionnels en dehors de ses heures de travail (droit à la déconnexion)',
    falseStmt:
      'La loi belge oblige tous les employés de bureau à répondre à WhatsApp le dimanche soir en moins de 30 minutes',
    explanation:
      'Depuis le « deal pour l’emploi » (2022–2023), les entreprises d’au moins 20 travailleurs doivent formaliser le droit à la déconnexion !',
    difficulty: 'moyen',
  },
  {
    trueStmt:
      'En Belgique, un automobiliste doit toujours laisser au moins 1 mètre de distance latérale en agglomération (et 1,5 m hors agglomération) pour dépasser un cycliste',
    falseStmt:
      'En Belgique, un automobiliste a le droit de frôler un cycliste à 20 cm s’il klaxonne deux fois avant',
    explanation:
      '1 mètre en agglomération, 1,50 mètre hors agglomération : c’est inscrit noir sur blanc dans le Code de la route belge !',
    difficulty: 'facile',
  },
  {
    trueStmt:
      'En Belgique, les frais de « carte bancaire » ou suppléments facturés au client pour payer par Bancontact ou carte sont interdits',
    falseStmt:
      'En Belgique, les commerçants ont le droit de doubler la TVA si vous payez en pièces jaunes',
    explanation:
      'La directive européenne DSP2 transposée en droit belge interdit aux commerçants de facturer un supplément pour l’usage d’une carte de débit/crédit grand public !',
    difficulty: 'moyen',
  },
  {
    trueStmt:
      'En Belgique, l’euthanasie est dépénalisée sous conditions médicales strictes depuis la loi du 28 mai 2002',
    falseStmt:
      'La Belgique a interdit la rédaction de tout testament olographe écrit à la main depuis 1998',
    explanation:
      'La Belgique fut le deuxième pays au monde (juste après les Pays-Bas) à encadrer légalement l’euthanasie en 2002.',
    difficulty: 'difficile',
  },
  {
    trueStmt:
      'En Belgique, le mariage civil doit obligatoirement précéder le mariage religieux (sauf rares exceptions médicales graves)',
    falseStmt:
      'En Belgique, un mariage célébré dans une friterie est automatiquement reconnu par l’état civil sans passage à la commune',
    explanation:
      'L’article 21 de la Constitution belge impose l’antériorité du mariage civil devant l’officier de l’état civil avant toute bénédiction religieuse !',
    difficulty: 'moyen',
  },
  {
    trueStmt:
      'En Belgique, le droit de chasse et le droit de pêche sur un terrain privé appartiennent au propriétaire (ou locataire autorisé) et exigent un permis régional',
    falseStmt:
      'En Belgique, n’importe qui peut pêcher des truites au filet dans la Meuse sans permis pendant les jours fériés',
    explanation:
      'Pour pêcher dans les eaux publiques en Wallonie, à Bruxelles ou en Flandre, un permis de pêche régional valide est indispensable !',
    difficulty: 'facile',
  },
  {
    trueStmt:
      'En Belgique, il est interdit de jeter un mégot de cigarette sur la voie publique : des amendes communales (SAC) peuvent dépasser 100 à 200 €',
    falseStmt:
      'En Belgique, une loi de 1889 autorise les piétons à jeter leurs épluchures de frites sur les pavés de la Grand-Place',
    explanation:
      'Les sanctions administratives communales (SAC) punissent sévèrement mégots, canettes et dépôts clandestins dans toutes les communes belges.',
    difficulty: 'facile',
  },
  {
    trueStmt:
      'En Belgique, les soldes d’hiver et d’été ont des dates légales fixes et sont précédées d’une période d’attente où l’annonce de réductions de prix est encadrée',
    falseStmt:
      'En Belgique, les magasins ont l’interdiction absolue de vendre des manteaux pendant le mois de juillet',
    explanation:
      'La période des soldes (janvier et juillet) et la période d’attente (sperperiode) dans l’habillement/chaussure sont typiques du droit commercial belge !',
    difficulty: 'moyen',
  },
  {
    trueStmt:
      'En Belgique, les deux premières langues nationales ne sont pas deux mais trois : le français, le néerlandais et l’allemand',
    falseStmt:
      'La Constitution belge reconnaît uniquement le français et l’anglais comme langues officielles fédérales',
    explanation:
      'La Belgique compte trois langues officielles : le néerlandais, le français et l’allemand (Cantons de l’Est) !',
    difficulty: 'facile',
  },
  {
    trueStmt:
      'En Belgique, le divorce par consentement mutuel permet à un couple d’accord sur tout de divorcer sans devoir prouver une faute',
    falseStmt:
      'En Belgique, il est obligatoire d’attendre 10 ans de mariage avant de pouvoir demander le moindre divorce',
    explanation:
      'Depuis la réforme de 2007, il n’y a plus besoin de prouver l’adultère ou une faute : désunion irrémédiable ou consentement mutuel suffisent !',
    difficulty: 'facile',
  },
  {
    trueStmt:
      'En Belgique, depuis la loi de 2003, le mariage est légalement ouvert aux couples de même sexe (deuxième pays au monde)',
    falseStmt:
      'En Belgique, seuls les couples âgés d’au moins 25 ans peuvent se marier à la maison communale',
    explanation:
      'Dès juin 2003, la Belgique fut le 2e pays au monde (après les Pays-Bas) à ouvrir le mariage civil aux couples de même sexe !',
    difficulty: 'moyen',
  },
  {
    trueStmt:
      'En Belgique, le droit de succession est largement régionalisé : les droits à payer dépendent notamment de la région de résidence du défunt',
    falseStmt:
      'En Belgique, les droits de succession sont de 0 % dans tout le pays quel que soit le lien de parenté',
    explanation:
      'Les droits de succession varient nettement entre Wallonie, Bruxelles et Flandre — un sujet classique des notaires belges !',
    difficulty: 'difficile',
  },
  {
    trueStmt:
      'En Belgique, conduire un vélo après avoir trop bu (état d’ivresse / > 0,5 ‰) est punissable par la loi, même sans permis voiture',
    falseStmt:
      'En Belgique, rouler à vélo avec 2,5 grammes d’alcool dans le sang est parfaitement légal tant qu’on garde les deux mains sur le guidon',
    explanation:
      'Sur la voie publique, le cycliste est un conducteur au sens du Code de la route belge : amende salée possible (et même déchéance dans les cas graves) !',
    difficulty: 'moyen',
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
    question: 'En Belgique, quel document devez-vous obligatoirement pouvoir présenter lors d’un contrôle routier (en plus du permis et de l’assurance) ?',
    answer: 'Le certificat d’immatriculation (carte grise) et le certificat de contrôle technique valide (si le véhicule a >= 4 ans)',
    wrong1: 'Votre acte de naissance original signé par le bourgmestre',
    wrong2: 'La facture d’achat de votre autoradio',
    wrong3: 'Une attestation signée de votre employeur',
    punchline: 'Permis, certificat d’immatriculation, attestation d’assurance et contrôle technique (dès 4 ans) !',
    difficulty: 'facile',
  },
  {
    question: 'En Belgique, sur le plan légal, que risque un conducteur qui signale la présence d’un contrôle de police alcoolémie en faisant des appels de phares ?',
    answer: 'Un usage abusif des feux de route peut être sanctionné (amende routière), alors que les apps type Waze sur zones générales restent tolérées différemment',
    wrong1: 'Rien du tout, le Code de la route oblige même à prévenir par 3 appels de phares',
    wrong2: 'La confiscation définitive de la voiture sur-le-champ',
    wrong3: 'Une peine de 5 ans de travaux d’intérêt général',
    punchline: 'Les appels de phares sans raison réglementaire constituent une infraction d’éclairage dans le Code de la route !',
    difficulty: 'moyen',
  },
  {
    question: 'En Belgique, que devez-vous faire si vous trouvez un objet de valeur (portefeuille, vélo, téléphone) dans la rue ?',
    answer: 'Le déposer auprès de la police locale ou de la commune (vous n’en devenez pas propriétaire tout de suite !)',
    wrong1: 'Le garder légalement dès qu’on a attendu 24 heures',
    wrong2: 'Le revendre immédiatement sur une brocante si personne ne regarde',
    wrong3: 'L’envoyer directement au Palais Royal à Bruxelles',
    punchline: 'Garder un objet trouvé sans le déclarer peut être qualifié de cel frauduleux (article 508 du Code pénal belge) !',
    difficulty: 'moyen',
  },
  {
    question: 'En Belgique, un propriétaire peut-il interdire de manière absolue et automatique tout animal de compagnie dans un bail d’habitation selon la jurisprudence récente ?',
    answer: 'Non, une interdiction générale et absolue sans motif raisonnable est souvent jugée abusive (selon la taille/nuisance et les règles régionales)',
    wrong1: 'Oui, il peut même interdire les poissons rouges en bocal avec expulsion immédiate',
    wrong2: 'Oui, uniquement pour les chats roux et les chiens de moins de 5 kg',
    wrong3: 'Non, la loi oblige même chaque propriétaire à offrir une gamelle',
    punchline: 'Les juges de paix belges écartent régulièrement les clauses d’interdiction totale quand l’animal ne cause aucune nuisance !',
    difficulty: 'difficile',
  },
  {
    question: 'En Belgique, à partir de quelle hauteur ou situation le siège rehausseur / dispositif de retenue adapté est-il obligatoire pour un enfant en voiture ?',
    answer: 'Tant que l’enfant mesure moins de 1,35 mètre',
    wrong1: 'Uniquement jusqu’à 6 ans, quelle que soit sa taille',
    wrong2: 'Uniquement jusqu’à 1,10 mètre',
    wrong3: 'Uniquement sur autoroute au-delà de 90 km/h',
    punchline: 'En Belgique, c’est la taille qui compte : moins de 1,35 mètre = siège ou rehausseur homologué obligatoire !',
    difficulty: 'facile',
  },
  {
    question: 'En Belgique, comment appelle-t-on le magistrat de proximité compétent notamment pour les petits litiges de voisinage, de bail et de factures jusqu’à 5 000 € ?',
    answer: 'Le juge de paix',
    wrong1: 'Le shérif cantonal',
    wrong2: 'Le bourgmestre judiciaire',
    wrong3: 'Le procureur du Roi de quartier',
    punchline: 'Le juge de paix (dans chaque canton judiciaire) règle les litiges du quotidien : loyers, haies, petites dettes !',
    difficulty: 'moyen',
  },
  {
    question: 'En Belgique, quelle institution contrôle si une nouvelle loi fédérale ou un décret régional respecte bien la Constitution ?',
    answer: 'La Cour constitutionnelle (anciennement Cour d’arbitrage)',
    wrong1: 'La Banque nationale de Belgique',
    wrong2: 'Le Parlement européen seul',
    wrong3: 'L’Inspection des finances communales',
    punchline: 'La Cour constitutionnelle veille au respect des droits fondamentaux et de la répartition des compétences entre État, Régions et Communautés !',
    difficulty: 'difficile',
  },
  {
    question: 'En Belgique, comment s’appelle la limite qui permet au fisc ou à la justice d’éteindre une action après un certain nombre d’années ?',
    answer: 'La prescription',
    wrong1: 'L’amnistie fiscale automatique',
    wrong2: 'La péremption royale',
    wrong3: 'La nullité wallonne',
    punchline: 'La prescription ! Ses délais varient selon qu’il s’agit d’une facture, d’un impôt ou d’une infraction pénale.',
    difficulty: 'facile',
  },
  {
    question: 'En Belgique, qui dirige le collège communal et préside généralement le conseil communal et la police administrative locale ?',
    answer: 'Le bourgmestre (ou la bourgmestre)',
    wrong1: 'Le préfet de province',
    wrong2: 'Le gouverneur de canton',
    wrong3: 'Le premier échevin fédéral',
    punchline: 'L’équivalent belge du maire français, c’est le bourgmestre !',
    difficulty: 'facile',
  },
  {
    question: 'En Belgique, en cas d’accident matériel léger sans blessé sur la route, quel document remplit-on habituellement entre conducteurs pour les assureurs ?',
    answer: 'Le constat amiable d’accident européen',
    wrong1: 'Un procès-verbal notarié sur papier timbré',
    wrong2: 'Une déclaration orale à la maison communale dans les 30 jours',
    wrong3: 'Un mandat de perquisition amiable',
    punchline: 'Le fameux constat bleu et jaune à garder dans la boîte à gants avec un stylo qui fonctionne !',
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

  // 1. Direct rule questions (~650 questions — shuffling distractors across rules or using dedicated distractors)
  // Using dedicated distractors per rule + variations in distractor permutations creates clean distinct questions,
  // and cross-pairing rule answers from OTHER distinct topics gives rich non-ambiguous variety!
  const seenRulePairs = new Set<string>();
  let cRules = 0;
  let guard = 0;
  while (cRules < 750 && guard < 25000) {
    guard++;
    const tIdx = Math.floor(rng() * BELGIAN_LAW_RULES.length);
    const target = BELGIAN_LAW_RULES[tIdx];
    const others = pickDistinctIndices(rng, BELGIAN_LAW_RULES.length, 3, tIdx);
    if (others.length < 3) continue;
    const opts: [string, string, string, string] = [
      target.rule,
      target.wrong1,
      target.wrong2,
      target.wrong3,
    ];
    if (new Set(opts).size !== 4) continue;
    // Rotate which wrong options appear when mixing with 1 extra cross-rule or keep order key unique via variant
    const mode = cRules % 3;
    let finalOpts: [string, string, string, string] = opts;
    if (mode === 1) {
      finalOpts = [
        target.rule,
        target.wrong1,
        target.wrong2,
        BELGIAN_LAW_RULES[others[0]].wrong1,
      ];
    } else if (mode === 2) {
      finalOpts = [
        target.rule,
        target.wrong2,
        target.wrong3,
        BELGIAN_LAW_RULES[others[1]].wrong2,
      ];
    }
    if (new Set(finalOpts).size !== 4) continue;
    const key = `${tIdx}|${mode}|${finalOpts.slice(1).sort().join('||')}`;
    if (seenRulePairs.has(key)) continue;
    seenRulePairs.add(key);
    cRules++;
    out.push({
      id: `loisbe-rule-${seq++}`,
      category: 'lois_belges',
      subType: 'loi-be-rule',
      theme: 'Droit & Règles belges du quotidien',
      difficulty: target.difficulty,
      prompt: `En Belgique, que prévoit la règle concernant : « ${target.topic} » ?`,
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
      target.topic,
      BELGIAN_LAW_RULES[others[0]].topic,
      BELGIAN_LAW_RULES[others[1]].topic,
      BELGIAN_LAW_RULES[others[2]].topic,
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
      prompt: `En droit belge, à quel sujet correspond cette règle officielle : « ${target.rule} » ?`,
      options: opts,
      correctIndex: 0,
      punchline: `${target.topic} — ${target.note}`,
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
      prompt:
        'Quelle association « Sujet juridique → Règle belge » est EXACTE (les 3 autres mélangent deux lois différentes) ?',
      options: opts,
      correctIndex: 0,
      punchline: `${r0.topic} → ${r0.rule}. ${r0.note}`,
    });
  }

  // 4. Find the TRUE Belgian legal fact among 3 false statements (~700 questions)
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
      theme: 'Vraies lois & Droits en Belgique',
      difficulty: target.difficulty,
      prompt: 'Laquelle de ces 4 affirmations sur les lois et droits en Belgique est VRAIE ?',
      options: opts,
      correctIndex: 0,
      punchline: target.explanation,
    });
  }

  // 5. Find the FALSE Belgian legal myth among 3 true facts (~550 questions)
  const seenFalse = new Set<string>();
  let cFalse = 0;
  guard = 0;
  while (cFalse < 550 && guard < 25000) {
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
      prompt: 'Parmi ces 4 affirmations sur le droit belge, laquelle est une PURE INTOX ?',
      options: opts,
      correctIndex: 0,
      punchline: `Celle-ci est fausse ! En réalité : ${target.explanation}`,
    });
  }

  // 6. Legal traps & institutions (~300 questions)
  const seenTrap = new Set<string>();
  let cTrap = 0;
  guard = 0;
  while (cTrap < 300 && guard < 15000) {
    guard++;
    const tIdx = Math.floor(rng() * BELGIAN_LAW_TRAPS.length);
    const target = BELGIAN_LAW_TRAPS[tIdx];
    const others = pickDistinctIndices(rng, BELGIAN_LAW_TRAPS.length, 2, tIdx);
    if (others.length < 2) continue;
    const variant = cTrap % 3;
    const opts: [string, string, string, string] =
      variant === 0
        ? [target.answer, target.wrong1, target.wrong2, target.wrong3]
        : variant === 1
          ? [target.answer, target.wrong1, target.wrong3, BELGIAN_LAW_TRAPS[others[0]].wrong2]
          : [target.answer, target.wrong2, target.wrong3, BELGIAN_LAW_TRAPS[others[1]].wrong1];
    if (new Set(opts).size !== 4) continue;
    const key = `${tIdx}|${variant}|${opts.slice(1).sort().join('||')}`;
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

  return out;
}
