import React, { useState, useRef, useEffect } from "react";
import {
  Bot,
  Send,
  User,
  Sparkles,
  Leaf,
  Trash2,
  MessageCircle,
  RotateCcw,
  Recycle,
  Search,
  AlertCircle,
  CheckCircle,
} from "lucide-react";

import "./AIChatbot.css";

const API_URL = "http://https://wastewise-ai-backend-dm2u.onrender.com/api/ai-chatbot/chat";
const SEGREGATION_API = "http://https://wastewise-ai-backend-dm2u.onrender.com/api/ai-chatbot/segregation";

const suggestions = [
  "How can I reduce household waste?",
  "What is waste segregation?",
  "How does WasteWise AI work?",
  "How can I report garbage problems?",
];

const initialMessage = {
  id: 1,
  sender: "bot",
  text: "Hello! 👋 Welcome to WasteWise AI Assistant. I am powered by Gemini AI + RAG. Ask me anything about waste management, recycling and environmental protection!",
  time: new Date(),
};

function AIChatbot() {
  const [messages, setMessages] = useState([initialMessage]);
  const [input, setInput] = useState("");
  const [language, setLanguage] = useState("English");
  const [loading, setLoading] = useState(false);

  // Waste segregation states
  const [wasteItem, setWasteItem] = useState("");
  const [segregationLoading, setSegregationLoading] = useState(false);
  const [segregationResult, setSegregationResult] = useState(null);
  const [segregationError, setSegregationError] = useState("");

  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  // Common token validation
  const getToken = () => {
    const token = localStorage.getItem("access_token");

    if (!token) {
      alert("Please login again to use AI Assistant.");
      return null;
    }

    return token;
  };

  // Existing Gemini + RAG Chatbot
  const sendMessage = async (text = input) => {
    const messageText = text.trim();

    if (!messageText || loading) return;

    const token = getToken();
    if (!token) return;

    const userMessage = {
      id: Date.now(),
      sender: "user",
      text: messageText,
      time: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          question: messageText,
          language,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "Unable to generate AI response."
        );
      }

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: "bot",
          text: data.answer,
          time: new Date(),
        },
      ]);
    } catch (error) {
      console.error("AI Chatbot Error:", error);

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: "bot",
          text: `Sorry! ${error.message}. Please try again.`,
          time: new Date(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  // NEW: AI Waste Segregation Recommendation
  const getSegregationRecommendation = async (e) => {
    e.preventDefault();

    const item = wasteItem.trim();

    if (!item || segregationLoading) return;

    const token = getToken();
    if (!token) return;

    setSegregationLoading(true);
    setSegregationResult(null);
    setSegregationError("");

    try {
      const response = await fetch(SEGREGATION_API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          waste_item: item,
          language,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "Unable to generate recommendation."
        );
      }

      setSegregationResult(data);
    } catch (error) {
      console.error("Waste Segregation Error:", error);
      setSegregationError(error.message);
    } finally {
      setSegregationLoading(false);
    }
  };

  // Clear conversation
  const clearChat = () => {
    setMessages([
      {
        ...initialMessage,
        id: Date.now(),
        time: new Date(),
      },
    ]);
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="ai-chat-page">

      {/* Header */}
      <div className="ai-chat-header">
        <div>
          <span className="ai-chat-label">
            INTELLIGENT ASSISTANT
          </span>

          <h1>AI Waste Assistant</h1>

          <p>
            Your smart companion for sustainable waste management.
          </p>
        </div>

        <div className="ai-header-icon">
          <Sparkles size={28} />
        </div>
      </div>

      {/* NEW: Waste Segregation Assistant */}
      <section className="segregation-section">

        <div className="segregation-heading">
          <div className="segregation-heading-icon">
            <Recycle size={25} />
          </div>

          <div>
            <span className="segregation-label">
              AI POWERED WASTE CLASSIFICATION
            </span>

            <h2>Waste Segregation Assistant</h2>

            <p>
              Enter any waste item to discover its category
              and the correct disposal method.
            </p>
          </div>
        </div>

        <form
          className="segregation-form"
          onSubmit={getSegregationRecommendation}
        >
          <label htmlFor="waste-item">
            What waste item do you want to dispose of?
          </label>

          <div className="segregation-input-row">
            <div className="segregation-input-wrapper">
              <Search size={20} />

              <input
                id="waste-item"
                type="text"
                value={wasteItem}
                onChange={(e) => setWasteItem(e.target.value)}
                placeholder="e.g. Plastic bottle, battery, vegetable peels..."
                maxLength={500}
              />
            </div>

            <button
              type="submit"
              className="segregation-submit-btn"
              disabled={!wasteItem.trim() || segregationLoading}
            >
              {segregationLoading ? (
                "Analyzing..."
              ) : (
                <>
                  <Sparkles size={17} />
                  Get Recommendation
                </>
              )}
            </button>
          </div>

          <div className="segregation-examples">
            <span>Try:</span>

            {["Vegetable peels", "Plastic bottle", "Battery", "Paper"].map(
              (item) => (
                <button
                  type="button"
                  key={item}
                  onClick={() => {
                    setWasteItem(item);
                    setSegregationResult(null);
                    setSegregationError("");
                  }}
                >
                  {item}
                </button>
              )
            )}
          </div>
        </form>

        {/* Loading */}
        {segregationLoading && (
          <div className="segregation-loading">
            <div className="segregation-spinner"></div>
            <p>AI is analyzing your waste item...</p>
          </div>
        )}

        {/* Error */}
        {segregationError && (
          <div className="segregation-error">
            <AlertCircle size={20} />
            <span>{segregationError}</span>
          </div>
        )}

        {/* Result */}
        {segregationResult && (
          <div className="segregation-result">

            <div className="segregation-result-header">
              <div className="segregation-success-icon">
                <CheckCircle size={22} />
              </div>

              <div>
                <h3>AI Recommendation Generated</h3>
                <p>
                  Analysis for: <strong>{segregationResult.waste_item}</strong>
                </p>
              </div>
            </div>

            <div className="segregation-category">
              <span>WASTE CATEGORY</span>
              <h2>
                <Leaf size={21} />
                {segregationResult.recommendation.match(
                  /(?:\*\*1\.\s*Waste Category:\*\*|1\.\s*Waste Category:)[\s\S]*?(?:\n\n|\n)/i
                )
                  ? segregationResult.recommendation
                      .match(/(?:\*\*1\.\s*Waste Category:\*\*|1\.\s*Waste Category:)\s*([\s\S]*?)(?:\n\n|\n)/i)[1]
                      .replace(/\*\*/g, "")
                      .trim()
                  : "See detailed recommendation below"}
              </h2>
            </div>

            <div className="segregation-recommendation">
              <h4>
                <Sparkles size={18} />
                Disposal & Environmental Guidance
              </h4>

              <div className="segregation-recommendation-text">
                {segregationResult.recommendation
                  .split("\n")
                  .map((line, index) => (
                    <p key={index}>
                      {line.replace(/\*\*/g, "")}
                    </p>
                  ))}
              </div>
            </div>

            <div className="segregation-footer">
              <span>
                Powered by Gemini AI + RAG
              </span>

              <button
                type="button"
                onClick={() => {
                  setSegregationResult(null);
                  setWasteItem("");
                  setSegregationError("");
                }}
              >
                <RotateCcw size={15} />
                Try Another Item
              </button>
            </div>

          </div>
        )}

      </section>

      <div className="ai-chat-layout">

        {/* Sidebar */}
        <aside className="ai-chat-sidebar">

          <div className="ai-bot-profile">
            <div className="ai-bot-avatar">
              <Bot size={30} />
            </div>

            <h3>WasteWise AI</h3>

            <span className="ai-online-status">
              <span></span> Gemini + RAG Connected
            </span>
          </div>

          <div className="ai-sidebar-divider"></div>

          {/* Language Selection */}
          <div className="ai-language-section">
            <label>Response Language</label>

            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            >
              <option value="English">English</option>
              <option value="Marathi">Marathi</option>
              <option value="Hindi">Hindi</option>
            </select>
          </div>

          {/* Capabilities */}
          <div className="ai-capabilities">
            <h4>
              <Leaf size={17} /> I can help with
            </h4>

            <p>♻️ Waste Segregation</p>
            <p>🌱 Recycling & Composting</p>
            <p>🗑️ Garbage Complaints</p>
            <p>📊 Waste Management</p>
            <p>🚛 Collection Information</p>
          </div>

          <button
            className="ai-clear-btn"
            onClick={clearChat}
          >
            <Trash2 size={17} />
            Clear Conversation
          </button>

        </aside>

        {/* Main Chat */}
        <main className="ai-chat-main">

          <div className="ai-chat-topbar">

            <div className="ai-chat-topbar-info">
              <div className="ai-small-avatar">
                <Bot size={20} />
              </div>

              <div>
                <h3>WasteWise Assistant</h3>
                <span>Gemini AI + RAG Knowledge Assistant</span>
              </div>
            </div>

            <button
              className="ai-reset-icon"
              onClick={clearChat}
              title="Reset conversation"
            >
              <RotateCcw size={18} />
            </button>

          </div>

          {/* Messages */}
          <div className="ai-messages-area">

            {messages.map((message) => (

              <div
                key={message.id}
                className={`ai-message-row ${message.sender}`}
              >

                <div className="ai-message-avatar">
                  {message.sender === "bot" ? (
                    <Bot size={18} />
                  ) : (
                    <User size={18} />
                  )}
                </div>

                <div className="ai-message-content">

                  <div className="ai-message-bubble">
                    {message.text}
                  </div>

                  <span className="ai-message-time">
                    {formatTime(message.time)}
                  </span>

                </div>

              </div>

            ))}

            {loading && (
              <div className="ai-message-row bot">

                <div className="ai-message-avatar">
                  <Bot size={18} />
                </div>

                <div className="ai-typing">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>

              </div>
            )}

            <div ref={messagesEndRef} />

          </div>

          {/* Suggestions */}
          <div className="ai-suggestions">

            <span>Try asking:</span>

            <div>
              {suggestions.map((suggestion, index) => (

                <button
                  key={index}
                  onClick={() => sendMessage(suggestion)}
                  disabled={loading}
                >
                  {suggestion}
                </button>

              ))}
            </div>

          </div>

          {/* Input */}
          <div className="ai-input-area">

            <div className="ai-input-wrapper">

              <MessageCircle size={20} />

              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask anything about waste management..."
                rows="1"
              />

              <button
                onClick={() => sendMessage()}
                disabled={!input.trim() || loading}
                className="ai-send-btn"
              >
                <Send size={19} />
              </button>

            </div>

            <p>
              WasteWise AI · Gemini + RAG · ChromaDB Knowledge Base
            </p>

          </div>

        </main>

      </div>

      <div className="ai-demo-notice">
        <Sparkles size={16} />

        Gemini AI + RAG are connected through FastAPI.
        Knowledge retrieval is powered by ChromaDB.
      </div>

    </div>
  );
}

export default AIChatbot;