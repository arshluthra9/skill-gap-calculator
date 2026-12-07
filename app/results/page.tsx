

"use client";

import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { Frame } from "@/components/Frame";
import { supabase } from "@/lib/supabase";

type Career = {
  id: string;
  title: string;
  description: string | null;
  suitable_degrees: string[] | null;
};

type Requirement = {
  career_id: string;
  skill_id: string;
  required_level: number;
  weight: number;
};

type Skill = {
  id: string;
  name: string;
};

type Match = {
  career: Career;
  score: number;
  gaps: string[];
};

export default function Results() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [strong, setStrong] = useState<string[]>([]);
  const [improving, setImproving] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadResults() {
      try {
        if (!supabase) {
          throw new Error("Database connection is not configured.");
        }

        const { data: auth, error: authError } =
          await supabase.auth.getUser();

        if (authError || !auth.user) {
          throw new Error("Please log in to view your results.");
        }

        const { data: assessments, error: assessmentError } =
          await supabase
            .from("assessments")
            .select("answers, status, updated_at")
            .eq("student_id", auth.user.id)
            .eq("status", "completed")
            .order("updated_at", { ascending: false })
            .limit(1);

        if (assessmentError) throw assessmentError;

        if (!assessments || assessments.length === 0) {
          throw new Error(
            "No completed assessment found. Please complete your assessment first."
          );
        }

        const answers = assessments[0].answers || {};
        const ratings = answers.ratings || {};

        if (Object.keys(ratings).length === 0) {
          throw new Error(
            "No skill ratings were found. Please complete the skill-rating stages."
          );
        }

        const [
          { data: careers, error: careerError },
          { data: requirements, error: requirementError },
          { data: skills, error: skillError },
        ] = await Promise.all([
          supabase
            .from("career_roles")
            .select("id, title, description, suitable_degrees"),
          supabase
            .from("career_skill_requirements")
            .select("career_id, skill_id, required_level, weight"),
          supabase.from("skills").select("id, name"),
        ]);

        if (careerError) throw careerError;
        if (requirementError) throw requirementError;
        if (skillError) throw skillError;

        const skillNames = new Map(
          (skills || []).map((skill: Skill) => [skill.id, skill.name])
        );

        const calculated: Match[] = (careers || []).map(
          (career: Career) => {
            const careerRequirements = (requirements || []).filter(
              (item: Requirement) => item.career_id === career.id
            );

            let earned = 0;
            let totalWeight = 0;
            const gaps: string[] = [];

            careerRequirements.forEach((item: Requirement) => {
              const name = skillNames.get(item.skill_id);
              if (!name) return;

              const rating = Math.max(
                0,
                Math.min(5, Number(ratings[name] ?? 0))
              );

              const required = Math.max(
                1,
                Math.min(5, Number(item.required_level))
              );

              const weight = Math.max(0, Number(item.weight) || 0);

              earned += weight * Math.min(rating / required, 1);
              totalWeight += weight;

              if (rating < required) {
                gaps.push(name);
              }
            });

            return {
              career,
              score: totalWeight
                ? Math.round((earned / totalWeight) * 100)
                : 0,
              gaps,
            };
          }
        );

        calculated.sort((a, b) => b.score - a.score);
        setMatches(calculated);

        const allRatings = Object.entries(ratings) as [string, number][];

        setStrong(
          allRatings
            .filter(([, rating]) => Number(rating) >= 4)
            .map(([name]) => name)
        );

        setImproving(
          allRatings
            .filter(([, rating]) => Number(rating) < 4)
            .map(([name]) => name)
        );
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to calculate results."
        );
      } finally {
        setLoading(false);
      }
    }

    loadResults();
  }, []);

  const topMatch = matches[0];

  const panelStyle: CSSProperties = {
    background: "rgba(16,23,19,0.92)",
    border: "1px solid rgba(0,230,160,0.14)",
    borderRadius: 22,
    padding: "clamp(20px, 4vw, 30px)",
    boxShadow: "0 12px 35px rgba(0,0,0,0.16)",
  };

  const headingStyle: CSSProperties = {
    fontSize: 11,
    color: "#7eaa98",
    letterSpacing: 1.8,
    fontWeight: 800,
    marginBottom: 10,
  };

  function renderSkillTags(items: string[], color: string) {
    if (items.length === 0) {
      return (
        <p style={{ color: "#82948b", fontSize: 13, lineHeight: 1.7 }}>
          Nothing to display in this category yet.
        </p>
      );
    }

    return (
      <div style={{ display: "flex", flexWrap: "wrap", gap: 9 }}>
        {items.map((item) => (
          <span
            key={item}
            style={{
              padding: "9px 13px",
              borderRadius: 30,
              background: `${color}12`,
              border: `1px solid ${color}45`,
              color,
              fontSize: 12,
              fontWeight: 650,
            }}
          >
            {item}
          </span>
        ))}
      </div>
    );
  }

  return (
    <Frame>
      <main
        style={{
          maxWidth: 1050,
          margin: "35px auto 70px",
          padding: 16,
        }}
      >
        {/* INTRO */}
        <div style={{ marginBottom: 28 }}>
          <div
            style={{
              color: "#00e6a0",
              fontSize: 11,
              fontWeight: 800,
              letterSpacing: 2,
              marginBottom: 13,
            }}
          >
            SKILL OS / CAREER INTELLIGENCE REPORT
          </div>

          <h1
            style={{
              fontSize: "clamp(30px, 5vw, 45px)",
              letterSpacing: -1.8,
              margin: "0 0 10px",
            }}
          >
            Your next step,{" "}
            <span
              style={{
                background: "linear-gradient(90deg,#00e6a0,#8affc9)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              made clearer.
            </span>
          </h1>

          <p
            style={{
              color: "#9aada3",
              fontSize: 14,
              lineHeight: 1.8,
              maxWidth: 650,
              margin: 0,
            }}
          >
            Your assessment has been translated into a career-focused
            snapshot of your current strengths and development opportunities.
          </p>
        </div>

        {/* LOADING */}
        {loading && (
          <section style={panelStyle}>
            <div
              style={{
                color: "#00e6a0",
                fontSize: 11,
                fontWeight: 800,
                letterSpacing: 1.5,
              }}
            >
              ANALYSING YOUR PROFILE
            </div>

            <h2 style={{ fontSize: 23, marginTop: 14 }}>
              Building your career report...
            </h2>

            <p style={{ color: "#9aada3", fontSize: 13 }}>
              Calculating skill matches and identifying development areas.
            </p>

            <div
              style={{
                height: 6,
                background: "rgba(0,230,160,0.10)",
                borderRadius: 20,
                overflow: "hidden",
                marginTop: 24,
              }}
            >
              <div
                style={{
                  height: "100%",
                  width: "65%",
                  borderRadius: 20,
                  background: "linear-gradient(90deg,#00b87d,#00e6a0)",
                }}
              />
            </div>
          </section>
        )}

        {/* ERROR */}
        {!loading && error && (
          <section style={panelStyle}>
            <div
              style={{
                fontSize: 35,
                marginBottom: 15,
                color: "#ff8b9b",
              }}
            >
              !
            </div>

            <div style={headingStyle}>REPORT UNAVAILABLE</div>

            <h2 style={{ margin: "0 0 10px", fontSize: 23 }}>
              Unable to show your results.
            </h2>

            <p
              style={{
                color: "#a0b0a7",
                fontSize: 13,
                lineHeight: 1.8,
                margin: 0,
              }}
            >
              {error}
            </p>
          </section>
        )}

        {/* RESULTS */}
        {!loading && !error && matches.length === 0 && (
          <section style={panelStyle}>
            <div style={headingStyle}>CAREER ANALYSIS</div>
            <h2>No career matches available yet.</h2>
            <p style={{ color: "#9aada3", fontSize: 13 }}>
              There are currently no career roles configured for comparison.
              Please check back after career roles have been added.
            </p>
          </section>
        )}

        {!loading && !error && topMatch && (
          <>
            {/* TOP CAREER MATCH */}
            <section
              style={{
                position: "relative",
                overflow: "hidden",
                borderRadius: 25,
                padding: "clamp(25px, 5vw, 42px)",
                border: "1px solid rgba(0,230,160,0.25)",
                background:
                  "radial-gradient(circle at 90% 10%,rgba(0,230,160,0.16),transparent 35%),radial-gradient(circle at 5% 100%,rgba(0,184,125,0.12),transparent 40%),linear-gradient(135deg,#14251c,#0a100d 75%)",
                marginBottom: 28,
                boxShadow: "0 20px 55px rgba(0,0,0,0.22)",
              }}
            >
              <div
                style={{
                  color: "#00e6a0",
                  fontSize: 11,
                  fontWeight: 800,
                  letterSpacing: 2,
                  marginBottom: 25,
                }}
              >
                <span style={{ marginRight: 8 }}>✦</span>
                YOUR TOP CAREER MATCH
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 30,
                  flexWrap: "wrap",
                }}
              >
                <div style={{ flex: "1 1 260px" }}>
                  <div
                    style={{
                      color: "#8eaa9c",
                      fontSize: 12,
                      marginBottom: 10,
                    }}
                  >
                    BEST MATCH BASED ON YOUR CURRENT SKILLS
                  </div>

                  <h2
                    style={{
                      fontSize: "clamp(27px, 4vw, 39px)",
                      letterSpacing: -1.2,
                      margin: "0 0 15px",
                    }}
                  >
                    {topMatch.career.title}
                  </h2>

                  <p
                    style={{
                      color: "#b1c5b9",
                      fontSize: 14,
                      lineHeight: 1.8,
                      maxWidth: 530,
                      margin: "0 0 16px",
                    }}
                  >
                    {topMatch.career.description ||
                      "A career option based on your current skill ratings."}
                  </p>

                  <div
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 8,
                      border: "1px solid rgba(0,230,160,0.3)",
                      background: "rgba(0,230,160,0.08)",
                      borderRadius: 30,
                      padding: "8px 13px",
                      color: "#00e6a0",
                      fontSize: 11,
                      fontWeight: 700,
                    }}
                  >
                    <span>✓</span>
                    TOP RANKED CAREER MATCH
                  </div>
                </div>

                <div
                  style={{
                    width: 160,
                    height: 160,
                    flexShrink: 0,
                    borderRadius: "50%",
                    display: "grid",
                    placeItems: "center",
                    background: `conic-gradient(#00e6a0 ${topMatch.score * 3.6}deg,rgba(0,230,160,0.10) 0deg)`,
                    boxShadow: "0 0 35px rgba(0,230,160,0.12)",
                  }}
                >
                  <div
                    style={{
                      width: 137,
                      height: 137,
                      borderRadius: "50%",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      background: "#101b14",
                    }}
                  >
                    <div
                      style={{
                        fontSize: 38,
                        fontWeight: 900,
                        letterSpacing: -2,
                        color: "#00e6a0",
                      }}
                    >
                      {topMatch.score}%
                    </div>

                    <div
                      style={{
                        fontSize: 10,
                        color: "#8eaa9c",
                        letterSpacing: 1,
                      }}
                    >
                      MATCH SCORE
                    </div>
                  </div>
                </div>
              </div>

              <div
                style={{
                  height: 1,
                  background: "rgba(0,230,160,0.13)",
                  margin: "27px 0 18px",
                }}
              />

              <p
                style={{
                  color: "#8eaa9c",
                  fontSize: 11,
                  lineHeight: 1.7,
                  margin: 0,
                }}
              >
                This is an indicative skill-match score, not a guarantee of
                career suitability or employment.
              </p>
            </section>

            {/* CAREER MATCHES */}
            <section style={{ marginBottom: 32 }}>
              <div style={headingStyle}>01 / CAREER COMPATIBILITY</div>

              <h2
                style={{
                  fontSize: 25,
                  letterSpacing: -0.6,
                  margin: "0 0 8px",
                }}
              >
                Your career matches
              </h2>

              <p
                style={{
                  color: "#8eaa9c",
                  fontSize: 13,
                  lineHeight: 1.7,
                  margin: "0 0 18px",
                }}
              >
                Explore how your current skills compare with the requirements
                of different career paths.
              </p>

              <div style={{ display: "grid", gap: 13 }}>
                {matches.map((match, index) => (
                  <article
                    key={match.career.id}
                    style={{
                      ...panelStyle,
                      padding: "22px",
                      border:
                        index === 0
                          ? "1px solid rgba(0,230,160,0.32)"
                          : panelStyle.border,
                    }}
                  >
                    <div
                      style={{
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
                          gap: 13,
                        }}
                      >
                        <div
                          style={{
                            width: 39,
                            height: 39,
                            display: "grid",
                            placeItems: "center",
                            borderRadius: 12,
                            background:
                              index === 0
                                ? "rgba(0,230,160,0.13)"
                                : "rgba(0,230,160,0.06)",
                            color: index === 0 ? "#00e6a0" : "#9ab9a8",
                            fontWeight: 850,
                            fontSize: 13,
                          }}
                        >
                          {String(index + 1).padStart(2, "0")}
                        </div>

                        <div>
                          <h3
                            style={{
                              fontSize: 16,
                              margin: 0,
                              fontWeight: 750,
                            }}
                          >
                            {match.career.title}
                          </h3>

                          {index === 0 && (
                            <div
                              style={{
                                color: "#00e6a0",
                                fontSize: 10,
                                fontWeight: 750,
                                marginTop: 5,
                              }}
                            >
                              HIGHEST MATCH
                            </div>
                          )}
                        </div>
                      </div>

                      <div
                        style={{
                          color: "#00e6a0",
                          fontSize: 22,
                          fontWeight: 850,
                        }}
                      >
                        {match.score}%
                      </div>
                    </div>

                    <div
                      style={{
                        height: 7,
                        background: "rgba(0,230,160,0.10)",
                        borderRadius: 20,
                        overflow: "hidden",
                        margin: "18px 0",
                      }}
                    >
                      <div
                        style={{
                          width: `${match.score}%`,
                          height: "100%",
                          borderRadius: 20,
                          background:
                            "linear-gradient(90deg,#00b87d,#00e6a0)",
                        }}
                      />
                    </div>

                    {match.gaps.length > 0 ? (
                      <div>
                        <div
                          style={{
                            color: "#a5b9ad",
                            fontSize: 11,
                            fontWeight: 700,
                            marginBottom: 10,
                          }}
                        >
                          DEVELOPMENT AREAS
                        </div>

                        {renderSkillTags(match.gaps, "#ffbd78")}
                      </div>
                    ) : (
                      <p
                        style={{
                          color: "#00e6a0",
                          fontSize: 12,
                          margin: 0,
                        }}
                      >
                        ✓ You meet all listed skill requirements.
                      </p>
                    )}
                  </article>
                ))}
              </div>
            </section>

            {/* SKILL PROFILE */}
            <section style={{ marginBottom: 32 }}>
              <div style={headingStyle}>02 / PERSONAL SKILL PROFILE</div>

              <h2
                style={{
                  fontSize: 25,
                  letterSpacing: -0.6,
                  margin: "0 0 8px",
                }}
              >
                Know your strengths.
              </h2>

              <p
                style={{
                  color: "#8eaa9c",
                  fontSize: 13,
                  lineHeight: 1.7,
                  margin: "0 0 18px",
                }}
              >
                Your self-reported skill ratings, grouped by current level.
              </p>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,300px),1fr))",
                  gap: 15,
                }}
              >
                <div style={panelStyle}>
                  <div
                    style={{
                      color: "#00e6a0",
                      fontSize: 11,
                      fontWeight: 800,
                      letterSpacing: 1.4,
                      marginBottom: 13,
                    }}
                  >
                    ✦ STRONG SKILLS
                  </div>

                  <div
                    style={{
                      fontSize: 25,
                      fontWeight: 850,
                      marginBottom: 15,
                    }}
                  >
                    {strong.length}
                    <span
                      style={{
                        color: "#82948b",
                        fontSize: 12,
                        fontWeight: 500,
                        marginLeft: 7,
                      }}
                    >
                      identified
                    </span>
                  </div>

                  {renderSkillTags(strong, "#00e6a0")}

                  <p
                    style={{
                      color: "#82948b",
                      fontSize: 11,
                      margin: "18px 0 0",
                    }}
                  >
                    Ratings of 4 or 5.
                  </p>
                </div>

                <div style={panelStyle}>
                  <div
                    style={{
                      color: "#ffbd78",
                      fontSize: 11,
                      fontWeight: 800,
                      letterSpacing: 1.4,
                      marginBottom: 13,
                    }}
                  >
                    ↗ SKILLS TO IMPROVE
                  </div>

                  <div
                    style={{
                      fontSize: 25,
                      fontWeight: 850,
                      marginBottom: 15,
                    }}
                  >
                    {improving.length}
                    <span
                      style={{
                        color: "#82948b",
                        fontSize: 12,
                        fontWeight: 500,
                        marginLeft: 7,
                      }}
                    >
                      development areas
                    </span>
                  </div>

                  {renderSkillTags(improving, "#ffbd78")}

                  <p
                    style={{
                      color: "#82948b",
                      fontSize: 11,
                      margin: "18px 0 0",
                    }}
                  >
                    Ratings below 4.
                  </p>
                </div>
              </div>
            </section>

            {/* REPORT NOTE */}
            <section
              style={{
                ...panelStyle,
                background: "rgba(0,230,160,0.035)",
              }}
            >
              <div style={headingStyle}>03 / UNDERSTANDING YOUR REPORT</div>

              <h3 style={{ fontSize: 17, margin: "0 0 10px" }}>
                Your results are a starting point, not a limitation.
              </h3>

              <p
                style={{
                  color: "#9aada3",
                  fontSize: 12,
                  lineHeight: 1.9,
                  margin: 0,
                }}
              >
                Scores are calculated from your self-reported ratings and the
                configured career skill requirements. Career matches are
                indicative comparisons, not scientifically validated aptitude
                scores or predictions of employment outcomes. Use the
                development areas to guide your learning priorities.
              </p>
            </section>
          </>
        )}
      </main>
    </Frame>
  );
}
