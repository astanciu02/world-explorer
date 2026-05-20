import React from "react";
import { SearchBar } from "../components/SearchBar";
import { HomeCityGallery } from "../components/images/HomeCityGallery";
import "../styles/home.css";

export function Home() {
  return (
    <main className="home-page">

      {/* Wrapper unificat — hero + galerie fac parte din acelasi spatiu vizual */}
      <div className="home-page__unified">

        {/* Hero content */}
        <div className="hero__content">

          {/* titlu principal */}
          <h1 className="hero__title animate-fade-up" style={{ animationDelay: "0ms" }}>
            Explorează lumea,<br />
            <span className="hero__title-accent">un oraș odată</span>
          </h1>

          {/* subtitlu */}
          <p className="hero__subtitle animate-fade-up" style={{ animationDelay: "120ms" }}>
            Caută orice oraș și descoperă vreme în timp real,
            fotografii și informații despre locul tău de vis.
          </p>

          {/* searchbar mare */}
          <div className="hero__search animate-fade-up" style={{ animationDelay: "240ms" }}>
            <SearchBar />
          </div>

          {/* sugestii rapide de cautare */}
          <div className="hero__suggestions animate-fade-up" style={{ animationDelay: "360ms" }}>
            <span className="hero__suggestions-label">Popular:</span>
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

        {/* Galerie cu imagini — integrata vizual sub hero, fara separator */}
        <div className="animate-fade-up" style={{ animationDelay: "480ms" }}>
          <HomeCityGallery />
        </div>

      </div>

    </main>
  );
}

export default Home;
