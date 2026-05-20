
const STATIC_CITY_DATA = {
  barcelona: {
    attractions: ["Sagrada Família", "Park Güell", "Las Ramblas", "Casa Batlló", "Barrio Gótico"],
    budget: { budget_per_day: "~80-120 EUR/zi", accommodation: "60-150 EUR/noapte", meals: "10-25 EUR/masă" },
    food: ["Paella de mariscos", "Patatas bravas", "Tapas Bar El Xampanyet", "Jamón ibérico"],
    tips: "Rezervă biletele la Sagrada Família în avans. Folosește metroul — e rapid și ieftin.",
    best_time: "Mai–Iunie și Septembrie–Octombrie",
  },
  paris: {
    attractions: ["Turnul Eiffel", "Luvru", "Notre-Dame", "Montmartre", "Champs-Élysées"],
    budget: { budget_per_day: "~120-180 EUR/zi", accommodation: "100-250 EUR/noapte", meals: "15-35 EUR/masă" },
    food: ["Croissant proaspăt", "Boeuf bourguignon", "Café de Flore", "Crêpes au Nutella"],
    tips: "Cumpără Paris Museum Pass pentru intrări rapide. Evită restaurantele din zona turistică — sunt scumpe.",
    best_time: "Aprilie–Iunie și Septembrie–Noiembrie",
  },
  rome: {
    attractions: ["Colosseumul", "Vatican & Capela Sixtină", "Fontana di Trevi", "Forul Roman", "Panteonul"],
    budget: { budget_per_day: "~90-140 EUR/zi", accommodation: "70-180 EUR/noapte", meals: "12-28 EUR/masă" },
    food: ["Cacio e Pepe", "Supplì romani", "Gelato artizanal", "Carbonara autentică"],
    tips: "Rezervă Vaticanul cu cel puțin 2 săptămâni înainte. Apa de la fântânile publice (nasoni) este potabilă și gratuită.",
    best_time: "Martie–Mai și Octombrie–Noiembrie",
  },
  london: {
    attractions: ["Big Ben & Parlamentul", "Tower of London", "British Museum", "Buckingham Palace", "Hyde Park"],
    budget: { budget_per_day: "~120-200 EUR/zi", accommodation: "100-300 EUR/noapte", meals: "15-40 EUR/masă" },
    food: ["Fish & Chips", "Full English Breakfast", "Pub Grub", "Borough Market"],
    tips: "Folosește Oyster Card pentru transport. Multe muzee sunt gratuite, inclusiv British Museum.",
    best_time: "Iunie–August și Septembrie–Octombrie",
  },
  amsterdam: {
    attractions: ["Muzeul Anne Frank", "Rijksmuseum", "Canalele istorice", "Van Gogh Museum", "Vondelpark"],
    budget: { budget_per_day: "~100-160 EUR/zi", accommodation: "80-200 EUR/noapte", meals: "12-30 EUR/masă" },
    food: ["Stroopwafel", "Hering olandez", "Bitterballen", "Kaas (brânzeturi locale)"],
    tips: "Închiriază o bicicletă — e cel mai bun mod de a explora orașul. Rezervă muzeele online în avans.",
    best_time: "Aprilie–Mai (lalele) și Septembrie",
  },
  vienna: {
    attractions: ["Palatul Schönbrunn", "Hofburg", "Ringstrasse", "Prater & Roata Vienei", "Opera de Stat"],
    budget: { budget_per_day: "~90-130 EUR/zi", accommodation: "70-180 EUR/noapte", meals: "12-28 EUR/masă" },
    food: ["Wiener Schnitzel", "Sachertorte", "Café Central", "Apfelstrudel"],
    tips: "Vienna City Card oferă transport nelimitat și reduceri la muzee. Cafenelele vieneze sunt patrimoniu UNESCO.",
    best_time: "Aprilie–Octombrie și Decembrie (târguri de Crăciun)",
  },
  prague: {
    attractions: ["Podul Carol", "Castelul Praga", "Piața Orașului Vechi", "Ceasul Astronomic", "Josefov"],
    budget: { budget_per_day: "~50-90 EUR/zi", accommodation: "40-120 EUR/noapte", meals: "8-20 EUR/masă" },
    food: ["Svíčková", "Trdelník", "Bere cehă Pilsner", "Knedlíky"],
    tips: "Praga e destul de mică pentru a fi explorată pe jos. Schimbă bani la bănci, nu la casele de schimb din centru.",
    best_time: "Mai–Iunie și Septembrie–Octombrie",
  },
  budapest: {
    attractions: ["Băile Széchenyi", "Parlamentul Ungar", "Bastionul Pescarilor", "Piața Mare", "Insula Margareta"],
    budget: { budget_per_day: "~50-85 EUR/zi", accommodation: "40-120 EUR/noapte", meals: "8-18 EUR/masă" },
    food: ["Gulyás", "Lángos", "Kürtőskalács", "Pălincă"],
    tips: "Băile termale sunt o experiență unică — merită vizitate seara. Biletele combinate la muzee sunt mai ieftine.",
    best_time: "Aprilie–Iunie și August–Octombrie",
  },
  madrid: {
    attractions: ["Museo del Prado", "Palacio Real", "Retiro Park", "Plaza Mayor", "Reina Sofia Museum"],
    budget: { budget_per_day: "~80-130 EUR/zi", accommodation: "60-160 EUR/noapte", meals: "10-25 EUR/masă" },
    food: ["Tortilla española", "Cocido madrileño", "Churros con chocolate", "Jamón serrano"],
    tips: "Ora de cină în Spania e după ora 21:00. Folosește metroul — e ieftin și acoperă tot orașul.",
    best_time: "Martie–Mai și Septembrie–Noiembrie",
  },
  lisbon: {
    attractions: ["Turnul Belém", "Jerónimos Monastery", "Alfama & São Jorge Castle", "LX Factory", "Sintra"],
    budget: { budget_per_day: "~70-110 EUR/zi", accommodation: "50-150 EUR/noapte", meals: "10-22 EUR/masă" },
    food: ["Pastel de nata", "Bacalhau à Brás", "Bifanas", "Ginjinha"],
    tips: "Tramvaiul 28 e iconic dar aglomerat — încearcă dimineața devreme. Lisabona e un oraș colinar — poartă pantofi comozi.",
    best_time: "Aprilie–Iunie și Septembrie–Octombrie",
  },
  berlin: {
    attractions: ["Poarta Brandenburg", "Zidul Berlinului", "Museumsinsel", "Reichstag", "Tiergarten"],
    budget: { budget_per_day: "~70-120 EUR/zi", accommodation: "50-160 EUR/noapte", meals: "10-22 EUR/masă" },
    food: ["Currywurst", "Döner Kebab berlinez", "Pretzels", "Berliner Pfannkuchen"],
    tips: "Berlinul are o viață de noapte legendară. Berlin WelcomeCard oferă transport și reduceri la atracții.",
    best_time: "Mai–Septembrie",
  },
  athens: {
    attractions: ["Acropola & Partenonul", "Muzeul Național de Arheologie", "Plaka", "Muntele Lycabettus", "Agora Antică"],
    budget: { budget_per_day: "~70-110 EUR/zi", accommodation: "50-140 EUR/noapte", meals: "10-22 EUR/masă" },
    food: ["Souvlaki", "Moussaka", "Spanakopita", "Baklava"],
    tips: "Vizitează Acropola dimineața devreme pentru a evita căldura și aglomerația. Apa de la robinet e potabilă.",
    best_time: "Aprilie–Iunie și Septembrie–Octombrie",
  },
  dubai: {
    attractions: ["Burj Khalifa", "Dubai Mall", "Palm Jumeirah", "Dubai Frame", "Desert Safari"],
    budget: { budget_per_day: "~150-300 EUR/zi", accommodation: "100-400 EUR/noapte", meals: "15-60 EUR/masă" },
    food: ["Shawarma autentic", "Al Harees", "Restaurante pe Dubai Creek", "Brunches luxoase"],
    tips: "Îmbracă-te modest la locurile religioase. Dubai Metro e ieftin și acoperă principalele atracții.",
    best_time: "Noiembrie–Martie (evită vara din cauza căldurii extreme)",
  },
  tokyo: {
    attractions: ["Shinjuku Gyoen", "Templul Senso-ji", "Shibuya Crossing", "Harajuku", "Turnul Tokyo"],
    budget: { budget_per_day: "~100-180 EUR/zi", accommodation: "70-200 EUR/noapte", meals: "8-30 EUR/masă" },
    food: ["Ramen autentic", "Sushi la piața Tsukiji", "Tempura", "Takoyaki"],
    tips: "Cumpără un IC Card (Suica/Pasmo) pentru transport. Japan Rail Pass merită dacă vizitezi mai multe orașe.",
    best_time: "Martie–Mai (flori de cireș) și Octombrie–Noiembrie",
  },
  new_york: {
    attractions: ["Central Park", "Statuia Libertății", "Times Square", "Met Museum", "Brooklyn Bridge"],
    budget: { budget_per_day: "~150-280 EUR/zi", accommodation: "150-400 EUR/noapte", meals: "15-50 EUR/masă" },
    food: ["New York Pizza", "Bagel cu somon", "Cheesecake", "Hot dog din stradă"],
    tips: "MetroCard e esențial pentru deplasare. Bacșișul de 18-20% e obligatoriu în restaurante.",
    best_time: "Septembrie–Noiembrie și Aprilie–Iunie",
  },
};

/**
 * Returneaza date statice pentru un oras, daca exista.
 * Cauta dupa numele orasului (case-insensitive, normalizat).
 * @param {string} city
 * @returns {object|null}
 */
export function getStaticCityData(city) {
  if (!city) return null;
  const normalized = city.toLowerCase().trim().replace(/\s+/g, "_");
  if (STATIC_CITY_DATA[normalized]) return STATIC_CITY_DATA[normalized];
  const key = Object.keys(STATIC_CITY_DATA).find(
    (k) => normalized.includes(k) || k.includes(normalized)
  );
  return key ? STATIC_CITY_DATA[key] : null;
}
