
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
    borderRadius: 20,
    padding: "clamp(20px, 4vw, 27px)",
    boxShadow: "0 12px 35px rgba(0,0,0,0.16)",
  };

  const headingStyle: CSSProperties = {
    fontSize: 10,
    color: "#7eaa98",
    letterSpacing: 2,
    fontWeight: 800,
    marginBottom: 11,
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
          margin: "35px auto 75px",
          padding: 16,
        }}
      >
        {/* REPORT IDENTITY */}
        <header
          style={{
            borderBottom: "1px solid rgba(0,230,160,0.18)",
            paddingBottom: 23,
            marginBottom: 27,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 12,
              marginBottom: 22,
            }}
          >
            <div
              style={{
                color: "#00e6a0",
                fontSize: 10,
                fontWeight: 850,
                letterSpacing: 2.2,
              }}
            >
              SKILL OS / INTELLIGENCE DIVISION
            </div>

            <div
              style={{
                border: "1px solid rgba(0,230,160,0.2)",
                background: "rgba(0,230,160,0.05)",
                color: "#8eaa9c",
                borderRadius: 7,
                padding: "7px 11px",
                fontSize: 9,
                fontWeight: 750,
                letterSpacing: 1.2,
              }}
            >
              CAREER REPORT / 01
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 18,
            }}
          >
            <div>
              <div
                style={{
                  color: "#81968a",
                  fontSize: 10,
                  letterSpacing: 2,
                  fontWeight: 750,
                  marginBottom: 10,
                }}
              >
                YOUR PERSONAL ANALYSIS
              </div>

              <h1
                style={{
                  fontSize: "clamp(31px, 5vw, 46px)",
                  letterSpacing: -1.9,
                  lineHeight: 1.08,
                  margin: 0,
                }}
              >
                Career{" "}
                <span
                  style={{
                    color: "#00e6a0",
                  }}
                >
                  intelligence.
                </span>
              </h1>
            </div>

            <div
              style={{
                color: "#789184",
                fontSize: 10,
                lineHeight: 1.8,
                letterSpacing: 1,
              }}
            >
              SKILL ANALYSIS
              <br />
              CAREER COMPATIBILITY
              <br />
              DEVELOPMENT PROFILE
            </div>
          </div>

          <p
            style={{
              color: "#9aada3",
              fontSize: 13,
              lineHeight: 1.8,
              maxWidth: 640,
              margin: "17px 0 0",
            }}
          >
            Your assessment, translated into a career-focused report of your
            current strengths, career compatibility and development areas.
          </p>
        </header>

        {/* LOADING */}
        {loading && (
          <section style={panelStyle}>
            <div style={headingStyle}>ANALYSIS IN PROGRESS</div>

            <h2 style={{ fontSize: 23, marginTop: 14 }}>
              Building your career report...
            </h2>

            <p style={{ color: "#9aada3", fontSize: 13 }}>
              Calculating skill matches and identifying development areas.
            </p>

            <div
              style={{
                height: 5,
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
          <section
            style={{
              ...panelStyle,
              borderColor: "rgba(255,139,155,0.3)",
            }}
          >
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

        {/* EMPTY RESULTS */}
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
            {/* TOP MATCH REPORT */}
            <section
              style={{
                position: "relative",
                overflow: "hidden",
                borderRadius: 23,
                border: "1px solid rgba(0,230,160,0.27)",
                background:
                  "linear-gradient(120deg,#14271d 0%,#101a14 55%,#0b110d 100%)",
                marginBottom: 32,
                boxShadow: "0 20px 55px rgba(0,0,0,0.22)",
              }}
            >
              <div
                style={{
                  height: 3,
                  background:
                    "linear-gradient(90deg,#00e6a0,rgba(0,230,160,0.08))",
                }}
              />

              <div style={{ padding: "clamp(23px,5vw,39px)" }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: 12,
                    marginBottom: 28,
                  }}
                >
                  <div style={headingStyle}>
                    <span style={{ color: "#00e6a0" }}>✦ </span>
                    PRIMARY CAREER RECOMMENDATION
                  </div>

                  <span
                    style={{
                      fontSize: 9,
                      color: "#00e6a0",
                      letterSpacing: 1.2,
                      fontWeight: 800,
                      border: "1px solid rgba(0,230,160,0.25)",
                      borderRadius: 6,
                      padding: "7px 10px",
                    }}
                  >
                    RANK 01
                  </span>
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "minmax(0,1fr) auto",
                    alignItems: "center",
                    gap: 25,
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        color: "#8eaa9c",
                        fontSize: 10,
                        letterSpacing: 1.4,
                        marginBottom: 10,
                      }}
                    >
                      BEST MATCH BASED ON YOUR CURRENT SKILLS
                    </div>

                    <h2
                      style={{
                        fontSize: "clamp(26px,4vw,40px)",
                        letterSpacing: -1.3,
                        lineHeight: 1.15,
                        margin: "0 0 14px",
                      }}
                    >
                      {topMatch.career.title}
                    </h2>

                    <p
                      style={{
                        color: "#b1c5b9",
                        fontSize: 13,
                        lineHeight: 1.9,
                        maxWidth: 520,
                        margin: "0 0 18px",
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
                        color: "#00e6a0",
                        fontSize: 10,
                        fontWeight: 800,
                        letterSpacing: 0.8,
                      }}
                    >
                      <span>✓</span>
                      HIGHEST COMPATIBILITY
                    </div>
                  </div>

                  <div
                    style={{
                      width: "clamp(112px,17vw,155px)",
                      height: "clamp(112px,17vw,155px)",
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
                        width: "85%",
                        height: "85%",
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
                          fontSize: "clamp(27px,4vw,37px)",
                          fontWeight: 900,
                          letterSpacing: -2,
                          color: "#00e6a0",
                        }}
                      >
                        {topMatch.score}%
                      </div>

                      <div
                        style={{
                          fontSize: 9,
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
                    background: "rgba(0,230,160,0.14)",
                    margin: "27px 0 17px",
                  }}
                />

                <p
                  style={{
                    color: "#8eaa9c",
                    fontSize: 10,
                    lineHeight: 1.8,
                    margin: 0,
                  }}
                >
                  INDICATIVE SKILL MATCH — NOT A GUARANTEE OF CAREER
                  SUITABILITY OR EMPLOYMENT.
                </p>
              </div>
            </section>

            {/* CAREER RANKINGS */}
            <section style={{ marginBottom: 35 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-end",
                  flexWrap: "wrap",
                  gap: 12,
                  marginBottom: 18,
                }}
              >
                <div>
                  <div style={headingStyle}>01 / COMPATIBILITY INDEX</div>

                  <h2
                    style={{
                      fontSize: 25,
                      letterSpacing: -0.7,
                      margin: 0,
                    }}
                  >
                    Career rankings
                  </h2>
                </div>

                <div
                  style={{
                    color: "#789184",
                    fontSize: 10,
                    letterSpacing: 1,
                  }}
                >
                  {matches.length} CAREER PATHS ANALYSED
                </div>
              </div>

              <div style={{ display: "grid", gap: 12 }}>
                {matches.map((match, index) => (
                  <article
                    key={match.career.id}
                    style={{
                      ...panelStyle,
                      padding: "20px 22px",
                      border:
                        index === 0
                          ? "1px solid rgba(0,230,160,0.32)"
                          : "1px solid rgba(0,230,160,0.10)",
                      background:
                        index === 0
                          ? "linear-gradient(110deg,rgba(0,230,160,0.07),rgba(16,23,19,0.95) 55%)"
                          : "rgba(16,23,19,0.82)",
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
                          gap: 14,
                          minWidth: 0,
                        }}
                      >
                        <div
                          style={{
                            width: 42,
                            height: 42,
                            flexShrink: 0,
                            display: "grid",
                            placeItems: "center",
                            borderRadius: 11,
                            background:
                              index === 0
                                ? "rgba(0,230,160,0.14)"
                                : "rgba(0,230,160,0.055)",
                            border: "1px solid rgba(0,230,160,0.12)",
                            color: index === 0 ? "#00e6a0" : "#8eaa9c",
                            fontWeight: 850,
                            fontSize: 12,
                          }}
                        >
                          {String(index + 1).padStart(2, "0")}
                        </div>

                        <div>
                          <h3
                            style={{
                              fontSize: 15,
                              margin: 0,
                              fontWeight: 750,
                            }}
                          >
                            {match.career.title}
                          </h3>

                          <div
                            style={{
                              color: "#789184",
                              fontSize: 9,
                              letterSpacing: 1,
                              marginTop: 5,
                            }}
                          >
                            {index === 0 ? "TOP MATCH" : "CAREER ALTERNATIVE"}
                          </div>
                        </div>
                      </div>

                      <div
                        style={{
                          color: "#00e6a0",
                          fontSize: 23,
                          fontWeight: 850,
                          letterSpacing: -0.8,
                        }}
                      >
                        {match.score}%
                      </div>
                    </div>

                    <div
                      style={{
                        height: 6,
                        background: "rgba(0,230,160,0.09)",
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
                            "linear-gradient(90deg,#00a970,#00e6a0)",
                          transition: "width 0.5s ease",
                        }}
                      />
                    </div>

                    <div
                      style={{
                        borderTop: "1px solid rgba(0,230,160,0.09)",
                        paddingTop: 14,
                      }}
                    >
                      {match.gaps.length > 0 ? (
                        <>
                          <div
                            style={{
                              color: "#a5b9ad",
                              fontSize: 9,
                              fontWeight: 800,
                              letterSpacing: 1.3,
                              marginBottom: 10,
                            }}
                          >
                            SKILLS TO DEVELOP
                          </div>

                          {renderSkillTags(match.gaps, "#ffbd78")}
                        </>
                      ) : (
                        <p
                          style={{
                            color: "#00e6a0",
                            fontSize: 11,
                            margin: 0,
                          }}
                        >
                          ✓ You meet all listed skill requirements.
                        </p>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* SKILL PROFILE */}
            <section style={{ marginBottom: 35 }}>
              <div style={headingStyle}>02 / PERSONAL SKILL PROFILE</div>

              <h2
                style={{
                  fontSize: 25,
                  letterSpacing: -0.7,
                  margin: "0 0 8px",
                }}
              >
                Your skill landscape.
              </h2>

              <p
                style={{
                  color: "#8eaa9c",
                  fontSize: 12,
                  lineHeight: 1.8,
                  margin: "0 0 19px",
                }}
              >
                A breakdown of your self-reported skills by current rating.
              </p>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))",
                  gap: 14,
                }}
              >
                <div
                  style={{
                    ...panelStyle,
                    borderTop: "2px solid #00e6a0",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: 18,
                    }}
                  >
                    <div style={headingStyle}>STRONG SKILLS</div>
                    <span style={{ color: "#00e6a0", fontSize: 18 }}>✦</span>
                  </div>

                  <div
                    style={{
                      fontSize: 37,
                      fontWeight: 900,
                      letterSpacing: -2,
                      color: "#00e6a0",
                      marginBottom: 16,
                    }}
                  >
                    {strong.length}
                    <span
                      style={{
                        color: "#82948b",
                        fontSize: 11,
                        fontWeight: 500,
                        letterSpacing: 0,
                        marginLeft: 8,
                      }}
                    >
                      IDENTIFIED
                    </span>
                  </div>

                  {renderSkillTags(strong, "#00e6a0")}

                  <p
                    style={{
                      color: "#82948b",
                      fontSize: 10,
                      margin: "19px 0 0",
                    }}
                  >
                    Ratings of 4 or 5.
                  </p>
                </div>

                <div
                  style={{
                    ...panelStyle,
                    borderTop: "2px solid #ffbd78",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: 18,
                    }}
                  >
                    <div style={headingStyle}>SKILLS TO IMPROVE</div>
                    <span style={{ color: "#ffbd78", fontSize: 18 }}>↗</span>
                  </div>

                  <div
                    style={{
                      fontSize: 37,
                      fontWeight: 900,
                      letterSpacing: -2,
                      color: "#ffbd78",
                      marginBottom: 16,
                    }}
                  >
                    {improving.length}
                    <span
                      style={{
                        color: "#82948b",
                        fontSize: 11,
                        fontWeight: 500,
                        letterSpacing: 0,
                        marginLeft: 8,
                      }}
                    >
                      TO DEVELOP
                    </span>
                  </div>

                  {renderSkillTags(improving, "#ffbd78")}

                  <p
                    style={{
                      color: "#82948b",
                      fontSize: 10,
                      margin: "19px 0 0",
                    }}
                  >
                    Ratings below 4.
                  </p>
                </div>
              </div>
            </section>

            {/* REPORT INTERPRETATION */}
            <section
              style={{
                ...panelStyle,
                background:
                  "linear-gradient(110deg,rgba(0,230,160,0.055),rgba(16,23,19,0.92))",
                borderLeft: "3px solid #00b87d",
              }}
            >
              <div style={headingStyle}>03 / REPORT INTERPRETATION</div>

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
