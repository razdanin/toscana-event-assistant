"use client";

import { STEP_LABELS, STEP_ORDER, type StepId } from "@/types";

interface StepIndicatorProps {
  currentStep: StepId;
}

export default function StepIndicator({ currentStep }: StepIndicatorProps) {
  const currentIndex = STEP_ORDER.indexOf(currentStep);

  return (
    <div className="w-full overflow-x-auto py-3">
      <div className="flex items-center min-w-max px-2">
        {STEP_ORDER.map((step, index) => {
          const isDone = index < currentIndex;
          const isCurrent = step === currentStep;

          return (
            <div key={step} className="flex items-center">
              <div className="flex flex-col items-center">
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all duration-300"
                  style={
                    isDone
                      ? { background: "linear-gradient(135deg, #3d5230, #4a6741)", borderColor: "#3d5230", color: "#fff" }
                      : isCurrent
                      ? { background: "linear-gradient(135deg, #c9a84c, #9b7d2e)", borderColor: "#c9a84c", color: "#1a0e06", boxShadow: "0 0 12px rgba(201,168,76,0.5)" }
                      : { background: "transparent", borderColor: "rgba(26,14,6,0.12)", color: "rgba(26,14,6,0.3)" }
                  }
                >
                  {isDone ? (
                    <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  ) : (
                    index + 1
                  )}
                </div>
                <span
                  className="text-[10px] mt-1 whitespace-nowrap font-medium"
                  style={{
                    color: isCurrent ? "#c9a84c" : isDone ? "#3d5230" : "rgba(26,14,6,0.3)",
                  }}
                >
                  {STEP_LABELS[step]}
                </span>
              </div>

              {index < STEP_ORDER.length - 1 && (
                <div
                  className="h-px w-6 mx-1 mb-4"
                  style={{
                    background: isDone
                      ? "linear-gradient(to left, #3d5230, #6b7c51)"
                      : "rgba(26,14,6,0.08)",
                  }}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
