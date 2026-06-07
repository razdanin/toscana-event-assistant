"use client";

import type { EventData } from "@/types";

interface EventSummaryProps {
  eventData: Partial<EventData>;
  canGenerateSummary: boolean;
  canGenerateWord: boolean;
  onGenerateWord: () => void;
  isGeneratingWord: boolean;
}

function Row({ label, value }: { label: string; value?: string }) {
  if (!value || value === "0") return null;
  return (
    <div className="flex justify-between items-start gap-2 py-2 border-b" style={{ borderColor: "rgba(201,168,76,0.08)" }}>
      <span className="text-xs" style={{ color: "rgba(26,14,6,0.45)", flexShrink: 0 }}>{label}</span>
      <span className="text-xs font-medium text-left" style={{ color: "#1a0e06" }}>{value}</span>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-5">
      <div className="flex items-center gap-2 mb-2">
        <div className="h-px flex-1" style={{ background: "linear-gradient(to left, rgba(201,168,76,0.3), transparent)" }} />
        <span className="text-[10px] font-bold tracking-widest uppercase" style={{ color: "#c9a84c", letterSpacing: "0.12em" }}>
          {title}
        </span>
        <div className="h-px flex-1" style={{ background: "linear-gradient(to right, rgba(201,168,76,0.3), transparent)" }} />
      </div>
      {children}
    </div>
  );
}

export default function EventSummary({
  eventData,
  canGenerateWord,
  onGenerateWord,
  isGeneratingWord,
}: EventSummaryProps) {
  const hasData = eventData.clientName || eventData.eventDate || eventData.guestCount || eventData.eventType;

  if (!hasData) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-6">
        <div
          className="w-16 h-16 rounded-full flex items-center justify-center mb-4"
          style={{ background: "rgba(201,168,76,0.06)", border: "1px dashed rgba(201,168,76,0.2)" }}
        >
          <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="rgba(201,168,76,0.4)">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
        </div>
        <p className="text-xs leading-relaxed" style={{ color: "rgba(26,14,6,0.35)" }}>
          פרטי האירוע יופיעו
          <br />כאן בזמן אמת
        </p>
      </div>
    );
  }

  const d = eventData.dietary;
  const hasDietary = d && (d.vegans || d.vegetarians || d.glutenFree || d.allergies || d.extraRestrictions);
  const hasCosts = eventData.costs && Object.keys(eventData.costs).length > 0;

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto space-y-1 pb-4">
        {/* Basic Details */}
        <Section title="פרטי האירוע">
          <Row label="לקוח" value={eventData.clientName} />
          <Row label="תאריך" value={eventData.eventDate} />
          <Row label="חלק היום" value={eventData.dayPart} />
          <Row label="אורחים" value={eventData.guestCount} />
          <Row label="סוג אירוע" value={eventData.eventType} />
          <Row label="סגנון תפריט" value={eventData.foodStyle} />
        </Section>

        {/* Dietary */}
        {hasDietary && (
          <Section title="התאמות תזונה">
            <Row label="טבעונים" value={d?.vegans} />
            <Row label="צמחונים" value={d?.vegetarians} />
            <Row label="ללא גלוטן" value={d?.glutenFree} />
            {d?.allergies && <Row label="אלרגיות" value={d.allergies} />}
            {d?.extraRestrictions && <Row label="הגבלות" value={d.extraRestrictions} />}
          </Section>
        )}

        {/* Menu */}
        {eventData.selectedMenu && eventData.selectedMenu.length > 0 && (
          <Section title="תפריט נבחר">
            <div className="space-y-1.5">
              {eventData.selectedMenu.map((item, i) => (
                <div key={i} className="flex items-start gap-2">
                  <span style={{ color: "#c9a84c", fontSize: "12px", marginTop: "1px" }}>✦</span>
                  <span className="text-xs leading-relaxed" style={{ color: "#2e1f0d" }}>{item}</span>
                </div>
              ))}
            </div>
          </Section>
        )}

        {/* Upgrades */}
        {eventData.upgrades && eventData.upgrades.length > 0 && (
          <Section title="שדרוגים">
            <div className="space-y-1.5">
              {eventData.upgrades.map((upgrade, i) => (
                <div key={i} className="flex items-start gap-2">
                  <span style={{ color: "#3d5230", fontSize: "12px", marginTop: "1px" }}>✓</span>
                  <span className="text-xs leading-relaxed" style={{ color: "#2e1f0d" }}>{upgrade}</span>
                </div>
              ))}
            </div>
          </Section>
        )}

        {/* Costs — prefer structured costsDetail, fallback to costs object */}
        {eventData.costsDetail && eventData.costsDetail.length > 0 ? (
          <Section title="עלויות">
            <div className="rounded-xl overflow-hidden" style={{ border: "1px solid rgba(201,168,76,0.2)" }}>
              {eventData.costsDetail.map((row, i) => {
                const isTotal = row.item?.includes("סה״כ") || row.item?.includes('סה"כ');
                return (
                  <div
                    key={i}
                    className="flex justify-between items-start gap-2 px-3 py-2"
                    style={{
                      background: isTotal
                        ? "linear-gradient(135deg, rgba(201,168,76,0.15), rgba(201,168,76,0.08))"
                        : i % 2 === 0 ? "rgba(201,168,76,0.04)" : "transparent",
                      borderTop: i > 0 ? "1px solid rgba(201,168,76,0.08)" : "none",
                    }}
                  >
                    <span
                      className="text-xs"
                      style={{ color: isTotal ? "#1a0e06" : "rgba(26,14,6,0.6)", fontWeight: isTotal ? 700 : 400, flexShrink: 0 }}
                    >
                      {row.item}
                    </span>
                    <div className="text-left flex flex-col items-end gap-0.5">
                      {row.calculation && (
                        <span className="text-[10px]" style={{ color: "rgba(26,14,6,0.4)" }}>{row.calculation}</span>
                      )}
                      <span
                        className="text-xs"
                        style={{ color: isTotal ? "#c9a84c" : "#1a0e06", fontWeight: isTotal ? 700 : 600 }}
                      >
                        {row.total}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </Section>
        ) : hasCosts ? (
          <Section title="עלויות">
            <div className="rounded-xl p-3 space-y-2" style={{ background: "linear-gradient(135deg, rgba(201,168,76,0.08), rgba(201,168,76,0.04))", border: "1px solid rgba(201,168,76,0.15)" }}>
              {Object.entries(eventData.costs!).map(([key, value]) =>
                value ? (
                  <div key={key} className="flex justify-between items-center">
                    <span className="text-xs" style={{ color: "rgba(26,14,6,0.55)" }}>{key}</span>
                    <span className="text-xs font-semibold" style={{ color: "#1a0e06" }}>{value}</span>
                  </div>
                ) : null
              )}
            </div>
          </Section>
        ) : null}

        {/* Manager Notes */}
        {eventData.managerNotes && eventData.managerNotes.length > 0 && (
          <Section title="הערות מנהל">
            <div className="space-y-1.5">
              {eventData.managerNotes.map((note, i) => (
                <div key={i} className="flex items-start gap-2">
                  <span className="text-xs" style={{ color: "#c9a84c" }}>📌</span>
                  <span className="text-xs italic leading-relaxed" style={{ color: "rgba(26,14,6,0.55)" }}>{note}</span>
                </div>
              ))}
            </div>
          </Section>
        )}
      </div>

      {/* Word download button */}
      {canGenerateWord && (
        <div className="pt-3 border-t" style={{ borderColor: "rgba(201,168,76,0.12)" }}>
          <button
            onClick={onGenerateWord}
            disabled={isGeneratingWord}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm transition-all duration-200"
            style={{
              background: "linear-gradient(135deg, #1a0e06 0%, #2e1f0d 100%)",
              color: "#c9a84c",
              border: "1px solid rgba(201,168,76,0.3)",
              boxShadow: "0 2px 12px rgba(26,14,6,0.2)",
              opacity: isGeneratingWord ? 0.7 : 1,
              cursor: isGeneratingWord ? "not-allowed" : "pointer",
            }}
          >
            {isGeneratingWord ? (
              <>
                <div className="w-4 h-4 border-2 rounded-full animate-spin" style={{ borderColor: "rgba(201,168,76,0.3)", borderTopColor: "#c9a84c" }} />
                מייצר מסמך...
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                הורד קובץ Word
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
