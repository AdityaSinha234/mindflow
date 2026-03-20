"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getSupabaseClient } from "@/lib/supabase"; // THE DATABASE CONNECTION
import {
  Target,
  Zap,
  Activity,
  ChevronDown,
  AlertTriangle,
  Shield,
  Crosshair,
  BarChart2,
} from "lucide-react";

type FormState = {
  exerciseName: string;
  muscleGroup: string;
  sets: string;
  reps: string;
  weight: string;
};

interface AuthUser {
  id: string;
  email?: string;
}

const MUSCLE_GROUPS = ["Chest", "Back", "Legs", "Arms", "Core", "Cardio", "Shoulders"];

const XP_MAP: Record<string, number> = {
  Chest: 120,
  Back: 130,
  Legs: 150,
  Arms: 100,
  Core: 110,
  Cardio: 90,
  Shoulders: 115,
};

export default function WorkoutsPage() {
  const router = useRouter();
  const [userAuth, setUserAuth] = useState<AuthUser | null>(null);
  
  const [form, setForm] = useState<FormState>({
    exerciseName: "",
    muscleGroup: "",
    sets: "",
    reps: "",
    weight: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [focused, setFocused] = useState<string | null>(null);

  useEffect(() => {
    async function checkAuth() {
      try {
        const supabase = getSupabaseClient();
        const { data: { user }, error } = await supabase.auth.getUser();
        if (!user || error) {
          router.push("/login");
          return;
        }
        setUserAuth(user);
      } catch (err) {
        console.error("Auth check failed:", err);
        router.push("/login");
      }
    }
    checkAuth();
  }, [router]);

  const estimatedXP =
    form.muscleGroup && form.sets && form.reps
      ? (XP_MAP[form.muscleGroup] ?? 100) *
        parseInt(form.sets || "0") *
        Math.ceil(parseInt(form.reps || "0") / 5)
      : 0;

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userAuth) return;
    setIsSubmitting(true);

    const setsNum = parseInt(form.sets, 10);
    const repsNum = parseInt(form.reps, 10);
    const weightNum = parseFloat(form.weight) || 0;

    // ─── THE LIVE SUPABASE INSERT (Fixed: Removed total_volume) ───
    const supabase = getSupabaseClient();
    const { error: insertError } = await supabase.from("workouts").insert({
      user_id: userAuth.id,
      exercise_name: form.exerciseName.toUpperCase(),
      muscle_group: form.muscleGroup,
      sets: setsNum,
      reps: repsNum,
      weight: weightNum,
      xp_awarded: estimatedXP,
    } as any);

    if (insertError) {
      console.error("[MINDFLOW] DEPLOYMENT FAILED:", insertError);
      alert("MISSION FAILED: " + insertError.message);
      setIsSubmitting(false);
      return;
    }

    // ─── UPDATE USER'S TOTAL XP ───
    const { data: userData } = await supabase
      .from("users")
      .select("total_xp")
      .eq("id", userAuth.id)
      .single();

    const newXp = ((userData as any)?.total_xp || 0) + estimatedXP;

    await (supabase.from("users") as any).update({ total_xp: newXp }).eq("id", userAuth.id);

    // Success State
    setIsSubmitting(false);
    setSubmitted(true);
    setForm({ exerciseName: "", muscleGroup: "", sets: "", reps: "", weight: "" });
    setTimeout(() => setSubmitted(false), 3000);
  };

  const isFormValid = Boolean(
    form.exerciseName && form.muscleGroup && form.sets && form.reps
  );

  return (
    <div style={styles.page}>
      {/* Scanline overlay */}
      <div style={styles.scanlines} aria-hidden="true" />

      {/* Corner brackets */}
      <div style={{ ...styles.corner, top: 16, left: 16 }}>
        <div style={{ ...styles.cornerBar, width: 32, height: 2 }} />
        <div style={{ ...styles.cornerBar, width: 2, height: 32 }} />
      </div>
      <div style={{ ...styles.corner, top: 16, right: 16, alignItems: "flex-end" }}>
        <div style={{ ...styles.cornerBar, width: 32, height: 2 }} />
        <div style={{ ...styles.cornerBar, width: 2, height: 32 }} />
      </div>
      <div style={{ ...styles.corner, bottom: 16, left: 16, justifyContent: "flex-end" }}>
        <div style={{ ...styles.cornerBar, width: 32, height: 2 }} />
        <div style={{ ...styles.cornerBar, width: 2, height: 32 }} />
      </div>
              <div style={{ ...styles.corner, bottom: 16, right: 16, alignItems: "flex-end", justifyContent: "flex-end" }}>
        <div style={{ ...styles.cornerBar, width: 32, height: 2 }} />
        <div style={{ ...styles.cornerBar, width: 2, height: 32 }} />
      </div>

      <div style={styles.container}>
        {/* ── PAGE HEADER ── */}
        <header style={styles.header}>
          <div style={styles.headerTopRow}>
            <div style={styles.headerLeft}>
              <div style={styles.missionBadge}>
                <Crosshair size={12} color="#f97316" strokeWidth={2.5} />
                <span style={styles.missionText}>MISSION ACTIVE</span>
              </div>
              <h1 style={styles.pageTitle}>
                DEPLOYMENT{" "}
                <span style={styles.titleSlash}>//</span>{" "}
                <span style={styles.titleAccent}>LOG OPERATION</span>
              </h1>
              <p style={styles.subtitle}>
                RECORD TACTICAL EXERCISE DATA · EARN COMBAT XP
              </p>
            </div>
            <div style={styles.headerRight}>
              <div style={styles.statCard}>
                <span style={styles.statLabel}>SESSION</span>
                <span style={styles.statValue}>#0042</span>
              </div>
              <div style={styles.statCard}>
                <BarChart2 size={14} color="#3b82f6" />
                <span style={styles.statLabel}>STREAK</span>
                <span style={styles.statValue} data-blue>7d</span>
              </div>
            </div>
          </div>

          <div style={styles.divider}>
            <div style={styles.dividerOrange} />
            <div style={styles.dividerBlue} />
          </div>
        </header>

        {/* ── MAIN GRID ── */}
        <div style={styles.grid}>
          {/* LEFT: FORM */}
          <main style={styles.formPanel}>
            <div style={styles.panelHeader}>
              <Target size={16} color="#f97316" />
              <span style={styles.panelTitle}>OPERATION PARAMETERS</span>
              <div style={styles.panelDot} />
            </div>

            <form onSubmit={handleSubmit} style={styles.form}>
              {/* Exercise Name */}
              <div style={styles.field}>
                <label style={styles.label} htmlFor="exerciseName">
                  <Activity size={11} color="#f97316" />
                  EXERCISE DESIGNATION
                </label>
                <input
                  id="exerciseName"
                  name="exerciseName"
                  type="text"
                  placeholder="e.g. BENCH PRESS, SQUAT..."
                  value={form.exerciseName}
                  onChange={handleChange}
                  onFocus={() => setFocused("exerciseName")}
                  onBlur={() => setFocused(null)}
                  style={{
                    ...styles.input,
                    ...(focused === "exerciseName" ? styles.inputFocused : {}),
                  }}
                  autoComplete="off"
                />
                {focused === "exerciseName" && <div style={styles.inputGlow} />}
              </div>

              {/* Muscle Group */}
              <div style={styles.field}>
                <label style={styles.label} htmlFor="muscleGroup">
                  <Shield size={11} color="#f97316" />
                  TARGET MUSCLE GROUP
                </label>
                <div style={styles.selectWrap}>
                  <select
                    id="muscleGroup"
                    name="muscleGroup"
                    value={form.muscleGroup}
                    onChange={handleChange}
                    onFocus={() => setFocused("muscleGroup")}
                    onBlur={() => setFocused(null)}
                    style={{
                      ...styles.input,
                      ...styles.select,
                      ...(focused === "muscleGroup" ? styles.inputFocused : {}),
                      color: form.muscleGroup ? "#e0e0e0" : "#555",
                    }}
                  >
                    <option value="" disabled>
                      SELECT TARGET...
                    </option>
                    {MUSCLE_GROUPS.map((g) => (
                      <option key={g} value={g}>
                        {g.toUpperCase()}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={14}
                    color="#f97316"
                    style={styles.chevron}
                  />
                </div>
              </div>

              {/* Sets / Reps / Weight row */}
              <div style={styles.triRow}>
                {/* Sets */}
                <div style={styles.field}>
                  <label style={styles.label} htmlFor="sets">
                    SETS
                  </label>
                  <input
                    id="sets"
                    name="sets"
                    type="number"
                    min={1}
                    max={99}
                    placeholder="0"
                    value={form.sets}
                    onChange={handleChange}
                    onFocus={() => setFocused("sets")}
                    onBlur={() => setFocused(null)}
                    style={{
                      ...styles.input,
                      ...styles.numInput,
                      ...(focused === "sets" ? styles.inputFocused : {}),
                    }}
                  />
                </div>

                {/* Reps */}
                <div style={styles.field}>
                  <label style={styles.label} htmlFor="reps">
                    REPS
                  </label>
                  <input
                    id="reps"
                    name="reps"
                    type="number"
                    min={1}
                    max={999}
                    placeholder="0"
                    value={form.reps}
                    onChange={handleChange}
                    onFocus={() => setFocused("reps")}
                    onBlur={() => setFocused(null)}
                    style={{
                      ...styles.input,
                      ...styles.numInput,
                      ...(focused === "reps" ? styles.inputFocused : {}),
                    }}
                  />
                </div>

                {/* Weight */}
                <div style={styles.field}>
                  <label style={styles.label} htmlFor="weight">
                    WEIGHT (KG)
                  </label>
                  <input
                    id="weight"
                    name="weight"
                    type="number"
                    min={0}
                    step={0.5}
                    placeholder="0.0"
                    value={form.weight}
                    onChange={handleChange}
                    onFocus={() => setFocused("weight")}
                    onBlur={() => setFocused(null)}
                    style={{
                      ...styles.input,
                      ...styles.numInput,
                      ...(focused === "weight" ? styles.inputFocused : {}),
                    }}
                  />
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={!isFormValid || isSubmitting}
                style={{
                  ...styles.submitBtn,
                  ...((isFormValid && !isSubmitting) ? styles.submitBtnActive : styles.submitBtnDisabled),
                  ...(submitted ? styles.submitBtnSuccess : {}),
                }}
              >
                {isSubmitting ? (
                  <>
                    <Zap size={20} />
                    DEPLOYING OPERATION...
                  </>
                ) : submitted ? (
                  <>
                    <Zap size={20} />
                    OPERATION LOGGED — XP CLAIMED
                  </>
                ) : (
                  <>
                    <Zap size={20} />
                    LOG OPERATION &amp; CLAIM XP
                    {estimatedXP > 0 && (
                      <span style={styles.xpBadge}>+{estimatedXP} XP</span>
                    )}
                  </>
                )}
              </button>

              {!isFormValid && (
                <div style={styles.warningRow}>
                  <AlertTriangle size={11} color="#f97316" />
                  <span style={styles.warningText}>
                    ALL PARAMETERS REQUIRED TO DEPLOY
                  </span>
                </div>
              )}
            </form>
          </main>

          {/* RIGHT: INTEL PANEL */}
          <aside style={styles.intelPanel}>
            {/* XP Estimator */}
            <div style={styles.intelCard}>
              <div style={styles.panelHeader}>
                <Zap size={14} color="#f97316" />
                <span style={styles.panelTitle}>XP ESTIMATOR</span>
              </div>
              <div style={styles.xpDisplay}>
                <span style={styles.xpNumber}>
                  {estimatedXP > 0 ? `+${estimatedXP}` : "---"}
                </span>
                <span style={styles.xpUnit}>XP</span>
              </div>
              <div style={styles.xpBar}>
                <div
                  style={{
                    ...styles.xpBarFill,
                    width: `${Math.min((estimatedXP / 5000) * 100, 100)}%`,
                  }}
                />
              </div>
              <p style={styles.xpHint}>
                {form.muscleGroup
                  ? `${form.muscleGroup.toUpperCase()} BASE MULTIPLIER: ×${XP_MAP[form.muscleGroup] ?? 100}`
                  : "SELECT A MUSCLE GROUP TO CALCULATE"}
              </p>
            </div>

            {/* Operation Summary */}
            <div style={styles.intelCard}>
              <div style={styles.panelHeader}>
                <Activity size={14} color="#3b82f6" />
                <span style={{ ...styles.panelTitle, color: "#3b82f6" }}>
                  OP SUMMARY
                </span>
              </div>
              <div style={styles.summaryGrid}>
                <SummaryRow label="EXERCISE" value={form.exerciseName || "—"} />
                <SummaryRow label="GROUP" value={form.muscleGroup || "—"} />
                <SummaryRow
                  label="VOLUME"
                  value={
                    form.sets && form.reps
                      ? `${form.sets}×${form.reps}`
                      : "—"
                  }
                  accent
                />
                <SummaryRow
                  label="LOAD"
                  value={form.weight ? `${form.weight} KG` : "—"}
                  accent
                />
              </div>
            </div>

            {/* Status indicator */}
            <div style={styles.statusPanel}>
              <div style={statusDotStyle(isFormValid)} />
              <span style={styles.statusText}>
                {isSubmitting ? "TRANSMITTING DATA..." : isFormValid ? "READY TO DEPLOY" : "AWAITING INPUT"}
              </span>
              <span style={styles.statusCode}>
                {isSubmitting ? "[UPLOADING]" : isFormValid ? "[200 OK]" : "[400 INCOMPLETE]"}
              </span>
            </div>

            {/* Recent ops placeholder */}
            <div style={styles.intelCard}>
              <div style={styles.panelHeader}>
                <Target size={14} color="#555" />
                <span style={{ ...styles.panelTitle, color: "#555" }}>
                  RECENT OPS
                </span>
              </div>
              {["BENCH PRESS", "DEADLIFT", "PULL-UPS"].map((op, i) => (
                <div key={op} style={styles.recentOp}>
                  <span style={styles.recentOpIndex}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span style={styles.recentOpName}>{op}</span>
                  <span style={styles.recentOpXp}>+{(i + 1) * 420} XP</span>
                </div>
              ))}
            </div>
          </aside>
        </div>
      </div>

      {/* Success flash overlay */}
      {submitted && <div style={styles.flashOverlay} aria-hidden="true" />}

      <style>{globalStyles}</style>
    </div>
  );
}

function SummaryRow({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div style={summaryRowStyle}>
      <span style={summaryLabelStyle}>{label}</span>
      <span
        style={{
          ...summaryValueStyle,
          color: accent ? "#f97316" : "#c0c0c0",
        }}
      >
        {value}
      </span>
    </div>
  );
}

// ─── STYLES ────────────────────────────────────────────────────────────────

const summaryRowStyle: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  padding: "6px 0",
  borderBottom: "1px solid #1e2022",
};
const summaryLabelStyle: React.CSSProperties = {
  fontFamily: "'Courier New', Courier, monospace",
  fontSize: 10,
  color: "#555",
  letterSpacing: "0.1em",
};
const summaryValueStyle: React.CSSProperties = {
  fontFamily: "'Courier New', Courier, monospace",
  fontSize: 11,
  fontWeight: 700,
  letterSpacing: "0.05em",
  maxWidth: 120,
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
};

const styles: Record<string, React.CSSProperties> = {
  page: {
    position: "relative",
    minHeight: "100vh",
    backgroundColor: "#121212",
    overflowX: "hidden",
    padding: "32px 24px",
    boxSizing: "border-box",
  },
  scanlines: {
    position: "fixed",
    inset: 0,
    pointerEvents: "none",
    zIndex: 999,
    backgroundImage:
      "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.08) 2px, rgba(0,0,0,0.08) 4px)",
  },
  corner: {
    position: "absolute",
    width: 32,
    height: 32,
    display: "flex",
    flexDirection: "column",
    pointerEvents: "none",
    zIndex: 10,
  },
  cornerBar: {
    backgroundColor: "#f97316",
    opacity: 0.7,
    position: "absolute",
  },
  container: {
    maxWidth: 1200,
    margin: "0 auto",
  },

  /* Header */
  header: { marginBottom: 32 },
  headerTopRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    flexWrap: "wrap",
    gap: 16,
  },
  headerLeft: { display: "flex", flexDirection: "column", gap: 8 },
  headerRight: { display: "flex", gap: 12, alignItems: "flex-start" },
  missionBadge: {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(249,115,22,0.1)",
    border: "1px solid rgba(249,115,22,0.3)",
    padding: "3px 10px",
    width: "fit-content",
  },
  missionText: {
    fontFamily: "'Courier New', Courier, monospace",
    fontSize: 10,
    color: "#f97316",
    letterSpacing: "0.15em",
    fontWeight: 700,
  },
  pageTitle: {
    fontFamily: "'Courier New', Courier, monospace",
    fontSize: "clamp(22px, 4vw, 36px)",
    fontWeight: 900,
    color: "#e0e0e0",
    margin: 0,
    letterSpacing: "0.05em",
    lineHeight: 1.1,
  },
  titleSlash: { color: "#3b82f6", margin: "0 6px" },
  titleAccent: { color: "#f97316" },
  subtitle: {
    fontFamily: "'Courier New', Courier, monospace",
    fontSize: 11,
    color: "#555",
    letterSpacing: "0.15em",
    margin: 0,
  },
  statCard: {
    backgroundColor: "#1a1c1f",
    border: "1px solid #2a2c2f",
    padding: "8px 14px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 4,
    minWidth: 64,
  },
  statLabel: {
    fontFamily: "'Courier New', Courier, monospace",
    fontSize: 9,
    color: "#555",
    letterSpacing: "0.12em",
  },
  statValue: {
    fontFamily: "'Courier New', Courier, monospace",
    fontSize: 16,
    fontWeight: 900,
    color: "#f97316",
    letterSpacing: "0.05em",
  },
  divider: {
    marginTop: 20,
    display: "flex",
    gap: 2,
    height: 2,
  },
  dividerOrange: { flex: 2, backgroundColor: "#f97316" },
  dividerBlue: { flex: 1, backgroundColor: "#3b82f6", opacity: 0.6 },

  /* Grid */
  grid: {
    display: "grid",
    gridTemplateColumns: "1fr 320px",
    gap: 20,
    alignItems: "start",
  },

  /* Form Panel */
  formPanel: {
    backgroundColor: "#181a1d",
    border: "1px solid #2a2c2f",
    borderLeft: "3px solid #f97316",
  },
  panelHeader: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    padding: "10px 16px",
    borderBottom: "1px solid #2a2c2f",
    backgroundColor: "#1a1c1f",
  },
  panelTitle: {
    fontFamily: "'Courier New', Courier, monospace",
    fontSize: 11,
    color: "#f97316",
    letterSpacing: "0.15em",
    fontWeight: 700,
    flex: 1,
  },
  panelDot: {
    width: 6,
    height: 6,
    backgroundColor: "#f97316",
    animation: "blink 1.2s step-start infinite",
  },
  form: { padding: 24, display: "flex", flexDirection: "column", gap: 20 },
  field: { display: "flex", flexDirection: "column", gap: 6, position: "relative" },
  label: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    fontFamily: "'Courier New', Courier, monospace",
    fontSize: 10,
    color: "#888",
    letterSpacing: "0.15em",
    fontWeight: 700,
  },
  input: {
    backgroundColor: "#0e1012",
    border: "1px solid #2e3033",
    color: "#e0e0e0",
    fontFamily: "'Courier New', Courier, monospace",
    fontSize: 14,
    padding: "10px 14px",
    outline: "none",
    transition: "border-color 0.1s, box-shadow 0.1s",
    borderRadius: 0,
    width: "100%",
    boxSizing: "border-box",
  },
  inputFocused: {
    borderColor: "#f97316",
    boxShadow: "0 0 0 1px #f97316, 0 0 12px rgba(249,115,22,0.2)",
  },
  inputGlow: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 1,
    background: "linear-gradient(90deg, transparent, #f97316, transparent)",
    pointerEvents: "none",
  },
  select: {
    appearance: "none" as const,
    WebkitAppearance: "none" as const,
    cursor: "pointer",
    paddingRight: 36,
  },
  selectWrap: { position: "relative" },
  chevron: {
    position: "absolute",
    right: 12,
    top: "50%",
    transform: "translateY(-50%)",
    pointerEvents: "none",
  },
  numInput: {
    textAlign: "center" as const,
    fontSize: 20,
    fontWeight: 900,
    letterSpacing: "0.05em",
    padding: "12px 8px",
  },
  triRow: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 },

  /* Submit button */
  submitBtn: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    padding: "18px 24px",
    fontFamily: "'Courier New', Courier, monospace",
    fontSize: 15,
    fontWeight: 900,
    letterSpacing: "0.1em",
    border: "none",
    cursor: "pointer",
    transition: "all 0.15s",
    position: "relative",
    overflow: "hidden",
    marginTop: 4,
    borderRadius: 0,
  },
  submitBtnActive: {
    backgroundColor: "#f97316",
    color: "#0e0e0e",
    boxShadow:
      "0 0 20px rgba(249,115,22,0.5), 0 0 60px rgba(249,115,22,0.2), inset 0 1px 0 rgba(255,255,255,0.15)",
  },
  submitBtnDisabled: {
    backgroundColor: "#1e2022",
    color: "#444",
    cursor: "not-allowed",
    boxShadow: "none",
  },
  submitBtnSuccess: {
    backgroundColor: "#22c55e",
    color: "#0e0e0e",
    boxShadow: "0 0 30px rgba(34,197,94,0.6)",
  },
  xpBadge: {
    backgroundColor: "rgba(0,0,0,0.3)",
    padding: "2px 8px",
    fontSize: 11,
    letterSpacing: "0.08em",
    marginLeft: 4,
  },
  warningRow: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    justifyContent: "center",
  },
  warningText: {
    fontFamily: "'Courier New', Courier, monospace",
    fontSize: 10,
    color: "#555",
    letterSpacing: "0.12em",
  },

  /* Intel panel */
  intelPanel: { display: "flex", flexDirection: "column", gap: 12 },
  intelCard: {
    backgroundColor: "#181a1d",
    border: "1px solid #2a2c2f",
    overflow: "hidden",
  },

  /* XP display */
  xpDisplay: {
    display: "flex",
    alignItems: "baseline",
    gap: 6,
    padding: "16px 16px 8px",
  },
  xpNumber: {
    fontFamily: "'Courier New', Courier, monospace",
    fontSize: 40,
    fontWeight: 900,
    color: "#f97316",
    lineHeight: 1,
    textShadow: "0 0 20px rgba(249,115,22,0.5)",
  },
  xpUnit: {
    fontFamily: "'Courier New', Courier, monospace",
    fontSize: 16,
    color: "#f97316",
    opacity: 0.6,
    fontWeight: 700,
  },
  xpBar: {
    height: 3,
    backgroundColor: "#1e2022",
    margin: "0 16px 8px",
  },
  xpBarFill: {
    height: "100%",
    backgroundColor: "#f97316",
    transition: "width 0.4s ease",
    boxShadow: "0 0 8px #f97316",
  },
  xpHint: {
    fontFamily: "'Courier New', Courier, monospace",
    fontSize: 9,
    color: "#555",
    letterSpacing: "0.12em",
    padding: "0 16px 12px",
    margin: 0,
  },

  /* Summary */
  summaryGrid: { padding: "8px 16px 12px" },

  /* Status */
  statusPanel: {
    backgroundColor: "#0e1012",
    border: "1px solid #2a2c2f",
    padding: "10px 14px",
    display: "flex",
    alignItems: "center",
    gap: 8,
  },
  statusText: {
    fontFamily: "'Courier New', Courier, monospace",
    fontSize: 10,
    color: "#888",
    letterSpacing: "0.12em",
    flex: 1,
  },
  statusCode: {
    fontFamily: "'Courier New', Courier, monospace",
    fontSize: 9,
    color: "#3b82f6",
    letterSpacing: "0.08em",
  },

  /* Recent ops */
  recentOp: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    padding: "7px 16px",
    borderBottom: "1px solid #1a1c1f",
  },
  recentOpIndex: {
    fontFamily: "'Courier New', Courier, monospace",
    fontSize: 9,
    color: "#333",
    letterSpacing: "0.1em",
  },
  recentOpName: {
    fontFamily: "'Courier New', Courier, monospace",
    fontSize: 11,
    color: "#666",
    flex: 1,
    letterSpacing: "0.08em",
  },
  recentOpXp: {
    fontFamily: "'Courier New', Courier, monospace",
    fontSize: 10,
    color: "#f97316",
    opacity: 0.6,
  },

  /* Flash overlay */
  flashOverlay: {
    position: "fixed",
    inset: 0,
    backgroundColor: "rgba(249,115,22,0.04)",
    pointerEvents: "none",
    zIndex: 998,
    animation: "flash 0.3s ease-out forwards",
  },
};

function statusDotStyle(active: boolean): React.CSSProperties {
  return {
    width: 7,
    height: 7,
    borderRadius: "50%",
    backgroundColor: active ? "#22c55e" : "#f97316",
    boxShadow: active ? "0 0 6px #22c55e" : "0 0 6px #f97316",
    animation: "blink 1.2s step-start infinite",
    flexShrink: 0,
  };
}

const globalStyles = `
  /* remove spinners from number inputs */
  input[type="number"]::-webkit-inner-spin-button,
  input[type="number"]::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0; }
  input[type="number"] { -moz-appearance: textfield; }

  select option { background-color: #0e1012; color: #e0e0e0; }

  @keyframes blink {
    0%, 100% { opacity: 1; }
    50%       { opacity: 0; }
  }
  @keyframes flash {
    from { opacity: 1; }
    to   { opacity: 0; }
  }

  /* submit button hover glow */
  button[type="submit"]:not(:disabled):hover {
    filter: brightness(1.1);
    box-shadow: 0 0 32px rgba(249,115,22,0.7), 0 0 80px rgba(249,115,22,0.3) !important;
    transform: translateY(-1px);
  }
  button[type="submit"]:not(:disabled):active {
    transform: translateY(0px);
    filter: brightness(0.95);
  }

  /* input hover */
  input:hover, select:hover { border-color: #3e4044 !important; }

  @media (max-width: 768px) {
    /* stack grid */
  }
`;