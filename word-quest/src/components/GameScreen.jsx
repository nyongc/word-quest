// src/components/GameScreen.jsx
import { useState } from "react";
import Board         from "./Board";
import PlayerPanel   from "./PlayerPanel";
import QuestionModal from "./QuestionModal";
import EventModal    from "./EventModal";
import { DICE_FACES, LEGEND_ITEMS, MODES } from "../constants/gameData";

export default function GameScreen({
  players, currentPlayer, gameLocked, diceVal, diceRolling,
  highlightTile, log, modal, mode, aiDifficulty, aiThinking,
  onRoll, onAnswer, onSkip, onRestart, onOpenTeacher, onGoMenu,
}) {
  const [hudOpen, setHudOpen] = useState(true);
  const isAI       = mode === MODES.VS_AI;
  const isAITurn   = isAI && currentPlayer === 1;

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 10,
      display: "flex", alignItems: "center", justifyContent: "center",
      background: "radial-gradient(ellipse at 30% 20%, #0d2137 0%, #060d14 60%)",
      overflow: "hidden",
    }}>
      {/* Full-screen board */}
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Board players={players} highlightTile={highlightTile} />
      </div>

      {/* Top bar */}
      <div style={{
        position: "absolute", top: 0, left: 0, right: 0,
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "10px 16px",
        background: "linear-gradient(180deg,#060d14ee 0%,transparent 100%)",
        zIndex: 20,
      }}>
        {/* Turn label */}
        <div style={{ fontFamily: "Cinzel Decorative, serif", fontSize: 13, color: "#ffd700", letterSpacing: 2, textShadow: "0 0 10px #ffd70088" }}>
          {isAITurn
            ? aiThinking ? "🤖 AI is thinking…" : "🤖 AI's Turn"
            : `⚔️ ${players[currentPlayer].name}'s Turn`}
        </div>

        {/* Mini HP bars */}
        <div style={{ display: "flex", gap: 16 }}>
          {players.map((p, i) => (
            <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 8, opacity: currentPlayer === i ? 1 : 0.55, transition: "opacity 0.3s" }}>
              <span style={{ fontSize: 18 }}>{p.char.emoji}</span>
              <div>
                <div style={{ fontFamily: "Cinzel", fontSize: 11, color: p.char.color, marginBottom: 2 }}>
                  {p.name}{isAI && i === 1 ? " (AI)" : ""} · {p.score}pts
                </div>
                <div style={{ width: 90, height: 6, background: "#0a1015", borderRadius: 4, overflow: "hidden" }}>
                  <div style={{ width: Math.max(0, p.health) + "%", height: "100%", borderRadius: 4, background: p.health > 60 ? "#44ff88" : p.health > 30 ? "#ff9800" : "#ff4444", transition: "width 0.4s ease" }} />
                </div>
              </div>
              <span style={{ fontSize: 11, color: "#aaa" }}>{p.health}HP</span>
            </div>
          ))}
        </div>

        {/* HUD toggle */}
        <button onClick={() => setHudOpen(h => !h)} style={{ background: "#ffd70022", border: "1px solid #ffd70055", color: "#ffd700", borderRadius: 8, padding: "6px 12px", fontFamily: "Cinzel", fontSize: 12, cursor: "pointer", letterSpacing: 1, backdropFilter: "blur(6px)" }}>
          {hudOpen ? "▶ Hide HUD" : "◀ Show HUD"}
        </button>
      </div>

      {/* AI difficulty badge */}
      {isAI && aiDifficulty && (
        <div style={{ position: "absolute", top: 56, left: 16, zIndex: 20, padding: "4px 12px", borderRadius: 20, background: `${aiDifficulty.color}22`, border: `1px solid ${aiDifficulty.color}55`, fontFamily: "Cinzel", fontSize: 11, color: aiDifficulty.color, letterSpacing: 1 }}>
          {aiDifficulty.emoji} {aiDifficulty.label} AI
        </div>
      )}

      {/* AI thinking pulse overlay */}
      {aiThinking && (
        <div style={{ position: "absolute", inset: 0, zIndex: 18, pointerEvents: "none", background: "radial-gradient(ellipse at center, #ce93d811 0%, transparent 70%)", animation: "auroraMove 1s ease-in-out infinite" }} />
      )}

      {/* Floating HUD panel */}
      <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: hudOpen ? 240 : 0, overflow: "hidden", transition: "width 0.35s cubic-bezier(0.4,0,0.2,1)", zIndex: 15 }}>
        <div style={{ width: 240, height: "100%", background: "linear-gradient(180deg,#060d14f0,#091520f0)", borderLeft: "1px solid #ffd70022", display: "flex", flexDirection: "column", gap: 10, padding: "62px 12px 12px", overflowY: "auto", scrollbarWidth: "thin", backdropFilter: "blur(12px)" }}>

          {players.map((p, i) => (
            <PlayerPanel key={p.id} player={p} isActive={currentPlayer === i && !gameLocked} isAI={isAI && i === 1} />
          ))}

          {/* Dice — hide for AI turn */}
          <div className="sidebar-card">
            {isAITurn ? (
              <div style={{ textAlign: "center", padding: "10px 0" }}>
                <div style={{ fontSize: 36, animation: aiThinking ? "diceShake 0.6s infinite" : "none" }}>🤖</div>
                <div style={{ fontFamily: "Cinzel", fontSize: 11, color: "#ce93d8", marginTop: 6 }}>
                  {aiThinking ? "Rolling…" : "AI's turn"}
                </div>
              </div>
            ) : (
              <button className={`dice-btn${diceRolling ? " rolling" : ""}`} onClick={onRoll} disabled={gameLocked}>
                {diceVal ? DICE_FACES[diceVal] : "🎲"} {diceVal ? `Rolled: ${diceVal}` : "Roll Dice!"}
              </button>
            )}
          </div>

          {/* Legend */}
          <div className="sidebar-card">
            <div style={{ fontFamily: "Cinzel", fontSize: 10, color: "#ffd700", letterSpacing: 1, marginBottom: 8 }}>TILE LEGEND</div>
            <div className="legend">
              {LEGEND_ITEMS.map(([color, label]) => (
                <div key={label} className="legend-item">
                  <div className="legend-dot" style={{ background: color, border: "1px solid #ffffff22" }} />
                  <span>{label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Log */}
          <div className="sidebar-card">
            <div style={{ fontFamily: "Cinzel", fontSize: 10, color: "#ffd700", letterSpacing: 1, marginBottom: 6 }}>EVENT LOG</div>
            <div className="event-log">
              {log.map((entry, i) => (
                <div key={i} className="log-entry" style={{ color: i === 0 ? "#e8d5a3" : "#6a7a8a", fontStyle: "italic" }}>{entry}</div>
              ))}
            </div>
          </div>

          {/* Controls */}
          <div className="sidebar-card">
            <button className="btn" style={{ marginBottom: 8 }} onClick={onRestart}>🔄 Restart</button>
            <button className="btn ghost" onClick={onOpenTeacher}>📚 Teacher</button>
            <button className="btn danger" style={{ marginTop: 8 }} onClick={onGoMenu}>🏠 Menu</button>
          </div>
        </div>
      </div>

      {/* Modals */}
      {modal?.type === "question" && (
        <QuestionModal question={modal.question} onAnswer={onAnswer} onSkip={onSkip} doublePoints={modal.doublePoints} isAI={isAITurn} />
      )}
      {modal?.type === "event" && (
        <EventModal event={modal.event} onClose={modal.onClose} />
      )}
    </div>
  );
}