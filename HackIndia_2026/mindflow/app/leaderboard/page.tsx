"use client";

import { useEffect, useState } from "react";
import { getSupabaseClient } from "@/lib/supabase";
import { Globe, Trophy, Shield, Crosshair, Activity } from "lucide-react";

type Operative = {
  id: string;
  username: string;
  total_xp: number;
  cs_rank: string;
  is_ghost?: boolean;
};

export default function LeaderboardPage() {
  const [leaderboard, setLeaderboard] = useState<Operative[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchNetworkData() {
      try {
        const supabase = getSupabaseClient();
        if (!supabase) {
          console.error("Database connection failed");
          return;
        }

        // 1. Fetch Real Users
        const { data: realUsers, error: userError } = await supabase
          .from("users")
          .select("id, username, total_xp, cs_rank");

        // 2. Fetch Ghost Operatives
        const { data: ghostUsers, error: ghostError } = await supabase
          .from("ghost_operatives")
          .select("id, username, total_xp, cs_rank");

        if (userError) {
          console.error("NETWORK UPLINK FAILED:", userError);
        }
        if (ghostError) {
          console.error("GHOST FETCH FAILED:", ghostError);
        }

        // Tag ghosts so we know who is real
        const taggedGhosts = (ghostUsers || []).map((g: any) => ({ ...g, is_ghost: true }));
        const taggedReal = (realUsers || []).map((u: any) => ({ ...u, is_ghost: false }));

        // Combine, sort by XP (Highest to Lowest), and slice top 50
        const combined = [...taggedReal, ...taggedGhosts]
          .sort((a, b) => (b.total_xp || 0) - (a.total_xp || 0))
          .slice(0, 50);

        setLeaderboard(combined);
      } catch (error) {
        console.error("Leaderboard load error:", error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchNetworkData();
  }, []);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 relative z-10">
      
      {/* ── HEADER ── */}
      <header className="mb-8 border-b border-[#2a2c2f] pb-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="flex h-10 w-10 items-center justify-center border border-[#3b82f6]/40 bg-[#3b82f6]/10 shadow-[0_0_15px_rgba(59,130,246,0.2)]">
            <Globe size={20} className="text-[#3b82f6] animate-[pulse_3s_ease-in-out_infinite]" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-2xl font-black tracking-[0.2em] text-[#e0e0e0] drop-shadow-md font-mono">
              GLOBAL <span className="text-[#3b82f6]">NETWORK</span>
            </h1>
            <span className="font-mono text-[10px] tracking-[0.3em] text-[#556070]">
              ACTIVE ROSTER // TOP 50 OPERATIVES
            </span>
          </div>
        </div>
      </header>

      {/* ── LEADERBOARD GRID ── */}
      <div className="border border-[#2a2c2f] bg-[#111316] shadow-2xl relative">
        
        {/* Table Header */}
        <div className="grid grid-cols-[60px_1fr_120px_100px] border-b border-[#2a2c2f] bg-[#0a0a0c] px-6 py-4">
          <span className="font-mono text-[9px] font-bold tracking-[0.3em] text-[#4a5568]">RANK</span>
          <span className="font-mono text-[9px] font-bold tracking-[0.3em] text-[#4a5568]">OPERATIVE CALLSIGN</span>
          <span className="font-mono text-[9px] font-bold tracking-[0.3em] text-[#4a5568]">TIER</span>
          <span className="font-mono text-[9px] font-bold tracking-[0.3em] text-[#4a5568] text-right">TOTAL XP</span>
        </div>

        {isLoading ? (
          <div className="p-12 text-center text-[#f97316] font-mono text-xs tracking-widest animate-pulse flex flex-col items-center justify-center gap-4">
            <Activity size={24} />
            DOWNLOADING GLOBAL TELEMETRY...
          </div>
        ) : leaderboard.length === 0 ? (
          <div className="p-12 text-center text-[#556070] font-mono text-xs tracking-widest">
            NO OPERATIVES FOUND ON NETWORK.
          </div>
        ) : (
          <div className="flex flex-col">
            {leaderboard.map((op, index) => {
              const rank = index + 1;
              const isTop3 = rank <= 3;
              
              return (
                <div 
                  key={op.id} 
                  className={`group grid grid-cols-[60px_1fr_120px_100px] items-center border-b border-[#1e2026] px-6 py-4 transition-all hover:bg-[#3b82f6]/5 cursor-default ${
                    rank === 1 ? "bg-gradient-to-r from-[#f97316]/10 to-transparent border-l-4 border-l-[#f97316]" : ""
                  }`}
                >
                  {/* Rank Number */}
                  <div className="flex items-center gap-2">
                    {rank === 1 ? (
                      <Trophy size={14} className="text-[#f97316] drop-shadow-[0_0_8px_rgba(249,115,22,0.8)]" />
                    ) : (
                      <span className={`font-mono text-[11px] font-black tracking-wider ${isTop3 ? "text-[#e0e0e0]" : "text-[#556070]"}`}>
                        {String(rank).padStart(2, '0')}
                      </span>
                    )}
                  </div>

                  {/* Username & Ghost Tag */}
                  <div className="flex items-center gap-3">
                    <Crosshair size={12} className={`opacity-0 group-hover:opacity-100 transition-opacity ${rank === 1 ? "text-[#f97316]" : "text-[#3b82f6]"}`} />
                    <span className={`font-mono text-sm font-bold tracking-wider ${rank === 1 ? "text-[#f97316]" : "text-[#e0e0e0]"}`}>
                      {op.username}
                    </span>
                    {op.is_ghost && (
                      <span className="border border-[#556070]/50 bg-[#556070]/10 px-1.5 py-0.5 font-mono text-[7px] font-bold tracking-widest text-[#8899aa]">
                        BOT
                      </span>
                    )}
                  </div>

                  {/* Rank Tier */}
                  <div className="flex items-center gap-1.5">
                    <Shield size={10} className="text-[#556070]" />
                    <span className="font-mono text-[10px] tracking-widest text-[#8899aa]">
                      {op.cs_rank || "UNRANKED"}
                    </span>
                  </div>

                  {/* XP Score */}
                  <div className="text-right">
                    <span className={`font-mono text-xs font-black tracking-widest ${rank === 1 ? "text-[#f97316]" : "text-[#3b82f6]"}`}>
                      {op.total_xp.toLocaleString()}
                    </span>
                    <span className="font-mono text-[8px] tracking-widest text-[#556070] ml-1">XP</span>
                  </div>

                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}