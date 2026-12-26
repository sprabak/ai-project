import React from "react";
import "./christmas.css";

// Random values are created once, so typing doesn't reshuffle the snow
const flakes = Array.from({ length: 50 }, () => ({
  left: `${Math.random() * 100}%`,
  fontSize: `${8 + Math.random() * 14}px`,
  opacity: 0.4 + Math.random() * 0.6,
  animationDuration: `${7 + Math.random() * 10}s`,
  animationDelay: `${-Math.random() * 17}s`
}));

const colors = ["#ef4444", "#22c55e", "#facc15", "#3b82f6"];

export default function ChristmasEffects() {
  return (
    <div className="xmas" aria-hidden="true">
      <div className="xmas-lights">
        {Array.from({ length: 24 }, (_, i) => (
          <span
            key={i}
            style={{ color: colors[i % 4], animationDelay: `${(i % 4) * 0.35}s` }}
          />
        ))}
      </div>

      {flakes.map((style, i) => (
        <span key={i} className="xmas-flake" style={style}>❄</span>
      ))}

      <div className="xmas-greeting">🎄 Merry Christmas! 🎅</div>
    </div>
  );
}