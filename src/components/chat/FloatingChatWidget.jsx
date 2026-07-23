import React, { useState, useEffect, useRef, useContext } from "react";
import { useParams } from "react-router-dom";
import { MessageSquare, X, Send, ChevronRight } from "lucide-react";
import { SubscriptionContext } from "../../store/Subscription/context";
import { LanguageContext } from "../../store/Language/context.js";
import { getGeminiEndpoint, GEMINI_MODELS } from "../../services/api/endpoint-ai-gemeni";
import "../../styles/floatingChatWidget.css";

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

const parseMarkdown = (text) => {
  if (!text) return "";
  
  // 1. Clean bullet points at the start of any line
  const cleanedText = text.replace(/^(\s*)[*-]\s+/gm, "$1• ");

  // 2. Parse bold (**text**) and italic (*text*)
  const regex = /(\*\*([^\s*](?:[^*]*?[^\s*])?)\*\*|\*([^\s*](?:[^*]*?[^\s*])?)\*)/g;
  const parts = [];
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(cleanedText)) !== null) {
    const matchIndex = match.index;
    if (matchIndex > lastIndex) {
      parts.push(cleanedText.substring(lastIndex, matchIndex));
    }

    if (match[2] !== undefined) {
      // Bold matched
      parts.push(<strong key={matchIndex}>{match[2]}</strong>);
    } else if (match[3] !== undefined) {
      // Italic matched
      parts.push(<em key={matchIndex}>{match[3]}</em>);
    }

    lastIndex = regex.lastIndex;
  }

  if (lastIndex < cleanedText.length) {
    parts.push(cleanedText.substring(lastIndex));
  }

  return parts.length > 0 ? parts : cleanedText;
};

export function FloatingChatWidget() {
  const { incrementGeminiUsage, canUseGemini, activePlanId } = useContext(SubscriptionContext);
  const { language } = useContext(LanguageContext);
  const params = useParams();

  // Try to find if user is currently inside a city details page
  const currentCity = params.city || null;

  const [isOpen, setIsOpen] = useState(false);
  const [showBubble, setShowBubble] = useState(true);
  const [activeScreen, setActiveScreen] = useState("welcome"); // "welcome" or "chat"
  
  // Input and loading states
  const [inputVal, setInputVal] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([]);

  const messagesEndRef = useRef(null);

  // Auto Scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // Hide bubble after 8 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowBubble(false);
    }, 10000);
    return () => clearTimeout(timer);
  }, []);

  const isGoldOrPlatinum = activePlanId === "GOLD" || activePlanId === "PLATINUM";
  if (!isGoldOrPlatinum) return null;

  // Text translations based on language
  const texts = {
    ro: {
      bubbleText: "Bună! Sunt asistentul tău personal de călătorie. Te voi ajuta cu itinerarii, cazare, restaurante sau orice întrebări ai despre orașele lumii. Gata de drum? 😊",
      headerTitle: "Asistent Inteligent WorldExplorer",
      headerSubtitle: currentCity 
        ? `Gata de explorat ${currentCity}? Hai să discutăm despre atracții, cazare, legende sau orice alt detaliu! 🗺️`
        : "Planifici o vacanță? Întreabă-mă orice despre destinațiile tale preferate din întreaga lume! ✈️",
      newConvo: "Conversație nouă",
      replyTime: "De obicei răspundem în câteva secunde",
      inputPlaceholder: currentCity 
        ? `Întreabă despre ${currentCity} (obiective, cazare, restaurante)...`
        : "Întreabă despre orice oraș din lume...",
      welcomeResponse: currentCity 
        ? `Salutare! Sunt ghidul tău inteligent pentru ${currentCity}. Cu ce detalii vrei să începem? Îți pot recomanda cele mai bune hoteluri, restaurante tradiționale sau obiective turistice importante.`
        : "Salutare! Sunt asistentul tău personal WorldExplorer. Despre ce oraș vrei să povestim astăzi?",
      limitReached: "Ne pare rău, dar ai atins limita zilnică de întrebări AI pe planul tău. Upgradează abonamentul pentru acces nelimitat!"
    },
    en: {
      bubbleText: "Hello! I'm your personal travel assistant. I will help you with itineraries, hotels, restaurants, or any questions about world cities. Ready? 😊",
      headerTitle: "WorldExplorer Smart Assistant",
      headerSubtitle: currentCity 
        ? `Ready to explore ${currentCity}? Let's chat about sights, hotels, legends or any other detail! 🗺️`
        : "Planning a trip? Ask me anything about your favorite destinations around the world! ✈️",
      newConvo: "New Conversation",
      replyTime: "We typically reply in a few seconds",
      inputPlaceholder: currentCity 
        ? `Ask about ${currentCity} (attractions, stays, restaurants)...`
        : "Ask about any city in the world...",
      welcomeResponse: currentCity 
        ? `Hello! I'm your smart guide for ${currentCity}. Where should we start? I can suggest the best hotels, traditional restaurants, or main tourist sights.`
        : "Hello! I'm your WorldExplorer personal assistant. What city do you want to talk about today?",
      limitReached: "Sorry, you have reached your daily AI query limit. Upgrade your subscription for unlimited access!"
    }
  };

  const currentTexts = texts[language] || texts.ro;

  // Initialize welcome message when starting chat
  const startNewConversation = () => {
    setMessages([
      {
        id: Date.now(),
        text: currentTexts.welcomeResponse,
        sender: "bot"
      }
    ]);
    setActiveScreen("chat");
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!inputVal.trim() || loading) return;

    if (!canUseGemini()) {
      setMessages((prev) => [
        ...prev,
        { id: Date.now(), text: inputVal, sender: "user" },
        { id: Date.now() + 1, text: currentTexts.limitReached, sender: "bot" }
      ]);
      setInputVal("");
      return;
    }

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
      const cityContext = currentCity ? `for ${currentCity}` : "globally";
      const systemInstruction = `You are a real-time, highly intelligent AI travel assistant guiding ${cityContext}.
IMPORTANT RULES:
1. Analyze the user's question carefully. If there is a contradiction, error, or trick in their question (e.g. asking to stay/caza at a restaurant, or eat at a museum), politely point out the contradiction first before offering logical alternatives. For example, explain that restaurants are for eating, not sleeping, and then recommend hotels/pensions.
2. Maintain a natural, helpful, human conversation. Do not sound like a static database or a set of canned labels.
3. Keep answers concise, direct, engaging, and completely in ${languageName} with flawless spelling and grammar.
4. Keep the context of the conversation in mind.`;

      // Filter out welcome message to start contents list with a user message
      const history = messages
        .filter((msg, idx) => idx > 0)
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
        throw lastError || new Error("Connection failed.");
      }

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
      console.error("Gemini Widget Error:", err);
      setTimeout(() => {
        setMessages((prev) => [
          ...prev,
          {
            id: Date.now() + 1,
            text: language === "ro"
              ? `Scuze, conexiunea cu creierul AI este momentan indisponibilă. Referitor la „${userMessage.text}”, îți sugerez să verifici secțiunea de recomandări din pagină!`
              : `Sorry, the connection with the AI is temporarily unavailable. Regarding "${userMessage.text}", I suggest checking the recommendations in the page!`,
            sender: "bot"
          }
        ]);
      }, 1000);
    } finally {
      setLoading(false);
    }
  };

  const handleFabClick = () => {
    setIsOpen(!isOpen);
    setShowBubble(false);
  };

  return (
    <div className="floating-chat">
      {/* Welcome Bubble Notification */}
      {showBubble && !isOpen && (
        <div className="floating-chat__bubble">
          <button 
            className="floating-chat__bubble-close" 
            onClick={() => setShowBubble(false)}
            aria-label="Close message"
          >
            <X size={14} />
          </button>
          <p className="floating-chat__bubble-text">
            {currentTexts.bubbleText}
          </p>
        </div>
      )}

      {/* Floating Action Button (FAB) */}
      <div 
        className={`floating-chat__fab ${isOpen ? "floating-chat__fab--open" : ""}`}
        onClick={handleFabClick}
        role="button"
        aria-label="Open chat assistant"
      >
        {isOpen ? (
          <X className="floating-chat__fab-icon" />
        ) : (
          <>
            <MessageSquare className="floating-chat__fab-icon" />
            <div className="floating-chat__badge">1</div>
          </>
        )}
      </div>

      {/* Active Chat Window */}
      {isOpen && (
        <div className="floating-chat__window">
          {/* Header */}
          <div className="floating-chat__header">
            <h4 className="floating-chat__header-title">
              {currentTexts.headerTitle}
            </h4>
            <p className="floating-chat__header-subtitle">
              {currentTexts.headerSubtitle}
            </p>
          </div>

          {/* Screens */}
          {activeScreen === "welcome" ? (
            /* Welcome / Conversation Opener Screen */
            <div className="floating-chat__intro">
              <div 
                className="floating-chat__intro-card"
                onClick={startNewConversation}
              >
                <div>
                  <div className="floating-chat__intro-card-title">
                    {currentTexts.newConvo}
                  </div>
                  <div className="floating-chat__intro-card-desc">
                    {currentTexts.replyTime}
                  </div>
                </div>
                <ChevronRight className="floating-chat__intro-card-arrow" size={20} />
              </div>
            </div>
          ) : (
            /* Active Message Thread Screen */
            <div className="floating-chat__chat-area">
              <div className="floating-chat__messages">
                {messages.map((msg) => (
                  <div 
                    key={msg.id}
                    className={`floating-chat__msg-wrapper floating-chat__msg-wrapper--${msg.sender}`}
                  >
                    <div className="floating-chat__msg-bubble">
                      {parseMarkdown(msg.text)}
                    </div>
                  </div>
                ))}
                {loading && (
                  <div className="floating-chat__loader">
                    <div className="floating-chat__loader-dot" />
                    <div className="floating-chat__loader-dot" />
                    <div className="floating-chat__loader-dot" />
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Chat Input form */}
              <form className="floating-chat__input-bar" onSubmit={handleSend}>
                <input 
                  type="text"
                  className="floating-chat__input"
                  placeholder={currentTexts.inputPlaceholder}
                  value={inputVal}
                  onChange={(e) => setInputVal(e.target.value)}
                  disabled={loading}
                />
                <button 
                  type="submit"
                  className="floating-chat__send-btn"
                  disabled={!inputVal.trim() || loading}
                >
                  <Send size={15} />
                </button>
              </form>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default FloatingChatWidget;
