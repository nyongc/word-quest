// src/components/PlayerPanel.jsx
import { hpColor } from "../utils/helpers";

export default function PlayerPanel({ player, isActive, isAI }) {
  const hp = Math.max(0, Math.min(100, player.health));
  return (
    <div className="player-panel sidebar-card" style={{ "--p-color": player.char.color, "--p-aura": player.char.aura, borderColor: isActive ? player.char.color : "#ffd70011", boxShadow: isActive ? `0 0 20px ${player.char.aura}` : "none" }}>
      <div className="player-header">
        <span className="player-emoji">{player.char.emoji}</span>
        <div>
          <div className="player-name">
            {player.name}{isAI ? " 🤖" : ""}
          </div>
          <div className="player-meta">{player.char.name} · Tile {player.pos}</div>
        </div>
        {isActive && <span style={{ marginLeft: "auto", fontSize: 10, color: "#ffd700", fontFamily: "Cinzel", letterSpacing: 1 }}>TURN</span>}
      </div>
      <div className="hp-bar-wrap">
        <div className="hp-bar" style={{ width: hp + "%", background: hpColor(hp) }} />
      </div>
      <div className="hp-text">❤️ {hp} / 100 HP</div>
      <div style={{ marginTop: 6 }}>
        <span className="score-badge">⭐ {player.score} pts</span>
        {player.streak >= 3 && <span className="streak-badge">🔥 ×{player.streak}</span>}
        {player.skipTurn  && <span className="skip-badge">⏸ Skip</span>}
      </div>
    </div>
  );
}