// src/App.jsx
import { useState, useCallback, useEffect, useRef } from "react";
import "./styles/global.css";

import {
  SCREENS, MODES, DEFAULT_QUESTIONS,
  LADDERS, SNAKES,
  POWER_UP_TILES, TRAP_TILES, WILD_TILES, DOUBLE_TILES, STEAL_TILES,
  POWER_UP_EFFECTS, TRAP_EFFECTS, WILD_EFFECTS,
} from "./constants/gameData";
import { initPlayers } from "./utils/helpers";

import Starfield       from "./components/Starfield";
import MainMenu        from "./components/MainMenu";
import ModeSelect      from "./components/ModeSelect";
import CharacterSelect from "./components/CharacterSelect";
import GameScreen      from "./components/GameScreen";
import WinScreen       from "./components/WinScreen";
import TeacherPanel    from "./components/TeacherPanel";

export default function App() {
  // ── Navigation ────────────────────────────────
  const [screen,      setScreen]      = useState(SCREENS.MENU);
  const [showTeacher, setShowTeacher] = useState(false);

  // ── Mode / AI ─────────────────────────────────
  const [mode,         setMode]         = useState(null);
  const [aiDifficulty, setAiDifficulty] = useState(null);
  const [aiThinking,   setAiThinking]   = useState(false);

  // ── Data ──────────────────────────────────────
  const [questions, setQuestions] = useState(DEFAULT_QUESTIONS);
  const [charSel,   setCharSel]   = useState([null, null]);

  // ── Game state ─────────────────────────────────
  const [players,       setPlayers]       = useState(null);
  const [currentPlayer, setCurrentPlayer] = useState(0);
  const [gameLocked,    setGameLocked]    = useState(false);
  const [diceVal,       setDiceVal]       = useState(null);
  const [diceRolling,   setDiceRolling]   = useState(false);
  const [highlightTile, setHighlightTile] = useState(null);
  const [log,           setLog]           = useState([]);
  const [modal,         setModal]         = useState(null);
  const [doubleNext,    setDoubleNext]    = useState(false);

  const addLog = (msg) => setLog(l => [msg, ...l].slice(0, 20));

  // ── Mode selection flow ───────────────────────
  const handleSelectMode = (selectedMode) => {
    setMode(selectedMode);
    if (selectedMode === MODES.VS_AI) {
      setScreen("difficulty");   // go pick AI difficulty first
    } else {
      setScreen(SCREENS.CHAR);
    }
  };

  const handleDifficultySelect = (diff) => {
    setAiDifficulty(diff);
    setScreen(SCREENS.CHAR);
  };

  // ── Character confirm → start game ───────────
  const handleCharConfirm = (chars) => {
    setCharSel(chars);
    const ps = initPlayers(chars);
    // rename player 2 to "Computer" in VS AI mode
    if (mode === MODES.VS_AI) ps[1].name = "Computer";
    setPlayers(ps);
    setCurrentPlayer(0);
    setLog([]);
    setDiceVal(null);
    setModal(null);
    setDoubleNext(false);
    setScreen(SCREENS.GAME);
    addLog("⚔️ The adventure begins!");
  };

  // ── Restart ───────────────────────────────────
  const restart = useCallback(() => {
    const ps = initPlayers(charSel);
    if (mode === MODES.VS_AI) ps[1].name = "Computer";
    setPlayers(ps);
    setCurrentPlayer(0);
    setGameLocked(false);
    setDiceVal(null);
    setModal(null);
    setDoubleNext(false);
    setLog([]);
    setAiThinking(false);
    addLog("🔄 Game restarted!");
  }, [charSel, mode]);

  // ── Tile helpers ──────────────────────────────
  function applyPowerUp(ps, idx, eff) {
    const p = ps[idx];
    if (eff.includes("15 HP"))     p.health = Math.min(100, p.health + 15);
    if (eff.includes("10 HP"))     p.health = Math.min(100, p.health + 10);
    if (eff.includes("20 points")) p.score += 20;
    if (eff.includes("forward 3")) p.pos = Math.min(100, p.pos + 3);
  }
  function applyTrap(ps, idx, eff) {
    const p = ps[idx];
    if (eff.includes("15 HP"))     p.health   = Math.max(0, p.health - 15);
    if (eff.includes("back 3"))    p.pos      = Math.max(1, p.pos - 3);
    if (eff.includes("Skip"))      p.skipTurn = true;
    if (eff.includes("10 points")) p.score    = Math.max(0, p.score - 10);
  }
  function applyWild(ps, idx, eff) {
    const p = ps[idx]; const opp = ps[1 - idx];
    switch (eff.effect) {
      case "forward5": p.pos    = Math.min(100, p.pos + 5);    break;
      case "heal20":   p.health = Math.min(100, p.health + 20); break;
      case "double":   setDoubleNext(true);                      break;
      case "back3":    p.pos    = Math.max(1, p.pos - 3);       break;
      case "damage15": p.health = Math.max(0, p.health - 15);   break;
      case "swap": { const t = p.pos; p.pos = opp.pos; opp.pos = t; break; }
      default: break;
    }
  }

  // ── End turn / next player ────────────────────
  const endTurn = useCallback((playerIdx, ps = null) => {
    const nextIdx = 1 - playerIdx;
    setHighlightTile(null);
    if (ps) setPlayers([...ps]);
    setTimeout(() => {
      setPlayers(prev => {
        const u = prev.map(p => ({ ...p }));
        if (u[nextIdx].skipTurn) {
          u[nextIdx].skipTurn = false;
          addLog(`⏸ ${u[nextIdx].name} skips a turn!`);
          setCurrentPlayer(playerIdx);
          setGameLocked(false);
          return u;
        }
        setCurrentPlayer(nextIdx);
        setGameLocked(false);
        return u;
      });
    }, 200);
  }, []);

  // ── After tile → show question ─────────────────
  const afterTileEvent = useCallback((ps, playerIdx) => {
    if (!questions.length) { endTurn(playerIdx); return; }
    const q   = questions[Math.floor(Math.random() * questions.length)];
    const dbl = doubleNext;
    setDoubleNext(false);
    setModal({ type: "question", question: q, doublePoints: dbl, playerIdx, ps: [...ps] });
  }, [questions, doubleNext, endTurn]);

  // ── Process tile effects ──────────────────────
  const processTile = useCallback((ps, playerIdx) => {
    const p = ps[playerIdx]; const tile = p.pos;

    if (tile >= 100) { setPlayers([...ps]); setTimeout(() => setScreen(SCREENS.WIN), 600); return; }

    if (LADDERS[tile]) {
      const dest = LADDERS[tile];
      addLog(`🪜 ${p.name} climbs ladder ${tile}→${dest}!`);
      ps[playerIdx].pos = dest; setPlayers([...ps]); setHighlightTile(dest);
      setModal({ type:"event", event:{icon:"🪜",title:"Ladder Boost!",desc:`Climbing to tile ${dest}!`}, onClose:()=>{setModal(null);afterTileEvent(ps,playerIdx);} });
      return;
    }
    if (SNAKES[tile]) {
      const dest = SNAKES[tile];
      addLog(`🐍 ${p.name} bitten! ${tile}→${dest}`);
      ps[playerIdx].pos = dest; ps[playerIdx].health = Math.max(0, ps[playerIdx].health - 10);
      setPlayers([...ps]); setHighlightTile(dest);
      setModal({ type:"event", event:{icon:"🐍",title:"Snake Bite!",desc:`Sliding to tile ${dest}! -10 HP`}, onClose:()=>{setModal(null);afterTileEvent(ps,playerIdx);} });
      return;
    }
    if (POWER_UP_TILES.includes(tile)) {
      const eff = POWER_UP_EFFECTS[Math.floor(Math.random() * POWER_UP_EFFECTS.length)];
      applyPowerUp(ps, playerIdx, eff); addLog(`⚡ ${p.name}: ${eff}`);
      setModal({ type:"event", event:{icon:"⚡",title:"Power Up!",desc:eff}, onClose:()=>{setModal(null);afterTileEvent(ps,playerIdx);} });
      return;
    }
    if (TRAP_TILES.includes(tile)) {
      const eff = TRAP_EFFECTS[Math.floor(Math.random() * TRAP_EFFECTS.length)];
      applyTrap(ps, playerIdx, eff); addLog(`💀 ${p.name}: ${eff}`);
      setModal({ type:"event", event:{icon:"💀",title:"Trap Sprung!",desc:eff}, onClose:()=>{setModal(null);afterTileEvent(ps,playerIdx);} });
      return;
    }
    if (WILD_TILES.includes(tile)) {
      const eff = WILD_EFFECTS[Math.floor(Math.random() * WILD_EFFECTS.length)];
      applyWild(ps, playerIdx, eff); addLog(`🃏 ${p.name}: ${eff.label}`);
      setModal({ type:"event", event:{icon:"🃏",title:eff.label,desc:eff.desc}, onClose:()=>{setModal(null);afterTileEvent(ps,playerIdx);} });
      return;
    }
    if (DOUBLE_TILES.includes(tile)) { setDoubleNext(true); addLog(`×2 ${p.name} lands on Double!`); }
    if (STEAL_TILES.includes(tile)) {
      const opp = ps[1-playerIdx];
      opp.health = Math.max(0, opp.health-5); p.health = Math.min(100, p.health+5);
      addLog(`💉 ${p.name} steals 5 HP from ${opp.name}!`); setPlayers([...ps]);
      setModal({ type:"event", event:{icon:"💉",title:"Drain!",desc:`Stole 5 HP from ${opp.name}!`}, onClose:()=>{setModal(null);afterTileEvent(ps,playerIdx);} });
      return;
    }
    afterTileEvent(ps, playerIdx);
  }, [afterTileEvent]);

  // ── Handle answer (human or AI) ───────────────
  const handleAnswer = useCallback((correctOrSignal) => {
    setModal(prev => {
      if (!prev) return null;
      const { playerIdx, ps, doublePoints } = prev;
      const updated = ps.map(p => ({ ...p }));
      const p = updated[playerIdx];

      let correct;
      if (correctOrSignal === "__ai_resolve__") {
        // AI: determine outcome based on difficulty accuracy
        correct = Math.random() < (aiDifficulty?.accuracy ?? 0.5);
        addLog(`🤖 AI ${correct ? "answered correctly!" : "got it wrong!"}`);
      } else {
        correct = correctOrSignal;
      }

      if (correct) {
        const pts = doublePoints ? 20 : 10;
        p.score += pts;
        p.streak = (p.streak || 0) + 1;
        const bonus = p.streak >= 3 ? 5 : 0;
        if (bonus) { p.score += bonus; addLog(`🔥 Streak bonus! +${bonus} pts`); }
        if (correctOrSignal !== "__ai_resolve__")
          addLog(`✅ ${p.name} correct! +${pts} pts${p.streak >= 3 ? ` 🔥×${p.streak}` : ""}`);
      } else {
        p.health = Math.max(0, p.health - 10);
        p.streak = 0;
        if (correctOrSignal !== "__ai_resolve__")
          addLog(`❌ ${p.name} wrong! -10 HP`);
        if (p.health <= 0) {
          setPlayers([...updated]);
          setTimeout(() => setScreen(SCREENS.WIN), 800);
          return null;
        }
      }
      setPlayers([...updated]);
      setTimeout(() => endTurn(playerIdx, updated), 200);
      return null;
    });
  }, [endTurn, aiDifficulty]);

  const handleSkip = useCallback(() => {
    setModal(prev => {
      if (!prev) return null;
      addLog(`⏭ ${players[prev.playerIdx].name} skipped.`);
      setTimeout(() => endTurn(prev.playerIdx, players), 100);
      return null;
    });
  }, [players, endTurn]);

  // ── Shared dice/move logic ────────────────────
  const executeTurn = useCallback((playerIdx, currentPlayersState) => {
    const roll = Math.floor(Math.random() * 6) + 1;
    setDiceVal(roll);
    addLog(`🎲 ${currentPlayersState[playerIdx].name} rolled ${roll}`);
    setPlayers(prev => {
      const ps    = prev.map(p => ({ ...p }));
      const steps = Math.min(100, ps[playerIdx].pos + roll) - ps[playerIdx].pos;
      let step = 0;
      const doStep = () => {
        if (step >= steps) { processTile(ps, playerIdx); return; }
        ps[playerIdx].pos = Math.min(100, ps[playerIdx].pos + 1);
        step++;
        setHighlightTile(ps[playerIdx].pos);
        setPlayers([...ps]);
        setTimeout(doStep, 180);
      };
      setTimeout(doStep, 100);
      return ps;
    });
  }, [processTile]);

  // ── Human dice roll ───────────────────────────
  const rollDice = () => {
    if (gameLocked) return;
    setGameLocked(true);
    setDiceRolling(true);
    let count = 0;
    const interval = setInterval(() => {
      setDiceVal(Math.floor(Math.random() * 6) + 1);
      count++;
      if (count > 8) {
        clearInterval(interval);
        setDiceRolling(false);
        executeTurn(currentPlayer, players);
      }
    }, 80);
  };

  // ── AI auto-roll when it's AI's turn ──────────
  useEffect(() => {
    if (!players) return;
    if (mode !== MODES.VS_AI) return;
    if (currentPlayer !== 1) return;
    if (gameLocked) return;

    setAiThinking(true);
    setGameLocked(true);
    const delay = aiDifficulty?.rollDelay ?? 1600;

    const t = setTimeout(() => {
      setAiThinking(false);
      setDiceRolling(true);
      let count = 0;
      const interval = setInterval(() => {
        setDiceVal(Math.floor(Math.random() * 6) + 1);
        count++;
        if (count > 6) {
          clearInterval(interval);
          setDiceRolling(false);
          executeTurn(1, players);
        }
      }, 80);
    }, delay);

    return () => clearTimeout(t);
  }, [currentPlayer, mode, gameLocked, players]);

  // ── Render ────────────────────────────────────
  return (
    <>
      <Starfield />

      {screen === SCREENS.MENU && !showTeacher && (
        <MainMenu onSelectMode={handleSelectMode} onTeacher={() => setShowTeacher(true)} />
      )}

      {screen === "difficulty" && (
        <ModeSelect onConfirm={handleDifficultySelect} onBack={() => setScreen(SCREENS.MENU)} />
      )}

      {showTeacher && (
        <TeacherPanel questions={questions} onSave={setQuestions} onClose={() => setShowTeacher(false)} />
      )}

      {screen === SCREENS.CHAR && (
        <CharacterSelect
          mode={mode}
          aiDifficulty={aiDifficulty}
          onConfirm={handleCharConfirm}
          onBack={() => setScreen(mode === MODES.VS_AI ? "difficulty" : SCREENS.MENU)}
        />
      )}

      {screen === SCREENS.GAME && players && (
        <GameScreen
          players={players}
          currentPlayer={currentPlayer}
          gameLocked={gameLocked}
          diceVal={diceVal}
          diceRolling={diceRolling}
          highlightTile={highlightTile}
          log={log}
          modal={modal}
          mode={mode}
          aiDifficulty={aiDifficulty}
          aiThinking={aiThinking}
          onRoll={rollDice}
          onAnswer={handleAnswer}
          onSkip={handleSkip}
          onRestart={restart}
          onOpenTeacher={() => setShowTeacher(true)}
          onGoMenu={() => { setScreen(SCREENS.MENU); setPlayers(null); setMode(null); setAiDifficulty(null); }}
        />
      )}

      {screen === SCREENS.WIN && players && (
        <WinScreen
          players={players}
          mode={mode}
          onRetry={() => { restart(); setScreen(SCREENS.GAME); }}
          onMenu={() => { setScreen(SCREENS.MENU); setPlayers(null); setCharSel([null,null]); setMode(null); setAiDifficulty(null); }}
        />
      )}
    </>
  );
} 