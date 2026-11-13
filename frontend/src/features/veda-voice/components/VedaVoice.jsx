import React, { useState } from "react";
import { Mic, Bot, ArrowLeft } from "lucide-react";
import { LiveTranslatorView } from "./LiveTranslatorView";
import { AIAssistantView } from "./AIAssistantView";

export default function VedaVoice({ onBackToHome }) {
  // Main Feature Mode Switch: 'translator' | 'copilot'
  const [activeFeature, setActiveFeature] = useState("translator");

  return (
    <div style={{ minHeight: "85vh", background: "#1A0C0B", color: "#FAF6EE", padding: "1.5rem 1rem" }}>
      <div style={{ maxWidth: "1050px", margin: "0 auto", display: "flex", flexDirection: "column", gap: "1rem" }}>

        {/* Top Navigation Bar with Back Button & Feature Mode Selector */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
          {onBackToHome && (
            <button
              onClick={onBackToHome}
              style={{
                background: "rgba(255, 255, 255, 0.08)",
                border: "1px solid rgba(212, 175, 55, 0.4)",
                borderRadius: "10px",
                color: "#D4C7B8",
                padding: "6px 14px",
                fontSize: "0.85rem",
                fontWeight: 700,
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                transition: "all 0.2s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "rgba(212, 175, 55, 0.25)";
                e.currentTarget.style.color = "#FAF6EE";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "rgba(255, 255, 255, 0.08)";
                e.currentTarget.style.color = "#D4C7B8";
              }}
            >
              <ArrowLeft size={16} />
              <span>Back to Home</span>
            </button>
          )}

          {/* Primary Switcher: Real-Time Live Translator vs VEDA AI Travel Copilot */}
          <div style={{ display: "flex", gap: 8, background: "rgba(0, 0, 0, 0.5)", padding: 4, borderRadius: 14, border: "1px solid rgba(212, 175, 55, 0.3)" }}>
            <button
              onClick={() => setActiveFeature("translator")}
              style={{
                border: "none",
                padding: "8px 16px",
                borderRadius: 10,
                background: activeFeature === "translator" ? "linear-gradient(135deg, #D4AF37, #F59E0B)" : "transparent",
                color: activeFeature === "translator" ? "#1A0C0B" : "#D4C7B8",
                fontWeight: 800,
                fontSize: "0.85rem",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: 6,
                transition: "all 0.2s ease",
              }}
            >
              <Mic size={16} />
              <span>Live Voice Translator</span>
            </button>

            <button
              onClick={() => setActiveFeature("copilot")}
              style={{
                border: "none",
                padding: "8px 16px",
                borderRadius: 10,
                background: activeFeature === "copilot" ? "linear-gradient(135deg, #D4AF37, #F59E0B)" : "transparent",
                color: activeFeature === "copilot" ? "#1A0C0B" : "#D4C7B8",
                fontWeight: 800,
                fontSize: "0.85rem",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: 6,
                transition: "all 0.2s ease",
              }}
            >
              <Bot size={16} />
              <span>VEDA AI Travel Copilot</span>
            </button>
          </div>
        </div>

        {/* Render Selected Sub-Feature View */}
        {activeFeature === "translator" ? (
          <LiveTranslatorView onSwitchToCopilot={() => setActiveFeature("copilot")} />
        ) : (
          <AIAssistantView onSwitchToTranslator={() => setActiveFeature("translator")} />
        )}

      </div>
    </div>
  );
}
