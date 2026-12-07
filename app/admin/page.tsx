
"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { Frame } from "@/components/Frame";
import { supabase } from "@/lib/supabase";

type Profile = {
  id: string;
  full_name: string | null;
  email: string | null;
  roll_number: string | null;
  role: string | null;
  created_at?: string;
};

type Assessment = {
  id: string;
  student_id: string;
  status: string;
  created_at: string;
  answers: Record<string, any> | null;
};

type Skill = {
  id: string;
  name: string;
};

const panel: CSSProperties = {
  background: "linear-gradient(145deg, rgba(17,25,48,0.9), rgba(8,13,27,0.96))",
  border: "1px solid rgba(110,150,220,0.16)",
  borderRadius: 19,
  padding: 22,
};

const inputStyle: CSSProperties = {
  width: "100%",
  padding: "13px 15px",
  borderRadius: 11,
  border: "1px solid rgba(130,160,220,0.2)",
  background: "rgba(5,10,24,0.8)",
  color: "#f1f5ff",
  outline: "none",
  fontSize: 13,
};

export default function Admin() {
  const [loading, setLoading] = useState(true);
  const [authorised, setAuthorised] = useState(false);
  const [error, setError] = useState("");
  const [students, setStudents] = useState<Profile[]>([]);
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [search, setSearch] = useState("");
  const [degreeFilter, setDegreeFilter] = useState("All");
  const [refreshing, setRefreshing] = useState(false);

  async function loadDashboard() {
    if (!supabase) {
      setError("Supabase is not configured.");
      setLoading(false);
      return;
    }

    const { data: authData } = await supabase.auth.getUser();

    if (!authData.user) {
      setError("Please log in with your admin account.");
      setLoading(false);
      return;
    }

    const { data: adminRecord, error: adminError } = await supabase
      .from("admin_users")
      .select("user_id")
      .eq("user_id", authData.user.id)
      .maybeSingle();

    if (adminError || !adminRecord) {
      setError("Access denied. This account is not an administrator.");
      setLoading(false);
      return;
    }

    setAuthorised(true);

    const [profileResult, assessmentResult, skillResult] =
      await Promise.all([
        supabase
          .from("profiles")
          .select("id, full_name, email, roll_number, role, created_at")
          .order("full_name"),

        supabase
          .from("assessments")
          .select("id, student_id, status, created_at, answers")
          .order("created_at", { ascending: false }),

        supabase.from("skills").select("id, name").order("name"),
      ]);

    if (profileResult.error) {
      setError("Could not load students: " + profileResult.error.message);
    } else {
      setStudents(profileResult.data || []);
    }

    if (assessmentResult.error) {
      setError("Could not load assessments: " + assessmentResult.error.message);
    } else {
      setAssessments(assessmentResult.data || []);
    }

    if (skillResult.error) {
      setError("Could not load skills: " + skillResult.error.message);
    } else {
      setSkills(skillResult.data || []);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  async function refreshData() {
    setRefreshing(true);
    setError("");
    await loadDashboard();
    setRefreshing(false);
  }

  const studentProfiles = students.filter(
    (student) => student.role === "student"
  );

  const completedAssessments = assessments.filter(
    (item) => item.status === "completed"
  );

  const inProgressAssessments = assessments.filter(
    (item) => item.status === "in_progress"
  );

  function getDegree(studentId: string) {
    const assessment = completedAssessments.find(
      (item) => item.student_id === studentId
    );

    const answers = assessment?.answers || {};

    return (
      answers.degree ||
      answers.academic?.degree ||
      answers.academicProfile?.degree ||
      "Not specified"
    );
  }

  const degrees = Array.from(
    new Set(studentProfiles.map((student) => getDegree(student.id)))
  ).sort();

  const filteredStudents = useMemo(() => {
    const term = search.toLowerCase().trim();

    return studentProfiles.filter((student) => {
      const matchesSearch =
        !term ||
        (student.full_name || "").toLowerCase().includes(term) ||
        (student.email || "").toLowerCase().includes(term) ||
        (student.roll_number || "").toLowerCase().includes(term);

      const assessment = completedAssessments.find(
        (item) => item.student_id === student.id
      );

      const answers = assessment?.answers || {};
      const studentDegree =
        answers.degree ||
        answers.academic?.degree ||
        answers.academicProfile?.degree ||
        "Not specified";

      const matchesDegree =
        degreeFilter === "All" || studentDegree === degreeFilter;

      return matchesSearch && matchesDegree;
    });
  }, [students, assessments, search, degreeFilter]);

  const degreeCounts: Record<string, number> = {};

  completedAssessments.forEach((item) => {
    const answers = item.answers || {};
    const degree =
      answers.degree ||
      answers.academic?.degree ||
      answers.academicProfile?.degree ||
      "Not specified";

    degreeCounts[degree] = (degreeCounts[degree] || 0) + 1;
  });

  const ratingTotals: Record<string, { total: number; count: number }> = {};

  completedAssessments.forEach((item) => {
    const ratings = item.answers?.ratings || {};

    Object.entries(ratings).forEach(([skillName, rawRating]) => {
      const rating = Number(rawRating);
      if (!Number.isFinite(rating)) return;

      if (!ratingTotals[skillName]) {
        ratingTotals[skillName] = { total: 0, count: 0 };
      }

      ratingTotals[skillName].total += rating;
      ratingTotals[skillName].count += 1;
    });
  });

  const skillGaps = Object.entries(ratingTotals)
    .map(([name, data]) => ({
      name,
      average: data.total / data.count,
      count: data.count,
    }))
    .filter((item) => item.average < 3)
    .sort((a, b) => a.average - b.average);

  const recentStudents = [...studentProfiles]
    .sort((a, b) =>
      (b.created_at || "").localeCompare(a.created_at || "")
    )
    .slice(0, 8);

  if (loading) {
    return (
      <Frame>
        <div style={{ ...panel, textAlign: "center", padding: 45 }}>
          <div className="eyebrow">SKILL OS / CONTROL SYSTEM</div>
          <h2 style={{ marginTop: 15 }}>Loading command centre...</h2>
          <p className="muted">Retrieving administration data.</p>
        </div>
      </Frame>
    );
  }

  if (!authorised) {
    return (
      <Frame>
        <div style={{ ...panel, maxWidth: 620, margin: "35px auto" }}>
          <div className="eyebrow">SECURITY / ADMINISTRATOR ACCESS</div>
          <h1 style={{ marginTop: 14 }}>Admin access required</h1>
          <p className="muted" style={{ lineHeight: 1.8 }}>
            {error || "You are not authorised to view this page."}
          </p>
          <a className="btn" href="/login">
            Go to login →
          </a>
        </div>
      </Frame>
    );
  }

  const metrics = [
    {
      label: "Registered students",
      value: studentProfiles.length,
      detail: "Student accounts",
      icon: "◈",
      color: "#65c8ff",
    },
    {
      label: "Completed assessments",
      value: completedAssessments.length,
      detail: "Finished evaluations",
      icon: "✓",
      color: "#55e2b2",
    },
    {
      label: "In progress",
      value: inProgressAssessments.length,
      detail: "Ongoing evaluations",
      icon: "◷",
      color: "#b39aff",
    },
    {
      label: "Skills catalogue",
      value: skills.length,
      detail: "Available skill records",
      icon: "✳",
      color: "#ffca7a",
    },
  ];

  return (
    <Frame>
      <div style={{ display: "grid", gap: 25 }}>
        {/* ADMIN HERO */}
        <section
          style={{
            ...panel,
            position: "relative",
            overflow: "hidden",
            padding: "32px 27px",
            background:
              "radial-gradient(ellipse at 90% 10%, rgba(110,75,255,0.22), transparent 40%), linear-gradient(130deg, #111d3c, #080d1c 75%)",
          }}
        >
          <div
            style={{
              position: "absolute",
              right: -50,
              top: -100,
              width: 270,
              height: 270,
              borderRadius: "50%",
              border: "1px solid rgba(130,150,255,0.13)",
              boxShadow: "0 0 90px rgba(90,100,255,0.08)",
              pointerEvents: "none",
            }}
          />

          <div style={{ position: "relative" }}>
            <div className="eyebrow">
              SKILL OS / ADMINISTRATION / CONTROL CENTRE
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-end",
                gap: 20,
                flexWrap: "wrap",
                marginTop: 14,
              }}
            >
              <div>
                <h1
                  style={{
                    fontSize: "clamp(30px, 5vw, 46px)",
                    letterSpacing: "-0.045em",
                    margin: 0,
                  }}
                >
                  Admin <span className="gradient">Command Centre.</span>
                </h1>

                <p
                  className="muted"
                  style={{ maxWidth: 570, lineHeight: 1.8, marginTop: 12 }}
                >
                  Monitor student activity, analyse assessment data and
                  understand the skill development landscape.
                </p>
              </div>

              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <a className="btn" href="/admin/careers-new">
                  Manage Careers →
                </a>

                <button
                  className="btn"
                  onClick={refreshData}
                  disabled={refreshing}
                  style={{ opacity: refreshing ? 0.65 : 1 }}
                >
                  {refreshing ? "Refreshing..." : "↻ Refresh data"}
                </button>
              </div>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 9,
                marginTop: 23,
                color: "#9cb4dc",
                fontSize: 11,
                letterSpacing: "0.08em",
              }}
            >
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  background: "#55e2b2",
                  boxShadow: "0 0 12px rgba(85,226,178,0.7)",
                }}
              />
              ADMIN SESSION AUTHORISED
            </div>
          </div>
        </section>

        {error && (
          <div
            style={{
              ...panel,
              borderColor: "rgba(255,170,90,0.25)",
              color: "#ffc18c",
              fontSize: 13,
            }}
          >
            {error}
          </div>
        )}

        {/* OVERVIEW METRICS */}
        <section>
          <div className="eyebrow" style={{ marginBottom: 14 }}>
            PLATFORM OVERVIEW / LIVE DATA
          </div>

          <div
            className="grid"
            style={{
              gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
              gap: 14,
            }}
          >
            {metrics.map((item) => (
              <div key={item.label} style={{ ...panel, padding: 20 }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span className="muted" style={{ fontSize: 12 }}>
                    {item.label}
                  </span>
                  <span style={{ fontSize: 20, color: item.color }}>
                    {item.icon}
                  </span>
                </div>

                <div
                  style={{
                    fontSize: 34,
                    fontWeight: 800,
                    letterSpacing: "-0.04em",
                    marginTop: 15,
                  }}
                >
                  {item.value}
                </div>

                <p className="muted" style={{ fontSize: 11, marginTop: 5 }}>
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ANALYTICS */}
        <section>
          <div className="eyebrow" style={{ marginBottom: 14 }}>
            INTELLIGENCE / STUDENT ANALYTICS
          </div>

          <div
            className="grid"
            style={{
              gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))",
              gap: 17,
              alignItems: "start",
            }}
          >
            <div style={panel}>
              <h2 style={{ fontSize: 20, margin: "0 0 7px" }}>
                Student distribution
              </h2>
              <p className="muted" style={{ fontSize: 12, marginBottom: 20 }}>
                Completed assessments grouped by degree.
              </p>

              {Object.keys(degreeCounts).length === 0 ? (
                <p className="muted">No degree data available yet.</p>
              ) : (
                <div style={{ display: "grid", gap: 17 }}>
                  {Object.entries(degreeCounts)
                    .sort((a, b) => b[1] - a[1])
                    .map(([degree, count]) => {
                      const percentage =
                        completedAssessments.length > 0
                          ? (count / completedAssessments.length) * 100
                          : 0;

                      return (
                        <div key={degree}>
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              gap: 12,
                              marginBottom: 8,
                              fontSize: 13,
                            }}
                          >
                            <strong>{degree}</strong>
                            <span className="muted">{count} students</span>
                          </div>

                          <div
                            style={{
                              height: 8,
                              borderRadius: 20,
                              background: "rgba(130,160,220,0.12)",
                              overflow: "hidden",
                            }}
                          >
                            <div
                              style={{
                                width: `${percentage}%`,
                                height: "100%",
                                borderRadius: 20,
                                background:
                                  "linear-gradient(90deg, #4e9cff, #9a7bff)",
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                </div>
              )}
            </div>

            <div style={panel}>
              <h2 style={{ fontSize: 20, margin: "0 0 7px" }}>
                Common skill gaps
              </h2>
              <p className="muted" style={{ fontSize: 12, lineHeight: 1.7 }}>
                Skills with an average self-reported rating below 3 out of 5.
              </p>

              {skillGaps.length === 0 ? (
                <p className="muted" style={{ marginTop: 18 }}>
                  No skill-gap data available yet.
                </p>
              ) : (
                <div style={{ display: "grid", gap: 17, marginTop: 20 }}>
                  {skillGaps.slice(0, 8).map((skill) => (
                    <div key={skill.name}>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          gap: 12,
                          fontSize: 13,
                        }}
                      >
                        <strong>{skill.name}</strong>
                        <span style={{ color: "#ffbd84" }}>
                          {skill.average.toFixed(1)} / 5
                        </span>
                      </div>

                      <div
                        style={{
                          height: 7,
                          background: "rgba(130,160,220,0.12)",
                          borderRadius: 20,
                          marginTop: 8,
                          overflow: "hidden",
                        }}
                      >
                        <div
                          style={{
                            width: `${(skill.average / 5) * 100}%`,
                            height: "100%",
                            background:
                              "linear-gradient(90deg, #ff9c72, #ffcf82)",
                            borderRadius: 20,
                          }}
                        />
                      </div>

                      <p
                        className="muted"
                        style={{ fontSize: 10, marginTop: 6 }}
                      >
                        Based on {skill.count} assessment(s)
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* STUDENT MANAGEMENT */}
        <section style={panel}>
          <div className="eyebrow">DATABASE / STUDENT DIRECTORY</div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 12,
              flexWrap: "wrap",
              marginTop: 9,
            }}
          >
            <div>
              <h2 style={{ fontSize: 23, margin: 0 }}>
                Student management
              </h2>
              <p className="muted" style={{ fontSize: 12, marginTop: 6 }}>
                Search and review registered student accounts.
              </p>
            </div>

            <span
              style={{
                fontSize: 11,
                padding: "7px 11px",
                borderRadius: 30,
                background: "rgba(85,160,255,0.1)",
                border: "1px solid rgba(85,160,255,0.18)",
                color: "#9bcaff",
              }}
            >
              {filteredStudents.length} MATCHING RECORDS
            </span>
          </div>

          <div
            className="grid"
            style={{
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 12,
              marginTop: 21,
            }}
          >
            <input
              style={inputStyle}
              placeholder="⌕  Search name, email or roll number..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              style={inputStyle}
              value={degreeFilter}
              onChange={(e) => setDegreeFilter(e.target.value)}
            >
              <option value="All">All degrees</option>
              {degrees.map((degree) => (
                <option key={degree} value={degree}>
                  {degree}
                </option>
              ))}
            </select>
          </div>

          <p className="muted" style={{ fontSize: 11, marginTop: 13 }}>
            Showing {filteredStudents.length} of {studentProfiles.length} students
          </p>

          <div style={{ overflowX: "auto", marginTop: 12 }}>
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                minWidth: 680,
                fontSize: 13,
              }}
            >
              <thead>
                <tr style={{ background: "rgba(90,130,210,0.08)" }}>
                  {[
                    "STUDENT",
                    "ROLL NUMBER",
                    "DEGREE",
                    "ASSESSMENTS",
                    "REGISTERED",
                  ].map((heading) => (
                    <th
                      key={heading}
                      style={{
                        textAlign: "left",
                        padding: "13px 11px",
                        color: "#8fa8d0",
                        fontSize: 10,
                        letterSpacing: "0.07em",
                        fontWeight: 700,
                      }}
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {filteredStudents.map((student) => {
                  const studentAssessments = assessments.filter(
                    (item) => item.student_id === student.id
                  );

                  return (
                    <tr
                      key={student.id}
                      style={{
                        borderTop: "1px solid rgba(120,150,210,0.13)",
                      }}
                    >
                      <td style={{ padding: "14px 11px" }}>
                        <strong>
                          {student.full_name || "Not available"}
                        </strong>
                        <div
                          className="muted"
                          style={{ fontSize: 11, marginTop: 4 }}
                        >
                          {student.email || "No email"}
                        </div>
                      </td>

                      <td style={{ padding: "14px 11px" }}>
                        {student.roll_number || "—"}
                      </td>

                      <td style={{ padding: "14px 11px" }}>
                        {getDegree(student.id)}
                      </td>

                      <td style={{ padding: "14px 11px" }}>
                        <span
                          style={{
                            padding: "5px 9px",
                            borderRadius: 20,
                            background: "rgba(85,160,255,0.1)",
                            color: "#9bcaff",
                            fontSize: 11,
                          }}
                        >
                          {studentAssessments.length}
                        </span>
                      </td>

                      <td style={{ padding: "14px 11px" }}>
                        {student.created_at
                          ? new Date(student.created_at).toLocaleDateString()
                          : "—"}
                      </td>
                    </tr>
                  );
                })}

                {filteredStudents.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      style={{
                        padding: 25,
                        textAlign: "center",
                        color: "#8fa3c4",
                      }}
                    >
                      No matching students found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* RECENT REGISTRATIONS */}
        <section style={panel}>
          <div className="eyebrow">LATEST DATABASE ENTRIES</div>
          <h2 style={{ fontSize: 21, margin: "9px 0 18px" }}>
            Recent student registrations
          </h2>

          {recentStudents.length === 0 ? (
            <p className="muted">No student accounts found.</p>
          ) : (
            <div style={{ display: "grid", gap: 10 }}>
              {recentStudents.map((student, index) => (
                <div
                  key={student.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 13,
                    padding: "12px 13px",
                    borderRadius: 12,
                    background: "rgba(255,255,255,0.018)",
                    border: "1px solid rgba(120,150,210,0.11)",
                  }}
                >
                  <div
                    style={{
                      width: 37,
                      height: 37,
                      flexShrink: 0,
                      borderRadius: 11,
                      display: "grid",
                      placeItems: "center",
                      color: "#a7caff",
                      background: "rgba(85,145,255,0.12)",
                      fontWeight: 700,
                    }}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <strong style={{ fontSize: 13 }}>
                      {student.full_name || "Not available"}
                    </strong>
                    <p
                      className="muted"
                      style={{
                        fontSize: 11,
                        margin: "4px 0 0",
                        overflowWrap: "anywhere",
                      }}
                    >
                      {student.email || "No email"} ·{" "}
                      {student.roll_number || "No roll number"}
                    </p>
                  </div>

                  <div
                    className="muted"
                    style={{ fontSize: 10, flexShrink: 0 }}
                  >
                    {student.created_at
                      ? new Date(student.created_at).toLocaleDateString()
                      : "—"}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* ADMIN SHORTCUTS */}
        <section>
          <div className="eyebrow" style={{ marginBottom: 14 }}>
            CONTROL PANEL / MANAGEMENT SHORTCUTS
          </div>

          <div
            className="grid"
            style={{
              gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
              gap: 13,
            }}
          >
            {[
              {
                title: "Career Management",
                description: "Manage career roles and requirements.",
                href: "/admin/careers-new",
                icon: "◎",
              },
              {
                title: "Skill Management",
                description: "Manage the platform skill catalogue.",
                href: "/admin/skills",
                icon: "✳",
              },
            ].map((item) => (
              <a
                key={item.title}
                href={item.href}
                style={{
                  ...panel,
                  display: "block",
                  textDecoration: "none",
                  padding: 19,
                  transition: "border-color 0.2s ease",
                }}
              >
                <div style={{ fontSize: 24, color: "#85baff" }}>
                  {item.icon}
                </div>
                <h3 style={{ fontSize: 16, margin: "13px 0 6px" }}>
                  {item.title}
                </h3>
                <p className="muted" style={{ fontSize: 11, lineHeight: 1.7 }}>
                  {item.description}
                </p>
                <div
                  style={{
                    color: "#85baff",
                    fontSize: 12,
                    marginTop: 12,
                  }}
                >
                  Open management →
                </div>
              </a>
            ))}
          </div>
        </section>

        <p
          className="muted"
          style={{
            fontSize: 11,
            lineHeight: 1.8,
            borderTop: "1px solid rgba(120,150,210,0.13)",
            paddingTop: 17,
          }}
        >
          ADMIN DATA NOTE: Skill-gap figures are based on student
          self-assessments. They are indicative and are not independently
          verified skill measurements.
        </p>
      </div>
    </Frame>
  );
}
