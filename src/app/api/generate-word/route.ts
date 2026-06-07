import { NextRequest, NextResponse } from "next/server";
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  AlignmentType,
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle,
  ShadingType,
  ImageRun,
  Footer,
  Header,
  PageNumber,
  NumberFormat,
} from "docx";
import fs from "fs";
import path from "path";
import sharp from "sharp";
import type { EventData, MenuItem, UpgradeItem, CostRow } from "@/types";

// ── Palette ──────────────────────────────────────────────────────────────
const C = {
  oliveDark: "3D5230",
  cream: "F5EDE0",
  gold: "C9A84C",
  dark: "1A0E06",
  white: "FFFFFF",
  borderLight: "D4C9A8",
};

// ── Font helpers ─────────────────────────────────────────────────────────
function r(
  text: string,
  opts?: { bold?: boolean; size?: number; color?: string; italics?: boolean }
): TextRun {
  return new TextRun({
    text,
    font: "Arial",
    bold: opts?.bold ?? false,
    size: opts?.size ?? 20,
    color: opts?.color ?? C.dark,
    italics: opts?.italics ?? false,
  });
}

// ── Paragraph helpers ────────────────────────────────────────────────────
function p(
  children: TextRun | TextRun[],
  opts?: {
    align?: (typeof AlignmentType)[keyof typeof AlignmentType];
    before?: number;
    after?: number;
    border?: boolean;
    pageBreak?: boolean;
  }
): Paragraph {
  return new Paragraph({
    alignment: opts?.align ?? AlignmentType.RIGHT,
    bidirectional: true,
    pageBreakBefore: opts?.pageBreak,
    spacing: { before: opts?.before ?? 60, after: opts?.after ?? 60 },
    children: Array.isArray(children) ? children : [children],
    border: opts?.border
      ? { bottom: { style: BorderStyle.SINGLE, size: 6, color: C.gold } }
      : undefined,
  });
}

// ── Section title (numbered heading) ────────────────────────────────────
function sectionTitle(num: number | null, title: string): Paragraph {
  return new Paragraph({
    alignment: AlignmentType.RIGHT,
    bidirectional: true,
    spacing: { before: 300, after: 120 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: C.gold } },
    children: [r(num !== null ? `${num}. ${title}` : title, { bold: true, size: 24, color: C.oliveDark })],
  });
}

// ── RTL table options ────────────────────────────────────────────────────
const TABLE_RTL = { bidi: true } as const;

// ── Table border preset ──────────────────────────────────────────────────
const BORDERS = {
  top: { style: BorderStyle.SINGLE, size: 4, color: C.gold },
  bottom: { style: BorderStyle.SINGLE, size: 4, color: C.gold },
  left: { style: BorderStyle.SINGLE, size: 2, color: C.borderLight },
  right: { style: BorderStyle.SINGLE, size: 2, color: C.borderLight },
  insideH: { style: BorderStyle.SINGLE, size: 2, color: C.borderLight },
  insideV: { style: BorderStyle.SINGLE, size: 2, color: C.borderLight },
};

// ── Table cell helpers ───────────────────────────────────────────────────
function hCell(
  text: string,
  widthPct: number,
  align: (typeof AlignmentType)[keyof typeof AlignmentType] = AlignmentType.CENTER
): TableCell {
  return new TableCell({
    children: [p(r(text, { bold: true, color: C.white, size: 20 }), { align })],
    shading: { type: ShadingType.SOLID, color: C.oliveDark },
    margins: { top: 80, bottom: 80, left: 120, right: 120 },
    width: { size: widthPct, type: WidthType.PERCENTAGE },
  });
}

function dCell(
  text: string,
  shaded: boolean,
  opts?: {
    align?: (typeof AlignmentType)[keyof typeof AlignmentType];
    bold?: boolean;
    color?: string;
    width?: number;
    italics?: boolean;
  }
): TableCell {
  return new TableCell({
    children: [
      p(r(text || "—", { bold: opts?.bold, color: opts?.color, italics: opts?.italics, size: 20 }), {
        align: opts?.align ?? AlignmentType.RIGHT,
      }),
    ],
    shading: shaded
      ? { type: ShadingType.SOLID, color: C.cream }
      : { type: ShadingType.CLEAR, fill: C.white },
    margins: { top: 60, bottom: 60, left: 120, right: 120 },
    ...(opts?.width !== undefined ? { width: { size: opts.width, type: WidthType.PERCENTAGE } } : {}),
  });
}

// ── Two-column KV table ──────────────────────────────────────────────────
function kvTable(rows: { label: string; value: string }[]): Table {
  return new Table({
    ...TABLE_RTL,
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: BORDERS,
    rows: [
      new TableRow({
        tableHeader: true,
        children: [hCell("ערך", 60), hCell("פרט", 40, AlignmentType.RIGHT)],
      }),
      ...rows
        .filter((r) => r.value)
        .map(
          (row, i) =>
            new TableRow({
              children: [
                dCell(row.value, i % 2 === 1, { align: AlignmentType.CENTER, width: 60 }),
                dCell(row.label, i % 2 === 1, { bold: true, width: 40 }),
              ],
            })
        ),
    ],
  });
}

// ── Menu table (4 columns) ───────────────────────────────────────────────
function menuTable(items: MenuItem[]): Table {
  return new Table({
    ...TABLE_RTL,
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: BORDERS,
    rows: [
      new TableRow({
        tableHeader: true,
        children: [
          hCell("התאמה / אלרגנים", 28),
          hCell("תיאור", 30),
          hCell("מנה", 27),
          hCell("קטגוריה", 15),
        ],
      }),
      ...items.map(
        (item, i) =>
          new TableRow({
            children: [
              dCell(item.allergyNotes || "—", i % 2 === 1, { width: 28 }),
              dCell(item.description || "—", i % 2 === 1, { width: 30 }),
              dCell(item.name, i % 2 === 1, { bold: true, width: 27 }),
              dCell(item.category, i % 2 === 1, { color: C.oliveDark, bold: true, width: 15 }),
            ],
          })
      ),
    ],
  });
}

// ── Simple menu fallback (string list → 2-col table) ────────────────────
function menuTableFromStrings(items: string[]): Table {
  return new Table({
    ...TABLE_RTL,
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: BORDERS,
    rows: [
      new TableRow({
        tableHeader: true,
        children: [hCell("מנה", 70), hCell("#", 30)],
      }),
      ...items.map(
        (item, i) =>
          new TableRow({
            children: [
              dCell(item, i % 2 === 1, { width: 70 }),
              dCell(String(i + 1), i % 2 === 1, { align: AlignmentType.CENTER, width: 30 }),
            ],
          })
      ),
    ],
  });
}

// ── Upgrades table ───────────────────────────────────────────────────────
function upgradesTable(items: UpgradeItem[]): Table {
  return new Table({
    ...TABLE_RTL,
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: BORDERS,
    rows: [
      new TableRow({
        tableHeader: true,
        children: [hCell("סטטוס", 20), hCell("מחיר לאדם", 30), hCell("שדרוג", 50, AlignmentType.RIGHT)],
      }),
      ...items.map(
        (item, i) =>
          new TableRow({
            children: [
              dCell(item.status || "מאושר", i % 2 === 1, {
                align: AlignmentType.CENTER,
                bold: true,
                color: C.oliveDark,
                width: 20,
              }),
              dCell(item.pricePerPerson, i % 2 === 1, { align: AlignmentType.CENTER, width: 30 }),
              dCell(item.name, i % 2 === 1, { width: 50 }),
            ],
          })
      ),
    ],
  });
}

// ── Costs table ──────────────────────────────────────────────────────────
function costsTable(rows: CostRow[]): Table {
  return new Table({
    ...TABLE_RTL,
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: BORDERS,
    rows: [
      new TableRow({
        tableHeader: true,
        children: [
          hCell('סה"כ', 20),
          hCell("כמות", 15),
          hCell("חישוב", 35),
          hCell("רכיב", 30, AlignmentType.RIGHT),
        ],
      }),
      ...rows.map((row, i) => {
        const isTotal =
          row.item.includes('סה"כ') ||
          row.item.startsWith("סה") ||
          row.item.includes("מלא");
        return new TableRow({
          children: [
            dCell(row.total, isTotal ? false : i % 2 === 1, {
              align: AlignmentType.CENTER,
              bold: isTotal,
              color: isTotal ? C.oliveDark : undefined,
              width: 20,
            }),
            dCell(row.quantity || "—", isTotal ? false : i % 2 === 1, {
              align: AlignmentType.CENTER,
              width: 15,
            }),
            dCell(row.calculation || "—", isTotal ? false : i % 2 === 1, { width: 35 }),
            dCell(row.item, isTotal ? false : i % 2 === 1, { bold: isTotal, width: 30 }),
          ],
        });
      }),
    ],
  });
}

// ── Kitchen note bullet ──────────────────────────────────────────────────
function bulletNote(text: string): Paragraph {
  return new Paragraph({
    alignment: AlignmentType.RIGHT,
    bidirectional: true,
    spacing: { before: 60, after: 60 },
    children: [r(`• ${text}`, { size: 20 })],
  });
}

// ── Signatures table ─────────────────────────────────────────────────────
function signaturesTable(): Table {
  return new Table({
    ...TABLE_RTL,
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: BORDERS,
    rows: [
      new TableRow({
        tableHeader: true,
        children: [hCell("שם ותאריך", 50), hCell("חתימה", 50)],
      }),
      new TableRow({
        children: [
          dCell("תאריך: ______________________", false, { width: 50 }),
          dCell("חתימת הלקוח/ה: ______________________", false, { width: 50 }),
        ],
      }),
      new TableRow({
        children: [
          dCell("תאריך: ______________________", true, { width: 50 }),
          dCell("חתימת נציג/ת טוסקנה בגבעה: ______________________", true, { width: 50 }),
        ],
      }),
    ],
  });
}

// ── Space paragraph ──────────────────────────────────────────────────────
function spacer(before = 120, after = 60): Paragraph {
  return new Paragraph({ spacing: { before, after }, children: [] });
}

// ── Header paragraph (appears on every page) ─────────────────────────────
function makePageHeader(logoData: Buffer | null): Header {
  const children: (Paragraph | Table)[] = [];

  if (logoData) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.RIGHT,
        children: [
          new ImageRun({
            data: logoData,
            transformation: { width: 80, height: 45 },
          }),
        ],
        spacing: { after: 40 },
      })
    );
  }

  children.push(
    new Paragraph({
      alignment: AlignmentType.RIGHT,
      bidirectional: true,
      border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: C.gold } },
      spacing: { after: 120 },
      children: [r("טוסקנה בגבעה | תיק אירוע וחוזה מאושר", { bold: true, size: 18, color: C.oliveDark })],
    })
  );

  return new Header({ children });
}

// ── Footer paragraph ─────────────────────────────────────────────────────
function makePageFooter(): Footer {
  return new Footer({
    children: [
      new Paragraph({
        alignment: AlignmentType.RIGHT,
        bidirectional: true,
        border: { top: { style: BorderStyle.SINGLE, size: 4, color: C.gold } },
        spacing: { before: 80 },
        children: [
          r("טוסקנה בגבעה | תיק אירוע וחוזה מאושר    ", { size: 16, color: C.oliveDark }),
          new TextRun({
            children: [PageNumber.CURRENT],
            font: "Arial",
            size: 16,
            color: C.oliveDark,
          }),
        ],
      }),
    ],
  });
}

// ── Build event file sections ────────────────────────────────────────────
function buildEventFileSections(ed: Partial<EventData>): (Paragraph | Table)[] {
  const out: (Paragraph | Table)[] = [];

  // 1. פרטי אירוע
  out.push(sectionTitle(1, "פרטי אירוע"));
  out.push(
    kvTable([
      { label: "שם הלקוח / הזוג", value: ed.clientName || "" },
      { label: "תאריך האירוע", value: ed.eventDate || "" },
      { label: "חלק ביום", value: ed.dayPart || "" },
      { label: "סוג האירוע", value: ed.eventType || "" },
      { label: "כמות מוזמנים", value: ed.guestCount || "" },
      { label: "סגנון אוכל", value: ed.foodStyle || "" },
      { label: "מחיר מנה בסיסית", value: ed.basePrice || "" },
    ])
  );

  // 2. התאמות תזונתיות
  const d = ed.dietary;
  if (d) {
    out.push(spacer());
    out.push(sectionTitle(2, "התאמות תזונתיות וכמויות"));
    out.push(
      kvTable([
        { label: "טבעונים", value: d.vegans || "0" },
        { label: "צמחונים", value: d.vegetarians || "0" },
        { label: "ללא גלוטן / צליאקים", value: d.glutenFree || "0" },
        { label: "אלרגיות ידועות", value: d.allergies || "אין" },
        { label: "מגבלות נוספות", value: d.extraRestrictions || "אין" },
      ])
    );
  }

  // 3. תפריט מאושר
  const hasMenuItems = ed.menuItems && ed.menuItems.length > 0;
  const hasMenuStrings = ed.selectedMenu && ed.selectedMenu.length > 0;
  if (hasMenuItems || hasMenuStrings) {
    out.push(spacer());
    out.push(sectionTitle(3, "בחירות הלקוח — תפריט מאושר"));
    out.push(hasMenuItems ? menuTable(ed.menuItems!) : menuTableFromStrings(ed.selectedMenu!));
  }

  // 4. דגשים מחייבים למטבח
  const notes = ed.kitchenNotes && ed.kitchenNotes.length > 0 ? ed.kitchenNotes : ed.managerNotes;
  if (notes && notes.length > 0) {
    out.push(spacer());
    out.push(sectionTitle(4, "דגשים מחייבים למטבח"));
    notes.forEach((note) => out.push(bulletNote(note)));
  }

  // 5. שדרוגים מאושרים
  const hasUpgradesDetail = ed.upgradesDetail && ed.upgradesDetail.length > 0;
  const hasUpgradesStrings = ed.upgrades && ed.upgrades.length > 0;
  if (hasUpgradesDetail || hasUpgradesStrings) {
    out.push(spacer());
    out.push(sectionTitle(5, "שדרוגים מאושרים"));
    if (hasUpgradesDetail) {
      out.push(upgradesTable(ed.upgradesDetail!));
    } else {
      out.push(
        upgradesTable(
          ed.upgrades!.map((u) => ({ name: u, pricePerPerson: "—", status: "מאושר" }))
        )
      );
    }
  }

  // 6. טבלת עלויות מסחרית
  const hasCostsDetail = ed.costsDetail && ed.costsDetail.length > 0;
  const hasCostsObj = ed.costs && Object.keys(ed.costs).length > 0;
  if (hasCostsDetail || hasCostsObj) {
    out.push(spacer());
    out.push(sectionTitle(6, "טבלת עלויות מסחרית"));
    if (hasCostsDetail) {
      out.push(costsTable(ed.costsDetail!));
    } else {
      const fallbackRows: CostRow[] = Object.entries(ed.costs!).map(([key, val]) => ({
        item: key,
        total: String(val || "—"),
      }));
      out.push(costsTable(fallbackRows));
    }
  }

  // 7. הערות מקצועיות
  if (ed.professionalNotes) {
    out.push(spacer());
    out.push(sectionTitle(7, "הערות מקצועיות"));
    out.push(
      new Paragraph({
        alignment: AlignmentType.RIGHT,
        bidirectional: true,
        spacing: { before: 80, after: 80 },
        children: [r(ed.professionalNotes, { size: 20 })],
      })
    );
  }

  return out;
}

// ── Build contract section ───────────────────────────────────────────────
function buildContractSection(ed: Partial<EventData>): (Paragraph | Table)[] {
  const out: (Paragraph | Table)[] = [];

  // Contract header
  out.push(
    new Paragraph({
      alignment: AlignmentType.RIGHT,
      bidirectional: true,
      spacing: { before: 0, after: 80 },
      border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: C.gold } },
      children: [r("חוזה אירוע — טוסקנה בגבעה", { bold: true, size: 28, color: C.oliveDark })],
    })
  );
  out.push(
    p(r("חוזה זה מופק על בסיס תיק האירוע שאושר על ידי הלקוח/ה.", { size: 20, italics: true }), {
      before: 100,
      after: 160,
    })
  );

  // פרטי אירוע (compact)
  out.push(sectionTitle(null, "פרטי אירוע"));
  out.push(
    kvTable([
      { label: "שם הלקוח / הזוג", value: ed.clientName || "" },
      { label: "תאריך האירוע", value: ed.eventDate || "" },
      { label: "חלק ביום", value: ed.dayPart || "" },
      { label: "סוג האירוע", value: ed.eventType || "" },
      { label: "כמות מוזמנים", value: ed.guestCount || "" },
      { label: "סגנון אוכל", value: ed.foodStyle || "" },
      { label: "מחיר מנה בסיסית", value: ed.basePrice || "" },
    ])
  );

  // תפריט מאושר
  const hasMenuItems = ed.menuItems && ed.menuItems.length > 0;
  const hasMenuStrings = ed.selectedMenu && ed.selectedMenu.length > 0;
  if (hasMenuItems || hasMenuStrings) {
    out.push(spacer(100));
    out.push(sectionTitle(null, "תפריט מאושר"));
    out.push(hasMenuItems ? menuTable(ed.menuItems!) : menuTableFromStrings(ed.selectedMenu!));
  }

  // התאמות ואלרגנים
  const d = ed.dietary;
  if (d) {
    out.push(spacer(100));
    out.push(sectionTitle(null, "התאמות ואלרגנים"));
    out.push(
      kvTable([
        { label: "טבעונים", value: d.vegans || "0" },
        { label: "צמחונים", value: d.vegetarians || "0" },
        { label: "ללא גלוטן / צליאקים", value: d.glutenFree || "0" },
        { label: "אלרגיות ידועות", value: d.allergies || "אין" },
        { label: "מגבלות נוספות", value: d.extraRestrictions || "אין" },
      ])
    );
  }

  // שדרוגים ועלויות
  const hasCostsDetail = ed.costsDetail && ed.costsDetail.length > 0;
  const hasCostsObj = ed.costs && Object.keys(ed.costs).length > 0;
  if (hasCostsDetail || hasCostsObj) {
    out.push(spacer(100));
    out.push(sectionTitle(null, "שדרוגים ועלויות"));
    if (hasCostsDetail) {
      out.push(costsTable(ed.costsDetail!));
    } else {
      const fallbackRows: CostRow[] = Object.entries(ed.costs!).map(([key, val]) => ({
        item: key,
        total: String(val || "—"),
      }));
      out.push(costsTable(fallbackRows));
    }
  }

  // תנאים כלליים
  out.push(spacer(160));
  out.push(sectionTitle(null, "תנאים כלליים"));
  [
    "המחיר מחושב לפי כמות המוזמנים שסופקה.",
    "כל שינוי בכמות, בתפריט או בשדרוגים עשוי לעדכן עלות.",
    "התאמות אלרגנים יועברו לאישור ותפעול המטבח.",
    "המסמך כפוף לנהלי ההתקשרות של טוסקנה בגבעה.",
  ].forEach((t) => out.push(bulletNote(t)));

  // חתימות
  out.push(spacer(200));
  out.push(sectionTitle(null, "חתימות"));
  out.push(signaturesTable());

  return out;
}

// ── Resize logo to target pixel dimensions ────────────────────────────────
async function resizeLogo(src: Buffer, width: number, height: number): Promise<Buffer> {
  return sharp(src).resize(width, height, { fit: "contain", background: { r: 255, g: 255, b: 255, alpha: 0 } }).png().toBuffer();
}

// ── Route handler ─────────────────────────────────────────────────────────
export async function POST(request: NextRequest) {
  try {
    const { eventData } = (await request.json()) as { eventData: Partial<EventData>; summary?: string };
    const ed = eventData || {};

    // Load and resize logo to display dimensions (avoids embedding 2MB+ image multiple times)
    const logoPath = path.join(process.cwd(), "public", "logo.png");
    const rawLogo: Buffer | null = fs.existsSync(logoPath) ? fs.readFileSync(logoPath) : null;
    const [logoHeader, logoCoverSmall, logoCoverLarge] = rawLogo
      ? await Promise.all([
          resizeLogo(rawLogo, 80, 45),
          resizeLogo(rawLogo, 100, 55),
          resizeLogo(rawLogo, 280, 155),
        ])
      : [null, null, null];

    // ── Cover page content ───────────────────────────────────────────────
    const coverChildren: (Paragraph | Table)[] = [];

    // Small logo top-right
    if (logoCoverSmall) {
      coverChildren.push(
        new Paragraph({
          alignment: AlignmentType.RIGHT,
          children: [
            new ImageRun({ data: logoCoverSmall, transformation: { width: 100, height: 55 } }),
          ],
          spacing: { after: 400 },
        })
      );
    }

    // Large centered logo
    if (logoCoverLarge) {
      coverChildren.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [
            new ImageRun({ data: logoCoverLarge, transformation: { width: 280, height: 155 } }),
          ],
          spacing: { after: 240 },
        })
      );
    } else {
      coverChildren.push(
        p([r("טוסקנה בגבעה", { bold: true, size: 56, color: C.oliveDark })], {
          align: AlignmentType.CENTER,
          before: 400,
          after: 200,
        })
      );
    }

    // Cover title block
    coverChildren.push(
      new Paragraph({
        alignment: AlignmentType.RIGHT,
        bidirectional: true,
        spacing: { before: 160, after: 60 },
        children: [r("תיק אירוע וחוזה", { bold: true, size: 32, color: C.dark })],
      }),
      new Paragraph({
        alignment: AlignmentType.RIGHT,
        bidirectional: true,
        spacing: { before: 60, after: 60 },
        children: [r("טוסקנה בגבעה", { bold: true, size: 28, color: C.oliveDark })],
      }),
      new Paragraph({
        alignment: AlignmentType.RIGHT,
        bidirectional: true,
        spacing: { before: 60, after: 60 },
        children: [
          r(
            [ed.clientName, ed.eventDate, ed.eventType].filter(Boolean).join(" | ") ||
              "פרטי האירוע",
            { bold: true, size: 24, color: C.dark }
          ),
        ],
      }),
      new Paragraph({
        alignment: AlignmentType.RIGHT,
        bidirectional: true,
        spacing: { before: 100, after: 80 },
        children: [
          r("מסמך מאושר להדפסה הכולל פרטי אירוע, תפריט, התאמות תזונתיות, עלויות וחוזה", {
            size: 20,
            color: "555555",
            italics: true,
          }),
        ],
      })
    );

    // Page break after cover
    coverChildren.push(new Paragraph({ pageBreakBefore: true, children: [] }));

    // ── Event file sections ──────────────────────────────────────────────
    const eventSections = buildEventFileSections(ed);

    // Page break before contract
    const contractBreak = new Paragraph({ pageBreakBefore: true, children: [] });

    // ── Contract section ─────────────────────────────────────────────────
    const contractSections = buildContractSection(ed);

    // ── Assemble document ────────────────────────────────────────────────
    const doc = new Document({
      sections: [
        {
          properties: {
            page: {
              margin: {
                top: 1200,
                bottom: 1200,
                left: 1200,
                right: 1200,
              },
            },
            titlePage: true,
          },
          headers: {
            default: makePageHeader(logoHeader),
            first: new Header({ children: [] }), // empty on cover page
          },
          footers: {
            default: makePageFooter(),
            first: new Footer({ children: [] }), // empty on cover page
          },
          children: [
            ...coverChildren,
            ...eventSections,
            contractBreak,
            ...contractSections,
          ],
        },
      ],
    });

    const buffer = await Packer.toBuffer(doc);
    const uint8 = new Uint8Array(buffer);
    const filename = `תיק אירוע וחוזה - ${ed.clientName || "לקוח"} - טוסקנה בגבעה.docx`;

    return new NextResponse(uint8, {
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(filename)}`,
      },
    });
  } catch (error) {
    console.error("Word generation error:", error);
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
