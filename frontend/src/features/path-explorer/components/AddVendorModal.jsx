import React, { useState } from "react";
import { X, Store, MapPin, Phone, FileText, CheckCircle2 } from "lucide-react";

export default function AddVendorModal({ isOpen, onClose, userLocation, onVendorAdded }) {
  const [name, setName] = useState("");
  const [subCategory, setSubCategory] = useState("handicrafts");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [description, setDescription] = useState("");
  const [lat, setLat] = useState(userLocation?.lat || "");
  const [lng, setLng] = useState(userLocation?.lng || "");
  const [isSuccess, setIsSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name || !lat || !lng) return;

    const vendor = onVendorAdded({
      name,
      subCategory,
      address,
      phone,
      description,
      lat,
      lng,
    });

    if (vendor) {
      setIsSuccess(true);
      setTimeout(() => {
        setIsSuccess(false);
        onClose();
        setName("");
        setAddress("");
        setPhone("");
        setDescription("");
      }, 1500);
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        background: "rgba(0, 0, 0, 0.75)",
        backdropFilter: "blur(4px)",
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
          maxWidth: "500px",
          color: "#FAF6EE",
          boxShadow: "0 20px 50px rgba(0,0,0,0.8)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            padding: "16px 20px",
            borderBottom: "1px solid rgba(212, 175, 55, 0.3)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            background: "linear-gradient(135deg, rgba(212, 175, 55, 0.15), rgba(200, 90, 23, 0.15))",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Store size={20} color="#D4AF37" />
            <h3 style={{ margin: 0, fontSize: "1.15rem", fontFamily: "var(--font-serif, serif)", color: "#FAF6EE" }}>
              Add Community Vendor
            </h3>
          </div>
          <button
            onClick={onClose}
            style={{ background: "none", border: "none", color: "#D4C7B8", cursor: "pointer" }}
          >
            <X size={20} />
          </button>
        </div>

        {isSuccess ? (
          <div style={{ padding: 40, textAlign: "center", color: "#22c55e" }}>
            <CheckCircle2 size={48} style={{ marginBottom: 12 }} />
            <h4 style={{ margin: 0, fontSize: "1.2rem", color: "#FAF6EE" }}>Vendor Listed Successfully!</h4>
            <p style={{ color: "#D4C7B8", fontSize: "0.9rem", marginTop: 6 }}>
              Thank you for supporting local artisans & small businesses in YATREE.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ padding: "20px", display: "flex", flexDirection: "column", gap: 14 }}>
            <div>
              <label style={{ fontSize: "0.8rem", fontWeight: 700, color: "#D4AF37", display: "block", marginBottom: 4 }}>
                BUSINESS / VENDOR NAME *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Ramesh Pattachitra Art Studio"
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  borderRadius: "8px",
                  border: "1px solid rgba(212, 175, 55, 0.3)",
                  background: "rgba(255,255,255,0.06)",
                  color: "#FAF6EE",
                  fontSize: "0.9rem",
                  outline: "none",
                }}
              />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div>
                <label style={{ fontSize: "0.8rem", fontWeight: 700, color: "#D4AF37", display: "block", marginBottom: 4 }}>
                  CRAFT CATEGORY
                </label>
                <select
                  value={subCategory}
                  onChange={(e) => setSubCategory(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    borderRadius: "8px",
                    border: "1px solid rgba(212, 175, 55, 0.3)",
                    background: "#2A1E17",
                    color: "#FAF6EE",
                    fontSize: "0.85rem",
                    outline: "none",
                  }}
                >
                  <option value="handicrafts">🎨 Handicrafts</option>
                  <option value="textiles">👗 Textiles & Sarees</option>
                  <option value="pottery">🏺 Pottery & Terracotta</option>
                  <option value="jewellery">💎 Jewellery</option>
                  <option value="souvenirs">🎁 Souvenirs</option>
                  <option value="markets">🧺 Local Market</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: "0.8rem", fontWeight: 700, color: "#D4AF37", display: "block", marginBottom: 4 }}>
                  PHONE NUMBER
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    borderRadius: "8px",
                    border: "1px solid rgba(212, 175, 55, 0.3)",
                    background: "rgba(255,255,255,0.06)",
                    color: "#FAF6EE",
                    fontSize: "0.9rem",
                    outline: "none",
                  }}
                />
              </div>
            </div>

            <div>
              <label style={{ fontSize: "0.8rem", fontWeight: 700, color: "#D4AF37", display: "block", marginBottom: 4 }}>
                ADDRESS / LANDMARK
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. Master Canteen Market, Bhubaneswar"
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  borderRadius: "8px",
                  border: "1px solid rgba(212, 175, 55, 0.3)",
                  background: "rgba(255,255,255,0.06)",
                  color: "#FAF6EE",
                  fontSize: "0.9rem",
                  outline: "none",
                }}
              />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div>
                <label style={{ fontSize: "0.75rem", fontWeight: 700, color: "#D4C7B8", display: "block", marginBottom: 4 }}>
                  LATITUDE
                </label>
                <input
                  type="number"
                  step="any"
                  required
                  value={lat}
                  onChange={(e) => setLat(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "8px 10px",
                    borderRadius: "6px",
                    border: "1px solid rgba(212, 175, 55, 0.3)",
                    background: "rgba(255,255,255,0.06)",
                    color: "#FAF6EE",
                    fontSize: "0.85rem",
                  }}
                />
              </div>
              <div>
                <label style={{ fontSize: "0.75rem", fontWeight: 700, color: "#D4C7B8", display: "block", marginBottom: 4 }}>
                  LONGITUDE
                </label>
                <input
                  type="number"
                  step="any"
                  required
                  value={lng}
                  onChange={(e) => setLng(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "8px 10px",
                    borderRadius: "6px",
                    border: "1px solid rgba(212, 175, 55, 0.3)",
                    background: "rgba(255,255,255,0.06)",
                    color: "#FAF6EE",
                    fontSize: "0.85rem",
                  }}
                />
              </div>
            </div>

            <div>
              <label style={{ fontSize: "0.8rem", fontWeight: 700, color: "#D4AF37", display: "block", marginBottom: 4 }}>
                SHORT DESCRIPTION
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe authentic items sold by artisan..."
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  borderRadius: "8px",
                  border: "1px solid rgba(212, 175, 55, 0.3)",
                  background: "rgba(255,255,255,0.06)",
                  color: "#FAF6EE",
                  fontSize: "0.85rem",
                  outline: "none",
                }}
              />
            </div>

            <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
              <button
                type="button"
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
                Cancel
              </button>
              <button
                type="submit"
                style={{
                  flex: 2,
                  padding: "10px",
                  borderRadius: "8px",
                  border: "none",
                  background: "linear-gradient(135deg, #D4AF37, #F59E0B)",
                  color: "#1A0C0B",
                  fontWeight: 800,
                  cursor: "pointer",
                }}
              >
                Submit Community Vendor
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
