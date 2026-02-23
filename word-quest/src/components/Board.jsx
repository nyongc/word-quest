// src/components/Board.jsx
// Renders the 10×10 snake-and-ladders board with SVG overlays.

import { BOARD_SIZE, TILE_SIZE, LADDERS, SNAKES } from "../constants/gameData";
import { getTileType, tileIcon, tileCenter } from "../utils/helpers";

export default function Board({ players, highlightTile }) {
  // Build rows bottom-to-top, each row zigzagging left/right
  const orderedRows = [];
  for (let row = BOARD_SIZE - 1; row >= 0; row--) {
    const rowTiles = [];
    for (let colIdx = 0; colIdx < BOARD_SIZE; colIdx++) {
      const tileNum = row * BOARD_SIZE + colIdx + 1;
      rowTiles.push(tileNum);
    }
    orderedRows.push(rowTiles);
  }

  // SVG connector lines for ladders and snakes
  const svgLines = [];

  Object.entries(LADDERS).forEach(([from, to]) => {
    const f = tileCenter(Number(from));
    const t = tileCenter(Number(to));
    svgLines.push(
      <line
        key={`l${from}`}
        x1={f.x} y1={f.y} x2={t.x} y2={t.y}
        stroke="#ffd700" strokeWidth="3" strokeDasharray="8 4"
        opacity="0.6" strokeLinecap="round"
      />
    );
    svgLines.push(<circle key={`lc${from}`} cx={f.x} cy={f.y} r="5" fill="#ffd700" opacity="0.8" />);
    svgLines.push(<circle key={`lt${to}`}   cx={t.x} cy={t.y} r="5" fill="#ffd700" opacity="0.8" />);
  });

  Object.entries(SNAKES).forEach(([from, to]) => {
    const f  = tileCenter(Number(from));
    const t  = tileCenter(Number(to));
    const mx = (f.x + t.x) / 2 + (Number(from) % 2 === 0 ? 50 : -50);
    const my = (f.y + t.y) / 2;
    svgLines.push(
      <path
        key={`s${from}`}
        d={`M ${f.x} ${f.y} Q ${mx} ${my} ${t.x} ${t.y}`}
        stroke="#ff4444" strokeWidth="3" fill="none"
        opacity="0.6" strokeLinecap="round"
      />
    );
    svgLines.push(<circle key={`sc${from}`} cx={f.x} cy={f.y} r="5" fill="#ff4444" opacity="0.8" />);
  });

  return (
    <div className="board-wrap">
      <div className="board-grid">
        {orderedRows.map((row, rIdx) =>
          row.map(tileNum => {
            const type        = getTileType(tileNum);
            const { icon, label } = tileIcon(tileNum);
            const playersHere = players.filter(p => p.pos === tileNum);
            const isHighlight = highlightTile === tileNum;

            return (
              <div
                key={tileNum}
                className={`tile ${type}${isHighlight ? " highlight" : ""}`}
                title={`Tile ${tileNum}${label ? ` — ${label}` : ""}`}
              >
                <span className="tile-num">{tileNum}</span>
                {icon  && <span className="tile-icon">{icon}</span>}
                {label && <span className="tile-label">{label}</span>}

                {playersHere.length > 0 && (
                  <div className="tile-tokens">
                    {playersHere.map(p => (
                      <span
                        key={p.id}
                        className="token"
                        style={{ "--tok-color": p.char.color }}
                      >
                        {p.char.emoji}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* SVG overlay — ladders (gold) and snakes (red) */}
      <svg
        className="board-svg"
        viewBox={`0 0 ${BOARD_SIZE * TILE_SIZE} ${BOARD_SIZE * TILE_SIZE}`}
      >
        {svgLines}
      </svg>
    </div>
  );
}
