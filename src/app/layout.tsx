import type { Metadata } from "next";
import { Mali, Prompt } from "next/font/google";
import { th } from "@/lib/i18n/th";
import "./globals.css";

const prompt = Prompt({
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600"],
  variable: "--font-prompt",
  display: "swap",
});

const mali = Mali({
  subsets: ["thai", "latin"],
  weight: ["400", "500"],
  variable: "--font-mali",
  display: "swap",
});

export const metadata: Metadata = {
  title: "DormPlus",
  description: th.tagline,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th" className={`${prompt.variable} ${mali.variable} h-full antialiased`}>
      <body className="min-h-full bg-bg font-sans text-ink">{children}</body>
    </html>
  );
}
