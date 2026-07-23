import React, { createContext, useState, useEffect } from "react";
import { SUBSCRIPTION_PLANS } from "./config";

export const SubscriptionContext = createContext();

export function SubscriptionProvider({ children }) {
  const [activePlanId, setActivePlanId] = useState(() => {
    return localStorage.getItem("sub_active_plan_id") || "FREE";
  });

  const [geminiUsage, setGeminiUsage] = useState(() => {
    try {
      const saved = localStorage.getItem("sub_gemini_usage");
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Keep localStorage in sync with plan changes
  useEffect(() => {
    localStorage.setItem("sub_active_plan_id", activePlanId);
  }, [activePlanId]);

  // Keep localStorage in sync with usage changes
  useEffect(() => {
    localStorage.setItem("sub_gemini_usage", JSON.stringify(geminiUsage));
  }, [geminiUsage]);

  const activePlan = SUBSCRIPTION_PLANS[activePlanId] || SUBSCRIPTION_PLANS.FREE;

  // Helper to get today's date string (e.g. "2026-07-13")
  const getTodayString = () => {
    const today = new Date();
    return today.toISOString().split("T")[0];
  };

  // Get active query count for today
  const getTodayQueriesCount = () => {
    const todayStr = getTodayString();
    return geminiUsage[todayStr] || 0;
  };

  // Upgrade or downgrade subscription
  const upgradePlan = (planId) => {
    if (SUBSCRIPTION_PLANS[planId]) {
      setActivePlanId(planId);
      return true;
    }
    return false;
  };

  // Increment Gemini queries usage for today
  const incrementGeminiUsage = () => {
    const todayStr = getTodayString();
    setGeminiUsage((prev) => ({
      ...prev,
      [todayStr]: (prev[todayStr] || 0) + 1
    }));
  };

  // Checks for different features:
  const canSaveFavorite = (currentFavoritesCount) => {
    return currentFavoritesCount < activePlan.maxFavorites;
  };

  const getForecastDaysLimit = () => {
    return activePlan.weatherForecastDays;
  };

  const getUnsplashResolution = () => {
    return activePlan.unsplashResolution;
  };

  const canUseGemini = () => {
    if (activePlan.maxGeminiQueriesPerDay === Infinity) return true;
    return getTodayQueriesCount() < activePlan.maxGeminiQueriesPerDay;
  };

  const canUseItineraries = () => {
    return activePlan.hasItineraries;
  };

  const canUseGuideRole = () => {
    // Only Gold and Platinum plans can choose Guide Role
    return activePlanId === "GOLD" || activePlanId === "PLATINUM";
  };

  const canUseConversationalAI = () => {
    return activePlan.hasConversationalAI;
  };

  const hasNoAds = () => {
    // Silver plan has ads (per config table, Gold & Platinum have "fără reclame")
    return activePlanId === "GOLD" || activePlanId === "PLATINUM";
  };

  const canExportPDF = () => {
    // PDF export is available starting with the Gold plan
    return activePlanId === "GOLD" || activePlanId === "PLATINUM";
  };

  return (
    <SubscriptionContext.Provider
      value={{
        activePlanId,
        activePlan,
        upgradePlan,
        todayQueriesCount: getTodayQueriesCount(),
        maxQueriesCount: activePlan.maxGeminiQueriesPerDay,
        incrementGeminiUsage,
        canSaveFavorite,
        getForecastDaysLimit,
        getUnsplashResolution,
        canUseGemini,
        canUseItineraries,
        canUseGuideRole,
        canUseConversationalAI,
        hasNoAds,
        canExportPDF
      }}
    >
      {children}
    </SubscriptionContext.Provider>
  );
}

export default SubscriptionProvider;
