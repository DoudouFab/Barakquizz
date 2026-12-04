import type { Question } from '../types';

/**
 * Vrais faits insolites et faits divers historiques (belges en priorité et internationaux).
 * 100 % basés sur des faits historiques ou insolites vérifiés.
 * Génère > 4 000 questions distinctes et reproductibles.
 */

const CURATED_FAITS_INSOLITES: Array<Omit<Question, 'id' | 'category'>> = [
  {
    subType: 'faitdivers-be',
    theme: 'Faits divers & Patrimoine belge',
    difficulty: 'moyen',
    prompt:
      'Quel célèbre panneau du retable de « L’Agneau mystique » a été volé à la cathédrale Saint-Bavon de Gand en 1934 et n’a jamais été retrouvé ?',
    options: [
      'Les Juges intègres',
      'Les Chevaliers du Christ',
      'La Vierge à l’Enfant',
      'Saint Jean-Baptiste',
    ],
    correctIndex: 0,
    punchline:
      'Le panneau des Juges intègres reste l’une des plus célèbres énigmes policières de Belgique depuis la nuit du 10 au 11 avril 1934 !',
  },
  {
    subType: 'faitdivers-be',
    theme: 'Résistance & Presse belge',
    difficulty: 'moyen',
    prompt:
      'Quelle farce spectaculaire des résistants belges ont-ils réussie à Bruxelles le 9 novembre 1943 ?',
    options: [
      'Distribuer dans les kiosques un « Faux Soir » satirique imitant le journal collaborationniste',
      'Peindre l’Atomium en tricolore pendant la nuit',
      'Remplacer la statue du Manneken-Pis par une bouteille de champagne',
      'Diffuser la Brabançonne sur toutes les gares de Wallonie',
    ],
    correctIndex: 0,
    punchline:
      'Des milliers d’exemplaires du « Faux Soir » furent vendus aux Bruxellois hilares sous le nez de l’occupant !',
  },
  {
    subType: 'faitdivers-be',
    theme: 'Histoire insolite de Belgique',
    difficulty: 'moyen',
    prompt:
      'Quel banal vol d’animal à Ciney a déclenché en 1275 la véritable « Guerre de la Vache » entre Namur et Liège ?',
    options: [
      'Le vol d’une simple vache lors d’un tournoi à Andenne',
      'Le vol du cheval blanc du comte de Flandre',
      'La disparition des cygnes du lac de Virelles',
      'Le rapt d’un sanglier apprivoisé',
    ],
    correctIndex: 0,
    punchline:
      'Une seule vache volée a provoqué près de trois ans de conflit armé et la destruction de dizaines de villages du Condroz !',
  },
  {
    subType: 'faitdivers-be',
    theme: 'Révolution & Histoire belge',
    difficulty: 'facile',
    prompt:
      'Quel spectacle joué au Théâtre de la Monnaie à Bruxelles le 25 août 1830 a servi d’étincelle à la Révolution belge ?',
    options: [
      'L’opéra « La Muette de Portici »',
      'La pièce « Le Mariage de Figaro »',
      'L’opérette « La Fille de Madame Angot »',
      'Le ballet « Le Lac des cygnes »',
    ],
    correctIndex: 0,
    punchline:
      'En entendant l’air « Amour sacré de la patrie », le public est sorti en foule dans les rues de Bruxelles !',
  },
  {
    subType: 'faitdivers-be',
    theme: 'Faits divers & Casse belge',
    difficulty: 'facile',
    prompt:
      'En février 2013, quel casse spectaculaire sans aucun coup de feu a eu lieu sur le tarmac de l’aéroport de Bruxelles-Zaventem ?',
    options: [
      'Le vol d’environ 50 millions de dollars de diamants en 3 minutes dans la soute d’un avion',
      'Le détournement d’un Boeing rempli de chocolats',
      'Le vol de la coupe d’Europe de football dans le salon VIP',
      'La disparition de 40 lingots de cuivre sur un chariot',
    ],
    correctIndex: 0,
    punchline:
      'Huit hommes cagoulés et déguisés en policiers ont percé la clôture en voiture et braqué un fourgon de la Brink’s sur la piste !',
  },
  {
    subType: 'faitdivers-be',
    theme: 'Faits divers & Casse belge',
    difficulty: 'moyen',
    prompt:
      'En 2003, comment les enquêteurs ont-ils pu remonter jusqu’au cerveau du « casse du siècle » au Diamond Centre d’Anvers (100 millions €) ?',
    options: [
      'Grâce à un ticket de caisse et un reste de sandwich jetés près d’une autoroute',
      'Parce que les voleurs ont oublié leur carte d’identité dans le coffre-fort',
      'À cause d’un selfie posté devant le coffre ouvert',
      'Grâce à une facture de perceuse payée par chèque',
    ],
    correctIndex: 0,
    punchline:
      'Leonardo Notarbartolo avait déjoué capteurs infrarouges et sismiques... mais un sac poubelle jeté dans un bois près de Zaventem contenait son ticket de supermarché !',
  },
  {
    subType: 'faitdivers-be',
    theme: 'Faits insolites de Belgique',
    difficulty: 'facile',
    prompt:
      'En 2020, quel animal élevé en Belgique (à Berlaar en province d’Anvers) a été vendu aux enchères pour la somme record de 1,6 million d’euros ?',
    options: [
      'Une femelle pigeon voyageur nommée New Kim',
      'Un cheval de trait brabançon',
      'Un berger malinois champion du monde',
      'Un taureau Blanc-Bleu Belge',
    ],
    correctIndex: 0,
    punchline:
      'La colombophilie belge fait rêver le monde entier : un acheteur chinois a déboursé 1,6 million d’euros pour « New Kim » !',
  },
  {
    subType: 'faitdivers-be',
    theme: 'Insolite postal belge',
    difficulty: 'moyen',
    prompt:
      'En 1879, quelle expérience insolite la poste de Liège a-t-elle tentée avec 37 animaux pour distribuer du courrier dans les villages ?',
    options: [
      'Employer 37 chats facteurs avec un petit sac étanche autour du cou',
      'Dresser des oies des Flandres pour transporter les télégrammes',
      'Utiliser des chiens de traîneau sur la Meuse gelée',
      'Confier les lettres à des faucons pèlerins',
    ],
    correctIndex: 0,
    punchline:
      'Véridique ! Mais l’expérience liègeoise fut abandonnée : les chats mettaient jusqu’à 24 heures à rentrer, distraits par les souris !',
  },
  {
    subType: 'faitdivers-be',
    theme: 'Faits divers & Prisons belges',
    difficulty: 'moyen',
    prompt:
      'En octobre 2007, quel rebondissement rocambolesque s’est produit lors de l’évasion en hélicoptère de Nordin Benallal à la prison d’Ittre ?',
    options: [
      'D’autres détenus se sont rués sur l’hélicoptère qui s’est écrasé dans la cour',
      'Le pilote s’est posé par erreur sur le parking d’une friterie',
      'L’hélicoptère était une maquette télécommandée',
      'Les gardiens ont utilisé un filet de pêche pour l’arrêter',
    ],
    correctIndex: 0,
    punchline:
      'Benallal a quand même réussi à s’enfuir dans la voiture d’un gardien (avant d’être repris deux jours plus tard aux Pays-Bas) !',
  },
  {
    subType: 'faitdivers-be',
    theme: 'Patrimoine & Insolite belge',
    difficulty: 'facile',
    prompt:
      'Quel roi de France offrit au Manneken-Pis son tout premier costume d’apparat (et le titre de chevalier) en 1747 après son vol par des grenadiers ?',
    options: ['Louis XV', 'Louis XIV', 'Henri IV', 'François Ier'],
    correctIndex: 0,
    punchline:
      'Louis XV voulut apaiser les Bruxellois furieux après le rapt du petit bonhomme par des soldats français : Manneken-Pis a aujourd’hui plus de 1 100 costumes !',
  },
  {
    subType: 'faitdivers-be',
    theme: 'Inventions & Destinées belges',
    difficulty: 'moyen',
    prompt:
      'Quel célèbre inventeur belge né à Dinant en 1814 a échappé enfant à pas moins de sept accidents mortels (chute du 3e étage, acide, poudre à canon...) ?',
    options: [
      'Adolphe Sax (inventeur du saxophone)',
      'Zénobe Gramme (inventeur de la dynamo)',
      'René Magritte',
      'Georges Simenon',
    ],
    correctIndex: 0,
    punchline:
      'On l’appelait « le petit revenant » à Dinant — heureusement qu’il a survécu pour breveter le saxophone en 1846 !',
  },
  {
    subType: 'faitdivers-be',
    theme: 'Sciences & Belgique',
    difficulty: 'facile',
    prompt:
      'Quel astrophysicien et chanoine belge né à Charleroi a formulé dès 1927 la théorie de l’atome primitif (connue ensuite sous le nom de Big Bang) ?',
    options: [
      'Georges Lemaître',
      'Ernest Solvay',
      'Auguste Piccard',
      'Ilya Prigogine',
    ],
    correctIndex: 0,
    punchline:
      'Même Einstein avait d’abord douté de ses équations avant de lui donner raison !',
  },
  {
    subType: 'faitdivers-be',
    theme: 'Inventions belges',
    difficulty: 'moyen',
    prompt:
      'Quel chimiste né à Gand en 1863 a inventé la bakélite en 1907, le tout premier plastique entièrement synthétique de l’histoire ?',
    options: [
      'Leo Baekeland',
      'Ernest Solvay',
      'Jean-Baptiste Van Helmont',
      'Émile Francqui',
    ],
    correctIndex: 0,
    punchline:
      'Leo Baekeland avait aussi inventé le papier photo Velox avant de créer la bakélite et de révolutionner le XXe siècle !',
  },
  {
    subType: 'faitdivers-be',
    theme: 'Inventions belges',
    difficulty: 'moyen',
    prompt:
      'Quel ingénieur belge né à Tongres a co-inventé le World Wide Web (WWW) au CERN aux côtés de Tim Berners-Lee en 1989–1990 ?',
    options: [
      'Robert Cailliau',
      'Dirk Frimout',
      'Frank De Winne',
      'Jean-Luc Dehaene',
    ],
    correctIndex: 0,
    punchline:
      'C’est notamment Robert Cailliau qui a dessiné le tout premier logo du WWW et aidé à promouvoir le web dans le monde entier !',
  },
  {
    subType: 'faitdivers-be',
    theme: 'Transports & Histoire belge',
    difficulty: 'moyen',
    prompt:
      'Quel exploit ferroviaire européen la Belgique a-t-elle réalisé dès le 5 mai 1835 ?',
    options: [
      'Inaugurer la toute première ligne de chemin de fer d’Europe continentale (Bruxelles–Malines)',
      'Construire le premier TGV à 300 km/h',
      'Percer le premier tunnel sous la Manche',
      'Lancer le premier métro souterrain d’Europe',
    ],
    correctIndex: 0,
    punchline:
      'Avec la locomotive « La Flèche », Bruxelles–Malines fut la première ligne publique à vapeur du continent européen !',
  },
  {
    subType: 'faitdivers-be',
    theme: 'Records & Insolite belge',
    difficulty: 'facile',
    prompt:
      'Quelle est la particularité mondiale du tramway de la Côte belge (De Kusttram), reliant La Panne à Knokke ?',
    options: [
      'C’est la plus longue ligne de tramway du monde (67 km)',
      'Il circule sous la mer du Nord à marée haute',
      'Il n’a aucun conducteur depuis 1952',
      'Il roule uniquement à la vapeur de bière',
    ],
    correctIndex: 0,
    punchline:
      '67 kilomètres et 67 arrêts le long de toute la côte belge en un seul trajet !',
  },
  {
    subType: 'faitdivers-be',
    theme: 'Patrimoine & Insolite belge',
    difficulty: 'facile',
    prompt:
      'Pour quelle durée initiale l’Atomium de Bruxelles avait-il été construit en 1958, et que représente-t-il ?',
    options: [
      '6 mois (Expo 58) — une maille d’un cristal de fer agrandie 165 milliards de fois',
      '100 ans — une grappe de raisins géante',
      '25 ans — un système solaire miniature',
      '10 ans — la molécule de l’eau',
    ],
    correctIndex: 0,
    punchline:
      'Conçu par André Waterkeyn pour durer 6 mois seulement, l’Atomium est devenu le monument le plus emblématique de Bruxelles !',
  },
  {
    subType: 'faitdivers-be',
    theme: 'Histoire belge & Croisades',
    difficulty: 'moyen',
    prompt:
      'Comment Godefroy de Bouillon a-t-il financé son départ pour la Première Croisade en 1096 ?',
    options: [
      'Il a cédé/engagé son château de Bouillon au prince-évêque de Liège',
      'Il a gagné un tournoi royal à Paris',
      'Il a taxé toutes les friteries d’Ardenne',
      'Il a découvert un filon d’or dans la Semois',
    ],
    correctIndex: 0,
    punchline:
      'L’évêque Otbert de Liège a déboursé 1 300 marcs d’argent pour récupérer la forteresse de Bouillon !',
  },
  {
    subType: 'faitdivers-be',
    theme: 'Histoire & Folklore belge',
    difficulty: 'facile',
    prompt:
      'Quelle commune belge de Flandre-Occidentale abrite les derniers pêcheurs au monde à pêcher la crevette grise à dos de gros chevaux de trait ?',
    options: ['Oostduinkerke', 'Blankenberge', 'Knokke-Heist', 'Nieuport'],
    correctIndex: 0,
    punchline:
      'Une tradition spectaculaire classée au patrimoine immatériel de l’UNESCO depuis 2013 !',
  },
  {
    subType: 'faitdivers-be',
    theme: 'Origine des mots & Belgique',
    difficulty: 'facile',
    prompt:
      'D’où vient le mot anglais « spa » utilisé aujourd’hui dans le monde entier pour désigner les centres thermaux ?',
    options: [
      'De la ville belge de Spa en province de Liège, célèbre pour ses eaux dès le XVIe siècle',
      'D’un acronyme latin inventé par Jules César',
      'D’un palace parisien ouvert en 1880',
      'Du nom d’un lac suisse',
    ],
    correctIndex: 0,
    punchline:
      'C’est aussi à Spa qu’a ouvert dès 1763 « La Redoute », considéré comme le plus ancien casino moderne d’Europe !',
  },
  {
    subType: 'faitdivers-be',
    theme: 'Histoire & Politique belge',
    difficulty: 'moyen',
    prompt:
      'Quel record politique insolite la Belgique a-t-elle battu à deux reprises (541 jours en 2010–2011 puis 652 jours en 2018–2020) ?',
    options: [
      'La plus longue période de l’histoire contemporaine sans gouvernement fédéral de plein exercice',
      'Le plus grand nombre de premiers ministres en une seule semaine',
      'Le vote du plus long texte de loi (42 000 pages)',
      'L’élection remportée avec 100 % de votes blancs',
    ],
    correctIndex: 0,
    punchline:
      'Et pendant tout ce temps, les cafés sont restés ouverts et des frites gratuites ont même été distribuées pour la « révolution des frites » !',
  },
  {
    subType: 'faitdivers-be',
    theme: 'Histoire & Frontières belges',
    difficulty: 'moyen',
    prompt:
      'À Baarle-Hertog (enclave belge aux Pays-Bas), que font certains habitants quand une façade de maison est coupée pile par la frontière ?',
    options: [
      'La nationalité administrative de la maison dépend de l’emplacement de sa porte d’entrée',
      'Ils doivent changer de langue à chaque pièce',
      'La maison appartient à l’ONU le week-end',
      'Ils paient la moitié des impôts au Luxembourg',
    ],
    correctIndex: 0,
    punchline:
      'Certains propriétaires ont même déplacé leur porte d’entrée de deux mètres pour choisir les règles fiscales ou les horaires d’ouverture belges ou néerlandais !',
  },
  {
    subType: 'faitdivers-be',
    theme: 'Histoire & Architecture belge',
    difficulty: 'difficile',
    prompt:
      'Quel bâtiment achevé en 1931 à Anvers est considéré comme le premier véritable gratte-ciel d’Europe ?',
    options: [
      'La Boerentoren (Tour des Paysans / KBC Toren)',
      'La Tour du Midi à Bruxelles',
      'La Tour Reyers à Schaerbeek',
      'Le Palais de Justice de Bruxelles',
    ],
    correctIndex: 0,
    punchline:
      'Construite en style Art déco pour l’Exposition universelle de 1930, elle culminait initialement à 87,5 mètres !',
  },
  {
    subType: 'faitdivers-be',
    theme: 'Histoire & Moteurs belges',
    difficulty: 'difficile',
    prompt:
      'Quel inventeur belge né à Mussy-la-Ville (province de Luxembourg) a conçu dès 1859 le premier moteur à combustion interne commercialisé ?',
    options: [
      'Étienne Lenoir',
      'Zénobe Gramme',
      'Gaston Bogaerts',
      'Adolphe Sax',
    ],
    correctIndex: 0,
    punchline:
      'Le moteur Lenoir a inspiré directement Otto et Benz, posant les bases de toute l’automobile moderne !',
  },
  {
    subType: 'faitdivers-be',
    theme: 'Histoire & Luxe belge',
    difficulty: 'moyen',
    prompt:
      'Quel entrepreneur liégeois a fondé la Compagnie Internationale des Wagons-Lits en 1876 et lancé le mythique Orient-Express ?',
    options: [
      'Georges Nagelmackers',
      'Édouard Empain',
      'Raoul Warocqué',
      'John Cockerill',
    ],
    correctIndex: 0,
    punchline:
      'Georges Nagelmackers, né à Liège en 1845, a offert à l’Europe le train le plus mythique de l’histoire !',
  },
  {
    subType: 'faitdivers-be',
    theme: 'Histoire & Géographie belge',
    difficulty: 'moyen',
    prompt:
      'Sur le territoire de quelles communes actuelles se sont déroulés les principaux combats de la bataille de Waterloo en 1815 ?',
    options: [
      'Braine-l’Alleud et Lasne (Plancenoit)',
      'Nivelles et Charleroi',
      'Wavre et Louvain-la-Neuve',
      'Mons et Binche',
    ],
    correctIndex: 0,
    punchline:
      'Wellington avait installé son quartier général à l’auberge de Waterloo — mais la célèbre Butte du Lion est bien sur le territoire de Braine-l’Alleud !',
  },
  {
    subType: 'faitdivers-be',
    theme: 'Insolite historique mondial',
    difficulty: 'facile',
    prompt:
      'Quel escroc célèbre nommé Victor Lustig a réussi à « vendre » la Tour Eiffel à un ferrailleur en 1925 en prétendant qu’elle allait être démolie ?',
    options: [
      'Victor Lustig (qui a d’ailleurs retenté l’arnaque une deuxième fois)',
      'Arsène Lupin',
      'Al Capone',
      'Bernard Madoff',
    ],
    correctIndex: 0,
    punchline:
      'Sa première victime avait tellement honte de s’être fait berner qu’elle n’a pas osé porter plainte — Lustig a donc tenté de revendre la tour une 2e fois !',
  },
  {
    subType: 'faitdivers-be',
    theme: 'Insolite historique mondial',
    difficulty: 'facile',
    prompt:
      'En 1807, après le traité de Tilsit, par quelle incroyable troupe d’animaux Napoléon Bonaparte fut-il chargé lors d’une chasse organisée par Berthier ?',
    options: [
      'Des centaines de lapins apprivoisés qui réclamaient à manger au lieu de fuir',
      'Un troupeau de chèvres corses en colère',
      'Des cygnes impériaux du château de Fontainebleau',
      'Des cochons truffiers échappés',
    ],
    correctIndex: 0,
    punchline:
      'Berthier avait acheté des lapins domestiques habitués aux humains : ils ont assailli l’Empereur jusqu’à ce qu’il remonte vite en calèche !',
  },
  {
    subType: 'faitdivers-be',
    theme: 'Faits divers historiques',
    difficulty: 'facile',
    prompt:
      'Combien de temps a duré la plus courte guerre officielle de l’Histoire (la guerre anglo-zanzibarite de 1896) ?',
    options: [
      'Entre 38 et 45 minutes',
      '12 heures exactement',
      '4 jours',
      '18 jours',
    ],
    correctIndex: 0,
    punchline:
      'Moins d’une heure ! Le temps d’un apéro express avant la reddition du palais du sultan.',
  },
  {
    subType: 'faitdivers-be',
    theme: 'Faits divers insolites',
    difficulty: 'moyen',
    prompt:
      'En janvier 1919 à Boston, quelle substance sucrée visqueuse a inondé un quartier entier à 56 km/h après l’explosion d’une cuve de 8,7 millions de litres ?',
    options: [
      'De la mélasse (la Grande Inondation de Mélasse)',
      'Du sirop d’érable',
      'Du chocolat fondu',
      'De la bière brune',
    ],
    correctIndex: 0,
    punchline:
      'La « Great Molasses Flood » reste un des faits divers industriels les plus incroyables de l’histoire américaine !',
  },
  {
    subType: 'faitdivers-be',
    theme: 'Faits divers & Art',
    difficulty: 'facile',
    prompt:
      'Lors du vol de La Joconde au Louvre en 1911 par Vincenzo Peruggia, quel célèbre poète français fut brièvement soupçonné et arrêté à tort ?',
    options: [
      'Guillaume Apollinaire (et même Picasso fut interrogé)',
      'Victor Hugo',
      'Arthur Rimbaud',
      'Charles Baudelaire',
    ],
    correctIndex: 0,
    punchline:
      'Peruggia avait en fait simplement décroché le tableau un lundi matin en tenue d’ouvrier et l’avait gardé deux ans sous son lit !',
  },
  {
    subType: 'faitdivers-be',
    theme: 'Inventions par accident',
    difficulty: 'facile',
    prompt:
      'Quel objet du quotidien l’ingénieur Percy Spencer a-t-il inventé en 1945 après qu’une barre chocolatée a fondu dans sa poche près d’un radar ?',
    options: [
      'Le four à micro-ondes',
      'Le grille-pain automatique',
      'La plaque à induction',
      'Le sèche-cheveux',
    ],
    correctIndex: 0,
    punchline:
      'Le test suivant avec des grains de maïs a donné le tout premier pop-corn au micro-ondes de l’histoire !',
  },
  {
    subType: 'faitdivers-be',
    theme: 'Inventions par accident',
    difficulty: 'facile',
    prompt:
      'Quelle invention de 1941 est née après que le Suisse George de Mestral a examiné des capitules de bardane accrochés aux poils de son chien ?',
    options: [
      'Le Velcro (bande auto-agrippante)',
      'La fermeture Éclair',
      'Le ruban adhésif Scotch',
      'Le Post-it',
    ],
    correctIndex: 0,
    punchline:
      'Velcro vient directement de « velours » et « crochet » — un chef-d’œuvre de biomimétisme né d’une balade en forêt !',
  },
  {
    subType: 'faitdivers-be',
    theme: 'Insolite informatique',
    difficulty: 'moyen',
    prompt:
      'Quelle est l’origine réelle du premier « bug » documenté par Grace Hopper et son équipe sur l’ordinateur Harvard Mark II en 1947 ?',
    options: [
      'Un vrai papillon de nuit (mite) coincé dans un relais électrique',
      'Une souris qui avait rongé le câble d’alimentation',
      'Une goutte de café tombée sur une carte perforée',
      'Une erreur de frappe dans le manuel de l’ingénieur',
    ],
    correctIndex: 0,
    punchline:
      'L’insecte a même été collé au scotch dans le cahier de bord avec la mention : « First actual case of bug being found » !',
  },
  {
    subType: 'faitdivers-be',
    theme: 'Faits divers & Espionnage',
    difficulty: 'moyen',
    prompt:
      'En 1943 (Opération Mincemeat), quel stratagème incroyable les Britanniques ont-ils utilisé pour tromper Hitler sur le lieu du débarquement en Europe du Sud ?',
    options: [
      'Lâcher en mer au large de l’Espagne le corps d’un faux officier muni de faux plans secrets',
      'Envoyer un faux télégramme en morse signé de Winston Churchill',
      'Construire une flotte entière en ballons gonflables en Corse',
      'Diffuser de fausses cartes météo sur la BBC',
    ],
    correctIndex: 0,
    punchline:
      'Le piège a fonctionné à la perfection : les Allemands ont déplacé des divisions entières vers la Grèce loin de la Sicile !',
  },
  {
    subType: 'faitdivers-be',
    theme: 'Faits divers & Aviation',
    difficulty: 'difficile',
    prompt:
      'Que s’est-il passé en 1970 lors de l’incident du « Cornfield Bomber » après que le pilote d’un chasseur américain F-106 s’est éjecté en pleine vrille ?',
    options: [
      'L’avion s’est redressé tout seul et a atterri presque intact dans un champ enneigé sans pilote',
      'L’appareil a fait trois loopings avant de revenir sur le porte-avions',
      'Le siège éjectable a atterri sur la verrière d’un autre avion',
      'L’avion a volé jusqu’au Canada sur pilote automatique pendant 9 heures',
    ],
    correctIndex: 0,
    punchline:
      'La perte du poids du siège a corrigé l’équilibre de l’avion : les secours ont retrouvé le réacteur encore allumé dans le champ de blé !',
  },
  {
    subType: 'faitdivers-be',
    theme: 'Faits divers & Art',
    difficulty: 'moyen',
    prompt:
      'De quel grand maître hollandais le faussaire Han van Meegeren a-t-il imité les tableaux pour duper les experts et Hermann Göring pendant la guerre ?',
    options: ['Johannes Vermeer', 'Pierre Paul Rubens', 'Rembrandt', 'René Magritte'],
    correctIndex: 0,
    punchline:
      'Arrêté en 1945 pour avoir vendu « du patrimoine national » aux nazis, il a dû peindre un faux Vermeer en prison sous surveillance pour prouver son innocence de collaboration !',
  },
  {
    subType: 'faitdivers-be',
    theme: 'Faits insolites & Belgique',
    difficulty: 'facile',
    prompt:
      'Quelle ville wallonne située au bord de l’Ourthe revendique fièrement le titre touristique de « plus petite ville du monde » ?',
    options: ['Durbuy', 'Bouillon', 'Spa', 'Chimay'],
    correctIndex: 0,
    punchline:
      'Durbuy a reçu sa charte de « ville » en 1331 par le roi Jean de Bohême (Jean l’Aveugle), d’où son célèbre surnom touristique !',
  },
  {
    subType: 'faitdivers-be',
    theme: 'Ingénierie & Faits insolites belges',
    difficulty: 'moyen',
    prompt:
      'Comment fonctionnent les quatre célèbres ascenseurs à bateaux historiques du Canal du Centre près de La Louvière (classés à l’UNESCO) ?',
    options: [
      'Uniquement par force hydraulique naturelle (poids de l’eau), sans électricité ni moteur',
      'Grâce à des turbines éoliennes installées sur le terril voisin',
      'À l’aide de locomotives à charbon tirant des câbles en acier',
      'Par aimants géants alimentés par la Meuse',
    ],
    correctIndex: 0,
    punchline:
      'Construits entre 1888 et 1917, ils utilisent le simple principe des vases communicants avec deux bacs qui s’équilibrent !',
  },
  {
    subType: 'faitdivers-be',
    theme: 'Faits insolites & Frontières',
    difficulty: 'facile',
    prompt:
      'En 1859, quelle fut l’unique victime de la « Guerre du Cochon » qui faillit déclencher un conflit armé entre les États-Unis et l’Empire britannique ?',
    options: [
      'Un cochon abattu parce qu’il mangeait des pommes de terre dans un potager',
      'Un cheval de poste tombé dans un ravin',
      'Un chien de berger trop bruyant',
      'Un canard royal chassé sans permis',
    ],
    correctIndex: 0,
    punchline:
      'Des centaines de soldats et des navires de guerre se sont fait face sur l’île de San Juan pour… un seul cochon !',
  },
  {
    subType: 'faitdivers-be',
    theme: 'Sciences & Survie',
    difficulty: 'moyen',
    prompt:
      'Quel destin extraordinaire a vécu le Japonais Tsutomu Yamaguchi au mois d’août 1945 ?',
    options: [
      'Il a survécu aux deux bombardements atomiques (à Hiroshima le 6 août puis à Nagasaki le 9 août)',
      'Il a dérivé 14 mois seul sur un radeau dans le Pacifique',
      'Il a gravi l’Everest sans oxygène en costume de ville',
      'Il est revenu indemne après être tombé d’un avion sans parachute',
    ],
    correctIndex: 0,
    punchline:
      'En voyage d’affaires à Hiroshima le 6 août, il est rentré chez lui à Nagasaki le 8 — et a vécu jusqu’à l’âge de 93 ans !',
  },
  {
    subType: 'faitdivers-be',
    theme: 'Faits insolites & Nobel',
    difficulty: 'moyen',
    prompt:
      'Quel écrivain et philosophe français a volontairement refusé le Prix Nobel de littérature en 1964 ?',
    options: ['Jean-Paul Sartre', 'Albert Camus', 'Boris Vian', 'Émile Zola'],
    correctIndex: 0,
    punchline:
      'Sartre refusait toutes les distinctions officielles pour ne pas être « transformé en institution ».',
  },
  {
    subType: 'faitdivers-be',
    theme: 'Inventions & Médecine',
    difficulty: 'facile',
    prompt:
      'Comment Alexander Fleming a-t-il découvert la pénicilline en 1928 à Londres ?',
    options: [
      'En retrouvant au retour de vacances une moisissure qui avait tué des bactéries dans une boîte oubliée',
      'En goûtant une vieille confiture d’orange fermentée',
      'En observant du fromage bleu de Rochefort au télescope',
      'En mélangeant de l’aspirine avec du vinaigre de cidre',
    ],
    correctIndex: 0,
    punchline:
      'Une boîte de Petri oubliée avant de partir en vacances a sauvé des centaines de millions de vies humaines !',
  },
  {
    subType: 'faitdivers-be',
    theme: 'Faits divers & Médiéval belge',
    difficulty: 'moyen',
    prompt:
      'Pourquoi la victoire flamande de 1302 à Courtrai est-elle appelée « Bataille des Éperons d’or » ?',
    options: [
      'Les milices flamandes ont ramassé plus de 500 paires d’éperons dorés sur les chevaliers français vaincus',
      'Le comte de Flandre portait des bottes en or massif',
      'Les chevaux avaient des fers en or offerts par le pape',
      'La bataille a eu lieu dans une mine d’or près de Bruges',
    ],
    correctIndex: 0,
    punchline:
      'Ces centaines d’éperons d’or furent accrochés en trophée à la voûte de l’église Notre-Dame de Courtrai !',
  },
  {
    subType: 'faitdivers-be',
    theme: 'Faits divers & Belgique',
    difficulty: 'facile',
    prompt:
      'Sur le billet belge de 200 francs (avant l’euro), quel célèbre inventeur belge figurait avec sa création ?',
    options: [
      'Adolphe Sax et ses saxophones',
      'Victor Horta et une façade Art nouveau',
      'René Magritte et son chapeau melon',
      'James Ensor et ses masques d’Ostende',
    ],
    correctIndex: 0,
    punchline:
      'Le billet jaune-ocre de 200 francs mettait Adolphe Sax à l’honneur (Magritte était sur le 500 BEF et Horta sur le 2 000 BEF) !',
  },
  {
    subType: 'faitdivers-be',
    theme: 'Faits divers & Construction belge',
    difficulty: 'moyen',
    prompt:
      'Quel célèbre édifice achevé en 1968 près de Nivelles permet à des péniches géantes de franchir 68 mètres de dénivelé sur 1 432 mètres ?',
    options: [
      'Le Plan Incliné de Ronquières',
      'Le barrage de l’Eau d’Heure',
      'Le viaduc de Beez',
      'L’écluse de Lanaye',
    ],
    correctIndex: 0,
    punchline:
      'Deux immenses bacs remplis d’eau roulent sur des rails pour hisser les bateaux le long de la colline !',
  },
];

interface BelgianInventorFact {
  person: string;
  invention: string;
  place: string;
  year: number;
  note: string;
}

const BELGIAN_INVENTIONS_DATA: BelgianInventorFact[] = [
  {
    person: 'Adolphe Sax',
    invention: 'le saxophone',
    place: 'Dinant',
    year: 1846,
    note: 'Breveté en 1846 après une enfance marquée par 7 accidents miraculeusement évités.',
  },
  {
    person: 'Zénobe Gramme',
    invention: 'la dynamo électrique industrielle',
    place: 'Jehay-Bodegnée (Liège)',
    year: 1869,
    note: 'Elle a permis de produire du courant continu à grande échelle.',
  },
  {
    person: 'Leo Baekeland',
    invention: 'la bakélite (premier plastique synthétique)',
    place: 'Gand',
    year: 1907,
    note: 'Point de départ de toute l’industrie moderne des polymères.',
  },
  {
    person: 'Georges Lemaître',
    invention: 'la théorie du Big Bang (atome primitif)',
    place: 'Charleroi',
    year: 1927,
    note: 'Publiée en 1927 à Louvain avant même les observations célèbres de Hubble.',
  },
  {
    person: 'Étienne Lenoir',
    invention: 'le premier moteur à combustion interne commercialisé',
    place: 'Mussy-la-Ville (Luxembourg)',
    year: 1859,
    note: 'Brevet déposé par ce Luxembourgeois belge dès 1860 à Paris.',
  },
  {
    person: 'Georges Nagelmackers',
    invention: 'l’Orient-Express et les wagons-lits modernes',
    place: 'Liège',
    year: 1883,
    note: 'Fondateur de la Compagnie Internationale des Wagons-Lits.',
  },
  {
    person: 'Robert Cailliau',
    invention: 'le World Wide Web (avec Tim Berners-Lee)',
    place: 'Tongres',
    year: 1990,
    note: 'Co-créateur du WWW au CERN et auteur du tout premier logo.',
  },
  {
    person: 'Ernest Solvay',
    invention: 'le procédé industriel de fabrication de la soude',
    place: 'Rebecq',
    year: 1861,
    note: 'Sa fortune lui permit aussi de financer les célèbres Congrès Solvay à Bruxelles.',
  },
  {
    person: 'Joseph Plateau',
    invention: 'le phénakistiscope (ancêtre du dessin animé)',
    place: 'Bruxelles',
    year: 1832,
    note: 'Premier dispositif démontrant l’illusion du mouvement sur des images fixes.',
  },
  {
    person: 'Paul Otlet',
    invention: 'le Mundaneum (ancêtre du réseau mondial du savoir)',
    place: 'Mons (et Bruxelles)',
    year: 1895,
    note: 'Surnommé bien plus tard « l’ancêtre belge de Google ».',
  },
  {
    person: 'Gérard Mercator',
    invention: 'la projection cartographique de Mercator',
    place: 'Rupelmonde (Flandre-Orientale)',
    year: 1569,
    note: 'Carte révolutionnaire utilisée pendant des siècles par les navigateurs.',
  },
  {
    person: 'André Vésale',
    invention: 'l’anatomie humaine moderne illustrée',
    place: 'Bruxelles (né dans les Pays-Bas espagnols)',
    year: 1543,
    note: 'Son traité « De humani corporis fabrica » corrigea des siècles d’erreurs médicales.',
  },
  {
    person: 'Simon Stevin',
    invention: 'la vulgarisation européenne des fractions décimales',
    place: 'Bruges',
    year: 1585,
    note: 'Son traité « La Disme » a popularisé le calcul décimal et l’ingénierie hydraulique.',
  },
  {
    person: 'Jean-Baptiste Van Helmont',
    invention: 'l’introduction du mot scientifique « gaz »',
    place: 'Bruxelles',
    year: 1648,
    note: 'Chimiste belge qui identifia le gaz carbonique et forga le mot « gaz ».',
  },
  {
    person: 'Ferdinand Verbiest',
    invention: 'le tout premier petit véhicule automoteur à vapeur',
    place: 'Pittem (Flandre-Occidentale)',
    year: 1672,
    note: 'Un jouet de 65 cm à turbine à vapeur offert à l’empereur de Chine.',
  },
  {
    person: 'Jean-Joseph Merlin',
    invention: 'les premiers patins à roulettes documentés',
    place: 'Huy',
    year: 1760,
    note: 'Présentés lors d’un bal masqué à Londres en jouant du violon — et il s’est écrasé dans un miroir !',
  },
  {
    person: 'Jules Bordet',
    invention: 'la découverte de facteurs clés de l’immunité (Prix Nobel 1919)',
    place: 'Soignies',
    year: 1919,
    note: 'Également co-découvreur de la bactérie responsable de la coqueluche.',
  },
  {
    person: 'Corneille Heymans',
    invention: 'la découverte de la régulation de la respiration (Nobel 1938)',
    place: 'Gand',
    year: 1938,
    note: 'Récompensé par le Prix Nobel de physiologie ou médecine en 1938.',
  },
  {
    person: 'Christian de Duve',
    invention: 'la découverte des lysosomes cellulaires (Nobel 1974)',
    place: 'Louvain / Belgique',
    year: 1974,
    note: 'Prix Nobel de médecine 1974 pour l’organisation fonctionnelle de la cellule.',
  },
  {
    person: 'François Englert',
    invention: 'le mécanisme théorique du boson de Brout-Englert-Higgs',
    place: 'Etterbeek (Bruxelles)',
    year: 2013,
    note: 'Prix Nobel de physique 2013 avec Peter Higgs après la confirmation au CERN.',
  },
  {
    person: 'Adrien de Gerlache',
    invention: 'le premier hivernage scientifique en Antarctique (Belgica)',
    place: 'Hasselt',
    year: 1898,
    note: 'Première expédition à passer un hiver complet pris dans la banquise antarctique.',
  },
  {
    person: 'Victor Horta',
    invention: 'l’architecture Art nouveau bruxelloise (Hôtel Tassel)',
    place: 'Gand',
    year: 1893,
    note: 'L’Hôtel Tassel à Bruxelles marque l’acte de naissance de l’Art nouveau.',
  },
];

interface WeirdHistoryFact {
  title: string;
  year: number;
  country: string;
  fact: string;
}

const WEIRD_HISTORY_CHRONO: WeirdHistoryFact[] = [
  {
    title: 'La Guerre de la Vache entre Namur et Liège',
    year: 1275,
    country: 'Belgique (Comté de Namur / Principauté de Liège)',
    fact: 'Déclenchée par le vol d’une seule vache à Ciney.',
  },
  {
    title: 'La Bataille des Éperons d’or à Courtrai',
    year: 1302,
    country: 'Flandre (Belgique actuelle)',
    fact: 'Plus de 500 paires d’éperons d’or ramassées sur le champ de bataille.',
  },
  {
    title: 'La publication du grand traité d’anatomie d’André Vésale',
    year: 1543,
    country: 'Savant bruxellois',
    fact: 'Révolutionne l’anatomie humaine grâce à de véritables dissections.',
  },
  {
    title: 'La création de la carte mondiale de Gérard Mercator',
    year: 1569,
    country: 'Cartographe flamand (Rupelmonde)',
    fact: 'Projection marine encore célèbre dans le monde entier.',
  },
  {
    title: 'Le premier chariot à vapeur construit par le Belge Ferdinand Verbiest',
    year: 1672,
    country: 'Jésuite de Flandre-Occidentale',
    fact: 'Testé à Pékin près d’un siècle avant le fardier de Cugnot.',
  },
  {
    title: 'Le don du premier costume royal au Manneken-Pis par Louis XV',
    year: 1747,
    country: 'Bruxelles (Belgique)',
    fact: 'Manneken-Pis possède aujourd’hui plus de 1 100 tenues officielles.',
  },
  {
    title: 'La présentation des premiers patins à roulettes par Jean-Joseph Merlin',
    year: 1760,
    country: 'Inventeur né à Huy (Belgique)',
    fact: 'Il avait oublié comment freiner et a foncé dans une glace de bal.',
  },
  {
    title: 'L’ouverture du plus ancien casino moderne d’Europe à Spa (La Redoute)',
    year: 1763,
    country: 'Spa (Province de Liège)',
    fact: 'C’est de la ville de Spa que vient le mot universel « spa ».',
  },
  {
    title: 'La bataille de Waterloo à Braine-l’Alleud et Lasne',
    year: 1815,
    country: 'Brabant wallon (Belgique)',
    fact: 'Défaite finale de Napoléon Ier sur le sol belge.',
  },
  {
    title: 'La représentation de « La Muette de Portici » déclenchant la Révolution belge',
    year: 1830,
    country: 'Théâtre de la Monnaie (Bruxelles)',
    fact: 'Le public sortit chanter dans les rues le 25 août 1830.',
  },
  {
    title: 'La première ligne ferroviaire d’Europe continentale (Bruxelles–Malines)',
    year: 1835,
    country: 'Belgique',
    fact: 'Inaugurée le 5 mai 1835 avec la locomotive La Flèche.',
  },
  {
    title: 'Le brevet du saxophone déposé par le Dinantais Adolphe Sax',
    year: 1846,
    country: 'Né à Dinant (Belgique)',
    fact: 'L’instrument phare du jazz porte directement le nom de son inventeur belge.',
  },
  {
    title: 'La Guerre du Cochon sur l’île de San Juan',
    year: 1859,
    country: 'Frontière États-Unis / Canada britannique',
    fact: 'Un cochon gourmand faillit déclencher une guerre mondiale miniature.',
  },
  {
    title: 'La mise au point de la dynamo industrielle par Zénobe Gramme',
    year: 1869,
    country: 'Liégeois (Jehay-Bodegnée)',
    fact: 'Première machine électrique génératrice à haut rendement.',
  },
  {
    title: 'L’expérience des 37 chats facteurs de la poste de Liège',
    year: 1879,
    country: 'Liège (Belgique)',
    fact: 'Les chats mettaient trop de temps à rentrer à cause des souris.',
  },
  {
    title: 'L’inauguration du premier ascenseur hydraulique du Canal du Centre',
    year: 1888,
    country: 'Houdeng-Goegnies (Hainaut, Belgique)',
    fact: 'Fonctionne toujours uniquement grâce au poids de l’eau.',
  },
  {
    title: 'La plus courte guerre de l’Histoire (guerre anglo-zanzibarite)',
    year: 1896,
    country: 'Zanzibar',
    fact: 'Terminée en moins de 45 minutes.',
  },
  {
    title: 'L’expédition antarctique de la Belgica menée par Adrien de Gerlache',
    year: 1897,
    country: 'Belgique',
    fact: 'Premier hivernage scientifique complet de l’Histoire en Antarctique.',
  },
  {
    title: 'L’invention de la bakélite par le Gantois Leo Baekeland',
    year: 1907,
    country: 'Né à Gand (Belgique)',
    fact: 'Tout premier plastique synthétique moulé au monde.',
  },
  {
    title: 'Le vol de La Joconde au Musée du Louvre',
    year: 1911,
    country: 'Paris (France)',
    fact: 'Cachée pendant deux ans sous le lit de Vincenzo Peruggia.',
  },
  {
    title: 'La Grande Inondation de Mélasse de Boston',
    year: 1919,
    country: 'États-Unis',
    fact: 'Une vague de mélasse à 56 km/h suite à la rupture d’une cuve géante.',
  },
  {
    title: 'La vente frauduleuse de la Tour Eiffel par Victor Lustig',
    year: 1925,
    country: 'Paris (France)',
    fact: 'Vendue comme ferraille à un acheteur trop gêné pour porter plainte.',
  },
  {
    title: 'La publication de la théorie du Big Bang par Georges Lemaître',
    year: 1927,
    country: 'Carolo (Charleroi, Belgique)',
    fact: 'L’astrophysicien belge a posé l’hypothèse de l’atome primitif.',
  },
  {
    title: 'L’achèvement de la Boerentoren à Anvers (premier gratte-ciel d’Europe)',
    year: 1931,
    country: 'Anvers (Belgique)',
    fact: 'Édifice Art déco emblématique de 87,5 mètres à l’origine.',
  },
  {
    title: 'La « Grande Guerre des Émeus » perdue par l’armée australienne',
    year: 1932,
    country: 'Australie',
    fact: 'Des mitrailleuses mises en échec par la vitesse des émeus.',
  },
  {
    title: 'Le vol des « Juges intègres » de L’Agneau mystique à Gand',
    year: 1934,
    country: 'Gand (Belgique)',
    fact: 'Toujours introuvable près d’un siècle plus tard.',
  },
  {
    title: 'La distribution clandestine du « Faux Soir » par la Résistance bruxelloise',
    year: 1943,
    country: 'Bruxelles (Belgique)',
    fact: 'Un numéro satirique vendu en plein jour dans les kiosques de Bruxelles.',
  },
  {
    title: 'La découverte du tout premier « bug » informatique (une mite collée au scotch)',
    year: 1947,
    country: 'Université Harvard (États-Unis)',
    fact: 'Documenté par l’équipe de Grace Hopper sur le calculateur Mark II.',
  },
  {
    title: 'L’inauguration de l’Atomium pour l’Exposition universelle de Bruxelles',
    year: 1958,
    country: 'Bruxelles (Belgique)',
    fact: 'Initialement prévu pour ne rester debout que 6 mois.',
  },
  {
    title: 'L’ouverture du Plan Incliné de Ronquières pour hisser les péniches',
    year: 1968,
    country: 'Hainaut (Belgique)',
    fact: 'Une rampe de 1 432 mètres unique en son genre.',
  },
  {
    title: 'La naissance du World Wide Web co-inventé par le Belge Robert Cailliau',
    year: 1989,
    country: 'Né à Tongres (CERN)',
    fact: 'Premier hypertexte web avec Tim Berners-Lee.',
  },
  {
    title: 'Le « casse du siècle » au Diamond Centre d’Anvers (100 millions €)',
    year: 2003,
    country: 'Anvers (Belgique)',
    fact: 'Trahi par un ticket de supermarché oublié dans un bois.',
  },
  {
    title: 'L’évasion rocambolesque en hélicoptère à la prison d’Ittre',
    year: 2007,
    country: 'Brabant wallon (Belgique)',
    fact: 'L’hélicoptère s’est écrasé dans la cour sous l’afflux d’autres détenus.',
  },
  {
    title: 'Le casse de diamants à l’aéroport de Bruxelles-Zaventem',
    year: 2013,
    country: 'Zaventem (Belgique)',
    fact: '50 millions de dollars emportés en 3 minutes sur la piste.',
  },
  {
    title: 'La vente record du pigeon voyageur belge « New Kim » à 1,6 million €',
    year: 2020,
    country: 'Berlaar (Province d’Anvers, Belgique)',
    fact: 'Record absolu mondial pour un pigeon voyageur.',
  },
];

interface VerifiedHeadlineFact {
  headline: string;
  detail: string;
}

const TRUE_FAITS_DIVERS_HEADLINES: VerifiedHeadlineFact[] = [
  {
    headline: 'En 1879, la poste de Liège a tenté de distribuer des lettres grâce à 37 chats facteurs',
    detail: 'Les chats portaient un petit sac étanche, mais prenaient trop de retard à chasser les souris.',
  },
  {
    headline: 'En 2020, un pigeon voyageur belge nommé « New Kim » a été vendu 1,6 million d’euros aux enchères',
    detail: 'Élevé à Berlaar en province d’Anvers, ce pigeon femelle détient un record mondial.',
  },
  {
    headline: 'En 2003, le cerveau du casse d’Anvers à 100 millions € a été trahi par un ticket de caisse et un reste de sandwich',
    detail: 'Son sac poubelle abandonné près de l’autoroute contenait son ticket de supermarché nominatif.',
  },
  {
    headline: 'En 1943, des résistants belges ont vendu un faux journal satirique (« Le Faux Soir ») dans les kiosques bruxellois',
    detail: 'Le tirage pirate moquait ouvertement l’occupant nazi en plein Bruxelles.',
  },
  {
    headline: 'La « Guerre de la Vache » de 1275 entre Namur et Liège a démarré pour le vol d’une seule vache à Ciney',
    detail: 'Elle a duré environ trois ans et ravagé de nombreux villages du Condroz.',
  },
  {
    headline: 'À Baarle-Hertog (enclave belge), certaines maisons changent de pays si l’on déplace leur porte d’entrée',
    detail: 'La règle locale attribue la nationalité administrative de la maison côté porte principale.',
  },
  {
    headline: 'La plus longue ligne de tramway du monde longe la côte belge sur 67 km (De Kusttram)',
    detail: 'Elle relie La Panne à Knokke avec 67 arrêts en un seul trajet côtier.',
  },
  {
    headline: 'Les 4 ascenseurs historiques du Canal du Centre à La Louvière fonctionnent sans aucun moteur électrique',
    detail: 'Ils utilisent uniquement la gravité et le poids de l’eau par vases communicants depuis 1888.',
  },
  {
    headline: 'Le mot anglais « spa » vient directement de la ville belge de Spa en province de Liège',
    detail: 'C’est aussi à Spa qu’ouvrit en 1763 le plus ancien casino moderne d’Europe.',
  },
  {
    headline: 'Le Hutois Jean-Joseph Merlin a inventé des patins à roulettes dès 1760 avant de percuter un miroir en jouant du violon',
    detail: 'Son entrée fracassante dans un bal londonien est restée célèbre faute de freins.',
  },
  {
    headline: 'Le Dinantais Adolphe Sax a survécu à sept accidents graves dans son enfance avant d’inventer le saxophone',
    detail: 'Chute du 3e étage, eau bouillante, acide, poudre : on le surnommait « le petit revenant ».',
  },
  {
    headline: 'Le premier « bug » informatique documenté en 1947 était un vrai papillon de nuit coincé dans un relais',
    detail: 'L’équipe de Grace Hopper l’a scotché dans son carnet de bord sur le Harvard Mark II.',
  },
  {
    headline: 'En 1807, Napoléon Bonaparte a été assailli et mis en fuite par des centaines de lapins apprivoisés',
    detail: 'Au lieu de fuir, les lapins domestiques réclamaient à manger à l’Empereur.',
  },
  {
    headline: 'En 1925, l’escroc Victor Lustig a réussi à « vendre » la Tour Eiffel comme ferraille à un acheteur',
    detail: 'La victime avait trop honte pour porter plainte, encourageant Lustig à retenter le coup.',
  },
  {
    headline: 'La Belgique détient le record contemporain de durée sans gouvernement fédéral (652 jours en 2018–2020)',
    detail: 'Elle avait déjà établi un premier record de 541 jours entre 2010 et 2011.',
  },
  {
    headline: 'En 1970, un chasseur américain F-106 sans pilote a atterri presque intact dans un champ après l’éjection de son pilote',
    detail: 'Le départ du siège éjectable a rééquilibré l’appareil, retrouvé moteur allumé dans la neige.',
  },
  {
    headline: 'La guerre anglo-zanzibarite de 1896 n’a duré qu’entre 38 et 45 minutes',
    detail: 'C’est le conflit militaire officiel le plus court jamais enregistré.',
  },
  {
    headline: 'En 1919, une cuve de mélasse géante a explosé à Boston et inondé tout un quartier à 56 km/h',
    detail: 'Près de 8,7 millions de litres de mélasse ont déferlé dans les rues du port.',
  },
  {
    headline: 'Oostduinkerke abrite les derniers pêcheurs au monde à pêcher la crevette grise à dos de chevaux de trait',
    detail: 'Cette tradition flamande est inscrite au patrimoine immatériel de l’UNESCO.',
  },
  {
    headline: 'En 1927, le chanoine belge Georges Lemaître a publié à Louvain l’hypothèse originelle du Big Bang',
    detail: 'Il appelait alors cette expansion initiale « l’atome primitif ».',
  },
  {
    headline: 'En 1835, la liaison Bruxelles–Malines fut la toute première ligne de train de voyageurs d’Europe continentale',
    detail: 'La locomotive « La Flèche » a ouvert la voie ferroviaire sur le continent.',
  },
  {
    headline: 'Le tableau des « Juges intègres » volé à Gand en 1934 reste l’un des grands mystères belges non résolus',
    detail: 'Une copie moderne remplace toujours le panneau disparu dans le retable de Van Eyck.',
  },
  {
    headline: 'La « Guerre du Cochon » de 1859 entre Américains et Britanniques n’a fait qu’une seule victime : un cochon',
    detail: 'Deux armées se sont observées sur l’île de San Juan à cause d’un porc dans un potager.',
  },
  {
    headline: 'En 1945, Percy Spencer a eu l’idée du four à micro-ondes après qu’une barre chocolatée a fondu près d’un radar',
    detail: 'Il a ensuite testé des grains de maïs qui ont explosé en pop-corn.',
  },
];

const FAKE_FAITS_DIVERS_HEADLINES: string[] = [
  'En 1984, la ville de Namur a remplacé tous ses feux rouges par des escargots peints en vert et orange',
  'En 1962, un avion-cargo rempli de 12 tonnes de mayonnaise andalouse s’est écrasé sans dommages sur la Grand-Place de Mons',
  'Selon une loi belge de 1912, il est interdit de manger des moules-frites avec une fourchette en argent le mardi',
  'En 1998, l’Atomium a brièvement décollé de 3 mètres lors d’un essai secret de turbine de l’Expo 98',
  'En 1841, le roi Léopold Ier a officiellement déclaré la guerre au Luxembourg pour une cargaison de gaufres brûlées',
  'Le Manneken-Pis possède une véritable plomberie raccordée directement aux cuves de la brasserie Cantillon depuis 1904',
  'En 1976, un conducteur de tram d’Ostende a conduit sa rame jusqu’à Londres par un tunnel ferroviaire oublié de 1918',
  'En 1953, la police de Charleroi a dressé une contravention de stationnement à une soucoupe volante gonflable tombée d’un cirque',
  'Le château de Bouillon a été échangé en 1648 contre un tonneau de bière trappiste et trois ânes de labour',
  'En 2011, la SNCB a inauguré un train spécial roulant exclusivement à l’huile de frite recyclée entre Liège et Gand',
  'Une clause secrète du traité de 1830 oblige la France à livrer 1 000 tonnes de moutarde par an à la Wallonie',
  'En 1922, un bourgmestre bruxellois a fait peindre les façades de la Grand-Place en rose fluo pendant un mois',
  'En 1995, un pigeon belge égaré a remporté involontairement le Grand Prix hippique de Waregem en survolant la ligne',
  'Le code postal 1000 de Bruxelles vient du fait que la ville comptait exactement mille boulangers en 1899',
  'En 1937, le peintre René Magritte a échangé son célèbre chapeau melon contre deux tickets de kermesse à Knokke',
  'En 1969, l’équipage d’Apollo 11 a emporté sur la Lune une frite en plastique dorée fabriquée à Dinant',
  'En 1885, le Parlement belge a voté l’interdiction formelle de jouer à la belote avec les deux jokers le dimanche matin',
  'En 2008, un sanglier apprivoisé a été élu conseiller communal suppléant dans un village des Ardennes',
  'Le Plan Incliné de Ronquières était à l’origine une piste de bobsleigh géante reconvertie pour les péniches en 1968',
  'En 1955, la poste d’Anvers a testé des tortues équipées de gyrophares pour livrer les colis fragiles',
  'En 1901, Zénobe Gramme a inventé le grille-pain automatique en branchant sa dynamo sur un cornet de frites',
  'Une tradition bruxelloise veut que la statue d’Éverard t’Serclaes distribue des jetons de métro gratuits le 1er avril',
  'En 1973, la Grand-Place d’Anvers a été inondée par 4 millions de litres de sirop de Liège lors d’une grève',
  'En 1949, Adolphe Sax a reçu à titre posthume le Prix Nobel de musique pour l’invention du saxophone',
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

export function generateFaitsInsolitesBelgesQuestions(): Question[] {
  const out: Question[] = [];
  let seq = 1;

  for (const item of CURATED_FAITS_INSOLITES) {
    out.push({
      ...item,
      id: `fait-curated-${seq++}`,
      category: 'faits_insolites',
    });
  }

  const rng = createSeededRng(18300825); // 25 août 1830 seed

  // 1. Belgian inventors & pioneers matching (~1,900 questions)
  const seenInv = new Set<string>();
  let invWho = 0;
  let invWhat = 0;
  let invPlace = 0;
  let guard = 0;

  while (invWho < 750 && guard < 30000) {
    guard++;
    const targetIdx = Math.floor(rng() * BELGIAN_INVENTIONS_DATA.length);
    const others = pickDistinctIndices(rng, BELGIAN_INVENTIONS_DATA.length, 3, targetIdx);
    if (others.length < 3) continue;
    const target = BELGIAN_INVENTIONS_DATA[targetIdx];
    const key = `who-${targetIdx}-${others.slice().sort().join(',')}`;
    if (seenInv.has(key)) continue;
    seenInv.add(key);
    invWho++;
    out.push({
      id: `fait-inv-${seq++}`,
      category: 'faits_insolites',
      subType: 'faitdivers-inventor',
      theme: 'Inventeurs & Génies belges',
      difficulty: 'moyen',
      prompt: `Quel inventeur ou savant belge (${target.place}) est célèbre pour ${target.invention} ?`,
      options: [
        target.person,
        BELGIAN_INVENTIONS_DATA[others[0]].person,
        BELGIAN_INVENTIONS_DATA[others[1]].person,
        BELGIAN_INVENTIONS_DATA[others[2]].person,
      ],
      correctIndex: 0,
      punchline: `${target.person} (${target.year}) : ${target.note}`,
    });
  }

  guard = 0;
  while (invWhat < 750 && guard < 30000) {
    guard++;
    const targetIdx = Math.floor(rng() * BELGIAN_INVENTIONS_DATA.length);
    const others = pickDistinctIndices(rng, BELGIAN_INVENTIONS_DATA.length, 3, targetIdx);
    if (others.length < 3) continue;
    const target = BELGIAN_INVENTIONS_DATA[targetIdx];
    const key = `what-${targetIdx}-${others.slice().sort().join(',')}`;
    if (seenInv.has(key)) continue;
    seenInv.add(key);
    invWhat++;
    out.push({
      id: `fait-inv-${seq++}`,
      category: 'faits_insolites',
      subType: 'faitdivers-inventor',
      theme: 'Inventeurs & Génies belges',
      difficulty: 'facile',
      prompt: `Quelle grande invention ou avancée doit-on au Belge ${target.person} (${target.place}) ?`,
      options: [
        target.invention.charAt(0).toUpperCase() + target.invention.slice(1),
        BELGIAN_INVENTIONS_DATA[others[0]].invention.charAt(0).toUpperCase() +
          BELGIAN_INVENTIONS_DATA[others[0]].invention.slice(1),
        BELGIAN_INVENTIONS_DATA[others[1]].invention.charAt(0).toUpperCase() +
          BELGIAN_INVENTIONS_DATA[others[1]].invention.slice(1),
        BELGIAN_INVENTIONS_DATA[others[2]].invention.charAt(0).toUpperCase() +
          BELGIAN_INVENTIONS_DATA[others[2]].invention.slice(1),
      ],
      correctIndex: 0,
      punchline: `${target.person} (${target.year}) : ${target.note}`,
    });
  }

  guard = 0;
  while (invPlace < 450 && guard < 25000) {
    guard++;
    const targetIdx = Math.floor(rng() * BELGIAN_INVENTIONS_DATA.length);
    const others = pickDistinctIndices(rng, BELGIAN_INVENTIONS_DATA.length, 3, targetIdx);
    if (others.length < 3) continue;
    const target = BELGIAN_INVENTIONS_DATA[targetIdx];
    const distinctPlaces = new Set([
      target.place,
      BELGIAN_INVENTIONS_DATA[others[0]].place,
      BELGIAN_INVENTIONS_DATA[others[1]].place,
      BELGIAN_INVENTIONS_DATA[others[2]].place,
    ]);
    if (distinctPlaces.size !== 4) continue;
    const key = `place-${targetIdx}-${others.slice().sort().join(',')}`;
    if (seenInv.has(key)) continue;
    seenInv.add(key);
    invPlace++;
    out.push({
      id: `fait-inv-${seq++}`,
      category: 'faits_insolites',
      subType: 'faitdivers-place',
      theme: 'Belgique & Berceaux historiques',
      difficulty: 'difficile',
      prompt: `À quelle localité ou ville belge associe-t-on ${target.person} (${target.invention}) ?`,
      options: [
        target.place,
        BELGIAN_INVENTIONS_DATA[others[0]].place,
        BELGIAN_INVENTIONS_DATA[others[1]].place,
        BELGIAN_INVENTIONS_DATA[others[2]].place,
      ],
      correctIndex: 0,
      punchline: `${target.person} est lié à ${target.place}. ${target.note}`,
    });
  }

  // 2. Historical & Belgian faits divers chronology (~1,400 distinct combinations)
  const seenChrono = new Set<string>();
  let chronoCount = 0;
  guard = 0;
  while (chronoCount < 1400 && guard < 45000) {
    guard++;
    const indices = pickDistinctIndices(rng, WEIRD_HISTORY_CHRONO.length, 4);
    if (indices.length < 4) continue;
    const items = indices.map((i) => WEIRD_HISTORY_CHRONO[i]);
    const sorted = [...items].sort((a, b) => a.year - b.year);
    if (sorted[1].year - sorted[0].year < 3 || sorted[3].year - sorted[2].year < 3) {
      continue;
    }
    const oldestFirst = chronoCount % 2 === 0;
    const key = `${oldestFirst ? 'old' : 'new'}-${indices.slice().sort().join(',')}`;
    if (seenChrono.has(key)) continue;
    seenChrono.add(key);
    chronoCount++;

    const winner = oldestFirst ? sorted[0] : sorted[3];
    const others = oldestFirst ? sorted.slice(1) : sorted.slice(0, 3);

    out.push({
      id: `fait-chrono-${seq++}`,
      category: 'faits_insolites',
      subType: oldestFirst ? 'faitdivers-chrono-first' : 'faitdivers-chrono-last',
      theme: 'Chronologie des faits divers historiques',
      difficulty: 'moyen',
      prompt: oldestFirst
        ? 'Lequel de ces vrais faits divers ou événements insolites s’est produit EN PREMIER ?'
        : 'Lequel de ces vrais faits divers ou événements insolites est le PLUS RÉCENT ?',
      options: [
        winner.title,
        others[0].title,
        others[1].title,
        others[2].title,
      ],
      correctIndex: 0,
      punchline: `${winner.title} date de ${winner.year} (${winner.country}). ${winner.fact}`,
    });
  }

  // 3. True vs Fake Belgian/Historical Faits Divers (~900 distinct combinations)
  const seenTrueH = new Set<string>();
  let cTrueH = 0;
  guard = 0;
  while (cTrueH < 450 && guard < 25000) {
    guard++;
    const w =
      TRUE_FAITS_DIVERS_HEADLINES[
        Math.floor(rng() * TRUE_FAITS_DIVERS_HEADLINES.length)
      ];
    const dIdx = pickDistinctIndices(rng, FAKE_FAITS_DIVERS_HEADLINES.length, 3);
    if (dIdx.length < 3) continue;
    const d = dIdx.map((i) => FAKE_FAITS_DIVERS_HEADLINES[i]);
    const key = `true-${w.headline}|${[...d].sort().join(',')}`;
    if (seenTrueH.has(key)) continue;
    seenTrueH.add(key);
    cTrueH++;
    out.push({
      id: `fait-true-${seq++}`,
      category: 'faits_insolites',
      subType: 'faitdivers-find-true',
      theme: 'Vrais faits divers & Histoires belges',
      difficulty: 'facile',
      prompt:
        'Parmi ces 4 faits divers improbables, lequel s’est VRAIMENT produit ?',
      options: [w.headline, d[0], d[1], d[2]],
      correctIndex: 0,
      punchline: `100 % authentique ! ${w.detail}`,
    });
  }

  const seenFakeH = new Set<string>();
  let cFakeH = 0;
  guard = 0;
  while (cFakeH < 450 && guard < 25000) {
    guard++;
    const w =
      FAKE_FAITS_DIVERS_HEADLINES[
        Math.floor(rng() * FAKE_FAITS_DIVERS_HEADLINES.length)
      ];
    const dIdx = pickDistinctIndices(rng, TRUE_FAITS_DIVERS_HEADLINES.length, 3);
    if (dIdx.length < 3) continue;
    const d = dIdx.map((i) => TRUE_FAITS_DIVERS_HEADLINES[i].headline);
    const key = `fake-${w}|${[...d].sort().join(',')}`;
    if (seenFakeH.has(key)) continue;
    seenFakeH.add(key);
    cFakeH++;
    out.push({
      id: `fait-fake-${seq++}`,
      category: 'faits_insolites',
      subType: 'faitdivers-find-false',
      theme: 'Faits divers · Vrai ou Intox ?',
      difficulty: 'moyen',
      prompt:
        'Lequel de ces 4 faits divers incroyables est une pure INTOX inventée de toutes pièces ?',
      options: [w, d[0], d[1], d[2]],
      correctIndex: 0,
      punchline: `Intox ! Cette anecdote est totalement inventée.`,
    });
  }

  // 4. Vrai ou Faux Faits divers & Histoire belge (unique, sans parenthèses explicatives)
  const cleanHeadline = (s: string) => s.replace(/\s*\([^)]*\)/g, '').trim();
  for (let i = 0; i < TRUE_FAITS_DIVERS_HEADLINES.length; i++) {
    const f = TRUE_FAITS_DIVERS_HEADLINES[i];
    out.push({
      id: `fait-vf-t-${seq++}`,
      category: 'faits_insolites',
      subType: 'faitdivers-vf',
      theme: 'Faits divers · Vrai ou Faux ?',
      difficulty: i % 3 === 0 ? 'facile' : 'moyen',
      prompt: `Vrai ou Faux : ${cleanHeadline(f.headline)}.`,
      options: ['Vrai', 'Faux'],
      correctIndex: 0,
      punchline: `Vrai ! ${f.detail}`,
    });
  }

  for (let i = 0; i < FAKE_FAITS_DIVERS_HEADLINES.length; i++) {
    const f = FAKE_FAITS_DIVERS_HEADLINES[i];
    out.push({
      id: `fait-vf-f-${seq++}`,
      category: 'faits_insolites',
      subType: 'faitdivers-vf',
      theme: 'Faits divers · Vrai ou Faux ?',
      difficulty: i % 2 === 0 ? 'moyen' : 'difficile',
      prompt: `Vrai ou Faux : ${cleanHeadline(f)}.`,
      options: ['Vrai', 'Faux'],
      correctIndex: 1,
      punchline: `Faux ! C’est une pure intox belge inventée pour vous piéger.`,
    });
  }

  return out;
}
