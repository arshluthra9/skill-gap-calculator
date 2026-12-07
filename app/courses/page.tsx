
"use client";

import { useEffect, useState } from "react";
import { Frame } from "@/components/Frame";
import { supabase } from "@/lib/supabase";

type Course = {
  title: string;
  platform: string;
  skill: string;
  level: string;
  access: string;
  certificate: string;
  url: string;
};

const courses: Course[] = [
  {
    title: "Excel Skills for Business",
    platform: "Coursera",
    skill: "Excel",
    level: "Beginner",
    access: "Audit availability varies",
    certificate: "Certificate may require payment",
    url: "https://www.coursera.org/specializations/excel",
  },
  {
    title: "SQLBolt",
    platform: "SQLBolt",
    skill: "SQL",
    level: "Beginner",
    access: "Free interactive lessons",
    certificate: "No certificate advertised",
    url: "https://sqlbolt.com/",
  },
  {
    title: "Python",
    platform: "Kaggle Learn",
    skill: "Python",
    level: "Beginner",
    access: "Free micro-course",
    certificate: "Check current provider terms",
    url: "https://www.kaggle.com/learn/python",
  },
  {
    title: "Data Visualization",
    platform: "Kaggle Learn",
    skill: "Data visualisation",
    level: "Beginner",
    access: "Free micro-course",
    certificate: "Check current provider terms",
    url: "https://www.kaggle.com/learn/data-visualization",
  },
  {
    title: "Digital Marketing",
    platform: "HubSpot Academy",
    skill: "Marketing",
    level: "Beginner",
    access: "Free learning resources",
    certificate: "Certificate on selected courses",
    url: "https://academy.hubspot.com/",
  },
  {
    title: "Communication Skills",
    platform: "HP LIFE",
    skill: "Communication",
    level: "Beginner",
    access: "Free courses",
    certificate: "Certificate on selected courses",
    url: "https://www.life-global.org/",
  },
  {
    title: "Financial Accounting",
    platform: "AccountingCoach",
    skill: "Financial accounting",
    level: "Beginner",
    access: "Free learning resources",
    certificate: "Check provider options",
    url: "https://www.accountingcoach.com/",
  },
  {
    title: "PowerPoint Training",
    platform: "Microsoft",
    skill: "PowerPoint",
    level: "Beginner",
    access: "Free learning resources",
    certificate: "No course certificate promised",
    url: "https://support.microsoft.com/powerpoint",
  },
];

const completionPrefix = "Completed course: ";

export default function Courses() {
  const [loading, setLoading] = useState(true);
  const [savingCourse, setSavingCourse] = useState("");
  const [message, setMessage] = useState("");
  const [weakSkills, setWeakSkills] = useState<string[]>([]);
  const [completedCourses, setCompletedCourses] = useState<string[]>([]);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    loadCourses();
  }, []);

  async function loadCourses() {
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
        setMessage("Please log in to see your personalised courses.");
        setLoading(false);
        return;
      }

      const userId = userData.user.id;

      const { data: assessment, error: assessmentError } =
        await supabase
          .from("assessments")
          .select("answers")
          .eq("student_id", userId)
          .eq("status", "completed")
          .order("updated_at", { ascending: false })
          .limit(1)
          .maybeSingle();

      if (assessmentError) throw assessmentError;

      if (!assessment) {
        setMessage(
          "Complete your skill assessment to get personalised course recommendations."
        );
        setLoading(false);
        return;
      }

      const ratings =
        (assessment.answers as Record<string, any>)?.ratings || {};

      const gaps = Object.entries(ratings)
        .filter(([, rating]) => Number(rating) < 4)
        .map(([skill]) => skill);

      setWeakSkills(gaps);

      const { data: progress, error: progressError } =
        await supabase
          .from("progress_entries")
          .select("activity")
          .eq("student_id", userId);

      if (progressError) throw progressError;

      const completed = (progress || [])
        .map((item: { activity: string }) => {
          if (!item.activity?.startsWith(completionPrefix)) {
            return null;
          }

          return item.activity.slice(completionPrefix.length);
        })
        .filter((title): title is string => Boolean(title));

      setCompletedCourses(completed);
    } catch (error: unknown) {
      console.error("Course finder error:", error);

      setMessage(
        error instanceof Error
          ? error.message
          : "Could not load your course recommendations."
      );
    }

    setLoading(false);
  }

  async function markCompleted(course: Course) {
    if (!supabase) {
      setMessage("Supabase is not configured.");
      return;
    }

    if (completedCourses.includes(course.title)) return;

    setSavingCourse(course.title);
    setMessage("");

    try {
      const { data: userData, error: userError } =
        await supabase.auth.getUser();

      if (userError || !userData.user) {
        throw new Error("Please log in first.");
      }

      const { error: insertError } = await supabase
        .from("progress_entries")
        .insert({
          student_id: userData.user.id,
          skill_id: null,
          activity: `${completionPrefix}${course.title}`,
          completed_at: new Date().toISOString(),
        });

      if (insertError) throw insertError;

      setCompletedCourses((previous) => [
        ...previous,
        course.title,
      ]);

      setMessage(`${course.title} marked as completed!`);
    } catch (error: unknown) {
      console.error("Course completion error:", error);

      setMessage(
        error instanceof Error
          ? error.message
          : "Could not save course completion."
      );
    }

    setSavingCourse("");
  }

  const recommended = courses.filter((course) =>
    weakSkills.some(
      (skill) =>
        skill.toLowerCase() === course.skill.toLowerCase()
    )
  );

  const displayedCourses = showAll
    ? courses
    : recommended.length
      ? recommended
      : courses;

  const completedCount = completedCourses.length;

  const panel: React.CSSProperties = {
    background: "linear-gradient(145deg, rgba(20,30,55,.88), rgba(10,15,30,.94))",
    border: "1px solid rgba(115,150,210,.17)",
    borderRadius: 20,
    padding: 22,
  };

  const buttonStyle: React.CSSProperties = {
    width: "100%",
    borderRadius: 11,
    padding: "12px 15px",
    fontWeight: 650,
    fontSize: 13,
    textAlign: "center",
    textDecoration: "none",
    cursor: "pointer",
    display: "block",
    transition: "all .2s ease",
  };

  return (
    <Frame>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>

        {/* HERO */}
        <section
          style={{
            position: "relative",
            overflow: "hidden",
            borderRadius: 25,
            padding: "34px 28px",
            background:
              "radial-gradient(ellipse at 85% 20%, rgba(88,91,255,.24), transparent 40%), linear-gradient(120deg, #101a35, #090d1d 75%)",
            border: "1px solid rgba(113,150,255,.2)",
            marginBottom: 24,
          }}
        >
          <div
            style={{
              position: "absolute",
              right: -35,
              top: -75,
              width: 260,
              height: 260,
              borderRadius: "50%",
              border: "1px solid rgba(105,150,255,.15)",
              boxShadow: "0 0 80px rgba(80,110,255,.12)",
            }}
          />

          <div style={{ position: "relative", zIndex: 1, maxWidth: 650 }}>
            <div className="eyebrow">
              SKILL OS / LEARNING INTELLIGENCE
            </div>

            <h1
              style={{
                fontSize: "clamp(32px, 5vw, 49px)",
                lineHeight: 1.08,
                margin: "16px 0",
                letterSpacing: "-1.8px",
              }}
            >
              Turn your skill gaps
              <br />
              into <span className="gradient">superpowers.</span>
            </h1>

            <p
              className="muted"
              style={{
                fontSize: 15,
                lineHeight: 1.8,
                maxWidth: 520,
              }}
            >
              Your personal learning hub. Discover courses,
              strengthen weak areas and build the skills your
              future career demands.
            </p>

            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 10,
                marginTop: 22,
              }}
            >
              <span className="pill">✦ Personalised learning</span>
              <span className="pill">↗ Career focused</span>
              <span className="pill">◈ Budget friendly</span>
            </div>
          </div>
        </section>

        {/* OVERVIEW */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
            gap: 13,
            marginBottom: 25,
          }}
        >
          <div style={panel}>
            <div className="eyebrow">AVAILABLE COURSES</div>
            <div style={{ fontSize: 32, fontWeight: 750, marginTop: 9 }}>
              {courses.length.toString().padStart(2, "0")}
            </div>
            <div className="muted" style={{ fontSize: 12, marginTop: 5 }}>
              Learning resources
            </div>
          </div>

          <div style={panel}>
            <div className="eyebrow">YOUR SKILL GAPS</div>
            <div style={{ fontSize: 32, fontWeight: 750, marginTop: 9 }}>
              {loading ? "—" : weakSkills.length.toString().padStart(2, "0")}
            </div>
            <div className="muted" style={{ fontSize: 12, marginTop: 5 }}>
              Areas to strengthen
            </div>
          </div>

          <div style={panel}>
            <div className="eyebrow">COMPLETED</div>
            <div
              style={{
                fontSize: 32,
                fontWeight: 750,
                marginTop: 9,
                color: "#69e6b0",
              }}
            >
              {completedCount.toString().padStart(2, "0")}
            </div>
            <div className="muted" style={{ fontSize: 12, marginTop: 5 }}>
              Courses completed
            </div>
          </div>
        </div>

        {/* LOADING */}
        {loading ? (
          <div style={{ ...panel, textAlign: "center", padding: 45 }}>
            <div style={{ fontSize: 30, marginBottom: 12 }}>◌</div>
            <h3>Scanning your skill profile...</h3>
            <p className="muted">
              Finding learning resources that match your goals.
            </p>
          </div>
        ) : (
          <>
            {/* MESSAGE */}
            {message && (
              <div
                style={{
                  ...panel,
                  marginBottom: 20,
                  borderColor: "rgba(85,200,255,.3)",
                  color: "#c9eaff",
                  fontSize: 13,
                }}
              >
                <span style={{ marginRight: 9 }}>✦</span>
                {message}
              </div>
            )}

            {/* SKILL GAPS */}
            {weakSkills.length > 0 && (
              <section style={{ ...panel, marginBottom: 28 }}>
                <div className="eyebrow">YOUR DEVELOPMENT PROFILE</div>

                <h2 style={{ margin: "9px 0 7px", fontSize: 22 }}>
                  Skills worth investing in
                </h2>

                <p className="muted" style={{ fontSize: 13, marginBottom: 19 }}>
                  Based on your latest completed assessment, these
                  skills could benefit from more practice.
                </p>

                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: 9,
                  }}
                >
                  {weakSkills.map((skill) => (
                    <span
                      className="pill"
                      key={skill}
                      style={{
                        borderColor: "rgba(100,160,255,.28)",
                        background: "rgba(72,112,220,.12)",
                        padding: "8px 13px",
                      }}
                    >
                      ↗ {skill}
                    </span>
                  ))}
                </div>
              </section>
            )}

            {/* COURSE HEADER */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-end",
                gap: 15,
                flexWrap: "wrap",
                marginBottom: 19,
              }}
            >
              <div>
                <div className="eyebrow">LEARNING DATABASE</div>
                <h2 style={{ fontSize: 25, margin: "7px 0 5px" }}>
                  {recommended.length
                    ? "Recommended for you"
                    : "Explore the learning hub"}
                </h2>
                <p className="muted" style={{ fontSize: 13, margin: 0 }}>
                  {showAll
                    ? "Browse every available learning resource."
                    : recommended.length
                      ? "Resources selected to target your development areas."
                      : "Explore resources to start building your skill profile."}
                </p>
              </div>

              <button
                className="button"
                onClick={() => setShowAll(!showAll)}
                style={{ whiteSpace: "nowrap" }}
              >
                {showAll ? "← Recommended" : "Explore all courses →"}
              </button>
            </div>

            {/* COURSE GRID */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(245px, 1fr))",
                gap: 16,
              }}
            >
              {displayedCourses.map((course, index) => {
                const isCompleted = completedCourses.includes(course.title);
                const isSaving = savingCourse === course.title;

                return (
                  <article
                    key={course.title}
                    style={{
                      ...panel,
                      display: "flex",
                      flexDirection: "column",
                      minHeight: 340,
                      position: "relative",
                      overflow: "hidden",
                      transition: "transform .2s ease, border-color .2s ease",
                    }}
                  >
                    <div
                      style={{
                        position: "absolute",
                        width: 110,
                        height: 110,
                        right: -42,
                        top: -48,
                        borderRadius: "50%",
                        background: "rgba(90,120,255,.11)",
                        filter: "blur(15px)",
                      }}
                    />

                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 8,
                        position: "relative",
                      }}
                    >
                      <span className="eyebrow">{course.platform}</span>
                      <span
                        style={{
                          fontSize: 10,
                          color: "#a9b9d8",
                          background: "rgba(120,150,210,.1)",
                          border: "1px solid rgba(120,150,210,.16)",
                          borderRadius: 20,
                          padding: "5px 9px",
                        }}
                      >
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>

                    <h3
                      style={{
                        fontSize: 19,
                        lineHeight: 1.35,
                        margin: "19px 0 12px",
                        position: "relative",
                      }}
                    >
                      {course.title}
                    </h3>

                    <div
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        gap: 7,
                        marginBottom: 16,
                      }}
                    >
                      <span className="pill">{course.skill}</span>
                      <span className="pill">{course.level}</span>
                    </div>

                    <div
                      style={{
                        borderTop: "1px solid rgba(130,160,210,.13)",
                        paddingTop: 14,
                        marginTop: 2,
                      }}
                    >
                      <div
                        style={{
                          fontSize: 11,
                          color: "#7f91b3",
                          marginBottom: 5,
                          textTransform: "uppercase",
                          letterSpacing: ".8px",
                        }}
                      >
                        Access
                      </div>
                      <p
                        style={{
                          fontSize: 12,
                          color: "#c5d0e4",
                          margin: "0 0 13px",
                          lineHeight: 1.5,
                        }}
                      >
                        {course.access}
                      </p>

                      <div
                        style={{
                          fontSize: 11,
                          color: "#7f91b3",
                          marginBottom: 5,
                          textTransform: "uppercase",
                          letterSpacing: ".8px",
                        }}
                      >
                        Certificate
                      </div>
                      <p
                        style={{
                          fontSize: 12,
                          color: "#aab8d0",
                          margin: 0,
                          lineHeight: 1.5,
                        }}
                      >
                        {course.certificate}
                      </p>
                    </div>

                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 9,
                        marginTop: "auto",
                        paddingTop: 20,
                      }}
                    >
                      <a
                        href={course.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="button"
                        style={{
                          ...buttonStyle,
                          background: "linear-gradient(100deg, #347cff, #7162ed)",
                          color: "white",
                          border: "1px solid rgba(130,160,255,.3)",
                        }}
                      >
                        Start learning ↗
                      </a>

                      <button
                        className="button"
                        disabled={isCompleted || isSaving}
                        onClick={() => markCompleted(course)}
                        style={{
                          ...buttonStyle,
                          background: isCompleted
                            ? "rgba(45,190,130,.1)"
                            : "rgba(120,145,190,.09)",
                          color: isCompleted ? "#70e5b0" : "#c4d1e8",
                          border: isCompleted
                            ? "1px solid rgba(70,210,150,.25)"
                            : "1px solid rgba(130,160,210,.16)",
                          cursor: isCompleted ? "default" : "pointer",
                        }}
                      >
                        {isCompleted
                          ? "✓ Completed"
                          : isSaving
                            ? "Saving..."
                            : "＋ Mark as completed"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* FOOTNOTE */}
            <div
              style={{
                marginTop: 25,
                padding: "16px 18px",
                borderRadius: 14,
                background: "rgba(100,130,200,.055)",
                border: "1px solid rgba(120,150,210,.12)",
              }}
            >
              <p
                className="muted"
                style={{
                  fontSize: 12,
                  lineHeight: 1.7,
                  margin: 0,
                }}
              >
                <strong style={{ color: "#b9c9e4" }}>Learning note:</strong>{" "}
                Recommendations use your self-reported assessment
                ratings. Course availability, pricing and certificate
                terms may change. Always check the provider's current
                details before enrolling.
              </p>
            </div>
          </>
        )}
      </div>
    </Frame>
  );
}
