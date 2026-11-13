import React from "react";
import { X, MapPin, Star, Phone, Globe, Route, Tag, Clock } from "lucide-react";

export default function PlaceModal({ place, onClose, onGetDirections }) {
  if (!place) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        background: "rgba(0, 0, 0, 0.75)",
        backdropFilter: "blur(5px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
      }}
    >
      <div
        style={{
          background: "#1A0C0B",
          border: "1px solid #D4AF37",
          borderRadius: "20px",
          width: "100%",
          maxWidth: "520px",
          color: "#FAF6EE",
          boxShadow: "0 20px 50px rgba(0,0,0,0.8)",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          maxHeight: "90vh",
        }}
      >
        {/* Cover Image Header */}
        <div style={{ position: "relative", height: "200px", width: "100%" }}>
          <img
            src={place.image || "https://images.unsplash.com/photo-1548013146-72479768bada?w=500&auto=format&fit=crop&q=80"}
            alt={place.name}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
          <button
            onClick={onClose}
            style={{
              position: "absolute",
              top: 12,
              right: 12,
              background: "rgba(0,0,0,0.6)",
              border: "1px solid rgba(255,255,255,0.3)",
              color: "#ffffff",
              borderRadius: "50%",
              width: 32,
              height: 32,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            <X size={18} />
          </button>

          <div style={{ position: "absolute", bottom: 12, left: 12, display: "flex", gap: 6, flexWrap: "wrap" }}>
            <span
              style={{
                background: place.source === "community_added" || place.source === "community_verified" ? "#16a34a" : "#0284c7",
                color: "#ffffff",
                fontSize: "0.75rem",
                fontWeight: 800,
                padding: "3px 8px",
                borderRadius: 9999,
              }}
            >
              {place.source === "community_added" ? "Community Vendor" : place.source === "community_verified" ? "Verified Vendor" : "Mappls Place"}
            </span>

            {place.distance && (
              <span
                style={{
                  background: "rgba(26, 12, 11, 0.85)",
                  color: "#FFD700",
                  border: "1px solid #D4AF37",
                  fontSize: "0.75rem",
                  fontWeight: 800,
                  padding: "3px 8px",
                  borderRadius: 9999,
                }}
              >
                📍 {place.distance} km away
              </span>
            )}
          </div>
        </div>

        {/* Content Body */}
        <div style={{ padding: "20px", overflowY: "auto" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
            <div>
              <h3 style={{ margin: "0 0 6px 0", fontSize: "1.4rem", fontFamily: "var(--font-serif, serif)", color: "#FAF6EE" }}>
                {place.name}
              </h3>
              <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.85rem", color: "#D4C7B8" }}>
                <MapPin size={14} color="#D4AF37" />
                <span>{place.address || "Local Address"}</span>
              </div>
            </div>

            <div
              style={{
                background: "rgba(255, 215, 0, 0.15)",
                border: "1px solid #D4AF37",
                borderRadius: 10,
                padding: "6px 10px",
                textAlign: "center",
                flexShrink: 0,
              }}
            >
              <div style={{ fontSize: "1rem", fontWeight: 800, color: "#FFD700", display: "flex", alignItems: "center", gap: 4 }}>
                <Star size={15} fill="#FFD700" color="#FFD700" />
                <span>{place.rating || "4.8"}</span>
              </div>
              <div style={{ fontSize: "0.68rem", color: "#D4C7B8", marginTop: 2 }}>
                {place.numReviews || 24} reviews
              </div>
            </div>
          </div>

          <div style={{ display: "flex", gap: 16, margin: "16px 0", padding: "12px 0", borderTop: "1px solid rgba(212, 175, 55, 0.2)", borderBottom: "1px solid rgba(212, 175, 55, 0.2)", fontSize: "0.85rem" }}>
            <div>
              <span style={{ color: "#D4C7B8" }}>Category: </span>
              <strong style={{ color: "#FFD700" }}>{place.category?.toUpperCase()}</strong>
            </div>
            <div>
              <span style={{ color: "#D4C7B8" }}>Status: </span>
              <strong style={{ color: place.openNow ? "#22c55e" : "#f87171" }}>{place.openNow ? "Open Now" : "Closed"}</strong>
            </div>
            {place.priceLevel && (
              <div>
                <span style={{ color: "#D4C7B8" }}>Price: </span>
                <strong style={{ color: "#FFD700" }}>{place.priceLevel}</strong>
              </div>
            )}
          </div>

          {place.description && (
            <p style={{ fontSize: "0.9rem", color: "#D4C7B8", lineHeight: 1.6, margin: "0 0 16px 0" }}>
              {place.description}
            </p>
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: "0.85rem", color: "#FAF6EE" }}>
            {place.phone && (
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Phone size={15} color="#D4AF37" />
                <span>{place.phone}</span>
              </div>
            )}
            {place.website && (
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Globe size={15} color="#D4AF37" />
                <a href={place.website} target="_blank" rel="noreferrer" style={{ color: "#38BDF8", textDecoration: "underline" }}>
                  {place.website}
                </a>
              </div>
            )}
          </div>
        </div>

        {/* Modal Action Footer */}
        <div style={{ padding: "16px 20px", background: "rgba(0,0,0,0.3)", borderTop: "1px solid rgba(212, 175, 55, 0.3)", display: "flex", gap: 12 }}>
          <button
            onClick={onClose}
            style={{
              flex: 1,
              padding: "10px",
              borderRadius: "8px",
              border: "1px solid rgba(212, 175, 55, 0.4)",
              background: "transparent",
              color: "#FAF6EE",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Close
          </button>

          <button
            onClick={() => {
              onGetDirections(place);
            }}
            style={{
              flex: 2,
              padding: "10px",
              borderRadius: "8px",
              border: "none",
              background: "linear-gradient(135deg, #C85A17, #9A3412)",
              color: "#FAF6EE",
              fontWeight: 800,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              boxShadow: "0 4px 12px rgba(200, 90, 23, 0.3)",
            }}
          >
            <Route size={16} />
            <span>Get Directions</span>
          </button>
        </div>
      </div>
    </div>
  );
}
