import React, { useState, useEffect } from "react";
import { useCityImages } from "../../hooks/useCityImages";
import { Camera, X, ChevronLeft, ChevronRight } from "lucide-react";


export function CityImageGallery({ city, count = 6 }) {
  const { images, loading, error, isHD } = useCityImages(city, count);
  const [activeImageIndex, setActiveImageIndex] = useState(null);

  useEffect(() => {
    if (activeImageIndex === null) return;
    
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setActiveImageIndex(null);
      } else if (e.key === "ArrowLeft") {
        setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
      } else if (e.key === "ArrowRight") {
        setActiveImageIndex((prev) => (prev + 1) % images.length);
      }
    };
    
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeImageIndex, images.length]);

  if (loading) {
    return (
      <div className="city-gallery">
        <div className="city-gallery__skeleton-grid">
          {Array.from({ length: count }).map((_, i) => (
            <div key={i} className="city-gallery__skeleton-card">
              <div className="city-gallery__skeleton-shine" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error || images.length === 0) return null;

  return (
    <div className="city-gallery" style={{ position: "relative" }}>
      <div 
        style={{ 
          position: "absolute", 
          top: "-35px", 
          right: "0", 
          fontSize: "0.75rem", 
          background: isHD ? "rgba(16, 185, 129, 0.1)" : "rgba(245, 158, 11, 0.1)",
          border: isHD ? "1px solid rgba(16, 185, 129, 0.2)" : "1px solid rgba(245, 158, 11, 0.2)",
          color: isHD ? "var(--color-success)" : "var(--color-warning)",
          padding: "4px 8px", 
          borderRadius: "var(--radius-sm)",
          fontWeight: 600,
          display: "flex",
          alignItems: "center",
          gap: "4px",
          zIndex: 10
        }}
      >
        <span>📸 Calitate Imagini: {isHD ? "HD Pro 💎" : "Standard 📷"}</span>
      </div>
      <div className="city-gallery__grid">
        {images.map((img, index) => (
          <div
            key={img.id}
            className={`city-gallery__item ${index === 0 ? "city-gallery__item--featured" : ""}`}
          >
            <img
              src={img.url}
              alt={img.alt}
              className="city-gallery__img"
              loading="lazy"
              onClick={() => setActiveImageIndex(index)}
              style={{ cursor: "pointer" }}
            />
            <div className="city-gallery__credit">
              <Camera size={10} />
              <a
                href={img.photographerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="city-gallery__credit-link"
              >
                {img.photographer}
              </a>
            </div>
          </div>
        ))}
      </div>

      {activeImageIndex !== null && (
        <div 
          className="city-gallery__lightbox"
          onClick={() => setActiveImageIndex(null)}
        >
          <button 
            className="city-gallery__lightbox-close"
            onClick={(e) => { e.stopPropagation(); setActiveImageIndex(null); }}
            aria-label="Close image"
          >
            <X size={24} />
          </button>
          
          <button 
            className="city-gallery__lightbox-nav city-gallery__lightbox-nav--prev"
            onClick={(e) => {
              e.stopPropagation();
              setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
            }}
            aria-label="Previous image"
          >
            <ChevronLeft size={36} />
          </button>
          
          <div className="city-gallery__lightbox-content" onClick={(e) => e.stopPropagation()}>
            <img 
              src={images[activeImageIndex].url} 
              alt={images[activeImageIndex].alt} 
              className="city-gallery__lightbox-img" 
            />
            {images[activeImageIndex].photographer && (
              <div className="city-gallery__lightbox-caption">
                <span>📷 {images[activeImageIndex].photographer}</span>
              </div>
            )}
          </div>
          
          <button 
            className="city-gallery__lightbox-nav city-gallery__lightbox-nav--next"
            onClick={(e) => {
              e.stopPropagation();
              setActiveImageIndex((prev) => (prev + 1) % images.length);
            }}
            aria-label="Next image"
          >
            <ChevronRight size={36} />
          </button>
        </div>
      )}
    </div>
  );
}
