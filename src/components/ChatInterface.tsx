"use client";

import { useState, useRef, useEffect } from "react";
import type { AgentResponse } from "@/types";
import AlertBanner from "./AlertBanner";
import OptionCard from "./OptionCard";

interface ChatInterfaceProps {
  agentResponse: AgentResponse | null;
  isLoading: boolean;
  onSubmit: (answer: string) => void;
  onMultiSubmit: (answers: string[]) => void;
}

export default function ChatInterface({
  agentResponse,
  isLoading,
  onSubmit,
  onMultiSubmit,
}: ChatInterfaceProps) {
  const [textValue, setTextValue] = useState("");
  const [selectedSingle, setSelectedSingle] = useState<string>("");
  const [selectedMulti, setSelectedMulti] = useState<Set<string>>(new Set());
  const inputRef = useRef<HTMLInputElement | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setTextValue("");
    setSelectedSingle("");
    setSelectedMulti(new Set());
    setTimeout(() => inputRef.current?.focus(), 100);
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [agentResponse?.question]);

  if (!agentResponse && !isLoading) return null;

  const inputType = agentResponse?.inputType;
  const options = agentResponse?.options || [];

  const handleSingleSelect = (id: string) => setSelectedSingle(id);
  const handleMultiSelect = (id: string) => {
    setSelectedMulti((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleTextSubmit = () => {
    const val = textValue.trim();
    if (!val) return;
    onSubmit(val);
    setTextValue("");
  };

  const handleSingleSubmit = () => {
    if (!selectedSingle) return;
    const opt = options.find((o) => o.id === selectedSingle);
    if (opt) onSubmit(opt.label);
  };

  const handleMultiSubmit = () => {
    const chosen = options.filter((o) => selectedMulti.has(o.id)).map((o) => o.label);
    if (chosen.length === 0) return;
    onMultiSubmit(chosen);
  };

  const goldBtn = {
    background: "linear-gradient(135deg, #c9a84c 0%, #9b7d2e 100%)",
    color: "#1a0e06",
    border: "none",
    boxShadow: "0 2px 12px rgba(201,168,76,0.3)",
    fontWeight: 700,
    borderRadius: "12px",
    cursor: "pointer",
    padding: "12px 20px",
    fontSize: "14px",
    transition: "all 0.2s",
  };

  const darkBtn = {
    background: "linear-gradient(135deg, #1a0e06 0%, #2e1f0d 100%)",
    color: "#c9a84c",
    border: "1px solid rgba(201,168,76,0.25)",
    fontWeight: 700,
    borderRadius: "12px",
    cursor: "pointer",
    padding: "12px 20px",
    fontSize: "14px",
    transition: "all 0.2s",
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto px-1">

        {/* Loading skeleton */}
        {isLoading && !agentResponse && (
          <div className="flex items-start gap-3 p-2 fade-in">
            <div
              className="w-9 h-9 rounded-full flex-shrink-0 flex items-center justify-center"
              style={{ background: "linear-gradient(135deg, #1a0e06, #3d2010)", border: "1px solid rgba(201,168,76,0.3)" }}
            >
              <span style={{ color: "#c9a84c", fontSize: "14px", fontWeight: 700 }}>ט</span>
            </div>
            <div
              className="px-5 py-4 rounded-2xl rounded-tr-sm flex items-center gap-2"
              style={{ background: "rgba(255,255,255,0.9)", border: "1px solid rgba(201,168,76,0.1)", boxShadow: "0 2px 12px rgba(26,14,6,0.06)" }}
            >
              <div className="w-2 h-2 rounded-full loading-dot" style={{ background: "#c9a84c" }} />
              <div className="w-2 h-2 rounded-full loading-dot" style={{ background: "#c9a84c" }} />
              <div className="w-2 h-2 rounded-full loading-dot" style={{ background: "#c9a84c" }} />
            </div>
          </div>
        )}

        {agentResponse && (
          <div className="space-y-5 fade-in">
            {/* Agent bubble */}
            <div className="flex items-start gap-3">
              <div
                className="w-9 h-9 rounded-full flex-shrink-0 flex items-center justify-center"
                style={{
                  background: "linear-gradient(135deg, #1a0e06, #3d2010)",
                  border: "1px solid rgba(201,168,76,0.3)",
                  boxShadow: "0 2px 8px rgba(26,14,6,0.2)",
                }}
              >
                <span style={{ color: "#c9a84c", fontSize: "14px", fontWeight: 700 }}>ט</span>
              </div>

              <div className="flex-1 space-y-2">
                {/* Message */}
                {agentResponse.message && (
                  <div
                    className="px-5 py-3.5 rounded-2xl rounded-tr-sm inline-block max-w-full"
                    style={{
                      background: "rgba(255,255,255,0.95)",
                      border: "1px solid rgba(201,168,76,0.1)",
                      boxShadow: "0 2px 12px rgba(26,14,6,0.06)",
                    }}
                  >
                    <p className="text-sm leading-relaxed whitespace-pre-line" style={{ color: "#2e1f0d" }}>
                      {agentResponse.message}
                    </p>
                  </div>
                )}

                {/* Alerts */}
                <AlertBanner alerts={agentResponse.alerts} />

                {/* Question */}
                {agentResponse.question && (
                  <div
                    className="px-5 py-4 rounded-2xl rounded-tr-sm"
                    style={{
                      background: "linear-gradient(135deg, rgba(201,168,76,0.1) 0%, rgba(201,168,76,0.05) 100%)",
                      border: "1px solid rgba(201,168,76,0.25)",
                      boxShadow: "0 2px 12px rgba(201,168,76,0.08)",
                    }}
                  >
                    <p className="text-sm font-semibold leading-relaxed" style={{ color: "#1a0e06" }}>
                      {agentResponse.question}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Loading dots between turns */}
            {isLoading && (
              <div className="flex items-center gap-2 pr-12">
                <div className="w-2 h-2 rounded-full loading-dot" style={{ background: "#c9a84c" }} />
                <div className="w-2 h-2 rounded-full loading-dot" style={{ background: "#c9a84c" }} />
                <div className="w-2 h-2 rounded-full loading-dot" style={{ background: "#c9a84c" }} />
              </div>
            )}

            {/* Input */}
            {!isLoading && (
              <div className="mt-4 space-y-3 pr-12">

                {/* TEXT / NUMBER / DATE — no options */}
                {(inputType === "text" || inputType === "number" || inputType === "date") && options.length === 0 && (
                  <div className="flex gap-2">
                    <input
                      ref={inputRef}
                      type={inputType === "date" ? "date" : inputType === "number" ? "number" : "text"}
                      value={textValue}
                      onChange={(e) => setTextValue(e.target.value)}
                      onKeyDown={(e) => { if (e.key === "Enter") handleTextSubmit(); }}
                      placeholder={inputType === "date" ? "בחר תאריך" : inputType === "number" ? "הזן מספר" : "הקלד תשובה..."}
                      className="flex-1 px-4 py-3 rounded-xl text-sm text-right outline-none transition-all"
                      style={{
                        background: "rgba(255,255,255,0.9)",
                        border: "1.5px solid rgba(201,168,76,0.2)",
                        color: "#1a0e06",
                      }}
                      onFocus={(e) => { e.currentTarget.style.borderColor = "#c9a84c"; e.currentTarget.style.boxShadow = "0 0 0 3px rgba(201,168,76,0.12)"; }}
                      onBlur={(e) => { e.currentTarget.style.borderColor = "rgba(201,168,76,0.2)"; e.currentTarget.style.boxShadow = "none"; }}
                      dir="rtl"
                    />
                    <button onClick={handleTextSubmit} disabled={!textValue.trim()} style={{ ...goldBtn, opacity: textValue.trim() ? 1 : 0.4, cursor: textValue.trim() ? "pointer" : "not-allowed" }}>
                      שלח
                    </button>
                  </div>
                )}

                {/* TEXT with options */}
                {inputType === "text" && options.length > 0 && (
                  <>
                    <div className="grid gap-2">
                      {options.map((opt) => (
                        <OptionCard key={opt.id} option={opt} selected={selectedSingle === opt.id} onSelect={handleSingleSelect} variant="single" />
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <input
                        ref={inputRef}
                        type="text"
                        value={textValue}
                        onChange={(e) => setTextValue(e.target.value)}
                        onKeyDown={(e) => { if (e.key === "Enter") { selectedSingle ? handleSingleSubmit() : handleTextSubmit(); } }}
                        placeholder="או הקלד תשובה חופשית..."
                        className="flex-1 px-4 py-3 rounded-xl text-sm text-right outline-none transition-all"
                        style={{ background: "rgba(255,255,255,0.9)", border: "1.5px solid rgba(201,168,76,0.2)", color: "#1a0e06" }}
                        onFocus={(e) => { e.currentTarget.style.borderColor = "#c9a84c"; }}
                        onBlur={(e) => { e.currentTarget.style.borderColor = "rgba(201,168,76,0.2)"; }}
                        dir="rtl"
                      />
                      <button
                        onClick={() => { selectedSingle ? handleSingleSubmit() : handleTextSubmit(); }}
                        disabled={!selectedSingle && !textValue.trim()}
                        style={{ ...goldBtn, opacity: (selectedSingle || textValue.trim()) ? 1 : 0.4 }}
                      >
                        שלח
                      </button>
                    </div>
                  </>
                )}

                {/* SINGLE CHOICE */}
                {inputType === "single_choice" && (
                  <>
                    <div className="grid gap-2 sm:grid-cols-1 lg:grid-cols-2">
                      {options.map((opt) => (
                        <OptionCard key={opt.id} option={opt} selected={selectedSingle === opt.id} onSelect={handleSingleSelect} variant="single" />
                      ))}
                    </div>
                    <button
                      onClick={handleSingleSubmit}
                      disabled={!selectedSingle}
                      className="w-full py-3"
                      style={{ ...goldBtn, opacity: selectedSingle ? 1 : 0.4, cursor: selectedSingle ? "pointer" : "not-allowed" }}
                    >
                      אישור בחירה ✓
                    </button>
                  </>
                )}

                {/* MULTI CHOICE */}
                {inputType === "multi_choice" && (
                  <>
                    <p className="text-xs font-medium" style={{ color: "rgba(26,14,6,0.45)" }}>ניתן לבחור מספר אפשרויות</p>
                    <div className="grid gap-2 sm:grid-cols-1 lg:grid-cols-2">
                      {options.map((opt) => (
                        <OptionCard key={opt.id} option={opt} selected={selectedMulti.has(opt.id)} onSelect={handleMultiSelect} variant="multi" />
                      ))}
                    </div>
                    <button
                      onClick={handleMultiSubmit}
                      disabled={selectedMulti.size === 0}
                      className="w-full py-3"
                      style={{ ...goldBtn, opacity: selectedMulti.size > 0 ? 1 : 0.4, cursor: selectedMulti.size > 0 ? "pointer" : "not-allowed" }}
                    >
                      אישור בחירות ({selectedMulti.size}) ✓
                    </button>
                  </>
                )}

                {/* CONFIRMATION */}
                {inputType === "confirmation" && (
                  <div className="flex gap-3">
                    <button
                      onClick={() => onSubmit("לא, לשנות")}
                      className="flex-1 py-3"
                      style={{ ...darkBtn }}
                    >
                      לא, לשנות
                    </button>
                    <button
                      onClick={() => onSubmit("כן, אישור")}
                      className="flex-1 py-3"
                      style={{ ...goldBtn }}
                    >
                      כן, אישור ✓
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        <div ref={bottomRef} />
      </div>
    </div>
  );
}
