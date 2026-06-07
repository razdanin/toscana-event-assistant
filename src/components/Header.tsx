"use client";

import Image from "next/image";
import { useState } from "react";

interface HeaderProps {
  onReset: () => void;
}

export default function Header({ onReset }: HeaderProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <header className="relative" style={{ background: "linear-gradient(135deg, #1a0e06 0%, #2e1f0d 50%, #1a0e06 100%)" }}>
      {/* Top gold line */}
      <div className="h-px w-full" style={{ background: "linear-gradient(to left, transparent, #c9a84c, #e8d08a, #c9a84c, transparent)" }} />

      <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center">
          {!imgError ? (
            <Image
              src="/logo.png"
              alt="טוסקנה בגבעה"
              width={130}
              height={65}
              className="object-contain"
              style={{ filter: "drop-shadow(0 2px 8px rgba(201,168,76,0.3))" }}
              onError={() => setImgError(true)}
              priority
            />
          ) : (
            /* Fallback if logo.png not yet placed */
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center"
                style={{ background: "linear-gradient(135deg, #c9a84c, #9b7d2e)" }}
              >
                <span className="font-bold text-lg" style={{ color: "#1a0e06" }}>ט</span>
              </div>
              <div>
                <p className="font-bold text-base leading-tight" style={{ color: "#e8d08a" }}>טוסקנה בגבעה</p>
                <p className="text-xs gold-shimmer" style={{ color: "#c9a84c" }}>גן אירועים שלא שוכחים</p>
              </div>
            </div>
          )}
        </div>

        {/* Center title */}
        <div className="absolute left-1/2 -translate-x-1/2 text-center hidden md:block pointer-events-none">
          <p className="text-sm font-medium tracking-widest uppercase" style={{ color: "#c9a84c", letterSpacing: "0.15em" }}>
            עוזר דיגיטלי לבניית תיק אירוע
          </p>
        </div>

        {/* Reset button */}
        <button
          onClick={onReset}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 border"
          style={{
            color: "#c9a84c",
            borderColor: "rgba(201,168,76,0.3)",
            background: "rgba(201,168,76,0.05)",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "rgba(201,168,76,0.12)";
            e.currentTarget.style.borderColor = "rgba(201,168,76,0.6)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "rgba(201,168,76,0.05)";
            e.currentTarget.style.borderColor = "rgba(201,168,76,0.3)";
          }}
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          תיק חדש
        </button>
      </div>

      {/* Bottom gold line */}
      <div className="h-px w-full" style={{ background: "linear-gradient(to left, transparent, #9b7d2e, #c9a84c, #9b7d2e, transparent)" }} />
    </header>
  );
}
