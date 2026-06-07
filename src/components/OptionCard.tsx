"use client";

import type { AgentOption } from "@/types";

interface OptionCardProps {
  option: AgentOption;
  selected: boolean;
  onSelect: (id: string) => void;
  variant: "single" | "multi";
}

export default function OptionCard({ option, selected, onSelect, variant }: OptionCardProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(option.id)}
      className="w-full text-right p-4 rounded-xl transition-all duration-200 cursor-pointer"
      style={
        selected
          ? {
              background: "linear-gradient(135deg, rgba(201,168,76,0.12), rgba(201,168,76,0.06))",
              border: "1.5px solid #c9a84c",
              boxShadow: "0 2px 12px rgba(201,168,76,0.2)",
              transform: "scale(1.005)",
            }
          : {
              background: "rgba(255,255,255,0.8)",
              border: "1.5px solid rgba(26,14,6,0.08)",
              boxShadow: "0 1px 4px rgba(26,14,6,0.04)",
            }
      }
      onMouseEnter={(e) => {
        if (!selected) {
          e.currentTarget.style.borderColor = "rgba(201,168,76,0.4)";
          e.currentTarget.style.boxShadow = "0 4px 16px rgba(26,14,6,0.08)";
        }
      }}
      onMouseLeave={(e) => {
        if (!selected) {
          e.currentTarget.style.borderColor = "rgba(26,14,6,0.08)";
          e.currentTarget.style.boxShadow = "0 1px 4px rgba(26,14,6,0.04)";
        }
      }}
    >
      <div className="flex items-start gap-3">
        {/* Indicator */}
        <div
          className="flex-shrink-0 w-5 h-5 mt-0.5 flex items-center justify-center border-2 transition-all"
          style={{
            borderRadius: variant === "single" ? "50%" : "6px",
            background: selected ? "linear-gradient(135deg, #c9a84c, #9b7d2e)" : "transparent",
            borderColor: selected ? "#c9a84c" : "rgba(26,14,6,0.2)",
          }}
        >
          {selected && (
            <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <p className="font-semibold text-sm leading-tight" style={{ color: selected ? "#1a0e06" : "#2e1f0d" }}>
            {option.label}
          </p>

          {option.description && (
            <p className="text-xs mt-1 leading-relaxed" style={{ color: "rgba(26,14,6,0.5)" }}>
              {option.description}
            </p>
          )}

          {option.price && (
            <p className="text-xs font-semibold mt-1.5" style={{ color: "#c9a84c" }}>
              {option.price}
            </p>
          )}

          {option.tags && option.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {option.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2 py-0.5 rounded-full text-[10px] font-medium"
                  style={{
                    background: "rgba(61,82,48,0.08)",
                    color: "#3d5230",
                    border: "1px solid rgba(61,82,48,0.18)",
                  }}
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          {option.warning && (
            <div className="flex items-center gap-1 mt-2">
              <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="#d97706">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <span className="text-[10px]" style={{ color: "#b45309" }}>{option.warning}</span>
            </div>
          )}
        </div>
      </div>
    </button>
  );
}
