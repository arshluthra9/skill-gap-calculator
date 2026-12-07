

"use client";

import { useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { Frame } from "@/components/Frame";
import { supabase } from "@/lib/supabase";

type Career = {
  id: string;
  title: string;
  description: string;
  suitable_degrees: string[];
};

type Requirement = {
  career_id: string;
  required_level: number;
  weight: number;
  skills: { name: string } | null;
};

type CareerResult = {
  id: string;
  title: string;
  description: string;
  degrees: string[];
  match: number | null;
  requirements: {
    name: string;
    required: number;
    current: number;
  }[];
  gaps: string[];
};

export default function Careers() {
  const [careers, setCareers] = useState<CareerResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [degree, setDegree] = useState("All degrees");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [hasAssessment, setHasAssessment] = useState(false);

  useEffect(() => {
    loadCareers();
  }, []);

  async function loadCareers() {
    setLoading(true);
    setMessage("");
    setHasAssessment(false);

    if (!supabase) {
      setMessage("Supabase is not configured.");
      setLoading(false);
      return;
    }

    try {
      const { data: userData, error: userError } =
        await supabase.auth.getUser();

      if (userError) throw userError;

      let ratings: Record<string, number> = {};
      let assessmentFound = false;

      if (userData.user) {
        const { data: assessment, error: assessmentError } =
          await supabase
            .from("assessments")
            .select("answers")
            .eq("student_id", userData.user.id)
            .eq("status", "completed")
            .order("updated_at", { ascending: false })
            .limit(1)
            .maybeSingle();

        if (assessmentError) throw assessmentError;

        if (assessment) {
          ratings =
            (assessment.answers as any)?.ratings || {};
          assessmentFound = true;
          setHasAssessment(true);
        }
      }

      const [careerResult, requirementResult] =
        await Promise.all([
          supabase
            .from("career_roles")
            .select("id, title, description, suitable_degrees")
            .order("title"),

          supabase
            .from("career_skill_requirements")
            .select("career_id, required_level, weight, skills(name)"),
        ]);

      if (careerResult.error) throw careerResult.error;
      if (requirementResult.error) throw requirementResult.error;

      const requirements =
        requirementResult.data as unknown as Requirement[];

      const results: CareerResult[] = (
        careerResult.data as Career[]
      ).map((career) => {
        const careerRequirements = requirements.filter(
          (item) => item.career_id === career.id
        );

        let earned = 0;
        let total = 0;

        const skillRequirements = careerRequirements
          .filter((item) => item.skills?.name)
          .map((item) => {
            const name = item.skills!.name;
            const required = Number(item.required_level || 1);
            const current = Number(ratings[name] || 0);
            const weight = Math.max(Number(item.weight || 1), 0);

            earned +=
              Math.min(current / Math.max(required, 1), 1) *
              weight;

            total += weight;

            return { name, required, current };
          });

        const gaps = skillRequirements
          .filter((skill) => skill.current < skill.required)
          .map((skill) => skill.name);

        return {
          id: career.id,
          title: career.title,
          description:
            career.description ||
            "Explore the skills and responsibilities associated with this role.",
          degrees: career.suitable_degrees || [],
          match: assessmentFound
            ? total
              ? Math.round((earned / total) * 100)
              : 0
            : null,
          requirements: skillRequirements,
          gaps,
        };
      });

      setCareers(results);
    } catch (error: unknown) {
      console.error("Career explorer error:", error);

      setMessage(
        error instanceof Error
          ? error.message
          : "Could not load career information."
      );
    }

    setLoading(false);
  }

  const degrees = useMemo(
    () => [
      "All degrees",
      ...Array.from(
        new Set(careers.flatMap((career) => career.degrees))
      ).sort(),
    ],
    [careers]
  );

  const filteredCareers = careers.filter((career) => {
    const term = search.toLowerCase();

    const matchesSearch =
      career.title.toLowerCase().includes(term) ||
      career.description.toLowerCase().includes(term) ||
      career.requirements.some((skill) =>
        skill.name.toLowerCase().includes(term)
      );

    const matchesDegree =
      degree === "All degrees" ||
      career.degrees.some(
        (item) => item.toLowerCase() === degree.toLowerCase()
      );

    return matchesSearch && matchesDegree;
  });

  const panelStyle: CSSProperties = {
    background: "rgba(13, 19, 38, 0.82)",
    border: "1px solid rgba(128, 151, 190, 0.16)",
    borderRadius: 20,
    padding: 23,
    minWidth: 0,
    boxShadow: "0 12px 40px rgba(0,0,0,0.12)",
  };

  const eyebrowStyle: CSSProperties = {
    color: "#819bbb",
    fontSize: 10,
    fontWeight: 800,
    letterSpacing: "2px",
    textTransform: "uppercase",
  };

  const actionStyle: CSSProperties = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: "11px 15px",
    borderRadius: 11,
    border: "1px solid rgba(113, 169, 255, 0.25)",
    background: "rgba(75, 128, 255, 0.10)",
    color: "#dceaff",
    textDecoration: "none",
    fontSize: 12,
    fontWeight: 750,
    cursor: "pointer",
  };

  return (
    <Frame>
      <div style={{ paddingBottom: 32 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 15,
            flexWrap: "wrap",
            marginBottom: 30,
          }}
        >
          <div>
            <div style={eyebrowStyle}>
              SKILL OS / CAREER UNIVERSE
            </div>

            <h1
              style={{
                fontSize: "clamp(30px, 5vw, 46px)",
                letterSpacing: "-1.8px",
                lineHeight: 1.1,
                margin: "12px 0 9px",
              }}
            >
              Explore your possibilities
              <span style={{ color: "#55c8ff" }}>.</span>
            </h1>

            <p className="muted" style={{ maxWidth: 600, margin: 0 }}>
              Discover career paths, compare your skills and find
              the direction worth investing in.
            </p>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 9,
              border: "1px solid rgba(85,200,255,.22)",
              background: "rgba(85,200,255,.07)",
              color: "#82d9ff",
              padding: "10px 14px",
              borderRadius: 30,
              fontSize: 10,
              fontWeight: 800,
              letterSpacing: "1px",
            }}
          >
            <span
              style={{
                width: 7,
                height: 7,
                background: "#55c8ff",
                borderRadius: "50%",
                boxShadow: "0 0 10px #55c8ff",
              }}
            />
            CAREER DATABASE
          </div>
        </div>

        {!loading && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
              gap: 14,
              marginBottom: 20,
            }}
          >
            <div style={panelStyle}>
              <div style={eyebrowStyle}>AVAILABLE CAREER PATHS</div>
              <div
                style={{
                  fontSize: 38,
                  fontWeight: 850,
                  color: "#f0f6ff",
                  marginTop: 13,
                }}
              >
                {careers.length}
              </div>
              <p className="muted" style={{ fontSize: 12, marginBottom: 0 }}>
                Roles in the career database
              </p>
            </div>

            <div style={panelStyle}>
              <div style={eyebrowStyle}>ASSESSMENT CONNECTION</div>
              <div
                style={{
                  fontSize: 27,
                  fontWeight: 850,
                  color: hasAssessment ? "#55d6ad" : "#a18bff",
                  marginTop: 18,
                }}
              >
                {hasAssessment ? "CONNECTED" : "PENDING"}
              </div>
              <p className="muted" style={{ fontSize: 12, marginBottom: 0 }}>
                {hasAssessment
                  ? "Your skill ratings are being used"
                  : "Complete an assessment for personal matches"}
              </p>
            </div>

            <div style={panelStyle}>
              <div style={eyebrowStyle}>MATCHED RESULTS</div>
              <div
                style={{
                  fontSize: 38,
                  fontWeight: 850,
                  color: "#f0f6ff",
                  marginTop: 13,
                }}
              >
                {filteredCareers.filter((career) => career.match !== null).length}
              </div>
              <p className="muted" style={{ fontSize: 12, marginBottom: 0 }}>
                Careers with calculated skill matches
              </p>
            </div>
          </div>
        )}

        <div
          style={{
            ...panelStyle,
            marginBottom: 22,
            background:
              "radial-gradient(circle at 95% 0%, rgba(105,90,255,.14), transparent 35%), rgba(13,19,38,.82)",
          }}
        >
          <div style={eyebrowStyle}>CAREER DISCOVERY INTERFACE</div>

          <h2
            style={{
              color: "#eef5ff",
              fontSize: 19,
              margin: "12px 0 15px",
            }}
          >
            Find your next direction
          </h2>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
              gap: 12,
            }}
          >
            <input
              type="search"
              placeholder="⌕  Search careers or skills..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              style={{
                width: "100%",
                boxSizing: "border-box",
                padding: "14px 15px",
                borderRadius: 11,
                border: "1px solid rgba(128,151,190,.22)",
                background: "rgba(5,10,23,.65)",
                color: "#eef5ff",
                outline: "none",
              }}
            />

            <select
              value={degree}
              onChange={(event) => setDegree(event.target.value)}
              style={{
                width: "100%",
                boxSizing: "border-box",
                padding: "14px 15px",
                borderRadius: 11,
                border: "1px solid rgba(128,151,190,.22)",
                background: "#0b1224",
                color: "#eef5ff",
                outline: "none",
              }}
            >
              {degrees.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 10,
              marginTop: 14,
              color: "#8298b6",
              fontSize: 11,
            }}
          >
            <span>
              Showing {filteredCareers.length} of {careers.length} career paths
            </span>
            <button
              onClick={() => {
                setSearch("");
                setDegree("All degrees");
                setExpanded(null);
              }}
              style={{
                background: "transparent",
                border: "none",
                color: "#82cfff",
                cursor: "pointer",
                fontSize: 11,
                fontWeight: 700,
              }}
            >
              Reset filters ↻
            </button>
          </div>
        </div>

        {loading ? (
          <div style={panelStyle}>
            <div style={eyebrowStyle}>SCANNING CAREER DATABASE</div>
            <h2 style={{ color: "#eaf3ff", marginTop: 15 }}>
              Loading career opportunities...
            </h2>
            <p className="muted">
              Preparing career paths and skill requirements.
            </p>
          </div>
        ) : (
          <>
            {message && (
              <div
                style={{
                  ...panelStyle,
                  marginBottom: 20,
                  borderColor: "rgba(255,160,110,.3)",
                }}
              >
                <div style={eyebrowStyle}>SYSTEM NOTICE</div>
                <p style={{ color: "#eaf3ff" }}>{message}</p>
                <button
                  className="button"
                  onClick={loadCareers}
                >
                  Retry connection ↻
                </button>
              </div>
            )}

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 12,
                marginBottom: 16,
              }}
            >
              <div>
                <div style={eyebrowStyle}>THE CAREER COLLECTION</div>
                <h2
                  style={{
                    color: "#edf5ff",
                    fontSize: 23,
                    margin: "8px 0 0",
                  }}
                >
                  Discover career paths
                </h2>
              </div>

              <span
                style={{
                  color: "#9bb5d5",
                  fontSize: 11,
                  border: "1px solid rgba(128,151,190,.18)",
                  borderRadius: 20,
                  padding: "8px 12px",
                }}
              >
                {filteredCareers.length} RESULTS
              </span>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(270px, 1fr))",
                gap: 16,
              }}
            >
              {filteredCareers.map((career, index) => (
                <div
                  key={career.id}
                  style={{
                    ...panelStyle,
                    padding: 21,
                    background:
                      expanded === career.id
                        ? "rgba(19,27,51,.96)"
                        : "rgba(13,19,38,.82)",
                    borderColor:
                      expanded === career.id
                        ? "rgba(85,200,255,.38)"
                        : "rgba(128,151,190,.16)",
                    transition: "border-color .2s ease",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 10,
                    }}
                  >
                    <span style={eyebrowStyle}>
                      CAREER PATH / {String(index + 1).padStart(2, "0")}
                    </span>

                    <span
                      style={{
                        fontSize: 10,
                        color: "#82cfff",
                        background: "rgba(85,200,255,.09)",
                        padding: "6px 9px",
                        borderRadius: 20,
                        border: "1px solid rgba(85,200,255,.16)",
                      }}
                    >
                      {career.requirements.length} SKILLS
                    </span>
                  </div>

                  <h2
                    style={{
                      fontSize: 21,
                      color: "#edf5ff",
                      margin: "20px 0 9px",
                      letterSpacing: "-.4px",
                    }}
                  >
                    {career.title}
                  </h2>

                  <p
                    style={{
                      color: "#91a5c1",
                      fontSize: 12,
                      lineHeight: 1.8,
                      minHeight: 62,
                    }}
                  >
                    {career.description}
                  </p>

                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 16,
                      padding: "14px 0",
                      borderTop: "1px solid rgba(128,151,190,.13)",
                      borderBottom: "1px solid rgba(128,151,190,.13)",
                    }}
                  >
                    {career.match !== null ? (
                      <>
                        <div
                          style={{
                            width: 62,
                            height: 62,
                            borderRadius: "50%",
                            flexShrink: 0,
                            background: `conic-gradient(#55c8ff ${career.match}%, rgba(120,145,180,.14) 0)`,
                            display: "grid",
                            placeItems: "center",
                          }}
                        >
                          <div
                            style={{
                              width: 52,
                              height: 52,
                              borderRadius: "50%",
                              background: "#111a2e",
                              display: "grid",
                              placeItems: "center",
                              color: "#eff7ff",
                              fontSize: 13,
                              fontWeight: 850,
                            }}
                          >
                            {career.match}%
                          </div>
                        </div>
                        <div>
                          <div
                            style={{
                              color: "#dceaff",
                              fontSize: 13,
                              fontWeight: 750,
                            }}
                          >
                            Skill compatibility
                          </div>
                          <div
                            style={{
                              color: "#839ab9",
                              fontSize: 11,
                              marginTop: 5,
                            }}
                          >
                            Indicative assessment match
                          </div>
                        </div>
                      </>
                    ) : (
                      <div>
                        <div
                          style={{
                            color: "#b6a7ff",
                            fontSize: 13,
                            fontWeight: 750,
                          }}
                        >
                          Match not calculated
                        </div>
                        <div
                          style={{
                            color: "#839ab9",
                            fontSize: 11,
                            marginTop: 5,
                          }}
                        >
                          Complete your assessment first
                        </div>
                      </div>
                    )}
                  </div>

                  <div style={{ marginTop: 17 }}>
                    <div style={eyebrowStyle}>SUITABLE DEGREES</div>
                    <div
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        gap: 7,
                        marginTop: 10,
                      }}
                    >
                      {career.degrees.length ? (
                        career.degrees.map((item) => (
                          <span
                            key={item}
                            style={{
                              color: "#b9c9e1",
                              fontSize: 10,
                              padding: "6px 9px",
                              borderRadius: 20,
                              background: "rgba(120,145,180,.10)",
                              border: "1px solid rgba(120,145,180,.14)",
                            }}
                          >
                            {item}
                          </span>
                        ))
                      ) : (
                        <span className="muted" style={{ fontSize: 11 }}>
                          No degree information listed
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() =>
                      setExpanded(
                        expanded === career.id ? null : career.id
                      )
                    }
                    style={{
                      ...actionStyle,
                      width: "100%",
                      marginTop: 21,
                      background:
                        expanded === career.id
                          ? "rgba(85,200,255,.16)"
                          : "rgba(75,128,255,.10)",
                    }}
                  >
                    {expanded === career.id
                      ? "Close skill intelligence ↑"
                      : "Explore skill requirements →"}
                  </button>

                  {expanded === career.id && (
                    <div
                      style={{
                        marginTop: 22,
                        paddingTop: 20,
                        borderTop: "1px solid rgba(128,151,190,.17)",
                      }}
                    >
                      <div style={eyebrowStyle}>
                        SKILL INTELLIGENCE MAP
                      </div>

                      {career.requirements.length ? (
                        career.requirements.map((skill) => (
                          <div key={skill.name} style={{ marginTop: 17 }}>
                            <div
                              style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                gap: 8,
                              }}
                            >
                              <strong
                                style={{
                                  color: "#dceaff",
                                  fontSize: 12,
                                }}
                              >
                                {skill.name}
                              </strong>
                              <span
                                style={{
                                  color: "#8fa8c8",
                                  fontSize: 10,
                                  whiteSpace: "nowrap",
                                }}
                              >
                                {skill.current}/5 · Required {skill.required}/5
                              </span>
                            </div>

                            <div
                              style={{
                                height: 6,
                                background: "rgba(120,145,180,.14)",
                                borderRadius: 20,
                                overflow: "hidden",
                                marginTop: 9,
                              }}
                            >
                              <div
                                style={{
                                  width: `${Math.min(100, Math.max(0, skill.current * 20))}%`,
                                  height: "100%",
                                  background:
                                    skill.current >= skill.required
                                      ? "#55d6ad"
                                      : "linear-gradient(90deg,#7966ff,#55c8ff)",
                                  borderRadius: 20,
                                }}
                              />
                            </div>
                          </div>
                        ))
                      ) : (
                        <p className="muted" style={{ fontSize: 12 }}>
                          No skill requirements have been mapped to this role yet.
                        </p>
                      )}

                      <div style={{ marginTop: 25 }}>
                        <div style={eyebrowStyle}>
                          DEVELOPMENT OPPORTUNITIES
                        </div>

                        {career.match === null ? (
                          <p className="muted" style={{ fontSize: 12 }}>
                            Complete your assessment to identify your
                            personal skill gaps.
                          </p>
                        ) : career.gaps.length ? (
                          <div
                            style={{
                              display: "flex",
                              flexWrap: "wrap",
                              gap: 8,
                              marginTop: 12,
                            }}
                          >
                            {career.gaps.map((skill) => (
                              <span
                                key={skill}
                                style={{
                                  color: "#d2c7ff",
                                  background: "rgba(137,109,255,.12)",
                                  border: "1px solid rgba(137,109,255,.22)",
                                  borderRadius: 20,
                                  padding: "7px 10px",
                                  fontSize: 11,
                                }}
                              >
                                ↗ {skill}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <p
                            style={{
                              color: "#65d9b0",
                              fontSize: 12,
                              marginTop: 12,
                            }}
                          >
                            ✓ No gaps in the currently mapped skills.
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {filteredCareers.length === 0 && (
              <div
                style={{
                  ...panelStyle,
                  textAlign: "center",
                  padding: 40,
                  marginTop: 15,
                }}
              >
                <div style={{ fontSize: 32, color: "#7e9dca" }}>
                  ⌕
                </div>
                <h2 style={{ color: "#edf5ff", fontSize: 20 }}>
                  No matching career paths
                </h2>
                <p className="muted" style={{ fontSize: 13 }}>
                  Try another keyword or select a different degree.
                </p>
                <button
                  onClick={() => {
                    setSearch("");
                    setDegree("All degrees");
                  }}
                  style={actionStyle}
                >
                  Clear filters
                </button>
              </div>
            )}
          </>
        )}

        <p
          className="muted"
          style={{
            marginTop: 25,
            fontSize: 11,
            lineHeight: 1.8,
          }}
        >
          Career matches are indicative comparisons against the skill
          requirements in our database. They are not guarantees of
          employment or validated career assessments.
        </p>
      </div>
    </Frame>
  );
}
