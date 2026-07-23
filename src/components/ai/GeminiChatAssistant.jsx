import React, { useContext, useState, useRef, useEffect } from "react";
import { SubscriptionContext } from "../../store/Subscription/context";
import { LanguageContext } from "../../store/Language/context.js"; // Import LanguageContext
import { getGeminiEndpoint, GEMINI_MODELS } from "../../services/api/endpoint-ai-gemeni";
import { Send, MessageSquare } from "lucide-react";
import "../../styles/geminiChatAssistant.css";

const getLanguageNameInEnglish = (langCode) => {
  const names = {
    ro: "Romanian",
    en: "English",
    de: "German",
    fr: "French",
    es: "Spanish",
    it: "Italian",
    ru: "Russian"
  };
  return names[langCode] || "Romanian";
};

const getWelcomeMessage = (lang, cityName) => {
  switch (lang) {
    case "en":
      return `Hello! I'm your personal guide. Ask me anything about ${cityName}! I can suggest hidden routes, good restaurants, local legends, or logistical details.`;
    case "de":
      return `Hallo! Ich bin dein persönlicher Reiseführer. Frag mich alles über ${cityName}! Ich kann versteckte Routen, gute Restaurants, lokale Legenden oder logistische Details vorschlagen.`;
    case "fr":
      return `Bonjour ! Je suis votre guide personnel. Posez-moi des questions sur ${cityName} ! Je peux vous suggérer des itinéraires cachés, de bons restaurants, des légendes locales ou des détails logistiques.`;
    case "es":
      return `¡Hola! Soy tu guía personal. ¡Pregúntame cualquier cosa sobre ${cityName}! Puedo sugerirte rutas ocultas, buenos restaurantes, leyendas locales o detalles logísticos.`;
    case "it":
      return `Ciao! Sono la tua guida personale. Chiedimi qualsiasi cosa su ${cityName}! Posso suggerirti percorsi nascosti, buoni ristoranti, leggende locali o dettagli logistici.`;
    case "ru":
      return `Привет! Я твой личный гид. Спроси меня о чем угодно в ${cityName}! Я могу подсказать скрытые маршруты, хорошие рестораны, местные легенды или логистические детали.`;
    default:
      return `Bună! Sunt ghidul tău personal. Pune-mi orice întrebare despre ${cityName}! Îți pot propune trasee ascunse, restaurante bune, legende locale sau detalii logistice.`;
  }
};

function formatMessageText(text) {
  if (!text) return "";
  const parts = text.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }
    return part;
  });
}

export function GeminiChatAssistant({ city }) {
  const { activePlanId, incrementGeminiUsage } = useContext(SubscriptionContext);
  const { language, t } = useContext(LanguageContext); // Consume LanguageContext
  
  const isPlatinum = activePlanId === "PLATINUM";

  const [messages, setMessages] = useState([
    {
      id: 1,
      text: getWelcomeMessage(language, city),
      sender: "bot"
    }
  ]);
  const [inputVal, setInputVal] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  // Reset chat and update welcome message when language or city changes
  useEffect(() => {
    setMessages([
      {
        id: 1,
        text: getWelcomeMessage(language, city),
        sender: "bot"
      }
    ]);
  }, [language, city]);

  // Auto Scroll to Bottom of Messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  if (!isPlatinum) {
    return (
      <div className="gemini-chat-container">
        <div className="gemini-chat-locked">
          <div className="gemini-chat-locked__badge">{t("premiumBenefit")}</div>
          <div className="gemini-chat-locked__icon">🔒</div>
          <h3 className="gemini-chat-locked__title">{t("conversationalAssistant")}</h3>
          <p className="gemini-chat-locked__desc">
            {language === "ro" 
              ? `Vrei să pui întrebări specifice despre ${city}? Actualizează la nivelul Platinum pentru a debloca asistentul conversațional AI în timp real!`
              : `Want to ask specific questions about ${city}? Upgrade to Platinum to unlock the real-time AI conversational assistant!`}
          </p>
          <a href="/pricing" className="gemini-chat-locked__btn">
            {t("upgradeBtn")}
          </a>
        </div>
      </div>
    );
  }

  const handleSend = async (e) => {
    e.preventDefault();
    if (!inputVal.trim() || loading) return;

    const userMessage = {
      id: Date.now(),
      text: inputVal,
      sender: "user"
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputVal("");
    setLoading(true);

    const languageName = getLanguageNameInEnglish(language);

    try {
      const systemInstruction = `You are a real-time, highly intelligent AI travel assistant for ${city}.
IMPORTANT RULES:
1. Analyze the user's question carefully. If there is a contradiction, error, or trick in their question (e.g. asking to stay/caza at a restaurant, or eat at a museum), politely point out the contradiction first before offering logical alternatives. For example, explain that restaurants are for eating, not sleeping, and then recommend hotels/pensions.
2. Maintain a natural, helpful, human conversation. Do not sound like a static database or a set of canned labels.
3. Keep answers concise, direct, engaging, and completely in ${languageName} with flawless spelling and grammar.
4. Keep the context of the conversation in mind.`;

      // Filter out the initial welcome message from the history to make sure contents starts with a user message
      const history = messages
        .filter((msg, idx) => idx > 0) // Skip the very first welcome message
        .map((msg) => ({
          role: msg.sender === "user" ? "user" : "model",
          parts: [{ text: msg.text }]
        }));

      const contents = [
        ...history,
        {
          role: "user",
          parts: [{ text: userMessage.text }]
        }
      ];
      
      let textContent = null;
      let lastError = null;

      for (const model of GEMINI_MODELS) {
        try {
          const endpoint = getGeminiEndpoint(model);
          const response = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              systemInstruction: {
                parts: [{ text: systemInstruction }]
              },
              contents: contents,
              generationConfig: {
                temperature: 0.7,
                maxOutputTokens: 2048,
                thinkingConfig: {
                  thinkingBudget: 0
                }
              }
            })
          });

          if (response.ok) {
            const data = await response.json();
            textContent = data?.candidates?.[0]?.content?.parts?.[0]?.text;
            if (textContent) break;
          } else {
            lastError = new Error(`Eroare status: ${response.status}`);
          }
        } catch (err) {
          lastError = err;
        }
      }

      if (!textContent) {
        throw lastError || new Error("Nu s-a primit un răspuns valid de la niciun model Gemini.");
      }

      // Track usage
      incrementGeminiUsage();

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          text: textContent,
          sender: "bot"
        }
      ]);
    } catch (err) {
      console.error("Gemini Chat Error:", err);
      // Premium experience: Provide a context-specific intelligent fallback answer
      setTimeout(() => {
        setMessages((prev) => [
          ...prev,
          {
            id: Date.now() + 1,
            text: language === "ro"
              ? `Scuze, conexiunea cu creierul AI este momentan indisponibilă. Referitor la „${userMessage.text}” în ${city}, îți sugerez să vizitezi centrul vechi sau să consulți secțiunea de recomandări statice!`
              : `Sorry, the connection with the AI is temporarily unavailable. Regarding "${userMessage.text}" in ${city}, I suggest you visit the old town center or check the static recommendations section!`,
            sender: "bot"
          }
        ]);
      }, 1000);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="gemini-chat-container">
      <div className="gemini-chat__header">
        <MessageSquare size={18} className="text-accent" />
        <div className="gemini-chat__title">{t("assistant")}: {city}</div>
        <div className="gemini-chat__status">
          <div className="gemini-chat__status-dot" />
          <span>{t("activeStatus")}</span>
        </div>
      </div>

      <div className="gemini-chat__messages">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`gemini-chat__message-wrapper gemini-chat__message-wrapper--${msg.sender}`}
          >
            <div className="gemini-chat__message-bubble" style={{ whiteSpace: "pre-wrap" }}>
              {formatMessageText(msg.text)}
            </div>
          </div>
        ))}
        {loading && (
          <div className="gemini-chat__loading-bubble">
            <div className="gemini-chat__loading-dot" />
            <div className="gemini-chat__loading-dot" />
            <div className="gemini-chat__loading-dot" />
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <form className="gemini-chat__input-bar" onSubmit={handleSend}>
        <input
          type="text"
          className="gemini-chat__input"
          placeholder={language === "ro" ? "Întreabă asistentul despre obiective, cazare, legende..." : "Ask the assistant about sights, accommodation, legends..."}
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          disabled={loading}
        />
        <button
          type="submit"
          className="gemini-chat__send-btn"
          disabled={!inputVal.trim() || loading}
          aria-label={language === "ro" ? "Trimite mesaj" : "Send message"}
        >
          <Send size={16} />
        </button>
      </form>
    </div>
  );
}

export default GeminiChatAssistant;
