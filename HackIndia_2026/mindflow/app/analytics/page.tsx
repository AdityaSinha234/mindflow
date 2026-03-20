"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { getSupabaseClient } from "@/lib/supabase";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Activity, BarChart2, Calendar, Dumbbell } from "lucide-react";

interface Workout {
  id: string;
  user_id: string;
  exercise_name: string;
  sets: number;
  reps: number;
  weight: number;
  created_at: string;
}

interface ChartDataPoint {
  date: string;
  label: string;
  totalLifted: number;
}

export default function AnalyticsPage() {
  const router = useRouter();
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    async function fetchHistory() {
      setIsLoading(true);
      setErrorMessage(null);

      try {
        const supabase = getSupabaseClient();

        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (!user || authError) {
          router.push("/login");
          return;
        }

        const { data, error } = await supabase
          .from("workouts")
          .select("id, user_id, exercise_name, sets, reps, weight, created_at")
          .eq("user_id", user.id)
          .order("created_at", { ascending: true });

        if (error) {
          setErrorMessage("Could not load analytics right now.");
          return;
        }

        setWorkouts(data ?? []);
      } catch {
        setErrorMessage("Supabase is not configured. Add env values and reload.");
      } finally {
        setIsLoading(false);
      }
    }

    fetchHistory();
  }, [router]);

  const chartData = useMemo<ChartDataPoint[]>(() => {
    const dailyTotals: Record<string, number> = {};

    for (const workout of workouts) {
      const dateKey = new Date(workout.created_at).toISOString().split("T")[0];
      const lifted = (workout.weight || 0) * (workout.reps || 0) * (workout.sets || 0);
      dailyTotals[dateKey] = (dailyTotals[dateKey] || 0) + lifted;
    }

    return Object.entries(dailyTotals)
      .map(([date, totalLifted]) => {
        const parsed = new Date(date);
        return {
          date,
          totalLifted,
          label: parsed.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        };
      })
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [workouts]);

  const summary = useMemo(() => {
    const totalLifted = workouts.reduce(
      (sum, w) => sum + (w.weight || 0) * (w.reps || 0) * (w.sets || 0),
      0,
    );
    const personalBest = workouts.reduce((max, w) => Math.max(max, w.weight || 0), 0);
    const avgWeightUsed = workouts.length
      ? workouts.reduce((sum, w) => sum + (w.weight || 0), 0) / workouts.length
      : 0;

    return {
      sessions: workouts.length,
      totalLifted,
      personalBest,
      avgWeightUsed,
    };
  }, [workouts]);

  const recentWorkouts = useMemo(() => {
    return [...workouts].reverse().slice(0, 6);
  }, [workouts]);

  const ChartTooltip = ({
    active,
    payload,
  }: {
    active?: boolean;
    payload?: Array<{ payload: ChartDataPoint }>;
  }) => {
    if (!active || !payload || !payload.length) {
      return null;
    }

    const point = payload[0].payload;

    return (
      <div style={styles.tooltipBox}>
        <div style={styles.tooltipLabel}>{point.label}</div>
        <div style={styles.tooltipValue}>{Math.round(point.totalLifted).toLocaleString()} kg lifted</div>
      </div>
    );
  };

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <header style={styles.header}>
          <div style={styles.badge}>
            <BarChart2 size={13} color="#f97316" />
            <span style={styles.badgeText}>Analytics</span>
          </div>
          <h1 style={styles.title}>Workout Progress</h1>
          <p style={styles.subtitle}>Simple view of how much weight you lift every day</p>
        </header>

        {errorMessage ? <div style={styles.errorBox}>{errorMessage}</div> : null}

        <section style={styles.metricsGrid}>
          <div style={styles.metricCard}>
            <Activity size={15} color="#3b82f6" />
            <div style={styles.metricLabel}>Sessions</div>
            <div style={styles.metricValue}>{summary.sessions}</div>
          </div>
          <div style={styles.metricCard}>
            <Dumbbell size={15} color="#f97316" />
            <div style={styles.metricLabel}>Total Lifted</div>
            <div style={styles.metricValue}>{Math.round(summary.totalLifted).toLocaleString()} kg</div>
          </div>
          <div style={styles.metricCard}>
            <BarChart2 size={15} color="#22c55e" />
            <div style={styles.metricLabel}>Personal Best</div>
            <div style={styles.metricValue}>{summary.personalBest} kg</div>
          </div>
          <div style={styles.metricCard}>
            <Calendar size={15} color="#a78bfa" />
            <div style={styles.metricLabel}>Avg Weight Used</div>
            <div style={styles.metricValue}>{summary.avgWeightUsed.toFixed(1)} kg</div>
          </div>
        </section>

        <section style={styles.chartPanel}>
          <div style={styles.panelTitle}>Daily Total Lifted</div>
          {isLoading ? (
            <div style={styles.stateMessage}>Loading analytics...</div>
          ) : chartData.length === 0 ? (
            <div style={styles.stateMessage}>No workout data yet. Add workouts to see your trend.</div>
          ) : (
            <div style={styles.chartWrap}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 12, right: 12, left: 4, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2a2c2f" vertical={false} />
                  <XAxis dataKey="label" stroke="#7e8591" tick={{ fill: "#9ca3af", fontSize: 11 }} />
                  <YAxis
                    stroke="#7e8591"
                    tick={{ fill: "#9ca3af", fontSize: 11 }}
                    tickFormatter={(value) => `${Math.round(Number(value))}`}
                  />
                  <Tooltip content={<ChartTooltip />} />
                  <Line
                    type="monotone"
                    dataKey="totalLifted"
                    name="Total lifted"
                    stroke="#f97316"
                    strokeWidth={3}
                    dot={{ r: 3, fill: "#111316", stroke: "#f97316", strokeWidth: 2 }}
                    activeDot={{ r: 5, fill: "#f97316" }}
                    animationDuration={700}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        <section style={styles.recentPanel}>
          <div style={styles.panelTitle}>Recent Workouts</div>
          {recentWorkouts.length === 0 ? (
            <div style={styles.stateMessage}>No recent workouts.</div>
          ) : (
            <div style={styles.recentList}>
              {recentWorkouts.map((workout) => (
                <div key={workout.id} style={styles.recentItem}>
                  <div>
                    <div style={styles.recentTitle}>{workout.exercise_name}</div>
                    <div style={styles.recentMeta}>
                      {workout.weight} kg x {workout.reps} reps x {workout.sets} sets
                    </div>
                  </div>
                  <div style={styles.recentDate}>
                    {new Date(workout.created_at).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: "100vh",
    background: "linear-gradient(180deg, #111316 0%, #0b0d10 100%)",
    padding: "28px 16px 36px",
    color: "#e5e7eb",
  },
  container: {
    width: "100%",
    maxWidth: 1040,
    margin: "0 auto",
    display: "grid",
    gap: 16,
  },
  header: {
    display: "grid",
    gap: 8,
  },
  badge: {
    width: "fit-content",
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    padding: "4px 10px",
    backgroundColor: "rgba(249,115,22,0.12)",
    border: "1px solid rgba(249,115,22,0.35)",
  },
  badgeText: {
    fontSize: 12,
    letterSpacing: "0.04em",
    color: "#f97316",
    fontWeight: 700,
  },
  title: {
    margin: 0,
    fontSize: "clamp(24px, 3.5vw, 34px)",
    lineHeight: 1.1,
  },
  subtitle: {
    margin: 0,
    color: "#9ca3af",
    fontSize: 14,
  },
  errorBox: {
    backgroundColor: "rgba(239,68,68,0.12)",
    border: "1px solid rgba(239,68,68,0.4)",
    color: "#fecaca",
    padding: "10px 12px",
    fontSize: 13,
  },
  metricsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: 12,
  },
  metricCard: {
    backgroundColor: "#171a1f",
    border: "1px solid #2b313a",
    padding: "12px",
    display: "grid",
    gap: 4,
  },
  metricLabel: {
    fontSize: 12,
    color: "#9ca3af",
  },
  metricValue: {
    fontSize: 22,
    fontWeight: 800,
    color: "#f3f4f6",
  },
  chartPanel: {
    backgroundColor: "#171a1f",
    border: "1px solid #2b313a",
    padding: 14,
  },
  panelTitle: {
    fontSize: 14,
    fontWeight: 700,
    color: "#f97316",
    marginBottom: 10,
  },
  chartWrap: {
    width: "100%",
    height: 340,
  },
  stateMessage: {
    color: "#9ca3af",
    fontSize: 14,
    padding: "18px 4px",
  },
  tooltipBox: {
    backgroundColor: "#0f1115",
    border: "1px solid #f97316",
    padding: "8px 10px",
  },
  tooltipLabel: {
    color: "#9ca3af",
    fontSize: 12,
    marginBottom: 4,
  },
  tooltipValue: {
    color: "#f97316",
    fontWeight: 700,
    fontSize: 13,
  },
  recentPanel: {
    backgroundColor: "#171a1f",
    border: "1px solid #2b313a",
    padding: 14,
  },
  recentList: {
    display: "grid",
    gap: 8,
  },
  recentItem: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "10px 8px",
    border: "1px solid #262b33",
    backgroundColor: "#111419",
  },
  recentTitle: {
    fontSize: 14,
    fontWeight: 700,
  },
  recentMeta: {
    fontSize: 12,
    color: "#9ca3af",
    marginTop: 2,
  },
  recentDate: {
    fontSize: 12,
    color: "#cbd5e1",
    whiteSpace: "nowrap",
  },
};
