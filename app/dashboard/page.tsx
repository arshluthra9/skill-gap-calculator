
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Frame } from "@/components/Frame";
import { supabase } from "@/lib/supabase";

type Skill = {
  name: string;
  rating: number;
};

type DashboardData = {
  assessments: number;
  skills: number;
  roadmapDays: number;
  completedDays: number;
  courses: number;
  career: string;
  careerMatch: number;
  strongSkills: Skill[];
  improvingSkills: Skill[];
};

const initialData: DashboardData = {
  assessments: 0,
  skills: 0,
  roadmapDays: 30,
  completedDays: 0,
  courses: 0,
  career: "Not available yet",
  careerMatch: 0,
  strongSkills: [],
  improvingSkills: [],
};

export default function Dashboard() {
  const [data, setData] = useState(initialData);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    loadDashboard();
  }, []);

  async function loadDashboard() {
    setLoading(true);
    setMessage("");

    if (!supabase) {
      setMessage("Supabase is not configured.");
      setLoading(false);
      return;
    }

    try {
      const { data: userData, error: userError } =
        await supabase.auth.getUser();

      if (userError || !userData.user) {
        setMessage("Please log in to view your student dashboard.");
        setLoading(false);
        return;
      }

      const userId = userData.user.id;

      const [
        assessmentResult,
        skillResult,
        progressResult,
        roadmapResult,
      ] = await Promise.all([
        supabase
          .from("assessments")
          .select("id, answers, status, updated_at")
          .eq("student_id", userId)
          .order("updated_at", { ascending: false }),

        supabase.from("skills").select("id, name"),

        supabase
          .from("progress_entries")
          .select("activity")
          .eq("student_id", userId),

        supabase
          .from("roadmaps")
          .select("id, plan")
          .eq("student_id", userId)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle(),
      ]);

      if (assessmentResult.error) throw assessmentResult.error;
      if (skillResult.error) throw skillResult.error;
      if (progressResult.error) throw progressResult.error;
      if (roadmapResult.error) throw roadmapResult.error;

      const assessments = assessmentResult.data || [];
      const skills = skillResult.data || [];
      const activities = progressResult.data || [];

      const completedAssessments = assessments.filter(
        (item) => item.status === "completed"
      );

      const latestAssessment = completedAssessments[0];

      const ratings: Record<string, number> =
        (latestAssessment?.answers as any)?.ratings || {};

      const strongSkills: Skill[] = [];
      const improvingSkills: Skill[] = [];

      skills.forEach((skill: any) => {
        const rating = Number(ratings[skill.name] || 0);

        if (rating >= 4) {
          strongSkills.push({ name: skill.name, rating });
        } else {
          improvingSkills.push({ name: skill.name, rating });
        }
      });

      const roadmapPlan = roadmapResult.data?.plan as any;
      const roadmapDays = roadmapPlan?.days || [];

      const completedDays = roadmapDays.filter(
        (day: any) => day.completed
      ).length;

      const completedCourses = activities.filter(
        (item: any) =>
          item.activity?.startsWith("Completed course: ")
      ).length;

      let bestCareer = "Complete your assessment";
      let bestMatch = 0;

      if (latestAssessment) {
        const { data: requirements, error: requirementsError } =
          await supabase
            .from("career_skill_requirements")
            .select(
              "required_level, weight, career_roles(title), skills(name)"
            );

        if (requirementsError) throw requirementsError;

        const scores: Record<
          string,
          { earned: number; total: number }
        > = {};

        (requirements as any[] || []).forEach((item) => {
          const title = item.career_roles?.title;
          const skillName = item.skills?.name;

          if (!title || !skillName) return;

          if (!scores[title]) {
            scores[title] = { earned: 0, total: 0 };
          }

          const rating = Number(ratings[skillName] || 0);
          const required = Math.max(
            Number(item.required_level || 1),
            1
          );
          const weight = Math.max(
            Number(item.weight || 1),
            0
          );

          scores[title].earned +=
            Math.min(rating / required, 1) * weight;

          scores[title].total += weight;
        });

        const matches = Object.entries(scores)
          .map(([title, score]) => ({
            title,
            percentage: score.total
              ? Math.round(
                  (score.earned / score.total) * 100
                )
              : 0,
          }))
          .sort((a, b) => b.percentage - a.percentage);

        if (matches.length > 0) {
          bestCareer = matches[0].title;
          bestMatch = matches[0].percentage;
        }
      }

      setData({
        assessments: completedAssessments.length,
        skills: skills.length,
        roadmapDays: roadmapDays.length || 30,
        completedDays,
        courses: completedCourses,
        career: bestCareer,
        careerMatch: bestMatch,
        strongSkills: strongSkills.sort(
          (a, b) => b.rating - a.rating
        ),
        improvingSkills: improvingSkills.sort(
          (a, b) => a.rating - b.rating
        ),
      });
    } catch (error: unknown) {
      console.error("Dashboard error:", error);

      setMessage(
        error instanceof Error
          ? error.message
          : "Could not load your dashboard."
      );
    }

    setLoading(false);
  }

  const stats = [
    { label: "Assessments completed", value: data.assessments, icon: "◈" },
    { label: "Skills tracked", value: data.skills, icon: "⌘" },
    { label: "Roadmap days completed", value: data.completedDays, icon: "↗" },
    { label: "Courses completed", value: data.courses, icon: "▤" },
  ];

  const roadmapProgress = data.roadmapDays
    ? Math.min(
        100,
        Math.round(
          (data.completedDays / data.roadmapDays) * 100
        )
      )
    : 0;

  const panelStyle: React.CSSProperties = {
    background: "rgba(13, 19, 38, 0.78)",
    border: "1px solid rgba(128, 151, 190, 0.16)",
    borderRadius: 20,
    padding: 24,
    minWidth: 0,
    boxShadow: "0 12px 40px rgba(0,0,0,0.12)",
  };

  const eyebrowStyle: React.CSSProperties = {
    color: "#7e9bbd",
    fontSize: 10,
    fontWeight: 800,
    letterSpacing: "2px",
    textTransform: "uppercase",
  };

  const actionStyle: React.CSSProperties = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: "12px 17px",
    borderRadius: 11,
    border: "1px solid rgba(113, 169, 255, 0.24)",
    background: "rgba(75, 128, 255, 0.10)",
    color: "#dceaff",
    textDecoration: "none",
    fontSize: 13,
    fontWeight: 700,
    transition: "all .2s ease",
  };

  function SkillBar({
    skill,
    color,
  }: {
    skill: Skill;
    color: string;
  }) {
    return (
      <div style={{ marginTop: 20 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: 12,
            alignItems: "center",
            marginBottom: 9,
          }}
        >
          <span style={{ color: "#dce7f7", fontSize: 13 }}>
            {skill.name}
          </span>
          <span
            style={{
              color,
              fontSize: 12,
              fontWeight: 800,
              whiteSpace: "nowrap",
            }}
          >
            {skill.rating}/5
          </span>
        </div>

        <div
          style={{
            height: 6,
            borderRadius: 20,
            background: "rgba(120,145,180,.14)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${Math.min(100, Math.max(0, skill.rating * 20))}%`,
              height: "100%",
              borderRadius: 20,
              background: color,
              boxShadow: `0 0 12px ${color}66`,
            }}
          />
        </div>
      </div>
    );
  }

  return (
    <Frame>
      <div style={{ paddingBottom: 30 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 14,
            marginBottom: 30,
          }}
        >
          <div>
            <div style={eyebrowStyle}>
              SKILL OS / PERSONAL WORKSPACE
            </div>
            <h1
              style={{
                fontSize: "clamp(30px, 5vw, 46px)",
                letterSpacing: "-1.8px",
                margin: "12px 0 8px",
                lineHeight: 1.1,
              }}
            >
              Your command center<span style={{ color: "#55c8ff" }}>.</span>
            </h1>
            <p className="muted" style={{ margin: 0, maxWidth: 580 }}>
              Your skills, career direction and learning progress —
              all in one place.
            </p>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 9,
              border: "1px solid rgba(78, 214, 170, .22)",
              background: "rgba(42, 190, 143, .07)",
              padding: "10px 14px",
              borderRadius: 30,
              color: "#7ce5bd",
              fontSize: 11,
              fontWeight: 800,
              letterSpacing: "1px",
            }}
          >
            <span
              style={{
                width: 7,
                height: 7,
                background: "#50e0a9",
                borderRadius: "50%",
                boxShadow: "0 0 10px #50e0a9",
              }}
            />
            SYSTEM ACTIVE
          </div>
        </div>

        {loading ? (
          <div style={panelStyle}>
            <div style={eyebrowStyle}>INITIALISING WORKSPACE</div>
            <h2 style={{ color: "#dceaff", marginTop: 16 }}>
              Loading your intelligence data...
            </h2>
            <div
              style={{
                height: 5,
                borderRadius: 20,
                background: "rgba(120,145,180,.14)",
                overflow: "hidden",
                marginTop: 22,
              }}
            >
              <div
                style={{
                  width: "45%",
                  height: "100%",
                  background: "linear-gradient(90deg,#55c8ff,#7966ff)",
                  borderRadius: 20,
                }}
              />
            </div>
          </div>
        ) : (
          <>
            {message && (
              <div
                style={{
                  ...panelStyle,
                  marginBottom: 22,
                  borderColor: "rgba(255, 170, 100, .3)",
                }}
              >
                <div style={eyebrowStyle}>NOTICE</div>
                <p style={{ color: "#e4eaf5" }}>{message}</p>
                <button
                  className="button"
                  onClick={loadDashboard}
                >
                  Retry connection ↻
                </button>
              </div>
            )}

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
                gap: 14,
                marginBottom: 18,
              }}
            >
              {stats.map((item, index) => (
                <div
                  key={item.label}
                  style={{
                    ...panelStyle,
                    padding: 20,
                    position: "relative",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      position: "absolute",
                      right: 17,
                      top: 12,
                      fontSize: 34,
                      color: index % 2 === 0 ? "#55c8ff" : "#9a8aff",
                      opacity: 0.22,
                    }}
                  >
                    {item.icon}
                  </div>
                  <div style={eyebrowStyle}>{item.label}</div>
                  <div
                    style={{
                      fontSize: 38,
                      fontWeight: 850,
                      letterSpacing: "-1.5px",
                      color: "#f0f6ff",
                      marginTop: 17,
                    }}
                  >
                    {item.value}
                  </div>
                  <div
                    style={{
                      width: 34,
                      height: 3,
                      background: "linear-gradient(90deg,#55c8ff,#7966ff)",
                      borderRadius: 10,
                      marginTop: 12,
                    }}
                  />
                </div>
              ))}
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(270px, 1fr))",
                gap: 18,
                marginBottom: 18,
              }}
            >
              <div
                style={{
                  ...panelStyle,
                  background:
                    "radial-gradient(circle at 90% 10%, rgba(75,110,255,.18), transparent 40%), rgba(13,19,38,.86)",
                }}
              >
                <div style={eyebrowStyle}>01 / CAREER INTELLIGENCE</div>
                <h2
                  style={{
                    color: "#f0f6ff",
                    fontSize: 23,
                    margin: "20px 0 7px",
                  }}
                >
                  Your top career match
                </h2>
                <div
                  style={{
                    color: "#a9c6ec",
                    fontSize: 14,
                    marginBottom: 24,
                  }}
                >
                  {data.career}
                </div>

                {data.assessments > 0 ? (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 20,
                      flexWrap: "wrap",
                    }}
                  >
                    <div
                      style={{
                        width: 104,
                        height: 104,
                        borderRadius: "50%",
                        background: `conic-gradient(#55c8ff ${data.careerMatch}%, rgba(120,145,180,.13) 0)`,
                        display: "grid",
                        placeItems: "center",
                        flexShrink: 0,
                      }}
                    >
                      <div
                        style={{
                          width: 88,
                          height: 88,
                          borderRadius: "50%",
                          background: "#10182b",
                          display: "grid",
                          placeItems: "center",
                          color: "#f0f6ff",
                          fontSize: 23,
                          fontWeight: 850,
                        }}
                      >
                        {data.careerMatch}%
                      </div>
                    </div>
                    <p
                      className="muted"
                      style={{
                        fontSize: 12,
                        lineHeight: 1.7,
                        flex: 1,
                        minWidth: 130,
                      }}
                    >
                      Indicative skill match based on your
                      self-reported assessment.
                    </p>
                  </div>
                ) : (
                  <p className="muted" style={{ fontSize: 13, lineHeight: 1.7 }}>
                    Your career intelligence report is waiting.
                    Complete your assessment to discover potential
                    career matches.
                  </p>
                )}

                <div style={{ marginTop: 24 }}>
                  <Link href="/results" style={actionStyle}>
                    View career report →
                  </Link>
                </div>
              </div>

              <div style={panelStyle}>
                <div style={eyebrowStyle}>02 / LEARNING SYSTEM</div>
                <h2
                  style={{
                    color: "#f0f6ff",
                    fontSize: 23,
                    margin: "20px 0 7px",
                  }}
                >
                  Your learning roadmap
                </h2>
                <p className="muted" style={{ fontSize: 13 }}>
                  Consistency turns potential into progress.
                </p>

                <div
                  style={{
                    display: "flex",
                    alignItems: "baseline",
                    gap: 8,
                    marginTop: 22,
                  }}
                >
                  <span
                    style={{
                      fontSize: 48,
                      fontWeight: 850,
                      letterSpacing: "-2px",
                      color: "#f0f6ff",
                    }}
                  >
                    {roadmapProgress}%
                  </span>
                  <span className="muted" style={{ fontSize: 12 }}>
                    completed
                  </span>
                </div>

                <div
                  style={{
                    height: 9,
                    background: "rgba(120,145,180,.14)",
                    borderRadius: 20,
                    overflow: "hidden",
                    marginTop: 15,
                  }}
                >
                  <div
                    style={{
                      height: "100%",
                      width: `${roadmapProgress}%`,
                      background: "linear-gradient(90deg,#55c8ff,#7966ff)",
                      borderRadius: 20,
                      boxShadow: "0 0 14px rgba(85,200,255,.35)",
                    }}
                  />
                </div>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    color: "#8da3c1",
                    fontSize: 12,
                    marginTop: 12,
                  }}
                >
                  <span>{data.completedDays} days completed</span>
                  <span>{data.roadmapDays} total days</span>
                </div>

                <div style={{ marginTop: 23 }}>
                  <Link href="/roadmap" style={actionStyle}>
                    Open learning roadmap →
                  </Link>
                </div>
              </div>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(270px, 1fr))",
                gap: 18,
                marginBottom: 18,
              }}
            >
              <div style={panelStyle}>
                <div style={eyebrowStyle}>03 / EXISTING STRENGTHS</div>
                <h2
                  style={{
                    color: "#f0f6ff",
                    fontSize: 21,
                    margin: "14px 0 5px",
                  }}
                >
                  Your strong skills
                </h2>
                <p className="muted" style={{ fontSize: 12 }}>
                  Skills currently rated 4 or higher.
                </p>

                {data.strongSkills.length ? (
                  data.strongSkills.map((skill) => (
                    <SkillBar
                      key={skill.name}
                      skill={skill}
                      color="#55d6ad"
                    />
                  ))
                ) : (
                  <p className="muted" style={{ fontSize: 13, marginTop: 22 }}>
                    Complete your assessment to reveal your strongest skills.
                  </p>
                )}
              </div>

              <div style={panelStyle}>
                <div style={eyebrowStyle}>04 / DEVELOPMENT ZONE</div>
                <h2
                  style={{
                    color: "#f0f6ff",
                    fontSize: 21,
                    margin: "14px 0 5px",
                  }}
                >
                  Skills to improve
                </h2>
                <p className="muted" style={{ fontSize: 12 }}>
                  Areas to focus on in your learning journey.
                </p>

                {data.improvingSkills.length ? (
                  data.improvingSkills.slice(0, 6).map((skill) => (
                    <SkillBar
                      key={skill.name}
                      skill={skill}
                      color="#a18bff"
                    />
                  ))
                ) : (
                  <p className="muted" style={{ fontSize: 13, marginTop: 22 }}>
                    Complete your assessment to identify development areas.
                  </p>
                )}
              </div>
            </div>

            <div style={panelStyle}>
              <div style={eyebrowStyle}>05 / NAVIGATION HUB</div>
              <h2
                style={{
                  color: "#f0f6ff",
                  fontSize: 23,
                  margin: "13px 0 6px",
                }}
              >
                Choose your next move
              </h2>
              <p className="muted" style={{ fontSize: 13 }}>
                Jump back into any part of your career development journey.
              </p>

              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 11,
                  marginTop: 22,
                }}
              >
                <Link href="/assessment" style={actionStyle}>
                  ◈ Take assessment
                </Link>
                <Link href="/careers" style={actionStyle}>
                  ⌘ Explore careers
                </Link>
                <Link href="/courses" style={actionStyle}>
                  ▤ Find free courses
                </Link>
                <Link href="/roadmap" style={actionStyle}>
                  ↗ View roadmap
                </Link>
                <Link href="/progress" style={actionStyle}>
                  ◷ Track progress
                </Link>
              </div>
            </div>

            <div
              style={{
                color: "#7186a4",
                fontSize: 11,
                lineHeight: 1.8,
                marginTop: 22,
                padding: "0 3px",
              }}
            >
              Dashboard figures are based on your saved account data.
              Career matches are indicative guidance, not guarantees of
              employment or validated psychometric results.
            </div>
          </>
        )}
      </div>
    </Frame>
  );
}
