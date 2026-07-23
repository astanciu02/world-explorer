import { useState, useCallback } from "react";
import { getGeminiEndpoint, GEMINI_MODELS } from "../services/api/endpoint-ai-gemeni";
import { getStaticCityData } from "../services/ai/staticCityData";


function getFallbackCityData(city, role, days, budgetLevel, focusArea, languageCode = "ro") {
  const isRo = languageCode === "ro";
  
  const baseData = getStaticCityData(city) || (isRo ? {
    attractions: [
      `Centrul istoric din ${city}`,
      `Muzeul principal de artă din ${city}`,
      `Parcul central și zonele de promenadă`,
      `Piața locală de alimente și suveniruri`,
      `Punct panoramic / Belvedere`
    ],
    food: [
      `Preparate tradiționale locale`,
      `Restaurante din zona pietonală`,
      `Patiserii și cafenele locale`,
      `Mâncare stradală specifică`
    ],
    tips: `Explorează la pas străduțele vechi și rezervă biletele online.`,
    best_time: "Primăvara și toamna"
  } : {
    attractions: [
      `Historic Center of ${city}`,
      `Main Art Museum of ${city}`,
      `Central Park and Promenade Area`,
      `Local Food and Souvenir Market`,
      `Belvedere / Panoramic View Spot`
    ],
    food: [
      `Traditional local dishes`,
      `Pedestrian area restaurants`,
      `Local bakeries and cafes`,
      `Specific street food`
    ],
    tips: `Explore the old streets on foot and book tickets online.`,
    best_time: "Spring and Autumn"
  });

  const budgetLabel = isRo 
    ? (budgetLevel === "economic" ? "Redus (💳)" : budgetLevel === "lux" ? "Premium (💎)" : "Mediu (💵)")
    : (budgetLevel === "economic" ? "Low (💳)" : budgetLevel === "lux" ? "Premium (💎)" : "Moderate (💵)");

  const focusLabel = isRo
    ? (focusArea === "legends" ? "Legende & Secrete" : focusArea === "logistics" ? "Logistică Grup" : "Istorie & Cultură")
    : (focusArea === "legends" ? "Legends & Secrets" : focusArea === "logistics" ? "Group Logistics" : "History & Culture");

  if (role === "tourist") {
    const itinerary = [];
    const sights = baseData.attractions;

    for (let d = 1; d <= days; d++) {
      const activities = [
        {
          time: "08:30",
          location: isRo ? "Cafenea locală boutique" : "Local boutique café",
          description: isRo 
            ? `Începe ziua cu o cafea de specialitate aromată și o patiserie proaspătă. Atmosfera este una intimă, specifică dimineților din ${city}, perfectă pentru a-ți planifica vizitele.`
            : `Start the day with a fragrant specialty coffee and fresh pastry. The atmosphere is cozy, typical of mornings in ${city}, perfect for planning your day.`,
          what_to_do: isRo
            ? "Încearcă specialitățile proaspete de patiserie cu unt și savurează o cafea espresso dublă preparată manual."
            : "Try the fresh butter pastry specialties and enjoy a hand-crafted double espresso.",
          historical_context: isRo
            ? "Această zonă a fost centrul comercianților de cafea încă din secolul al XIX-lea, păstrând o bogată tradiție a prăjirii boabelor."
            : "This area has been a hub for coffee merchants since the 19th century, keeping a rich roasting tradition alive.",
          cost: "5 EUR",
          duration: isRo ? "1 oră" : "1 hour",
          activity_type: isRo ? "Gastronomie" : "Gastronomy",
          insider_tip: isRo ? "Comandă specialitatea casei și așază-te la masa de la geam pentru cea mai frumoasă vedere de dimineață." : "Order the house specialty and sit at the window table for the best morning view.",
          rating: "4.7/5",
          crowd_level: isRo ? "Scăzut" : "Low",
          nearby_sights: isRo ? ["Străzi istorice", "Piața centrală"] : ["Historic streets", "Central square"]
        },
        {
          time: "10:00",
          location: sights[(d - 1) % sights.length] || `Atracție ${d}`,
          description: isRo 
            ? `O explorare deosebită a obiectivului ${sights[(d - 1) % sights.length] || "prima atracție"}. Acest reper este extrem de apreciat, fiind încărcat de istorie, cultură și elemente vizuale deosebite care merită descoperite pe îndelete.`
            : `A wonderful exploration of ${sights[(d - 1) % sights.length] || "first attraction"}. This landmark is highly appreciated, full of history, culture, and beautiful visual features.`,
          what_to_do: isRo
            ? "Vizitează galeria principală de la etajul 1, admiră tavanul pictat și nu rata expoziția de sculpturi clasice din aripa de est."
            : "Visit the main gallery on the 1st floor, admire the painted ceiling, and don't miss the classical sculptures in the east wing.",
          historical_context: isRo
            ? "Monumentul a fost proiectat de arhitecți renumiți ai epocii baroce și a servit inițial drept palat rezidențial regal."
            : "The monument was designed by renowned baroque architects and originally served as a royal residential palace.",
          cost: budgetLevel === "economic" ? (isRo ? "Gratuit / 5 EUR" : "Free / 5 EUR") : budgetLevel === "lux" ? "25 EUR" : "12 EUR",
          duration: isRo ? "2 ore" : "2 hours",
          activity_type: isRo ? "Cultură" : "Culture",
          insider_tip: isRo 
            ? "Rezervă biletele online de pe site-ul oficial cu cel puțin 24 de ore înainte pentru a evita cozile mari la ghișee."
            : "Book tickets online from the official website at least 24 hours in advance to avoid long lines.",
          rating: "4.9/5",
          crowd_level: isRo ? "Mediu" : "Medium",
          nearby_sights: isRo ? ["Clădirea administrativă", "Grădina istorică"] : ["Administrative building", "Historic garden"]
        },
        {
          time: "13:00",
          location: isRo ? "Restaurant local recomandat" : "Recommended local restaurant",
          description: isRo 
            ? `O pauză binemeritată pentru prânz la un restaurant tradițional, unde poți degusta rețete autentice din zonă, printre care și ${baseData.food[(d - 1) % baseData.food.length] || "preparate locale"}. Atmosfera este una primitoare, ideală pentru relaxare.`
            : `A well-deserved lunch break at a traditional restaurant where you can taste authentic local recipes, including ${baseData.food[(d - 1) % baseData.food.length] || "local dishes"}. The atmosphere is welcoming and relaxing.`,
          what_to_do: isRo
            ? "Comandă meniul tradițional cu ciorbă servită în pâine caldă de casă, alături de o porție de papanași pufoși ca desert."
            : "Order the traditional menu with soup served in warm homemade bread, along with a portion of fluffy local doughnuts for dessert.",
          historical_context: isRo
            ? "Restaurantul funcționează într-o clădire istorică monument istoric restaurată ce datează de peste 150 de ani."
            : "The restaurant operates in a beautifully restored historical monument building dating back over 150 years.",
          cost: budgetLevel === "economic" ? "10 EUR" : budgetLevel === "lux" ? "45 EUR" : "20 EUR",
          duration: isRo ? "1.5 ore" : "1.5 hours",
          activity_type: isRo ? "Gastronomie" : "Gastronomy",
          insider_tip: isRo 
            ? "Cere specialitatea casei și întreabă ospătarul despre recomandarea zilei pentru a experimenta adevăratul gust local."
            : "Ask for the house specialty and inquire about the recommendation of the day to experience the true local taste.",
          rating: "4.8/5",
          crowd_level: isRo ? "Ridicat" : "High",
          nearby_sights: isRo ? ["Pasajul vechi", "Piața de flori"] : ["Old passage", "Flower market"]
        },
        {
          time: "15:00",
          location: sights[d % sights.length] || `Atracție secundară ${d}`,
          description: isRo 
            ? `Continuăm traseul cu vizitarea punctului de interes ${sights[d % sights.length] || "punctului secundar"}. Zona oferă clădiri cu o arhitectură remarcabilă, perfecte pentru fotografii memorabile și achiziționarea de suveniruri.`
            : `We continue the route by visiting the point of interest ${sights[d % sights.length] || "secondary attraction"}. The area offers remarkable architecture, perfect for memorable photos and souvenirs.`,
          what_to_do: isRo
            ? "Explorează curtea interioară pavată cu piatră cubică, vizitează magazinul de suveniruri și admiră basoreliefurile detaliate."
            : "Explore the stone-paved inner courtyard, visit the artisan gift shop, and admire the detailed bas-reliefs.",
          historical_context: isRo
            ? "Această locație a găzduit numeroase adunări culturale importante care au influențat istoria și arta modernă a orașului."
            : "This location hosted numerous important cultural gatherings that influenced the modern history and art of the city.",
          cost: isRo ? "Gratuit" : "Free",
          duration: isRo ? "2 ore" : "2 hours",
          activity_type: isRo ? "Cultură" : "Culture",
          insider_tip: isRo 
            ? "Cel mai bun punct panoramic și unghi excelent pentru fotografii se află chiar în partea din spate a clădirii principale."
            : "The best panoramic view and excellent photo angle is located right at the back of the main building.",
          rating: "4.6/5",
          crowd_level: isRo ? "Mediu" : "Medium",
          nearby_sights: isRo ? ["Biserica veche", "Muzeul anexă"] : ["Old church", "Annex museum"]
        },
        {
          time: "17:30",
          location: isRo ? "Parcul central și promenada" : "Central park and promenade",
          description: isRo 
            ? "O plimbare relaxantă pe aleile parcului central, trecând pe lângă lacuri, sculpturi deosebite și fântâni arteziene. Locul oferă o liniște deplină în mijlocul agitației urbane."
            : "A relaxing stroll along the central park alleys, passing by lakes, beautiful sculptures, and fountains. The place offers peace in the middle of urban bustle.",
          what_to_do: isRo
            ? "Închiriază o barcă de agrement pentru o plimbare pe lac sau vizitează sera botanică plină de plante exotice."
            : "Rent a leisure boat for a ride on the lake or visit the botanical greenhouse filled with exotic plants.",
          historical_context: isRo
            ? "Parcul a fost proiectat la sfârșitul secolului al XIX-lea de un peisagist celebru după modelul grădinilor regale englezești."
            : "The park was designed in the late 19th century by a famous landscaper following the model of royal English gardens.",
          cost: isRo ? "Gratuit" : "Free",
          duration: isRo ? "1.5 ore" : "1.5 hours",
          activity_type: isRo ? "Relaxare" : "Leisure",
          insider_tip: isRo ? "Închiriează o barcă pentru o plimbare pe lac în timpul apusului pentru o perspectivă pitorească." : "Rent a boat for a ride on the lake during sunset for a picturesque view.",
          rating: "4.7/5",
          crowd_level: isRo ? "Scăzut" : "Low",
          nearby_sights: isRo ? ["Lacul parcului", "Podul suspinelor"] : ["Park lake", "Bridge of sighs"]
        },
        {
          time: "19:30",
          location: isRo ? "Zonă de promenadă centrală" : "Central promenade area",
          description: isRo 
            ? "Încheiem ziua cu o cină relaxantă și o plimbare de seară în zona centrală pietonală. Este momentul perfect pentru a degusta o băutură locală sau a admira spectacolul lumilor urbane nocturne."
            : "We end the day with a relaxing dinner and an evening walk in the central pedestrian area. It is the perfect time to taste a local drink or admire the nightly urban spectacle.",
          what_to_do: isRo
            ? "Relaxează-te la o masă pe o terasă acoperită, comandă un vin local și bucură-te de un spectacol stradal spontan."
            : "Relax at a covered terrace table, order a local vintage wine, and enjoy a spontaneous street performance.",
          historical_context: isRo
            ? "Această stradă pietonală reprezintă inima socială și comercială a orașului, fiind pietonalizată complet acum câteva decenii."
            : "This pedestrian street represents the social and commercial heart of the city, fully pedestrianized decades ago.",
          cost: budgetLevel === "economic" ? "12 EUR" : budgetLevel === "lux" ? "60 EUR" : "25 EUR",
          duration: isRo ? "2 ore" : "2 hours",
          activity_type: isRo ? "Gastronomie" : "Gastronomy",
          insider_tip: isRo 
            ? "Majoritatea localurilor din zonă oferă muzică live în weekend. Alege o masă pe terasă pentru a te bucura de atmosferă."
            : "Most venues in the area offer live music on weekends. Choose a table on the terrace to enjoy the atmosphere.",
          rating: "4.8/5",
          crowd_level: isRo ? "Ridicat" : "High",
          nearby_sights: isRo ? ["Bar de cocktailuri", "Monumentul luminat"] : ["Cocktail bar", "Illuminated monument"]
        }
      ];

      itinerary.push({ day_number: d, activities });
    }

    const perDayCost = budgetLevel === "economic" ? 40 : budgetLevel === "lux" ? 180 : 85;
    const accommodationCost = budgetLevel === "economic" ? 45 : budgetLevel === "lux" ? 170 : 80;
    const mealCost = budgetLevel === "economic" ? 11 : budgetLevel === "lux" ? 40 : 20;

    return {
      attractions: baseData.attractions,
      food: baseData.food,
      tips: baseData.tips,
      best_time: baseData.best_time,
      budget: {
        budget_per_day: `~${perDayCost} EUR / ${isRo ? "zi" : "day"}`,
        accommodation: `${accommodationCost} EUR / ${isRo ? "noapte" : "night"}`,
        meals: `~${mealCost} EUR / ${isRo ? "masă" : "meal"}`,
        total_estimated: `~${(perDayCost + accommodationCost) * days} EUR (${days} ${isRo ? "zile" : "days"}, ${isRo ? "nivel" : "level"} ${budgetLabel})`
      },
      itinerary
    };
  } else {
    let guideNotes = [];
    if (focusArea === "legends") {
      guideNotes = isRo ? [
        {
          topic: "Legenda Fondării orașului",
          content: `Pentru ${city}, legendele fondării reprezintă pilonul central al identității locale. Ca ghid, povestește despre ciobanul Bucur sau miturile locale ale începuturilor.`
        },
        {
          topic: "Tunelurile Secrete și Mistere Urbane",
          content: `Sub străzile vechi din ${city} se ascund legende despre pasaje secrete medievale, tuneluri folosite de domnitori în timp de război și pivnițe misterioase.`
        },
        {
          topic: "Misterele Caselor Istorice",
          content: `Fiecare casă veche din centrul ${city} poartă o poveste nescrisă, blesteme de familie sau secrete ale societăților de altădată.`
        }
      ] : [
        {
          topic: "City Founding Legend",
          content: `For ${city}, founding legends are the central pillar of local identity. As a guide, tell stories about the founding myths.`
        },
        {
          topic: "Secret Tunnels and Urban Mysteries",
          content: `Under the old streets of ${city} lie legends of medieval secret passages and tunnels used during wartime.`
        },
        {
          topic: "Mysteries of Historic Houses",
          content: `Every old house in the center of ${city} carries an unwritten story or secrets of the past.`
        }
      ];
    } else if (focusArea === "logistics") {
      guideNotes = isRo ? [
        {
          topic: "Parcare Autocare și Drop-off",
          content: `Autocarul poate fi oprit pentru debarcare în zonele marcate din apropierea centrului din ${city}. Există parcări dedicate pe termen lung.`
        },
        {
          topic: "Toalete Publice și Facilități",
          content: `Toalete publice curate pot fi găsite lângă atracțiile principale și în centrele comerciale din ${city}.`
        },
        {
          topic: "Sfaturi practice pentru Ore de Vârf",
          content: `Pentru o coordonare bună a grupului în ${city}, vizitați obiectivele mari dimineața devreme. Recomandați turiștilor să dețină numerar cash.`
        }
      ] : [
        {
          topic: "Coach Parking and Drop-off",
          content: `Coaches can drop off groups in designated zones near the center of ${city}. Long-term parking options are available.`
        },
        {
          topic: "Public Restrooms and Facilities",
          content: `Clean public restrooms can be found near major attractions and shopping centers in ${city}.`
        },
        {
          topic: "Practical Tips for Peak Hours",
          content: `For smooth group coordination in ${city}, visit major sights early in the morning. Advise group members to keep local currency cash.`
        }
      ];
    } else {
      guideNotes = isRo ? [
        {
          topic: "Introducere și Informații Istorice",
          content: `${city} are o istorie extrem de bogată și complexă. Ca ghid, prezintă turiștilor reperele fondării, personalitățile locale și evenimentele cheie.`
        },
        {
          topic: "Influențe Arhitecturale Majore",
          content: `Stilurile arhitecturale din ${city} îmbină diverse epoci istorice, de la stilul tradițional autohton până la influențele moderniste.`
        },
        {
          topic: "Monumente și Repere Culturale",
          content: `Prezintă povestea monumentelor celebre și muzeelor care definesc viața culturală din ${city}.`
        }
      ] : [
        {
          topic: "Introduction and Historical Info",
          content: `${city} has a rich and complex history. As a guide, present founding landmarks, local personalities, and key events.`
        },
        {
          topic: "Major Architectural Influences",
          content: `Architectural styles in ${city} blend various historic eras, from traditional style to modernist influences.`
        },
        {
          topic: "Monuments and Cultural Landmarks",
          content: `Present the stories of famous monuments and museums that define the cultural life of ${city}.`
        }
      ];
    }

    return {
      attractions: baseData.attractions,
      food: baseData.food,
      tips: isRo 
        ? `Coordonarea grupului în ${city} necesită atenție sporită în zonele aglomerate. (${focusLabel})`
        : `Coordinating the group in ${city} requires extra attention in crowded areas. (${focusLabel})`,
      best_time: baseData.best_time,
      guide_notes: guideNotes
    };
  }
}

const CACHE_TTL_MS = 24 * 60 * 60 * 1000;

function getCacheKey(city, role, days, budgetLevel, focusArea, languageCode = "ro") {
  return `gemini_custom_v2_${city.toLowerCase().trim()}_${role}_${days}_${budgetLevel}_${focusArea}_${languageCode}`;
}

function getCached(key) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Date.now() - parsed.timestamp > CACHE_TTL_MS) {
      localStorage.removeItem(key);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function setCache(key, data, isFallback = false) {
  try {
    localStorage.setItem(key, JSON.stringify({ data, isFallback, timestamp: Date.now() }));
  } catch {
  }
}

const getLanguageNameInEnglish = (langCode) => {
  const names = {
    ro: "Romanian",
    en: "English",
    de: "German",
    fr: "French",
    es: "Spanish",
    it: "Italian",
    ru: "Russian"
  };
  return names[langCode] || "Romanian";
};

export function useGemini() {
  const [aiData, setAiData] = useState(null);
  const [isFallback, setIsFallback] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [keyError, setKeyError] = useState(null); 

  const fetchCityInfo = useCallback(async (city, forceRefresh = false, preferences = {}) => {
    if (!city) return;

    const {
      role = "tourist",
      days = 3,
      budgetLevel = "mediu",
      focusArea = "history",
      languageCode = "ro"
    } = preferences;

    const languageName = getLanguageNameInEnglish(languageCode);
    const cacheKey = getCacheKey(city, role, days, budgetLevel, focusArea, languageCode);

    if (!forceRefresh) {
      const cached = getCached(cacheKey);
      if (cached && !cached.isFallback) {
        setAiData(cached.data);
        setIsFallback(false);
        setLoading(false);
        setError(null);
        setKeyError(null);
        return;
      }
    }

    setLoading(true);
    setError(null);
    setKeyError(null);
    setAiData(null);

    let prompt = "";
    if (role === "tourist") {
      const budgetText = budgetLevel === "economic" ? "low/backpacking budget" : budgetLevel === "lux" ? "luxury/premium budget" : "moderate budget";
      prompt = `Act as a local travel assistant. For the city "${city}", generate a custom guide for a tourist staying for ${days} days with a ${budgetText}.
All responses (including all JSON keys, topics, titles, and values) must be fully translated and written in ${languageName}. Respond ONLY with valid JSON (no markdown wrapping, no extra text, just raw JSON):
{
  "attractions": ["5 top sights in ${city}"],
  "budget": {
    "budget_per_day": "~X EUR/day",
    "accommodation": "X-Y EUR/night",
    "meals": "X-Y EUR/meal",
    "total_estimated": "~X EUR total for the trip"
  },
  "food": ["4 local dishes or specialties"],
  "tips": "2 essential safety/general tips for ${city}",
  "best_time": "best months to visit",
  "itinerary": [
    {
      "day_number": 1,
      "activities": [
        { 
          "time": "08:30", 
          "location": "breakfast/coffee spot suggestion", 
          "description": "very rich, detailed presentation of the spot, its vibe and mornings layout in ${languageName} (3-4 complete sentences detailing the atmosphere and style)", 
          "what_to_do": "detailed highlights of specific dishes, drinks or order preferences to try there (2-3 detailed sentences)",
          "historical_context": "detailed historical fact or background about this coffee house or area (2-3 detailed sentences)",
          "cost": "estimated cost",
          "duration": "estimated visit length (e.g., '1 oră' or '45 min')",
          "activity_type": "Gastronomie",
          "insider_tip": "breakfast tip or hidden terrace (1-2 sentences)",
          "rating": "4.7/5",
          "crowd_level": "estimated crowd level at this hour (e.g. Scăzut / Low in the target language)",
          "nearby_sights": ["nearby street or plaza"]
        },
        { 
          "time": "10:00", 
          "location": "first main landmark/attraction", 
          "description": "very rich, detailed historical and architectural presentation of the landmark in ${languageName} (3-4 complete sentences)", 
          "what_to_do": "detailed highlights of what specifically to see there, which rooms to visit or paintings to look at (2-3 detailed sentences)",
          "historical_context": "detailed historical foundation, architect or historical events associated with this spot (2-3 detailed sentences)",
          "cost": "estimated cost (e.g. 15 EUR or Free)",
          "duration": "estimated visit length (e.g., '2 ore')",
          "activity_type": "type of activity (choose one: Cultură, Relaxare, Gastronomie, Natură, Cumpărături, Aventură in the target language)",
          "insider_tip": "a specific local tip, secret or hack for this spot (max 1-2 sentences)",
          "rating": "4.9/5",
          "crowd_level": "estimated crowd level (e.g. Ridicat / High in the target language)",
          "nearby_sights": ["nearby garden", "historic gate"]
        },
        { 
          "time": "13:00", 
          "location": "lunch spot suggestion", 
          "description": "very rich, detailed lunch recommendation in ${languageName} describing the local traditional atmosphere (3-4 complete sentences)", 
          "what_to_do": "detailed highlights of specific local traditional dishes, platters or desserts to order there (2-3 detailed sentences)",
          "historical_context": "detailed historical background of the restaurant, recipe heritage or historical building (2-3 detailed sentences)",
          "cost": "estimated cost",
          "duration": "estimated visit length",
          "activity_type": "Gastronomie",
          "insider_tip": "insider tip for ordering or seating (1-2 sentences)",
          "rating": "4.8/5",
          "crowd_level": "estimated crowd level (e.g. Mediu / Medium in the target language)",
          "nearby_sights": ["famous statue", "old passage"]
        },
        { 
          "time": "15:00", 
          "location": "second main landmark/attraction", 
          "description": "very rich, detailed presentation of this afternoon attraction in ${languageName} (3-4 complete sentences)", 
          "what_to_do": "detailed highlights of what to explore, photos to take or sections to visit (2-3 detailed sentences)",
          "historical_context": "detailed historical context, modern changes or cultural importance of the landmark (2-3 detailed sentences)",
          "cost": "estimated cost",
          "duration": "estimated visit length",
          "activity_type": "type of activity",
          "insider_tip": "insider tip for this afternoon activity (1-2 sentences)",
          "rating": "4.6/5",
          "crowd_level": "estimated crowd level",
          "nearby_sights": ["local park", "museum annex"]
        },
        { 
          "time": "17:30", 
          "location": "relaxation/scenic walk or park promenade", 
          "description": "very rich, detailed scenic promenade or park description in ${languageName} outlining relaxing activities, viewing points, and nature (3-4 complete sentences)", 
          "what_to_do": "detailed highlights of walking paths, lake activities, botanical areas or monuments inside the park (2-3 detailed sentences)",
          "historical_context": "detailed history of when the park was founded, landscaped or historical figures who walked there (2-3 detailed sentences)",
          "cost": "Free",
          "duration": "estimated visit length",
          "activity_type": "Relaxare",
          "insider_tip": "best viewing point or quiet bench location (1-2 sentences)",
          "rating": "4.7/5",
          "crowd_level": "estimated crowd level",
          "nearby_sights": ["scenic bridge", "historic fountain"]
        },
        { 
          "time": "19:30", 
          "location": "dinner/evening spot", 
          "description": "very rich, detailed dinner and evening activity description in ${languageName} (3-4 complete sentences about food and nightlife)", 
          "what_to_do": "detailed highlights of local drinks, sunset views, desserts or street music to enjoy (2-3 detailed sentences)",
          "historical_context": "detailed history of the pedestrian area, nightlife square or restaurant building (2-3 detailed sentences)",
          "cost": "estimated cost",
          "duration": "estimated visit length",
          "activity_type": "Gastronomie",
          "insider_tip": "insider tip for reservation or evening experience (1-2 sentences)",
          "rating": "4.8/5",
          "crowd_level": "estimated crowd level",
          "nearby_sights": ["cocktail bar", "illuminated monument"]
        }
      ]
    }
    // repeat for all days up to day ${days} (always generate exactly 6 activities per day)
  ]
}`;
    } else {
      let focusInstructions = "";
      if (focusArea === "legends") {
        focusInstructions = `
    { "topic": "legend founding/early myths", "content": "details about founding legends and early myths of ${city}" },
    { "topic": "urban secrets/hidden gems", "content": "secret places, streets with mysterious stories and lesser known details in ${city}" },
    { "topic": "modern urban legends", "content": "contemporary urban legends, local superstitions or ghost stories of ${city}" }`;
      } else if (focusArea === "logistics") {
        focusInstructions = `
    { "topic": "coach parking/group access", "content": "detailed info about coach parking in ${city}, local restrictions and drop-off zones" },
    { "topic": "public restrooms/facilities", "content": "strategic points with hygienic restrooms and useful facilities for groups in ${city}" },
    { "topic": "group rates/peak hours", "content": "tips about group tickets, discounts at attractions and peak hours to avoid in ${city}" }`;
      } else {
        focusInstructions = `
    { "topic": "historical eras/founding", "content": "major historical milestones, founding moments and evolution of ${city}" },
    { "topic": "architecture/dominant styles", "content": "representative architectural styles in ${city}, key monuments and cultural influences" },
    { "topic": "famous personalities/culture", "content": "notable historical or cultural figures of ${city} and their legacy" }`;
      }

      prompt = `Act as an expert tour director. Generate helper materials for a professional tour guide guiding a group in "${city}".
All responses (including all JSON keys, topics, titles, and values) must be fully translated and written in ${languageName}. Respond ONLY with valid JSON (no markdown wrapping, no extra text, just raw JSON):
{
  "attractions": ["5 key group highlights in ${city}"],
  "food": ["4 culinary group recommendations/specialties"],
  "tips": "group coordination advice/warnings in ${city}",
  "best_time": "best months for group travel",
  "guide_notes": [
    ${focusInstructions}
  ]
}`;
    }

    const delay = (ms) => new Promise((res) => setTimeout(res, ms));

    const tryModel = async (model, attempt = 1) => {
      const endpoint = getGeminiEndpoint(model);
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.6,
            maxOutputTokens: 8192,
            thinkingConfig: { thinkingBudget: 0 }
          },
        }),
      });

      if (response.status === 429) {
        let isHardLimit = false;
        try {
          const errBody = await response.clone().json();
          const errMsg = errBody?.error?.message || "";
          if (errMsg.toLowerCase().includes("quota") || errMsg.toLowerCase().includes("limit")) {
            isHardLimit = true;
          }
        } catch {}

        if (!isHardLimit && attempt < 2) {
          await delay(2000);
          return tryModel(model, attempt + 1);
        }
        return { ok: false, status: 429 };
      }

      if (response.status === 400 || response.status === 401 || response.status === 403 || response.status === 404) {
        let reason = "unknown";
        try {
          const errBody = await response.json();
          reason = errBody?.error?.status || errBody?.error?.message || "unknown";
        } catch {}
        return { ok: false, status: response.status, reason };
      }

      if (!response.ok) {
        return { ok: false, status: response.status, reason: "unavailable" };
      }

      const data = await response.json();
      return { ok: true, data };
    };

    try {
      let result = { ok: false };

      for (const model of GEMINI_MODELS) {
        try {
          result = await tryModel(model);
          if (result.ok) break;
          if (result.status === 401 || result.status === 403) {
            break;
          }
        } catch (err) {
          result = { ok: false, status: 500, reason: err.message };
        }

        if (result.status !== 400 && result.status !== 404) {
          await delay(1000);
        }
      }

      if (!result.ok) {
        let errType = "other";
        const reasonStr = typeof result.reason === "string" ? result.reason.toLowerCase() : "";
        if (result.status === 403 || reasonStr.includes("leaked")) {
          errType = "leaked";
        } else if (result.status === 401 || reasonStr.includes("api key") || reasonStr.includes("invalid")) {
          errType = "invalid";
        } else if (result.status === 429 || reasonStr.includes("quota") || reasonStr.includes("limit")) {
          errType = "quota";
        }

        const err = new Error(
          errType === "leaked"
            ? "Cheia API Gemini a fost raportată ca scursă (leaked) și a fost dezactivată de Google."
            : errType === "invalid"
            ? "Cheia API Gemini introdusă este invalidă sau inactivă."
            : errType === "quota"
            ? "Cota/Limita pentru cheia API Gemini a fost depășită."
            : "Serviciul de ghidaj este momentan suprasolicitat."
        );
        err.type = errType;
        throw err;
      }

      const textContent = result.data?.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!textContent) {
        throw new Error("Nu s-au putut obține informații pentru ghid.");
      }

      const jsonMatch =
          textContent.match(/```json\n?([\s\S]*?)\n?```/) ||
          textContent.match(/```\n?([\s\S]*?)\n?```/);
      const jsonStr = jsonMatch ? jsonMatch[1] : textContent;
      const parsed = JSON.parse(jsonStr.trim());

      setCache(cacheKey, parsed, false);
      setAiData(parsed);
      setIsFallback(false);
      setKeyError(null);
      setError(null);
    } catch (err) {
      console.error("Gemini API Error Detail:", err);
      console.warn("Gemini API error, loading custom fallback city data:", err.message);
      const fallbackData = getFallbackCityData(city, role, days, budgetLevel, focusArea, languageCode);
      setCache(cacheKey, fallbackData, true);
      setAiData(fallbackData);
      setIsFallback(true);
      if (err.type === "leaked" || err.type === "invalid" || err.type === "quota") {
        setKeyError(err.type);
        setError(err.message);
      } else {
        setKeyError(null);
        setError(null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  return { aiData, isFallback, loading, error, keyError, fetchCityInfo };
}

export default useGemini;
