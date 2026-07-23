export const SUBSCRIPTION_PLANS = {
  FREE: {
    id: "FREE",
    name: "Free",
    label: "Gratuit 🆓",
    labelKey: "planLabelFree",
    maxFavorites: 3,
    weatherForecastDays: 0, // Current weather only (no forecast)
    unsplashResolution: "full",
    maxGeminiQueriesPerDay: 3,
    hasItineraries: false,
    hasConversationalAI: false,
    price: "0 RON / lună",
    priceKey: "planPriceFree",
    features: [
      "Maxim 3 destinații salvate",
      "Doar vremea curentă (fără prognoză)",
      "Imagini de rezoluție HD",
      "Maxim 3 interogări AI / zi",
      "Fără itinerarii detaliate",
      "Fără asistent conversațional",
      "Conține reclame publicitare"
    ],
    featureKeys: [
      "planFreeF1",
      "planFreeF2",
      "planFreeF3",
      "planFreeF4",
      "planFreeF5",
      "planFreeF6",
      "planFreeF7"
    ]
  },
  BRONZE: {
    id: "BRONZE",
    name: "Bronze",
    label: "Bronze 🥉",
    labelKey: "planLabelBronze",
    maxFavorites: 10,
    weatherForecastDays: 3, // 3-day forecast
    unsplashResolution: "full",
    maxGeminiQueriesPerDay: 10,
    hasItineraries: false,
    hasConversationalAI: false,
    price: "19 RON / lună",
    priceKey: "planPriceBronze",
    features: [
      "Maxim 10 destinații salvate",
      "Prognoză meteo limitată pe 3 zile",
      "Imagini de rezoluție HD",
      "Maxim 10 interogări AI / zi",
      "Fără itinerarii detaliate",
      "Fără asistent conversațional"
    ],
    featureKeys: [
      "planBronzeF1",
      "planBronzeF2",
      "planBronzeF3",
      "planBronzeF4",
      "planBronzeF5",
      "planBronzeF6"
    ]
  },
  SILVER: {
    id: "SILVER",
    name: "Silver",
    label: "Silver 🥈",
    labelKey: "planLabelSilver",
    maxFavorites: Infinity,
    weatherForecastDays: 7, // Full forecast
    unsplashResolution: "full", // HD Quality
    maxGeminiQueriesPerDay: Infinity,
    hasItineraries: false,
    hasConversationalAI: false,
    price: "39 RON / lună",
    priceKey: "planPriceSilver",
    features: [
      "Destinații salvate nelimitate",
      "Prognoză meteo extinsă pe 7 zile",
      "Imagini de rezoluție HD (Unsplash)",
      "Interogări AI nelimitate",
      "Recomandări AI personalizate",
      "Fără asistent conversațional"
    ],
    featureKeys: [
      "planSilverF1",
      "planSilverF2",
      "planSilverF3",
      "planSilverF4",
      "planSilverF5",
      "planSilverF6"
    ]
  },
  GOLD: {
    id: "GOLD",
    name: "Gold",
    label: "Gold 🥇",
    labelKey: "planLabelGold",
    maxFavorites: Infinity,
    weatherForecastDays: 7,
    unsplashResolution: "full",
    maxGeminiQueriesPerDay: Infinity,
    hasItineraries: true,
    hasConversationalAI: false,
    price: "69 RON / lună",
    priceKey: "planPriceGold",
    features: [
      "Tot ce este inclus în Silver",
      "Generare de itinerarii AI detaliate",
      "Opțiune pentru profil de Ghid Turistic",
      "Fără reclame publicitare",
      "Export PDF al planurilor"
    ],
    featureKeys: [
      "planGoldF1",
      "planGoldF2",
      "planGoldF3",
      "planGoldF4",
      "planGoldF5"
    ]
  },
  PLATINUM: {
    id: "PLATINUM",
    name: "Platinum",
    label: "Platinum 👑",
    labelKey: "planLabelPlatinum",
    maxFavorites: Infinity,
    weatherForecastDays: 7,
    unsplashResolution: "full",
    maxGeminiQueriesPerDay: Infinity,
    hasItineraries: true,
    hasConversationalAI: true,
    price: "129 RON / lună",
    priceKey: "planPricePlatinum",
    features: [
      "Tot ce este inclus în Gold",
      "Asistent conversațional AI personalizat (Chat)",
      "Acces prioritar la destinații premium",
      "Suport tehnic prioritar",
      "Ghiduri turistice exclusive"
    ],
    featureKeys: [
      "planPlatinumF1",
      "planPlatinumF2",
      "planPlatinumF3",
      "planPlatinumF4",
      "planPlatinumF5"
    ]
  }
};

