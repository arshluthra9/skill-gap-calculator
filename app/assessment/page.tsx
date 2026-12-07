
"use client";

import { useState, type CSSProperties, type FormEvent } from "react";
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
    border: "1px solid rgba(130,170,255,0.15)",
    borderRadius: 22,
    background: "rgba(12,18,36,0.88)",
    padding: "clamp(20px, 4vw, 34px)",
  };

  const labelStyle: CSSProperties = {
    display: "block",
    marginBottom: 10,
    color: "#dce8fa",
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
        {/* PAGE INTRO */}
        <div style={{ marginBottom: 28 }}>
          <div
            style={{
              color: "#72d5ff",
              fontSize: 11,
              fontWeight: 800,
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
              margin: "0 0 10px",
            }}
          >
            Discover your{" "}
            <span
              style={{
                background: "linear-gradient(90deg,#61d5ff,#8b83ff)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              potential.
            </span>
          </h1>

          <p
            style={{
              color: "#91a2bf",
              fontSize: 14,
              lineHeight: 1.8,
              maxWidth: 650,
              margin: 0,
            }}
          >
            Complete your personal skill assessment. We'll use your responses
            to help identify your strengths and career development areas.
          </p>
        </div>

        {/* PROGRESS PANEL */}
        <section
          style={{
            ...panelStyle,
            marginBottom: 22,
            padding: "22px clamp(18px, 3vw, 30px)",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 12,
              flexWrap: "wrap",
              marginBottom: 17,
            }}
          >
            <div>
              <div
                style={{
                  fontSize: 11,
                  color: "#8298ba",
                  letterSpacing: 1.5,
                  fontWeight: 700,
                }}
              >
                ASSESSMENT PROGRESS
              </div>

              <div style={{ fontSize: 17, fontWeight: 750, marginTop: 6 }}>
                Stage {step + 1}{" "}
                <span style={{ color: "#7186a6", fontWeight: 400 }}>
                  of 6
                </span>
              </div>
            </div>

            <div
              style={{
                color: "#72d5ff",
                fontSize: 22,
                fontWeight: 850,
              }}
            >
              {Math.round(progress)}%
            </div>
          </div>

          <div
            style={{
              height: 7,
              borderRadius: 20,
              background: "rgba(130,170,255,0.13)",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${progress}%`,
                height: "100%",
                borderRadius: 20,
                background: "linear-gradient(90deg,#55c8ff,#7966ff)",
                boxShadow: "0 0 16px rgba(85,200,255,0.35)",
                transition: "width 0.3s ease",
              }}
            />
          </div>

          {/* STAGE NAVIGATOR */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(6, minmax(0, 1fr))",
              gap: 8,
              marginTop: 23,
            }}
          >
            {stages.map((item, index) => {
              const active = index === step;
              const completed = index < step;

              return (
                <div
                  key={item.title}
                  style={{
                    textAlign: "center",
                    minWidth: 0,
                  }}
                >
                  <div
                    style={{
                      width: 34,
                      height: 34,
                      margin: "0 auto 8px",
                      borderRadius: 11,
                      display: "grid",
                      placeItems: "center",
                      fontSize: 11,
                      fontWeight: 800,
                      color: active || completed ? "#06111f" : "#8193b0",
                      background: active
                        ? "linear-gradient(135deg,#70d9ff,#9c8bff)"
                        : completed
                          ? "#53e6a2"
                          : "rgba(130,170,255,0.1)",
                      border: active
                        ? "1px solid rgba(120,220,255,0.8)"
                        : "1px solid rgba(130,170,255,0.12)",
                    }}
                  >
                    {completed ? "✓" : item.icon}
                  </div>

                  <div
                    style={{
                      fontSize: 10,
                      lineHeight: 1.4,
                      color: active ? "#80d9ff" : "#8293ae",
                      fontWeight: active ? 750 : 500,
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

        {/* CURRENT STAGE */}
        <section style={panelStyle}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 15,
              marginBottom: 28,
            }}
          >
            <div
              style={{
                width: 49,
                height: 49,
                flexShrink: 0,
                display: "grid",
                placeItems: "center",
                borderRadius: 15,
                background: "linear-gradient(135deg,#55c8ff,#7966ff)",
                color: "#07111f",
                fontSize: 15,
                fontWeight: 900,
                boxShadow: "0 0 25px rgba(85,200,255,0.18)",
              }}
            >
              {stage.icon}
            </div>

            <div>
              <div
                style={{
                  color: "#70d5ff",
                  fontSize: 10,
                  fontWeight: 800,
                  letterSpacing: 1.5,
                  marginBottom: 5,
                }}
              >
                STAGE {step + 1} / 06
              </div>

              <h2
                style={{
                  margin: 0,
                  fontSize: "clamp(21px, 3vw, 28px)",
                  letterSpacing: -0.7,
                }}
              >
                {stage.title}
              </h2>
            </div>
          </div>

          <p
            style={{
              color: "#91a2bf",
              fontSize: 13,
              lineHeight: 1.7,
              margin: "-12px 0 26px",
            }}
          >
            {stage.subtitle}
          </p>

          {/* TEXT FIELDS */}
          {stage.fields?.map(([key, label]) => (
            <label
              key={key}
              style={{
                ...labelStyle,
                display: "block",
                marginBottom: 23,
              }}
            >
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
                    : "rgba(130,170,255,0.2)",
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
                  padding: 14,
                  borderRadius: 13,
                  background: "rgba(85,200,255,0.06)",
                  border: "1px solid rgba(85,200,255,0.13)",
                  marginBottom: 20,
                  color: "#a9c4e6",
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
                          : "1px solid rgba(130,170,255,0.12)",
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
                      <div style={{ fontSize: 14, fontWeight: 700 }}>
                        {skill}
                      </div>

                      <div
                        style={{
                          fontSize: 11,
                          color: selected !== undefined ? "#72d5ff" : "#8293ae",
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
                                ? "1px solid #71d5ff"
                                : "1px solid rgba(130,170,255,0.17)",
                              background: active
                                ? "linear-gradient(135deg,rgba(85,200,255,0.24),rgba(121,102,255,0.2))"
                                : "rgba(130,170,255,0.05)",
                              color: active ? "#91e0ff" : "#a1b2cc",
                              cursor: "pointer",
                              fontSize: 16,
                              fontWeight: 800,
                              boxShadow: active
                                ? "0 0 15px rgba(85,200,255,0.1)"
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
                  color: "#8194b2",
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
              background: "rgba(130,170,255,0.13)",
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
                background: "rgba(85,200,255,0.07)",
                border: "1px solid rgba(85,200,255,0.18)",
                color: "#a9ddff",
                fontSize: 13,
                lineHeight: 1.6,
              }}
            >
              {msg}
            </div>
          )}
        </section>

        <div
          style={{
            textAlign: "center",
            color: "#687e9f",
            fontSize: 11,
            marginTop: 20,
          }}
        >
          YOUR ANSWERS HELP BUILD YOUR PERSONAL CAREER ROADMAP
        </div>
      </main>
    </Frame>
  );
}
