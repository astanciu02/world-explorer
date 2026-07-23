import React, { useEffect, useState, useContext, useRef } from "react";
import { useUser } from "@clerk/react";
import { supabase } from "../supabaseClient";
import { SubscriptionContext } from "../store/Subscription/context";
import { LanguageContext } from "../store/Language/context.js";
import {
  Activity,
  TrendingUp,
  Smartphone,
  Clock,
  Compass,
  Users,
  Info,
  Database,
  Eye,
  Monitor
} from "lucide-react";
import "../styles/adminDashboard.css";
import { getGeminiEndpoint, GEMINI_MODELS } from "../services/api/endpoint-ai-gemeni";


const formatDuration = (secs) => {
  if (!secs && secs !== 0) return "—";
  if (secs < 60) return `${secs}s`;
  if (secs < 3600) {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `${mins}m ${remainingSecs}s`;
  }
  const hours = Math.floor(secs / 3600);
  const mins = Math.floor((secs % 3600) / 60);
  return `${hours}h ${mins}m`;
};


function DonutChart({ data, colors }) {
  const { t } = useContext(LanguageContext);
  const total = data.reduce((sum, item) => sum + item.value, 0);
  let accumulatedPercent = 0;

  if (total === 0) {
    return (
      <div className="donut-chart-empty">
        <p>{t("adminNoData")}</p>
      </div>
    );
  }

  return (
    <div className="donut-chart-container">
      <div className="donut-chart-svg-wrapper">
        <svg width="180" height="180" viewBox="0 0 200 200">
          {data.map((item, idx) => {
            const percent = (item.value / total) * 100;
            const strokeDash = `${percent} ${100 - percent}`;
            const strokeOffset = 100 - accumulatedPercent + 25; 
            accumulatedPercent += percent;

            return (
              <circle
                key={idx}
                cx="100"
                cy="100"
                r="65"
                fill="transparent"
                stroke={colors[idx % colors.length]}
                strokeWidth="18"
                strokeDasharray={strokeDash}
                strokeDashoffset={strokeOffset}
                pathLength="100"
                className="donut-segment"
              />
            );
          })}
          <circle cx="100" cy="100" r="48" fill="#141424" />
          <text x="100" y="105" textAnchor="middle" fill="#f1f5f9" fontSize="14" fontWeight="bold">
            {total}
          </text>
          <text x="100" y="122" textAnchor="middle" fill="#94a3b8" fontSize="10" fontWeight="500">
            {t("adminTotalRecords")}
          </text>
        </svg>
      </div>
      <div className="donut-chart-legend">
        {data.map((item, idx) => {
          const percent = total > 0 ? ((item.value / total) * 100).toFixed(1) : 0;
          return (
            <div key={idx} className="donut-legend-item">
              <span className="donut-legend-color" style={{ backgroundColor: colors[idx % colors.length] }} />
              <span className="donut-legend-label">{item.label}</span>
              <span className="donut-legend-value">{item.value} ({percent}%)</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}


function TagCloud({ data }) {
  const { t } = useContext(LanguageContext);
  if (!data || data.length === 0) return <div className="no-data-msg">{t("adminNoSearchesYet")}</div>;

  const counts = {};
  data.forEach(({ city_name }) => {
    if (!city_name) return;
    const clean = city_name.startsWith("[invalid]:") ? city_name.replace("[invalid]:", "") : city_name;
    const key = clean.trim();
    counts[key] = (counts[key] || 0) + 1;
  });

  const words = Object.entries(counts).map(([text, value]) => ({ text, value }));
  const maxVal = Math.max(...words.map(w => w.value), 1);

  const colors = ["#6366f1", "#a5b4fc", "#10b981", "#3b82f6", "#06b6d4", "#ec4899", "#8b5cf6", "#f59e0b"];

  return (
    <div className="tag-cloud-container">
      {words.map((word, idx) => {
        const fontSize = 12 + (word.value / maxVal) * 16;
        const color = colors[idx % colors.length];
        return (
          <span
            key={idx}
            className="tag-cloud-word"
            style={{
              fontSize: `${fontSize}px`,
              color: color,
              fontWeight: word.value > 1 ? "bold" : "normal",
            }}
          >
            {word.text} <span className="tag-cloud-count">({word.value})</span>
          </span>
        );
      })}
    </div>
  );
}


function LineChart({ data, color }) {
  const { t } = useContext(LanguageContext);
  const containerRef = React.useRef(null);
  const [dimensions, setDimensions] = useState({ width: 500, height: 280 });

  useEffect(() => {
    if (!containerRef.current) return;

    const resizeObserver = new ResizeObserver((entries) => {
      if (!entries || entries.length === 0) return;
      const { width, height } = entries[0].contentRect;
      if (width > 0 && height > 0) {
        setDimensions({ width, height });
      }
    });

    resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  if (!data || data.length === 0) return <div className="line-chart-empty">{t("adminNoTrendData")}</div>;

  const { width: chartWidth, height: chartHeight } = dimensions;
  const maxVal = Math.max(...data.map(d => d.value), 4);
  const paddingX = 40;
  const paddingY = 30;

  const points = data.map((d, i) => {
    const x = paddingX + (i / (data.length - 1 || 1)) * (chartWidth - paddingX * 2);
    const y = chartHeight - paddingY - (d.value / maxVal) * (chartHeight - paddingY * 2);
    return { x, y, label: d.label, value: d.value };
  });

  const linePath = points.reduce((acc, p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`), "");
  const areaPath = linePath ? `${linePath} L ${points[points.length - 1].x} ${chartHeight - paddingY} L ${points[0].x} ${chartHeight - paddingY} Z` : "";

  return (
    <div className="line-chart-container" ref={containerRef}>
      <svg width="100%" height="100%" viewBox={`0 0 ${chartWidth} ${chartHeight}`}>
        <defs>
          <linearGradient id="lineGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.4" />
            <stop offset="100%" stopColor={color} stopOpacity="0.0" />
          </linearGradient>
        </defs>
        {}
        {[0, 0.5, 1].map((ratio, idx) => {
          const y = paddingY + ratio * (chartHeight - paddingY * 2);
          const gridVal = Math.round(maxVal * (1 - ratio));
          return (
            <g key={idx}>
              <line x1={paddingX} y1={y} x2={chartWidth - paddingX} y2={y} stroke="rgba(255, 255, 255, 0.05)" strokeDasharray="4 4" />
              <text x={paddingX - 10} y={y + 4} fill="#94a3b8" fontSize="10" textAnchor="end">{gridVal}</text>
            </g>
          );
        })}

        {}
        {areaPath && <path d={areaPath} fill="url(#lineGrad)" />}
        {linePath && <path d={linePath} fill="none" stroke={color} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />}

        {}
        {points.map((p, idx) => (
          <g key={idx} className="line-chart-point-group">
            <circle cx={p.x} cy={p.y} r="5" fill="#1a1a2e" stroke={color} strokeWidth="2.5" />
            <circle cx={p.x} cy={p.y} r="10" fill="transparent" className="line-hover-trigger" />
            <text x={p.x} y={p.y - 12} fill="#fff" fontSize="10" fontWeight="bold" textAnchor="middle" className="line-point-value">
              {p.value}
            </text>
            <text x={p.x} y={chartHeight - 8} fill="#94a3b8" fontSize="10" textAnchor="middle">
              {p.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

export function AdminDashboard() {
  const { user } = useUser();
  const { activePlanId, activePlan, upgradePlan } = useContext(SubscriptionContext);
  const { t } = useContext(LanguageContext);
  const hasFetchedInsightsRef = useRef(false);

  
  const [totalSearches, setTotalSearches] = useState(null);
  const [topCities, setTopCities] = useState([]);
  const [sessionsData, setSessionsData] = useState([]);
  const [cityViewsData, setCityViewsData] = useState([]);
  const [rawSearchesData, setRawSearchesData] = useState([]);
  const [aiInsights, setAiInsights] = useState(null);
  const [loadingInsights, setLoadingInsights] = useState(false);
  const [loading, setLoading] = useState(true);

  
  const [activeTab, setActiveTab] = useState("overview");
  const [demoMode, setDemoMode] = useState(false);
  const [isDemoForced, setIsDemoForced] = useState(false);



  
  const mockData = {
    totalSearches: 184,
    topCities: [
      { city: "Roma", count: 48 },
      { city: "Paris", count: 39 },
      { city: "Barcelona", count: 31 },
      { city: "Tokyo", count: 24 },
      { city: "New York", count: 18 }
    ],
    sessions: [
      { id: "s1", user_id: "u1", user_email: "alexandra@worldexplorer.ro", duration_seconds: 480, device_type: "Desktop", browser: "Chrome", os: "Windows", session_start: new Date(Date.now() - 2 * 3600000).toISOString() },
      { id: "s2", user_id: "u2", user_email: "profesor.coord@facultate.edu", duration_seconds: 1240, device_type: "Desktop", browser: "Firefox", os: "macOS", session_start: new Date(Date.now() - 5 * 3600000).toISOString() },
      { id: "s3", user_id: "u3", user_email: "marius.student@facultate.edu", duration_seconds: 320, device_type: "Mobile", browser: "Safari", os: "iOS", session_start: new Date(Date.now() - 24 * 3600000).toISOString() },
      { id: "s4", user_id: "u4", user_email: "ioana.popescu@gmail.com", duration_seconds: 750, device_type: "Mobile", browser: "Chrome", os: "Android", session_start: new Date(Date.now() - 36 * 3600000).toISOString() },
      { id: "s5", user_id: "u1", user_email: "alexandra@worldexplorer.ro", duration_seconds: 1500, device_type: "Tablet", browser: "Safari", os: "iOS", session_start: new Date(Date.now() - 48 * 3600000).toISOString() },
      { id: "s6", user_id: "u5", user_email: "andrei.g21@yahoo.com", duration_seconds: 90, device_type: "Desktop", browser: "Edge", os: "Windows", session_start: new Date(Date.now() - 60 * 3600000).toISOString() },
      { id: "s7", user_id: "u3", user_email: "marius.student@facultate.edu", duration_seconds: 410, device_type: "Mobile", browser: "Chrome", os: "Android", session_start: new Date(Date.now() - 72 * 3600000).toISOString() }
    ],
    cityViews: [
      { id: "v1", city_name: "Roma", duration_seconds: 240, user_id: "u1" },
      { id: "v2", city_name: "Paris", duration_seconds: 310, user_id: "u2" },
      { id: "v3", city_name: "Roma", duration_seconds: 180, user_id: "u3" },
      { id: "v4", city_name: "Tokyo", duration_seconds: 450, user_id: "u4" },
      { id: "v5", city_name: "Barcelona", duration_seconds: 120, user_id: "u1" },
      { id: "v6", city_name: "Paris", duration_seconds: 290, user_id: "u1" },
      { id: "v7", city_name: "New York", duration_seconds: 350, user_id: "u2" },
      { id: "v8", city_name: "Tokyo", duration_seconds: 600, user_id: "u2" },
      { id: "v9", city_name: "Roma", duration_seconds: 90, user_id: "u5" },
      { id: "v10", city_name: "Barcelona", duration_seconds: 220, user_id: "u3" }
    ],
    rawSearches: [
      { id: "rs1", city_name: "Roma", user_id: "u1", created_at: new Date(Date.now() - 3600000).toISOString() },
      { id: "rs2", city_name: "[invalid]:masina", user_id: "u2", created_at: new Date(Date.now() - 7200000).toISOString() },
      { id: "rs3", city_name: "Barcelona", user_id: "u3", created_at: new Date(Date.now() - 10800000).toISOString() },
      { id: "rs4", city_name: "[invalid]:roblox", user_id: "u4", created_at: new Date(Date.now() - 14400000).toISOString() },
      { id: "rs5", city_name: "Tokyo", user_id: "u1", created_at: new Date(Date.now() - 18000000).toISOString() }
    ],
    trendData: [
      { label: "28 Mai", value: 3 },
      { label: "29 Mai", value: 5 },
      { label: "30 Mai", value: 4 },
      { label: "31 Mai", value: 8 },
      { label: "01 Iun", value: 12 },
      { label: "02 Iun", value: 18 },
      { label: "03 Iun", value: 15 }
    ]
  };

  useEffect(() => {
    async function fetchStats() {
      try {
        setLoading(true);

        
        const { count, error: countError } = await supabase
          .from("search_history")
          .select("*", { count: "exact", head: true });

        if (countError) throw countError;
        setTotalSearches(count);

        const { data: searchHistory, error: dataError } = await supabase
          .from("search_history")
          .select("id, city_name, created_at, user_id")
          .order("created_at", { ascending: false });

        if (dataError) throw dataError;
        setRawSearchesData(searchHistory || []);

        
        const { data: sessions, error: sessionsError } = await supabase
          .from("user_sessions")
          .select("*")
          .order("session_start", { ascending: false });

        if (sessionsError) {
          console.warn("[AdminDashboard] user_sessions query error:", sessionsError.message);
        } else {
          setSessionsData(sessions || []);
        }

        
        const { data: cityViews, error: cityViewsError } = await supabase
          .from("city_views")
          .select("*");

        if (cityViewsError) {
          console.warn("[AdminDashboard] city_views query error:", cityViewsError.message);
        } else {
          setCityViewsData(cityViews || []);
          
          
          const freq = {};
          cityViews.forEach(({ city_name }) => {
            if (!city_name) return;
            const key = city_name.toLowerCase();
            freq[key] = (freq[key] || 0) + 1;
          });

          const sorted = Object.entries(freq)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .map(([city, count]) => ({
              city: city.charAt(0).toUpperCase() + city.slice(1),
              count,
            }));
          setTopCities(sorted);
        }

        
        if (!sessions || sessions.length === 0) {
          setDemoMode(true);
          setIsDemoForced(true);
        }
      } catch (err) {
        console.error("[AdminDashboard] Eroare la citire:", err.message);
        
        setDemoMode(true);
        setIsDemoForced(true);
      } finally {
        setLoading(false);
      }
    }

    fetchStats();
  }, []);

  
  const currentSessions = demoMode ? mockData.sessions : sessionsData;
  const currentViews = demoMode ? mockData.cityViews : cityViewsData;
  const activeSearches = demoMode ? mockData.totalSearches : (totalSearches ?? 0);
  const activeTopCities = demoMode ? mockData.topCities : topCities;
  const allSearchesList = demoMode ? mockData.rawSearches : rawSearchesData;

  const userEmailMap = {};
  currentSessions.forEach(s => {
    if (s.user_id && s.user_email) {
      userEmailMap[s.user_id] = s.user_email;
    }
  });

  
  const totalSessionsCount = currentSessions.length;
  const uniqueUsersCount = new Set(currentSessions.map(s => s.user_id)).size;
  const totalSessionTime = currentSessions.reduce((acc, curr) => acc + (curr.duration_seconds || 0), 0);
  const avgSessionTime = totalSessionsCount > 0 ? Math.round(totalSessionTime / totalSessionsCount) : 0;

  
  const oneDayAgo = Date.now() - 24 * 3600 * 1000;
  const activeUsers24h = new Set(
    currentSessions
      .filter(s => new Date(s.session_start).getTime() > oneDayAgo)
      .map(s => s.user_id)
  ).size;

  
  const devices = currentSessions.reduce((acc, curr) => {
    const dev = curr.device_type || "Desktop";
    acc[dev] = (acc[dev] || 0) + 1;
    return acc;
  }, {});
  const deviceChartData = Object.entries(devices).map(([label, value]) => ({ label, value }));

  
  const osTypes = currentSessions.reduce((acc, curr) => {
    const os = curr.os || "Other";
    acc[os] = (acc[os] || 0) + 1;
    return acc;
  }, {});
  const osChartData = Object.entries(osTypes).map(([label, value]) => ({ label, value }));

  
  const browsers = currentSessions.reduce((acc, curr) => {
    const b = curr.browser || "Other";
    acc[b] = (acc[b] || 0) + 1;
    return acc;
  }, {});

  
  const cityViewsAgg = currentViews.reduce((acc, curr) => {
    const city = curr.city_name;
    if (!acc[city]) {
      acc[city] = { city, total_views: 0, total_duration: 0 };
    }
    acc[city].total_views += 1;
    acc[city].total_duration += (curr.duration_seconds || 0);
    return acc;
  }, {});

  const cityViewsList = Object.values(cityViewsAgg)
    .map(c => ({
      ...c,
      avg_duration: c.total_views > 0 ? Math.round(c.total_duration / c.total_views) : 0
    }))
    .sort((a, b) => b.total_duration - a.total_duration);

  
  useEffect(() => {
    hasFetchedInsightsRef.current = false;
  }, [demoMode]);

  useEffect(() => {
    if (loading) return;
    if (hasFetchedInsightsRef.current) return;

    async function fetchAiInsights() {
      hasFetchedInsightsRef.current = true;
      setLoadingInsights(true);

      const mostEngaging = cityViewsList[0];
      const totalSessionsCount = currentSessions.length;
      const mobileCount = currentSessions.filter(s => s.device_type === "Mobile").length;
      const mobilePercent = totalSessionsCount > 0 ? Math.round((mobileCount / totalSessionsCount) * 100) : 0;

      
      const currentTimestamp = new Date().toLocaleString("ro-RO");
      const randomSeed = Math.random().toString(36).substring(7);

      const prompt = `Act as an advanced business intelligence assistant for a travel website called World Explorer.
Based on the following telemetry data, generate 3 clear, actionable, and modern business recommendations in Romanian.
Telemetry:
- Most engaging city (longest dwell time): ${mostEngaging ? mostEngaging.city : "None"} (average duration: ${mostEngaging ? formatDuration(mostEngaging.avg_duration) : "0s"})
- Top searched cities: ${activeTopCities.map(c => `${c.city} (${c.count} views)`).join(", ")}
- Mobile users percentage: ${mobilePercent}%
- Total sessions: ${totalSessionsCount}
- Generation Timestamp: ${currentTimestamp}
- Request Seed: ${randomSeed}

Instructions:
1. Provide highly specific, creative, and diverse insights based on the stats.
2. For each recommendation, suggest a specific marketing action, UI/UX improvement, or content strategy.
3. Vary the recommendations on each run (do not repeat the same generic advice). Focus on different aspects such as user acquisition, local guide partnerships, performance, layout, or promotions.
4. All recommendations must be in Romanian.
5. Respond ONLY with a valid JSON array of 3 strings (no markdown wrapping, no extra text, just raw JSON), like this:
[
  "Recomandarea 1...",
  "Recomandarea 2...",
  "Recomandarea 3..."
]`;

      try {
        const endpoint = getGeminiEndpoint(GEMINI_MODELS[0]);
        const response = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { 
              temperature: 0.9, 
              maxOutputTokens: 4096 
            },
          }),
        });

        if (!response.ok) {
          throw new Error(`Failed to fetch AI insights: ${response.status}`);
        }

        const resData = await response.json();
        const textContent = resData?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!textContent) throw new Error("Empty response");

        const jsonMatch =
          textContent.match(/```json\n?([\s\S]*?)\n?```/) ||
          textContent.match(/```\n?([\s\S]*?)\n?```/);
        const jsonStr = jsonMatch ? jsonMatch[1] : textContent;
        const parsed = JSON.parse(jsonStr.trim());

        if (Array.isArray(parsed) && parsed.length >= 3) {
          setAiInsights(parsed);
        } else {
          throw new Error("Invalid output format");
        }
      } catch (err) {
        console.warn("Could not generate AI business insights:", err.message);
        
        setAiInsights(null);
      } finally {
        setLoadingInsights(false);
      }
    }

    if (cityViewsList.length > 0 || activeTopCities.length > 0) {
      fetchAiInsights();
    } else {
      setAiInsights(null);
    }
  }, [loading, cityViewsList, activeTopCities, currentSessions, demoMode]);

  
  let trendDataList = [];
  if (demoMode) {
    trendDataList = mockData.trendData;
  } else {
    
    const daysMap = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dayStr = d.toLocaleDateString("ro-RO", { day: "2-digit", month: "short" });
      const dayKey = d.toISOString().split("T")[0];
      daysMap[dayKey] = { label: dayStr, value: 0 };
    }

    currentSessions.forEach(s => {
      const sKey = s.session_start.split("T")[0];
      if (daysMap[sKey]) {
        daysMap[sKey].value += 1;
      }
    });

    trendDataList = Object.values(daysMap);
  }

  
  const userStatsMap = {};
  currentSessions.forEach(s => {
    const email = s.user_email || s.user_id;
    if (!userStatsMap[email]) {
      userStatsMap[email] = { email, sessions: 0, total_duration: 0, last_active: new Date(0), browser: s.browser };
    }
    userStatsMap[email].sessions += 1;
    userStatsMap[email].total_duration += (s.duration_seconds || 0);
    const start = new Date(s.session_start);
    if (start > userStatsMap[email].last_active) {
      userStatsMap[email].last_active = start;
    }
  });

  const userStatsList = Object.values(userStatsMap)
    .sort((a, b) => b.sessions - a.sessions);

  const formatLastActive = (date) => {
    if (date.getTime() === 0) return "Niciodată";
    const diffMs = Date.now() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return "Acum";
    if (diffMins < 60) return `Acum ${diffMins} min`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `Acum ${diffHours} ore`;
  };

  if (loading && !isDemoForced) {
    return (
      <div className="admin-dashboard__loading">
        <div className="admin-dashboard__spinner" />
        <p>{t("loading")}</p>
      </div>
    );
  }

  return (
    <main className="admin-dashboard page-transition">
      {/* Demo notice banner */}
      {demoMode && (
        <div className="demo-banner">
          <div className="demo-banner__content">
            <Info size={16} />
            <span>
              {isDemoForced
                ? t("adminDemoForced")
                : t("adminDemoActive")}
            </span>
          </div>
          {!isDemoForced && (
            <button className="demo-banner__btn" onClick={() => setDemoMode(false)}>
              {t("adminSwitchLive")}
            </button>
          )}
        </div>
      )}

      {/* Main Admin Dashboard header block */}
      <div className="admin-dashboard__header">
        <div className="admin-header-main">
          <div>
            <span className="admin-dashboard__badge">{t("adminLabel")}</span>
            <h1 className="admin-dashboard__title">World Explorer Analytics</h1>
            <p className="admin-dashboard__subtitle">
              {t("adminWelcome", { name: user?.firstName || "Admin" })}
            </p>
          </div>
          <div className="admin-controls">
            {!isDemoForced && (
              <label className="demo-switch-container">
                <input
                  type="checkbox"
                  checked={demoMode}
                  onChange={(e) => setDemoMode(e.target.checked)}
                />
                <span className="demo-switch-label">{t("adminDemoMode")}</span>
              </label>
            )}
            <span className="db-status-indicator active">
              <Database size={14} /> Live
            </span>
          </div>
        </div>
      </div>

      {/* Main KPI Stats grid */}
      <div className="admin-dashboard__stats-grid">
        <div className="admin-stat-card">
          <div className="admin-stat-card__icon text-purple">🔍</div>
          <div className="admin-stat-card__value">{activeSearches}</div>
          <div className="admin-stat-card__label">{t("adminTotalSearches")}</div>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-card__icon text-blue">👥</div>
          <div className="admin-stat-card__value">{uniqueUsersCount}</div>
          <div className="admin-stat-card__label">{t("adminUniqueUsers")}</div>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-card__icon text-emerald">🚀</div>
          <div className="admin-stat-card__value">{totalSessionsCount}</div>
          <div className="admin-stat-card__label">{t("adminTotalSessions")}</div>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-card__icon text-amber">⏱️</div>
          <div className="admin-stat-card__value">{formatDuration(avgSessionTime)}</div>
          <div className="admin-stat-card__label">{t("adminAvgSessionTime")}</div>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-card__icon text-red">🔥</div>
          <div className="admin-stat-card__value">{activeUsers24h}</div>
          <div className="admin-stat-card__label">{t("adminActiveUsers24h")}</div>
        </div>
      </div>

      {/* Admin tabs */}
      <div className="admin-tabs">
        <button
          className={`admin-tab-btn ${activeTab === "overview" ? "active" : ""}`}
          onClick={() => setActiveTab("overview")}
        >
          <Activity size={16} /> {t("adminTabOverview")}
        </button>
        <button
          className={`admin-tab-btn ${activeTab === "devices" ? "active" : ""}`}
          onClick={() => setActiveTab("devices")}
        >
          <Monitor size={16} /> {t("adminTabDevices")}
        </button>
        <button
          className={`admin-tab-btn ${activeTab === "cities" ? "active" : ""}`}
          onClick={() => setActiveTab("cities")}
        >
          <Compass size={16} /> {t("adminTabCities")}
        </button>
        <button
          className={`admin-tab-btn ${activeTab === "users" ? "active" : ""}`}
          onClick={() => setActiveTab("users")}
        >
          <Users size={16} /> {t("adminTabUsers")}
        </button>
        <button
          className={`admin-tab-btn ${activeTab === "searches" ? "active" : ""}`}
          onClick={() => setActiveTab("searches")}
        >
          <TrendingUp size={16} /> {t("adminTabSearches")}
        </button>
        <button
          className={`admin-tab-btn ${activeTab === "subscription" ? "active" : ""}`}
          onClick={() => setActiveTab("subscription")}
        >
          <span style={{ marginRight: 6 }}>💳</span> {t("adminTabSubscription")}
        </button>
      </div>

      {}
      {activeTab === "overview" && (
        <div className="tab-fade-in">
          <div className="dashboard-row">
            {}
            <div className="dashboard-col col-6">
              <div className="dashboard-card card-graph-trend">
                <div className="card-header-with-icon">
                  <TrendingUp size={20} className="text-blue" />
                  <h3 className="card-title">{t("adminUsageFrequency")}</h3>
                </div>
                <div className="card-body">
                  <LineChart data={trendDataList} color="#6366f1" />
                </div>
              </div>
            </div>

            {/* Top Cities */}
            <div className="dashboard-col col-6">
              <div className="dashboard-card">
                <h3 className="card-title">{t("adminTopCities")}</h3>
                {activeTopCities.length === 0 ? (
                  <p className="no-data-msg">{t("adminNoViewsYet")}</p>
                ) : (
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>{t("adminCity")}</th>
                        <th>{t("adminViews")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {activeTopCities.map((item, index) => (
                        <tr key={item.city + index}>
                          <td className="admin-table__rank">#{index + 1}</td>
                          <td className="admin-table__city">🌍 {item.city}</td>
                          <td className="admin-table__count">{item.count}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </div>

          <div className="dashboard-row" style={{ marginTop: "24px" }}>
            {}
            <div className="dashboard-col col-6">
              <div className="dashboard-card">
                <div className="card-header-with-icon">
                  <Activity size={20} className="text-cyan" />
                  <h3 className="card-title">☁️ Căutări Frecvente</h3>
                </div>
                <div className="card-body">
                  <TagCloud data={allSearchesList} />
                </div>
              </div>
            </div>

            {}
            <div className="dashboard-col col-6">
              <div className="dashboard-card">
                <div className="card-header-with-icon">
                  <Database size={20} className="text-blue" />
                  <h3 className="card-title">📊 Analiză Termeni Căutare</h3>
                </div>
                <div className="card-body" style={{ display: "flex", flexDirection: "column", gap: "16px", padding: "8px 0" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid rgba(255, 255, 255, 0.04)", paddingBottom: "8px" }}>
                    <span style={{ color: "#cbd5e1" }}>Total Căutări Înregistrate</span>
                    <span style={{ fontWeight: "bold", color: "#6366f1" }}>{allSearchesList.length}</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid rgba(255, 255, 255, 0.04)", paddingBottom: "8px" }}>
                    <span style={{ color: "#cbd5e1" }}>Căutări de Orașe Valide</span>
                    <span style={{ fontWeight: "bold", color: "#10b981" }}>
                      {allSearchesList.filter(s => !s.city_name.startsWith("[invalid]:")).length}
                    </span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid rgba(255, 255, 255, 0.04)", paddingBottom: "8px" }}>
                    <span style={{ color: "#cbd5e1" }}>Căutări Invalide (404)</span>
                    <span style={{ fontWeight: "bold", color: "#ef4444" }}>
                      {allSearchesList.filter(s => s.city_name.startsWith("[invalid]:")).length}
                    </span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", paddingBottom: "4px" }}>
                    <span style={{ color: "#cbd5e1" }}>Rată de succes căutări</span>
                    <span style={{ fontWeight: "bold", color: "#06b6d4" }}>
                      {allSearchesList.length > 0
                        ? `${Math.round((allSearchesList.filter(s => !s.city_name.startsWith("[invalid]:")).length / allSearchesList.length) * 100)}%`
                        : "0%"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {}
      {activeTab === "devices" && (
        <div className="tab-fade-in">
          <div className="dashboard-row">
            {}
            <div className="dashboard-col col-6">
              <div className="dashboard-card">
                <div className="card-header-with-icon">
                  <Smartphone size={20} className="text-purple" />
                  <h3 className="card-title">Dispozitive Utilizate (Tip intruziune)</h3>
                </div>
                <div className="card-body">
                  <DonutChart
                    data={deviceChartData.length > 0 ? deviceChartData : [{ label: "Desktop", value: 1 }]}
                    colors={["#6366f1", "#10b981", "#f59e0b"]}
                  />
                </div>
              </div>
            </div>

            {}
            <div className="dashboard-col col-6">
              <div className="dashboard-card">
                <div className="card-header-with-icon">
                  <Monitor size={20} className="text-emerald" />
                  <h3 className="card-title">Sisteme de Operare (OS)</h3>
                </div>
                <div className="card-body">
                  <DonutChart
                    data={osChartData.length > 0 ? osChartData : [{ label: "Windows", value: 1 }]}
                    colors={["#3b82f6", "#ec4899", "#8b5cf6", "#10b981"]}
                  />
                </div>
              </div>
            </div>
          </div>

          {}
          <div className="dashboard-card browser-share-card">
            <h3 className="card-title">🌐 Distribuție Browser Web</h3>
            <div className="browser-grid">
              {Object.entries(browsers).map(([browserName, count], idx) => {
                const percent = totalSessionsCount > 0 ? ((count / totalSessionsCount) * 100).toFixed(1) : 0;
                return (
                  <div key={idx} className="browser-stat-pill">
                    <span className="browser-name">{browserName}</span>
                    <div className="browser-bar-track">
                      <div className="browser-bar-fill" style={{ width: `${percent}%`, backgroundColor: "#8b5cf6" }} />
                    </div>
                    <span className="browser-value">{count} ({percent}%)</span>
                  </div>
                );
              })}
              {Object.keys(browsers).length === 0 && <p className="no-data-msg">Fără date înregistrate</p>}
            </div>
          </div>
        </div>
      )}

      {}
      {activeTab === "cities" && (
        <div className="tab-fade-in">
          <div className="dashboard-card">
            <div className="card-header-with-icon">
              <Clock size={20} className="text-amber" />
              <h3 className="card-title">Timpul Petrecut Explorând Orașe (Engagement)</h3>
            </div>
            
            {cityViewsList.length === 0 ? (
              <p className="no-data-msg">Nu există înregistrări pentru vizualizări de pagini de orașe.</p>
            ) : (
              <div className="city-engagement-layout">
                {}
                <div className="city-engagement-chart">
                  <h4 className="chart-subtitle">Timp Total Acumulat (Minute)</h4>
                  <div className="hbar-chart">
                    {cityViewsList.slice(0, 5).map((item, idx) => {
                      const maxDuration = Math.max(...cityViewsList.map(c => c.total_duration), 1);
                      const percent = (item.total_duration / maxDuration) * 100;
                      return (
                        <div key={idx} className="hbar-row">
                          <span className="hbar-label">🌍 {item.city}</span>
                          <div className="hbar-bar-container">
                            <div className="hbar-bar-fill" style={{ width: `${percent}%` }}>
                              <span className="hbar-inner-val">{formatDuration(item.total_duration)}</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {}
                <div className="city-engagement-table-wrapper">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Oraș</th>
                        <th>Vizualizări</th>
                        <th>Timp Total</th>
                        <th>Timp Mediu / Vizită</th>
                      </tr>
                    </thead>
                    <tbody>
                      {cityViewsList.map((item, idx) => (
                        <tr key={idx}>
                          <td className="admin-table__city">🌍 {item.city}</td>
                          <td>
                            <span className="badge-light">
                              <Eye size={12} style={{ marginRight: 4 }} /> {item.total_views}
                            </span>
                          </td>
                          <td className="text-cyan font-bold">{formatDuration(item.total_duration)}</td>
                          <td className="text-emerald font-bold">{formatDuration(item.avg_duration)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          {}
          <div className="dashboard-card business-insight-card">
            <div className="card-header-with-icon">
              <TrendingUp size={20} className={aiInsights ? "text-cyan" : "text-emerald"} />
              <h3 className="card-title" style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "10px", width: "100%" }}>
                <span>💡 Recomandări și Decizii de Business (Business Insights)</span>
                {aiInsights ? (
                  <span className="ai-badge real-time" title="Recomandări calculate în timp real în baza datelor actuale.">
                    ✨ Sugestii în Timp Real
                  </span>
                ) : (
                  <span className="ai-badge fallback" title="Se folosesc șabloane de reguli predefinite de afaceri.">
                    📋 Reguli de Business (Șablon Static)
                  </span>
                )}
              </h3>
            </div>
            <div className="insight-content">
              {loadingInsights ? (
                <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 0" }}>
                  <div className="spinner-icon spinning" style={{ width: 16, height: 16, border: "2px solid #06b6d4", borderTopColor: "transparent", borderRadius: "50%" }} />
                  <span style={{ color: "#cbd5e1", fontSize: "0.9rem" }}>Se analizează datele în timp real...</span>
                </div>
              ) : aiInsights ? (
                <div className="insight-grid">
                  {aiInsights.map((insight, idx) => (
                    <div key={idx} className="insight-bullet">
                      <span className="bullet-number">{idx + 1}</span>
                      <p>{insight}</p>
                    </div>
                  ))}
                </div>
              ) : cityViewsList.length > 0 ? (
                (() => {
                  const mostEngaging = cityViewsList[0];
                  const mostSearched = activeTopCities[0];
                  return (
                    <div className="insight-grid">
                      <div className="insight-bullet">
                        <span className="bullet-number">1</span>
                        <p>
                          Orașul cu cel mai mare nivel de engagement (timp de citire) este <strong>{mostEngaging?.city}</strong>, având un timp mediu de <strong>{formatDuration(mostEngaging?.avg_duration)}</strong> per vizită. Se recomandă adăugarea de noi ghiduri locale personalizate special pentru acest oraș.
                        </p>
                      </div>
                      <div className="insight-bullet">
                        <span className="bullet-number">2</span>
                        <p>
                          {mostSearched && mostEngaging && mostSearched.city.toLowerCase() !== mostEngaging.city.toLowerCase() ? (
                            <>
                              Există o discrepanță între intenție și atenție: cel mai căutat oraș este <strong>{mostSearched.city}</strong>, dar utilizatorii petrec cel mai mult timp pe pagina orașului <strong>{mostEngaging.city}</strong>. Ar trebui optimizat conținutul paginii {mostSearched.city} pentru a crește retenția.
                            </>
                          ) : (
                            <>
                              Orașul <strong>{mostEngaging?.city}</strong> este lider absolut atât la căutări, cât și la timp petrecut. Puteți plasa oferte promoționale de hoteluri/bilete de avion în secțiunea superioară a acestei pagini.
                            </>
                          )}
                        </p>
                      </div>
                      <div className="insight-bullet">
                        <span className="bullet-number">3</span>
                        <p>
                          În jur de <strong>{Math.round((devices.Mobile || 0) / (totalSessionsCount || 1) * 100)}%</strong> din vizite provin de pe dispozitive mobile. Este imperativ ca design-ul paginilor de detalii și al secțiunilor meteo să păstreze o structură compactă, ultra-rapidă și ușor de utilizat pe telefoane.
                        </p>
                      </div>
                    </div>
                  );
                })()
              ) : (
                <p>Nivelul scăzut de date live împiedică formularea de decizii automate. Comutați pe <strong>Modul Demo</strong> pentru a simula un set de decizii bazat pe istoric.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {}
      {activeTab === "users" && (
        <div className="tab-fade-in">
          <div className="dashboard-card">
            <div className="card-header-with-icon">
              <Users size={20} className="text-indigo" />
              <h3 className="card-title">Frecvența și Retenția Utilizatorilor</h3>
            </div>
            
            {userStatsList.length === 0 ? (
              <p className="no-data-msg">Nu există sesiuni active colectate în baza de date.</p>
            ) : (
              <div className="user-frequency-section">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Identificator Utilizator</th>
                      <th>Total Sesiuni</th>
                      <th>Timp Total în Aplicație</th>
                      <th>Browser Utilizat</th>
                      <th>Ultima Activitate</th>
                    </tr>
                  </thead>
                  <tbody>
                    {userStatsList.map((userStat, idx) => (
                      <tr key={idx}>
                        <td className="admin-table__city">
                          <div className="user-email-cell">
                            <span className="user-avatar-circle">
                              {(userStat.email[0] || "U").toUpperCase()}
                            </span>
                            <span>{userStat.email}</span>
                          </div>
                        </td>
                        <td>
                          <span className="badge-sessions">{userStat.sessions} vizite</span>
                        </td>
                        <td className="text-cyan font-bold">{formatDuration(userStat.total_duration)}</td>
                        <td className="browser-tag-cell">
                          <span className="browser-pill">{userStat.browser || "Other"}</span>
                        </td>
                        <td className="text-gray">{formatLastActive(userStat.last_active)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {}
      {activeTab === "searches" && (
        <div className="tab-fade-in">
          <div className="dashboard-card">
            <div className="card-header-with-icon">
              <TrendingUp size={20} className="text-blue" />
              <h3 className="card-title">Istoric Căutări Utilizatori</h3>
            </div>
            
            {allSearchesList.length === 0 ? (
              <p className="no-data-msg">Nu există căutări înregistrate.</p>
            ) : (
              <div className="user-frequency-section">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Căutare</th>
                      <th>Tip</th>
                      <th>Utilizator</th>
                      <th>Data căutării</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allSearchesList.map((item, idx) => {
                      const isInvalid = item.city_name.startsWith("[invalid]:");
                      const displayCity = isInvalid ? item.city_name.replace("[invalid]:", "") : item.city_name;
                      const userEmail = userEmailMap[item.user_id] || item.user_id || "Anonim";
                      const date = new Date(item.created_at);
                      const formattedDate = date.toLocaleString("ro-RO", {
                        day: "2-digit",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      });

                      return (
                        <tr key={item.id || idx}>
                          <td className="admin-table__city font-bold">
                            🔍 {displayCity}
                          </td>
                          <td>
                            {isInvalid ? (
                              <span className="badge-sessions" style={{ backgroundColor: "rgba(239, 68, 68, 0.1)", color: "#ef4444", borderColor: "rgba(239, 68, 68, 0.2)" }}>
                                Invalid (Nu este oraș)
                              </span>
                            ) : (
                              <span className="badge-sessions" style={{ backgroundColor: "rgba(16, 185, 129, 0.1)", color: "#10b981", borderColor: "rgba(16, 185, 129, 0.2)" }}>
                                Oraș valid
                              </span>
                            )}
                          </td>
                          <td>
                            <div className="user-email-cell">
                              <span className="user-avatar-circle" style={isInvalid ? { background: "linear-gradient(135deg, #ef4444 0%, #f59e0b 100%)" } : {}}>
                                {userEmail[0].toUpperCase()}
                              </span>
                              <span>{userEmail}</span>
                            </div>
                          </td>
                          <td className="text-gray">{formattedDate}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === "subscription" && (
        <div className="tab-fade-in" style={{ paddingBottom: 40 }}>
          <div className="dashboard-card" style={{ maxWidth: "600px", margin: "0 auto", padding: "32px", background: "var(--color-surface)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", boxShadow: "var(--shadow-md)" }}>
            <h3 className="card-title" style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "16px", fontSize: "1.4rem", fontFamily: "var(--font-display)", color: "var(--color-text)" }}>
              <span style={{ fontSize: "1.6rem" }}>💳</span> Gestiune Abonament (Mod Admin)
            </h3>
            <p className="text-muted" style={{ marginBottom: "24px", fontSize: "0.95rem", lineHeight: "1.5" }}>
              Ca administrator al platformei, poți schimba instant nivelul de abonament curent al sesiunii tale pentru a testa și valida limitele API, calitatea imaginilor Unsplash și asistentul Gemini.
            </p>
            
            <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: "14px", borderBottom: "1px solid var(--color-border)" }}>
                <span className="text-muted">Abonament curent:</span>
                <strong style={{ color: "var(--color-accent)", fontSize: "1.2rem", fontWeight: 700 }}>{activePlan.name} {activePlanId === "FREE" ? "🆓" : activePlanId === "BRONZE" ? "🥉" : activePlanId === "SILVER" ? "🥈" : activePlanId === "GOLD" ? "🥇" : "👑"}</strong>
              </div>
              
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <label style={{ fontSize: "0.8rem", fontWeight: "600", color: "var(--color-text-muted)" }}>ALEGE NIVELUL DE ABONAMENT</label>
                <select 
                  value={activePlanId}
                  onChange={(e) => upgradePlan(e.target.value)}
                  style={{
                    width: "100%",
                    background: "var(--color-surface-2)",
                    border: "1px solid var(--color-border)",
                    borderRadius: "var(--radius-md)",
                    padding: "14px",
                    color: "var(--color-text)",
                    fontSize: "1rem",
                    outline: "none",
                    cursor: "pointer",
                    transition: "border-color var(--transition-fast)"
                  }}
                >
                  <option value="FREE">Free (Gratuit) 🆓</option>
                  <option value="BRONZE">Bronze 🥉</option>
                  <option value="SILVER">Silver 🥈</option>
                  <option value="GOLD">Gold 🥇</option>
                  <option value="PLATINUM">Platinum 👑</option>
                </select>
              </div>

              <div style={{ marginTop: "16px", padding: "16px", background: "rgba(59, 130, 246, 0.05)", border: "1px solid rgba(59, 130, 246, 0.15)", borderRadius: "var(--radius-md)", fontSize: "0.85rem", color: "var(--color-text-muted)", lineHeight: "1.4" }}>
                💡 <strong>Notă de Dezvoltare:</strong> Nivelul selectat se va propaga automat în toate componentele site-ului și va fi reținut local (`localStorage`) la reîncărcarea paginilor.
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default AdminDashboard;
