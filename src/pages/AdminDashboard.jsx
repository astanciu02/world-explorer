import React, { useEffect, useState } from "react";
import { useUser } from "@clerk/react";
import { supabase } from "../supabaseClient";
import "../styles/adminDashboard.css";










export function AdminDashboard() {
  const { user } = useUser();

  const [totalSearches, setTotalSearches] = useState(null);
  const [topCities, setTopCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchStats() {
      try {
        setLoading(true);

        const { count, error: countError } = await supabase
          .from("search_history")
          .select("*", { count: "exact", head: true });

        if (countError) throw countError;
        setTotalSearches(count);

        const { data, error: dataError } = await supabase
          .from("search_history")
          .select("city_name");

        if (dataError) throw dataError;

        const freq = {};
        data.forEach(({ city_name }) => {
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
      } catch (err) {
        console.error("[AdminDashboard] Eroare:", err.message);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="admin-dashboard__loading">
        <div className="admin-dashboard__spinner" />
        <p>Se încarcă statisticile...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-dashboard__error">
        <p>⚠️ Eroare la încărcarea datelor: {error}</p>
      </div>
    );
  }

  return (
    <main className="admin-dashboard">
      {/* ── Header ── */}
      <div className="admin-dashboard__header">
        <span className="admin-dashboard__badge">Admin</span>
        <h1 className="admin-dashboard__title">Dashboard</h1>
        <p className="admin-dashboard__subtitle">
          Bun venit, {user?.firstName || "Admin"} — statistici în timp real
        </p>
      </div>

      {/* ── Stat Cards ── */}
      <div className="admin-dashboard__stats-grid">
        <div className="admin-stat-card">
          <div className="admin-stat-card__icon">🔍</div>
          <div className="admin-stat-card__value">{totalSearches ?? 0}</div>
          <div className="admin-stat-card__label">Total Căutări</div>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-card__icon">🏙️</div>
          <div className="admin-stat-card__value">{topCities.length}</div>
          <div className="admin-stat-card__label">Orașe Unice (Top)</div>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-card__icon">👑</div>
          <div className="admin-stat-card__value">
            {topCities[0]?.city ?? "—"}
          </div>
          <div className="admin-stat-card__label">Cel mai căutat</div>
        </div>
      </div>

      {/* ── Top 5 Tabel ── */}
      <section className="admin-dashboard__section">
        <h2 className="admin-dashboard__section-title">
          🏆 Top 5 Cele Mai Căutate Orașe
        </h2>
        {topCities.length === 0 ? (
          <p style={{ color: "#94a3b8", textAlign: "center" }}>
            Nu există căutări înregistrate încă.
          </p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Oraș</th>
                <th>Căutări</th>
              </tr>
            </thead>
            <tbody>
              {topCities.map((item, index) => (
                <tr key={item.city}>
                  <td className="admin-table__rank">#{index + 1}</td>
                  <td className="admin-table__city">🌍 {item.city}</td>
                  <td className="admin-table__count">{item.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </main>
  );
}

export default AdminDashboard;
