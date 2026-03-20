"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getSupabaseClient } from "@/lib/supabase";
import {
  User,
  Scale,
  Target,
  Utensils,
  Wallet,
  Zap,
  ShieldAlert,
  ChevronDown
} from "lucide-react";

interface CurrentUser {
  id: string;
  email?: string;
}

export default function OnboardingPage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [form, setForm] = useState({
    currentWeight: "",
    targetWeight: "",
    objective: "",
    diet: "",
    budget: "",
    calories: "",
  });

  useEffect(() => {
    async function checkAuth() {
      try {
        const supabase = getSupabaseClient();
        const { data: { user }, error } = await supabase.auth.getUser();
        if (!user || error) {
          router.push("/login");
          return;
        }
        setCurrentUser(user);
      } catch (err) {
        console.error("Auth check failed:", err);
        router.push("/login");
      } finally {
        setIsLoading(false);
      }
    }
    checkAuth();
  }, [router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const isFormValid = Boolean(
    form.currentWeight && form.targetWeight && form.objective && form.diet && form.budget && form.calories
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    setIsSubmitting(true);

    try {
      // Update the current user profile in the database
       const supabase = getSupabaseClient();
       const { error } = await (supabase as any)
        .from("users")
        .update({
          current_weight: parseFloat(form.currentWeight),
          target_weight: parseFloat(form.targetWeight),
          mission_objective: form.objective,
          diet_preference: form.diet,
          daily_budget: parseFloat(form.budget),
          target_calories: parseInt(form.calories, 10),
        })
        .eq("id", currentUser.id);

      if (error) {
        console.error("ONBOARDING FAILED:", error);
        alert("SYSTEM ERROR: " + error.message);
        setIsSubmitting(false);
        return;
      }

      // Success! Redirect to the HUD.
      setTimeout(() => {
        router.push("/hud");
      }, 1500);
    } catch (err) {
      console.error("Onboarding error:", err);
      alert("SYSTEM ERROR: Failed to save profile");
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#121212] flex items-center justify-center">
        <div className="font-mono text-sm tracking-widest text-[#3b82f6] animate-pulse">
          LOADING BIOMETRIC CALIBRATION...
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-[#121212] px-6 py-12 overflow-x-hidden">
      {/* Scanlines */}
      <div className="fixed inset-0 pointer-events-none z-[999]" style={{ backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.08) 2px, rgba(0,0,0,0.08) 4px)" }} />

      <div className="max-w-3xl mx-auto relative z-10">
        <header className="mb-10 text-center">
          <div className="inline-flex items-center gap-2 bg-[#f97316]/10 border border-[#f97316]/30 px-3 py-1 mb-4">
            <User size={14} className="text-[#f97316]" />
            <span className="font-mono text-[10px] font-bold tracking-[0.2em] text-[#f97316]">NEW OPERATIVE DETECTED</span>
          </div>
          <h1 className="font-mono text-4xl font-black text-[#e0e0e0] tracking-widest mb-2">
            INITIALIZE <span className="text-[#3b82f6]">//</span> <span className="text-[#f97316]">BIOMETRICS</span>
          </h1>
          <p className="font-mono text-xs text-[#556070] tracking-[0.15em]">
            INPUT PHYSICAL PARAMETERS TO CALIBRATE AI TACTICAL NUTRITION MODULE
          </p>
        </header>

        <main className="bg-[#181a1d] border border-[#2a2c2f] border-t-4 border-t-[#3b82f6] shadow-2xl">
          <div className="flex items-center gap-2 bg-[#1a1c1f] px-6 py-4 border-b border-[#2a2c2f]">
            <ShieldAlert size={16} className="text-[#3b82f6]" />
            <span className="font-mono text-xs font-bold tracking-[0.2em] text-[#3b82f6]">PROFILE CALIBRATION</span>
          </div>

          <form onSubmit={handleSubmit} className="p-6 md:p-8 flex flex-col gap-6">
            
            {/* WEIGHT ROW */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col gap-2">
                <label className="flex items-center gap-2 font-mono text-[10px] font-bold text-[#888] tracking-[0.15em]">
                  <Scale size={12} className="text-[#f97316]" /> CURRENT WEIGHT (KG)
                </label>
                <input
                  name="currentWeight" type="number" step="0.1" value={form.currentWeight} onChange={handleChange}
                  placeholder="e.g. 85.5"
                  className="bg-[#0e1012] border border-[#2e3033] text-[#e0e0e0] font-mono text-lg p-3 outline-none focus:border-[#f97316] focus:shadow-[0_0_10px_rgba(249,115,22,0.2)] transition-all"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="flex items-center gap-2 font-mono text-[10px] font-bold text-[#888] tracking-[0.15em]">
                  <Target size={12} className="text-[#f97316]" /> TARGET WEIGHT (KG)
                </label>
                <input
                  name="targetWeight" type="number" step="0.1" value={form.targetWeight} onChange={handleChange}
                  placeholder="e.g. 75.0"
                  className="bg-[#0e1012] border border-[#2e3033] text-[#e0e0e0] font-mono text-lg p-3 outline-none focus:border-[#f97316] focus:shadow-[0_0_10px_rgba(249,115,22,0.2)] transition-all"
                />
              </div>
            </div>

            {/* OBJECTIVE & DIET ROW */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col gap-2 relative">
                <label className="flex items-center gap-2 font-mono text-[10px] font-bold text-[#888] tracking-[0.15em]">
                  <Zap size={12} className="text-[#3b82f6]" /> MISSION OBJECTIVE
                </label>
                <select name="objective" value={form.objective} onChange={handleChange} className="appearance-none bg-[#0e1012] border border-[#2e3033] text-[#e0e0e0] font-mono text-sm p-3 outline-none focus:border-[#3b82f6] cursor-pointer">
                  <option value="" disabled>SELECT OBJECTIVE...</option>
                  <option value="CUT">CUT (LOSE FAT)</option>
                  <option value="BULK">BULK (BUILD MUSCLE)</option>
                  <option value="RECOMP">RECOMP (MAINTAIN & TONE)</option>
                </select>
                <ChevronDown size={14} className="absolute right-4 top-[38px] text-[#3b82f6] pointer-events-none" />
              </div>
              
              <div className="flex flex-col gap-2 relative">
                <label className="flex items-center gap-2 font-mono text-[10px] font-bold text-[#888] tracking-[0.15em]">
                  <Utensils size={12} className="text-[#3b82f6]" /> DIETARY PREFERENCE
                </label>
                <select name="diet" value={form.diet} onChange={handleChange} className="appearance-none bg-[#0e1012] border border-[#2e3033] text-[#e0e0e0] font-mono text-sm p-3 outline-none focus:border-[#3b82f6] cursor-pointer">
                  <option value="" disabled>SELECT RATIONS...</option>
                  <option value="OMNIVORE">STANDARD (OMNIVORE)</option>
                  <option value="VEGETARIAN">VEGETARIAN</option>
                  <option value="VEGAN">VEGAN</option>
                  <option value="KETO">KETO</option>
                </select>
                <ChevronDown size={14} className="absolute right-4 top-[38px] text-[#3b82f6] pointer-events-none" />
              </div>
            </div>

            {/* BUDGET & CALORIES ROW */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col gap-2">
                <label className="flex items-center gap-2 font-mono text-[10px] font-bold text-[#888] tracking-[0.15em]">
                  <Wallet size={12} className="text-[#22c55e]" /> DAILY BUDGET (CREDITS/₹)
                </label>
                <input
                  name="budget" type="number" value={form.budget} onChange={handleChange}
                  placeholder="e.g. 500"
                  className="bg-[#0e1012] border border-[#2e3033] text-[#e0e0e0] font-mono text-lg p-3 outline-none focus:border-[#22c55e] focus:shadow-[0_0_10px_rgba(34,197,94,0.2)] transition-all"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="flex items-center gap-2 font-mono text-[10px] font-bold text-[#888] tracking-[0.15em]">
                  <Target size={12} className="text-[#22c55e]" /> TARGET CALORIES
                </label>
                <input
                  name="calories" type="number" value={form.calories} onChange={handleChange}
                  placeholder="e.g. 2200"
                  className="bg-[#0e1012] border border-[#2e3033] text-[#e0e0e0] font-mono text-lg p-3 outline-none focus:border-[#22c55e] focus:shadow-[0_0_10px_rgba(34,197,94,0.2)] transition-all"
                />
              </div>
            </div>

            {/* SUBMIT BUTTON */}
            <button
              type="submit"
              disabled={!isFormValid || isSubmitting}
              className={`mt-6 flex items-center justify-center gap-3 py-4 font-mono text-sm font-bold tracking-[0.2em] transition-all duration-300 ${
                isFormValid && !isSubmitting
                  ? "bg-[#3b82f6] text-[#0a0a0c] hover:bg-[#60a5fa] hover:shadow-[0_0_20px_rgba(59,130,246,0.5)] cursor-pointer"
                  : "bg-[#1e2022] text-[#555] cursor-not-allowed"
              }`}
            >
              {isSubmitting ? "SAVING BIOMETRICS..." : "SAVE PROFILE & ENTER HUD"}
            </button>
          </form>
        </main>
      </div>
    </div>
  );
}