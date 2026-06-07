import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "טוסקנה בגבעה | עוזר דיגיטלי לבניית תיק אירוע",
  description: "מערכת חכמה לבניית תפריט ותיק אירוע מותאם אישית",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="he" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
