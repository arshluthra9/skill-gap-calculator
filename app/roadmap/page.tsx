
"use client";

import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { Frame } from "@/components/Frame";
import { supabase } from "@/lib/supabase";

type RoadmapDay = {
  day: number;
  title: string;
  task: string;
  skill: string;
  completed: boolean;
};

type RoadmapPlan = {
  career?: string;
  days?: RoadmapDay[];
};

type SkillRequirement = {
  required_level: number;
  weight: number;
  career_roles: { title: string } | null;
  skills: { name: string } | null;
};

const weeklyTitles = [
  "Build your foundation",
  "Practise your skills",
  "Apply what you learned",
  "Review and improve",
];

const tasks = [
  "Understand the basics and learn key concepts.",
  "Watch beginner lessons and make short notes.",
  "Practise simple exercises.",
  "Solve practical examples.",
  "Revise the concepts you learned.",
  "Complete a guided practice activity.",
  "Review your progress and identify weak areas.",
  "Practise with a real-world example.",
  "Build a small project using this skill.",
  "Improve your project and fix mistakes.",
  "Prepare a short explanation of what you learned.",
  "Review your work and update your skill rating.",
];

const panel: CSSProperties = {
  background: "linear-gradient(145deg, #111b15, #0b110e)",
  border: "1px solid rgba(0, 230, 160, 0.13)",
  borderRadius: 20,
  padding: 22,
};

const emerald = "#00e6a0";
const mutedGreen = "#9bb9aa";

export default function Roadmap() {
  const [days, setDays] = useState<RoadmapDay[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [career, setCareer] = useState("Your target career");
  const [roadmapId, setRoadmapId] = useState<string | null>(null);

  useEffect(() => {
    loadRoadmap();
  }, []);

  async function loadRoadmap() {
    setLoading(true);
    setMessage("");

    if (!supabase) {
      setMessage("Supabase is not configured. Please try again later.");
      setLoading(false);
      return;
    }

    try {
      const { data: userData, error: userError } =
        await supabase.auth.getUser();

      if (userError || !userData.user) {
        setMessage("Please log in to view your learning roadmap.");
        setLoading(false);
        return;
      }

      const userId = userData.user.id;

      const { data: existing, error: existingError } =
        await supabase
          .from("roadmaps")
          .select("id, title, plan")
          .eq("student_id", userId)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle();

      if (existingError) throw existingError;

      const existingPlan = existing?.plan as RoadmapPlan | null;

      if (existing && existingPlan?.days?.length) {
        setDays(existingPlan.days);
        setCareer(existingPlan.career || "Your target career");
        setRoadmapId(existing.id);
        setLoading(false);
        return;
      }

      const { data: assessment, error: assessmentError } =
        await supabase
          .from("assessments")
          .select("id, answers")
          .eq("student_id", userId)
          .eq("status", "completed")
          .order("updated_at", { ascending: false })
          .limit(1)
          .maybeSingle();

      if (assessmentError) throw assessmentError;

      if (!assessment) {
        setMessage(
          "Complete your skill assessment first to generate your roadmap."
        );
        setLoading(false);
        return;
      }

      const ratings =
        (assessment.answers as Record<string, any>)?.ratings || {};

      const { data: skills, error: skillsError } =
        await supabase
          .from("skills")
          .select("id, name");

      if (skillsError) throw skillsError;

      const { data: requirements, error: requirementsError } =
        await supabase
          .from("career_skill_requirements")
          .select(
            "required_level, weight, career_roles(title), skills(name)"
          );

      if (requirementsError) throw requirementsError;

      const careerScores: Record<
        string,
        { score: number; total: number }
      > = {};

      (requirements as unknown as SkillRequirement[] || []).forEach(
        (item) => {
          const title = item.career_roles?.title;
          const skillName = item.skills?.name;

          if (!title || !skillName) return;

          if (!careerScores[title]) {
            careerScores[title] = { score: 0, total: 0 };
          }

          const rating = Number(ratings[skillName] || 0);
          const required = Math.max(
            Number(item.required_level || 1),
            1
          );
          const weight = Math.max(Number(item.weight || 1), 0);

          careerScores[title].score +=
            Math.min(rating / required, 1) * weight;

          careerScores[title].total += weight;
        }
      );

      const bestCareer = Object.entries(careerScores).sort(
        (a, b) => {
          const scoreA = a[1].total
            ? a[1].score / a[1].total
            : 0;

          const scoreB = b[1].total
            ? b[1].score / b[1].total
            : 0;

          return scoreB - scoreA;
        }
      )[0];

      const targetCareer =
        bestCareer?.[0] || "Career development";

      setCareer(targetCareer);

      const priorities = (skills || [])
        .map((skill: { id: string; name: string }) => ({
          name: skill.name,
          rating: Number(ratings[skill.name] || 0),
        }))
        .filter((skill) => skill.rating < 4)
        .sort((a, b) => a.rating - b.rating)
        .slice(0, 5);

      const selectedPriorities = priorities.length
        ? priorities
        : [{ name: "Practical project work", rating: 3 }];

      const generatedDays: RoadmapDay[] = Array.from(
        { length: 30 },
        (_, index) => {
          const priority =
            selectedPriorities[index % selectedPriorities.length];

          const isReviewDay = index % 7 === 6;

          return {
            day: index + 1,
            title: isReviewDay
              ? `Day ${index + 1}: Weekly review`
              : `Day ${index + 1}: ${priority.name}`,
            task: isReviewDay
              ? `Review your progress in ${priority.name}. Practise again where needed.`
              : tasks[index % tasks.length],
            skill: priority.name,
            completed: false,
          };
        }
      );

      const plan: RoadmapPlan & {
        created_at: string;
      } = {
        career: targetCareer,
        days: generatedDays,
        created_at: new Date().toISOString(),
      };

      const { data: saved, error: saveError } =
        await supabase
          .from("roadmaps")
          .insert({
            student_id: userId,
            assessment_id: assessment.id,
            title: `30-day roadmap for ${targetCareer}`,
            plan,
          })
          .select("id")
          .single();

      if (saveError) throw saveError;

      setDays(generatedDays);
      setRoadmapId(saved.id);
      setMessage("Your personalised roadmap has been created!");
    } catch (error: unknown) {
      console.error("Roadmap error:", error);

      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    }

    setLoading(false);
  }

  async function toggleDay(dayNumber: number) {
    if (!supabase) {
      setMessage("Supabase is not configured.");
      return;
    }

    if (!roadmapId) return;

    const previousDays = days;

    const updatedDays = days.map((day) =>
      day.day === dayNumber
        ? { ...day, completed: !day.completed }
        : day
    );

    setDays(updatedDays);
    setSaving(true);
    setMessage("");

    const { error } = await supabase
      .from("roadmaps")
      .update({
        plan: {
          career,
          days: updatedDays,
          updated_at: new Date().toISOString(),
        },
      })
      .eq("id", roadmapId);

    if (error) {
      setDays(previousDays);
      setMessage("Progress could not be saved. Please try again.");
    }

    setSaving(false);
  }

  const completed = days.filter((day) => day.completed).length;

  const progress = days.length
    ? Math.round((completed / days.length) * 100)
    : 0;

  const currentDay =
    days.find((day) => !day.completed)?.day || 30;

  const currentWeek = Math.min(
    Math.floor((currentDay - 1) / 7),
    3
  );

  return (
    <Frame>
      <style jsx global>{`
        @keyframes roadmapFadeUp {
          from {
            opacity: 0;
            transform: translateY(18px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes roadmapRotate {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        @keyframes roadmapPulse {
          0%, 100% {
            box-shadow: 0 0 0 rgba(0, 230, 160, 0);
          }
          50% {
            box-shadow: 0 0 22px rgba(0, 230, 160, 0.22);
          }
        }

        @keyframes roadmapShimmer {
          0% {
            background-position: 150% 0;
          }
          100% {
            background-position: -150% 0;
          }
        }

        .roadmap-hero {
          animation: roadmapFadeUp 0.65s ease both;
        }

        .roadmap-orbit {
          animation: roadmapRotate 28s linear infinite;
        }

        .roadmap-progress {
          transition: width 0.7s cubic-bezier(.2,.8,.2,1);
        }

        .roadmap-week {
          animation: roadmapFadeUp 0.5s ease both;
          transition: transform 0.22s ease, border-color 0.22s ease,
            background 0.22s ease;
        }

        .roadmap-week:hover {
          transform: translateY(-3px);
          border-color: rgba(0, 230, 160, 0.4) !important;
        }

        .roadmap-day {
          animation: roadmapFadeUp 0.5s ease both;
          transition: transform 0.22s ease, border-color 0.22s ease,
            box-shadow 0.22s ease, opacity 0.22s ease;
        }

        .roadmap-day:hover {
          transform: translateY(-4px);
          border-color: rgba(0, 230, 160, 0.38) !important;
          box-shadow: 0 13px 30px rgba(0, 0, 0, 0.2),
            0 0 18px rgba(0, 230, 160, 0.045);
        }

        .roadmap-day-completed {
          animation: roadmapPulse 1.1s ease;
        }

        .roadmap-phase-line {
          background: linear-gradient(
            90deg,
            #00e6a0,
            rgba(0, 230, 160, 0.12)
          );
        }

        .roadmap-check {
          transition: transform 0.18s ease;
        }

        .roadmap-check:checked {
          transform: scale(1.12);
        }

        .roadmap-loading-dot {
          display: inline-block;
          animation: roadmapPulse 1.2s ease infinite;
        }

        @media (prefers-reduced-motion: reduce) {
          .roadmap-hero,
          .roadmap-orbit,
          .roadmap-week,
          .roadmap-day,
          .roadmap-day-completed,
          .roadmap-loading-dot {
            animation: none !important;
          }

          .roadmap-week,
          .roadmap-day,
          .roadmap-progress,
          .roadmap-check {
            transition: none !important;
          }

          .roadmap-week:hover,
          .roadmap-day:hover {
            transform: none;
          }
        }
      `}</style>

      <div style={{ maxWidth: 1100, margin: "0 auto", paddingBottom: 60 }}>

        {/* HERO */}
        <section
          className="roadmap-hero"
          style={{
            position: "relative",
            overflow: "hidden",
            borderRadius: 25,
            padding: "34px 28px",
            background:
              "radial-gradient(ellipse at 85% 15%, rgba(0,230,160,.17), transparent 42%), linear-gradient(120deg, #12251b, #080d0a 75%)",
            border: "1px solid rgba(0,230,160,.2)",
            marginBottom: 23,
          }}
        >
          <div
            className="roadmap-orbit"
            style={{
              position: "absolute",
              width: 240,
              height: 240,
              right: -45,
              top: -90,
              borderRadius: "50%",
              border: "1px solid rgba(0,230,160,.17)",
              boxShadow: "0 0 90px rgba(0,230,160,.12)",
            }}
          />

          <div
            className="roadmap-orbit"
            style={{
              position: "absolute",
              width: 175,
              height: 175,
              right: -12,
              top: -57,
              borderRadius: "50%",
              border: "1px dashed rgba(0,230,160,.13)",
              animationDirection: "reverse",
              animationDuration: "38s",
            }}
          />

          <div style={{ position: "relative", zIndex: 1, maxWidth: 650 }}>
            <div className="eyebrow">
              SKILL OS / MISSION CONTROL
            </div>

            <h1
              style={{
                fontSize: "clamp(32px, 5vw, 48px)",
                lineHeight: 1.08,
                letterSpacing: "-1.8px",
                margin: "16px 0",
              }}
            >
              Your future isn't
              <br />
              random. It's <span className="gradient">a roadmap.</span>
            </h1>

            <p
              className="muted"
              style={{
                fontSize: 15,
                lineHeight: 1.8,
                maxWidth: 520,
              }}
            >
              Thirty days. One career direction. A series of small
              actions that move you closer to the professional
              you want to become.
            </p>

            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 9,
                marginTop: 21,
              }}
            >
              <span className="pill">◈ 30-day plan</span>
              <span className="pill">✦ Personalised activities</span>
              <span className="pill">↗ Track your progress</span>
            </div>
          </div>
        </section>

        {/* LOADING */}
        {loading ? (
          <div
            style={{
              ...panel,
              textAlign: "center",
              padding: 45,
            }}
          >
            <div
              className="roadmap-loading-dot"
              style={{
                fontSize: 34,
                marginBottom: 12,
                color: emerald,
              }}
            >
              ◌
            </div>
            <h3>Building your learning path...</h3>
            <p className="muted">
              Analysing your career direction and skill priorities.
            </p>
          </div>
        ) : (
          <>
            {message && (
              <div
                style={{
                  ...panel,
                  marginBottom: 22,
                  borderColor: "rgba(0,230,160,.25)",
                  color: "#baf8df",
                  fontSize: 13,
                  animation: "roadmapFadeUp .4s ease both",
                }}
              >
                ✦ {message}
              </div>
            )}

            {days.length > 0 && (
              <>
                {/* PROGRESS OVERVIEW */}
                <section
                  style={{
                    ...panel,
                    marginBottom: 25,
                    background:
                      "linear-gradient(145deg, #14251b, #0b110e)",
                    animation: "roadmapFadeUp .55s ease both",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      flexWrap: "wrap",
                      gap: 15,
                    }}
                  >
                    <div>
                      <div className="eyebrow">
                        YOUR TARGET CAREER
                      </div>
                      <h2
                        style={{
                          fontSize: 25,
                          margin: "9px 0 5px",
                        }}
                      >
                        {career}
                      </h2>
                      <p className="muted" style={{ fontSize: 13, margin: 0 }}>
                        Your personalised development mission
                      </p>
                    </div>

                    <div
                      style={{
                        textAlign: "center",
                        minWidth: 85,
                        padding: 13,
                        borderRadius: 16,
                        background: "rgba(0,230,160,.09)",
                        border: "1px solid rgba(0,230,160,.2)",
                      }}
                    >
                      <div
                        style={{
                          fontSize: 27,
                          fontWeight: 800,
                          color: emerald,
                        }}
                      >
                        {progress}%
                      </div>
                      <div
                        style={{
                          color: mutedGreen,
                          fontSize: 10,
                          letterSpacing: ".8px",
                        }}
                      >
                        COMPLETE
                      </div>
                    </div>
                  </div>

                  <div
                    style={{
                      height: 11,
                      background: "rgba(130,170,145,.12)",
                      borderRadius: 20,
                      overflow: "hidden",
                      marginTop: 24,
                    }}
                  >
                    <div
                      className="roadmap-progress"
                      style={{
                        width: `${progress}%`,
                        height: "100%",
                        background:
                          "linear-gradient(90deg, #00a875, #00e6a0)",
                        borderRadius: 20,
                        boxShadow: "0 0 15px rgba(0,230,160,.25)",
                      }}
                    />
                  </div>

                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      flexWrap: "wrap",
                      gap: 10,
                      marginTop: 12,
                    }}
                  >
                    <span className="muted" style={{ fontSize: 12 }}>
                      {completed} of {days.length} days completed
                    </span>
                    <span className="muted" style={{ fontSize: 12 }}>
                      {days.length - completed} days remaining
                    </span>
                  </div>

                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns:
                        "repeat(auto-fit, minmax(125px, 1fr))",
                      gap: 10,
                      marginTop: 20,
                    }}
                  >
                    {[
                      { label: "TOTAL DAYS", value: days.length },
                      { label: "COMPLETED", value: completed },
                      { label: "REMAINING", value: days.length - completed },
                    ].map((item, index) => (
                      <div
                        key={item.label}
                        style={{
                          padding: 14,
                          borderRadius: 13,
                          background: "rgba(0,230,160,.045)",
                          border: "1px solid rgba(0,230,160,.1)",
                          animation: `roadmapFadeUp .45s ease ${index * 0.1}s both`,
                        }}
                      >
                        <div className="eyebrow">{item.label}</div>
                        <div
                          style={{
                            fontSize: 25,
                            fontWeight: 750,
                            marginTop: 7,
                          }}
                        >
                          {item.value.toString().padStart(2, "0")}
                        </div>
                      </div>
                    ))}
                  </div>

                  {saving && (
                    <p
                      className="muted"
                      style={{
                        fontSize: 12,
                        marginTop: 15,
                        marginBottom: 0,
                      }}
                    >
                      ◌ Saving your progress...
                    </p>
                  )}
                </section>

                {/* WEEKLY TIMELINE */}
                <div style={{ marginBottom: 27 }}>
                  <div className="eyebrow">YOUR LEARNING JOURNEY</div>
                  <h2 style={{ fontSize: 24, margin: "7px 0 17px" }}>
                    Four stages. Thirty days.
                  </h2>

                  <div
                    style={{
                      position: "relative",
                      display: "grid",
                      gridTemplateColumns:
                        "repeat(auto-fit, minmax(145px, 1fr))",
                      gap: 10,
                    }}
                  >
                    {weeklyTitles.map((title, week) => {
                      const weekDays = days.filter(
                        (day) =>
                          day.day >= week * 7 + 1 &&
                          day.day <= (week === 3 ? 30 : (week + 1) * 7)
                      );

                      const weekCompleted = weekDays.filter(
                        (day) => day.completed
                      ).length;

                      const weekFinished =
                        weekDays.length > 0 &&
                        weekCompleted === weekDays.length;

                      const isCurrent = week === currentWeek;

                      return (
                        <div
                          key={week}
                          className="roadmap-week"
                          style={{
                            position: "relative",
                            padding: 16,
                            borderRadius: 15,
                            border: isCurrent
                              ? "1px solid rgba(0,230,160,.4)"
                              : "1px solid rgba(0,230,160,.12)",
                            background: isCurrent
                              ? "rgba(0,230,160,.09)"
                              : "rgba(0,230,160,.025)",
                            animationDelay: `${week * 0.09}s`,
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                            }}
                          >
                            <span className="eyebrow">
                              WEEK 0{week + 1}
                            </span>
                            <span
                              style={{
                                color: weekFinished ? emerald : mutedGreen,
                                fontSize: 12,
                              }}
                            >
                              {weekFinished
                                ? "✓"
                                : `${weekCompleted}/${weekDays.length}`}
                            </span>
                          </div>

                          <div
                            style={{
                              fontSize: 13,
                              fontWeight: 700,
                              marginTop: 10,
                              lineHeight: 1.4,
                            }}
                          >
                            {title}
                          </div>

                          <div
                            style={{
                              height: 3,
                              borderRadius: 10,
                              background: "rgba(0,230,160,.1)",
                              overflow: "hidden",
                              marginTop: 13,
                            }}
                          >
                            <div
                              className="roadmap-progress"
                              style={{
                                height: "100%",
                                width: `${
                                  weekDays.length
                                    ? (weekCompleted / weekDays.length) * 100
                                    : 0
                                }%`,
                                background: emerald,
                              }}
                            />
                          </div>

                          {isCurrent && (
                            <div
                              style={{
                                color: emerald,
                                fontSize: 9,
                                fontWeight: 800,
                                letterSpacing: 1,
                                marginTop: 10,
                              }}
                            >
                              CURRENT PHASE
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* WEEKLY ACTIVITIES */}
                {weeklyTitles.map((weekTitle, week) => {
                  const weekDays = days.filter(
                    (day) =>
                      day.day >= week * 7 + 1 &&
                      day.day <= (week === 3 ? 30 : (week + 1) * 7)
                  );

                  const weekCompleted = weekDays.filter(
                    (day) => day.completed
                  ).length;

                  const weekProgress = weekDays.length
                    ? Math.round((weekCompleted / weekDays.length) * 100)
                    : 0;

                  return (
                    <section
                      key={week}
                      style={{
                        marginTop: 35,
                        animation: "roadmapFadeUp .5s ease both",
                        animationDelay: `${week * 0.08}s`,
                      }}
                    >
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
                          <div className="eyebrow">
                            PHASE 0{week + 1} / WEEK {week + 1}
                          </div>
                          <h2 style={{ fontSize: 23, margin: "7px 0 0" }}>
                            {weekTitle}
                          </h2>
                        </div>

                        <div style={{ minWidth: 100 }}>
                          <div
                            className="muted"
                            style={{
                              fontSize: 11,
                              textAlign: "right",
                              marginBottom: 6,
                            }}
                          >
                            {weekCompleted}/{weekDays.length} completed
                          </div>
                          <div
                            style={{
                              height: 5,
                              background: "rgba(130,170,145,.13)",
                              borderRadius: 10,
                              overflow: "hidden",
                            }}
                          >
                            <div
                              className="roadmap-progress"
                              style={{
                                height: "100%",
                                width: `${weekProgress}%`,
                                background:
                                  "linear-gradient(90deg, #00a875, #00e6a0)",
                                borderRadius: 10,
                              }}
                            />
                          </div>
                        </div>
                      </div>

                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns:
                            "repeat(auto-fit, minmax(240px, 1fr))",
                          gap: 13,
                        }}
                      >
                        {weekDays.map((day, dayIndex) => (
                          <article
                            key={day.day}
                            className={`roadmap-day ${
                              day.completed ? "roadmap-day-completed" : ""
                            }`}
                            style={{
                              ...panel,
                              padding: 18,
                              opacity: day.completed ? 0.78 : 1,
                              borderColor: day.completed
                                ? "rgba(0,230,160,.25)"
                                : "rgba(0,230,160,.13)",
                              background: day.completed
                                ? "linear-gradient(145deg, #12271d, #0b120e)"
                                : panel.background,
                              animationDelay: `${dayIndex * 0.055}s`,
                            }}
                          >
                            <div
                              style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                gap: 8,
                                marginBottom: 13,
                              }}
                            >
                              <span className="eyebrow">
                                DAY {String(day.day).padStart(2, "0")}
                              </span>

                              <span
                                style={{
                                  fontSize: 9,
                                  borderRadius: 20,
                                  padding: "5px 9px",
                                  background: day.completed
                                    ? "rgba(0,230,160,.12)"
                                    : "rgba(130,170,145,.08)",
                                  color: day.completed ? emerald : mutedGreen,
                                  border: "1px solid rgba(0,230,160,.13)",
                                  letterSpacing: 0.5,
                                  fontWeight: 750,
                                }}
                              >
                                {day.completed ? "COMPLETED" : "PENDING"}
                              </span>
                            </div>

                            <h3
                              style={{
                                fontSize: 16,
                                lineHeight: 1.4,
                                margin: "0 0 9px",
                              }}
                            >
                              {day.title}
                            </h3>

                            <p
                              className="muted"
                              style={{
                                fontSize: 12,
                                lineHeight: 1.7,
                                minHeight: 42,
                                margin: "0 0 14px",
                              }}
                            >
                              {day.task}
                            </p>

                            <div
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: 6,
                                padding: "6px 10px",
                                borderRadius: 20,
                                background: "rgba(0,230,160,.08)",
                                color: "#a8f5d7",
                                fontSize: 11,
                                marginBottom: 17,
                              }}
                            >
                              ◈ {day.skill}
                            </div>

                            <label
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 10,
                                paddingTop: 13,
                                borderTop: "1px solid rgba(0,230,160,.12)",
                                cursor: saving ? "wait" : "pointer",
                                fontSize: 12,
                                color: day.completed ? emerald : "#c3d9cc",
                              }}
                            >
                              <input
                                className="roadmap-check"
                                type="checkbox"
                                checked={day.completed}
                                disabled={saving}
                                onChange={() => toggleDay(day.day)}
                                style={{
                                  width: 16,
                                  height: 16,
                                  accentColor: emerald,
                                  cursor: saving ? "wait" : "pointer",
                                }}
                              />
                              {day.completed
                                ? "✓ Mission completed"
                                : "Mark mission complete"}
                            </label>
                          </article>
                        ))}
                      </div>
                    </section>
                  );
                })}

                {/* END NOTE */}
                <div
                  style={{
                    ...panel,
                    marginTop: 35,
                    textAlign: "center",
                    padding: 28,
                    background:
                      "radial-gradient(ellipse at center, rgba(0,230,160,.12), transparent 75%), #0c1510",
                    animation: "roadmapFadeUp .65s ease both",
                  }}
                >
                  <div
                    style={{
                      fontSize: 28,
                      marginBottom: 9,
                      color: emerald,
                    }}
                  >
                    ✦
                  </div>
                  <h2 style={{ fontSize: 21, margin: "0 0 8px" }}>
                    {progress === 100
                      ? "Mission accomplished."
                      : "Consistency beats intensity."}
                  </h2>
                  <p
                    className="muted"
                    style={{
                      fontSize: 13,
                      lineHeight: 1.7,
                      maxWidth: 480,
                      margin: "0 auto",
                    }}
                  >
                    {progress === 100
                      ? "You've completed all the activities in your 30-day learning roadmap. Keep building on what you've learned."
                      : "You don't need to master everything in one day. Complete one activity at a time and keep moving forward."}
                  </p>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </Frame>
  );
}
