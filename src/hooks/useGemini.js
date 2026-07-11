import { useState, useCallback } from "react";
import { getGeminiEndpoint, GEMINI_MODELS } from "../services/api/endpoint-ai-gemeni";
import { getStaticCityData } from "../services/ai/staticCityData";


function getFallbackCityData(city, role, days, budgetLevel, focusArea) {
  const baseData = getStaticCityData(city) || {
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
  };

  const budgetLabel = budgetLevel === "economic" ? "Redus (💳)" : budgetLevel === "lux" ? "Premium (💎)" : "Mediu (💵)";
  const focusLabel = focusArea === "legends" ? "Legende & Secrete" : focusArea === "logistics" ? "Logistică Grup" : "Istorie & Cultură";

  if (role === "tourist") {
    
    const itinerary = [];
    const sights = baseData.attractions;

    for (let d = 1; d <= days; d++) {
      const activities = [
        {
          time: "09:00",
          location: sights[(d - 1) % sights.length] || `Atracție ${d}`,
          description: `Trezire de dimineață, mic dejun și vizită la ${sights[(d - 1) % sights.length] || "prima atracție"}.`,
          cost: budgetLevel === "economic" ? "Gratuit / 5 EUR" : budgetLevel === "lux" ? "25 EUR" : "12 EUR"
        },
        {
          time: "13:00",
          location: "Restaurant local recomandat",
          description: `Prânz cald cu mâncăruri de bază din zonă: ${baseData.food[(d - 1) % baseData.food.length] || "preparate locale"}.`,
          cost: budgetLevel === "economic" ? "10 EUR" : budgetLevel === "lux" ? "45 EUR" : "20 EUR"
        },
        {
          time: "15:30",
          location: sights[d % sights.length] || `Atracție secundară ${d}`,
          description: `Explorare pietonală în jurul ${sights[d % sights.length] || "punctului secundar"}. Poze și suveniruri.`,
          cost: "Gratuit"
        },
        {
          time: "19:30",
          location: "Zonă de promenadă centrală",
          description: "Cină relaxantă și plimbare de seară. Recomandăm degustarea berii locale sau a vinului din zonă.",
          cost: budgetLevel === "economic" ? "12 EUR" : budgetLevel === "lux" ? "60 EUR" : "25 EUR"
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
        budget_per_day: `~${perDayCost} EUR / zi`,
        accommodation: `${accommodationCost} EUR / noapte`,
        meals: `~${mealCost} EUR / masă`,
        total_estimated: `~${(perDayCost + accommodationCost) * days} EUR (${days} zile, nivel ${budgetLabel})`
      },
      itinerary
    };
  } else {
    
    return {
      attractions: baseData.attractions,
      food: baseData.food,
      tips: `Coordonarea grupului în ${city} necesită atenție sporită în zonele aglomerate. (${focusLabel})`,
      best_time: baseData.best_time,
      guide_notes: [
        {
          topic: "Introducere și Informații Istorice",
          content: `${city} are o istorie extrem de bogată și complexă. Ca ghid, prezintă turiștilor reperele fondării, influențele arhitecturale majore și personalitățile locale care au modelat imaginea orașului.`
        },
        {
          topic: "Legende Locale și Secrete Urbane",
          content: `Turiștii adoră picanteriile! Povestește-le despre misterele străzilor vechi, semnificația simbolurilor sculptate pe fațadele clădirilor și secretele mai puțin cunoscute de publicul larg.`
        },
        {
          topic: "Logistică Grup (Informații practice)",
          content: `Toalete publice curate pot fi găsite lângă atracțiile principale. Autocarul poate fi parcat în locurile desemnate (tarife de grup). Recomandă turiștilor să aibă întotdeauna numerar pentru suveniruri mici.`
        }
      ]
    };
  }
}

const CACHE_TTL_MS = 24 * 60 * 60 * 1000;

function getCacheKey(city, role, days, budgetLevel, focusArea) {
  return `gemini_custom_v1_${city.toLowerCase().trim()}_${role}_${days}_${budgetLevel}_${focusArea}`;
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
      focusArea = "history"
    } = preferences;

    const cacheKey = getCacheKey(city, role, days, budgetLevel, focusArea);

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
All responses must be in Romanian. Respond ONLY with valid JSON (no markdown wrapping, no extra text, just raw JSON):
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
        { "time": "09:00", "location": "attraction/spot name", "description": "short description in Romanian", "cost": "estimated cost (e.g. 10 EUR or Free)" },
        { "time": "13:00", "location": "lunch spot suggestion", "description": "lunch recommendations", "cost": "estimated cost" },
        { "time": "15:30", "location": "afternoon attraction", "description": "activity description", "cost": "estimated cost" },
        { "time": "19:30", "location": "dinner/evening spot", "description": "evening activities", "cost": "estimated cost" }
      ]
    }
    // repeat for all days up to day ${days}
  ]
}`;
    } else {
      const focusText = focusArea === "legends" ? "legends, myths and urban secrets" : focusArea === "logistics" ? "group logistics, bus parking, restrooms, group rates" : "deep history, architecture and cultural context";
      prompt = `Act as an expert tour director. Generate helper materials for a professional tour guide guiding a group in "${city}". Focus heavily on: ${focusText}.
All responses must be in Romanian. Respond ONLY with valid JSON (no markdown wrapping, no extra text, just raw JSON):
{
  "attractions": ["5 key group highlights in ${city}"],
  "food": ["4 culinary group recommendations/specialties"],
  "tips": "group coordination advice/warnings in ${city}",
  "best_time": "best months for group travel",
  "guide_notes": [
    { "topic": "Istorie și Cultură", "content": "deep educational paragraphs about ${city}'s heritage to tell the group" },
    { "topic": "Secrete locale și Legende", "content": "interesting urban secrets or myths about ${city} to entertain the group" },
    { "topic": "Logistică și sfaturi practice", "content": "restrooms, coach parking tips, peak hours to avoid" }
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
          generationConfig: { temperature: 0.6, maxOutputTokens: 4096 },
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
        throw new Error(`Eroare API Gemini: ${response.status}`);
      }

      const data = await response.json();
      return { ok: true, data };
    };

    try {
      let result = { ok: false };

      for (const model of GEMINI_MODELS) {
        result = await tryModel(model);
        if (result.ok) break;
        if (result.status === 401 || result.status === 403) {
          break;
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
      console.warn("Gemini API error, loading custom fallback city data:", err.message);
      const fallbackData = getFallbackCityData(city, role, days, budgetLevel, focusArea);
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
