import React, { useEffect, useState, useContext } from "react";
import { useUser } from "@clerk/react";
import { useGemini } from "../../hooks/useGemini";
import { SubscriptionContext } from "../../store/Subscription/context"; // Import SubscriptionContext
import { LanguageContext } from "../../store/Language/context.js"; // Import LanguageContext
import {
  Landmark,
  Wallet,
  UtensilsCrossed,
  Lightbulb,
  Sun,
  Loader2,
  AlertCircle,
  Briefcase,
  Calendar,
  Sparkles,
  Clock,
  Hourglass,
  Tag,
  FileDown,
  Lock
} from "lucide-react";
import "../../styles/geminiTravelInfo.css";

export function GeminiTravelInfo({ city }) {
  const { user } = useUser();
  const isAdmin = user?.publicMetadata?.role === "admin";

  const { 
    activePlanId, 
    activePlan, 
    canUseGemini, 
    incrementGeminiUsage, 
    canUseGuideRole, 
    maxQueriesCount,
    canExportPDF,
    canUseItineraries
  } = useContext(SubscriptionContext);

  const { language, t } = useContext(LanguageContext); // Use LanguageContext

  const [role, setRole] = useState("tourist"); 
  const [days, setDays] = useState(3); 
  const [budgetLevel, setBudgetLevel] = useState("mediu"); 
  const [focusArea, setFocusArea] = useState("history"); 
  const [activeDay, setActiveDay] = useState(1);
  const [warningMessage, setWarningMessage] = useState("");

  const { aiData, isFallback, loading, error, fetchCityInfo } = useGemini();

  useEffect(() => {
    if (city) {
      const defaultDays = activePlanId === "FREE" ? 1 : 3;
      const cacheKey = `gemini_custom_v2_${city.toLowerCase().trim()}_tourist_${defaultDays}_mediu_history_${language}`;
      const cached = localStorage.getItem(cacheKey);

      if (!cached && !canUseGemini()) {
        setWarningMessage(language === "ro" 
          ? `Limita zilnică de interogări AI a fost atinsă pe planul ${activePlan.name}. Upgradează pentru a folosi AI-ul!`
          : `Daily AI query limit reached on plan ${activePlan.name}. Upgrade to use the AI!`);
      } else {
        setWarningMessage("");
        if (!cached) {
          incrementGeminiUsage();
        }
        fetchCityInfo(city, false, {
          role: "tourist",
          days: defaultDays,
          budgetLevel: "mediu",
          focusArea: "history",
          languageCode: language
        });
      }
      setRole("tourist");
      setDays(defaultDays);
      setBudgetLevel("mediu");
      setActiveDay(1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [city, fetchCityInfo, activePlanId, language]);

  const handleGenerate = () => {
    const cacheKey = `gemini_custom_v2_${city.toLowerCase().trim()}_${role}_${days}_${budgetLevel}_${focusArea}_${language}`;
    const cached = localStorage.getItem(cacheKey);

    if (!cached) {
      if (!canUseGemini()) {
        setWarningMessage(language === "ro"
          ? `Ai atins limita zilnică de ${maxQueriesCount} interogări AI pe planul tău actual (${activePlan.name}). Upgradează pentru utilizare nelimitată!`
          : `You have reached the daily limit of ${maxQueriesCount} AI queries on your current plan (${activePlan.name}). Upgrade for unlimited use!`);
        return;
      }
      incrementGeminiUsage();
    }

    setWarningMessage("");
    fetchCityInfo(city, true, {
      role,
      days,
      budgetLevel,
      focusArea,
      languageCode: language
    });
    setActiveDay(1);
  };

  const handleDaySelect = (d) => {
    if (activePlanId === "FREE" && d > 1) {
      setWarningMessage(language === "ro"
        ? "Planul Free permite ghiduri de maxim 1 zi. Upgradează la Bronze (3 zile) sau Silver+ (7 zile)!"
        : "Free plan allows maximum 1 day guides. Upgrade to Bronze (3 days) or Silver+ (7 days)!");
      return;
    }
    if (activePlanId === "BRONZE" && d > 3) {
      setWarningMessage(language === "ro"
        ? "Planul Bronze permite ghiduri de maxim 3 zile. Upgradează la Silver+ pentru ghiduri de 7 zile!"
        : "Bronze plan allows maximum 3 day guides. Upgrade to Silver+ for 7 day guides!");
      return;
    }
    setWarningMessage("");
    setDays(d);
  };

  const handleRoleSelect = (r) => {
    if (r === "guide" && !canUseGuideRole()) {
      setWarningMessage(language === "ro"
        ? "Opțiunea de Ghid Turistic este o funcție Premium disponibilă începând cu planul Gold. Upgradează acum!"
        : "Tour Guide option is a Premium feature available starting with the Gold plan. Upgrade now!");
      return;
    }
    setWarningMessage("");
    setRole(r);
  };

  const currentThemeClass = role === "tourist" ? "tourist" : "guide";
  const themeActiveColor = role === "tourist" ? "active-tourist" : "active-guide";

  const handleExportPDF = () => {
    if (!canExportPDF()) return;
    // Add a temporary print-ready class on body so the CSS @media print rules activate
    document.title = `WorldExplorer – ${city} – ${days} ${days === 1 ? "zi" : "zile"}`;
    window.print();
    // Restore title after printing dialog closes
    setTimeout(() => {
      document.title = "WorldExplorer";
    }, 2000);
  };

  return (
    <section className="gemini-section">
      <div className="gemini-section__header">
        <h2 className="gemini-section__title" style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "10px", width: "100%" }}>
          <span style={{ display: "flex", alignItems: "center" }}>
            <Sparkles size={22} style={{ marginRight: 8, color: role === "tourist" ? "#a5b4fc" : "#10b981" }} />
            {t("guidePlan")}
          </span>
          <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: "12px" }}>
            {aiData && !loading && (
              isFallback ? (
                isAdmin && (
                  <span className="ai-badge fallback" title="Backup template loaded">
                    📦 {t("localBackup")}
                  </span>
                )
              ) : (
                <span className="ai-status-dot" title={t("realTime")} />
              )
            )}
          </div>
        </h2>
        <p className="gemini-section__subtitle">
          {language === "ro" 
            ? `Creează un plan personalizat de vacanță sau obține date de ghidaj pentru ${city}`
            : `Create a personalized vacation plan or get guiding data for ${city}`}
        </p>
      </div>

      {/* Sub-Tab Selector for Static Guide vs Chat Assistant */}
      <div className="gemini-pref-card">
        <h3 className="gemini-pref-card__title">
          🗺️ {t("customize")}
        </h3>
        <p className="gemini-pref-card__description">
          {t("customizeDesc")}
        </p>

        {/* Toggles role */}
        <div className="pref-role-toggle">
          <button
            className={`role-toggle-btn ${role === "tourist" ? "active-tourist" : ""}`}
            onClick={() => handleRoleSelect("tourist")}
          >
            🎒 {t("tourist")}
          </button>
          <button
            className={`role-toggle-btn ${role === "guide" ? "active-guide" : ""}`}
            onClick={() => handleRoleSelect("guide")}
          >
            🚌 {t("tourGuide")}
          </button>
        </div>

        {/* Parametri in functie de rol */}
        <div className="pref-groups-grid">
          {role === "tourist" ? (
            <>
              {/* Zile */}
              <div className="pref-group">
                <span className="pref-group__label">{t("duration")}</span>
                <div className="pref-pills-row">
                  {[1, 2, 3, 5, 7].map((d) => (
                    <button
                      key={d}
                      className={`pref-pill-btn ${days === d ? themeActiveColor : ""}`}
                      onClick={() => handleDaySelect(d)}
                    >
                      {d} {d === 1 ? t("dayUnit") : t("daysUnit")}
                    </button>
                  ))}
                </div>
              </div>

              {/* Buget */}
              <div className="pref-group">
                <span className="pref-group__label">{t("styleBudget")}</span>
                <div className="pref-pills-row">
                  {[
                    { val: "economic", label: `${t("economic")} 💳` },
                    { val: "mediu", label: `${t("mediu")} 💵` },
                    { val: "lux", label: `${t("lux")} 💎` }
                  ].map((b) => (
                    <button
                      key={b.val}
                      className={`pref-pill-btn ${budgetLevel === b.val ? themeActiveColor : ""}`}
                      onClick={() => setBudgetLevel(b.val)}
                    >
                      {b.label}
                    </button>
                  ))}
                </div>
              </div>
            </>
          ) : (
            
            <div className="pref-group">
              <span className="pref-group__label">{t("focus")}</span>
              <div className="pref-pills-row">
                {[
                  { val: "history", label: `${t("history")} 🏛️` },
                  { val: "legends", label: `${t("legends")} 🤫` },
                  { val: "logistics", label: `${t("logistics")} 🚌` }
                ].map((f) => (
                  <button
                    key={f.val}
                    className={`pref-pill-btn ${focusArea === f.val ? themeActiveColor : ""}`}
                    onClick={() => setFocusArea(f.val)}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {warningMessage && (
          <div className="alert animate-fade-in" style={{ padding: "12px 16px", borderRadius: "var(--radius-md)", fontSize: "0.85rem", background: "rgba(245, 158, 11, 0.1)", border: "1px solid rgba(245, 158, 11, 0.2)", color: "var(--color-warning)", display: "flex", alignItems: "center", gap: "8px", margin: "16px 0 8px 0" }}>
            <span>⚠️</span>
            <span>{warningMessage}</span>
            <a href="/pricing" style={{ color: "var(--color-accent)", textDecoration: "underline", marginLeft: "auto", fontWeight: 600 }}>Upgrade</a>
          </div>
        )}

        {}
        <button
          className={`gemini-action-btn ${currentThemeClass}-gradient`}
          onClick={handleGenerate}
          disabled={loading}
        >
          {loading ? (
            <>
              <Loader2 className="spinner-icon spinning" size={18} />
              {language === "ro" ? "Se pregătește ghidul..." : "Preparing guide..."}
            </>
          ) : (
            <>
              <Sparkles size={18} />
              {t("createGuide")}
            </>
          )}
        </button>
      </div>

      {loading && (
        <div className="gemini-section gemini-section--loading" style={{ minHeight: 200 }}>
          <div className="gemini-loading">
            <Loader2 size={36} className="gemini-loading__icon spinning" />
            <p className="gemini-loading__text" style={{ marginTop: 12 }}>
              {language === "ro" 
                ? `Se pregătește ghidul tău specific pentru ${city}...`
                : `Preparing your specific guide for ${city}...`}
            </p>
          </div>
        </div>
      )}

      {error && !loading && (
        <div className="gemini-section gemini-section--error">
          <AlertCircle size={24} className="text-red" />
          <p>{error}</p>
          <button className="demo-banner__btn" onClick={handleGenerate} style={{ marginTop: 12 }}>
            🔄 {language === "ro" ? "Reîncearcă" : "Retry"}
          </button>
        </div>
      )}

      {aiData && !loading && (
        <div className="tab-fade-in">
          {role === "tourist" && aiData.itinerary && (
            canUseItineraries() ? (
              <div className="itinerary-container">
                <div className="itinerary-header">
                  <h3 className="itinerary-title-main">
                    <Calendar size={20} className="text-blue" />
                    {t("detailedProgram")} ({days} {days === 1 ? t("dayUnit") : t("daysUnit")})
                  </h3>

                  <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
                    <div className="day-tabs">
                      {aiData.itinerary.map((day) => (
                        <button
                          key={day.day_number}
                          className={`day-tab-btn ${activeDay === day.day_number ? "active" : ""}`}
                          onClick={() => setActiveDay(day.day_number)}
                        >
                          {t("dayUnit")} {day.day_number}
                        </button>
                      ))}
                    </div>

                    {/* PDF Export Button */}
                    {canExportPDF() ? (
                      <button
                        className="pdf-export-btn"
                        onClick={handleExportPDF}
                        title={language === "ro" ? "Exportă raportul complet ca PDF" : "Export full report as PDF"}
                      >
                        <FileDown size={15} />
                        {language === "ro" ? "Export PDF" : "Export PDF"}
                      </button>
                    ) : (
                      <button
                        className="pdf-export-btn pdf-export-btn--locked"
                        title={language === "ro" ? "Disponibil începând cu planul Gold" : "Available from Gold plan"}
                        onClick={() => setWarningMessage(language === "ro"
                          ? "Exportul PDF este disponibil pentru abonamentele Gold și Platinum. Upgradează acum!"
                          : "PDF export is available for Gold and Platinum subscriptions. Upgrade now!"
                        )}
                      >
                        <Lock size={13} />
                        PDF
                      </button>
                    )}
                  </div>
                </div>

                {(() => {
                  const dayPlan = aiData.itinerary.find((d) => d.day_number === activeDay);
                  if (!dayPlan || !dayPlan.activities) return <p className="no-data-msg">Fără activități înregistrate pentru această zi.</p>;

                  return (
                    <div className="timeline-tree">
                      {dayPlan.activities.map((act, index) => (
                        <div key={index} className="timeline-node">
                          <div className="timeline-dot" />
                          <div className="timeline-card">
                            <div className="timeline-meta">
                              <span className="time-badge" title="Ora de începere">
                                <Clock size={11} style={{ marginRight: 4 }} /> {act.time || "—"}
                              </span>
                              {act.duration && (
                                <span className="duration-badge" title="Durată vizită">
                                  <Hourglass size={11} style={{ marginRight: 4 }} /> {act.duration}
                                </span>
                              )}
                              {act.cost && (
                                <span className="cost-badge" title="Cost estimat">{act.cost}</span>
                              )}
                              {act.activity_type && (
                                <span className={`category-badge ${act.activity_type.toLowerCase()}`} title="Categorie activitate">
                                  <Tag size={11} style={{ marginRight: 4 }} /> {act.activity_type}
                                </span>
                              )}
                              {act.rating && (
                                <span className="rating-badge" title="Rating" style={{ display: "inline-flex", alignItems: "center", background: "rgba(245, 158, 11, 0.1)", border: "1px solid rgba(245, 158, 11, 0.2)", color: "var(--color-warning)", borderRadius: "4px", padding: "2px 6px", fontSize: "0.75rem", fontWeight: "600", gap: "3px" }}>
                                  ⭐ {act.rating}
                                </span>
                              )}
                              {act.crowd_level && (
                                <span className="crowd-badge" title={language === "ro" ? "Aglomerație" : "Crowd level"} style={{ display: "inline-flex", alignItems: "center", background: "rgba(99, 102, 241, 0.1)", border: "1px solid rgba(99, 102, 241, 0.2)", color: "#a5b4fc", borderRadius: "4px", padding: "2px 6px", fontSize: "0.75rem", fontWeight: "500", gap: "3px" }}>
                                  👥 {act.crowd_level}
                                </span>
                              )}
                              <span className="timeline-location">📍 {act.location}</span>
                            </div>
                            <p className="timeline-desc">{act.description}</p>
                            {act.what_to_do && (
                              <div className="activity-subsection" style={{ marginTop: "12px", borderLeft: "3px solid var(--color-accent)", paddingLeft: "10px" }}>
                                <p className="subsection-title" style={{ fontSize: "0.85rem", fontWeight: "600", color: "var(--color-accent-light)", marginBottom: "4px", display: "flex", alignItems: "center", gap: "6px" }}>
                                  ✨ {t("whatToDoLabel")}
                                </p>
                                <p className="subsection-content" style={{ fontSize: "0.9rem", opacity: 0.9, lineHeight: 1.5 }}>
                                  {act.what_to_do}
                                </p>
                              </div>
                            )}
                            {act.historical_context && (
                              <div className="activity-subsection" style={{ marginTop: "12px", borderLeft: "3px solid #10b981", paddingLeft: "10px" }}>
                                <p className="subsection-title" style={{ fontSize: "0.85rem", fontWeight: "600", color: "#34d399", marginBottom: "4px", display: "flex", alignItems: "center", gap: "6px" }}>
                                  📜 {t("historicalContextLabel")}
                                </p>
                                <p className="subsection-content" style={{ fontSize: "0.9rem", opacity: 0.9, lineHeight: 1.5 }}>
                                  {act.historical_context}
                                </p>
                              </div>
                            )}
                            {act.insider_tip && (
                              <div className="insider-tip-banner">
                                <Lightbulb size={14} className="insider-tip-icon" />
                                <p className="insider-tip-content">
                                  <strong>{t("pontLocal")}:</strong> {act.insider_tip}
                                </p>
                              </div>
                            )}
                            {act.nearby_sights && act.nearby_sights.length > 0 && (
                              <div className="nearby-sights-row" style={{ marginTop: "12px", display: "flex", flexWrap: "wrap", alignItems: "center", gap: "6px", fontSize: "0.8rem" }}>
                                <span style={{ opacity: 0.7 }}>📍 {language === "ro" ? "În apropiere:" : "Nearby:"}</span>
                                {act.nearby_sights.map((sight, sIdx) => (
                                  <span key={sIdx} style={{ background: "rgba(255, 255, 255, 0.05)", border: "1px solid rgba(255, 255, 255, 0.1)", borderRadius: "12px", padding: "2px 8px", color: "var(--color-accent-light)", fontSize: "0.75rem" }}>
                                    {sight}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })()}
              </div>
            ) : (
              <div className="inline-ad-banner" style={{ margin: "24px 0", padding: "24px", borderRadius: "16px", background: "rgba(99, 102, 241, 0.05)", border: "1px dashed rgba(99, 102, 241, 0.2)", textAlign: "center" }}>
                <div className="inline-ad-banner__badge" style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)", color: "#fff", display: "inline-block", padding: "4px 10px", borderRadius: "20px", fontSize: "0.75rem", fontWeight: "700", textTransform: "uppercase", marginBottom: "12px" }}>
                  {t("premiumBenefit")}
                </div>
                <h4 style={{ fontSize: "1.2rem", fontWeight: "700", color: "#f1f5f9", marginBottom: "8px" }}>
                  {language === "ro" ? "Deblochează Planificatorul de Itinerarii AI" : "Unlock AI Itinerary Planner"}
                </h4>
                <p className="text-muted" style={{ fontSize: "0.9rem", maxWidth: "550px", margin: "0 auto 16px auto", lineHeight: "1.5" }}>
                  {language === "ro" 
                    ? `Vrei un program detaliat pe ore și zile pentru vizita ta în ${city}? Upgradează la Gold sau Platinum pentru itinerarii complete!`
                    : `Want a detailed day-by-day program for your visit in ${city}? Upgrade to Gold or Platinum for complete itineraries!`}
                </p>
                <a href="/pricing" className="inline-ad-banner__btn" style={{ textDecoration: "none", display: "inline-block", padding: "10px 24px" }}>
                  {t("upgradeNow")}
                </a>
              </div>
            )
          )}

          {aiData.budget && (
            <div className="budget-summary-banner">
                  <div className="budget-summary-left">
                    <div className="budget-summary-icon">
                      <Wallet size={20} />
                    </div>
                    <div>
                      <h4 className="budget-summary-title">{t("estimatedTotalBudget")}</h4>
                      <p className="budget-summary-total">
                        {aiData.budget.total_estimated ? (
                          language === "ro" 
                            ? aiData.budget.total_estimated 
                            : aiData.budget.total_estimated.replace("zile, nivel", "days, level")
                        ) : "—"}
                      </p>
                    </div>
                  </div>
                  <div className="budget-summary-grid">
                    <div className="budget-summary-col">
                      <span className="budget-col-label">{t("dailyExpenses")}</span>
                      <span className="budget-col-val">{aiData.budget.budget_per_day || "—"}</span>
                    </div>
                    <div className="budget-summary-col">
                      <span className="budget-col-label">{t("averageNight")}</span>
                      <span className="budget-col-val">{aiData.budget.accommodation || "—"}</span>
                    </div>
                    <div className="budget-summary-col">
                      <span className="budget-col-label">{t("perMeal", { val: "" }).replace("/", "")}</span>
                      <span className="budget-col-val">{aiData.budget.meals || "—"}</span>
                    </div>
                  </div>
                </div>
              )}

          {role === "guide" && aiData.guide_notes && (
            <div className="guide-accordion">
              <h3 className="itinerary-title-main" style={{ marginBottom: 8 }}>
                <Briefcase size={20} className="text-emerald" />
                {t("guideSheetTitle", { city })}
              </h3>
              
              {aiData.guide_notes.map((note, index) => (
                <div key={index} className="guide-note-card">
                  <h4 className="guide-note-title">
                    <span className="bullet-number" style={{ width: 20, height: 20, fontSize: "0.75rem", background: "rgba(16, 185, 129, 0.1)" }}>
                      {index + 1}
                    </span>
                    {note.topic}
                  </h4>
                  <p className="guide-note-content">{note.content}</p>
                </div>
              ))}

              {aiData.tips && (
                <div className="group-tip-card">
                  <Lightbulb size={22} className="group-tip-icon" />
                  <div>
                    <h5 style={{ margin: "0 0 4px 0", fontSize: "0.9rem", fontWeight: "700", color: "#a7f3d0" }}>
                      {language === "ro" ? "Sfaturi coordonare grupuri:" : "Group coordination tips:"}
                    </h5>
                    <p className="group-tip-text">{aiData.tips}</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {(aiData.attractions?.length > 0 || aiData.food?.length > 0 || aiData.best_time || (role === "tourist" && aiData.tips)) && (
            <div className="quick-info-header" style={{ marginTop: "40px", marginBottom: "16px" }}>
              <h3 className="itinerary-title-main">
                <Sparkles size={20} className={role === "tourist" ? "text-blue" : "text-emerald"} />
                {t("quickInfo", { city })}
              </h3>
            </div>
          )}
          <div className="gemini-cards" style={{ marginTop: 16 }}>
            {aiData.attractions?.length > 0 && (
              <div className="gemini-card gemini-card--attractions">
                <div className="gemini-card__header">
                  <Landmark size={20} className="gemini-card__icon" />
                  <h3 className="gemini-card__title">{t("attractions")}</h3>
                </div>
                <ul className="gemini-card__list">
                  {aiData.attractions.map((item, i) => (
                    <li key={i} className="gemini-card__list-item">
                      <span className="gemini-card__list-bullet">→</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {aiData.food?.length > 0 && (
              <div className="gemini-card gemini-card--food">
                <div className="gemini-card__header">
                  <UtensilsCrossed size={20} className="gemini-card__icon" />
                  <h3 className="gemini-card__title">{t("gastronomy")}</h3>
                </div>
                <ul className="gemini-card__list">
                  {aiData.food.map((item, i) => (
                    <li key={i} className="gemini-card__list-item">
                      <span className="gemini-card__list-bullet">🍽</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {aiData.best_time && (
              <div className="gemini-card gemini-card--season">
                <div className="gemini-card__header">
                  <Sun size={20} className="gemini-card__icon" />
                  <h3 className="gemini-card__title">{t("bestTime")}</h3>
                </div>
                <p className="gemini-card__text">{aiData.best_time}</p>
              </div>
            )}

            {role === "tourist" && aiData.tips && (
              <div className="gemini-card gemini-card--tips">
                <div className="gemini-card__header">
                  <Lightbulb size={20} className="gemini-card__icon" />
                  <h3 className="gemini-card__title">{t("usefulTips")}</h3>
                </div>
                <p className="gemini-card__text">{aiData.tips}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

export default GeminiTravelInfo;
