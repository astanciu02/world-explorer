import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
import "../styles/searchbar.css";
import Button from 'react-bootstrap/Button';
import { useTrackSearch } from "../hooks/useTrackSearch";











export function SearchBar({ compact = false }) {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const trackSearch = useTrackSearch();

  const handleSearch = async () => {
    const trimmed = query.trim();
    if (!trimmed) return;
    trackSearch(trimmed);
    navigate(`/city/${encodeURIComponent(trimmed)}`);
    setQuery("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleSearch();
  };

  const handleChange = (e) => {
    setQuery(e.target.value);
  };

  const containerClass = `searchbar ${compact ? "searchbar--compact" : "searchbar--hero"}`;

  return (
    <div className={containerClass} role="search">

      <input
        id={compact ? "city-search-input-nav" : "city-search-input-hero"}
        className="searchbar__input"
        type="text"
        value={query}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        placeholder={compact ? "Caută un oraș..." : "Introdu numele unui oraș..."}
        aria-label="Caută un oraș"
        autoComplete="off"
        spellCheck={false}
      />

      <Button
        id={compact ? "city-search-btn-nav" : "city-search-btn-hero"}
        className="searchbar__btn"
        type="button"
        onClick={handleSearch}
        aria-label="Caută"
        title="Caută orașul"
      >
        <Search
          size={compact ? 16 : 20}
          color="#fff"
          strokeWidth={2.5}
          aria-hidden="true"
        />
      </Button>

    </div>
  );
}

export default SearchBar;
