import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Chakra_Petch, Kanit, Montserrat, Unbounded } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { THEME_SCRIPT } from "@/lib/theme";

const kanit = Kanit({
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
  variable: "--font-sans",
  display: "swap",
});

const display = Montserrat({
  subsets: ["latin"],
  weight: ["500", "600", "800"],
  variable: "--font-display",
  display: "swap",
});

// Hero, skin and decoration names on the picker: a squared, game-style face (Thai and Latin).
const names = Chakra_Petch({
  subsets: ["thai", "latin"],
  weight: ["600", "700"],
  variable: "--font-names",
  display: "swap",
});

// The OSCAR name (home page and header logo): a heavy, wide geometric face.
const brand = Unbounded({
  subsets: ["latin"],
  weight: ["600", "800"],
  variable: "--font-brand",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "OSCAR Gaming images — ทำป้ายสกิน Rov",
    template: "%s | OSCAR Gaming images",
  },
  description:
    "เว็บทำป้ายสกินเกม Rov เลือกสกิน เลือกพื้นหลัง ใส่ข้อมูลไอดี แล้วได้ภาพเดียวพร้อมโพสต์ จ่ายเมื่อดาวน์โหลด",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // The theme script may switch data-theme before React loads, hence suppressHydrationWarning.
    <html
      lang="th"
      data-theme="light"
      suppressHydrationWarning
      className={`${kanit.variable} ${display.variable} ${names.variable} ${brand.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-screen bg-bg font-sans text-ink antialiased">
        <Providers>
          <div className="flex min-h-screen flex-col">
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
        </Providers>
      </body>
    </html>
  );
}
