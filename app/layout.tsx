import type { Metadata, Viewport } from "next";
import { Anek_Devanagari, Anek_Kannada, Anek_Latin, Tiro_Devanagari_Sanskrit, Tiro_Kannada } from "next/font/google";
import "./globals.css";

const tiro = Tiro_Devanagari_Sanskrit({ variable: "--font-tiro", weight: "400", subsets: ["latin", "devanagari"] });
const anek = Anek_Latin({ variable: "--font-anek", subsets: ["latin"] });
const anekHindi = Anek_Devanagari({ variable: "--font-anek-hi", subsets: ["devanagari"], preload: false });
const anekKannada = Anek_Kannada({ variable: "--font-anek-kn", subsets: ["kannada"], preload: false });
const tiroKannada = Tiro_Kannada({ variable: "--font-tiro-kn", weight: "400", subsets: ["kannada"], preload: false });
const fonts = [tiro, anek, anekHindi, anekKannada, tiroKannada].map((f) => f.variable).join(" ");

export const metadata: Metadata = {
  title: "Jataka: your birth chart, with its sources",
  description:
    "Free kundli, daily panchang and good and bad times, calculated from real planetary positions and quoted from the Brihat Jataka and Brihat Samhita. English, Hindi and Kannada.",
  appleWebApp: { title: "Jataka", statusBarStyle: "black-translucent" },
};
export const viewport: Viewport = { themeColor: "#10303d" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fonts}>
      <body>{children}</body>
    </html>
  );
}
