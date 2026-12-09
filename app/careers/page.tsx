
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

  const matchedCount = filteredCareers.filter(
    (career) => career.match !== null
  ).length;

  const panelStyle: CSSProperties = {
    background: "rgba(16, 23, 19, 0.88)",
    border: "1px solid rgba(0, 230, 160, 0.13)",
    borderRadius: 18,
    padding: 22,
    minWidth: 0,
    boxShadow: "0 14px 40px rgba(0,0,0,0.18)",
  };

  const eyebrowStyle: CSSProperties = {
    color: "#6caa91",
    fontSize: 10,
    fontWeight: 800,
    letterSpacing: "1.7px",
    textTransform: "uppercase",
  };

  const actionStyle: CSSProperties = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: "11px 15px",
    borderRadius: 10,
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
      <main
        style={{
          maxWidth: 1150,
          margin: "35px auto 70px",
          padding: "16px",
        }}
      >
        {/* CAREER EXPLORER HEADER */}

        <section
          style={{
            position: "relative",
            overflow: "hidden",
            borderRadius: 22,
            border: "1px solid rgba(0,230,160,0.16)",
            background:
              "linear-gradient(115deg,rgba(0,230,160,0.075),rgba(16,23,19,0.95) 52%,rgba(16,23,19,0.98))",
            padding: "clamp(24px,4vw,38px)",
            marginBottom: 22,
          }}
        >
          <div
            style={{
              position: "absolute",
              right: -65,
              top: -100,
              width: 280,
              height: 280,
              border: "1px solid rgba(0,230,160,0.10)",
              borderRadius: "50%",
              boxShadow:
                "0 0 0 35px rgba(0,230,160,0.018), 0 0 0 70px rgba(0,230,160,0.012)",
              pointerEvents: "none",
            }}
          />

          <div
            style={{
              position: "relative",
              zIndex: 1,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-end",
              gap: 20,
              flexWrap: "wrap",
            }}
          >
            <div style={{ maxWidth: 670 }}>
              <div style={eyebrowStyle}>
                SKILL OS / CAREER UNIVERSE
              </div>

              <h1
                style={{
                  fontSize: "clamp(32px,5vw,49px)",
                  letterSpacing: "-2px",
                  lineHeight: 1.08,
                  margin: "14px 0 13px",
                  color: "#f0fff7",
                }}
              >
                Find your next
                <br />
                <span style={{ color: "#00e6a0" }}>
                  direction.
                </span>
              </h1>

              <p
                style={{
                  color: "#91a69a",
                  fontSize: 14,
                  lineHeight: 1.8,
                  maxWidth: 570,
                  margin: 0,
                }}
              >
                Explore career paths, discover the skills behind
                each role and see how your current abilities
                compare.
              </p>
            </div>

            <div
              style={{
                minWidth: 155,
                padding: "14px 17px",
                borderLeft: "2px solid #00e6a0",
                background: "rgba(0,0,0,0.16)",
              }}
            >
              <div style={eyebrowStyle}>CAREER DATABASE</div>

              <div
                style={{
                  color: "#effff6",
                  fontSize: 31,
                  fontWeight: 850,
                  letterSpacing: "-1px",
                  marginTop: 7,
                }}
              >
                {loading ? "—" : careers.length}
              </div>

              <div
                style={{
                  color: "#82998b",
                  fontSize: 10,
                  marginTop: 3,
                }}
              >
                AVAILABLE PATHS
              </div>
            </div>
          </div>
        </section>

        {/* QUICK OVERVIEW */}

        {!loading && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))",
              gap: 12,
              marginBottom: 22,
            }}
          >
            <div
              style={{
                ...panelStyle,
                padding: "17px 19px",
              }}
            >
              <div style={eyebrowStyle}>ASSESSMENT STATUS</div>

              <div
                style={{
                  color: hasAssessment ? "#00e6a0" : "#c0a36c",
                  fontSize: 18,
                  fontWeight: 850,
                  marginTop: 11,
                }}
              >
                {hasAssessment ? "CONNECTED" : "PENDING"}
              </div>

              <p
                className="muted"
                style={{ fontSize: 11, margin: "5px 0 0" }}
              >
                {hasAssessment
                  ? "Personal skill ratings loaded"
                  : "Complete your assessment for matches"}
              </p>
            </div>

            <div
              style={{
                ...panelStyle,
                padding: "17px 19px",
              }}
            >
              <div style={eyebrowStyle}>MATCHED CAREERS</div>

              <div
                style={{
                  color: "#effff6",
                  fontSize: 25,
                  fontWeight: 850,
                  marginTop: 7,
                }}
              >
                {matchedCount}
              </div>

              <p
                className="muted"
                style={{ fontSize: 11, margin: "5px 0 0" }}
              >
                Career paths with calculated matches
              </p>
            </div>

            <div
              style={{
                ...panelStyle,
                padding: "17px 19px",
              }}
            >
              <div style={eyebrowStyle}>CURRENT VIEW</div>

              <div
                style={{
                  color: "#effff6",
                  fontSize: 25,
                  fontWeight: 850,
                  marginTop: 7,
                }}
              >
                {filteredCareers.length}
              </div>

              <p
                className="muted"
                style={{ fontSize: 11, margin: "5px 0 0" }}
              >
                Career paths matching your filters
              </p>
            </div>
          </div>
        )}

        {/* SEARCH AND FILTER */}

        <section
          style={{
            ...panelStyle,
            marginBottom: 28,
            padding: "21px clamp(17px,3vw,25px)",
          }}
        >
          <div style={eyebrowStyle}>EXPLORE THE DATABASE</div>

          <h2
            style={{
              color: "#effff6",
              fontSize: 19,
              margin: "9px 0 16px",
              letterSpacing: "-0.4px",
            }}
          >
            What are you interested in?
          </h2>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit,minmax(210px,1fr))",
              gap: 11,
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
                background: "#080f0b",
                color: "#effff6",
                outline: "none",
                fontSize: 13,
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
                fontSize: 13,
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
              Showing {filteredCareers.length} of {careers.length} paths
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
                fontWeight: 750,
              }}
            >
              Reset filters ↻
            </button>
          </div>
        </section>

        {/* CAREER COLLECTION */}

        {loading ? (
          <div style={panelStyle}>
            <div style={eyebrowStyle}>
              SCANNING CAREER DATABASE
            </div>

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
                alignItems: "flex-end",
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
                    letterSpacing: "-0.7px",
                  }}
                >
                  Explore possibilities
                </h2>
              </div>

              <span
                style={{
                  color: "#9bbba9",
                  fontSize: 10,
                  border: "1px solid rgba(0,230,160,.16)",
                  borderRadius: 8,
                  padding: "8px 11px",
                  letterSpacing: 1,
                }}
              >
                {filteredCareers.length} RESULTS
              </span>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))",
                gap: 15,
              }}
            >
              {filteredCareers.map((career, index) => (
                <article
                  key={career.id}
                  style={{
                    ...panelStyle,
                    padding: 0,
                    overflow: "hidden",
                    background:
                      expanded === career.id
                        ? "rgba(18,34,26,.98)"
                        : "rgba(13,21,16,.94)",
                    borderColor:
                      expanded === career.id
                        ? "rgba(0,230,160,.42)"
                        : "rgba(0,230,160,.14)",
                    transition: "border-color .2s ease",
                  }}
                >
                  {/* CARD TOP STRIP */}

                  <div
                    style={{
                      height: 3,
                      background:
                        expanded === career.id
                          ? "linear-gradient(90deg,#00e6a0,#8affc9)"
                          : "linear-gradient(90deg,rgba(0,230,160,.55),rgba(0,230,160,.05))",
                    }}
                  />

                  <div style={{ padding: "21px 21px 20px" }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 10,
                      }}
                    >
                      <span style={eyebrowStyle}>
                        PATH / {String(index + 1).padStart(2, "0")}
                      </span>

                      <span
                        style={{
                          fontSize: 9,
                          color: "#8cecc1",
                          background: "rgba(0,230,160,.07)",
                          padding: "6px 9px",
                          borderRadius: 7,
                          border: "1px solid rgba(0,230,160,.14)",
                        }}
                      >
                        {career.requirements.length} SKILLS
                      </span>
                    </div>

                    <h2
                      style={{
                        fontSize: 22,
                        color: "#effff6",
                        margin: "22px 0 9px",
                        letterSpacing: "-0.7px",
                        lineHeight: 1.25,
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
                        margin: "0 0 18px",
                      }}
                    >
                      {career.description}
                    </p>

                    {/* MATCH AREA */}

                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 15,
                        padding: "15px 0",
                        borderTop: "1px solid rgba(0,230,160,.12)",
                        borderBottom: "1px solid rgba(0,230,160,.12)",
                      }}
                    >
                      {career.match !== null ? (
                        <>
                          <div
                            style={{
                              width: 65,
                              height: 65,
                              borderRadius: "50%",
                              flexShrink: 0,
                              background: `conic-gradient(#00e6a0 ${career.match}%, rgba(120,145,130,.14) 0)`,
                              display: "grid",
                              placeItems: "center",
                            }}
                          >
                            <div
                              style={{
                                width: 54,
                                height: 54,
                                borderRadius: "50%",
                                background: "#101713",
                                display: "grid",
                                placeItems: "center",
                                color: "#effff6",
                                fontSize: 14,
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

                    {/* SUITABLE DEGREES */}

                    <div style={{ marginTop: 17 }}>
                      <div style={eyebrowStyle}>
                        SUITABLE DEGREES
                      </div>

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
                                borderRadius: 7,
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

                    {/* EXPAND BUTTON */}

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
                            : "rgba(0,230,160,.07)",
                      }}
                    >
                      {expanded === career.id
                        ? "Close skill details ↑"
                        : "Explore skill requirements →"}
                    </button>

                    {/* EXPANDED SKILL DETAILS */}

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

                        {/* DEVELOPMENT OPPORTUNITIES */}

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
                                    borderRadius: 8,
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
                </article>
              ))}
            </div>

            {/* EMPTY STATE */}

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
      </main>
    </Frame>
  );
}
