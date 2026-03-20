import type { Metadata } from "next";
import "./globals.css";
import TopNav from "@/components/TopNav";
import { Rajdhani, Share_Tech_Mono } from "next/font/google";

const rajdhani = Rajdhani({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-rajdhani",
});

const shareTechMono = Share_Tech_Mono({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
  variable: "--font-share-tech-mono",
});

export const metadata: Metadata = {
  title: "Mindflow OS",
  description: "Tactical Fitness Intelligence",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${rajdhani.variable} ${shareTechMono.variable} min-h-screen antialiased selection:bg-[#f97316] selection:text-[#121212]`}
        style={{
          backgroundColor: "#0d0e10",
          backgroundImage: `
            radial-gradient(ellipse at 20% 0%, rgba(249,115,22,0.06) 0%, transparent 50%),
            radial-gradient(ellipse at 80% 100%, rgba(59,130,246,0.05) 0%, transparent 50%),
            repeating-linear-gradient(90deg, transparent, transparent 39px, rgba(255,255,255,0.012) 39px, rgba(255,255,255,0.012) 40px),
            repeating-linear-gradient(0deg,  transparent, transparent 39px, rgba(255,255,255,0.012) 39px, rgba(255,255,255,0.012) 40px)
          `,
          fontFamily: "var(--font-rajdhani), sans-serif",
        }}
      >
        <TopNav />
        {/* Offset for fixed nav */}
        <main className="pt-[56px]">{children}</main>
      </body>
    </html>
  );
}