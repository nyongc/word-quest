// src/components/CharacterSelect.jsx
// Sequential lock-in: Player 1 picks → locks in → Player 2 / AI picks → locks in → game starts

import { useState, useEffect } from "react";
import { CHARACTERS, AI_DIFFICULTY, MODES } from "../constants/gameData";

export default function CharacterSelect({ mode, aiDifficulty, onConfirm, onBack }) {
  // phase 0 = P1 picking, phase 1 = P2/AI picking
  const [phase,    setPhase]    = useState(0);
  const [picks,    setPicks]    = useState([null, null]);   // selected (not yet locked)
  const [locked,   setLocked]   = useState([null, null]);   // confirmed picks
  const [aiThink,  setAiThink]  = useState(false);

  const isAI = mode === MODES.VS_AI;

  // AI auto-picks after P1 locks in
  useEffect(() => {
    if (phase === 1 && isAI) {
      setAiThink(true);
      const available = CHARACTERS.filter(c => c.id !== locked[0].id);
      const delay = 1400 + Math.random() * 800;
      const t = setTimeout(() => {
        const chosen = available[Math.floor(Math.random() * available.length)];
        setLocked([locked[0], chosen]);
        setAiThink(false);
        // short pause then start game
        setTimeout(() => onConfirm([locked[0], chosen]), 900);
      }, delay);
      return () => clearTimeout(t);
    }
  }, [phase, isAI]);

  const currentPick = picks[phase];
  const otherLocked = locked[0];

  const handleSelect = (char) => {
    if (phase === 1 && isAI) return;                        // AI controls P2
    if (phase === 1 && char.id === locked[0]?.id) return;  // already taken
    const next = [...picks];
    next[phase] = char;
    setPicks(next);
  };

  const handleLockIn = () => {
    if (!picks[phase]) return;
    if (phase === 0) {
      setLocked([picks[phase], null]);
      setPhase(1);
      if (!isAI) setPicks([picks[0], null]);
    } else {
      // Multiplayer P2 locking in
      onConfirm([locked[0], picks[1]]);
    }
  };

  const playerLabel  = phase === 0 ? "Player 1" : isAI ? "AI" : "Player 2";
  const playerColor  = phase === 0 ? "#00e5ff"  : "#ff9800";

  return (
    <div className="screen">
      <div className="card" style={{ maxWidth: 560 }}>

        {/* Header */}
        <h2 style={{ fontFamily: "Cinzel Decorative", color: "#ffd700", fontSize: 20, marginBottom: 4 }}>
          Choose Your Hero
        </h2>
        <p style={{ color: "#a89060", fontStyle: "italic", marginBottom: 6, fontSize: 14 }}>
          {phase === 0
            ? "Player 1 — select your champion and lock in"
            : isAI
              ? "AI is choosing a champion…"
              : "Player 2 — now choose your champion"}
        </p>

        {/* Phase indicator */}
        <div style={{ display: "flex", justifyContent: "center", gap: 16, marginBottom: 20 }}>
          {[0, 1].map(i => (
            <div key={i} style={{
              display: "flex", alignItems: "center", gap: 8,
              padding: "6px 16px", borderRadius: 20,
              background: phase === i ? "#ffd70022" : "#0d1e2e",
              border: `1px solid ${phase === i ? "#ffd700" : "#ffffff11"}`,
              transition: "all 0.3s",
            }}>
              <span style={{ fontSize: 18 }}>
                {locked[i] ? locked[i].emoji : (i === 1 && isAI ? "🤖" : `P${i + 1}`)}
              </span>
              <span style={{ fontFamily: "Cinzel", fontSize: 12, color: phase === i ? "#ffd700" : "#6a7a8a" }}>
                {locked[i]
                  ? locked[i].name
                  : i === 0 ? "Player 1" : isAI ? "AI" : "Player 2"}
              </span>
              {locked[i] && (
                <span style={{ fontSize: 12, color: "#44ff88" }}>✓ Locked</span>
              )}
            </div>
          ))}
        </div>

        {/* AI thinking animation */}
        {aiThink && (
          <div style={{
            textAlign: "center", padding: "30px 0",
            fontFamily: "Cinzel", color: "#ce93d8", fontSize: 16,
          }}>
            <div style={{ fontSize: 48, marginBottom: 10, animation: "titleFloat 1s ease-in-out infinite" }}>🤖</div>
            <div>AI is thinking<span style={{ animation: "none" }}>…</span></div>
            <div style={{ fontSize: 12, color: "#7a8fa6", marginTop: 6, fontStyle: "italic" }}>
              {aiDifficulty?.label} difficulty — calculating best pick
            </div>
          </div>
        )}

        {/* Character grid */}
        {!aiThink && (
          <div className="char-grid">
            {CHARACTERS.map(char => {
              const isLockedByOther = phase === 1 && locked[0]?.id === char.id;
              const isSelected      = picks[phase]?.id === char.id;

              return (
                <div
                  key={char.id}
                  className={`char-card${isSelected ? " selected" : ""}`}
                  style={{
                    "--char-color": char.color,
                    "--char-aura":  char.aura,
                    opacity: isLockedByOther ? 0.25 : 1,
                    cursor:  isLockedByOther ? "not-allowed" : "pointer",
                    position: "relative",
                  }}
                  onClick={() => !isLockedByOther && handleSelect(char)}
                >
                  {isLockedByOther && (
                    <div style={{
                      position: "absolute", top: 6, right: 8,
                      fontSize: 11, color: "#ff4444", fontFamily: "Cinzel",
                    }}>
                      TAKEN
                    </div>
                  )}
                  <span className="emoji">{char.emoji}</span>
                  <div className="char-name">{char.name}</div>
                  <div style={{ fontSize: 11, color: "#ffd70088", marginTop: 2, fontFamily: "Cinzel" }}>{char.stat}</div>
                  <div className="char-desc">{char.lore}</div>
                </div>
              );
            })}
          </div>
        )}

        {/* Lock-in button (only for human turns) */}
        {!aiThink && !(phase === 1 && isAI) && (
          <button
            className="btn"
            style={{ marginTop: 10 }}
            disabled={!picks[phase]}
            onClick={handleLockIn}
          >
            {picks[phase]
              ? `🔒 Lock In — ${picks[phase].name}!`
              : "Select a hero first"}
          </button>
        )}

        <button className="btn ghost" style={{ marginTop: 8 }} onClick={onBack}>← Back</button>
      </div>
    </div>
  );
}