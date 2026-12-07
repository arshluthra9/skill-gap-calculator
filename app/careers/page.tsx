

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
    background: "rgba(16, 23, 19, 0.88)",
    border: "1px solid rgba(0, 230, 160, 0.13)",
    borderRadius: 20,
    padding: 23,
    minWidth: 0,
    boxShadow: "0 14px 40px rgba(0,0,0,0.2)",
  };

  const eyebrowStyle: CSSProperties = {
    color: "#6caa91",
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
    border: "1px solid rgba(0, 230, 160, 0.25)",
    background: "rgba(0, 230, 160, 0.09)",
    color: "#a7f5d8",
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
                color: "#f0fff7",
              }}
            >
              Explore your possibilities
              <span style={{ color: "#00e6a0" }}>.</span>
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
              border: "1px solid rgba(0,230,160,.22)",
              background: "rgba(0,230,160,.07)",
              color: "#85e9bd",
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
                background: "#00e6a0",
                borderRadius: "50%",
                boxShadow: "0 0 10px #00e6a0",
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
                  color: "#effff6",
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
                  color: hasAssessment ? "#00e6a0" : "#c0a36c",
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
                  color: "#effff6",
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
              "radial-gradient(circle at 95% 0%, rgba(0,230,160,.12), transparent 36%), rgba(16,23,19,.9)",
          }}
        >
          <div style={eyebrowStyle}>CAREER DISCOVERY INTERFACE</div>

          <h2
            style={{
              color: "#effff6",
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
                border: "1px solid rgba(0,230,160,.18)",
                background: "rgba(5,11,8,.8)",
                color: "#effff6",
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
                border: "1px solid rgba(0,230,160,.18)",
                background: "#101713",
                color: "#effff6",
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
              color: "#83a895",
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
                color: "#00e6a0",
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
            <h2 style={{ color: "#effff6", marginTop: 15 }}>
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
                <p style={{ color: "#effff6" }}>{message}</p>
                <button className="button" onClick={loadCareers}>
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
                    color: "#effff6",
                    fontSize: 23,
                    margin: "8px 0 0",
                  }}
                >
                  Discover career paths
                </h2>
              </div>

              <span
                style={{
                  color: "#9bbba9",
                  fontSize: 11,
                  border: "1px solid rgba(0,230,160,.16)",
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
                        ? "rgba(18, 34, 26, .98)"
                        : "rgba(16, 23, 19, .88)",
                    borderColor:
                      expanded === career.id
                        ? "rgba(0,230,160,.4)"
                        : "rgba(0,230,160,.13)",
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
                        color: "#8cecc1",
                        background: "rgba(0,230,160,.08)",
                        padding: "6px 9px",
                        borderRadius: 20,
                        border: "1px solid rgba(0,230,160,.16)",
                      }}
                    >
                      {career.requirements.length} SKILLS
                    </span>
                  </div>

                  <h2
                    style={{
                      fontSize: 21,
                      color: "#effff6",
                      margin: "20px 0 9px",
                      letterSpacing: "-.4px",
                    }}
                  >
                    {career.title}
                  </h2>

                  <p
                    style={{
                      color: "#9bb4a5",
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
                      borderTop: "1px solid rgba(0,230,160,.12)",
                      borderBottom: "1px solid rgba(0,230,160,.12)",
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
                            background: `conic-gradient(#00e6a0 ${career.match}%, rgba(120,145,130,.14) 0)`,
                            display: "grid",
                            placeItems: "center",
                          }}
                        >
                          <div
                            style={{
                              width: 52,
                              height: 52,
                              borderRadius: "50%",
                              background: "#101713",
                              display: "grid",
                              placeItems: "center",
                              color: "#effff6",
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
                              color: "#d7f8e7",
                              fontSize: 13,
                              fontWeight: 750,
                            }}
                          >
                            Skill compatibility
                          </div>
                          <div
                            style={{
                              color: "#83a895",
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
                            color: "#c0a36c",
                            fontSize: 13,
                            fontWeight: 750,
                          }}
                        >
                          Match not calculated
                        </div>
                        <div
                          style={{
                            color: "#83a895",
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
                              color: "#b8d6c5",
                              fontSize: 10,
                              padding: "6px 9px",
                              borderRadius: 20,
                              background: "rgba(120,145,130,.09)",
                              border: "1px solid rgba(120,145,130,.14)",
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
                          ? "rgba(0,230,160,.17)"
                          : "rgba(0,230,160,.08)",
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
                        borderTop: "1px solid rgba(0,230,160,.15)",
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
                                  color: "#d7f8e7",
                                  fontSize: 12,
                                }}
                              >
                                {skill.name}
                              </strong>
                              <span
                                style={{
                                  color: "#91b4a0",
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
                                background: "rgba(120,145,130,.14)",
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
                                      ? "#00e6a0"
                                      : "linear-gradient(90deg,#b7a36a,#00b87d)",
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
                                  color: "#d9cba5",
                                  background: "rgba(183,163,106,.10)",
                                  border: "1px solid rgba(183,163,106,.22)",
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
                              color: "#00e6a0",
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
                <div style={{ fontSize: 32, color: "#00b87d" }}>
                  ⌕
                </div>
                <h2 style={{ color: "#effff6", fontSize: 20 }}>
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
