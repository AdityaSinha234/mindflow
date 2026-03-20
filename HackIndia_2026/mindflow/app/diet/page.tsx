"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { getSupabaseClient } from "@/lib/supabase";
import { Apple, BadgeIndianRupee, Flame, PlusCircle, Salad, ShieldAlert } from "lucide-react";

type DietEntry = {
  id: string;
  meal_name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  cost: number;
  created_at: string;
};

type FormState = {
  mealName: string;
  calories: string;
  protein: string;
  carbs: string;
  fat: string;
  cost: string;
};

const emptyForm: FormState = {
  mealName: "",
  calories: "",
  protein: "",
  carbs: "",
  fat: "",
  cost: "",
};

export default function DietPage() {
  const router = useRouter();
  const [userId, setUserId] = useState<string>("");
  const [targetCalories, setTargetCalories] = useState<number>(2000);
  const [dailyBudget, setDailyBudget] = useState<number>(500);
  const [entries, setEntries] = useState<DietEntry[]>([]);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorText, setErrorText] = useState("");

  useEffect(() => {
    async function boot() {
      try {
        const supabase = getSupabaseClient();
        if (!supabase) {
          setErrorText("Database connection failed");
          return;
        }

        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (!user || authError) {
          router.push("/login");
          return;
        }

        setUserId(user.id);

        const [{ data: profile }, { data: logs, error: logsError }] = await Promise.all([
          supabase
            .from("users")
            .select("target_calories, daily_budget")
            .eq("id", user.id)
            .single(),
          supabase
            .from("diet_logs")
            .select("id, meal_name, calories, protein, carbs, fat, cost, created_at")
            .eq("user_id", user.id)
            .gte("created_at", new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString())
            .order("created_at", { ascending: false }),
        ]);

        if (profile) {
          setTargetCalories((profile as any).target_calories || 2000);
          setDailyBudget((profile as any).daily_budget || 500);
        }

        if (logsError) {
          setErrorText(logsError.message);
        } else {
          setEntries((logs || []) as DietEntry[]);
        }
      } catch {
        setErrorText("Failed to load diet telemetry.");
      } finally {
        setIsLoading(false);
      }
    }

    boot();
  }, [router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const today = new Date().toISOString().slice(0, 10);
  const todaysEntries = entries.filter((entry) => entry.created_at.slice(0, 10) === today);

  const totals = useMemo(() => {
    return todaysEntries.reduce(
      (acc, item) => {
        acc.calories += Number(item.calories) || 0;
        acc.protein += Number(item.protein) || 0;
        acc.carbs += Number(item.carbs) || 0;
        acc.fat += Number(item.fat) || 0;
        acc.cost += Number(item.cost) || 0;
        return acc;
      },
      { calories: 0, protein: 0, carbs: 0, fat: 0, cost: 0 }
    );
  }, [todaysEntries]);

  const isValid = Boolean(form.mealName && form.calories && form.protein && form.carbs && form.fat && form.cost);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid || !userId) return;

    setIsSubmitting(true);
    setErrorText("");

    const supabase = getSupabaseClient();
    if (!supabase) {
      setErrorText("Database connection failed");
      setIsSubmitting(false);
      return;
    }

    const payload = {
      user_id: userId,
      meal_name: form.mealName.trim().toUpperCase(),
      calories: Number(form.calories),
      protein: Number(form.protein),
      carbs: Number(form.carbs),
      fat: Number(form.fat),
      cost: Number(form.cost),
    };

    const { data, error } = await supabase
      .from("diet_logs")
      .insert(payload as any)
      .select("id, meal_name, calories, protein, carbs, fat, cost, created_at")
      .single();

    if (error) {
      setErrorText(error.message);
      setIsSubmitting(false);
      return;
    }

    setEntries((prev) => [data as DietEntry, ...prev]);
    setForm(emptyForm);
    setIsSubmitting(false);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-[#f97316] font-mono tracking-[0.2em] text-xs animate-pulse">
        SYNCING RATION CONSOLE...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <header className="mb-8">
        <div className="inline-flex items-center gap-2 border border-[#22c55e]/30 bg-[#22c55e]/10 px-3 py-1 mb-3">
          <Salad size={13} className="text-[#22c55e]" />
          <span className="font-mono text-[10px] text-[#22c55e] tracking-[0.2em] font-bold">DIET LOGGING ACTIVE</span>
        </div>
        <h1 className="font-mono text-3xl font-black tracking-widest text-[#e0e0e0]">
          RATION <span className="text-[#22c55e]">INTAKE</span> TERMINAL
        </h1>
      </header>

      {errorText && (
        <div className="mb-6 border border-red-500/50 bg-red-500/10 px-4 py-3 flex items-center gap-2">
          <ShieldAlert size={14} className="text-red-500" />
          <span className="font-mono text-[11px] text-red-500 tracking-widest">{errorText}</span>
        </div>
      )}

      <section className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="border border-[#2a2c2f] bg-[#111316] p-4">
          <div className="flex items-center gap-2 text-[#f97316] font-mono text-xs tracking-[0.15em] mb-2"><Flame size={14} /> TODAY CALORIES</div>
          <div className="font-mono text-2xl font-black text-[#e0e0e0]">{totals.calories}</div>
          <div className="font-mono text-[10px] text-[#556070] tracking-widest">TARGET {targetCalories}</div>
        </div>
        <div className="border border-[#2a2c2f] bg-[#111316] p-4">
          <div className="flex items-center gap-2 text-[#3b82f6] font-mono text-xs tracking-[0.15em] mb-2"><Apple size={14} /> MACROS</div>
          <div className="font-mono text-sm text-[#e0e0e0]">P {totals.protein}g | C {totals.carbs}g | F {totals.fat}g</div>
          <div className="font-mono text-[10px] text-[#556070] tracking-widest">DAILY DISTRIBUTION</div>
        </div>
        <div className="border border-[#2a2c2f] bg-[#111316] p-4">
          <div className="flex items-center gap-2 text-[#22c55e] font-mono text-xs tracking-[0.15em] mb-2"><BadgeIndianRupee size={14} /> TODAY COST</div>
          <div className="font-mono text-2xl font-black text-[#e0e0e0]">INR {totals.cost.toFixed(0)}</div>
          <div className="font-mono text-[10px] text-[#556070] tracking-widest">BUDGET INR {dailyBudget}</div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-6">
        <form onSubmit={handleSubmit} className="border border-[#2a2c2f] bg-[#111316] p-5 space-y-4 h-fit">
          <h2 className="font-mono text-xs text-[#22c55e] tracking-[0.2em] font-bold">ADD DIET ENTRY</h2>
          <input name="mealName" value={form.mealName} onChange={handleChange} placeholder="Meal name" className="w-full bg-[#0e1012] border border-[#2e3033] p-3 text-[#e0e0e0] font-mono text-sm outline-none focus:border-[#22c55e]" />
          <input name="calories" value={form.calories} onChange={handleChange} type="number" min={0} placeholder="Calories" className="w-full bg-[#0e1012] border border-[#2e3033] p-3 text-[#e0e0e0] font-mono text-sm outline-none focus:border-[#22c55e]" />
          <div className="grid grid-cols-3 gap-3">
            <input name="protein" value={form.protein} onChange={handleChange} type="number" min={0} placeholder="Protein" className="bg-[#0e1012] border border-[#2e3033] p-3 text-[#e0e0e0] font-mono text-sm outline-none focus:border-[#22c55e]" />
            <input name="carbs" value={form.carbs} onChange={handleChange} type="number" min={0} placeholder="Carbs" className="bg-[#0e1012] border border-[#2e3033] p-3 text-[#e0e0e0] font-mono text-sm outline-none focus:border-[#22c55e]" />
            <input name="fat" value={form.fat} onChange={handleChange} type="number" min={0} placeholder="Fat" className="bg-[#0e1012] border border-[#2e3033] p-3 text-[#e0e0e0] font-mono text-sm outline-none focus:border-[#22c55e]" />
          </div>
          <input name="cost" value={form.cost} onChange={handleChange} type="number" min={0} placeholder="Cost (INR)" className="w-full bg-[#0e1012] border border-[#2e3033] p-3 text-[#e0e0e0] font-mono text-sm outline-none focus:border-[#22c55e]" />
          <button
            type="submit"
            disabled={!isValid || isSubmitting}
            className={`w-full py-3 font-mono text-xs font-bold tracking-[0.2em] flex items-center justify-center gap-2 transition-all ${
              isValid && !isSubmitting
                ? "bg-[#22c55e] text-[#0a0a0c] hover:bg-[#4ade80]"
                : "bg-[#1e2022] text-[#555]"
            }`}
          >
            <PlusCircle size={14} />
            {isSubmitting ? "SAVING..." : "SAVE ENTRY"}
          </button>
        </form>

        <section className="border border-[#2a2c2f] bg-[#111316]">
          <div className="border-b border-[#2a2c2f] px-5 py-3 font-mono text-xs tracking-[0.2em] text-[#e0e0e0]">LAST 7 DAYS ENTRIES</div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px]">
              <thead>
                <tr className="text-left border-b border-[#1e2026] text-[#556070] font-mono text-[10px] tracking-[0.2em]">
                  <th className="px-5 py-3">TIME</th>
                  <th className="px-5 py-3">MEAL</th>
                  <th className="px-5 py-3">KCAL</th>
                  <th className="px-5 py-3">P</th>
                  <th className="px-5 py-3">C</th>
                  <th className="px-5 py-3">F</th>
                  <th className="px-5 py-3">COST</th>
                </tr>
              </thead>
              <tbody>
                {entries.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-8 text-center font-mono text-xs tracking-widest text-[#556070]">
                      No diet entries yet.
                    </td>
                  </tr>
                ) : (
                  entries.map((entry) => (
                    <tr key={entry.id} className="border-b border-[#1e2026] font-mono text-xs text-[#e0e0e0]">
                      <td className="px-5 py-3 text-[#8899aa]">{new Date(entry.created_at).toLocaleString()}</td>
                      <td className="px-5 py-3">{entry.meal_name}</td>
                      <td className="px-5 py-3">{entry.calories}</td>
                      <td className="px-5 py-3">{entry.protein}</td>
                      <td className="px-5 py-3">{entry.carbs}</td>
                      <td className="px-5 py-3">{entry.fat}</td>
                      <td className="px-5 py-3">INR {entry.cost}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
