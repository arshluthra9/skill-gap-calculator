

"use client";

import { useEffect, useState, type FormEvent, type CSSProperties } from "react";
import { Frame } from "@/components/Frame";
import { supabase } from "@/lib/supabase";

type Skill = {
  id: string;
  name: string;
};

type Activity = {
  id: string;
  activity: string;
  minutes_spent: number | null;
  completed_at: string;
  skill_id: string | null;
};

const emerald = "#00e6a0";
const mutedGreen = "#9bb9aa";

const panelStyle: CSSProperties = {
  background: "linear-gradient(145deg, #111b15, #0b110e)",
  border: "1px solid rgba(0,230,160,0.13)",
  borderRadius: 20,
  padding: 24,
};

const labelStyle: CSSProperties = {
  display: "block",
  fontSize: 12,
  fontWeight: 700,
  letterSpacing: "0.09em",
  textTransform: "uppercase",
  color: mutedGreen,
  marginBottom: 9,
};

const inputStyle: CSSProperties = {
  width: "100%",
  padding: "14px 15px",
  borderRadius: 12,
  border: "1px solid rgba(0,230,160,0.18)",
  background: "#080e0a",
  color: "#f1fff7",
  outline: "none",
  fontSize: 14,
};

export default function Progress() {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [title, setTitle] = useState("");
  const [minutes, setMinutes] = useState("30");
  const [skillId, setSkillId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  async function loadData() {
    if (!supabase) {
      setMessage("Database is not configured.");
      setLoading(false);
      return;
    }

    const { data: authData } = await supabase.auth.getUser();
    const user = authData.user;

    if (!user) {
      setMessage("Please log in to track your progress.");
      setLoading(false);
      return;
    }

    const [skillResult, activityResult] = await Promise.all([
      supabase.from("skills").select("id, name").order("name"),
      supabase
        .from("progress_entries")
        .select("id, activity, minutes_spent, completed_at, skill_id")
        .eq("student_id", user.id)
        .order("completed_at", { ascending: false }),
    ]);

    if (skillResult.error) {
      setMessage(skillResult.error.message);
    } else {
      setSkills(skillResult.data || []);
    }

    if (activityResult.error) {
      setMessage(activityResult.error.message);
    } else {
      setActivities(activityResult.data || []);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function addActivity(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");

    if (!supabase) return;

    const { data: authData } = await supabase.auth.getUser();

    if (!authData.user) {
      setMessage("Please log in first.");
      return;
    }

    setSaving(true);

    const { error } = await supabase.from("progress_entries").insert({
      student_id: authData.user.id,
      activity: title.trim(),
      minutes_spent: minutes ? Number(minutes) : null,
      skill_id: skillId || null,
      completed_at: new Date().toISOString(),
    });

    setSaving(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    setTitle("");
    setMinutes("30");
    setSkillId("");
    setMessage("Activity added successfully!");
    await loadData();
  }

  const totalMinutes = activities.reduce(
    (sum, item) => sum + (item.minutes_spent || 0),
    0
  );

  const completedActivities = activities.length;

  const trackedSkills = new Set(
    activities.map((a) => a.skill_id).filter(Boolean)
  ).size;

  const latestActivity = activities[0];

  return (
    <Frame>
      <div style={{ display: "grid", gap: 28 }}>

        {/* HERO */}
        <section
          style={{
            ...panelStyle,
            position: "relative",
            overflow: "hidden",
            padding: "34px 28px",
            background:
              "radial-gradient(ellipse at 85% 10%, rgba(0,230,160,0.16), transparent 40%), linear-gradient(130deg, #14251b, #080d0a 72%)",
          }}
        >
          <div
            style={{
              position: "absolute",
              right: -45,
              top: -85,
              width: 250,
              height: 250,
              borderRadius: "50%",
              border: "1px solid rgba(0,230,160,0.15)",
              boxShadow: "0 0 80px rgba(0,230,160,0.09)",
              pointerEvents: "none",
            }}
          />

          <div style={{ position: "relative", maxWidth: 650 }}>
            <div className="eyebrow">SKILL OS / PERFORMANCE MONITOR</div>

            <h1
              style={{
                fontSize: "clamp(30px, 5vw, 48px)",
                lineHeight: 1.08,
                margin: "15px 0",
                letterSpacing: "-0.04em",
              }}
            >
              Every session
              <br />
              <span className="gradient">moves you forward.</span>
            </h1>

            <p
              className="muted"
              style={{ maxWidth: 490, lineHeight: 1.8, fontSize: 15 }}
            >
              Your personal learning activity monitor. Record practice,
              track time invested and see the effort behind your progress.
            </p>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 9,
                marginTop: 23,
                fontSize: 12,
                color: mutedGreen,
              }}
            >
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  background: emerald,
                  boxShadow: "0 0 12px rgba(0,230,160,0.7)",
                }}
              />
              LEARNING ACTIVITY SYSTEM
            </div>
          </div>
        </section>

        {/* METRICS */}
        <section>
          <div className="eyebrow" style={{ marginBottom: 15 }}>
            YOUR PERFORMANCE DATA
          </div>

          <div
            className="grid"
            style={{
              gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
              gap: 14,
            }}
          >
            {[
              {
                label: "Activities logged",
                value: completedActivities.toString(),
                detail: "Total learning sessions",
                icon: "◈",
              },
              {
                label: "Time invested",
                value: `${Math.floor(totalMinutes / 60)}h ${totalMinutes % 60}m`,
                detail: "Total practice time",
                icon: "◷",
              },
              {
                label: "Skills explored",
                value: trackedSkills.toString(),
                detail: "Skills linked to activities",
                icon: "✳",
              },
            ].map((item) => (
              <div
                key={item.label}
                style={{
                  ...panelStyle,
                  padding: 20,
                  background: "linear-gradient(145deg, #142019, #0b110e)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span className="muted" style={{ fontSize: 13 }}>
                    {item.label}
                  </span>
                  <span style={{ color: emerald, fontSize: 21 }}>
                    {item.icon}
                  </span>
                </div>

                <div
                  style={{
                    fontSize: 32,
                    fontWeight: 800,
                    letterSpacing: "-0.04em",
                    marginTop: 16,
                  }}
                >
                  {loading ? "—" : item.value}
                </div>

                <div
                  className="muted"
                  style={{ fontSize: 11, marginTop: 5 }}
                >
                  {item.detail}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ACTIVITY FORM + LATEST ACTIVITY */}
        <section
          className="grid"
          style={{
            gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))",
            gap: 18,
            alignItems: "start",
          }}
        >
          <div style={panelStyle}>
            <div className="eyebrow">NEW ENTRY / 01</div>

            <h2 style={{ fontSize: 23, margin: "10px 0 7px" }}>
              Log a learning session
            </h2>

            <p className="muted" style={{ fontSize: 13, lineHeight: 1.7 }}>
              Record what you practised, how long you spent and which skill
              you worked on.
            </p>

            <form
              onSubmit={addActivity}
              style={{ display: "grid", gap: 17, marginTop: 23 }}
            >
              <div>
                <label style={labelStyle}>Activity name</label>
                <input
                  style={inputStyle}
                  placeholder="e.g. Practised Excel formulas"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div>
                <label style={labelStyle}>Time invested (minutes)</label>
                <input
                  style={inputStyle}
                  type="number"
                  min="1"
                  max="1440"
                  placeholder="30"
                  value={minutes}
                  onChange={(e) => setMinutes(e.target.value)}
                  required
                />
              </div>

              <div>
                <label style={labelStyle}>Related skill</label>
                <select
                  style={inputStyle}
                  value={skillId}
                  onChange={(e) => setSkillId(e.target.value)}
                >
                  <option value="">Select a skill (optional)</option>
                  {skills.map((skill) => (
                    <option key={skill.id} value={skill.id}>
                      {skill.name}
                    </option>
                  ))}
                </select>
              </div>

              <button
                className="btn"
                type="submit"
                disabled={saving}
                style={{
                  width: "100%",
                  padding: 14,
                  marginTop: 3,
                  opacity: saving ? 0.65 : 1,
                }}
              >
                {saving ? "Saving activity..." : "＋  Save learning activity"}
              </button>
            </form>

            {message && (
              <div
                style={{
                  marginTop: 17,
                  padding: "12px 14px",
                  borderRadius: 11,
                  background: message.includes("successfully")
                    ? "rgba(0,230,160,0.08)"
                    : "rgba(255,170,90,0.08)",
                  border: `1px solid ${
                    message.includes("successfully")
                      ? "rgba(0,230,160,0.22)"
                      : "rgba(255,170,90,0.2)"
                  }`,
                  color: message.includes("successfully")
                    ? "#70e8bb"
                    : "#ffc18c",
                  fontSize: 13,
                }}
              >
                {message}
              </div>
            )}
          </div>

          <div style={{ display: "grid", gap: 18 }}>
            <div style={panelStyle}>
              <div className="eyebrow">LATEST TRANSMISSION</div>

              <h2 style={{ fontSize: 21, margin: "10px 0 17px" }}>
                Recent activity
              </h2>

              {loading ? (
                <p className="muted">Loading your latest activity...</p>
              ) : latestActivity ? (
                <>
                  <div
                    style={{
                      padding: 17,
                      borderRadius: 14,
                      background: "rgba(0,230,160,0.06)",
                      border: "1px solid rgba(0,230,160,0.15)",
                    }}
                  >
                    <div
                      style={{
                        fontSize: 11,
                        color: emerald,
                        letterSpacing: "0.08em",
                        textTransform: "uppercase",
                      }}
                    >
                      MOST RECENT SESSION
                    </div>

                    <h3 style={{ margin: "12px 0 8px", fontSize: 17 }}>
                      {latestActivity.activity}
                    </h3>

                    <p className="muted" style={{ fontSize: 12 }}>
                      {latestActivity.minutes_spent || 0} minutes invested
                    </p>

                    <p className="muted" style={{ fontSize: 11, marginTop: 8 }}>
                      {new Date(
                        latestActivity.completed_at
                      ).toLocaleDateString()}
                    </p>
                  </div>

                  <p
                    className="muted"
                    style={{ fontSize: 12, lineHeight: 1.7, marginTop: 15 }}
                  >
                    Consistent practice creates measurable improvement.
                    Keep recording your sessions.
                  </p>
                </>
              ) : (
                <p className="muted" style={{ lineHeight: 1.7 }}>
                  Your activity timeline is waiting. Add your first learning
                  session to get started.
                </p>
              )}
            </div>

            <div
              style={{
                ...panelStyle,
                background:
                  "linear-gradient(135deg, rgba(0,130,85,0.14), #0f1711)",
              }}
            >
              <div className="eyebrow">SYSTEM INSIGHT</div>
              <h3 style={{ fontSize: 18, margin: "10px 0" }}>
                Progress is built through repetition.
              </h3>
              <p className="muted" style={{ fontSize: 13, lineHeight: 1.8 }}>
                Small, consistent learning sessions add up. Track your effort
                instead of waiting for results to appear.
              </p>
            </div>
          </div>
        </section>

        {/* ACTIVITY HISTORY */}
        <section style={panelStyle}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 12,
              marginBottom: 20,
            }}
          >
            <div>
              <div className="eyebrow">PERSONAL ACTIVITY DATABASE</div>
              <h2 style={{ fontSize: 23, margin: "9px 0 0" }}>
                Learning history
              </h2>
            </div>

            <span
              style={{
                fontSize: 11,
                color: "#a8f5d7",
                padding: "7px 11px",
                borderRadius: 30,
                background: "rgba(0,230,160,0.08)",
                border: "1px solid rgba(0,230,160,0.15)",
              }}
            >
              {activities.length} RECORDS
            </span>
          </div>

          {loading ? (
            <p className="muted">Loading your progress history...</p>
          ) : activities.length === 0 ? (
            <div
              style={{
                textAlign: "center",
                padding: "38px 15px",
                border: "1px dashed rgba(0,230,160,0.2)",
                borderRadius: 15,
              }}
            >
              <div style={{ fontSize: 30, marginBottom: 12, color: emerald }}>◷</div>
              <h3 style={{ marginBottom: 8 }}>No activity recorded yet</h3>
              <p className="muted" style={{ fontSize: 13 }}>
                Your learning history will appear here after your first entry.
              </p>
            </div>
          ) : (
            <div style={{ display: "grid", gap: 10 }}>
              {activities.map((item, index) => {
                const skill = skills.find((s) => s.id === item.skill_id);

                return (
                  <div
                    key={item.id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 14,
                      padding: "15px 14px",
                      borderRadius: 13,
                      border: "1px solid rgba(0,230,160,0.11)",
                      background: "rgba(0,230,160,0.025)",
                    }}
                  >
                    <div
                      style={{
                        width: 39,
                        height: 39,
                        flexShrink: 0,
                        display: "grid",
                        placeItems: "center",
                        borderRadius: 12,
                        color: emerald,
                        background: "rgba(0,230,160,0.09)",
                        fontSize: 15,
                        fontWeight: 700,
                      }}
                    >
                      {String(index + 1).padStart(2, "0")}
                    </div>

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <h3
                        style={{
                          fontSize: 14,
                          margin: "0 0 6px",
                          overflowWrap: "anywhere",
                        }}
                      >
                        {item.activity}
                      </h3>

                      <p
                        className="muted"
                        style={{ fontSize: 11, margin: 0 }}
                      >
                        {skill ? `${skill.name}  ·  ` : ""}
                        {new Date(item.completed_at).toLocaleDateString()}
                      </p>
                    </div>

                    <div
                      style={{
                        flexShrink: 0,
                        textAlign: "right",
                        color: "#a8f5d7",
                        fontSize: 12,
                        fontWeight: 700,
                      }}
                    >
                      {item.minutes_spent || 0} min
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* FOOTER ACTION */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 15,
          }}
        >
          <p className="muted" style={{ fontSize: 12 }}>
            Your effort today becomes your capability tomorrow.
          </p>

          <a className="btn" href="/dashboard">
            Return to dashboard →
          </a>
        </div>
      </div>
    </Frame>
  );
}
