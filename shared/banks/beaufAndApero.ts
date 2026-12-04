import type { Question } from '../types';

function seededPick<T>(pool: T[], seedStr: string, count: number): T[] {
  let hash = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    hash ^= seedStr.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i--) {
    hash ^= hash << 13;
    hash ^= hash >>> 17;
    hash ^= hash << 5;
    const j = Math.abs(hash) % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

// 90+ Proverbs, PMU sayings, and French idioms to complete!
const PROVERB_COMPLETIONS: Array<{
  start: string;
  end: string;
  punchline: string;
}> = [
  { start: 'Pierre qui roule', end: 'n’amasse pas mousse', punchline: 'Mais une bière qui mousse n’amasse pas pierre !' },
  { start: 'Qui vole un œuf', end: 'vole un bœuf', punchline: 'Et qui vole un apéro vole toute la soirée.' },
  { start: 'Petit à petit', end: 'l’oiseau fait son nid', punchline: 'Et verre après verre, on refait le monde.' },
  { start: 'Quand le chat n’est pas là', end: 'les souris dansent', punchline: 'Et quand Tonton Roger arrive, le barbecue chauffe.' },
  { start: 'Qui sème le vent', end: 'récolte la tempête', punchline: 'Et qui sème le pastis récolte la bonne humeur.' },
  { start: 'L’habit ne fait pas', end: 'le moine', punchline: 'Surtout en sandales-chaussettes au camping des Flots Bleus.' },
  { start: 'Il ne faut pas vendre la peau de l’ours', end: 'avant de l’avoir tué', punchline: 'Ni ouvrir le digestif avant le fromage.' },
  { start: 'Chassez le naturel', end: 'il revient au galop', punchline: 'Surtout au bout de la troisième tournée.' },
  { start: 'Les bons comptes font', end: 'les bons amis', punchline: 'Sauf quand personne n’a de monnaie pour le kebab.' },
  { start: 'À cheval donné', end: 'on ne regarde pas les dents', punchline: 'À apéro offert, on ne regarde pas la marque des chips.' },
  { start: 'Mieux vaut prévenir', end: 'que guérir', punchline: 'C’est pour ça qu’on prend du paracétamol AVANT de dormir.' },
  { start: 'Tout ce qui brille', end: 'n’est pas or', punchline: 'Parfois c’est juste la boule à facettes du dancing municipal.' },
  { start: 'Les absents ont', end: 'toujours tort', punchline: 'Surtout quand il reste des parts de pizza.' },
  { start: 'Un tiens vaut mieux que', end: 'deux tu l’auras', punchline: 'Un verre plein vaut mieux que deux bouteilles fermées.' },
  { start: 'Rira bien', end: 'qui rira le dernier', punchline: 'Surtout sur la dernière question à points doublés.' },
  { start: 'Il n’y a pas de fumée', end: 'sans feu', punchline: 'Surtout quand c’est Jean-Mi qui gère les merguez.' },
  { start: 'Loin des yeux', end: 'loin du cœur', punchline: 'Proche du frigo, proche du bonheur.' },
  { start: 'Qui ne tente rien', end: 'n’a rien', punchline: 'Comme au PMU sur le tiercé du dimanche.' },
  { start: 'La nuit, tous les chats', end: 'sont gris', punchline: 'Et toutes les blagues de beauf paraissent drôles.' },
  { start: 'Après la pluie', end: 'le beau temps', punchline: 'Après le boulot, l’apéro.' },
  { start: 'Aux grands maux', end: 'les grands remèdes', punchline: 'Et aux grandes soifs, les grands verres.' },
  { start: 'C’est en forgeant qu’on devient', end: 'forgeron', punchline: 'Et c’est en buvant qu’on devient buveron ?' },
  { start: 'Il faut battre le fer', end: 'pendant qu’il est chaud', punchline: 'Et manger la raclette avant qu’elle fige.' },
  { start: 'Les paroles s’envolent', end: 'les écrits restent', punchline: 'Surtout les dossiers compromettants dans le groupe WhatsApp.' },
  { start: 'Chat échaudé', end: 'craint l’eau froide', punchline: 'Et tonton brûlé craint le piment antillais.' },
  { start: 'Qui aime bien', end: 'châtie bien', punchline: 'Et qui aime l’apéro sert les verres ras bord.' },
  { start: 'On ne fait pas d’omelette', end: 'sans casser des œufs', punchline: 'Ni de soirée mémorable sans réveiller les voisins.' },
  { start: 'La parole est d’argent', end: 'mais le silence est d’or', punchline: 'Principe rarement respecté après 22 heures.' },
  { start: 'Il ne faut pas mettre la charrue', end: 'avant les bœufs', punchline: 'Ni mettre les glaçons avant l’eau dans le pastis.' },
  { start: 'Qui trop embrasse', end: 'mal étreint', punchline: 'Qui trop mélange finit mal le matin.' },
  { start: 'À bon entendeur', end: 'salut', punchline: 'À bon buveur, santé !' },
  { start: 'Pas de nouvelles', end: 'bonnes nouvelles', punchline: 'Sauf quand c’est le livreur Uber Eats qui a disparu.' },
  { start: 'Tant va la cruche à l’eau', end: 'qu’à la fin elle se casse', punchline: 'Tant va le tonton au comptoir qu’à la fin il chante du Johnny.' },
  { start: 'L’appétit vient', end: 'en mangeant', punchline: 'Et la soif vient en regardant les cacahuètes.' },
  { start: 'Qui vivra', end: 'verra', punchline: 'Qui jouera gagnera.' },
  { start: 'Vouloir', end: 'c’est pouvoir', punchline: 'Mais dormir sur le canapé, c’est plus doux.' },
  { start: 'Faute avouée', end: 'est à moitié pardonnée', punchline: 'Sauf si tu as mangé le dernier morceau de comté.' },
  { start: 'L’union fait', end: 'la force', punchline: 'Et la division fait l’addition du restaurant.' },
  { start: 'Les chiens aboient', end: 'la caravane passe', punchline: 'Et la Renault Kangoo double par la droite.' },
  { start: 'Un clou chasse', end: 'l’autre', punchline: 'Comme un verre chasse le précédent.' },
  { start: 'Il n’y a que les imbéciles', end: 'qui ne changent pas d’avis', punchline: 'La phrase préférée de celui qui voulait rentrer tôt et reste jusqu’à 4h.' },
  { start: 'Mieux vaut tard', end: 'que jamais', punchline: 'Sauf pour la livraison de pizzas froides.' },
  { start: 'Mieux vaut être seul', end: 'que mal accompagné', punchline: 'Sauf pour porter un canapé au 4e sans ascenseur.' },
  { start: 'Tout vient à point', end: 'à qui sait attendre', punchline: 'Sauf les frites quand on a vraiment la dalle.' },
  { start: 'Il ne faut jamais dire', end: 'fontaine je ne boirai pas de ton eau', punchline: 'Ni « ce soir je bois juste un verre d’eau pétillante ».' },
  { start: 'Prudence est mère', end: 'de sûreté', punchline: 'Mais improvisation est mère des meilleures soirées.' },
  { start: 'Charbonnier est maître', end: 'chez lui', punchline: 'Et celui qui tient la pince du barbecue est roi sur sa terrasse.' },
  { start: 'Abondance de biens', end: 'ne nuit pas', punchline: 'Jamais trop de saucisson sur la planche.' },
  { start: 'Tel père', end: 'tel fils', punchline: 'Mêmes blagues nulles à chaque repas de Noël.' },
  { start: 'En avril, ne te découvre pas', end: 'd’un fil', punchline: 'En mai, fais ce qu’il te plaît (et sors les tongs).' },
  { start: 'Noël au balcon', end: 'Pâques au tison', punchline: 'Et barbecue en doudoune entre les deux.' },
  { start: 'Quand le vin est tiré', end: 'il faut le boire', punchline: 'Règle numéro 1 de la table.' },
  { start: 'Il faut garder une poire', end: 'pour la soif', punchline: 'Ou une poire William au congélateur.' },
  { start: 'C’est la goutte d’eau', end: 'qui fait déborder le vase', punchline: 'Ou le verre de trop qui fait chanter Sardou.' },
  { start: 'On ne prête qu’aux', end: 'riches', punchline: 'Mais on emprunte toujours le briquet des pauvres.' },
  { start: 'À cœur vaillant', end: 'rien d’impossible', punchline: 'Même finir la fondue savoyarde à deux.' },
  { start: 'La fortune sourit', end: 'aux audacieux', punchline: 'Ou à celui qui clique au hasard en moins d’une seconde.' },
  { start: 'Qui dort', end: 'dîne', punchline: 'Qui veille grignote le frigo à 3h du matin.' },
  { start: 'Plus on est de fous', end: 'plus on rit', punchline: 'Mais moins il reste de chips au paprika.' },
  { start: 'Rome ne s’est pas faite', end: 'en un jour', punchline: 'Mais la vaisselle peut bien attendre un jour de plus.' },
  { start: 'C’est au pied du mur', end: 'qu’on voit le maçon', punchline: 'Et c’est devant un meuble IKEA qu’on voit le couple.' },
  { start: 'Il n’y a pas de sot métier', end: 'il n’y a que de sottes gens', punchline: 'Et de très bons testeurs de sieste.' },
  { start: 'La faim chasse le loup', end: 'hors du bois', punchline: 'Et chasse l’invité vers la cuisine.' },
  { start: 'Qui va à la chasse', end: 'perd sa place', punchline: 'Valable sur le canapé même pour 30 secondes.' },
  { start: 'À quelque chose', end: 'malheur est bon', punchline: 'Surtout quand ça rapporte une tournée gratuite.' },
  { start: 'L’occasion fait', end: 'le larron', punchline: 'Et la promo au supermarché fait le plein du coffre.' },
  { start: 'Brebis qui bêle', end: 'perd sa goulée', punchline: 'Arrête de parler et mange ta part !' },
  { start: 'On ne change pas', end: 'une équipe qui gagne', punchline: 'Sauf quand tout le monde veut sa revanche.' },
  { start: 'Chat qui dort', end: 'ne prend pas de souris', punchline: 'Joueur qui hésite ne marque pas de bonus vitesse.' },
  { start: 'Il vaut mieux faire envie', end: 'que pitié', punchline: 'Le mantra officiel des vacances au camping.' },
];

const EXTRA_BEAUF_HANDCRAFTED: Array<{
  prompt: string;
  answer: string;
  wrongs: [string, string, string];
  punchline: string;
}> = [
  {
    prompt: 'Comment s’appelle la danse officielle d’un tonton au mariage après trois coupes de champagne ?',
    answer: 'La danse des mains dans les poches avec balancement latéral',
    wrongs: ['Le tango acrobatique', 'Le moonwalk en costume', 'La valse viennoise'],
    punchline: 'Un léger hochement de tête sur les temps pairs suffit pour valider la chorégraphie.',
  },
  {
    prompt: 'Quel accessoire est strictement obligatoire accroché au rétroviseur intérieur d’une vieille Golf tunée ?',
    answer: 'Un sapin magique Sent-Bon vanille ou des dés en peluche',
    wrongs: ['Un mini chandelier cristal', 'Un thermostat numérique', 'Une horloge suisse'],
    punchline: 'Odeur « vanille des îles » mêlée à un subtil parfum de friterie.',
  },
  {
    prompt: 'Quelle réplique sort inévitablement quand on met les pieds dans la mer du Nord à Ostende ?',
    answer: '« Elle est bonne une fois qu’on est dedans ! »',
    wrongs: ['« L’eau est à 28,4 degrés ! »', '« Il manque un peu de sel marin ! »', '« On dirait les Caraïbes ! »'],
    punchline: 'Prononcée en grelottant des lèvres bleues, à deux doigts de l’hypothermie.',
  },
  {
    prompt: 'Que répond Jean-Pierre quand on lui demande s’il veut un verre d’eau plate ?',
    answer: '« De l’eau ? Tu veux me faire rouiller ?! »',
    wrongs: ['« Oui avec plaisir, deux glaçons ! »', '« Uniquement de l’eau de source alpine ! »', '« Non merci, je suis au régime hydrique ! »'],
    punchline: '« Les poissons font des trucs dedans ! » est également accepté par le jury.',
  },
  {
    prompt: 'Quel superpouvoir acquiert instantanément un homme dès qu’on lui met une pince à barbecue dans la main ?',
    answer: 'Il la fait claquer trois fois dans le vide pour vérifier qu’elle marche',
    wrongs: ['Il devient chef étoilé', 'Il sait calculer le temps de cuisson exact', 'Il range la cuisine immédiatement'],
    punchline: 'Clic-clac-clac : test mécanique indispensable avant de toucher la moindre brochette.',
  },
  {
    prompt: 'À la caisse du Colruyt ou du Delhaize, si un article ne passe pas au scanner, quelle blague géniale faut-il absolument faire ?',
    answer: '« Ah ben si y’a pas de prix, c’est que c’est gratuit ! »',
    wrongs: ['« Gardez la monnaie ! »', '« Vous prenez les anciens francs belges ? »', '« C’est sûrement une contrefaçon ! »'],
    punchline: 'Le caissier l’a entendue 47 fois aujourd’hui, mais il sourit par politesse.',
  },
  {
    prompt: 'Que répond-on à quelqu’un qui se plaint d’avoir mal quelque part ?',
    answer: '« C’est la vieillesse mon fieu ! » (même s’il a 24 ans)',
    wrongs: ['« Va voir un spécialiste ! »', '« Bois une tisane à la camomille ! »', '« Tu devrais faire du yoga ! »'],
    punchline: 'Suivi de : « Attends de voir quand tu auras mon âge ! »',
  },
  {
    prompt: 'Quel est le plat officiel du retour de vacances quand le frigo est complètement vide ?',
    answer: 'Des pâtes au beurre-gruyère ou un bon vieux sandwich à l’américain',
    wrongs: ['Le homard thermidor', 'Le risotto aux truffes blanches', 'La bouillabaisse maison'],
    punchline: 'Et ça reste honnêtement l’un des meilleurs repas de l’année.',
  },
  {
    prompt: 'Quand un avion atterrit sans encombre à Charleroi après un vol low-cost, que font inexplicablement certains passagers ?',
    answer: 'Ils applaudissent très fort le pilote',
    wrongs: ['Ils chantent la Brabançonne', 'Ils font la ola', 'Ils klaxonnent'],
    punchline: 'Bravo Michel, tu as réussi à poser l’avion sur la piste prévue, quel exploit !',
  },
  {
    prompt: 'Quelle phrase prononce le père de famille dès qu’on croise une Ferrari sur la E411 ?',
    answer: '« Sympa, mais pour faire les courses au Colruyt c’est pas pratique ! »',
    wrongs: ['« J’achète la même demain ! »', '« Ça consomme moins qu’un scooter ! »', '« C’est sûrement une voiture de location ! »'],
    punchline: '« Et puis avec les nids-de-poule wallons, tu la casses direct ! »',
  },
  {
    prompt: 'Que dit-on obligatoirement en ouvrant la porte d’un endroit où il fait très froid l’hiver ?',
    answer: '« Ferme la porte, on chauffe pas la rue ! »',
    wrongs: ['« Laisse aérer, ça rafraîchit ! »', '« Bienvenue en Sibérie ! »', '« Tu veux un courant d’air ? »'],
    punchline: 'Suivi de près par « C’est pas le Palais royal ici ! » quand une lumière reste allumée.',
  },
  {
    prompt: 'Quelle remarque profonde lâche-t-on quand on voit quelqu’un travailler dur dans le jardin ?',
    answer: '« Tu cherches du pétrole ? »',
    wrongs: ['« Bon courage pour la récolte ! »', '« Tu fais de la botanique ? »', '« C’est très écologique ! »'],
    punchline: 'Ou « Si tu t’ennuies, j’ai le même boulot chez moi ! » — double combo fatal.',
  },
  {
    prompt: 'Quelle phrase prononce-t-on le 22 décembre pour montrer qu’on maîtrise l’astronomie ?',
    answer: '« Ça y est, les jours rallongent d’une minute ! »',
    wrongs: ['« Le soleil tourne plus vite ! »', '« C’est la pleine lune d’équinoxe ! »', '« Bientôt les grandes vacances ! »'],
    punchline: 'À la Sainte-Luce, les jours avancent d’un saut de puce !',
  },
  {
    prompt: 'Que répond un vrai connaisseur quand on lui demande son avis sur un vin à 3,50 € au supermarché ?',
    answer: '« Il a du retour… faut le laisser respirer ! »',
    wrongs: ['« Notes subtiles de cassis sauvage ! »', '« C’est un grand cru classé ! »', '« Il manque de tanins boisés ! »'],
    punchline: 'Ou la version honnête : « Ça glisse tout seul, c’est du petit lait ! »',
  },
  {
    prompt: 'Quel son sort automatiquement de la bouche d’un adulte de plus de 35 ans quand il s’assoit dans un fauteuil profond ?',
    answer: 'Un long « Aaaahhh... » ou « Oh hisse »',
    wrongs: ['Rien du tout', 'Un sifflement joyeux', 'Une note aiguë'],
    punchline: 'Idem au moment de se relever : un petit « Hop là » est obligatoire.',
  },
  {
    prompt: 'Que dit quelqu’un qui regarde la pluie tomber derrière la fenêtre un dimanche après-midi ?',
    answer: '« Au moins on n’aura pas à arroser la pelouse ! »',
    wrongs: ['« Quelle belle humidité atmosphérique ! »', '« Sortons courir un marathon ! »', '« Parfait pour laver la voiture ! »'],
    punchline: 'Ou « Ça va faire sortir les escargots et les champignons ! »',
  },
  {
    prompt: 'Quelle règle sacrée régit les tongs et sandales pendant les vacances d’été ?',
    answer: 'Les traces de bronzage en triangle sur le pied sont une médaille d’honneur',
    wrongs: ['Il faut mettre du cirage dessus', 'On les porte uniquement à l’intérieur', 'On change de paire chaque heure'],
    punchline: 'Le bronzage « marcel + sandales » reste le look de plage le plus redoutable.',
  },
  {
    prompt: 'Que dit Tonton quand il goûte une sauce pimentée qui lui arrache littéralement la gorge ?',
    answer: '« Elle pique un peu, mais elle est bonne ! » (les yeux pleins de larmes)',
    wrongs: ['« Appelez les pompiers ! »', '« C’est beaucoup trop doux ! »', '« Je n’aime pas les épices ! »'],
    punchline: 'Personne n’avoue jamais devant la table que ça brûle vraiment.',
  },
  {
    prompt: 'Quelle phrase prononce celui qui se trompe de route sans GPS ?',
    answer: '« Je connais un raccourci ! »',
    wrongs: ['« J’ai raté la sortie ! »', '« Demandons à quelqu’un ! »', '« Faisons demi-tour tout de suite ! »'],
    punchline: 'Le raccourci rallonge systématiquement le trajet de 25 minutes à travers trois sens interdits.',
  },
  {
    prompt: 'Que crie-t-on au bar quand quelqu’un arrive enfin avec la tournée de verres ?',
    answer: '« Ah ben voilà quelqu’un de sérieux ! »',
    wrongs: ['« C’est beaucoup trop tôt ! »', '« Remballez tout ! »', '« On avait commandé du lait ! »'],
    punchline: 'Accompagné d’un « À la tienne Étienne ! » bien senti.',
  },
];

// Terroir cheeses, dishes, wines, drinks (~65 entries -> ~130+ questions)
const CHEESES = [
  { name: 'le Fromage de Herve AOP', region: 'Pays de Herve (Province de Liège)', milk: 'lait de vache' },
  { name: 'le Fromage d’Orval', region: 'Gaume (Province de Luxembourg)', milk: 'lait de vache' },
  { name: 'le Maredsous', region: 'Vallée de la Molignée (Namur)', milk: 'lait de vache' },
  { name: 'le Chimay (À la Bière)', region: 'Chimay (Hainaut)', milk: 'lait de vache' },
  { name: 'le Passendale', region: 'Flandre-Occidentale', milk: 'lait de vache' },
  { name: 'le Brugge Blomme / Oud Brugge', region: 'Bruges (Flandre-Occidentale)', milk: 'lait de vache' },
  { name: 'la Boulette de Nivelles', region: 'Nivelles (Brabant wallon)', milk: 'lait de vache' },
  { name: 'le Roquefort', region: 'Aveyron (France)', milk: 'lait de brebis' },
  { name: 'le Camembert', region: 'Normandie (France)', milk: 'lait de vache' },
  { name: 'le Comté', region: 'Franche-Comté (France)', milk: 'lait de vache cru' },
  { name: 'l’Ossau-Iraty', region: 'Pays basque et Béarn', milk: 'lait de brebis' },
  { name: 'le Rocamadour', region: 'Lot (Quercy)', milk: 'lait de chèvre' },
  { name: 'le Crottin de Chavignol', region: 'Centre-Val de Loire', milk: 'lait de chèvre' },
  { name: 'le Brocciu', region: 'Corse', milk: 'lactosérum de brebis ou chèvre' },
  { name: 'le Gouda', region: 'Hollande-Méridionale (Pays-Bas)', milk: 'lait de vache' },
  { name: 'le Manchego', region: 'Castille-La Manche (Espagne)', milk: 'lait de brebis' },
  { name: 'la Feta AOP', region: 'Grèce', milk: 'lait de brebis et chèvre' },
  { name: 'le Parmigiano Reggiano', region: 'Émilie-Romagne (Italie)', milk: 'lait de vache' },
  { name: 'la Mozzarella di Bufala', region: 'Campanie (Italie)', milk: 'lait de bufflonne' },
  { name: 'le Gruyère AOP', region: 'Fribourg (Suisse)', milk: 'lait de vache cru' },
];

const DISHES_TERROIR = [
  { dish: 'la bouillabaisse', origin: 'Marseille / Provence', note: 'Soupe de poissons de roche servie avec rouille et croûtons.' },
  { dish: 'la choucroute garnie', origin: 'Alsace', note: 'Chou fermenté accompagné de saucisses, palette et pommes de terre.' },
  { dish: 'le cassoulet', origin: 'Sud-Ouest (Toulouse, Castelnaudary, Carcassonne)', note: 'Haricots blancs, confit de canard et saucisse de Toulouse.' },
  { dish: 'la quiche lorraine', origin: 'Lorraine', note: 'Lardons, œufs et crème fraîche — sans fromage dans la recette traditionnelle !' },
  { dish: 'le bœuf bourguignon', origin: 'Bourgogne', note: 'Mijoté au vin rouge de Bourgogne avec lardons et champignons.' },
  { dish: 'la galette-saucisse', origin: 'Bretagne (Rennes)', note: 'Le hot-dog breton par excellence autour du Roazhon Park !' },
  { dish: 'le kouign-amann', origin: 'Bretagne (Douarnenez)', note: 'Littéralement « gâteau au beurre » en breton : pâte à pain, beurre et sucre.' },
  { dish: 'la carbonade flamande', origin: 'Nord / Flandres', note: 'Bœuf mijoté à la bière brune et au pain d’épices.' },
  { dish: 'l’aligot', origin: 'Aubrac (Aveyron / Cantal / Lozère)', note: 'Purée de pommes de terre filante à la tome fraîche.' },
  { dish: 'la quenelle de brochet sauce Nantua', origin: 'Lyon / Bugey', note: 'Un monument de la gastronomie lyonnaise.' },
  { dish: 'la socca', origin: 'Nice', note: 'Galette croustillante de farine de pois chiche cuite au feu de bois.' },
  { dish: 'la pissaladière', origin: 'Nice / Provence', note: 'Oignons confits, anchois et olives noires de Nice.' },
  { dish: 'le welsh', origin: 'Nord-Pas-de-Calais', note: 'Pain imbibé de bière, jambon, cheddar fondu et œuf : léger pour le soir.' },
  { dish: 'le poulet basquaise', origin: 'Pays basque', note: 'Mijoté aux poivrons, tomates et piment d’Espelette.' },
  { dish: 'la fondue savoyarde', origin: 'Savoie', note: 'Comté, Beaufort et Emmental de Savoie fondus au vin blanc.' },
  { dish: 'les rillettes du Mans', origin: 'Sarthe (Le Mans)', note: 'Viande de porc confite lentement dans sa graisse.' },
  { dish: 'le far breton', origin: 'Bretagne', note: 'Flan épais souvent garni de pruneaux.' },
  { dish: 'les calissons', origin: 'Aix-en-Provence', note: 'Confiserie d’amandes broyées et de melon confit.' },
  { dish: 'les cannelés', origin: 'Bordeaux', note: 'Parfumés au rhum et à la vanille.' },
  { dish: 'les madeleines', origin: 'Commercy (Lorraine)', note: 'Célèbres grâce à leur bosse et à Marcel Proust !' },
  { dish: 'la garbure', origin: 'Béarn / Gascogne', note: 'Soupe épaisse au chou, légumes et confit.' },
  { dish: 'l’andouillette AAAAA', origin: 'Troyes / Lyon', note: 'Association Amicale des Amateurs d’Andouillette Authentique !' },
  { dish: 'le potjevleesch', origin: 'Flandres (Nord)', note: 'Terrine froide de quatre viandes blanches en gelée vinaigrée.' },
  { dish: 'la tarte Tatin', origin: 'Sologne (Lamotte-Beuvron)', note: 'Tarte aux pommes renversée créée par les sœurs Tatin.' },
  { dish: 'le magret de canard', origin: 'Sud-Ouest', note: 'Inventé par le chef André Daguin dans le Gers dans les années 1950.' },
];

const DRINKS_COCKTAILS = [
  { drink: 'le Mojito', ingredients: 'Rhum blanc, menthe fraîche, citron vert, sucre et eau gazeuse', origin: 'Cuba' },
  { drink: 'la Piña Colada', ingredients: 'Rhum, jus d’ananas et crème de coco', origin: 'Porto Rico' },
  { drink: 'la Margarita', ingredients: 'Tequila, triple sec (Cointreau) et jus de citron vert', origin: 'Mexique' },
  { drink: 'le Cosmopolitan', ingredients: 'Vodka, triple sec, jus de cranberry et citron vert', origin: 'États-Unis' },
  { drink: 'la Caïpirinha', ingredients: 'Cachaça, citron vert écrasé et sucre de canne', origin: 'Brésil' },
  { drink: 'le Moscow Mule', ingredients: 'Vodka, ginger beer et citron vert dans un mug en cuivre', origin: 'États-Unis' },
  { drink: 'le Bloody Mary', ingredients: 'Vodka, jus de tomate, Tabasco, sel de céleri et Worcestershire', origin: 'Paris (Harry’s Bar)' },
  { drink: 'le Negroni', ingredients: 'Gin, Campari et vermouth rouge', origin: 'Italie (Florence)' },
  { drink: 'le Daïquiri', ingredients: 'Rhum blanc, jus de citron vert et sucre', origin: 'Cuba' },
  { drink: 'le Gin Tonic', ingredients: 'Gin et eau tonique (Schweppes / tonic)', origin: 'Inde britannique' },
  { drink: 'le Ti-Punch', ingredients: 'Rhum agricole blanc, sucre de canne et zeste de citron vert', origin: 'Antilles françaises' },
  { drink: 'le Kir Royal', ingredients: 'Champagne et crème de cassis', origin: 'Bourgogne' },
  { drink: 'le Perroquet', ingredients: 'Pastis et sirop de menthe verte', origin: 'Sud de la France' },
  { drink: 'la Tomate (au bar)', ingredients: 'Pastis et sirop de grenadine', origin: 'France' },
  { drink: 'la Mauresque', ingredients: 'Pastis et sirop d’orgeat', origin: 'Provence' },
];

export function generateBeaufAndAperoQuestions(): Question[] {
  const out: Question[] = [];

  // 1. Proverb completions -> 70 questions in 'beauf'
  const allEndings = PROVERB_COMPLETIONS.map((p) => p.end);
  PROVERB_COMPLETIONS.forEach((p, idx) => {
    const wrongEnds = seededPick(
      allEndings.filter((e) => e !== p.end),
      `prov-${idx}`,
      3
    );
    out.push({
      id: `gen-prov-${idx}`,
      category: 'beauf',
      prompt: `Complétez ce célèbre dicton ou proverbe de comptoir : « ${p.start}... »`,
      options: [p.end, wrongEnds[0], wrongEnds[1], wrongEnds[2]],
      correctIndex: 0,
      punchline: p.punchline,
    });
  });

  // 2. Extra Beauf handcrafted -> 20 questions in 'beauf'
  EXTRA_BEAUF_HANDCRAFTED.forEach((item, idx) => {
    out.push({
      id: `gen-beauf-extra-${idx}`,
      category: 'beauf',
      prompt: item.prompt,
      options: [item.answer, item.wrongs[0], item.wrongs[1], item.wrongs[2]],
      correctIndex: 0,
      punchline: item.punchline,
    });
  });

  // 3. Cheeses -> region & milk (40 questions in 'apero')
  const allRegions = Array.from(new Set(CHEESES.map((c) => c.region)));
  for (const ch of CHEESES) {
    const wrongRegs = seededPick(
      allRegions.filter((r) => r !== ch.region),
      `chr-${ch.name}`,
      3
    );
    out.push({
      id: `gen-cheese-reg-${ch.name}`,
      category: 'apero',
      prompt: `De quelle région ou zone historique est originaire ${ch.name} ?`,
      options: [ch.region, wrongRegs[0], wrongRegs[1], wrongRegs[2]],
      correctIndex: 0,
      punchline: `${ch.name} vient de : ${ch.region} (${ch.milk}).`,
    });

    const milks = ['lait de vache', 'lait de brebis', 'lait de chèvre', 'lait de bufflonne'].filter(
      (m) => !ch.milk.includes(m.replace('lait de ', ''))
    );
    const wrongMilks = seededPick(milks, `chm-${ch.name}`, 3);
    out.push({
      id: `gen-cheese-milk-${ch.name}`,
      category: 'apero',
      prompt: `Avec quel lait fabrique-t-on traditionnellement ${ch.name} ?`,
      options: [ch.milk, wrongMilks[0], wrongMilks[1], wrongMilks[2]],
      correctIndex: 0,
      punchline: `${ch.name} est fabriqué avec du ${ch.milk}.`,
    });
  }

  // 4. Terroir dishes -> origin (25 questions in 'apero')
  const dishOrigins = Array.from(new Set(DISHES_TERROIR.map((d) => d.origin)));
  for (const d of DISHES_TERROIR) {
    const wrongOrig = seededPick(
      dishOrigins.filter((o) => o !== d.origin),
      `do-${d.dish}`,
      3
    );
    out.push({
      id: `gen-dish-${d.dish}`,
      category: 'apero',
      prompt: `De quelle ville ou région est originaire cette spécialité : ${d.dish} ?`,
      options: [d.origin, wrongOrig[0], wrongOrig[1], wrongOrig[2]],
      correctIndex: 0,
      punchline: `${d.dish} (${d.origin}) : ${d.note}`,
    });
  }

  // 5. Drinks & Cocktails -> ingredients (15 questions in 'apero')
  for (const dr of DRINKS_COCKTAILS) {
    const others = DRINKS_COCKTAILS.filter((x) => x.drink !== dr.drink);
    const wrongIng = seededPick(others, `dr-${dr.drink}`, 3).map((x) => x.ingredients);
    out.push({
      id: `gen-drink-${dr.drink}`,
      category: 'apero',
      prompt: `Que contient un véritable « ${dr.drink.replace(/^(le |la |l’)/, '')} » ?`,
      options: [dr.ingredients, wrongIng[0], wrongIng[1], wrongIng[2]],
      correctIndex: 0,
      punchline: `${dr.drink} (${dr.origin}) : ${dr.ingredients}.`,
    });
  }

  return out;
}
