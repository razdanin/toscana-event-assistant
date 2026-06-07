export interface AgentOption {
  id: string;
  label: string;
  description?: string;
  tags?: string[];
  warning?: string;
  price?: string;
}

export type StepId =
  | "basic_details"
  | "dietary"
  | "menu"
  | "starters"
  | "upgrades"
  | "costs"
  | "summary"
  | "contract"
  | "word";

export type InputType =
  | "text"
  | "number"
  | "date"
  | "single_choice"
  | "multi_choice"
  | "confirmation";

export interface DietaryInfo {
  vegans: string;
  vegetarians: string;
  glutenFree: string;
  allergies: string;
  extraRestrictions: string;
}

export interface CostBreakdown {
  basePricePerPerson?: string;
  guestCount?: string;
  baseTotal?: string;
  upgradesTotal?: string;
  grandTotal?: string;
  [key: string]: string | undefined;
}

/** Structured menu item for the Word document */
export interface MenuItem {
  category: string;     // קבלת פנים / מנות ראשונות / מנות עיקריות / קינוחים
  name: string;         // שם המנה
  description?: string; // תיאור קצר
  allergyNotes?: string;// התאמה / אלרגנים
}

/** Structured upgrade item */
export interface UpgradeItem {
  name: string;
  pricePerPerson: string; // e.g. "18 ₪"
  status?: string;        // e.g. "מאושר"
}

/** Single row in the cost breakdown table */
export interface CostRow {
  item: string;
  calculation?: string; // e.g. "350 ₪ × 500 מוזמנים"
  quantity?: string;    // e.g. "500"
  total: string;        // e.g. "175,000 ₪"
}

export interface EventData {
  clientName: string;
  eventDate: string;
  dayPart: string;
  guestCount: string;
  eventType: string;
  foodStyle: string;
  basePrice: string;
  dietary: Partial<DietaryInfo>;
  selectedMenu: string[];
  upgrades: string[];
  costs: Partial<CostBreakdown>;
  managerNotes: string[];
  // Structured fields for professional Word document:
  menuItems?: MenuItem[];
  kitchenNotes?: string[];
  upgradesDetail?: UpgradeItem[];
  costsDetail?: CostRow[];
  professionalNotes?: string;
}

export interface AgentResponse {
  message: string;
  currentStep: StepId;
  question: string;
  inputType: InputType;
  options: AgentOption[];
  eventData: Partial<EventData>;
  alerts: (string | { type?: string; message?: string } | unknown)[];
  canContinue: boolean;
  canGenerateSummary: boolean;
  canGenerateContract: boolean;
  canGenerateWord: boolean;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export const STEP_LABELS: Record<StepId, string> = {
  basic_details: "פרטי אירוע",
  dietary: "התאמות תזונה",
  menu: "בניית תפריט",
  starters: "קבלת פנים",
  upgrades: "שדרוגים",
  costs: "עלויות",
  summary: "סיכום",
  contract: "חוזה",
  word: "מסמך Word",
};

export const STEP_ORDER: StepId[] = [
  "basic_details",
  "dietary",
  "menu",
  "starters",
  "upgrades",
  "costs",
  "summary",
  "contract",
  "word",
];
