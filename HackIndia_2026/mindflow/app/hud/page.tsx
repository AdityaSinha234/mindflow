"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getSupabaseClient } from "@/lib/supabase";
import Link from "next/link";
import { ROUTES, LOADING_STATES, APP_CONFIG } from "@/lib/constants";
import { 
  Terminal, 
  Activity, 
  Globe, 
  Target,
  Zap,
  Shield,
  Trophy,
  TrendingUp
} from "lucide-react";

export default function HUDPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Record<string, any> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function checkAuthAndLoad() {
      try {
        const supabase = getSupabaseClient();
        const { data: { user: authUser }, error: authError } = await supabase.auth.getUser();
        
        if (!authUser || authError) {
          router.push(ROUTES.LOGIN);
          return;
        }

        // Load user profile
        const { data: profileData, error: profileError } = await supabase
          .from("users")
          .select("*")
          .eq("id", authUser.id)
          .single();

        if (profileError) {
          console.error('Profile fetch error:', profileError);
          setError('Failed to load profile');
        } else {
          setProfile(profileData);
        }
      } catch (err: any) {
        console.error('Error:', err);
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    }

    checkAuthAndLoad();
  }, [router]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#121212] flex items-center justify-center">
        <div className="font-mono text-sm tracking-widest text-[#f97316] animate-pulse flex gap-2">
          <Terminal size={16} />
          {LOADING_STATES.BOOTING}
        </div>
      </div>
    );
  }

  const quickActions = [
    { label: "Log Workout", href: ROUTES.WORKOUTS, icon: Activity, color: "text-[#f97316]" },
    { label: "Diet Inputs", href: ROUTES.DIET, icon: Zap, color: "text-[#22c55e]" },
    { label: "View Analytics", href: ROUTES.ANALYTICS, icon: TrendingUp, color: "text-[#3b82f6]" },
    { label: "Global Leaderboard", href: ROUTES.LEADERBOARD, icon: Globe, color: "text-[#22c55e]" },
    { label: "Edit Profile", href: ROUTES.PROFILE, icon: Shield, color: "text-[#a78bfa]" },
  ];

  return (
    <div className="min-h-screen bg-[#121212] relative overflow-hidden">
      {/* Background scanlines */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.08]" style={{ backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 2px, #000 2px, #000 4px)" }} />

      {/* Glow effects */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-[#f97316] blur-[120px] opacity-[0.05] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-[#3b82f6] blur-[120px] opacity-[0.05] rounded-full pointer-events-none" />

      <div className="relative z-10 max-w-6xl mx-auto px-6 py-12">
        
        {/* HEADER */}
        <header className="mb-12">
          <div className="flex items-center gap-3 mb-6">
            <Terminal size={24} className="text-[#f97316]" />
            <div>
              <h1 className="text-4xl font-black tracking-[0.2em] text-[#e0e0e0] font-mono">
                TACTICAL <span className="text-[#f97316]">COMMAND</span> HUD
              </h1>
              <p className="font-mono text-xs tracking-[0.15em] text-[#556070] mt-1">
                OPERATIVE IDENTIFIED: {profile?.username || "UNKNOWN"}
              </p>
            </div>
          </div>
        </header>

        {/* Error Display */}
        {error && (
          <div className="mb-6 p-4 border border-red-500 bg-red-500/10 text-red-400 font-mono text-sm">
            ERROR: {error}
          </div>
        )}

        {/* MAIN PANELS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          
          {/* Profile Stats */}
          <div className="border border-[#2a2c2f] bg-[#111316] p-6 hover:border-[#f97316] transition-all">
            <div className="flex items-center gap-3 mb-4">
              <Trophy size={18} className="text-[#f97316]" />
              <h2 className="font-mono text-sm font-bold tracking-[0.15em] text-[#f97316]">COMBAT STATUS</h2>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="font-mono text-xs text-[#555]">TOTAL XP</span>
                <span className="font-mono text-lg font-bold text-[#e0e0e0]">{profile?.total_xp || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-mono text-xs text-[#555]">RANK</span>
                <span className="font-mono text-lg font-bold text-[#3b82f6]">{profile?.cs_rank || "BRONZE I"}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-mono text-xs text-[#555]">TIER</span>
                <span className="font-mono text-lg font-bold text-[#22c55e]">OPERATIVE</span>
              </div>
            </div>
          </div>

          {/* Fitness Goals */}
          <div className="border border-[#2a2c2f] bg-[#111316] p-6 hover:border-[#3b82f6] transition-all">
            <div className="flex items-center gap-3 mb-4">
              <Target size={18} className="text-[#3b82f6]" />
              <h2 className="font-mono text-sm font-bold tracking-[0.15em] text-[#3b82f6]">MISSION OBJECTIVES</h2>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="font-mono text-xs text-[#555]">OBJECTIVE</span>
                <span className="font-mono text-lg font-bold text-[#e0e0e0]">{profile?.mission_objective || "—"}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-mono text-xs text-[#555]">CURRENT WEIGHT</span>
                <span className="font-mono text-lg font-bold text-[#e0e0e0]">{profile?.current_weight || "—"} KG</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-mono text-xs text-[#555]">TARGET WEIGHT</span>
                <span className="font-mono text-lg font-bold text-[#22c55e]">{profile?.target_weight || "—"} KG</span>
              </div>
            </div>
          </div>

          {/* Nutrition Status */}
          <div className="border border-[#2a2c2f] bg-[#111316] p-6 hover:border-[#22c55e] transition-all">
            <div className="flex items-center gap-3 mb-4">
              <Zap size={18} className="text-[#22c55e]" />
              <h2 className="font-mono text-sm font-bold tracking-[0.15em] text-[#22c55e]">NUTRITION PROFILE</h2>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="font-mono text-xs text-[#555]">TARGET CALS</span>
                <span className="font-mono text-lg font-bold text-[#e0e0e0]">{profile?.target_calories || 2000}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-mono text-xs text-[#555]">DAILY BUDGET</span>
                <span className="font-mono text-lg font-bold text-[#a78bfa]">₹{profile?.daily_budget || 500}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-mono text-xs text-[#555]">DIET TYPE</span>
                <span className="font-mono text-lg font-bold text-[#e0e0e0]">{profile?.diet_preference || "—"}</span>
              </div>
            </div>
          </div>
        </div>

        {/* QUICK ACTIONS */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {quickActions.map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className="group border border-[#2a2c2f] bg-[#111316] p-4 hover:border-[#f97316] hover:bg-[#f97316]/5 transition-all flex flex-col items-center gap-3 text-center"
            >
              <action.icon size={24} className={action.color} />
              <span className="font-mono text-xs font-bold tracking-widest text-[#e0e0e0] group-hover:text-[#f97316]">
                {action.label}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
