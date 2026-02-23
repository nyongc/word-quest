// src/components/WinScreen.jsx
import { useEffect } from "react";
import { MODES } from "../constants/gameData";

export default function WinScreen({ players, mode, onRetry, onMenu }) {
  const winner = players.reduce((a, b) => a.score > b.score ? a : b);
  const loser  = players.find(p => p.id !== winner.id);
  const isAI   = mode === MODES.VS_AI;

  useEffect(() => {
    const script  = document.createElement("script");
    script.src    = "https://cdn.jsdelivr.net/npm/canvas-confetti@1.6.0/dist/confetti.browser.min.js";
    script.onload = () => {
      if (!window.confetti) return;
      window.confetti({ particleCount: 200, spread: 120, origin: { y: 0.6 } });
      setTimeout(() => window.confetti({ particleCount: 100, spread: 80, origin: { x: 0.2, y: 0.5 } }), 600);
      setTimeout(() => window.confetti({ particleCount: 100, spread: 80, origin: { x: 0.8, y: 0.5 } }), 1000);
    };
    document.head.appendChild(script);
    return () => { if (document.head.contains(script)) document.head.removeChild(script); };
  }, []);

  const isPlayerWinner = winner.id === 0;

  return (
    <div className="screen" style={{ zIndex: 50 }}>
      <div className="card win-card" style={{ maxWidth: 480 }}>
        <div className="win-crown">{isAI && !isPlayerWinner ? "🤖" : "👑"}</div>
        <div className="win-player">{winner.name} Wins!</div>
        <div className="win-sub">
          {winner.char.emoji} {winner.char.name}
          {isAI
            ? isPlayerWinner ? " — You beat the Computer! 🎉" : " — The AI wins this time! 🤖"
            : " — Champion of Word Quest"}
        </div>

        <div className="score-row">
          <div className="score-col">
            <div className="s-val" style={{ color: winner.char.color }}>{winner.score}</div>
            <div className="s-lab">⭐ {winner.name}</div>
          </div>
          <div className="score-col">
            <div className="s-val" style={{ color: loser.char.color }}>{loser.score}</div>
            <div className="s-lab">⭐ {loser.name}</div>
          </div>
        </div>
        <div className="score-row" style={{ marginTop: 0 }}>
          <div className="score-col"><div className="s-val">{winner.health}</div><div className="s-lab">❤️ HP Left</div></div>
          <div className="score-col"><div className="s-val">{winner.pos}</div><div className="s-lab">📍 Final Tile</div></div>
        </div>

        <button className="btn" style={{ marginTop: 24 }} onClick={onRetry}>🔄 Play Again</button>
        <button className="btn ghost" onClick={onMenu}>🏠 Main Menu</button>
      </div>
    </div>
  );
}