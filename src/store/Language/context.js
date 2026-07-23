import React, { createContext, useState, useEffect } from "react";
import { translations } from "./translations";

export const LanguageContext = createContext();

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem("app_language") || "ro";
  });

  useEffect(() => {
    localStorage.setItem("app_language", language);
  }, [language]);

  const t = (key, replacements = {}) => {
    const dict = translations[language] || translations.ro;
    let text = dict[key] || translations.ro[key] || key;
    
    Object.keys(replacements).forEach((placeholder) => {
      text = text.replace(`{${placeholder}}`, replacements[placeholder]);
    });
    
    return text;
  };

  const getLanguageNameInEnglish = () => {
    const names = {
      ro: "Romanian",
      en: "English",
      de: "German",
      fr: "French",
      es: "Spanish",
      it: "Italian",
      ru: "Russian"
    };
    return names[language] || "Romanian";
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, getLanguageNameInEnglish }}>
      {children}
    </LanguageContext.Provider>
  );
}

export default LanguageProvider;
