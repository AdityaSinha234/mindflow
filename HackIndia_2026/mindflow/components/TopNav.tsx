"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { NAV_ITEMS, ROUTES } from "@/lib/constants";
import { UserRound } from "lucide-react";

export default function TopNav() {
  const pathname = usePathname();

  // Hide on login/onboarding so auth screens stay clean
  if (pathname === ROUTES.LOGIN || pathname === ROUTES.ONBOARDING) {
    return null;
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-[#f97316]/30 bg-[#0d0e10]/95 backdrop-blur-sm">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{ backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 2px, #f97316 2px, #f97316 3px)" }}
      />
      <div className="relative mx-auto flex max-w-7xl items-center justify-between px-4 py-0">
        
        {/* ── Brand ── */}
        <div className="flex items-center gap-3 py-3">
          <div className="relative h-7 w-7 flex-shrink-0">
            <div className="absolute inset-0 rotate-45 border-2 border-[#f97316] bg-[#f97316]/10" />
            <div className="absolute inset-[5px] rotate-45 bg-[#f97316]/60" />
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-mono text-[11px] font-bold tracking-[0.35em] text-[#f97316]" style={{ textShadow: "0 0 12px #f97316aa" }}>MINDFLOW</span>
            <span className="font-mono text-[8px] tracking-[0.3em] text-[#556070]">TACTICAL FITNESS OS</span>
          </div>
        </div>

        {/* ── Nav Links ── */}
        <nav className="flex items-stretch gap-0 hidden md:flex">
          {NAV_ITEMS.map((link) => {
            const isActive = link.href === ROUTES.HUD ? pathname === ROUTES.HUD : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`group relative flex flex-col items-center justify-center gap-0.5 border-r border-[#2a2c2f] px-6 py-3 font-mono text-[10px] font-bold tracking-[0.3em] transition-all duration-150 ${
                  isActive ? "bg-[#f97316]/10 text-[#f97316]" : "text-[#4a5568] hover:bg-[#1a1c1e] hover:text-[#8899aa]"
                }`}
                style={isActive ? { textShadow: "0 0 10px #f9731680", boxShadow: "inset 0 -2px 0 #f97316" } : {}}
              >
                <span className={`font-mono text-[7px] tracking-widest ${isActive ? "text-[#f97316]/60" : "text-[#2a3040]"}`}>[{link.code}]</span>
                <span>{link.label}</span>
                {isActive && <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#f97316]" />}
              </Link>
            );
          })}
        </nav>

        {/* ── Status Cluster ── */}
        <div className="flex items-center gap-4 py-3">
          <Link
            href={ROUTES.PROFILE}
            className={`flex items-center gap-2 border px-3 py-1.5 font-mono text-[10px] font-bold tracking-[0.16em] transition-all ${
              pathname === ROUTES.PROFILE
                ? "border-[#3b82f6] bg-[#3b82f6]/15 text-[#3b82f6]"
                : "border-[#2a2c2f] bg-[#121417] text-[#8ea0b3] hover:border-[#3b82f6]/60 hover:text-[#3b82f6]"
            }`}
            aria-label="View profile"
          >
            <UserRound size={12} />
            PROFILE VIEW
          </Link>
          <div className="flex items-center gap-1.5 hidden sm:flex">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#22c55e] opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#22c55e]" />
            </span>
            <span className="font-mono text-[9px] tracking-widest text-[#22c55e]">ONLINE</span>
          </div>
        </div>
      </div>
    </header>
  );
}