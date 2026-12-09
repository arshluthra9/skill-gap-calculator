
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
        window.scrollTo({ top: 0, behavior: "smooth" });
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
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const panelStyle: CSSProperties = {
    border: "1px solid rgba(0,230,160,0.15)",
    borderRadius: 22,
    background:
      "linear-gradient(145deg,rgba(0,230,160,0.045),#111b14 45%,#0b110d)",
    padding: "clamp(18px, 4vw, 34px)",
    boxShadow:
      "0 15px 45px rgba(0,0,0,0.18), inset 0 1px 0 rgba(0,230,160,0.07)",
    minWidth: 0,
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
      <main className="assessment-page">
        {/* PAGE IDENTITY */}
        <div className="assessment-heading">
          <div className="heading-copy">
            <div className="section-label">
              SKILL OS / INTELLIGENCE LAB
            </div>

            <h1 className="main-heading">
              Discover your{" "}
              <span className="gradient-text">potential.</span>
            </h1>

            <p className="intro-text">
              Complete your personal skill assessment. We'll use your
              responses to help identify your strengths and career
              development areas.
            </p>
          </div>

          <div className="diagnostic-card">
            <div className="diagnostic-label">DIAGNOSTIC INDEX</div>

            <div className="diagnostic-number">
              0{step + 1}
              <span> / 06</span>
            </div>

            <div className="progress-bars">
              {stages.map((item, index) => (
                <div
                  key={item.icon}
                  className={`progress-segment ${
                    index <= step ? "filled" : ""
                  }`}
                />
              ))}
            </div>

            <div className="progress-caption">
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
          <div className="tracker-heading">
            <div>
              <div className="section-label">
                YOUR ASSESSMENT PATH
              </div>

              <div className="tracker-current">
                {stage.title}
              </div>
            </div>

            <div className="module-label">
              MODULE {String(step + 1).padStart(2, "0")} OF 06
            </div>
          </div>

          <div className="stage-grid">
            {stages.map((item, index) => {
              const active = index === step;
              const completed = index < step;

              return (
                <div
                  key={item.title}
                  className={`stage-item ${
                    active ? "active" : ""
                  } ${completed ? "completed" : ""}`}
                >
                  <div className="stage-number">
                    {completed ? "✓" : item.icon}
                  </div>

                  <div className="stage-name">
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
          <div className="current-stage-header">
            <div className="current-stage-title">
              <div className="current-stage-number">
                {stage.icon}
              </div>

              <div>
                <div className="section-label small-label">
                  CURRENT MODULE / {String(step + 1).padStart(2, "0")}
                </div>

                <h2 className="stage-heading">
                  {stage.title}
                </h2>
              </div>
            </div>

            <div className="step-label">
              STEP {String(step + 1).padStart(2, "0")} / 06
            </div>
          </div>

          <div className="stage-content">
            <p className="stage-subtitle">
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
                <span className="field-number">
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
                  <small className="error-text">
                    {errors[key]}
                  </small>
                )}
              </label>
            ))}

            {/* SKILL RATINGS */}
            {stage.skills && (
              <div>
                <div className="rating-heading">
                  <div className="section-label">
                    SKILL CALIBRATION
                  </div>

                  <div className="rating-instruction">
                    RATE EACH SKILL FROM 0–5
                  </div>
                </div>

                <div className="rating-help">
                  Rate yourself honestly. There are no right or wrong
                  answers. Your ratings help us understand your current
                  skill level.
                </div>

                {stage.skills.map((skill, index) => {
                  const selected = ratings[skill];
                  const error = errors[`rating:${skill}`];

                  return (
                    <div
                      key={skill}
                      className="skill-rating"
                      style={{
                        borderBottom:
                          index === stage.skills!.length - 1
                            ? "none"
                            : "1px solid rgba(0,230,160,0.1)",
                      }}
                    >
                      <div className="skill-rating-heading">
                        <div className="skill-name">
                          {skill}
                        </div>

                        <div
                          className={`selected-rating ${
                            selected !== undefined ? "selected" : ""
                          }`}
                        >
                          {selected !== undefined
                            ? ratingLabels[selected]
                            : "Not rated yet"}
                        </div>
                      </div>

                      <div className="rating-buttons">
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
                              className={`rating-button ${
                                active ? "rating-active" : ""
                              }`}
                            >
                              {rating}
                            </button>
                          );
                        })}
                      </div>

                      {error && (
                        <small className="error-text">
                          {error}
                        </small>
                      )}
                    </div>
                  );
                })}

                <div className="rating-scale">
                  <span>0 · No experience</span>
                  <span>5 · Strong / can teach</span>
                </div>
              </div>
            )}

            {/* ACTIONS */}
            <div className="action-divider" />

            <div className="assessment-actions">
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
              <div className="status-message" role="status">
                {msg}
              </div>
            )}
          </div>
        </section>

        <div className="assessment-footer-note">
          YOUR ANSWERS HELP BUILD YOUR PERSONAL CAREER ROADMAP
        </div>
      </main>

      <style jsx>{`
        .assessment-page {
          width: 100%;
          max-width: 1050px;
          box-sizing: border-box;
          margin: 35px auto 70px;
          padding: 16px;
          min-width: 0;
        }

        .assessment-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 24px;
          flex-wrap: wrap;
          margin-bottom: 30px;
        }

        .heading-copy {
          flex: 1 1 390px;
          min-width: 0;
        }

        .section-label {
          color: #70f5c2;
          font-size: 10px;
          font-weight: 850;
          letter-spacing: 2px;
          margin-bottom: 13px;
        }

        .main-heading {
          font-size: clamp(30px, 5vw, 45px);
          letter-spacing: -1.8px;
          line-height: 1.12;
          margin: 0 0 12px;
          color: #f2fff7;
        }

        .gradient-text {
          background: linear-gradient(90deg, #00e6a0, #8affc9);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .intro-text {
          color: ${muted};
          font-size: 14px;
          line-height: 1.8;
          max-width: 620px;
          margin: 0;
        }

        .diagnostic-card {
          flex: 0 1 220px;
          min-width: 0;
          box-sizing: border-box;
          padding: 19px;
          border-radius: 17px;
          background: rgba(0, 230, 160, 0.045);
          border: 1px solid rgba(0, 230, 160, 0.17);
          position: relative;
          overflow: hidden;
        }

        .diagnostic-card:before {
          content: "";
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          width: 4px;
          background: ${emerald};
        }

        .diagnostic-label {
          color: #82998b;
          font-size: 9px;
          letter-spacing: 1.5px;
          font-weight: 800;
        }

        .diagnostic-number {
          color: #f0fff6;
          font-size: 27px;
          font-weight: 850;
          margin: 9px 0 13px;
        }

        .diagnostic-number span {
          color: #71877a;
          font-size: 15px;
        }

        .progress-bars {
          display: flex;
          gap: 5px;
        }

        .progress-segment {
          height: 5px;
          flex: 1;
          border-radius: 5px;
          background: rgba(0, 230, 160, 0.14);
        }

        .progress-segment.filled {
          background: ${emerald};
        }

        .progress-caption {
          color: #82998b;
          font-size: 9px;
          margin-top: 11px;
          letter-spacing: 1px;
        }

        .tracker-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
          margin-bottom: 20px;
        }

        .tracker-heading .section-label {
          margin-bottom: 0;
          letter-spacing: 1.6px;
        }

        .tracker-current {
          font-size: 17px;
          font-weight: 750;
          margin-top: 7px;
          color: #f0fff6;
        }

        .module-label {
          font-size: 10px;
          color: #91a69a;
          padding: 9px 12px;
          border: 1px solid rgba(0, 230, 160, 0.15);
          border-radius: 8px;
          letter-spacing: 0.7px;
          white-space: nowrap;
        }

        .stage-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 10px;
        }

        .stage-item {
          min-width: 0;
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 12px;
          border-radius: 12px;
          border: 1px solid rgba(0, 230, 160, 0.09);
          background: rgba(0, 0, 0, 0.1);
          transition: all 0.2s ease;
        }

        .stage-item.active {
          border-color: rgba(0, 230, 160, 0.5);
          background: rgba(0, 230, 160, 0.1);
        }

        .stage-item.completed {
          background: rgba(0, 230, 160, 0.045);
        }

        .stage-number {
          width: 31px;
          height: 31px;
          flex: 0 0 31px;
          display: grid;
          place-items: center;
          border-radius: 9px;
          font-size: 10px;
          font-weight: 900;
          color: #819387;
          background: rgba(0, 230, 160, 0.07);
        }

        .stage-item.active .stage-number,
        .stage-item.completed .stage-number {
          color: #03140c;
          background: linear-gradient(135deg, #00b87d, #00e6a0);
        }

        .stage-name {
          min-width: 0;
          color: #91a69a;
          font-size: 12px;
          line-height: 1.4;
          font-weight: 600;
          overflow-wrap: normal;
          word-break: normal;
        }

        .stage-item.active .stage-name {
          color: #70f5c2;
          font-weight: 800;
        }

        .current-stage-header {
          padding: 25px clamp(20px, 4vw, 34px);
          background: linear-gradient(
            100deg,
            rgba(0, 230, 160, 0.09),
            rgba(0, 230, 160, 0.015) 75%
          );
          border-bottom: 1px solid rgba(0, 230, 160, 0.13);
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          flex-wrap: wrap;
        }

        .current-stage-title {
          display: flex;
          align-items: center;
          gap: 15px;
          min-width: 0;
        }

        .current-stage-number {
          width: 52px;
          height: 52px;
          flex: 0 0 52px;
          display: grid;
          place-items: center;
          border-radius: 15px;
          background: linear-gradient(135deg, #00b87d, #00e6a0);
          color: #03140c;
          font-size: 16px;
          font-weight: 900;
        }

        .small-label {
          font-size: 9px;
          letter-spacing: 1.7px;
          margin-bottom: 6px;
        }

        .stage-heading {
          margin: 0;
          font-size: clamp(21px, 3vw, 28px);
          letter-spacing: -0.7px;
          color: #f2fff7;
        }

        .step-label {
          color: #70f5c2;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1px;
          border: 1px solid rgba(0, 230, 160, 0.2);
          padding: 9px 12px;
          border-radius: 9px;
          background: rgba(0, 230, 160, 0.05);
          white-space: nowrap;
        }

        .stage-content {
          padding: 25px clamp(20px, 4vw, 34px) 30px;
          min-width: 0;
        }

        .stage-subtitle {
          color: ${muted};
          font-size: 13px;
          line-height: 1.7;
          margin: 0 0 25px;
          padding-left: 13px;
          border-left: 2px solid rgba(0, 230, 160, 0.4);
        }

        .field-number {
          color: #82998b;
          font-size: 9px;
          letter-spacing: 1px;
          margin-right: 8px;
        }

        .error-text {
          display: block;
          color: #ff8295;
          margin-top: 8px;
          font-weight: 500;
        }

        .rating-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
          margin-bottom: 14px;
        }

        .rating-heading .section-label {
          margin-bottom: 0;
          letter-spacing: 1.5px;
        }

        .rating-instruction {
          color: #82998b;
          font-size: 10px;
        }

        .rating-help {
          padding: 14px;
          border-radius: 13px;
          background: rgba(0, 230, 160, 0.055);
          border: 1px solid rgba(0, 230, 160, 0.14);
          margin-bottom: 20px;
          color: #a8c9b7;
          font-size: 12px;
          line-height: 1.7;
        }

        .skill-rating {
          padding: 18px 0;
        }

        .skill-rating-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
          margin-bottom: 13px;
        }

        .skill-name {
          font-size: 14px;
          font-weight: 700;
          color: #e5f5eb;
        }

        .selected-rating {
          font-size: 11px;
          color: #82958a;
        }

        .selected-rating.selected {
          color: #70f5c2;
        }

        .rating-buttons {
          display: grid;
          grid-template-columns: repeat(6, minmax(0, 1fr));
          gap: 8px;
        }

        .rating-button {
          min-width: 0;
          min-height: 44px;
          padding: 10px 3px;
          border-radius: 11px;
          border: 1px solid rgba(0, 230, 160, 0.15);
          background: rgba(0, 230, 160, 0.035);
          color: #a1b6a8;
          cursor: pointer;
          font-size: 16px;
          font-weight: 800;
        }

        .rating-button.rating-active {
          border-color: #00e6a0;
          background: linear-gradient(
            135deg,
            rgba(0, 230, 160, 0.2),
            rgba(0, 184, 125, 0.14)
          );
          color: #70f5c2;
          box-shadow: 0 0 15px rgba(0, 230, 160, 0.1);
        }

        .rating-scale {
          display: flex;
          justify-content: space-between;
          gap: 8px;
          flex-wrap: wrap;
          margin-top: 13px;
          color: #81958a;
          font-size: 10px;
        }

        .action-divider {
          height: 1px;
          background: rgba(0, 230, 160, 0.13);
          margin: 28px 0 22px;
        }

        .assessment-actions {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
        }

        .status-message {
          margin-top: 20px;
          padding: 13px;
          border-radius: 12px;
          background: rgba(0, 230, 160, 0.06);
          border: 1px solid rgba(0, 230, 160, 0.17);
          color: #a4f5d1;
          font-size: 13px;
          line-height: 1.6;
        }

        .assessment-footer-note {
          text-align: center;
          color: #718579;
          font-size: 10px;
          margin-top: 20px;
          letter-spacing: 0.8px;
        }

        @media (max-width: 600px) {
          .assessment-page {
            margin-top: 18px;
            padding: 10px;
          }

          .assessment-heading {
            gap: 18px;
            margin-bottom: 22px;
          }

          .heading-copy {
            flex-basis: 100%;
          }

          .diagnostic-card {
            flex: 1 1 100%;
            max-width: 100%;
          }

          .stage-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 9px;
          }

          .stage-item {
            padding: 12px 10px;
            gap: 9px;
          }

          .stage-name {
            font-size: 12px;
            line-height: 1.4;
          }

          .current-stage-header {
            padding: 21px 17px;
          }

          .stage-content {
            padding: 22px 17px 25px;
          }

          .assessment-actions {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .assessment-actions button {
            width: 100%;
            min-height: 44px;
            padding-left: 8px;
            padding-right: 8px;
            font-size: 12px;
          }

          .assessment-actions button:last-child {
            grid-column: 1 / -1;
          }

          .rating-buttons {
            gap: 6px;
          }

          .rating-button {
            min-height: 43px;
          }

          .module-label {
            font-size: 9px;
          }
        }

        @media (max-width: 360px) {
          .stage-grid {
            grid-template-columns: 1fr;
          }

          .stage-item {
            padding: 11px 12px;
          }

          .stage-name {
            font-size: 13px;
          }

          .current-stage-number {
            width: 44px;
            height: 44px;
            flex-basis: 44px;
          }

          .rating-buttons {
            gap: 4px;
          }
        }
      `}</style>
    </Frame>
  );
}
