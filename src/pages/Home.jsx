import React from "react";
import { SearchBar } from "../components/SearchBar";
import { HomeCityGallery } from "../components/images/HomeCityGallery";
import "../styles/home.css";

export function Home() {
  return (
    <main className="home-page">

      {}
      <div className="home-page__unified">

        {}
        <div className="hero__content">

          {}
          <h1 className="hero__title animate-fade-up" style={{ animationDelay: "0ms" }}>
            Explorează lumea,<br />
            <span className="hero__title-accent">un oraș odată</span>
          </h1>

          {}
          <p className="hero__subtitle animate-fade-up" style={{ animationDelay: "120ms" }}>
            Caută orice oraș și descoperă vreme în timp real,
            fotografii și informații despre locul tău de vis.
          </p>

          {}
          <div className="hero__search animate-fade-up" style={{ animationDelay: "240ms" }}>
            <SearchBar />
          </div>

          {}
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

        {}
        <div className="animate-fade-up" style={{ animationDelay: "480ms" }}>
          <HomeCityGallery />
        </div>

      </div>

    </main>
  );
}

export default Home;
