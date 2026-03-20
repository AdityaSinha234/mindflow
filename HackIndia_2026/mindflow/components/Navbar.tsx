"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { getSupabaseClient } from "@/lib/supabase";
import { Activity, Crosshair, Globe, LogOut, TerminalSquare } from "lucide-react";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();

  // Hide the Navbar on public/auth pages
  if (pathname === "/" || pathname === "/login" || pathname === "/onboarding") {
    return null;
  }

  const handleLogout = async () => {
    const supabase = getSupabaseClient();
    if (supabase) await supabase.auth.signOut();
    router.push("/");
  };

  const navLinks = [
    { name: "COMMAND HUD", path: "/hud", icon: TerminalSquare },
    { name: "DEPLOYMENT", path: "/workouts", icon: Crosshair },
    { name: "DIET INPUT", path: "/diet", icon: Activity },
    { name: "ANALYTICS", path: "/analytics", icon: Activity },
    { name: "GLOBAL NETWORK", path: "/leaderboard", icon: Globe },
  ];

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-[#2a2c2f] bg-[#0a0a0c]/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex h-14 items-center justify-between">
          
          {/* Logo */}
          <div className="flex items-center gap-2">
            <Activity size={16} className="text-[#f97316]" />
            <span className="font-mono text-[13px] font-black tracking-[0.2em] text-[#e0e0e0]">
              MINDFLOW<span className="text-[#3b82f6]">_OS</span>
            </span>
          </div>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const isActive = pathname === link.path;
              return (
                <Link
                  key={link.path}
                  href={link.path}
                  className={`flex items-center gap-2 px-4 py-2 font-mono text-[10px] font-bold tracking-[0.15em] transition-all ${
                    isActive
                      ? "bg-[#f97316]/10 text-[#f97316] border-b-2 border-[#f97316]"
                      : "text-[#888] hover:text-[#e0e0e0] hover:bg-[#1a1c1f]"
                  }`}
                >
                  <link.icon size={14} className={isActive ? "text-[#f97316]" : "text-[#555]"} />
                  [{link.name}]
                </Link>
              );
            })}
          </div>

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-3 py-1.5 font-mono text-[10px] font-bold tracking-[0.15em] text-[#ef4444] border border-[#ef4444]/30 bg-[#ef4444]/10 hover:bg-[#ef4444] hover:text-[#0a0a0c] transition-all"
          >
            <LogOut size={12} />
            DISCONNECT
          </button>
        </div>
      </div>

      {/* Mobile Navigation (Bottom Bar) */}
      <div className="md:hidden fixed bottom-0 left-0 w-full border-t border-[#2a2c2f] bg-[#0a0a0c]/95 backdrop-blur-md z-50">
        <div className="flex items-center justify-around h-16">
          {navLinks.map((link) => {
            const isActive = pathname === link.path;
            return (
              <Link
                key={link.path}
                href={link.path}
                className={`flex flex-col items-center justify-center w-full h-full gap-1 font-mono text-[9px] font-bold tracking-[0.1em] transition-all ${
                  isActive ? "text-[#f97316] bg-[#f97316]/5 border-t-2 border-[#f97316]" : "text-[#555]"
                }`}
              >
                <link.icon size={18} className={isActive ? "text-[#f97316]" : "text-[#555]"} />
                {link.name.split(' ')[0]}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
