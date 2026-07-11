import React, { useState, useEffect, useContext } from "react";
import { Link, useLocation } from "react-router-dom";
import { Globe, Heart, Mail } from "lucide-react";
import { SearchBar } from "./SearchBar";
import Button from "react-bootstrap/Button";
import { ThemeContext } from "../store/Theme/context.js";
import { setLightTheme, setDarkTheme } from "../store/Theme/actions.js";
import { FavoritesContext } from "../store/Favorites/context.js";
import { SignInButton, UserButton, useAuth, useUser } from "@clerk/react";
import "../styles/header.css";












export function Header() {
   const { themeState, themeDispatch } = useContext(ThemeContext);
   const { favoritesState } = useContext(FavoritesContext);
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
            <span>Home</span>
          </Link>

          <Link to="/favorites" className={linkClass("/favorites")} aria-label="Mergi la favorite">
            <Heart size={17} strokeWidth={2} aria-hidden="true" />
            <span>Favorites</span><span>{favoritesState.cities.length > 0 ? ` (${favoritesState.cities.length})` : ""}</span>
          </Link>

          <Link to="/contact" className={linkClass("/contact")} aria-label="Mergi la contact">
            <Mail size={17} strokeWidth={2} aria-hidden="true" />
            <span>Contact</span>
          </Link>

          {}
          {isAdmin && (
            <Link
              to="/admin-dashboard"
              className={linkClass("/admin-dashboard")}
              aria-label="Admin Dashboard"
            >
              <span>🛡️</span>
              <span>Admin</span>
            </Link>
          )}
          <Button onClick={handleThemeChange}>
            {theme === 'DARK' ? '☀️ Light' : '🌙 Dark'}
          </Button>

          {}
          {!isSignedIn ? (
            <SignInButton mode="modal">
              <button className="navbar__clerk-signin">Sign In</button>
            </SignInButton>
          ) : (
            <UserButton afterSignOutUrl="/" />
          )}
        </nav>
      </div>
    </nav>
    </>
  );
}

export default Header;
