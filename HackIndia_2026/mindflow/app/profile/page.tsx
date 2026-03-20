"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getSupabaseClient } from "@/lib/supabase";
import { ROUTES } from "@/lib/constants";
import { User, Target, Zap, Utensils, Wallet, Activity, Save, Edit3, Fingerprint, LogOut } from "lucide-react";

interface UserProfile {
  id: string;
  username: string;
  email?: string;
  current_weight?: number;
  target_weight?: number;
  mission_objective?: string;
  diet_preference?: string;
  daily_budget?: number;
  target_calories?: number;
  cs_rank?: string;
}

export default function ProfilePage() {
  const router = useRouter();
  const [userAuth, setUserAuth] = useState<{ id: string; email?: string } | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [form, setForm] = useState({
    currentWeight: "", targetWeight: "", objective: "", diet: "", budget: "", calories: "",
  });

  useEffect(() => {
    async function fetchProfile() {
      try {
        const supabase = getSupabaseClient()
        const { data: { user }, error: authError } = await supabase.auth.getUser()

        if (!user || authError) {
          router.push('/login')
          return
        }

        setUserAuth(user)

        const { data, error } = await supabase
          .from('users')
          .select('*')
          .eq('id', user.id)
          .single()

        if (error) {
          console.error('Profile fetch error:', error)
          setIsLoading(false)
          return
        }

        if (data) {
          setProfile(data)
          setForm({
             currentWeight: (data as any).current_weight || '',
             targetWeight: (data as any).target_weight || '',
             objective: (data as any).mission_objective || '',
             diet: (data as any).diet_preference || '',
             budget: (data as any).daily_budget || '',
             calories: (data as any).target_calories || '',
          })
        }
      } catch (error) {
        console.error('Error fetching profile:', error)
      } finally {
        setIsLoading(false)
      }
    }
    fetchProfile()
  }, [router])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userAuth) return;
    
    setIsSaving(true);

    // Save changes to THEIR specific row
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
      .eq("id", userAuth.id);

    if (!error && profile) {
      const updatedProfile: UserProfile = {
        ...profile,
        current_weight: parseFloat(form.currentWeight) || profile.current_weight,
        target_weight: parseFloat(form.targetWeight) || profile.target_weight,
        mission_objective: form.objective || profile.mission_objective,
        diet_preference: form.diet || profile.diet_preference,
        daily_budget: parseFloat(form.budget) || profile.daily_budget,
        target_calories: parseInt(form.calories, 10) || profile.target_calories,
      };
      setProfile(updatedProfile);
      setIsEditing(false);
    }
    setIsSaving(false);
  };

  const handleLogout = async () => {
    try {
      const supabase = getSupabaseClient();
      await supabase.auth.signOut();
    } finally {
      router.replace(ROUTES.LOGIN);
    }
  };

  if (isLoading) {
    return <div className="p-20 text-center font-mono text-sm text-[#3b82f6] animate-pulse tracking-widest">DECRYPTING DOSSIER...</div>;
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 relative">
      <header className="mb-8 flex items-end justify-between border-b border-[#2a2c2f] pb-4">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 bg-[#3b82f6]/10 px-3 py-1 border border-[#3b82f6]/30">
          <Fingerprint size={14} className="text-[#3b82f6]" />
          <span className="font-mono text-[10px] font-bold tracking-[0.2em] text-[#3b82f6]">AUTHORIZED ACCESS</span>
        </div>
          <h1 className="font-mono text-3xl font-black text-[#e0e0e0] tracking-widest">
            OPERATIVE <span className="text-[#f97316]">//</span> DOSSIER
          </h1>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => setIsEditing(!isEditing)}
            className={`flex items-center gap-2 border px-4 py-2 font-mono text-[10px] font-bold tracking-widest transition-all ${isEditing ? 'border-[#f97316] bg-[#f97316]/10 text-[#f97316]' : 'border-[#3b82f6] bg-[#3b82f6]/10 text-[#3b82f6] hover:bg-[#3b82f6] hover:text-[#0d0e10]'}`}
          >
            {isEditing ? <><User size={12}/> CANCEL OVERRIDE</> : <><Edit3 size={12}/> OVERRIDE PARAMETERS</>}
          </button>
          
          <button 
            onClick={handleLogout}
            className="flex items-center gap-2 border border-red-500/50 bg-red-500/10 px-4 py-2 font-mono text-[10px] font-bold tracking-widest text-red-500 hover:bg-red-500 hover:text-white transition-all"
          >
            <LogOut size={12} /> DISCONNECT
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-[300px_1fr] gap-6">
        
        {/* LEFT COLUMN: ID CARD */}
        <div className="border border-[#2a2c2f] bg-[#111316] p-6 relative overflow-hidden h-fit">
          <div className="absolute top-0 right-0 w-16 h-16 bg-[#3b82f6]/5 rounded-bl-full pointer-events-none" />
          
          <div className="flex justify-center mb-6 relative">
            <div className="w-24 h-24 border-2 border-[#3b82f6] bg-[#0d0e10] flex items-center justify-center shadow-[0_0_20px_rgba(59,130,246,0.2)]">
              <User size={40} className="text-[#3b82f6]" />
            </div>
            <div className="absolute -bottom-2 bg-[#3b82f6] text-[#0d0e10] px-3 py-0.5 font-mono text-[10px] font-bold tracking-widest">ACTIVE</div>
          </div>

          <div className="space-y-4 text-center">
            <div>
              <div className="font-mono text-[9px] tracking-[0.3em] text-[#556070]">CALLSIGN</div>
              <div className="font-mono text-xl font-bold tracking-wider text-[#e0e0e0] uppercase">{profile?.username || "UNKNOWN"}</div>
            </div>
            
            <div className="border-t border-dashed border-[#2a2c2f] pt-4">
              <div className="font-mono text-[9px] tracking-[0.3em] text-[#556070] mb-1">SECURE COMM LINK</div>
              <div className="font-mono text-xs text-[#888]">{userAuth?.email}</div>
            </div>

            <div className="border-t border-dashed border-[#2a2c2f] pt-4">
              <div className="font-mono text-[9px] tracking-[0.3em] text-[#556070] mb-1">CURRENT RANK</div>
              <div className="font-mono text-sm font-bold text-[#f97316] tracking-widest">{profile?.cs_rank || "UNRANKED"}</div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: BIOMETRICS FORM */}
        <div className="border border-[#2a2c2f] bg-[#111316] border-t-4 border-t-[#f97316]">
          <div className="border-b border-[#2a2c2f] bg-[#1a1c1f] px-6 py-3 flex items-center gap-2">
            <Activity size={14} className="text-[#f97316]" />
            <span className="font-mono text-[11px] font-bold tracking-[0.2em] text-[#f97316]">BIOMETRICS & LOGISTICS</span>
          </div>

          <form onSubmit={handleSave} className="p-6 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              
              <div className="flex flex-col gap-2">
                <label className="flex items-center gap-2 font-mono text-[9px] font-bold text-[#888] tracking-[0.15em] uppercase">
                  <Activity size={12} className="text-[#3b82f6]" /> Current Load (KG)
                </label>
                <input
                  name="currentWeight" type="number" step="0.1" value={form.currentWeight} onChange={handleChange} disabled={!isEditing}
                  className="bg-[#0e1012] border border-[#2e3033] text-[#e0e0e0] font-mono text-sm p-3 outline-none focus:border-[#3b82f6] disabled:opacity-50 transition-all"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="flex items-center gap-2 font-mono text-[9px] font-bold text-[#888] tracking-[0.15em] uppercase">
                  <Target size={12} className="text-[#3b82f6]" /> Target Load (KG)
                </label>
                <input
                  name="targetWeight" type="number" step="0.1" value={form.targetWeight} onChange={handleChange} disabled={!isEditing}
                  className="bg-[#0e1012] border border-[#2e3033] text-[#e0e0e0] font-mono text-sm p-3 outline-none focus:border-[#3b82f6] disabled:opacity-50 transition-all"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="flex items-center gap-2 font-mono text-[9px] font-bold text-[#888] tracking-[0.15em] uppercase">
                  <Zap size={12} className="text-[#f97316]" /> Mission Objective
                </label>
                <select name="objective" value={form.objective} onChange={handleChange} disabled={!isEditing} className="bg-[#0e1012] border border-[#2e3033] text-[#e0e0e0] font-mono text-sm p-3 outline-none focus:border-[#f97316] disabled:opacity-50 disabled:appearance-none transition-all">
                  <option value="CUT">CUT (LOSE FAT)</option>
                  <option value="BULK">BULK (BUILD MUSCLE)</option>
                  <option value="RECOMP">RECOMP (MAINTAIN)</option>
                </select>
              </div>

              <div className="flex flex-col gap-2">
                <label className="flex items-center gap-2 font-mono text-[9px] font-bold text-[#888] tracking-[0.15em] uppercase">
                  <Utensils size={12} className="text-[#f97316]" /> Rations Directive
                </label>
                <select name="diet" value={form.diet} onChange={handleChange} disabled={!isEditing} className="bg-[#0e1012] border border-[#2e3033] text-[#e0e0e0] font-mono text-sm p-3 outline-none focus:border-[#f97316] disabled:opacity-50 disabled:appearance-none transition-all">
                  <option value="OMNIVORE">STANDARD (OMNIVORE)</option>
                  <option value="VEGETARIAN">VEGETARIAN</option>
                  <option value="VEGAN">VEGAN</option>
                  <option value="KETO">KETO</option>
                </select>
              </div>

              <div className="flex flex-col gap-2">
                <label className="flex items-center gap-2 font-mono text-[9px] font-bold text-[#888] tracking-[0.15em] uppercase">
                  <Zap size={12} className="text-[#22c55e]" /> Target Calories
                </label>
                <input
                  name="calories" type="number" value={form.calories} onChange={handleChange} disabled={!isEditing}
                  className="bg-[#0e1012] border border-[#2e3033] text-[#e0e0e0] font-mono text-sm p-3 outline-none focus:border-[#22c55e] disabled:opacity-50 transition-all"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="flex items-center gap-2 font-mono text-[9px] font-bold text-[#888] tracking-[0.15em] uppercase">
                  <Wallet size={12} className="text-[#22c55e]" /> Daily Budget (₹)
                </label>
                <input
                  name="budget" type="number" value={form.budget} onChange={handleChange} disabled={!isEditing}
                  className="bg-[#0e1012] border border-[#2e3033] text-[#e0e0e0] font-mono text-sm p-3 outline-none focus:border-[#22c55e] disabled:opacity-50 transition-all"
                />
              </div>
            </div>

            {isEditing && (
              <div className="pt-6 mt-6 border-t border-dashed border-[#2a2c2f] flex justify-end">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex items-center gap-2 bg-[#f97316] text-[#0a0a0c] px-6 py-3 font-mono text-[11px] font-bold tracking-[0.2em] hover:bg-[#ff8a3d] hover:shadow-[0_0_15px_rgba(249,115,22,0.4)] transition-all"
                >
                  <Save size={14} />
                  {isSaving ? "WRITING TO DATABASE..." : "SAVE BIOMETRICS"}
                </button>
              </div>
            )}
          </form>
        </div>

      </div>
    </div>
  );
}