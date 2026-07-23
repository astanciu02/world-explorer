import React, { useContext } from "react";
import { SearchBar } from "../components/SearchBar";
import { HomeCityGallery } from "../components/images/HomeCityGallery";
import { LanguageContext } from "../store/Language/context.js";
import "../styles/home.css";

export function Home() {
  const { t } = useContext(LanguageContext);

  return (
    <main className="home-page page-transition">

      {}
      <div className="home-page__unified">

        {}
        <div className="hero__content">

          {}
          <h1 className="hero__title animate-fade-up" style={{ animationDelay: "0ms" }}>
            {t("heroTitle")}<br />
            <span className="hero__title-accent">{t("heroAccent")}</span>
          </h1>

          {}
          <p className="hero__subtitle animate-fade-up" style={{ animationDelay: "120ms" }}>
            {t("heroSubtitle")}
          </p>

          {}
          <div className="hero__search animate-fade-up" style={{ animationDelay: "240ms" }}>
            <SearchBar />
          </div>

          {}
          <div className="hero__suggestions animate-fade-up" style={{ animationDelay: "360ms" }}>
            <span className="hero__suggestions-label">{t("popularLabel")}</span>
            {["Paris", "Tokyo", "New York", "Bucharest", "Barcelona"].map((city) => (
              <a
                key={city}
                href={`/city/${encodeURIComponent(city)}`}
                className="hero__chip"
              >
                {city}
              </a>
            ))}
          </div>

        </div>

        {}
        <div className="animate-fade-up" style={{ animationDelay: "480ms" }}>
          <HomeCityGallery />
        </div>

      </div>

    </main>
  );
}

export default Home;
