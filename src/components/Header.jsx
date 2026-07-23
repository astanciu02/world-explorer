import React, { useState, useEffect, useRef, useContext } from "react";
import { Link, useLocation } from "react-router-dom";
import { Globe, Heart, Mail, Menu } from "lucide-react";
import { SearchBar } from "./SearchBar";
import { ThemeContext } from "../store/Theme/context.js";
import { setLightTheme, setDarkTheme } from "../store/Theme/actions.js";
import { FavoritesContext } from "../store/Favorites/context.js";
import { SubscriptionContext } from "../store/Subscription/context.js"; // Import SubscriptionContext
import { SignInButton, UserButton, useAuth, useUser } from "@clerk/react";
import { LanguageContext } from "../store/Language/context.js"; // Import LanguageContext
import "../styles/header.css";












export function Header() {
   const { themeState, themeDispatch } = useContext(ThemeContext);
   const { favoritesState } = useContext(FavoritesContext);
   const { activePlan } = useContext(SubscriptionContext); // Get activePlan from context
   const { language, setLanguage, t } = useContext(LanguageContext); // Use LanguageContext
   const { isSignedIn } = useAuth();
   const { user } = useUser();

   const isAdmin = user?.publicMetadata?.role === "admin";

  const theme = themeState.theme;

  function handleThemeChange() {
    let actionresult;

    if (theme === 'DARK') {
      actionresult = setLightTheme();
      themeDispatch(actionresult);
    } else if (theme === 'LIGHT') {
      actionresult = setDarkTheme();
      themeDispatch(actionresult);
    }
  }

  const location = useLocation();

  const [isScrolled, setIsScrolled] = useState(false);

  const isHomePage = location.pathname === "/";

  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 80);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const showNavSearch = !isHomePage;

  const linkClass = (to) => {
    const isActive =
      to === "/" ? location.pathname === "/" : location.pathname.startsWith(to);
    return `navbar__link ${isActive ? "navbar__link--active" : ""}`.trim();
  };

  return (
    <>
    {}
    <nav
      className={`navbar ${isScrolled ? "navbar--scrolled" : ""}`}
      role="navigation"
      aria-label="world-explorer-home"
    >
      <div className="navbar__inner">

        <Link to="/" className="navbar__logo" aria-label="WorldExplorer - Acasă">
          <span className="navbar__logo-icon" aria-hidden="true">
            <Globe size={20} color="#fff" strokeWidth={2.5} />
          </span>
          <span>WorldExplorer</span>
        </Link>

        {}
        {}
        <div className={`navbar__center navbar__search-slot ${showNavSearch ? "navbar__search-slot--visible" : ""}`}>
          {}
          {showNavSearch && <SearchBar compact />}
        </div>

        <nav className="navbar__links">
          <Link to="/" className={linkClass("/")} aria-label="Mergi la pagina principală">
            <Globe size={17} strokeWidth={2} aria-hidden="true" />
            <span>{t("home")}</span>
          </Link>

          <Link to="/favorites" className={linkClass("/favorites")} aria-label="Mergi la favorite">
            <Heart size={17} strokeWidth={2} aria-hidden="true" />
            <span>{t("favorites")}</span><span>{favoritesState.cities.length > 0 ? ` (${favoritesState.cities.length})` : ""}</span>
          </Link>

          <Link to="/contact" className={linkClass("/contact")} aria-label="Mergi la contact">
            <Mail size={17} strokeWidth={2} aria-hidden="true" />
            <span>{t("contact")}</span>
          </Link>

          {!isSignedIn ? (
            <SignInButton mode="modal">
              <button className="navbar__clerk-signin">{t("signIn")}</button>
            </SignInButton>
          ) : (
            <UserButton afterSignOutUrl="/" />
          )}

          <div className="navbar__burger-container" ref={dropdownRef}>
            <button
              className={`navbar__burger-btn ${menuOpen ? "navbar__burger-btn--active" : ""}`}
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Toggle settings menu"
            >
              <Menu size={20} />
            </button>

            {menuOpen && (
              <div className="navbar__dropdown">
                <Link
                  to="/pricing"
                  className="navbar__dropdown-link"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Vezi abonamentele premium"
                >
                  <span>💳</span>
                  <span>{t("subscription")}: <strong style={{ color: "var(--color-accent)", fontWeight: 700 }}>{activePlan.name}</strong></span>
                </Link>

                {isAdmin && (
                  <Link
                    to="/admin-dashboard"
                    className="navbar__dropdown-link"
                    onClick={() => setMenuOpen(false)}
                    aria-label="Admin Dashboard"
                  >
                    <span>🛡️</span>
                    <span>Admin</span>
                  </Link>
                )}

                <div className="navbar__dropdown-lang-wrapper">
                  <span className="navbar__dropdown-lang-label">
                    🌐 {t("languageLabel")}
                  </span>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="navbar__lang-select"
                    style={{
                      width: "100%",
                      background: "rgba(0,0,0,0.2)",
                      border: "1px solid rgba(255,255,255,0.1)",
                      color: "#fff",
                      borderRadius: "6px",
                      padding: "8px 10px",
                      fontSize: "0.85rem",
                      fontWeight: "700",
                      cursor: "pointer",
                      outline: "none"
                    }}
                  >
                    <option value="ro" style={{ background: "#0f0f1c", color: "#fff" }}>RO 🇷🇴</option>
                    <option value="en" style={{ background: "#0f0f1c", color: "#fff" }}>EN 🇬🇧</option>
                    <option value="de" style={{ background: "#0f0f1c", color: "#fff" }}>DE 🇩🇪</option>
                    <option value="fr" style={{ background: "#0f0f1c", color: "#fff" }}>FR 🇫🇷</option>
                    <option value="es" style={{ background: "#0f0f1c", color: "#fff" }}>ES 🇪🇸</option>
                    <option value="it" style={{ background: "#0f0f1c", color: "#fff" }}>IT 🇮🇹</option>
                    <option value="ru" style={{ background: "#0f0f1c", color: "#fff" }}>RU 🇷🇺</option>
                  </select>
                </div>

                <button 
                  className="navbar__dropdown-theme-btn"
                  onClick={() => {
                    handleThemeChange();
                    setMenuOpen(false);
                  }}
                >
                  {theme === 'DARK' ? t("themeLight") : t("themeDark")}
                </button>
              </div>
            )}
          </div>
        </nav>
      </div>
    </nav>
    </>
  );
}

export default Header;
