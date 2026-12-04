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

interface CountryEntry {
  name: string;
  ofName: string;
  capital: string;
  continent: string;
  currency: string;
}

const COUNTRIES: CountryEntry[] = [
  { name: 'Belgique', ofName: 'de la Belgique', capital: 'Bruxelles', continent: 'Europe', currency: 'Euro (€)' },
  { name: 'France', ofName: 'de la France', capital: 'Paris', continent: 'Europe', currency: 'Euro (€)' },
  { name: 'Pays-Bas', ofName: 'des Pays-Bas', capital: 'Amsterdam', continent: 'Europe', currency: 'Euro (€)' },
  { name: 'Luxembourg', ofName: 'du Luxembourg', capital: 'Luxembourg', continent: 'Europe', currency: 'Euro (€)' },
  { name: 'Allemagne', ofName: 'de l’Allemagne', capital: 'Berlin', continent: 'Europe', currency: 'Euro (€)' },
  { name: 'Espagne', ofName: 'de l’Espagne', capital: 'Madrid', continent: 'Europe', currency: 'Euro (€)' },
  { name: 'Portugal', ofName: 'du Portugal', capital: 'Lisbonne', continent: 'Europe', currency: 'Euro (€)' },
  { name: 'Italie', ofName: 'de l’Italie', capital: 'Rome', continent: 'Europe', currency: 'Euro (€)' },
  { name: 'Suisse', ofName: 'de la Suisse', capital: 'Berne', continent: 'Europe', currency: 'Franc suisse (CHF)' },
  { name: 'Royaume-Uni', ofName: 'du Royaume-Uni', capital: 'Londres', continent: 'Europe', currency: 'Livre sterling (£)' },
  { name: 'Irlande', ofName: 'de l’Irlande', capital: 'Dublin', continent: 'Europe', currency: 'Euro (€)' },
  { name: 'Autriche', ofName: 'de l’Autriche', capital: 'Vienne', continent: 'Europe', currency: 'Euro (€)' },
  { name: 'Pologne', ofName: 'de la Pologne', capital: 'Varsovie', continent: 'Europe', currency: 'Zloty (PLN)' },
  { name: 'République tchèque', ofName: 'de la République tchèque', capital: 'Prague', continent: 'Europe', currency: 'Couronne tchèque' },
  { name: 'Hongrie', ofName: 'de la Hongrie', capital: 'Budapest', continent: 'Europe', currency: 'Forint hongrois' },
  { name: 'Grèce', ofName: 'de la Grèce', capital: 'Athènes', continent: 'Europe', currency: 'Euro (€)' },
  { name: 'Suède', ofName: 'de la Suède', capital: 'Stockholm', continent: 'Europe', currency: 'Couronne suédoise' },
  { name: 'Norvège', ofName: 'de la Norvège', capital: 'Oslo', continent: 'Europe', currency: 'Couronne norvégienne' },
  { name: 'Danemark', ofName: 'du Danemark', capital: 'Copenhague', continent: 'Europe', currency: 'Couronne danoise' },
  { name: 'Finlande', ofName: 'de la Finlande', capital: 'Helsinki', continent: 'Europe', currency: 'Euro (€)' },
  { name: 'Islande', ofName: 'de l’Islande', capital: 'Reykjavik', continent: 'Europe', currency: 'Couronne islandaise' },
  { name: 'Roumanie', ofName: 'de la Roumanie', capital: 'Bucarest', continent: 'Europe', currency: 'Leu roumain' },
  { name: 'Bulgarie', ofName: 'de la Bulgarie', capital: 'Sofia', continent: 'Europe', currency: 'Lev bulgare' },
  { name: 'Croatie', ofName: 'de la Croatie', capital: 'Zagreb', continent: 'Europe', currency: 'Euro (€)' },
  { name: 'Serbie', ofName: 'de la Serbie', capital: 'Belgrade', continent: 'Europe', currency: 'Dinar serbe' },
  { name: 'Slovénie', ofName: 'de la Slovénie', capital: 'Ljubljana', continent: 'Europe', currency: 'Euro (€)' },
  { name: 'Slovaquie', ofName: 'de la Slovaquie', capital: 'Bratislava', continent: 'Europe', currency: 'Euro (€)' },
  { name: 'Ukraine', ofName: 'de l’Ukraine', capital: 'Kiev', continent: 'Europe', currency: 'Hryvnia' },
  { name: 'Estonie', ofName: 'de l’Estonie', capital: 'Tallinn', continent: 'Europe', currency: 'Euro (€)' },
  { name: 'Lettonie', ofName: 'de la Lettonie', capital: 'Riga', continent: 'Europe', currency: 'Euro (€)' },
  { name: 'Lituanie', ofName: 'de la Lituanie', capital: 'Vilnius', continent: 'Europe', currency: 'Euro (€)' },
  { name: 'Malte', ofName: 'de Malte', capital: 'La Valette', continent: 'Europe', currency: 'Euro (€)' },
  { name: 'Chypre', ofName: 'de Chypre', capital: 'Nicosie', continent: 'Europe', currency: 'Euro (€)' },
  { name: 'Albanie', ofName: 'de l’Albanie', capital: 'Tirana', continent: 'Europe', currency: 'Lek albanais' },
  { name: 'Bosnie-Herzégovine', ofName: 'de la Bosnie-Herzégovine', capital: 'Sarajevo', continent: 'Europe', currency: 'Mark convertible' },
  { name: 'Monténégro', ofName: 'du Monténégro', capital: 'Podgorica', continent: 'Europe', currency: 'Euro (€)' },
  { name: 'Macédoine du Nord', ofName: 'de la Macédoine du Nord', capital: 'Skopje', continent: 'Europe', currency: 'Denar macédonien' },
  { name: 'Moldavie', ofName: 'de la Moldavie', capital: 'Chisinau', continent: 'Europe', currency: 'Leu moldave' },
  { name: 'Biélorussie', ofName: 'de la Biélorussie', capital: 'Minsk', continent: 'Europe', currency: 'Rouble biélorusse' },
  { name: 'États-Unis', ofName: 'des États-Unis', capital: 'Washington', continent: 'Amériques', currency: 'Dollar américain ($)' },
  { name: 'Canada', ofName: 'du Canada', capital: 'Ottawa', continent: 'Amériques', currency: 'Dollar canadien' },
  { name: 'Mexique', ofName: 'du Mexique', capital: 'Mexico', continent: 'Amériques', currency: 'Peso mexicain' },
  { name: 'Brésil', ofName: 'du Brésil', capital: 'Brasilia', continent: 'Amériques', currency: 'Real brésilien' },
  { name: 'Argentine', ofName: 'de l’Argentine', capital: 'Buenos Aires', continent: 'Amériques', currency: 'Peso argentin' },
  { name: 'Chili', ofName: 'du Chili', capital: 'Santiago', continent: 'Amériques', currency: 'Peso chilien' },
  { name: 'Colombie', ofName: 'de la Colombie', capital: 'Bogota', continent: 'Amériques', currency: 'Peso colombien' },
  { name: 'Pérou', ofName: 'du Pérou', capital: 'Lima', continent: 'Amériques', currency: 'Sol péruvien' },
  { name: 'Uruguay', ofName: 'de l’Uruguay', capital: 'Montevideo', continent: 'Amériques', currency: 'Peso uruguayen' },
  { name: 'Paraguay', ofName: 'du Paraguay', capital: 'Asuncion', continent: 'Amériques', currency: 'Guarani' },
  { name: 'Équateur', ofName: 'de l’Équateur', capital: 'Quito', continent: 'Amériques', currency: 'Dollar américain ($)' },
  { name: 'Bolivie', ofName: 'de la Bolivie', capital: 'Sucre', continent: 'Amériques', currency: 'Boliviano' },
  { name: 'Venezuela', ofName: 'du Venezuela', capital: 'Caracas', continent: 'Amériques', currency: 'Bolivar' },
  { name: 'Cuba', ofName: 'de Cuba', capital: 'La Havane', continent: 'Amériques', currency: 'Peso cubain' },
  { name: 'Jamaïque', ofName: 'de la Jamaïque', capital: 'Kingston', continent: 'Amériques', currency: 'Dollar jamaïcain' },
  { name: 'Costa Rica', ofName: 'du Costa Rica', capital: 'San José', continent: 'Amériques', currency: 'Colon costaricien' },
  { name: 'Panama', ofName: 'du Panama', capital: 'Panama', continent: 'Amériques', currency: 'Balboa / Dollar US' },
  { name: 'République dominicaine', ofName: 'de la République dominicaine', capital: 'Saint-Domingue', continent: 'Amériques', currency: 'Peso dominicain' },
  { name: 'Maroc', ofName: 'du Maroc', capital: 'Rabat', continent: 'Afrique', currency: 'Dirham marocain' },
  { name: 'Algérie', ofName: 'de l’Algérie', capital: 'Alger', continent: 'Afrique', currency: 'Dinar algérien' },
  { name: 'Tunisie', ofName: 'de la Tunisie', capital: 'Tunis', continent: 'Afrique', currency: 'Dinar tunisien' },
  { name: 'Égypte', ofName: 'de l’Égypte', capital: 'Le Caire', continent: 'Afrique', currency: 'Livre égyptienne' },
  { name: 'Sénégal', ofName: 'du Sénégal', capital: 'Dakar', continent: 'Afrique', currency: 'Franc CFA' },
  { name: 'Côte d’Ivoire', ofName: 'de la Côte d’Ivoire', capital: 'Yamoussoukro', continent: 'Afrique', currency: 'Franc CFA' },
  { name: 'Cameroun', ofName: 'du Cameroun', capital: 'Yaoundé', continent: 'Afrique', currency: 'Franc CFA' },
  { name: 'Kenya', ofName: 'du Kenya', capital: 'Nairobi', continent: 'Afrique', currency: 'Shilling kényan' },
  { name: 'Nigeria', ofName: 'du Nigeria', capital: 'Abuja', continent: 'Afrique', currency: 'Naira' },
  { name: 'Éthiopie', ofName: 'de l’Éthiopie', capital: 'Addis-Abeba', continent: 'Afrique', currency: 'Birr éthiopien' },
  { name: 'Ghana', ofName: 'du Ghana', capital: 'Accra', continent: 'Afrique', currency: 'Cedi ghanéen' },
  { name: 'Madagascar', ofName: 'de Madagascar', capital: 'Antananarivo', continent: 'Afrique', currency: 'Ariary' },
  { name: 'Mali', ofName: 'du Mali', capital: 'Bamako', continent: 'Afrique', currency: 'Franc CFA' },
  { name: 'Tanzanie', ofName: 'de la Tanzanie', capital: 'Dodoma', continent: 'Afrique', currency: 'Shilling tanzanien' },
  { name: 'Namibie', ofName: 'de la Namibie', capital: 'Windhoek', continent: 'Afrique', currency: 'Dollar namibien' },
  { name: 'Botswana', ofName: 'du Botswana', capital: 'Gaborone', continent: 'Afrique', currency: 'Pula' },
  { name: 'Rwanda', ofName: 'du Rwanda', capital: 'Kigali', continent: 'Afrique', currency: 'Franc rwandais' },
  { name: 'République démocratique du Congo', ofName: 'de la RD Congo', capital: 'Kinshasa', continent: 'Afrique', currency: 'Franc congolais' },
  { name: 'Japon', ofName: 'du Japon', capital: 'Tokyo', continent: 'Asie', currency: 'Yen (¥)' },
  { name: 'Chine', ofName: 'de la Chine', capital: 'Pékin', continent: 'Asie', currency: 'Yuan (Renminbi)' },
  { name: 'Corée du Sud', ofName: 'de la Corée du Sud', capital: 'Séoul', continent: 'Asie', currency: 'Won sud-coréen' },
  { name: 'Inde', ofName: 'de l’Inde', capital: 'New Delhi', continent: 'Asie', currency: 'Roupie indienne' },
  { name: 'Thaïlande', ofName: 'de la Thaïlande', capital: 'Bangkok', continent: 'Asie', currency: 'Baht thaïlandais' },
  { name: 'Vietnam', ofName: 'du Vietnam', capital: 'Hanoï', continent: 'Asie', currency: 'Dong vietnamien' },
  { name: 'Indonésie', ofName: 'de l’Indonésie', capital: 'Jakarta', continent: 'Asie', currency: 'Roupie indonésienne' },
  { name: 'Malaisie', ofName: 'de la Malaisie', capital: 'Kuala Lumpur', continent: 'Asie', currency: 'Ringgit' },
  { name: 'Philippines', ofName: 'des Philippines', capital: 'Manille', continent: 'Asie', currency: 'Peso philippin' },
  { name: 'Singapour', ofName: 'de Singapour', capital: 'Singapour', continent: 'Asie', currency: 'Dollar de Singapour' },
  { name: 'Turquie', ofName: 'de la Turquie', capital: 'Ankara', continent: 'Asie', currency: 'Livre turque' },
  { name: 'Arabie saoudite', ofName: 'de l’Arabie saoudite', capital: 'Riyad', continent: 'Asie', currency: 'Riyal saoudien' },
  { name: 'Émirats arabes unis', ofName: 'des Émirats arabes unis', capital: 'Abou Dabi', continent: 'Asie', currency: 'Dirham des EAU' },
  { name: 'Qatar', ofName: 'du Qatar', capital: 'Doha', continent: 'Asie', currency: 'Riyal qatarien' },
  { name: 'Jordanie', ofName: 'de la Jordanie', capital: 'Amman', continent: 'Asie', currency: 'Dinar jordanien' },
  { name: 'Liban', ofName: 'du Liban', capital: 'Beyrouth', continent: 'Asie', currency: 'Livre libanaise' },
  { name: 'Kazakhstan', ofName: 'du Kazakhstan', capital: 'Astana', continent: 'Asie', currency: 'Tenge' },
  { name: 'Ouzbékistan', ofName: 'de l’Ouzbékistan', capital: 'Tachkent', continent: 'Asie', currency: 'Sum ouzbek' },
  { name: 'Népal', ofName: 'du Népal', capital: 'Katmandou', continent: 'Asie', currency: 'Roupie népalaise' },
  { name: 'Cambodge', ofName: 'du Cambodge', capital: 'Phnom Penh', continent: 'Asie', currency: 'Riel cambodgien' },
  { name: 'Laos', ofName: 'du Laos', capital: 'Vientiane', continent: 'Asie', currency: 'Kip' },
  { name: 'Mongolie', ofName: 'de la Mongolie', capital: 'Oulan-Bator', continent: 'Asie', currency: 'Tugrik' },
  { name: 'Sri Lanka', ofName: 'du Sri Lanka', capital: 'Sri Jayawardenapura Kotte', continent: 'Asie', currency: 'Roupie srilankaise' },
  { name: 'Pakistan', ofName: 'du Pakistan', capital: 'Islamabad', continent: 'Asie', currency: 'Roupie pakistanaise' },
  { name: 'Iran', ofName: 'de l’Iran', capital: 'Téhéran', continent: 'Asie', currency: 'Rial iranien' },
  { name: 'Irak', ofName: 'de l’Irak', capital: 'Bagdad', continent: 'Asie', currency: 'Dinar irakien' },
  { name: 'Australie', ofName: 'de l’Australie', capital: 'Canberra', continent: 'Océanie', currency: 'Dollar australien' },
  { name: 'Nouvelle-Zélande', ofName: 'de la Nouvelle-Zélande', capital: 'Wellington', continent: 'Océanie', currency: 'Dollar néo-zélandais' },
  { name: 'Fidji', ofName: 'des Fidji', capital: 'Suva', continent: 'Océanie', currency: 'Dollar fidjien' },
];

export function generateGeoFranceWorldQuestions(): Question[] {
  const out: Question[] = [];
  const uniqueCurrencies = Array.from(new Set(COUNTRIES.map((c) => c.currency)));

  for (const c of COUNTRIES) {
    const others = COUNTRIES.filter((x) => x.name !== c.name);
    const sameContinentOthers = others.filter((x) => x.continent === c.continent);
    const distractorPool = sameContinentOthers.length >= 3 ? sameContinentOthers : others;

    // 1. Country -> Capital
    if (c.name !== c.capital) {
      const wrongCaps = seededPick(distractorPool, `cc-${c.name}`, 3).map((x) => x.capital);
      out.push({
        id: `gen-cap-of-${c.name}`,
        category: 'culture_g',
        prompt: `Quelle est la capitale officielle ${c.ofName} ?`,
        options: [c.capital, wrongCaps[0], wrongCaps[1], wrongCaps[2]],
        correctIndex: 0,
        punchline: `${c.capital} est la capitale ${c.ofName} (${c.continent}).`,
      });

      // 2. Capital -> Country
      const wrongCountries = seededPick(distractorPool, `co-${c.name}`, 3).map((x) => x.name);
      out.push({
        id: `gen-country-of-${c.name}`,
        category: 'culture_g',
        prompt: `De quel pays la ville de ${c.capital} est-elle la capitale ?`,
        options: [c.name, wrongCountries[0], wrongCountries[1], wrongCountries[2]],
        correctIndex: 0,
        punchline: `${c.capital} est la capitale ${c.ofName} !`,
      });
    }

    // 3. Country -> Continent
    if (!['Turquie', 'Égypte', 'Panama'].includes(c.name)) {
      const continents = ['Europe', 'Amériques', 'Afrique', 'Asie', 'Océanie'].filter(
        (cont) => cont !== c.continent
      );
      const wrongConts = seededPick(continents, `cont-${c.name}`, 3);
      out.push({
        id: `gen-cont-${c.name}`,
        category: 'culture_g',
        prompt: `Sur quel continent se situe ${c.name === 'États-Unis' || c.name === 'Pays-Bas' || c.name === 'Philippines' || c.name === 'Émirats arabes unis' || c.name === 'Fidji' ? 'le pays des ' + c.name : c.name} ?`,
        options: [c.continent, wrongConts[0], wrongConts[1], wrongConts[2]],
        correctIndex: 0,
        punchline: `${c.name} se trouve en ${c.continent} (capitale : ${c.capital}).`,
      });
    }

    // 4. Country -> Currency (for non-Euro or iconic Euro checks)
    const wrongCurs = seededPick(
      uniqueCurrencies.filter((cur) => cur !== c.currency),
      `cur-${c.name}`,
      3
    );
    out.push({
      id: `gen-curr-${c.name}`,
      category: 'culture_g',
      prompt: `Quelle est la monnaie officielle ${c.ofName} ?`,
      options: [c.currency, wrongCurs[0], wrongCurs[1], wrongCurs[2]],
      correctIndex: 0,
      punchline: `On paie en ${c.currency} ${c.name === 'Belgique' || c.name === 'France' || c.name === 'Suisse' ? 'là-bas' : 'dans ce pays'} !`,
    });
  }

  return out;
}
