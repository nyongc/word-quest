// src/components/MainMenu.jsx
import { useState } from "react";
import { ABOUT_TILES } from "../constants/gameData";

export default function MainMenu({ onSelectMode, onTeacher }) {
  const [showAbout, setShowAbout] = useState(false);

  if (showAbout) {
    return (
      <div className="screen">
        <div className="card" style={{ maxWidth: 460 }}>
          <div style={{ fontSize: 48, marginBottom: 10 }}>📜</div>
          <h2 style={{ fontFamily: "Cinzel", color: "#ffd700", marginBottom: 12 }}>About Word Quest</h2>
          <p style={{ color: "#c0a060", fontStyle: "italic", lineHeight: 1.8, fontSize: 15 }}>
            Word Quest Adventure is an educational board game for high school English class.
            Roll dice, answer vocabulary and grammar questions, climb ladders, avoid snakes,
            and collect power-ups on your quest to tile 100!
          </p>
          <div style={{ margin: "16px 0", padding: 14, background: "#0d1e2e", borderRadius: 10, textAlign: "left" }}>
            <div style={{ fontFamily: "Cinzel", color: "#ffd700", fontSize: 12, marginBottom: 8 }}>SPECIAL TILES</div>
            {ABOUT_TILES.map(([icon, name, desc]) => (
              <div key={name} style={{ display: "flex", gap: 8, marginBottom: 5, fontSize: 13 }}>
                <span style={{ width: 24 }}>{icon}</span>
                <span style={{ color: "#ffd700", width: 80 }}>{name}</span>
                <span style={{ color: "#8a9ab0" }}>{desc}</span>
              </div>
            ))}
          </div>
          <button className="btn" onClick={() => setShowAbout(false)}>🏠 Back</button>
        </div>
      </div>
    );
  }

  return (
    <div className="screen">
      <div className="card" style={{ maxWidth: 400 }}>
        {/* Animated crest */}
        <div style={{ fontSize: 56, marginBottom: 6, animation: "titleFloat 3s ease-in-out infinite" }}>🏰</div>
        <div className="game-title">Word Quest</div>
        <div style={{ fontFamily: "Cinzel Decorative", fontSize: 15, color: "#ffd700", marginBottom: 4 }}>
          Adventure
        </div>
        <p className="game-subtitle">An English Vocabulary Board Game for Heroes</p>

        {/* Mode buttons */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 8 }}>
          <button className="btn" onClick={() => onSelectMode("multiplayer")} style={{ fontSize: 14, padding: "16px 10px" }}>
            <div style={{ fontSize: 28, marginBottom: 4 }}>👥</div>
            Multiplayer
            <div style={{ fontSize: 11, fontWeight: 400, marginTop: 2, opacity: 0.8 }}>2 Players</div>
          </button>
          <button className="btn" onClick={() => onSelectMode("vs_ai")} style={{ fontSize: 14, padding: "16px 10px", background: "linear-gradient(135deg,#1a0d2e,#3d1a6e,#1a0d2e)", color: "#ce93d8", boxShadow: "0 4px 15px #9c27b044" }}>
            <div style={{ fontSize: 28, marginBottom: 4 }}>🤖</div>
            VS Computer
            <div style={{ fontSize: 11, fontWeight: 400, marginTop: 2, opacity: 0.8 }}>1 Player</div>
          </button>
        </div>

        <button className="btn ghost" onClick={onTeacher}>📚 Teacher Mode</button>
        <button className="btn ghost" onClick={() => setShowAbout(true)}>📜 About</button>
      </div>
    </div>
  );
}