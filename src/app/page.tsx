"use client";

import { useState, useCallback } from "react";
import Image from "next/image";
import type { AgentResponse, ChatMessage, EventData } from "@/types";
import Header from "@/components/Header";
import StepIndicator from "@/components/StepIndicator";
import ChatInterface from "@/components/ChatInterface";
import EventSummary from "@/components/EventSummary";

const INITIAL_MESSAGE = "התחל תיק אירוע חדש";

/* ─── Decorative SVG ornament ──────────────────────────────── */
function GoldOrnament({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path d="M12 2l1.5 4.5L18 8l-4.5 1.5L12 14l-1.5-4.5L6 8l4.5-1.5L12 2z"
        fill="url(#goldGrad)" />
      <defs>
        <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#e8d08a" />
          <stop offset="50%" stopColor="#c9a84c" />
          <stop offset="100%" stopColor="#9b7d2e" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function GoldDivider() {
  return (
    <div className="flex items-center justify-center gap-3 my-6">
      <div className="h-px flex-1" style={{ background: "linear-gradient(to right, transparent, rgba(201,168,76,0.5))" }} />
      <GoldOrnament size={16} />
      <div className="h-px flex-1" style={{ background: "linear-gradient(to left, transparent, rgba(201,168,76,0.5))" }} />
    </div>
  );
}

/* ─── Feature tile ─────────────────────────────────────────── */
function FeatureTile({ icon, title, desc }: { icon: string; title: string; desc: string }) {
  return (
    <div
      className="flex flex-col items-center text-center p-5 rounded-2xl transition-all duration-300 group cursor-default"
      style={{
        background: "rgba(201,168,76,0.05)",
        border: "1px solid rgba(201,168,76,0.15)",
      }}
    >
      <div
        className="w-12 h-12 rounded-full flex items-center justify-center mb-3 text-2xl transition-transform duration-300 group-hover:scale-110"
        style={{ background: "linear-gradient(135deg, rgba(201,168,76,0.15), rgba(201,168,76,0.05))", border: "1px solid rgba(201,168,76,0.25)" }}
      >
        {icon}
      </div>
      <p className="font-semibold text-sm mb-1" style={{ color: "#c9a84c" }}>{title}</p>
      <p className="text-xs leading-relaxed" style={{ color: "rgba(26,14,6,0.55)" }}>{desc}</p>
    </div>
  );
}

/* ─── Main page ─────────────────────────────────────────────── */
export default function HomePage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [agentResponse, setAgentResponse] = useState<AgentResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isStarted, setIsStarted] = useState(false);
  const [eventData, setEventData] = useState<Partial<EventData>>({});
  const [isGeneratingWord, setIsGeneratingWord] = useState(false);
  const [conversationSummary, setConversationSummary] = useState("");
  const [logoError, setLogoError] = useState(false);

  const sendToAgent = useCallback(async (newMessages: ChatMessage[]) => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newMessages }),
      });
      if (!res.ok) throw new Error("API error");
      const data: AgentResponse = await res.json();
      setAgentResponse(data);
      if (data.eventData) {
        setEventData((prev) => ({
          ...prev,
          ...data.eventData,
          dietary: { ...prev.dietary, ...(data.eventData?.dietary || {}) },
          selectedMenu: data.eventData?.selectedMenu || prev.selectedMenu || [],
          upgrades: data.eventData?.upgrades || prev.upgrades || [],
          managerNotes: data.eventData?.managerNotes || prev.managerNotes || [],
          menuItems: data.eventData?.menuItems || prev.menuItems || [],
          kitchenNotes: data.eventData?.kitchenNotes || prev.kitchenNotes || [],
          upgradesDetail: data.eventData?.upgradesDetail || prev.upgradesDetail || [],
          costsDetail: data.eventData?.costsDetail || prev.costsDetail || [],
        }));
      }
      if (data.message) setConversationSummary((p) => p + "\n" + data.message);
      return data;
    } catch (err) {
      console.error(err);
      setAgentResponse({
        message: "אירעה שגיאה בחיבור לסוכן. אנא נסה שוב.",
        currentStep: "basic_details",
        question: "לחץ על 'תיק חדש' כדי להתחיל מחדש.",
        inputType: "text",
        options: [],
        eventData: {},
        alerts: ["שגיאת חיבור"],
        canContinue: false,
        canGenerateSummary: false,
        canGenerateContract: false,
        canGenerateWord: false,
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleStart = async () => {
    setIsStarted(true);
    const initMsg: ChatMessage = { role: "user", content: INITIAL_MESSAGE };
    const newMessages = [initMsg];
    setMessages(newMessages);
    await sendToAgent(newMessages);
  };

  const handleUserAnswer = useCallback(async (answer: string) => {
    const userMsg: ChatMessage = { role: "user", content: answer };
    const assistantMsg: ChatMessage | undefined = agentResponse
      ? { role: "assistant", content: JSON.stringify(agentResponse) }
      : undefined;
    const newMessages: ChatMessage[] = [
      ...messages,
      ...(assistantMsg ? [assistantMsg] : []),
      userMsg,
    ];
    setMessages(newMessages);
    await sendToAgent(newMessages);
  }, [messages, agentResponse, sendToAgent]);

  const handleMultiAnswer = useCallback(async (answers: string[]) => {
    await handleUserAnswer(answers.join(", "));
  }, [handleUserAnswer]);

  const handleReset = () => {
    setMessages([]);
    setAgentResponse(null);
    setIsStarted(false);
    setEventData({});
    setIsLoading(false);
    setConversationSummary("");
  };

  const handleGenerateWord = async () => {
    setIsGeneratingWord(true);
    try {
      const res = await fetch("/api/generate-word", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventData, summary: conversationSummary }),
      });
      if (!res.ok) throw new Error("Word generation failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `תיק אירוע - ${eventData.clientName || "לקוח"} - טוסקנה בגבעה.docx`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert("אירעה שגיאה בייצור קובץ Word. אנא נסה שוב.");
    } finally {
      setIsGeneratingWord(false);
    }
  };

  const currentStep = agentResponse?.currentStep || "basic_details";

  /* ── Welcome screen ───────────────────────────────────────── */
  if (!isStarted) {
    return (
      <div className="min-h-screen flex flex-col" style={{ background: "linear-gradient(160deg, #fdfaf4 0%, #f5ede0 50%, #fdfaf4 100%)" }}>
        {/* Decorative top band */}
        <div className="h-1" style={{ background: "linear-gradient(to left, #9b7d2e, #c9a84c, #e8d08a, #c9a84c, #9b7d2e)" }} />

        <main className="flex-1 flex items-center justify-center px-4 py-10">
          <div className="w-full max-w-xl fade-in">

            {/* Logo card */}
            <div
              className="text-center mb-8 fade-in"
              style={{
                background: "rgba(255,255,255,0.7)",
                border: "1px solid rgba(201,168,76,0.2)",
                borderRadius: "24px",
                padding: "40px 32px 32px",
                boxShadow: "0 8px 48px rgba(26,14,6,0.1), 0 1px 0 rgba(201,168,76,0.15) inset",
                backdropFilter: "blur(12px)",
              }}
            >
              {/* Logo image */}
              <div className="flex justify-center mb-6">
                {!logoError ? (
                  <Image
                    src="/logo.png"
                    alt="טוסקנה בגבעה"
                    width={320}
                    height={320}
                    className="object-contain"
                    style={{
                      filter: "drop-shadow(0 8px 24px rgba(201,168,76,0.2))",
                      maxWidth: "100%",
                      height: "auto",
                    }}
                    onError={() => setLogoError(true)}
                    priority
                  />
                ) : (
                  /* Fallback elegant placeholder */
                  <div className="flex flex-col items-center gap-3">
                    <div
                      className="w-28 h-28 rounded-full flex items-center justify-center"
                      style={{
                        background: "linear-gradient(135deg, #1a0e06 0%, #3d2010 100%)",
                        boxShadow: "0 8px 32px rgba(201,168,76,0.3)",
                        border: "3px solid rgba(201,168,76,0.4)",
                      }}
                    >
                      <span style={{ color: "#c9a84c", fontSize: "3rem", fontWeight: 700 }}>ט</span>
                    </div>
                    <div>
                      <p className="text-3xl font-bold" style={{ color: "#1a0e06" }}>טוסקנה בגבעה</p>
                      <p className="text-base mt-1 gold-shimmer" style={{ color: "#c9a84c" }}>גן אירועים שלא שוכחים</p>
                    </div>
                  </div>
                )}
              </div>

              <GoldDivider />

              {/* Subtitle */}
              <h1
                className="text-xl font-semibold mb-2"
                style={{ color: "#1a0e06", letterSpacing: "0.05em" }}
              >
                עוזר דיגיטלי לבניית תיק אירוע
              </h1>
              <p className="text-sm leading-relaxed" style={{ color: "rgba(26,14,6,0.55)" }}>
                מערכת חכמה המלווה את סוכן המכירות שלב-שלב<br />
                לבניית תפריט ותיק אירוע מושלם עבור הלקוח
              </p>
            </div>

            {/* Features grid */}
            <div className="grid grid-cols-3 gap-3 mb-6 fade-in-delay-1">
              <FeatureTile icon="🍽️" title="תפריט חכם" desc="מותאם לצרכים ולהגבלות" />
              <FeatureTile icon="✦" title="חישוב מידי" desc="עלויות מדויקות לאדם" />
              <FeatureTile icon="📋" title="קובץ Word" desc="מסמך מקצועי להורדה" />
            </div>

            {/* Steps preview */}
            <div
              className="mb-6 p-4 rounded-2xl fade-in-delay-2"
              style={{
                background: "rgba(255,255,255,0.6)",
                border: "1px solid rgba(201,168,76,0.12)",
                backdropFilter: "blur(8px)",
              }}
            >
              <p className="text-xs font-semibold mb-3 text-center tracking-widest uppercase" style={{ color: "#c9a84c" }}>
                תהליך בן 8 שלבים
              </p>
              <div className="flex justify-center gap-1 flex-wrap">
                {[
                  "פרטי אירוע", "תזונה", "תפריט",
                  "שדרוגים", "עלויות", "סיכום", "חוזה", "Word"
                ].map((step, i) => (
                  <span
                    key={step}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs"
                    style={{
                      background: "rgba(201,168,76,0.08)",
                      border: "1px solid rgba(201,168,76,0.2)",
                      color: "rgba(26,14,6,0.65)",
                    }}
                  >
                    <span style={{ color: "#c9a84c", fontWeight: 600 }}>{i + 1}</span>
                    {step}
                  </span>
                ))}
              </div>
            </div>

            {/* CTA button */}
            <button
              onClick={handleStart}
              className="w-full py-4 rounded-2xl font-bold text-lg transition-all duration-300 fade-in-delay-3"
              style={{
                background: "linear-gradient(135deg, #1a0e06 0%, #2e1f0d 100%)",
                color: "#c9a84c",
                boxShadow: "0 4px 24px rgba(26,14,6,0.25), 0 1px 0 rgba(201,168,76,0.2) inset",
                border: "1px solid rgba(201,168,76,0.25)",
                letterSpacing: "0.04em",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = "0 8px 32px rgba(201,168,76,0.35), 0 1px 0 rgba(201,168,76,0.3) inset";
                e.currentTarget.style.transform = "translateY(-1px)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = "0 4px 24px rgba(26,14,6,0.25), 0 1px 0 rgba(201,168,76,0.2) inset";
                e.currentTarget.style.transform = "translateY(0)";
              }}
            >
              <span className="flex items-center justify-center gap-3">
                <GoldOrnament size={18} />
                פתח תיק אירוע חדש
                <GoldOrnament size={18} />
              </span>
            </button>
          </div>
        </main>

        {/* Bottom decorative band */}
        <div className="h-px" style={{ background: "linear-gradient(to left, transparent, rgba(201,168,76,0.4), transparent)" }} />
      </div>
    );
  }

  /* ── Main app ─────────────────────────────────────────────── */
  return (
    <div className="min-h-screen flex flex-col" style={{ background: "linear-gradient(160deg, #fdfaf4 0%, #f5ede0 50%, #fdfaf4 100%)" }}>
      <Header onReset={handleReset} />

      {/* Step indicator */}
      <div
        className="border-b px-4"
        style={{
          background: "rgba(255,255,255,0.85)",
          borderColor: "rgba(201,168,76,0.15)",
          backdropFilter: "blur(8px)",
        }}
      >
        <StepIndicator currentStep={currentStep} />
      </div>

      {/* Content */}
      <main className="flex-1 flex overflow-hidden max-w-7xl w-full mx-auto px-4 py-4 gap-4">

        {/* Chat panel */}
        <div
          className="flex-1 flex flex-col overflow-hidden min-w-0 rounded-2xl"
          style={{
            background: "rgba(255,255,255,0.92)",
            border: "1px solid rgba(201,168,76,0.15)",
            boxShadow: "0 4px 32px rgba(26,14,6,0.08)",
            backdropFilter: "blur(12px)",
          }}
        >
          {/* Chat header bar */}
          <div
            className="px-5 py-3 flex items-center gap-2 border-b"
            style={{ borderColor: "rgba(201,168,76,0.1)", background: "rgba(201,168,76,0.03)" }}
          >
            <div className="w-2 h-2 rounded-full" style={{ background: "#c9a84c", boxShadow: "0 0 6px rgba(201,168,76,0.6)" }} />
            <span className="text-xs font-medium tracking-wider uppercase" style={{ color: "rgba(26,14,6,0.45)", letterSpacing: "0.1em" }}>
              הסוכן פעיל
            </span>
          </div>

          {/* Chat scroll area */}
          <div className="flex-1 overflow-y-auto p-5">
            <ChatInterface
              agentResponse={agentResponse}
              isLoading={isLoading}
              onSubmit={handleUserAnswer}
              onMultiSubmit={handleMultiAnswer}
            />
          </div>
        </div>

        {/* Sidebar */}
        <div
          className="w-72 xl:w-80 flex-shrink-0 flex flex-col rounded-2xl overflow-hidden"
          style={{
            background: "rgba(255,255,255,0.92)",
            border: "1px solid rgba(201,168,76,0.15)",
            boxShadow: "0 4px 32px rgba(26,14,6,0.08)",
            backdropFilter: "blur(12px)",
          }}
        >
          {/* Sidebar header */}
          <div
            className="px-4 py-3 border-b"
            style={{
              background: "linear-gradient(135deg, rgba(26,14,6,0.97) 0%, rgba(45,25,10,0.97) 100%)",
              borderColor: "rgba(201,168,76,0.2)",
            }}
          >
            <div className="flex items-center gap-2">
              <GoldOrnament size={14} />
              <h2 className="text-sm font-semibold tracking-wider" style={{ color: "#c9a84c", letterSpacing: "0.08em" }}>
                סיכום תיק האירוע
              </h2>
            </div>
          </div>

          {/* Sidebar content */}
          <div className="flex-1 overflow-y-auto p-4">
            <EventSummary
              eventData={eventData}
              canGenerateSummary={agentResponse?.canGenerateSummary || false}
              canGenerateWord={agentResponse?.canGenerateWord || false}
              onGenerateWord={handleGenerateWord}
              isGeneratingWord={isGeneratingWord}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
