"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { getSupabaseClient } from "@/lib/supabase";
import { Lock, UserPlus, Fingerprint, ShieldAlert } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState(""); 
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleAuth = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg("");

    try {
      const supabase = getSupabaseClient();
      if (!supabase) {
        setErrorMsg("Database connection failed. Please try again.");
        return;
      }

      if (isLogin) {
        const { data: authData, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;

        if (authData.user) {
          const { data: existingProfile, error: profileError } = await supabase
            .from("users")
            .select("id, current_weight, target_weight, mission_objective, diet_preference")
            .eq("id", authData.user.id)
            .single();

          if (!existingProfile || profileError) {
            await (supabase.from("users") as any).insert([{
              id: authData.user.id,
              username: email.split("@")[0].toUpperCase(),
              total_xp: 0,
              cs_rank: "BRONZE I",
              target_calories: 2000,
              daily_budget: 500,
            }]);
            router.push("/onboarding");
            return;
          }

          const isProfileIncomplete = !(existingProfile as any).current_weight ||
            !(existingProfile as any).target_weight ||
            !(existingProfile as any).mission_objective ||
            !(existingProfile as any).diet_preference;

          router.push(isProfileIncomplete ? "/onboarding" : "/hud");
          return;
        }
      } else {
        const { data: authData, error: authError } = await supabase.auth.signUp({
          email,
          password,
        });
        if (authError) throw authError;

        if (authData.user) {
          const { error: dbError } = await (supabase.from("users") as any).insert([{
              id: authData.user.id,
              username: username || email.split("@")[0].toUpperCase(),
              total_xp: 0,
              cs_rank: "BRONZE I",
              target_calories: 2000,
              daily_budget: 500,
            }]);
          if (dbError) console.error("Profile creation error:", dbError);
          router.push("/onboarding");
          return;
        }

        setErrorMsg("Check your email to confirm registration, then log in.");
      }
    } catch (error: unknown) {
      const errMessage = error instanceof Error ? error.message : "AUTHENTICATION FAILED. CHECK SYNTAX.";
      setErrorMsg(errMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#121212] flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none opacity-20" style={{ backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 2px, #000 2px, #000 4px)" }} />
      
      <div className="w-full max-w-md relative z-10">
        <div className="mb-8 text-center">
          <Fingerprint size={48} className="mx-auto text-[#f97316] mb-4 opacity-80" />
          <h1 className="font-mono text-3xl font-black text-[#e0e0e0] tracking-[0.2em]">
            SYSTEM <span className="text-[#3b82f6]">UPLINK</span>
          </h1>
          <p className="font-mono text-xs tracking-widest text-[#556070] mt-2">
            IDENTIFICATION REQUIRED FOR DEPLOYMENT
          </p>
        </div>

        <div className="border border-[#2a2c2f] bg-[#181a1d] border-t-4 border-t-[#3b82f6] shadow-2xl p-6 sm:p-8">
          <div className="flex justify-between mb-8 border-b border-[#2a2c2f] pb-4">
            <button 
              type="button"
              onClick={() => { setIsLogin(true); setErrorMsg(""); }}
              className={`font-mono text-xs font-bold tracking-widest transition-colors ${isLogin ? "text-[#3b82f6]" : "text-[#556070] hover:text-[#e0e0e0]"}`}
            >
              [ LOGIN ]
            </button>
            <button 
              type="button"
              onClick={() => { setIsLogin(false); setErrorMsg(""); }}
              className={`font-mono text-xs font-bold tracking-widest transition-colors ${!isLogin ? "text-[#f97316]" : "text-[#556070] hover:text-[#e0e0e0]"}`}
            >
              [ REGISTER OPERATIVE ]
            </button>
          </div>

          {errorMsg && (
            <div className="mb-6 flex items-start gap-2 border border-red-500/50 bg-red-500/10 p-3">
              <ShieldAlert size={14} className="text-red-500 mt-0.5 flex-shrink-0" />
              <span className="font-mono text-[10px] tracking-widest text-red-500">{errorMsg.toUpperCase()}</span>
            </div>
          )}

          <form onSubmit={handleAuth} className="space-y-5">
            {!isLogin && (
              <div className="space-y-2">
                <label className="font-mono text-[9px] font-bold text-[#888] tracking-[0.15em] uppercase">CALLSIGN (Username)</label>
                <input 
                  type="text" required={!isLogin} value={username} onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-[#0e1012] border border-[#2e3033] text-[#e0e0e0] font-mono text-sm p-3 outline-none focus:border-[#f97316] transition-all"
                  placeholder="e.g. VIPER_07"
                />
              </div>
            )}
            <div className="space-y-2">
              <label className="font-mono text-[9px] font-bold text-[#888] tracking-[0.15em] uppercase">SECURE COMM LINK (Email)</label>
              <input 
                type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#0e1012] border border-[#2e3033] text-[#e0e0e0] font-mono text-sm p-3 outline-none focus:border-[#3b82f6] transition-all"
                placeholder="operative@command.com"
              />
            </div>
            <div className="space-y-2">
              <label className="font-mono text-[9px] font-bold text-[#888] tracking-[0.15em] uppercase">ACCESS CODE (Password)</label>
              <input 
                type="password" required value={password} onChange={(e) => setPassword(e.target.value)} minLength={6}
                className="w-full bg-[#0e1012] border border-[#2e3033] text-[#e0e0e0] font-mono text-sm p-3 outline-none focus:border-[#3b82f6] transition-all"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className={`w-full mt-4 flex items-center justify-center gap-2 py-4 font-mono text-[11px] font-bold tracking-[0.2em] transition-all ${
                isLogin 
                  ? "bg-[#3b82f6] text-[#0a0a0c] hover:bg-[#60a5fa] hover:shadow-[0_0_15px_rgba(59,130,246,0.4)]" 
                  : "bg-[#f97316] text-[#0a0a0c] hover:bg-[#ff8a3d] hover:shadow-[0_0_15px_rgba(249,115,22,0.4)]"
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {isLoading ? "ESTABLISHING UPLINK..." : isLogin ? <><Lock size={14}/> AUTHENTICATE</> : <><UserPlus size={14}/> INITIALIZE OPERATIVE</>}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}