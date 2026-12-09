
"use client";

import { useState, type CSSProperties } from "react";
import { useRouter } from "next/navigation";
import { Frame } from "@/components/Frame";
import { supabase } from "@/lib/supabase";

type Stage = {
  title: string;
  subtitle: string;
  icon: string;
  fields?: [string, string][];
  skills?: string[];
};

const stages: Stage[] = [
  {
    title: "Academic profile",
    subtitle: "Let's start with your educational background.",
    icon: "01",
    fields: [
      ["degree", "Degree (BBA, BCom, BCA, MBA, other)"],
      ["year", "Current year / semester"],
      ["specialisation", "Specialisation"],
    ],
  },
  {
    title: "Career interests",
    subtitle: "Tell us what kind of future interests you.",
    icon: "02",
    fields: [
      ["interests", "Industries or roles you're curious about"],
      ["goal", "Your short-term career goal"],
    ],
  },
  {
    title: "Technical skills",
    subtitle: "Rate your current confidence in these technical abilities.",
    icon: "03",
    skills: [
      "Excel",
      "SQL",
      "Python",
      "Financial accounting",
      "PowerPoint",
      "Data visualisation",
    ],
  },
  {
    title: "People skills",
    subtitle: "Every career needs more than technical knowledge.",
    icon: "04",
    skills: [
      "Communication",
      "Teamwork",
      "Problem solving",
      "Leadership",
      "Time management",
    ],
  },
  {
    title: "Practical experience",
    subtitle: "Your experience matters, even if it comes from small projects.",
    icon: "05",
    fields: [
      [
        "experience",
        "Internships, projects, volunteering or work experience (write None if not applicable)",
      ],
      [
        "certificates",
        "Certificates and training (write None if not applicable)",
      ],
    ],
  },
  {
    title: "Review & goals",
    subtitle: "Set the direction for your personal learning journey.",
    icon: "06",
    fields: [
      ["hours", "Hours available for learning each week"],
      ["notes", "Anything else we should consider (optional)"],
    ],
  },
];

const requiredFields = [
  ["degree", "year", "specialisation"],
  ["interests", "goal"],
  [],
  [],
  ["experience", "certificates"],
  ["hours"],
];

const ratingLabels = [
  "No experience",
  "Beginner",
  "Basic",
  "Intermediate",
  "Advanced",
  "Strong / can teach",
];

export default function Assessment() {
  const router = useRouter();

  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [ratings, setRatings] = useState<Record<string, number>>({});
  const [msg, setMsg] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const stage = stages[step];
  const progress = ((step + 1) / stages.length) * 100;

  const emerald = "#00e6a0";
  const muted = "#91a69a";

  function setAnswer(key: string, value: string) {
    setAnswers((old) => ({ ...old, [key]: value }));
    setErrors((old) => ({ ...old, [key]: "" }));
    setMsg("");
  }

  function validateStage() {
    const newErrors: Record<string, string> = {};

    (requiredFields[step] || []).forEach((key) => {
      if (!answers[key]?.trim()) {
        newErrors[key] = "This field is required.";
      }
    });

    (stage.skills || []).forEach((skill) => {
      if (ratings[skill] === undefined) {
        newErrors[`rating:${skill}`] = "Please select a rating.";
      }
    });

    setErrors(newErrors);

    if (Object.keys(newErrors).length) {
      setMsg("Please complete all required fields before continuing.");
      return false;
    }

    return true;
  }

  async function saveAssessment(
    nextStep: number,
    status: "in_progress" | "completed"
  ) {
    if (!supabase) {
      localStorage.setItem(
        "sgc-assessment",
        JSON.stringify({ answers, ratings, step: nextStep })
      );
      return true;
    }

    const { data: authData, error: authError } =
      await supabase.auth.getUser();

    if (authError || !authData.user) {
      setMsg("Please log in before saving your assessment.");
      return false;
    }

    const payload = {
      student_id: authData.user.id,
      status,
      current_stage: nextStep,
      answers: { ...answers, ratings },
    };

    const { data: existing, error: lookupError } = await supabase
      .from("assessments")
      .select("id")
      .eq("student_id", authData.user.id)
      .limit(1)
      .maybeSingle();

    if (lookupError) {
      setMsg("Unable to check your saved assessment: " + lookupError.message);
      return false;
    }

    const result = existing?.id
      ? await supabase
          .from("assessments")
          .update(payload)
          .eq("id", existing.id)
          .eq("student_id", authData.user.id)
      : await supabase.from("assessments").insert(payload);

    if (result.error) {
      setMsg("Unable to save: " + result.error.message);
      return false;
    }

    return true;
  }

  async function saveProgress() {
    setLoading(true);
    setMsg("");

    try {
      const saved = await saveAssessment(step + 1, "in_progress");

      if (saved) {
        setMsg("Your progress has been saved successfully.");
      }
    } catch {
      setMsg("Something went wrong while saving.");
    } finally {
      setLoading(false);
    }
  }

  async function nextStage() {
    if (!validateStage()) return;

    setLoading(true);
    setMsg("");

    try {
      const next = step + 1;
      const saved = await saveAssessment(next, "in_progress");

      if (saved) {
        setStep(next);
        setErrors({});
        setMsg("");
      }
    } catch {
      setMsg("Unable to save your progress. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function finishAssessment() {
    if (!validateStage()) return;

    setLoading(true);
    setMsg("");

    try {
      const saved = await saveAssessment(6, "completed");

      if (saved) {
        router.push("/results");
        router.refresh();
      }
    } catch {
      setMsg("Unable to submit your assessment. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function previousStage() {
    setStep((old) => Math.max(0, old - 1));
    setErrors({});
    setMsg("");
  }

  const panelStyle: CSSProperties = {
    border: "1px solid rgba(0,230,160,0.15)",
    borderRadius: 22,
    background:
      "linear-gradient(145deg,rgba(0,230,160,0.045),#111b14 45%,#0b110d)",
    padding: "clamp(20px, 4vw, 34px)",
    boxShadow:
      "0 15px 45px rgba(0,0,0,0.18), inset 0 1px 0 rgba(0,230,160,0.07)",
  };

  const labelStyle: CSSProperties = {
    display: "block",
    marginBottom: 10,
    color: "#d5e7dc",
    fontSize: 13,
    fontWeight: 650,
    lineHeight: 1.6,
  };

  const inputStyle: CSSProperties = {
    width: "100%",
    boxSizing: "border-box",
    marginTop: 10,
    padding: "14px 15px",
    borderRadius: 12,
    fontSize: 14,
    lineHeight: 1.6,
    background: "#080f0b",
    border: "1px solid rgba(0,230,160,0.17)",
    color: "#f1fff8",
  };

  return (
    <Frame>
      <main
        style={{
          maxWidth: 1050,
          margin: "35px auto 70px",
          padding: "16px",
        }}
      >
        {/* PAGE IDENTITY */}

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 24,
            flexWrap: "wrap",
            marginBottom: 30,
          }}
        >
          <div style={{ flex: "1 1 390px" }}>
            <div
              style={{
                color: "#70f5c2",
                fontSize: 10,
                fontWeight: 850,
                letterSpacing: 2,
                marginBottom: 13,
              }}
            >
              SKILL OS / INTELLIGENCE LAB
            </div>

            <h1
              style={{
                fontSize: "clamp(30px, 5vw, 45px)",
                letterSpacing: -1.8,
                margin: "0 0 12px",
                color: "#f2fff7",
              }}
            >
              Discover your{" "}
              <span
                style={{
                  background: "linear-gradient(90deg,#00e6a0,#8affc9)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                potential.
              </span>
            </h1>

            <p
              style={{
                color: muted,
                fontSize: 14,
                lineHeight: 1.8,
                maxWidth: 620,
                margin: 0,
              }}
            >
              Complete your personal skill assessment. We'll use your
              responses to help identify your strengths and career
              development areas.
            </p>
          </div>

          {/* COMPACT MODULE IDENTITY */}

          <div
            style={{
              flex: "0 0 180px",
              padding: "17px",
              borderRadius: 15,
              background: "rgba(0,230,160,0.045)",
              border: "1px solid rgba(0,230,160,0.17)",
              position: "relative",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                bottom: 0,
                width: 3,
                background: emerald,
              }}
            />

            <div
              style={{
                color: "#82998b",
                fontSize: 9,
                letterSpacing: 1.5,
                fontWeight: 800,
              }}
            >
              DIAGNOSTIC INDEX
            </div>

            <div
              style={{
                color: "#f0fff6",
                fontSize: 25,
                fontWeight: 850,
                letterSpacing: -1,
                margin: "8px 0 12px",
              }}
            >
              0{step + 1}
              <span style={{ color: "#71877a", fontSize: 15 }}> / 06</span>
            </div>

            <div style={{ display: "flex", gap: 4 }}>
              {stages.map((item, index) => (
                <div
                  key={item.icon}
                  style={{
                    height: 4,
                    flex: 1,
                    borderRadius: 5,
                    background:
                      index <= step
                        ? emerald
                        : "rgba(0,230,160,0.14)",
                    boxShadow:
                      index === step
                        ? "0 0 9px rgba(0,230,160,0.45)"
                        : "none",
                  }}
                />
              ))}
            </div>

            <div
              style={{
                color: "#82998b",
                fontSize: 9,
                marginTop: 10,
                letterSpacing: 1,
              }}
            >
              {Math.round(progress)}% COMPLETE
            </div>
          </div>
        </div>

        {/* SIX-STAGE TRACKER */}

        <section
          style={{
            ...panelStyle,
            marginBottom: 22,
            padding: "22px clamp(15px, 3vw, 28px)",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 12,
              flexWrap: "wrap",
              marginBottom: 20,
            }}
          >
            <div>
              <div
                style={{
                  fontSize: 10,
                  color: "#70f5c2",
                  letterSpacing: 1.6,
                  fontWeight: 850,
                }}
              >
                YOUR ASSESSMENT PATH
              </div>

              <div
                style={{
                  fontSize: 15,
                  fontWeight: 750,
                  marginTop: 5,
                  color: "#f0fff6",
                }}
              >
                {stage.title}
              </div>
            </div>

            <div
              style={{
                fontSize: 10,
                color: "#91a69a",
                padding: "7px 11px",
                border: "1px solid rgba(0,230,160,0.15)",
                borderRadius: 8,
                letterSpacing: 0.7,
              }}
            >
              MODULE {String(step + 1).padStart(2, "0")} OF 06
            </div>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
              gap: 9,
            }}
          >
            {stages.map((item, index) => {
              const active = index === step;
              const completed = index < step;

              return (
                <div
                  key={item.title}
                  style={{
                    minWidth: 0,
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "11px 10px",
                    borderRadius: 11,
                    border: active
                      ? "1px solid rgba(0,230,160,0.5)"
                      : "1px solid rgba(0,230,160,0.09)",
                    background: active
                      ? "rgba(0,230,160,0.10)"
                      : completed
                        ? "rgba(0,230,160,0.045)"
                        : "rgba(0,0,0,0.10)",
                    transition: "all 0.2s ease",
                  }}
                >
                  <div
                    style={{
                      width: 29,
                      height: 29,
                      flexShrink: 0,
                      display: "grid",
                      placeItems: "center",
                      borderRadius: 9,
                      fontSize: 10,
                      fontWeight: 900,
                      color: active || completed ? "#03140c" : "#819387",
                      background:
                        active || completed
                          ? "linear-gradient(135deg,#00b87d,#00e6a0)"
                          : "rgba(0,230,160,0.07)",
                    }}
                  >
                    {completed ? "✓" : item.icon}
                  </div>

                  <div
                    style={{
                      minWidth: 0,
                      fontSize: 10,
                      lineHeight: 1.4,
                      color: active ? "#70f5c2" : "#91a69a",
                      fontWeight: active ? 800 : 550,
                      overflowWrap: "anywhere",
                    }}
                  >
                    {item.title}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* CURRENT STAGE PANEL */}

        <section
          style={{
            ...panelStyle,
            padding: 0,
            overflow: "hidden",
            boxShadow:
              "0 15px 45px rgba(0,0,0,0.2), 0 0 24px rgba(0,230,160,0.035)",
          }}
        >
          {/* DISTINCT STAGE HEADER */}

          <div
            style={{
              padding: "25px clamp(20px, 4vw, 34px)",
              background:
                "linear-gradient(100deg,rgba(0,230,160,0.09),rgba(0,230,160,0.015) 75%)",
              borderBottom: "1px solid rgba(0,230,160,0.13)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 15,
              flexWrap: "wrap",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 15,
              }}
            >
              <div
                style={{
                  width: 52,
                  height: 52,
                  flexShrink: 0,
                  display: "grid",
                  placeItems: "center",
                  borderRadius: 15,
                  background: "linear-gradient(135deg,#00b87d,#00e6a0)",
                  color: "#03140c",
                  fontSize: 16,
                  fontWeight: 900,
                  boxShadow: "0 0 25px rgba(0,230,160,0.15)",
                }}
              >
                {stage.icon}
              </div>

              <div>
                <div
                  style={{
                    color: "#70f5c2",
                    fontSize: 9,
                    fontWeight: 850,
                    letterSpacing: 1.7,
                    marginBottom: 6,
                  }}
                >
                  CURRENT MODULE / {String(step + 1).padStart(2, "0")}
                </div>

                <h2
                  style={{
                    margin: 0,
                    fontSize: "clamp(21px, 3vw, 28px)",
                    letterSpacing: -0.7,
                    color: "#f2fff7",
                  }}
                >
                  {stage.title}
                </h2>
              </div>
            </div>

            <div
              style={{
                color: "#70f5c2",
                fontSize: 10,
                fontWeight: 800,
                letterSpacing: 1,
                border: "1px solid rgba(0,230,160,0.2)",
                padding: "9px 12px",
                borderRadius: 9,
                background: "rgba(0,230,160,0.05)",
              }}
            >
              STEP {String(step + 1).padStart(2, "0")} / 06
            </div>
          </div>

          {/* STAGE CONTENT */}

          <div style={{ padding: "25px clamp(20px, 4vw, 34px) 30px" }}>
            <p
              style={{
                color: muted,
                fontSize: 13,
                lineHeight: 1.7,
                margin: "0 0 25px",
                paddingLeft: 13,
                borderLeft: "2px solid rgba(0,230,160,0.4)",
              }}
            >
              {stage.subtitle}
            </p>

            {/* TEXT FIELDS */}

            {stage.fields?.map(([key, label], index) => (
              <label
                key={key}
                style={{
                  ...labelStyle,
                  display: "block",
                  marginBottom: 23,
                }}
              >
                <span
                  style={{
                    color: "#82998b",
                    fontSize: 9,
                    letterSpacing: 1,
                    marginRight: 8,
                  }}
                >
                  FIELD 0{index + 1}
                </span>

                {label}

                {requiredFields[step].includes(key) && (
                  <span style={{ color: "#ff8295" }}> *</span>
                )}

                <textarea
                  className="field"
                  rows={3}
                  value={answers[key] ?? ""}
                  aria-invalid={!!errors[key]}
                  onChange={(e) => setAnswer(key, e.target.value)}
                  style={{
                    ...inputStyle,
                    borderColor: errors[key]
                      ? "#ff647c"
                      : "rgba(0,230,160,0.17)",
                    resize: "vertical",
                  }}
                />

                {errors[key] && (
                  <small
                    style={{
                      display: "block",
                      color: "#ff8295",
                      marginTop: 7,
                      fontWeight: 500,
                    }}
                  >
                    {errors[key]}
                  </small>
                )}
              </label>
            ))}

            {/* SKILL RATINGS */}

            {stage.skills && (
              <div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 10,
                    flexWrap: "wrap",
                    marginBottom: 14,
                  }}
                >
                  <div
                    style={{
                      color: "#70f5c2",
                      fontSize: 10,
                      letterSpacing: 1.5,
                      fontWeight: 850,
                    }}
                  >
                    SKILL CALIBRATION
                  </div>

                  <div
                    style={{
                      color: "#82998b",
                      fontSize: 10,
                    }}
                  >
                    RATE EACH SKILL FROM 0–5
                  </div>
                </div>

                <div
                  style={{
                    padding: 14,
                    borderRadius: 13,
                    background: "rgba(0,230,160,0.055)",
                    border: "1px solid rgba(0,230,160,0.14)",
                    marginBottom: 20,
                    color: "#a8c9b7",
                    fontSize: 12,
                    lineHeight: 1.7,
                  }}
                >
                  Rate yourself honestly. There are no right or wrong answers.
                  Your ratings help us understand your current skill level.
                </div>

                {stage.skills.map((skill, index) => {
                  const selected = ratings[skill];
                  const error = errors[`rating:${skill}`];

                  return (
                    <div
                      key={skill}
                      style={{
                        padding: "18px 0",
                        borderBottom:
                          index === stage.skills!.length - 1
                            ? "none"
                            : "1px solid rgba(0,230,160,0.1)",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          gap: 10,
                          flexWrap: "wrap",
                          marginBottom: 13,
                        }}
                      >
                        <div
                          style={{
                            fontSize: 14,
                            fontWeight: 700,
                            color: "#e5f5eb",
                          }}
                        >
                          {skill}
                        </div>

                        <div
                          style={{
                            fontSize: 11,
                            color:
                              selected !== undefined ? "#70f5c2" : "#82958a",
                          }}
                        >
                          {selected !== undefined
                            ? ratingLabels[selected]
                            : "Not rated yet"}
                        </div>
                      </div>

                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: "repeat(6, minmax(0, 1fr))",
                          gap: 8,
                        }}
                      >
                        {ratingLabels.map((ratingLabel, rating) => {
                          const active = selected === rating;

                          return (
                            <button
                              key={rating}
                              type="button"
                              aria-label={`${skill}: ${rating}, ${ratingLabel}`}
                              aria-pressed={active}
                              onClick={() => {
                                setRatings((old) => ({
                                  ...old,
                                  [skill]: rating,
                                }));

                                setErrors((old) => ({
                                  ...old,
                                  [`rating:${skill}`]: "",
                                }));

                                setMsg("");
                              }}
                              style={{
                                minWidth: 0,
                                padding: "11px 3px",
                                borderRadius: 11,
                                border: active
                                  ? "1px solid #00e6a0"
                                  : "1px solid rgba(0,230,160,0.15)",
                                background: active
                                  ? "linear-gradient(135deg,rgba(0,230,160,0.2),rgba(0,184,125,0.14))"
                                  : "rgba(0,230,160,0.035)",
                                color: active ? "#70f5c2" : "#a1b6a8",
                                cursor: "pointer",
                                fontSize: 16,
                                fontWeight: 800,
                                boxShadow: active
                                  ? "0 0 15px rgba(0,230,160,0.1)"
                                  : "none",
                                transition: "all 0.15s ease",
                              }}
                            >
                              {rating}
                            </button>
                          );
                        })}
                      </div>

                      {error && (
                        <small
                          style={{
                            display: "block",
                            color: "#ff8295",
                            marginTop: 9,
                          }}
                        >
                          {error}
                        </small>
                      )}
                    </div>
                  );
                })}

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 8,
                    flexWrap: "wrap",
                    marginTop: 13,
                    color: "#81958a",
                    fontSize: 10,
                  }}
                >
                  <span>0 · No experience</span>
                  <span>5 · Strong / can teach</span>
                </div>
              </div>
            )}

            {/* ACTIONS */}

            <div
              style={{
                height: 1,
                background: "rgba(0,230,160,0.13)",
                margin: "28px 0 22px",
              }}
            />

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 12,
                flexWrap: "wrap",
              }}
            >
              <button
                className="btn secondary"
                type="button"
                disabled={step === 0 || loading}
                onClick={previousStage}
              >
                ← Back
              </button>

              <button
                className="btn secondary"
                type="button"
                disabled={loading}
                onClick={saveProgress}
              >
                {loading ? "Saving..." : "Save progress"}
              </button>

              {step < 5 ? (
                <button
                  className="btn"
                  type="button"
                  disabled={loading}
                  onClick={nextStage}
                >
                  {loading ? "Saving..." : "Continue →"}
                </button>
              ) : (
                <button
                  className="btn"
                  type="button"
                  disabled={loading}
                  onClick={finishAssessment}
                >
                  {loading ? "Submitting..." : "Submit assessment →"}
                </button>
              )}
            </div>

            {msg && (
              <div
                role="status"
                style={{
                  marginTop: 20,
                  padding: 13,
                  borderRadius: 12,
                  background: "rgba(0,230,160,0.06)",
                  border: "1px solid rgba(0,230,160,0.17)",
                  color: "#a4f5d1",
                  fontSize: 13,
                  lineHeight: 1.6,
                }}
              >
                {msg}
              </div>
            )}
          </div>
        </section>

        <div
          style={{
            textAlign: "center",
            color: "#718579",
            fontSize: 10,
            marginTop: 20,
            letterSpacing: 0.8,
          }}
        >
          YOUR ANSWERS HELP BUILD YOUR PERSONAL CAREER ROADMAP
        </div>
      </main>
    </Frame>
  );
}
