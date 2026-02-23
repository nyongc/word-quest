// src/components/QuestionModal.jsx
import { useState, useEffect, useRef } from "react";
import { diffColor } from "../utils/helpers";

export default function QuestionModal({ question, onAnswer, onSkip, doublePoints, isAI }) {
  const [selected, setSelected] = useState(null);
  const [answered, setAnswered] = useState(false);
  const [timeLeft,  setTimeLeft] = useState(15);
  const timerRef = useRef(null);

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          clearInterval(timerRef.current);
          if (!answered) { setAnswered(true); setTimeout(() => onAnswer(false, question.correct), 1200); }
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, []);

  // AI auto-answers after a short "thinking" pause
  useEffect(() => {
    if (!isAI) return;
    const delay = 1200 + Math.random() * 1000;
    const t = setTimeout(() => {
      if (!answered) {
        clearInterval(timerRef.current);
        // AI answer is resolved by parent via onAnswer(correct) — we just show the correct answer
        setSelected("__ai__");
        setAnswered(true);
        setTimeout(() => onAnswer("__ai_resolve__"), 1000);
      }
    }, delay);
    return () => clearTimeout(t);
  }, [isAI]);

  const handleAnswer = (opt) => {
    if (answered || isAI) return;
    clearInterval(timerRef.current);
    setSelected(opt);
    setAnswered(true);
    setTimeout(() => onAnswer(opt === question.correct, question.correct), 1400);
  };

  const dc = diffColor(question.difficulty);
  const timerColor = timeLeft > 8 ? "#44ff88" : timeLeft > 4 ? "#ff9800" : "#ff4444";

  return (
    <div className="modal-overlay">
      <div className="modal-box">
        <div style={{ display: "flex", alignItems: "center", marginBottom: 4 }}>
          <span className="modal-category">{question.category}</span>
          <span className="modal-difficulty" style={{ background: dc.bg, color: dc.color, marginLeft: 8 }}>{question.difficulty}</span>
          {doublePoints && <span style={{ marginLeft: "auto", color: "#ffd700", fontSize: 12, fontFamily: "Cinzel" }}>⚡ DOUBLE!</span>}
          {!isAI && <span style={{ marginLeft: doublePoints ? 8 : "auto", color: timerColor, fontFamily: "Cinzel", fontSize: 14, fontWeight: 700 }}>⏱ {timeLeft}s</span>}
          {isAI && <span style={{ marginLeft: "auto", color: "#ce93d8", fontFamily: "Cinzel", fontSize: 13 }}>🤖 AI answering…</span>}
        </div>

        {/* Timer bar — only for human */}
        {!isAI && (
          <div className="timer-track">
            <div className="timer-fill" style={{ width: (timeLeft / 15 * 100) + "%", background: timerColor }} />
          </div>
        )}

        {/* AI thinking bar */}
        {isAI && !answered && (
          <div className="timer-track" style={{ marginBottom: 14 }}>
            <div style={{ height: "100%", borderRadius: 4, background: "linear-gradient(90deg,#ce93d8,#9c27b0)", animation: "aiThink 1.5s ease-in-out infinite" }} />
          </div>
        )}

        <p className="modal-q">"{question.question}"</p>

        <div className="options">
          {question.options.map(opt => {
            let cls = "opt-btn";
            if (answered && !isAI) {
              if (opt === question.correct) cls += " correct";
              else if (opt === selected)    cls += " wrong";
            }
            return (
              <button key={opt} className={cls} onClick={() => handleAnswer(opt)} disabled={answered || isAI}>
                {opt}
              </button>
            );
          })}
        </div>

        {answered && !isAI && (
          <div className={`result-banner ${selected === question.correct ? "good" : "bad"}`}>
            {selected === question.correct
              ? `✨ Correct! +${doublePoints ? 20 : 10} pts${doublePoints ? " (Double!)" : ""}!`
              : `💔 Wrong! Answer: "${question.correct}" — ${timeLeft === 0 ? "⏱ Time's up!" : "-10 HP"}`}
          </div>
        )}

        {!answered && !isAI && (
          <button className="btn ghost" style={{ marginTop: 12 }} onClick={() => { clearInterval(timerRef.current); onSkip(); }}>
            Skip Question
          </button>
        )}
      </div>
    </div>
  );
}