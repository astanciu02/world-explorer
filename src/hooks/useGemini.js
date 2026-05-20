import { useState, useCallback } from "react";
import { getGeminiEndpoint, GEMINI_MODELS } from "../services/api/endpoint-ai-gemeni";
import { getStaticCityData } from "../services/ai/staticCityData";

function getGenericCityData(city) {
  return {
    attractions: [
      `Centrul istoric din ${city}`,
      `Muzeul principal de artă din ${city}`,
      `Parcul central și zonele de promenadă`,
      `Piața locală de alimente și suveniruri`,
      `Punct panoramic / Belvedere`
    ],
    budget: {
      budget_per_day: "~70-110 EUR/zi",
      accommodation: "50-130 EUR/noapte",
      meals: "10-22 EUR/masă"
    },
    food: [
      `Preparate tradiționale locale`,
      `Restaurante din zona pietonală`,
      `Patiserii și cafenele locale`,
      `Mâncare stradală specifică`
    ],
    tips: `Explorează la pas străduțele vechi. Rezervă din timp biletele online pentru atracțiile populare pentru a evita cozile lungi.`,
    best_time: "Aprilie–Iunie și Septembrie–Octombrie"
  };
}


const CACHE_TTL_MS = 24 * 60 * 60 * 1000;

function getCached(city) {
  try {
    const key = `gemini_cache_${city.toLowerCase().trim()}`;
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const { data, timestamp } = JSON.parse(raw);
    if (Date.now() - timestamp > CACHE_TTL_MS) {
      localStorage.removeItem(key);
      return null;
    }
    return data;
  } catch {
    return null;
  }
}

function setCache(city, data) {
  try {
    const key = `gemini_cache_${city.toLowerCase().trim()}`;
    localStorage.setItem(key, JSON.stringify({ data, timestamp: Date.now() }));
  } catch {
  }
}

export function useGemini() {
  const [aiData, setAiData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchCityInfo = useCallback(async (city, forceRefresh = false) => {
    if (!city) return;

    if (!forceRefresh) {
      const cached = getCached(city);
      if (cached) {
        setAiData(cached);
        setLoading(false);
        setError(null);
        return;
      }
    }

    setLoading(true);
    setError(null);
    setAiData(null);

    const prompt = `For the city "${city}", respond ONLY with valid JSON, no extra text:
{"attractions":["top 1","top 2","top 3","top 4","top 5"],"budget":{"budget_per_day":"~X EUR/day","accommodation":"X-Y EUR/night","meals":"X-Y EUR/meal"},"food":["dish 1","dish 2","dish 3","dish 4"],"tips":"2 essential tips for ${city}.","best_time":"best months to visit"}`;

    const delay = (ms) => new Promise((res) => setTimeout(res, ms));

    const tryModel = async (model, attempt = 1) => {
      const endpoint = getGeminiEndpoint(model);
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.5, maxOutputTokens: 512 },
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
        if (result.status === 429 || result.status === 401 || result.status === 403) {
          break;
        }

        if (result.status !== 400 && result.status !== 404) {
          await delay(1000);
        }
      }

      if (!result.ok) {
        const isInvalidKey =
          result.reason === "INVALID_ARGUMENT" ||
          (typeof result.reason === "string" && result.reason.toLowerCase().includes("api key"));
        if (isInvalidKey) {
          throw new Error(
            "Cheia API Gemini este invalidă. Verifică fișierul .env și repornește aplicația."
          );
        }
        throw new Error(
          "Serviciul AI este momentan suprasolicitat. Te rugăm să aștepți 1-2 minute și să reîncerci."
        );
      }

      const textContent = result.data?.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!textContent) {
        throw new Error("Nu s-au putut obține informații de la AI.");
      }

      const jsonMatch =
        textContent.match(/```json\n?([\s\S]*?)\n?```/) ||
        textContent.match(/```\n?([\s\S]*?)\n?```/);
      const jsonStr = jsonMatch ? jsonMatch[1] : textContent;
      const parsed = JSON.parse(jsonStr.trim());

      setCache(city, parsed);
      setAiData(parsed);
    } catch (err) {
      console.warn("Gemini API error, loading fallback city data:", err.message);
      const fallbackData = getStaticCityData(city) || getGenericCityData(city);
      setCache(city, fallbackData);
      setAiData(fallbackData);
      setError(null);
    } finally {
      setLoading(false);
    }
  }, []);

  return { aiData, loading, error, fetchCityInfo };
}
