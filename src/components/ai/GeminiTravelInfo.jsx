import React, { useEffect, useState } from "react";
import { useUser } from "@clerk/react";
import { useGemini } from "../../hooks/useGemini";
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
  Clock
} from "lucide-react";
import "../../styles/geminiTravelInfo.css";

export function GeminiTravelInfo({ city }) {
  const { user } = useUser();
  const isAdmin = user?.publicMetadata?.role === "admin";

  
  const [role, setRole] = useState("tourist"); 
  const [days, setDays] = useState(3); 
  const [budgetLevel, setBudgetLevel] = useState("mediu"); 
  const [focusArea, setFocusArea] = useState("history"); 

  
  const [activeDay, setActiveDay] = useState(1);

  const { aiData, isFallback, loading, error, fetchCityInfo } = useGemini();

  
  useEffect(() => {
    if (city) {
      fetchCityInfo(city, false, {
        role: "tourist",
        days: 3,
        budgetLevel: "mediu",
        focusArea: "history"
      });
      setRole("tourist");
      setDays(3);
      setBudgetLevel("mediu");
      setActiveDay(1);
    }
  }, [city, fetchCityInfo]);

  const handleGenerate = () => {
    fetchCityInfo(city, true, {
      role,
      days,
      budgetLevel,
      focusArea
    });
    setActiveDay(1);
  };

  const currentThemeClass = role === "tourist" ? "tourist" : "guide";
  const themeActiveColor = role === "tourist" ? "active-tourist" : "active-guide";

  return (
    <section className="gemini-section">
      <div className="gemini-section__header">
        <h2 className="gemini-section__title" style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "10px", width: "100%" }}>
          <span style={{ display: "flex", alignItems: "center" }}>
            <Sparkles size={22} style={{ marginRight: 8, color: role === "tourist" ? "#a5b4fc" : "#10b981" }} />
            Ghid de Călătorie Inteligent
          </span>
          <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: "12px" }}>
            {aiData && !loading && (
              isFallback ? (
                isAdmin && (
                  <span className="ai-badge fallback" title="Cheia API a fost depășită sau este invalidă. S-a încărcat un șablon offline predefinit.">
                    📦 Backup Local (Șablon Static)
                  </span>
                )
              ) : (
                <span className="ai-badge real-time" title="Calculat în timp real folosind Google Gemini API.">
                  ✨ Sugestii în Timp Real
                </span>
              )
            )}
          </div>
        </h2>
        <p className="gemini-section__subtitle">
          Creează un plan personalizat de vacanță sau obține date de ghidaj pentru {city}
        </p>
      </div>


      {}
      <div className="gemini-pref-card">
        <h3 className="gemini-pref-card__title">
          🗺️ Personalizează-ți Experiența
        </h3>
        <p className="gemini-pref-card__description">
          Alege profilul tău de călător, configurează parametrii preferați și creează ghidul potrivit.
        </p>

        {}
        <div className="pref-role-toggle">
          <button
            className={`role-toggle-btn ${role === "tourist" ? "active-tourist" : ""}`}
            onClick={() => setRole("tourist")}
          >
            🎒 Sunt Turist
          </button>
          <button
            className={`role-toggle-btn ${role === "guide" ? "active-guide" : ""}`}
            onClick={() => setRole("guide")}
          >
            🚌 Sunt Ghid Turistic
          </button>
        </div>

        {}
        <div className="pref-groups-grid">
          {role === "tourist" ? (
            <>
              {}
              <div className="pref-group">
                <span className="pref-group__label">Durată Sejur</span>
                <div className="pref-pills-row">
                  {[1, 2, 3, 5, 7].map((d) => (
                    <button
                      key={d}
                      className={`pref-pill-btn ${days === d ? themeActiveColor : ""}`}
                      onClick={() => setDays(d)}
                    >
                      {d} {d === 1 ? "Zi" : "Zile"}
                    </button>
                  ))}
                </div>
              </div>

              {}
              <div className="pref-group">
                <span className="pref-group__label">Stil & Buget</span>
                <div className="pref-pills-row">
                  {[
                    { val: "economic", label: "Economic 💳" },
                    { val: "mediu", label: "Mediu 💵" },
                    { val: "lux", label: "Premium/Lux 💎" }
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
              <span className="pref-group__label">Focus Informațional</span>
              <div className="pref-pills-row">
                {[
                  { val: "history", label: "Istorie & Cultură 🏛️" },
                  { val: "legends", label: "Legende & Secrete 🤫" },
                  { val: "logistics", label: "Logistică Grup 🚌" }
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

        {}
        <button
          className={`gemini-action-btn ${currentThemeClass}-gradient`}
          onClick={handleGenerate}
          disabled={loading}
        >
          {loading ? (
            <>
              <Loader2 className="spinner-icon spinning" size={18} />
              Se pregătește ghidul personalizat...
            </>
          ) : (
            <>
              <Sparkles size={18} />
              Creează Ghid Personalizat
            </>
          )}
        </button>
      </div>

      {}
      {loading && (
        <div className="gemini-section gemini-section--loading" style={{ minHeight: 200 }}>
          <div className="gemini-loading">
            <Loader2 size={36} className="gemini-loading__icon spinning" />
            <p className="gemini-loading__text" style={{ marginTop: 12 }}>
              Se pregătește ghidul tău specific pentru <strong>{city}</strong>...
            </p>
          </div>
        </div>
      )}

      {error && !loading && (
        <div className="gemini-section gemini-section--error">
          <AlertCircle size={24} className="text-red" />
          <p>{error}</p>
          <button className="demo-banner__btn" onClick={handleGenerate} style={{ marginTop: 12 }}>
            🔄 Reîncearcă
          </button>
        </div>
      )}

      {}
      {aiData && !loading && (
        <div className="tab-fade-in">
          {}
          {role === "tourist" && aiData.itinerary && (
            <div className="itinerary-container">
              <div className="itinerary-header">
                <h3 className="itinerary-title-main">
                  <Calendar size={20} className="text-blue" />
                  Program Detaliat pe Zile ({days} {days === 1 ? "Zi" : "Zile"})
                </h3>

                {}
                <div className="day-tabs">
                  {aiData.itinerary.map((day) => (
                    <button
                      key={day.day_number}
                      className={`day-tab-btn ${activeDay === day.day_number ? "active" : ""}`}
                      onClick={() => setActiveDay(day.day_number)}
                    >
                      Ziua {day.day_number}
                    </button>
                  ))}
                </div>
              </div>

              {}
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
                            <span className="time-badge">
                              <Clock size={11} style={{ marginRight: 4 }} /> {act.time || "—"}
                            </span>
                            {act.cost && (
                              <span className="cost-badge">{act.cost}</span>
                            )}
                            <span className="timeline-location">📍 {act.location}</span>
                          </div>
                          <p className="timeline-desc">{act.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })()}

              {}
              {aiData.budget && (
                <div className="budget-summary-banner">
                  <div className="budget-summary-left">
                    <div className="budget-summary-icon">
                      <Wallet size={20} />
                    </div>
                    <div>
                      <h4 className="budget-summary-title">Buget Total Estimat Sejur</h4>
                      <p className="budget-summary-total">{aiData.budget.total_estimated || "—"}</p>
                    </div>
                  </div>
                  <div className="budget-summary-grid">
                    <div className="budget-summary-col">
                      <span className="budget-col-label">Zilnic (mâncare + intrări)</span>
                      <span className="budget-col-val">{aiData.budget.budget_per_day || "—"}</span>
                    </div>
                    <div className="budget-summary-col">
                      <span className="budget-col-label">Medie Cazare / Noapte</span>
                      <span className="budget-col-val">{aiData.budget.accommodation || "—"}</span>
                    </div>
                    <div className="budget-summary-col">
                      <span className="budget-col-label">Cost Mediu / Masă</span>
                      <span className="budget-col-val">{aiData.budget.meals || "—"}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {}
          {role === "guide" && aiData.guide_notes && (
            <div className="guide-accordion">
              <h3 className="itinerary-title-main" style={{ marginBottom: 8 }}>
                <Briefcase size={20} className="text-emerald" />
                Fișă de Ghidaj Profesional — {city}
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

              {}
              {aiData.tips && (
                <div className="group-tip-card">
                  <Lightbulb size={22} className="group-tip-icon" />
                  <div>
                    <h5 style={{ margin: "0 0 4px 0", fontSize: "0.9rem", fontWeight: "700", color: "#a7f3d0" }}>Sfaturi coordonare grupuri:</h5>
                    <p className="group-tip-text">{aiData.tips}</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {}
          <div className="gemini-cards" style={{ marginTop: 32 }}>
            {}
            {aiData.attractions?.length > 0 && (
              <div className="gemini-card gemini-card--attractions">
                <div className="gemini-card__header">
                  <Landmark size={20} className="gemini-card__icon" />
                  <h3 className="gemini-card__title">Atracții Cheie</h3>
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

            {}
            {aiData.food?.length > 0 && (
              <div className="gemini-card gemini-card--food">
                <div className="gemini-card__header">
                  <UtensilsCrossed size={20} className="gemini-card__icon" />
                  <h3 className="gemini-card__title">Gastronomie Locală</h3>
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

            {}
            {aiData.best_time && (
              <div className="gemini-card gemini-card--season">
                <div className="gemini-card__header">
                  <Sun size={20} className="gemini-card__icon" />
                  <h3 className="gemini-card__title">Cel mai bun moment de vizitat</h3>
                </div>
                <p className="gemini-card__text">{aiData.best_time}</p>
              </div>
            )}

            {}
            {role === "tourist" && aiData.tips && (
              <div className="gemini-card gemini-card--tips">
                <div className="gemini-card__header">
                  <Lightbulb size={20} className="gemini-card__icon" />
                  <h3 className="gemini-card__title">Sfaturi utile</h3>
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
