import type { DifficultyLevel, Question } from '../types';

/**
 * Catégorie « Trucs de Fille » :
 * Beauté, soins, mode, séries & comédies romantiques, galères du quotidien,
 * mythes et clichés féminins sans blabla ni indices gratuits.
 */

type CuratedFilleItem = Omit<Question, 'id' | 'category'>;

const CURATED_FILLE_QUESTIONS: CuratedFilleItem[] = [
  {
    subType: 'fille-curated',
    theme: 'Mode & Louboutin',
    difficulty: 'moyen',
    prompt: 'D’où vient la célèbre semelle rouge des escarpins Christian Louboutin (1993) ?',
    options: [
      'Il a emprunté le vernis à ongles rouge de son assistante pour peindre une semelle trop sombre',
      'Il voulait cacher les traces de tapis rouge du Festival de Cannes',
      'C’était un hommage au drapeau de sa ville natale',
      'Une erreur de teinture d’un fournisseur italien',
    ],
    correctIndex: 0,
    punchline: 'Un coup de vernis Chanel rouge sur une chaussure inspirée d’Andy Warhol… et une marque déposée mondiale !',
  },
  {
    subType: 'fille-curated',
    theme: 'Histoire de la mode · Talons',
    difficulty: 'difficile',
    prompt: 'Pour qui ont été inventés les premiers talons hauts au Xe siècle en Perse ?',
    options: [
      'Pour les cavaliers masculins afin de bloquer leurs bottes dans les étriers',
      'Pour les reines afin d’éviter la boue dans les jardins',
      'Pour les danseuses de cour à Venise',
      'Pour les actrices de théâtre grec',
    ],
    correctIndex: 0,
    punchline: 'Louis XIV lui-même portait des talons rouges pour dominer la cour !',
  },
  {
    subType: 'fille-curated',
    theme: 'Cosmétiques & Étiquettes',
    difficulty: 'moyen',
    prompt: 'Que signifie le petit symbole de pot ouvert « 12M » imprimé derrière un mascara ou une crème ?',
    options: [
      'Durée d’utilisation conseillée de 12 mois après ouverture',
      'Contient 12 % d’agents hydratants',
      'Convient dès 12 ans minimum',
      'Conservation garantie 12 mois au réfrigérateur',
    ],
    correctIndex: 0,
    punchline: 'C’est la PAO (Période Après Ouverture) — pas la date de péremption avant ouverture !',
  },
  {
    subType: 'fille-curated',
    theme: 'Maquillage & Astuces',
    difficulty: 'facile',
    prompt: 'Pourquoi ne faut-il surtout pas pomper la brosse de son mascara en allers-retours dans le tube ?',
    options: [
      'Cela fait entrer de l’air et des bactéries, ce qui le fait sécher beaucoup plus vite',
      'Ça casse les pigments noirs en micro-grumeaux',
      'La tige risque de rayer la cire intérieure',
      'Ça annule l’effet waterproof',
    ],
    correctIndex: 0,
    punchline: 'Il faut tourner doucement la brosse contre la paroi, jamais faire le piston !',
  },
  {
    subType: 'fille-curated',
    theme: 'Maquillage · Couleurs',
    difficulty: 'moyen',
    prompt: 'À quoi sert un correcteur de teint de couleur verte ?',
    options: [
      'Neutraliser visuellement les rougeurs (boutons, joues rouges) par couleur complémentaire',
      'Illuminer les cernes bleutés sous les yeux',
      'Donner un effet bronzé naturel aux peaux claires',
      'Fixer le fard à paupières pailleté',
    ],
    correctIndex: 0,
    punchline: 'Vert contre rouge, pêche/orangé contre les cernes bleus : vive le cercle chromatique !',
  },
  {
    subType: 'fille-curated',
    theme: 'Mode · Sacs cultes',
    difficulty: 'difficile',
    prompt: 'Comment est né le mythique sac « Birkin » d’Hermès en 1984 ?',
    options: [
      'Jane Birkin a renversé son panier en osier dans un avion à côté du patron d’Hermès en râlant contre le manque de poches',
      'Elle l’a dessiné sur un ticket de métro parisien pour un gala',
      'Hermès lui a offert pour son rôle dans Blow-Up',
      'Serge Gainsbourg l’a commandé sur mesure pour Noël',
    ],
    correctIndex: 0,
    punchline: 'Elle lui a même griffonné le croquis sur un sac à vomi de l’avion Paris–Londres !',
  },
  {
    subType: 'fille-curated',
    theme: 'Lingerie & Tailles',
    difficulty: 'difficile',
    prompt: 'Quand on passe d’un soutien-gorge 85B à un 90B, qu’est-ce qui change en réalité ?',
    options: [
      'Le tour de dos ET le volume du bonnet (un B en 90 est plus grand qu’un B en 85)',
      'Uniquement le tour de dos, le bonnet reste identique',
      'Uniquement l’écart entre les deux bretelles',
      'Le bonnet rétrécit pour compenser la bande plus large',
    ],
    correctIndex: 0,
    punchline: 'Pour garder le même volume de bonnet en élargissant le dos, il faut descendre d’une lettre (90A) : c’est la taille sœur !',
  },
  {
    subType: 'fille-curated',
    theme: 'Mode & Histoire',
    difficulty: 'moyen',
    prompt: 'D’où le maillot deux-pièces « bikini » tire-t-il son nom en 1946 ?',
    options: [
      'De l’atoll de Bikini dans le Pacifique, où avaient lieu des essais nucléaires',
      'Du nom du mannequin italien qui l’a porté la première',
      'D’un mot tahitien signifiant « deux coquillages »',
      'Du surnom de la plage de Saint-Tropez après-guerre',
    ],
    correctIndex: 0,
    punchline: 'Son créateur Louis Réard espérait un effet « explosif » équivalent à la bombe — pari réussi !',
  },
  {
    subType: 'fille-curated',
    theme: 'Soins & Cheveux',
    difficulty: 'facile',
    prompt: 'Comment éviter que le vernis à ongles ne fasse plein de petites bulles à l’application ?',
    options: [
      'Rouler le flacon doucement entre ses paumes au lieu de le secouer verticalement',
      'Passer trois couches épaisses d’un coup sans attendre',
      'Souffler très fort à chaud sur chaque ongle',
      'Plonger le flacon dans de l’eau tiède juste avant',
    ],
    correctIndex: 0,
    punchline: 'Secouer de haut en bas emprisonne des dizaines de micro-bulles d’air dans le vernis !',
  },
  {
    subType: 'fille-curated',
    theme: 'Séries cultes · Sex and the City',
    difficulty: 'facile',
    prompt: 'Dans « Sex and the City », quel cocktail rose devient la signature absolue de Carrie Bradshaw ?',
    options: ['Le Cosmopolitan', 'La Margarita fraise', 'Le Mojito framboise', 'L’Aperol Spritz'],
    correctIndex: 0,
    punchline: 'Vodka, Cointreau, jus de cranberry et citron vert : le Cosmopolitan a explosé dans les bars du monde entier !',
  },
  {
    subType: 'fille-curated',
    theme: 'Cinéma culte · Mean Girls',
    difficulty: 'facile',
    prompt: 'Dans « Lolita malgré moi » (Mean Girls), quelle couleur les Plastiques ont-elles l’obligation de porter le mercredi ?',
    options: ['Du rose', 'Du lilas', 'Du blanc total', 'Du rouge cerise'],
    correctIndex: 0,
    punchline: '« On Wednesdays we wear pink ! » — Règle non négociable de Regina George.',
  },
  {
    subType: 'fille-curated',
    theme: 'Cinéma culte · Le Diable s’habille en Prada',
    difficulty: 'moyen',
    prompt: 'Dans « Le Diable s’habille en Prada », sur quelle couleur précise Miranda Priestly humilie-t-elle Andy avec un monologue glacial ?',
    options: ['Le bleu céruléen', 'Le vert émeraude', 'Le jaune moutarde', 'Le rose poudré'],
    correctIndex: 0,
    punchline: '« Tu penses que ce pull en acrylique informe vient d’un bac à soldes, mais ce bleu céruléen représente des millions de dollars… »',
  },
  {
    subType: 'fille-curated',
    theme: 'Soins & Peau',
    difficulty: 'moyen',
    prompt: 'Que signifie la mention « non comédogène » sur une crème visage ou un fond de teint ?',
    options: [
      'Formulé pour ne pas boucher les pores ni favoriser les points noirs et boutons',
      'Sans parfum ni huile essentielle allergène',
      'Testé sans aucun ingrédient d’origine animale',
      'Garanti sans traces blanches au soleil',
    ],
    correctIndex: 0,
    punchline: 'Un « comédon », c’est le nom savant du point noir ou point blanc !',
  },
  {
    subType: 'fille-curated',
    theme: 'Collants & Lingerie',
    difficulty: 'moyen',
    prompt: 'Sur une boîte de collants, qu’indique le chiffre suivi de « D » (ex. 20D vs 80D) ?',
    options: [
      'Le « denier » : l’épaisseur et l’opacité du fil (plus le chiffre est grand, plus il est opaque)',
      'La taille de pointure européenne minimale',
      'Le pourcentage d’élasthanne dans la maille',
      'Le nombre de lavages avant qu’il ne file',
    ],
    correctIndex: 0,
    punchline: '20D = voile transparent qui file dès qu’un chat te regarde ; 80D+ = hiver bien au chaud !',
  },
  {
    subType: 'fille-curated',
    theme: 'Codes & Quotidien',
    difficulty: 'facile',
    prompt: 'Traduction universelle de « J’ai rien à me mettre ! » devant une penderie pleine à craquer :',
    options: [
      '« Rien ne colle à mon humeur, la météo, la tenue des autres et mon niveau de flemme du jour »',
      '« Il me manque une veste noire basique »',
      '« Tout est au sale sans exception »',
      '« Je veux absolument porter du fluo ce soir »',
    ],
    correctIndex: 0,
    punchline: 'Trente robes, douze jeans… et zéro tenue validée par le conseil intérieur à 20h14.',
  },
  {
    subType: 'fille-curated',
    theme: 'Codes & Quotidien',
    difficulty: 'facile',
    prompt: 'Premier réflexe sacré d’une grande majorité de femmes dès qu’elles referment la porte de chez elles le soir :',
    options: [
      'Faire sauter le soutien-gorge direct sous le pull',
      'Vider leur sac à main sur la table',
      'Mettre des talons pour assouplir le cuir',
      'Appliquer du gloss avant de dormir',
    ],
    correctIndex: 0,
    punchline: 'La vraie définition de la liberté à 18h32 !',
  },
  {
    subType: 'fille-curated',
    theme: 'Mode & Jeans',
    difficulty: 'facile',
    prompt: 'Quelle grande injustice textile frappe encore la majorité des jeans et robes pour femmes ?',
    options: [
      'Des fausses poches cousues ou si minuscules qu’un smartphone dépasse aux trois quarts',
      'Des fermetures éclair uniquement dans le dos',
      'Des passants de ceinture incompatibles avec le cuir',
      'L’absence totale d’étiquette de taille',
    ],
    correctIndex: 0,
    punchline: 'Tu peux y ranger une pièce de 20 cents et un ticket de tram plié en quatre, pas plus.',
  },
  {
    subType: 'fille-curated',
    theme: 'Soins & Beauté · Histoire',
    difficulty: 'difficile',
    prompt: 'Au XVIe siècle (époque d’Élisabeth Ire), quel ingrédient hautement toxique rendait la peau des femmes d’une blancheur « parfaite » ?',
    options: [
      'La céruse au plomb (et parfois du vinaigre/arsenic)',
      'De la craie d’écolier mélangée à du miel',
      'De la farine de riz fermentée au lait',
      'Du talc marin de Méditerranée',
    ],
    correctIndex: 0,
    punchline: 'Ça détruisait la peau, faisait tomber les dents et empoisonnait lentement… la classe de la Renaissance !',
  },
  {
    subType: 'fille-curated',
    theme: 'Pop Culture · Dirty Dancing',
    difficulty: 'facile',
    prompt: 'Complète la réplique culte de « Dirty Dancing » : « On laisse pas Bébé… »',
    options: [
      '« …dans un coin ! »',
      '« …sans partenaire sur la piste ! »',
      '« …rater le dernier porté ! »',
      '« …rentrer seule à minuit ! »',
    ],
    correctIndex: 0,
    punchline: 'Et personne ne résiste à la musique de « (I’ve Had) The Time of My Life » derrière !',
  },
  {
    subType: 'fille-curated',
    theme: 'Soins & Solaire',
    difficulty: 'moyen',
    prompt: 'Sur une crème solaire, que mesure concrètement l’indice SPF (FPS en français) ?',
    options: [
      'La protection contre les UVB (les coups de soleil)',
      'L’étanchéité de la crème dans l’eau salée',
      'La durée de vie du tube au soleil',
      'L’accélération du bronzage doré',
    ],
    correctIndex: 0,
    punchline: 'SPF = UVB (coups de soleil), et le petit logo « UVA » entouré vérifie la protection contre le vieillissement cutané !',
  },
];

interface FilleTermEntry {
  term: string;
  domain: string;
  definition: string;
  note: string;
  difficulty: DifficultyLevel;
}

const FILLE_TERMS_DATA: FilleTermEntry[] = [
  {
    term: 'L’eau micellaire',
    domain: 'Soins du visage',
    definition: 'Eau nettoyante contenant des micelles qui capturent maquillage et sébum sans film gras',
    note: 'Idéal à rincer ensuite si on a la peau sensible.',
    difficulty: 'facile',
  },
  {
    term: 'Le recourbe-cils',
    domain: 'Maquillage',
    definition: 'Pince métallique utilisée AVANT le mascara pour ouvrir le regard',
    note: 'Jamais après le mascara sec sous peine de casser les cils !',
    difficulty: 'facile',
  },
  {
    term: 'Le contour (contouring)',
    domain: 'Maquillage',
    definition: 'Jeu d’ombres mates et de lumière pour sculpter pommettes, nez et mâchoire',
    note: 'Popularisé mondialement par les tutos des années 2010.',
    difficulty: 'facile',
  },
  {
    term: 'L’enlumineur (highlighter)',
    domain: 'Maquillage',
    definition: 'Poudre ou fluide nacré posé sur le haut des pommettes, l’arc de Cupidon et le bout du nez',
    note: 'Objectif : capter la lumière façon peau fraîche.',
    difficulty: 'facile',
  },
  {
    term: 'La BB crème',
    domain: 'Teint & Soin',
    definition: 'Baume hydratant légèrement teinté (« Blemish Balm ») conçu à l’origine par une dermato allemande',
    note: 'Plus légère qu’un fond de teint couvrant.',
    difficulty: 'moyen',
  },
  {
    term: 'Le primer (base de teint)',
    domain: 'Maquillage',
    definition: 'Soin appliqué avant le fond de teint pour lisser les pores et faire tenir le maquillage',
    note: 'Le vernis de fond du visage avant la peinture !',
    difficulty: 'moyen',
  },
  {
    term: 'Le chouchou en soie / satin',
    domain: 'Cheveux',
    definition: 'Élastique doux qui évite de casser ou marquer les longueurs pendant la nuit',
    note: 'La fin de l’effet « pli d’élastique » au réveil.',
    difficulty: 'facile',
  },
  {
    term: 'Le double nettoyage',
    domain: 'Skincare',
    definition: 'D’abord une huile ou un baume pour dissoudre maquillage/solaire, puis un gel moussant doux',
    note: 'Rituel inspiré des routines coréennes et japonaises.',
    difficulty: 'moyen',
  },
  {
    term: 'La minaudière',
    domain: 'Dressing & Sacs',
    definition: 'Petit sac du soir rigide et bijou, souvent sans bandoulière, où tient tout juste un rouge à lèvres',
    note: 'Ton téléphone dépasse ? Bienvenue en soirée chic.',
    difficulty: 'difficile',
  },
  {
    term: 'Le vernis semi-permanent',
    domain: 'Ongles',
    definition: 'Gel coloré polymérisé sous lampe UV/LED qui tient environ deux à trois semaines sans s’écailler',
    note: 'Par contre, pour le retirer sans abîmer l’ongle, patience obligatoire.',
    difficulty: 'facile',
  },
  {
    term: 'Le « french manucure »',
    domain: 'Ongles',
    definition: 'Base rosée translucide avec le bord libre de l’ongle peint en blanc net',
    note: 'Inventée à Hollywood par Jeff Pink dans les années 1970, malgré son nom !',
    difficulty: 'moyen',
  },
  {
    term: 'L’acide hyaluronique',
    domain: 'Skincare',
    definition: 'Molécule star capable de retenir jusqu’à 1 000 fois son poids en eau pour repulper la peau',
    note: 'Contrairement au mot « acide », ce n’est pas un décapant !',
    difficulty: 'moyen',
  },
  {
    term: 'Le shapewear (gaine sculptante)',
    domain: 'Lingerie & Mode',
    definition: 'Sous-vêtement gainant sans coutures porté sous une robe moulante pour lisser la silhouette',
    note: 'Respirer reste conseillé pour le dessert.',
    difficulty: 'moyen',
  },
  {
    term: 'Les escarpins « kitten heels »',
    domain: 'Chaussures',
    definition: 'Chaussures à tout petit talon fin de 3 à 5 cm, chics mais supportables plus de deux heures',
    note: 'Nommés ainsi dans les années 1950 pour les jeunes filles débutant avec des talons.',
    difficulty: 'difficile',
  },
  {
    term: 'Le sèche-cheveux diffuseur',
    domain: 'Cheveux',
    definition: 'Embout rond à picots qui répartit l’air doucement pour sécher les boucles sans frisottis',
    note: 'Indispensable de la team cheveux bouclés et ondulés.',
    difficulty: 'moyen',
  },
  {
    term: 'La « beauty blender » (éponge teint)',
    domain: 'Maquillage',
    definition: 'Éponge en forme d’œuf à humidifier et essorer avant de tapoter le fond de teint',
    note: 'Sèche, elle boit la moitié du flacon ; humide, le rendu est fondu !',
    difficulty: 'facile',
  },
  {
    term: 'Le gommage chimique (AHA / BHA)',
    domain: 'Skincare',
    definition: 'Exfoliant sans grains à base d’acides doux de fruits ou salicylique pour désobstruer les pores',
    note: 'Remplace les vieux gommages aux noyaux d’abricot trop abrasifs.',
    difficulty: 'difficile',
  },
  {
    term: 'La brume fixatrice',
    domain: 'Maquillage',
    definition: 'Spray final vaporisé sur tout le visage pour fondre les poudres et prolonger la tenue',
    note: 'Le vernis protecteur avant une soirée qui finit tard.',
    difficulty: 'facile',
  },
];

interface FilleSituationPair {
  setup: string;
  punchline: string;
  note: string;
  difficulty?: DifficultyLevel;
}

const FILLE_SITUATIONS: FilleSituationPair[] = [
  {
    setup: 'Vraie raison pour laquelle une fille demande l’avis de trois copines sur sa tenue par message ?',
    punchline: 'Elle a déjà choisi sa tenue préférée et veut juste qu’on valide son choix !',
    note: 'Si tu votes pour l’autre option, tu lances un débat de 45 minutes.',
  },
  {
    setup: 'Pourquoi un « mini-sac tendance » coûte souvent aussi cher qu’un grand cabas en cuir ?',
    punchline: 'Tu paies le style et la galère d’y faire entrer tes clés, ton gloss et trois mouchoirs !',
    note: 'Le téléphone voyage à la main toute la soirée.',
  },
  {
    setup: 'Que signifie le célèbre « Je me prépare, je suis presque prête » envoyé par SMS ?',
    punchline: 'La serviette est encore sur la tête et les chaussures ne sont même pas choisies !',
    note: 'Coefficient multiplicateur de temps : x3.',
  },
  {
    setup: 'Pourquoi les filles vont-elles presque toujours aux toilettes à deux ou trois en soirée ?',
    punchline: 'Tenir le sac, refaire un point débriefing sur la soirée et commenter les looks en paix !',
    note: 'Cellule de crise express devant le miroir.',
  },
  {
    setup: 'Dilemme capillaire universel du mardi matin :',
    punchline: '« Est-ce que je fais un shampoing ou je tente encore un chignon plaqué + shampoing sec ? »',
    note: 'Chaque jour gagné sans sèche-cheveux est une victoire.',
  },
  {
    setup: 'Pourquoi garder encore dans son tiroir un jean acheté deux tailles trop petit en 2019 ?',
    punchline: '« On sait jamais, ça peut toujours servir de motivation… un jour ! »',
    note: 'À côté des trois robes encore étiquetées.',
    difficulty: 'moyen',
  },
  {
    setup: 'Vrai mystère économique des épingles à cheveux (bobby pins) ?',
    punchline: 'Tu achètes un paquet de 50 le lundi : il en reste deux tordues vendredi et 48 sous le canapé !',
    note: 'Elles migrent comme les chaussettes.',
  },
  {
    setup: 'Traduction exacte de « Non mais vas-y, fais ce que tu veux » dit sur un ton très calme ?',
    punchline: 'Alerte maximale : n’y va surtout pas si tu tiens à ta tranquillité !',
    note: 'Piège classique à repérer au premier décibel.',
  },
  {
    setup: 'Pourquoi partir en week-end de deux jours avec une valise prête pour trois semaines ?',
    punchline: '« Et si soudain il pleut, qu’on va au resto chic ET qu’on fait une rando le même samedi ? »',
    note: 'Dix culottes de secours pour 48 heures.',
  },
  {
    setup: 'Moment d’horreur absolue dans un ascenseur ou une soirée bien éclairée :',
    punchline: 'Découvrir que ton collant tout neuf vient de filer de la cheville jusqu’au genou !',
    note: 'Astuce de survie : une goutte de vernis transparent en urgence.',
  },
  {
    setup: 'Pourquoi le miroir des cabines d’essayage est-il le pire ennemi de la confiance en soi ?',
    punchline: 'Éclairage néon vertical par le haut pensé pour souligner la moindre bosse invisible ailleurs !',
    note: 'À la maison avec la lumière chaude, la même robe redevient incroyable.',
    difficulty: 'moyen',
  },
  {
    setup: 'Que fait une fille cinq minutes après avoir dit « Je prends juste un petit haut chez Zara » ?',
    punchline: 'Elle ressort avec un manteau, deux pulls, des boucles d’oreilles… et toujours pas le petit haut !',
    note: 'Dérive budgétaire à haut risque.',
  },
  {
    setup: 'Pourquoi avoir quatorze baumes à lèvres ouverts en même temps dans quatre sacs différents ?',
    punchline: 'Pour être sûre d’en trouver zéro quand il gèle et dix quand tu ranges ton tiroir !',
    note: 'Aucun n’a jamais été terminé jusqu’au bout.',
  },
  {
    setup: 'Règle sacrée de la photo de groupe entre copines avant de poster :',
    punchline: 'On prend 27 clichés avec trois angles différents puis chacune vérifie SA tête en zoomant !',
    note: 'Si une seule cligne des yeux, on recommence toute la série.',
  },
  {
    setup: 'Pourquoi voler toujours le vieux hoodie XL de son mec alors qu’on a 15 pulls doux ?',
    punchline: 'Coupe XXL parfaite, zéro souci d’entretien et il sent bon sans effort !',
    note: 'Le pull disparaît officiellement du dressing masculin après deux semaines.',
  },
  {
    setup: 'Que veut vraiment dire « J’ai juste coupé les pointes » en sortant de chez le coiffeur ?',
    punchline: '12 centimètres en moins et trois jours d’adaptation devant le miroir !',
    note: 'La notion de « 1 centimètre » chez un coiffeur reste un mystère quantique.',
  },
];

interface FillePopCultureEntry {
  title: string;
  year: number;
  kind: string;
  hook: string;
  signature: string;
}

const FILLE_POP_CULTURE: FillePopCultureEntry[] = [
  {
    title: 'Sex and the City',
    year: 1998,
    kind: 'Série culte',
    hook: 'Quatre amies new-yorkaises parlent amour, carrière et chaussures Manolo Blahnik',
    signature: 'Carrie Bradshaw, Samantha, Charlotte, Miranda et Mr. Big',
  },
  {
    title: 'Gossip Girl',
    year: 2007,
    kind: 'Série culte',
    hook: 'Un blog anonyme balance tous les potins de la jeunesse dorée de l’Upper East Side',
    signature: 'Serena van der Woodsen, Blair Waldorf et « XOXO, Gossip Girl »',
  },
  {
    title: 'Desperate Housewives',
    year: 2004,
    kind: 'Série culte',
    hook: 'Les secrets explosifs des voisines de Wisteria Lane racontés par une amie disparue',
    signature: 'Bree, Gabrielle, Susan, Lynette et Edie Britt',
  },
  {
    title: 'Gilmore Girls',
    year: 2000,
    kind: 'Série culte',
    hook: 'Une mère jeune et sa fille surdouée carburent au café à Stars Hollow',
    signature: 'Lorelai et Rory Gilmore chez Luke’s Diner',
  },
  {
    title: 'Le Diable s’habille en Prada',
    year: 2006,
    kind: 'Film culte',
    hook: 'Une jeune diplômée devient l’assistante martyre de la rédactrice glaciale du magazine Runway',
    signature: 'Miranda Priestly, Andy Sachs et le monologue bleu céruléen',
  },
  {
    title: 'Lolita malgré moi (Mean Girls)',
    year: 2004,
    kind: 'Film culte',
    hook: 'Une ado élevée en Afrique découvre la jungle impitoyable des filles populaires au lycée',
    signature: 'Regina George, le Burn Book et le rose obligatoire le mercredi',
  },
  {
    title: 'Le Journal de Bridget Jones',
    year: 2001,
    kind: 'Comédie romantique',
    hook: 'Une trentenaire londonienne note ses cigarettes, ses verres de vin et ses bourdes amoureuses',
    signature: 'La culotte de grand-mère, Mark Darcy et le pull de Noël au renne',
  },
  {
    title: 'La Chronique des Bridgerton',
    year: 2020,
    kind: 'Série Netflix',
    hook: 'Bals somptueux, corsets et chroniques scandaleuses signées Lady Whistledown à Londres',
    signature: 'Daphné, Anthony, Penelope et les reprises classiques de pop moderne',
  },
  {
    title: 'Emily in Paris',
    year: 2020,
    kind: 'Série Netflix',
    hook: 'Une markeuse américaine débarque à Paris avec des tenues improbables et un béret',
    signature: 'L’agence Savoir, Gabriel le voisin chef cuistot et Mindy',
  },
  {
    title: 'Dirty Dancing',
    year: 1987,
    kind: 'Film culte',
    hook: 'Une ado en vacances familiales apprend à danser en cachette avec le prof rebelle du camp',
    signature: 'Bébé, Johnny Castle et le célèbre porté final dans la salle',
  },
  {
    title: 'Pretty Woman',
    year: 1990,
    kind: 'Comédie romantique',
    hook: 'Un homme d’affaires engage une escort-girl de Hollywood pour une semaine de galas',
    signature: 'Vivian Ward, la robe rouge à l’opéra et la séance shopping sur Rodeo Drive',
  },
  {
    title: 'La Revanche d’une blonde (Legally Blonde)',
    year: 2001,
    kind: 'Film culte',
    hook: 'Une fan de mode toute de rose vêtue intègre Harvard en droit pour reconquérir son ex',
    signature: 'Elle Woods, son chihuahua Bruiser et le « Bend and Snap »',
  },
  {
    title: 'Mamma Mia !',
    year: 2008,
    kind: 'Comédie musicale',
    hook: 'Sur une île grecque, une future mariée invite trois ex de sa mère pour trouver son vrai père',
    signature: 'Les tubes d’ABBA sur des pontons bleus sous le soleil',
  },
  {
    title: 'Coup de foudre à Notting Hill',
    year: 1999,
    kind: 'Comédie romantique',
    hook: 'Un libraire britannique timide renverse son jus d’orange sur la plus grande star d’Hollywood',
    signature: 'William Thacker, Anna Scott et « Je suis juste une fille devant un garçon… »',
  },
];

interface FilleFactEntry {
  trueStmt: string;
  falseStmt: string;
  explanation: string;
  difficulty: DifficultyLevel;
}

const FILLE_TRIVIA_FACTS: FilleFactEntry[] = [
  {
    trueStmt: 'Jusque dans les années 1920, le rose était souvent conseillé aux petits garçons et le bleu aux petites filles',
    falseStmt: 'Depuis le Moyen Âge, le rose a toujours été la couleur officiellement réservée aux vêtements féminins',
    explanation: 'En 1918, des catalogues recommandaient encore le rose (jugé fort et proche du rouge) aux garçons, et le bleu doux aux filles !',
    difficulty: 'difficile',
  },
  {
    trueStmt: 'Les talons hauts ont d’abord été conçus pour les hommes cavaliers perses, pas pour les femmes',
    falseStmt: 'Les tout premiers talons aiguilles ont été inventés par Coco Chanel à Paris en 1924',
    explanation: 'Roger Vivier et Salvatore Ferragamo ont modernisé le talon aiguille dans les années 1950, mais le talon vient des cavaliers perses !',
    difficulty: 'moyen',
  },
  {
    trueStmt: 'La « french manucure » a en réalité été créée à Hollywood pour les actrices américaines, pas en France',
    falseStmt: 'La french manucure date de la cour de Marie-Antoinette à Versailles en 1780',
    explanation: 'Jeff Pink l’a inventée en 1975 en Californie pour éviter de refaire les ongles des actrices entre deux tenues, puis l’a baptisée « French » à Paris !',
    difficulty: 'moyen',
  },
  {
    trueStmt: 'Un parfum tient plus longtemps sur une peau bien hydratée que sur une peau sèche',
    falseStmt: 'Frotter ses poignets l’un contre l’autre juste après s’être parfumée fixe mieux les notes de tête',
    explanation: 'Frotter chauffe et casse les molécules volatiles de tête ! Hydrater avant et laisser sécher à l’air libre fonctionne bien mieux.',
    difficulty: 'moyen',
  },
  {
    trueStmt: 'La marque Maybelline doit son nom à la sœur de son créateur, Mabel, qui mêlait vaseline et poussière de charbon',
    falseStmt: 'Le mot « mascara » vient directement de l’anglais « mask » inventé en 1932 à New York',
    explanation: 'Maybelline = Mabel + Vaseline (1915) ! Quant à « mascara », il vient de l’italien « maschera » (masque).',
    difficulty: 'difficile',
  },
  {
    trueStmt: 'Les premières serviettes hygiéniques jetables grand public sont nées d’un pansement très absorbant créé pendant la Première Guerre mondiale',
    falseStmt: 'Les serviettes hygiéniques jetables n’ont été commercialisées en Europe qu’à partir de 1978',
    explanation: 'Kotex a lancé les premières serviettes dès 1920 à partir de ouate de cellulose (Cellucotton) utilisée par les infirmières de 14–18 !',
    difficulty: 'difficile',
  },
  {
    trueStmt: 'Jane Birkin a inspiré le nom du sac Hermès Birkin après avoir renversé son panier dans un avion',
    falseStmt: 'Le sac « Kelly » d’Hermès porte le prénom de sa créatrice italienne Kelly Rossi',
    explanation: 'Le sac Kelly a été rebaptisé en hommage à Grace Kelly, qui cachait sa grossesse devant les paparazzis avec ce sac en 1956 !',
    difficulty: 'moyen',
  },
  {
    trueStmt: 'Se couper souvent les pointes n’accélère pas la pousse des cheveux à la racine',
    falseStmt: 'Couper deux centimètres de cheveux à la pleine lune double leur vitesse de pousse pendant un mois',
    explanation: 'La pousse vient du bulbe sous le cuir chevelu (~1 cm/mois) : couper les pointes évite juste que les fourches ne cassent la longueur !',
    difficulty: 'facile',
  },
  {
    trueStmt: 'Dormir sur une taie d’oreiller en soie ou satin réduit la casse des cheveux et les plis sur le visage',
    falseStmt: 'Le coton absorbe beaucoup moins les crèmes de nuit que la soie naturelle',
    explanation: 'Le coton absorbe l’humidité et frotte davantage que la soie lisse.',
    difficulty: 'facile',
  },
  {
    trueStmt: 'Dans la majorité des pays, la taille moyenne d’un mannequin « 38 » d’aujourd’hui ne correspond pas aux mêmes centimètres qu’en 1970',
    falseStmt: 'Les tailles 36, 38 et 40 suivent exactement les mêmes mensurations normalisées dans toutes les marques mondiales',
    explanation: 'Entre le « vanity sizing » et les coupes italiennes, américaines ou françaises, un 38 varie de plusieurs centimètres d’une enseigne à l’autre !',
    difficulty: 'facile',
  },
  {
    trueStmt: 'L’huile démaquillante dissout mieux le maquillage waterproof que l’eau micellaire car le gras attire le gras',
    falseStmt: 'Appliquer une huile démaquillante sur peau grasse donne automatiquement deux fois plus d’acné',
    explanation: 'Bien émulsionnée et rincée, l’huile démaquillante décolle sébum, SPF et mascara waterproof sans agresser !',
    difficulty: 'moyen',
  },
  {
    trueStmt: 'Les cheveux mouillés sont nettement plus fragiles et élastiques à brosser que les cheveux secs',
    falseStmt: 'Brosser vigoureusement ses cheveux trempés avec une brosse fine renforce le cuir chevelu',
    explanation: 'Mouillée, la kératine gonfle et casse plus facilement : on démêle doucement au peigne large avec après-shampoing !',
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

export function generateTrucsFillePackQuestions(): Question[] {
  const out: Question[] = [];
  let seq = 1;

  for (const q of CURATED_FILLE_QUESTIONS) {
    out.push({
      id: `fille-cur-${seq++}`,
      category: 'trucs_fille',
      ...q,
    });
  }

  const rng = createSeededRng(202612061);

  // 1. Definition -> Beauty/Fashion Term (~550 questions)
  const seenTerm = new Set<string>();
  let cTerm = 0;
  let guard = 0;
  while (cTerm < 550 && guard < 25000) {
    guard++;
    const tIdx = Math.floor(rng() * FILLE_TERMS_DATA.length);
    const target = FILLE_TERMS_DATA[tIdx];
    const others = pickDistinctIndices(rng, FILLE_TERMS_DATA.length, 3, tIdx);
    if (others.length < 3) continue;
    const opts: [string, string, string, string] = [
      target.term,
      FILLE_TERMS_DATA[others[0]].term,
      FILLE_TERMS_DATA[others[1]].term,
      FILLE_TERMS_DATA[others[2]].term,
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${tIdx}|${others.slice().sort().join(',')}`;
    if (seenTerm.has(key)) continue;
    seenTerm.add(key);
    cTerm++;
    out.push({
      id: `fille-term-${seq++}`,
      category: 'trucs_fille',
      subType: 'fille-beaute-term',
      theme: `Trucs de Fille · ${target.domain}`,
      difficulty: target.difficulty,
      prompt: `${target.domain} — de quoi parle-t-on : « ${target.definition} » ?`,
      options: opts,
      correctIndex: 0,
      punchline: `${target.term} ! ${target.note}`,
    });
  }

  // 2. Term -> Function / Secret (~550 questions)
  const seenUsage = new Set<string>();
  let cUsage = 0;
  guard = 0;
  while (cUsage < 550 && guard < 25000) {
    guard++;
    const tIdx = Math.floor(rng() * FILLE_TERMS_DATA.length);
    const target = FILLE_TERMS_DATA[tIdx];
    const others = pickDistinctIndices(rng, FILLE_TERMS_DATA.length, 3, tIdx);
    if (others.length < 3) continue;
    const opts: [string, string, string, string] = [
      target.definition,
      FILLE_TERMS_DATA[others[0]].definition,
      FILLE_TERMS_DATA[others[1]].definition,
      FILLE_TERMS_DATA[others[2]].definition,
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${tIdx}|${others.slice().sort().join(',')}`;
    if (seenUsage.has(key)) continue;
    seenUsage.add(key);
    cUsage++;
    out.push({
      id: `fille-use-${seq++}`,
      category: 'trucs_fille',
      subType: 'fille-beaute-usage',
      theme: `Beauté & Dressing · ${target.domain}`,
      difficulty: target.difficulty === 'facile' ? 'moyen' : target.difficulty,
      prompt: `À quoi correspond exactement « ${target.term} » ?`,
      options: opts,
      correctIndex: 0,
      punchline: `${target.term} : ${target.note}`,
    });
  }

  // 3. Daily situations & girl-code punchlines (~700 questions)
  const seenSit = new Set<string>();
  let cSit = 0;
  guard = 0;
  while (cSit < 700 && guard < 30000) {
    guard++;
    const tIdx = Math.floor(rng() * FILLE_SITUATIONS.length);
    const target = FILLE_SITUATIONS[tIdx];
    const others = pickDistinctIndices(rng, FILLE_SITUATIONS.length, 3, tIdx);
    if (others.length < 3) continue;
    const opts: [string, string, string, string] = [
      target.punchline,
      FILLE_SITUATIONS[others[0]].punchline,
      FILLE_SITUATIONS[others[1]].punchline,
      FILLE_SITUATIONS[others[2]].punchline,
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${tIdx}|${others.slice().sort().join(',')}`;
    if (seenSit.has(key)) continue;
    seenSit.add(key);
    cSit++;
    out.push({
      id: `fille-sit-${seq++}`,
      category: 'trucs_fille',
      subType: 'fille-galere-chute',
      theme: 'Trucs de Fille · Galères & Codes',
      difficulty: target.difficulty ?? (cSit % 3 === 0 ? 'moyen' : 'facile'),
      prompt: target.setup,
      options: opts,
      correctIndex: 0,
      punchline: `${target.punchline} (${target.note})`,
    });
  }

  // 4. Cult girl-pop series & rom-coms hook -> Title (~450 questions)
  const seenPop = new Set<string>();
  let cPop = 0;
  guard = 0;
  while (cPop < 450 && guard < 25000) {
    guard++;
    const tIdx = Math.floor(rng() * FILLE_POP_CULTURE.length);
    const target = FILLE_POP_CULTURE[tIdx];
    const others = pickDistinctIndices(rng, FILLE_POP_CULTURE.length, 3, tIdx);
    if (others.length < 3) continue;
    const opts: [string, string, string, string] = [
      target.title,
      FILLE_POP_CULTURE[others[0]].title,
      FILLE_POP_CULTURE[others[1]].title,
      FILLE_POP_CULTURE[others[2]].title,
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${tIdx}|${others.slice().sort().join(',')}`;
    if (seenPop.has(key)) continue;
    seenPop.add(key);
    cPop++;
    out.push({
      id: `fille-pop-${seq++}`,
      category: 'trucs_fille',
      subType: 'fille-pop-work',
      theme: 'Séries cultes & Comédies romantiques',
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
    const idx = pickDistinctIndices(rng, FILLE_POP_CULTURE.length, 4);
    if (idx.length < 4) continue;
    const group = idx.map((i) => FILLE_POP_CULTURE[i]);
    if (new Set(group.map((g) => g.year)).size !== 4) continue;
    const sorted = [...group].sort((a, b) => a.year - b.year);
    const key = idx.slice().sort().join(',');
    if (seenFirst.has(key)) continue;
    seenFirst.add(key);
    cFirst++;
    out.push({
      id: `fille-first-${seq++}`,
      category: 'trucs_fille',
      subType: 'fille-chrono-first',
      theme: 'Chronologie Séries & Rom-coms',
      difficulty: 'moyen',
      prompt: 'Lequel de ces films ou séries cultes est sorti EN PREMIER ?',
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
    const idx = pickDistinctIndices(rng, FILLE_POP_CULTURE.length, 4);
    if (idx.length < 4) continue;
    const group = idx.map((i) => FILLE_POP_CULTURE[i]);
    if (new Set(group.map((g) => g.year)).size !== 4) continue;
    const sorted = [...group].sort((a, b) => b.year - a.year);
    const key = idx.slice().sort().join(',');
    if (seenLast.has(key)) continue;
    seenLast.add(key);
    cLast++;
    out.push({
      id: `fille-last-${seq++}`,
      category: 'trucs_fille',
      subType: 'fille-chrono-last',
      theme: 'Chronologie Séries & Rom-coms',
      difficulty: 'difficile',
      prompt: 'Lequel de ces films ou séries cultes est le PLUS RÉCENT ?',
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
    const tIdx = Math.floor(rng() * FILLE_TRIVIA_FACTS.length);
    const others = pickDistinctIndices(rng, FILLE_TRIVIA_FACTS.length, 3, tIdx);
    if (others.length < 3) continue;
    const target = FILLE_TRIVIA_FACTS[tIdx];
    const opts: [string, string, string, string] = [
      target.trueStmt,
      FILLE_TRIVIA_FACTS[others[0]].falseStmt,
      FILLE_TRIVIA_FACTS[others[1]].falseStmt,
      FILLE_TRIVIA_FACTS[others[2]].falseStmt,
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${tIdx}|${others.slice().sort().join(',')}`;
    if (seenTrue.has(key)) continue;
    seenTrue.add(key);
    cTrue++;
    out.push({
      id: `fille-true-${seq++}`,
      category: 'trucs_fille',
      subType: 'fille-fact-true',
      theme: 'Beauté & Mode · Vrai ou Mythe ?',
      difficulty: target.difficulty,
      prompt: 'Trois mythes beauté/mode, une info réelle. Laquelle est VRAIE ?',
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
    const fIdx = Math.floor(rng() * FILLE_TRIVIA_FACTS.length);
    const others = pickDistinctIndices(rng, FILLE_TRIVIA_FACTS.length, 3, fIdx);
    if (others.length < 3) continue;
    const target = FILLE_TRIVIA_FACTS[fIdx];
    const opts: [string, string, string, string] = [
      target.falseStmt,
      FILLE_TRIVIA_FACTS[others[0]].trueStmt,
      FILLE_TRIVIA_FACTS[others[1]].trueStmt,
      FILLE_TRIVIA_FACTS[others[2]].trueStmt,
    ];
    if (new Set(opts).size !== 4) continue;
    const key = `${fIdx}|${others.slice().sort().join(',')}`;
    if (seenFalse.has(key)) continue;
    seenFalse.add(key);
    cFalse++;
    out.push({
      id: `fille-false-${seq++}`,
      category: 'trucs_fille',
      subType: 'fille-fact-intox',
      theme: 'Beauté & Mode · Repère l’Intox !',
      difficulty: 'difficile',
      prompt: 'Trois infos vraies, une légende urbaine bidon. Repère l’INTOX !',
      options: opts,
      correctIndex: 0,
      punchline: `Intox ! ${target.explanation}`,
    });
  }

  // 7. Vrai ou Faux uniques
  for (let i = 0; i < FILLE_TRIVIA_FACTS.length; i++) {
    const f = FILLE_TRIVIA_FACTS[i];
    out.push({
      id: `fille-vf-t-${seq++}`,
      category: 'trucs_fille',
      subType: 'fille-vf',
      theme: 'Trucs de Fille · Vrai ou Faux ?',
      difficulty: f.difficulty,
      prompt: `Vrai ou Faux : ${f.trueStmt}.`,
      options: ['Vrai', 'Faux'],
      correctIndex: 0,
      punchline: `Vrai ! ${f.explanation}`,
    });
    out.push({
      id: `fille-vf-f-${seq++}`,
      category: 'trucs_fille',
      subType: 'fille-vf',
      theme: 'Trucs de Fille · Vrai ou Faux ?',
      difficulty: f.difficulty,
      prompt: `Vrai ou Faux : ${f.falseStmt}.`,
      options: ['Vrai', 'Faux'],
      correctIndex: 1,
      punchline: `Faux ! ${f.explanation}`,
    });
  }

  // 8. Binary duels Trucs de Fille
  const binaryFilleQuestions: Array<Omit<Question, 'id' | 'category'>> = [
    {
      subType: 'fille-binary',
      theme: 'Trucs de Fille · Duel binaire',
      difficulty: 'moyen',
      prompt: 'Dans une boîte de collants, lequel est le plus opaque ?',
      options: ['80 deniers (80D)', '20 deniers (20D)'],
      correctIndex: 0,
      punchline: 'Plus le chiffre en deniers est élevé, plus le collant est épais et opaque !',
    },
    {
      subType: 'fille-binary',
      theme: 'Trucs de Fille · Duel binaire',
      difficulty: 'moyen',
      prompt: 'Frotter ses poignets après avoir mis du parfum aide-t-il à le faire tenir plus longtemps ?',
      options: ['Oui', 'Non'],
      correctIndex: 1,
      punchline: 'Non ! La friction chauffe et écrase les notes de tête qui s’évaporent plus vite.',
    },
    {
      subType: 'fille-binary',
      theme: 'Trucs de Fille · Duel binaire',
      difficulty: 'facile',
      prompt: 'Pour neutraliser un bouton bien rouge sur le teint, quel correcteur coloré utilise-t-on ?',
      options: ['Vert', 'Violet'],
      correctIndex: 0,
      punchline: 'Vert ! Les deux couleurs s’annulent optiquement (le violet neutralise le jaune/terne).',
    },
    {
      subType: 'fille-binary',
      theme: 'Trucs de Fille · Duel binaire',
      difficulty: 'moyen',
      prompt: 'À l’origine au Xe siècle, qui portait des chaussures à talons hauts en Perse ?',
      options: ['Les cavaliers hommes', 'Les femmes de la cour'],
      correctIndex: 0,
      punchline: 'Les cavaliers perses ! Le talon bloquait le pied dans l’étrier pour tirer à l’arc.',
    },
    {
      subType: 'fille-binary',
      theme: 'Trucs de Fille · Duel binaire',
      difficulty: 'facile',
      prompt: 'Dans l’ordre maquillage, utilise-t-on le recourbe-cils AVANT ou APRÈS le mascara ?',
      options: ['Avant le mascara', 'Après le mascara sec'],
      correctIndex: 0,
      punchline: 'Toujours AVANT ! Sur du mascara sec, la pince colle et peut arracher ou casser les cils.',
    },
    {
      subType: 'fille-binary',
      theme: 'Trucs de Fille · Duel binaire',
      difficulty: 'difficile',
      prompt: 'Au début du XXe siècle en Europe et aux États-Unis, à quel genre associait-on souvent le rose ?',
      options: ['Aux petits garçons', 'Aux petites filles uniquement'],
      correctIndex: 0,
      punchline: 'Le rose était jugé proche du rouge vif masculin ; le bleu clair était pour les filles !',
    },
    {
      subType: 'fille-binary',
      theme: 'Trucs de Fille · Duel binaire',
      difficulty: 'facile',
      prompt: 'Couper ses pointes tous les deux mois fait-il pousser les cheveux plus vite à la racine ?',
      options: ['Oui', 'Non'],
      correctIndex: 1,
      punchline: 'Non ! Ça empêche juste les fourches de casser la longueur, la racine ne sent rien.',
    },
    {
      subType: 'fille-binary',
      theme: 'Trucs de Fille · Duel binaire',
      difficulty: 'moyen',
      prompt: 'Dans le duo des créateurs de mode, quel sac Hermès rend hommage à Grace Kelly plutôt qu’à Jane Birkin ?',
      options: ['Le Kelly', 'Le Constance'],
      correctIndex: 0,
      punchline: 'Le sac Kelly, immortalisé par Grace Kelly en couverture de Life en 1956 !',
    },
    {
      subType: 'fille-binary',
      theme: 'Trucs de Fille · Duel binaire',
      difficulty: 'facile',
      prompt: 'Quelle série met en scène Carrie Bradshaw et ses trois amies à Manhattan ?',
      options: ['Sex and the City', 'Desperate Housewives'],
      correctIndex: 0,
      punchline: 'Sex and the City à New York (Desperate Housewives se passe à Wisteria Lane) !',
    },
    {
      subType: 'fille-binary',
      theme: 'Trucs de Fille · Duel binaire',
      difficulty: 'moyen',
      prompt: 'Pour démaquiller un mascara tenace waterproof sans frotter, qu’est-ce qui dissout le plus vite ?',
      options: ['Une huile ou un bi-phasé gras', 'De l’eau froide pure'],
      correctIndex: 0,
      punchline: 'Le gras dissout le gras du waterproof en douceur !',
    },
    {
      subType: 'fille-binary',
      theme: 'Trucs de Fille · Duel binaire',
      difficulty: 'moyen',
      prompt: 'Un fond de teint doit-il s’utiliser humide ou sèche sur une éponge « beauty blender » ?',
      options: ['Humide et bien essorée', 'Complètement sèche'],
      correctIndex: 0,
      punchline: 'Humide ! Sinon l’éponge sèche absorbe la moitié de votre flacon cher.',
    },
    {
      subType: 'fille-binary',
      theme: 'Trucs de Fille · Duel binaire',
      difficulty: 'difficile',
      prompt: 'Si tu passes d’un 85B à un 90B, le volume du bonnet reste-t-il identique ou augmente-t-il ?',
      options: ['Il augmente aussi', 'Il reste strictement identique'],
      correctIndex: 0,
      punchline: 'Il augmente ! La taille équivalente au 85B avec un dos de 90 est le 90A.',
    },
  ];

  for (const bq of binaryFilleQuestions) {
    out.push({
      id: `fille-bin-${seq++}`,
      category: 'trucs_fille',
      ...bq,
    });
  }

  return out;
}
