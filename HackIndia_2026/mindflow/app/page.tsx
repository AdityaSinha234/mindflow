"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSupabaseClient } from "@/lib/supabase";
import { Terminal, Activity, BrainCircuit, Globe, ChevronRight, Zap, TrendingUp, Target, Users, Lock, Gauge } from "lucide-react";

export default function LandingPage() {
  const router = useRouter();

  useEffect(() => {
    async function checkSession() {
      try {
        const supabase = getSupabaseClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          router.replace("/hud");
        }
      } catch (error) {
        console.error("Auth check failed:", error);
      }
    }
    checkSession();
  }, [router]);

  return (
    <div className="min-h-screen bg-[#121212] text-[#e0e0e0] font-mono selection:bg-[#f97316] selection:text-[#121212] relative overflow-hidden">
      {/* Background Scanlines */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.15]" style={{ backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 2px, #000 2px, #000 4px)" }} />
      
      {/* Glow Effects */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-[#f97316] blur-[120px] opacity-[0.05] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-[#3b82f6] blur-[120px] opacity-[0.05] rounded-full pointer-events-none" />

      {/* TOP NAVIGATION */}
      <nav className="relative z-10 border-b border-[#2a2c2f] bg-[#0a0a0c]/80 backdrop-blur-md sticky top-0">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Terminal size={20} className="text-[#f97316]" />
            <span className="font-black text-lg tracking-[0.2em]">MINDFLOW<span className="text-[#555]">_OS</span></span>
          </div>
          
          <div className="flex items-center gap-4">
            <Link 
              href="/login" 
              className="text-[11px] font-bold tracking-widest transition-colors flex items-center gap-2 border px-4 py-2 text-[#3b82f6] border-[#3b82f6]/30 bg-[#3b82f6]/10 hover:bg-[#3b82f6]/20"
            >
              [ LOGIN ]
            </Link>
            <Link 
              href="/login" 
              className="text-[11px] font-bold tracking-widest transition-all flex items-center gap-2 border px-4 py-2 text-[#e0e0e0] border-[#f97316] bg-[#f97316] text-[#121212] hover:shadow-[0_0_20px_rgba(249,115,22,0.5)]"
            >
              [ SIGNUP ]
            </Link>
          </div>
        </div>
      </nav>

      {/* HERO SECTION */}
      <main className="relative z-10 max-w-7xl mx-auto px-6 pt-24 pb-20">
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 border border-[#f97316]/30 bg-[#f97316]/10 px-3 py-1 mb-8">
            <div className="w-2 h-2 bg-[#f97316] rounded-full animate-pulse" />
            <span className="text-[10px] font-bold tracking-widest text-[#f97316]">SYSTEM V2.0 ONLINE</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-black tracking-tighter mb-6 leading-tight text-[#e0e0e0]">
            TACTICAL FITNESS <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#f97316] to-[#3b82f6]">
              INTELLIGENCE.
            </span>
          </h1>
          
          <p className="text-[#888] text-sm md:text-base tracking-widest leading-relaxed mb-10 max-w-2xl">
            TRANSFORM YOUR PHYSIQUE WITH AI-POWERED WORKOUTS, SMART NUTRITION, AND REAL-TIME PERFORMANCE ANALYTICS. COMPETE GLOBALLY. DOMINATE LOCALLY.
          </p>

          <div className="flex gap-4 justify-center flex-wrap">
            <Link 
              href="/login"
              className="group relative inline-flex items-center justify-center gap-3 px-8 py-4 font-black text-sm tracking-[0.2em] transition-all bg-[#e0e0e0] text-[#0a0a0c] hover:bg-[#fff] hover:shadow-[0_0_30px_rgba(255,255,255,0.3)]"
            >
              GET STARTED
              <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </Link>
            <button className="group relative inline-flex items-center justify-center gap-3 px-8 py-4 font-black text-sm tracking-[0.2em] transition-all border border-[#3b82f6] text-[#3b82f6] hover:bg-[#3b82f6]/10">
              LEARN MORE
            </button>
          </div>
        </div>

        {/* CORE FEATURES GRID */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-32">
          <div className="border border-[#2a2c2f] bg-[#111316] p-8 hover:border-[#3b82f6] transition-colors group">
            <BrainCircuit size={32} className="text-[#3b82f6] mb-6 group-hover:scale-110 transition-transform" />
            <h3 className="font-bold text-lg tracking-widest mb-3 text-[#e0e0e0]">AI NUTRITIONIST</h3>
            <p className="text-[#555] text-xs tracking-widest leading-loose">
              GENERATE PERSONALIZED MEAL PLANS BASED ON YOUR GOALS, BUDGET & BIOMETRICS. AI CALCULATES OPTIMAL MACROS FOR YOUR PHYSIQUE.
            </p>
          </div>
          <div className="border border-[#2a2c2f] bg-[#111316] p-8 hover:border-[#f97316] transition-colors group">
            <Activity size={32} className="text-[#f97316] mb-6 group-hover:scale-110 transition-transform" />
            <h3 className="font-bold text-lg tracking-widest mb-3 text-[#e0e0e0]">SMART TRACKING</h3>
            <p className="text-[#555] text-xs tracking-widest leading-loose">
              LOG EVERY WORKOUT. ADVANCED ANALYTICS TRACK YOUR STRENGTH GAINS, PROGRESS, AND PREDICT YOUR OPTIMAL TRAINING PATH.
            </p>
          </div>
          <div className="border border-[#2a2c2f] bg-[#111316] p-8 hover:border-[#22c55e] transition-colors group">
            <Globe size={32} className="text-[#22c55e] mb-6 group-hover:scale-110 transition-transform" />
            <h3 className="font-bold text-lg tracking-widest mb-3 text-[#e0e0e0]">GLOBAL LEADERBOARD</h3>
            <p className="text-[#555] text-xs tracking-widest leading-loose">
              COMPETE WITH THOUSANDS OF ATHLETES WORLDWIDE. CLIMB RANKS, EARN ELITE BADGES, AND PROVE YOUR STRENGTH.
            </p>
          </div>
        </div>
      </main>

      {/* WHY MINDFLOW SECTION */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 py-20">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-black tracking-tighter mb-4 text-[#e0e0e0]">
            WHY MINDFLOW?
          </h2>
          <p className="text-[#888] text-sm tracking-widest">THE ULTIMATE FITNESS OPERATING SYSTEM FOR SERIOUS ATHLETES</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Benefit 1 */}
          <div className="border border-[#2a2c2f] bg-[#111316]/50 p-6 hover:border-[#f97316]/50 transition-colors">
            <div className="flex items-start gap-4">
              <Zap size={24} className="text-[#f97316] mt-1 flex-shrink-0" />
              <div>
                <h4 className="font-bold text-base tracking-widest mb-2 text-[#e0e0e0]">DATA-DRIVEN</h4>
                <p className="text-[#666] text-xs tracking-widest leading-loose">
                  EVERY METRIC MATTERS. REAL-TIME ANALYTICS SHOW YOUR EXACT PROGRESS & PREDICTIONS.
                </p>
              </div>
            </div>
          </div>

          {/* Benefit 2 */}
          <div className="border border-[#2a2c2f] bg-[#111316]/50 p-6 hover:border-[#3b82f6]/50 transition-colors">
            <div className="flex items-start gap-4">
              <TrendingUp size={24} className="text-[#3b82f6] mt-1 flex-shrink-0" />
              <div>
                <h4 className="font-bold text-base tracking-widest mb-2 text-[#e0e0e0]">RAPID GAINS</h4>
                <p className="text-[#666] text-xs tracking-widest leading-loose">
                  OPTIMIZED PROGRAMS ADAPTED TO YOUR BODY. ACHIEVE RESULTS 3X FASTER.
                </p>
              </div>
            </div>
          </div>

          {/* Benefit 3 */}
          <div className="border border-[#2a2c2f] bg-[#111316]/50 p-6 hover:border-[#22c55e]/50 transition-colors">
            <div className="flex items-start gap-4">
              <Target size={24} className="text-[#22c55e] mt-1 flex-shrink-0" />
              <div>
                <h4 className="font-bold text-base tracking-widest mb-2 text-[#e0e0e0]">GOAL-FOCUSED</h4>
                <p className="text-[#666] text-xs tracking-widest leading-loose">
                  PERSONALIZED TO YOUR OBJECTIVES. BUILD MUSCLE, LOSE FAT, OR INCREASE STRENGTH.
                </p>
              </div>
            </div>
          </div>

          {/* Benefit 4 */}
          <div className="border border-[#2a2c2f] bg-[#111316]/50 p-6 hover:border-[#ec4899]/50 transition-colors">
            <div className="flex items-start gap-4">
              <Users size={24} className="text-[#ec4899] mt-1 flex-shrink-0" />
              <div>
                <h4 className="font-bold text-base tracking-widest mb-2 text-[#e0e0e0]">COMMUNITY</h4>
                <p className="text-[#666] text-xs tracking-widest leading-loose">
                  JOIN THOUSANDS OF ATHLETES. SHARE PROGRESS, COMPETE, AND MOTIVATE EACH OTHER.
                </p>
              </div>
            </div>
          </div>

          {/* Benefit 5 */}
          <div className="border border-[#2a2c2f] bg-[#111316]/50 p-6 hover:border-[#a78bfa]/50 transition-colors">
            <div className="flex items-start gap-4">
              <Gauge size={24} className="text-[#a78bfa] mt-1 flex-shrink-0" />
              <div>
                <h4 className="font-bold text-base tracking-widest mb-2 text-[#e0e0e0]">PRECISION</h4>
                <p className="text-[#666] text-xs tracking-widest leading-loose">
                  ADVANCED METRICS & ANALYTICS. TRACK EVERYTHING THAT IMPACTS YOUR PERFORMANCE.
                </p>
              </div>
            </div>
          </div>

          {/* Benefit 6 */}
          <div className="border border-[#2a2c2f] bg-[#111316]/50 p-6 hover:border-[#06b6d4]/50 transition-colors">
            <div className="flex items-start gap-4">
              <Lock size={24} className="text-[#06b6d4] mt-1 flex-shrink-0" />
              <div>
                <h4 className="font-bold text-base tracking-widest mb-2 text-[#e0e0e0]">SECURE & PRIVATE</h4>
                <p className="text-[#666] text-xs tracking-widest leading-loose">
                  ENTERPRISE-GRADE ENCRYPTION. YOUR DATA IS 100% PROTECTED & NEVER SHARED.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 py-20 border-t border-[#2a2c2f]">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-black tracking-tighter mb-4 text-[#e0e0e0]">
            HOW IT WORKS
          </h2>
          <p className="text-[#888] text-sm tracking-widest">GET STARTED IN 4 SIMPLE STEPS</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[
            { num: "01", title: "REGISTER", desc: "Create your secure account in seconds" },
            { num: "02", title: "ONBOARD", desc: "Input your body metrics & fitness goals" },
            { num: "03", title: "TRAIN", desc: "Log workouts & meals in real-time" },
            { num: "04", title: "DOMINATE", desc: "Track progress & climb the leaderboard" }
          ].map((step, idx) => (
            <div key={idx} className="border border-[#2a2c2f] bg-[#111316]/50 p-6 relative group hover:border-[#f97316]/50 transition-colors">
              <div className="absolute -top-4 -left-4 w-10 h-10 bg-[#f97316] text-[#0a0a0c] font-black text-xs tracking-widest flex items-center justify-center">
                {step.num}
              </div>
              <h4 className="font-bold text-base tracking-widest mb-2 text-[#e0e0e0] mt-4">{step.title}</h4>
              <p className="text-[#666] text-xs tracking-widest leading-loose">{step.desc}</p>
              {idx < 3 && <div className="hidden md:block absolute top-1/2 -right-2 text-[#f97316] text-2xl">→</div>}
            </div>
          ))}
        </div>
      </section>

      {/* STATS SECTION */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 py-20 border-t border-[#2a2c2f]">
        <div className="grid grid-cols-3 gap-8 text-center">
          <div>
            <div className="text-3xl md:text-4xl font-black text-[#f97316] mb-2">50K+</div>
            <p className="text-[#666] text-xs tracking-widest">ACTIVE ATHLETES</p>
          </div>
          <div>
            <div className="text-3xl md:text-4xl font-black text-[#3b82f6] mb-2">10M+</div>
            <p className="text-[#666] text-xs tracking-widest">WORKOUTS LOGGED</p>
          </div>
          <div>
            <div className="text-3xl md:text-4xl font-black text-[#22c55e] mb-2">98%</div>
            <p className="text-[#666] text-xs tracking-widest">SATISFACTION RATE</p>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="relative z-10 max-w-4xl mx-auto px-6 py-20 text-center border-t border-[#2a2c2f]">
        <h2 className="text-3xl md:text-4xl font-black tracking-tighter mb-4 text-[#e0e0e0]">
          READY TO START YOUR TRANSFORMATION?
        </h2>
        <p className="text-[#888] text-sm tracking-widest mb-8 max-w-2xl mx-auto">
          JOIN THE ELITE COMMUNITY OF ATHLETES USING MINDFLOW TO ACHIEVE EXTRAORDINARY RESULTS.
        </p>
        <Link 
          href="/login"
          className="inline-flex items-center justify-center gap-3 px-10 py-4 font-black text-sm tracking-[0.2em] transition-all bg-[#f97316] text-[#0a0a0c] hover:shadow-[0_0_30px_rgba(249,115,22,0.5)] hover:scale-105"
        >
          BEGIN JOURNEY
          <ChevronRight size={16} />
        </Link>
      </section>

      {/* FOOTER STATUS */}
      <footer className="relative z-10 border-t border-[#2a2c2f] bg-[#0a0a0c]/50 py-8 text-center">
        <p className="font-mono text-[9px] tracking-[0.2em] text-[#556070] mb-2">
          MINDFLOW TACTICAL FITNESS OS © 2026 · SECURED & AUTOMATED
        </p>
        <p className="font-mono text-[9px] tracking-[0.2em] text-[#556070]">
          TRANSFORMING ATHLETES WORLDWIDE · PERFORMANCE EXCELLENCE
        </p>
      </footer>
    </div>
  );
}