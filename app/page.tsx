
import type { Metadata } from "next";
import Link from "next/link";
import { Frame } from "@/components/Frame";

export const metadata: Metadata = {
  title: "Free Skill Gap Calculator for Students | SKILL OS",
  description:
    "Use SKILL OS, a free skill gap calculator for college students, to assess your technical and soft skills, explore career options, identify skill gaps and build a personalised learning roadmap.",
};

const modules = [
  {
    number: "01",
    code: "DIAGNOSTICS",
    title: "Know your current level.",
    description:
      "Evaluate your technical abilities, people skills, academic background and practical experience.",
    icon: "◈",
    color: "#00e6a0",
    href: "/assessment",
    action: "Run diagnostics",
  },
  {
    number: "02",
    code: "CAREER INTELLIGENCE",
    title: "Discover your direction.",
    description:
      "Explore career paths and understand how your current abilities match different professional roles.",
    icon: "◎",
    color: "#80e8bd",
    href: "/careers",
    action: "Explore careers",
  },
  {
    number: "03",
    code: "LEARNING ENGINE",
    title: "Build what you're missing.",
    description:
      "Find learning resources and create a practical roadmap to strengthen your skill profile.",
    icon: "⌘",
    color: "#49d9a0",
    href: "/roadmap",
    action: "Build your roadmap",
  },
  {
    number: "04",
    code: "PROGRESS MONITOR",
    title: "Turn learning into growth.",
    description:
      "Track your activities, learning progress and the effort you invest in your development.",
    icon: "↗",
    color: "#b3f2d3",
    href: "/progress",
    action: "View progress",
  },
];

export default function Home() {
  return (
    <Frame>
      <style>{`
        .skill-home {
          width: 100%;
          min-width: 0;
          overflow: hidden;
        }

        .home-hero-grid {
          display: grid;
          grid-template-columns: 1.05fr 0.95fr;
          align-items: center;
          gap: 45px;
          position: relative;
          min-width: 0;
        }

        .home-hero-copy,
        .home-visual {
          min-width: 0;
          width: 100%;
        }

        .home-visual {
          position: relative;
          padding: 15px 0;
        }

        @media (max-width: 760px) {
          .skill-home {
            width: 100%;
            max-width: 100%;
            overflow: hidden;
          }

          .home-hero-grid {
            grid-template-columns: minmax(0, 1fr) !important;
            gap: 32px !important;
          }

          .home-hero-copy {
            width: 100%;
            max-width: 100%;
          }

          .home-hero-copy .pill {
            max-width: 100%;
            white-space: normal;
            flex-wrap: wrap;
            line-height: 1.6;
          }

          .home-hero-copy h1 {
            font-size: clamp(43px, 11vw, 64px) !important;
            line-height: 1.02 !important;
            overflow-wrap: normal;
          }

          .home-hero-copy > p {
            font-size: 15px !important;
            line-height: 1.8 !important;
          }

          .home-visual {
            width: 100%;
            padding: 10px 0 0 !important;
          }

          .home-visual > .card {
            width: 100%;
            padding: 19px !important;
            border-radius: 19px !important;
          }

          .home-visual .home-match-circle {
            width: 190px !important;
            height: 190px !important;
          }

          .home-visual .home-match-score {
            font-size: 43px !important;
          }

          .home-visual .home-status {
            top: -7px !important;
            right: 8px !important;
            z-index: 2;
            font-size: 9px !important;
            padding: 8px 10px !important;
          }

          .home-introduction {
            margin-bottom: 45px !important;
          }

          .home-seo {
            padding: 25px 19px !important;
            margin-bottom: 50px !important;
          }

          .home-modules {
            margin-bottom: 55px !important;
          }

          .home-modules-heading {
            align-items: flex-start !important;
          }

          .home-modules-heading h2 {
            font-size: 28px !important;
          }

          .home-final-cta {
            padding: 42px 19px !important;
          }

          .home-final-cta h2 {
            font-size: clamp(30px, 8vw, 43px) !important;
          }
        }

        @media (max-width: 420px) {
          .home-hero-copy h1 {
            font-size: 43px !important;
          }

          .home-hero-copy > div[style*="display: flex"] {
            gap: 9px !important;
          }

          .home-hero-copy .btn {
            width: 100%;
            text-align: center;
            justify-content: center;
          }

          .home-visual > .card {
            padding: 16px !important;
          }

          .home-visual .home-match-circle {
            width: 175px !important;
            height: 175px !important;
          }

          .home-visual .home-match-score {
            font-size: 39px !important;
          }
        }
      `}</style>

      <div className="skill-home">
        {/* HERO */}
        <section
          style={{
            position: "relative",
            padding: "75px 0 85px",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: 20,
              right: "-10%",
              width: 470,
              height: 470,
              borderRadius: "50%",
              background:
                "radial-gradient(circle, rgba(0,230,160,0.13), transparent 68%)",
              filter: "blur(25px)",
              pointerEvents: "none",
            }}
          />

          <div className="home-hero-grid">
            <div className="home-hero-copy fade-up">
              <div
                className="pill"
                style={{
                  marginBottom: 25,
                  padding: "9px 14px",
                  letterSpacing: 1.5,
                }}
              >
                <span style={{ color: "#00e6a0" }}>●</span>
                CAREER INTELLIGENCE / SYSTEM 01
              </div>

              <div className="eyebrow">
                Your potential has a direction.
              </div>

              <h1
                style={{
                  fontSize: "clamp(48px, 7vw, 82px)",
                  lineHeight: 0.99,
                  letterSpacing: "-0.075em",
                  margin: "22px 0",
                  maxWidth: 720,
                }}
              >
                Your future.
                <br />
                <span className="gradient">Decoded.</span>
              </h1>

              <p
                style={{
                  fontSize: 17,
                  lineHeight: 1.85,
                  color: "#b0c5b8",
                  maxWidth: 540,
                }}
              >
                Stop guessing what skills you need. Understand where
                you stand, discover career possibilities and build
                the abilities that move you forward.
              </p>

              <div
                style={{
                  display: "flex",
                  gap: 13,
                  flexWrap: "wrap",
                  marginTop: 32,
                }}
              >
                <Link
                  href="/assessment"
                  className="btn"
                  style={{
                    padding: "15px 23px",
                    fontSize: 14,
                  }}
                >
                  Initialize assessment ↗
                </Link>

                <Link
                  href="/how-it-works"
                  className="btn secondary"
                  style={{
                    padding: "15px 22px",
                    fontSize: 14,
                  }}
                >
                  Explore the system
                </Link>
              </div>

              <div
                style={{
                  display: "flex",
                  gap: 22,
                  flexWrap: "wrap",
                  marginTop: 34,
                  color: "#91a99b",
                  fontSize: 11,
                  letterSpacing: 1,
                }}
              >
                <span>✦ FREE TO START</span>
                <span>✦ STUDENT FOCUSED</span>
                <span>✦ ACTIONABLE INSIGHTS</span>
              </div>
            </div>

            {/* CAREER INTELLIGENCE VISUAL */}
            <div className="home-visual">
              <div
                className="card"
                style={{
                  position: "relative",
                  padding: 24,
                  borderRadius: 25,
                  background:
                    "linear-gradient(145deg, rgba(22,39,29,0.97), rgba(8,15,11,0.99))",
                  borderColor: "rgba(0,230,160,0.25)",
                  boxShadow:
                    "0 30px 100px rgba(0,0,0,0.4), 0 0 60px rgba(0,230,160,0.08)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 10,
                    flexWrap: "wrap",
                  }}
                >
                  <div>
                    <div className="eyebrow">
                      INTELLIGENCE PREVIEW
                    </div>
                    <div
                      style={{
                        fontSize: 19,
                        fontWeight: 800,
                        marginTop: 7,
                      }}
                    >
                      Career compatibility
                    </div>
                  </div>

                  <span
                    className="pill"
                    style={{ color: "#00e6a0" }}
                  >
                    DEMO DATA
                  </span>
                </div>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: "28px 0 20px",
                  }}
                >
                  <div
                    className="float home-match-circle"
                    style={{
                      position: "relative",
                      width: 215,
                      height: 215,
                      display: "grid",
                      placeItems: "center",
                      borderRadius: "50%",
                      background:
                        "radial-gradient(circle, rgba(0,230,160,0.14), rgba(9,20,13,0.1) 68%)",
                      border: "1px solid rgba(0,230,160,0.23)",
                      boxShadow:
                        "0 0 55px rgba(0,230,160,0.12), inset 0 0 35px rgba(0,230,160,0.08)",
                    }}
                  >
                    <div
                      style={{
                        position: "absolute",
                        inset: 12,
                        borderRadius: "50%",
                        border: "1px dashed rgba(0,230,160,0.32)",
                      }}
                    />

                    <div
                      style={{
                        position: "absolute",
                        inset: 31,
                        borderRadius: "50%",
                        border: "1px solid rgba(0,230,160,0.2)",
                      }}
                    />

                    <div
                      style={{
                        position: "absolute",
                        width: 7,
                        height: 7,
                        borderRadius: "50%",
                        background: "#00e6a0",
                        top: 24,
                        right: 48,
                        boxShadow: "0 0 15px #00e6a0",
                      }}
                    />

                    <div
                      style={{
                        position: "absolute",
                        width: 6,
                        height: 6,
                        borderRadius: "50%",
                        background: "#a8f5d4",
                        bottom: 40,
                        left: 26,
                        boxShadow: "0 0 14px #a8f5d4",
                      }}
                    />

                    <div style={{ textAlign: "center", zIndex: 1 }}>
                      <div
                        className="home-match-score"
                        style={{
                          fontSize: 49,
                          fontWeight: 900,
                          letterSpacing: "-0.07em",
                          lineHeight: 1,
                          background:
                            "linear-gradient(120deg, #ffffff, #00e6a0, #a8f5d4)",
                          backgroundClip: "text",
                          WebkitBackgroundClip: "text",
                          color: "transparent",
                        }}
                      >
                        78%
                      </div>

                      <div
                        style={{
                          color: "#a8c4b3",
                          fontSize: 10,
                          letterSpacing: 2,
                          marginTop: 9,
                        }}
                      >
                        MATCH SCORE
                      </div>
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 17,
                    paddingBottom: 14,
                    borderBottom:
                      "1px solid rgba(0,230,160,0.13)",
                    gap: 8,
                  }}
                >
                  <span style={{ fontSize: 13, fontWeight: 700 }}>
                    SKILL ANALYSIS
                  </span>
                  <span
                    style={{
                      color: "#91a99b",
                      fontSize: 10,
                      letterSpacing: 1,
                    }}
                  >
                    SAMPLE PROFILE
                  </span>
                </div>

                {[
                  ["Communication", 80, "#00e6a0"],
                  ["Excel & analytics", 60, "#80e8bd"],
                  ["Problem solving", 100, "#49d9a0"],
                  ["SQL fundamentals", 40, "#b3f2d3"],
                ].map(([name, value, color]) => (
                  <div key={String(name)} style={{ marginBottom: 15 }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: 12,
                        marginBottom: 7,
                        gap: 10,
                      }}
                    >
                      <span style={{ color: "#c5d9cc" }}>
                        {name}
                      </span>
                      <span style={{ color: "#91a99b" }}>
                        {value}%
                      </span>
                    </div>

                    <div
                      style={{
                        height: 5,
                        background: "#26372d",
                        borderRadius: 20,
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          width: `${value}%`,
                          height: "100%",
                          background: color,
                          borderRadius: 20,
                          boxShadow: `0 0 12px ${color}`,
                        }}
                      />
                    </div>
                  </div>
                ))}

                <div
                  style={{
                    marginTop: 19,
                    padding: 12,
                    borderRadius: 12,
                    background: "rgba(0,230,160,0.06)",
                    border: "1px solid rgba(0,230,160,0.14)",
                    color: "#a8f5d4",
                    fontSize: 11,
                    textAlign: "center",
                  }}
                >
                  ◈ A clearer picture of your next step.
                </div>

                <p
                  style={{
                    fontSize: 10,
                    color: "#819789",
                    textAlign: "center",
                    marginBottom: 0,
                  }}
                >
                  Illustrative preview only. Not a real student result.
                </p>
              </div>

              <div
                className="home-status"
                style={{
                  position: "absolute",
                  top: 0,
                  right: -12,
                  background: "#14251b",
                  border: "1px solid rgba(0,230,160,0.24)",
                  padding: "10px 14px",
                  borderRadius: 12,
                  color: "#a8f5d4",
                  fontSize: 10,
                  letterSpacing: 1,
                  boxShadow: "0 10px 30px rgba(0,0,0,0.3)",
                }}
              >
                ◉ INTELLIGENCE ACTIVE
              </div>
            </div>
          </div>
        </section>

        {/* DIVIDER */}
        <div
          style={{
            height: 1,
            background:
              "linear-gradient(90deg, transparent, rgba(0,230,160,0.5), transparent)",
            margin: "5px 0 60px",
          }}
        />

        {/* INTRODUCTION */}
        <section
          className="home-introduction"
          style={{ marginBottom: 65 }}
        >
          <div className="eyebrow">THE PROBLEM / THE POSSIBILITY</div>

          <h2
            style={{
              fontSize: "clamp(30px, 4.5vw, 48px)",
              maxWidth: 700,
              margin: "15px 0",
              letterSpacing: "-0.05em",
            }}
          >
            A degree tells people what you studied.
            <span className="gradient">
              {" "}Your skills show what you can do.
            </span>
          </h2>

          <p
            style={{
              maxWidth: 680,
              lineHeight: 1.9,
              color: "#a9bfb0",
            }}
          >
            Education is one part of your professional journey.
            Understanding your abilities, identifying what needs
            improvement and taking action can help you make more
            informed career decisions.
          </p>
        </section>

        {/* SEO CONTENT */}
        <section
          className="home-seo"
          aria-labelledby="skill-assessment-heading"
          style={{
            marginBottom: 75,
            padding: "35px 30px",
            borderRadius: 20,
            background: "rgba(15,28,20,0.65)",
            border: "1px solid rgba(0,230,160,0.14)",
          }}
        >
          <div className="eyebrow">
            SKILL GAP CALCULATOR / BUILT FOR STUDENTS
          </div>

          <h2
            id="skill-assessment-heading"
            style={{
              fontSize: "clamp(27px, 4vw, 40px)",
              lineHeight: 1.2,
              letterSpacing: "-0.045em",
              margin: "15px 0",
              maxWidth: 850,
            }}
          >
            Free Skill Gap Calculator and Career Assessment for College Students
          </h2>

          <p
            style={{
              color: "#a9bfb0",
              lineHeight: 1.9,
              maxWidth: 850,
              fontSize: 14,
            }}
          >
            SKILL OS is a student-focused skill gap calculator that helps
            college students understand their current abilities and explore
            potential career paths. Whether you are studying BBA, BCom, BCA,
            MBA or another degree, you can assess your skills and identify
            areas that may need improvement.
          </p>

          <h3 style={{ fontSize: 19, marginTop: 28 }}>
            What can you do with SKILL OS?
          </h3>

          <ul
            style={{
              color: "#a9bfb0",
              lineHeight: 2,
              paddingLeft: 22,
              fontSize: 14,
            }}
          >
            <li>
              <strong style={{ color: "#d5e8dc" }}>
                Skill assessment:
              </strong>{" "}
              Evaluate technical skills, communication, teamwork,
              problem-solving and other abilities.
            </li>
            <li>
              <strong style={{ color: "#d5e8dc" }}>
                Career exploration:
              </strong>{" "}
              Explore professional roles and compare your current skill
              profile with career requirements.
            </li>
            <li>
              <strong style={{ color: "#d5e8dc" }}>
                Skill gap analysis:
              </strong>{" "}
              Identify skills that need improvement and understand where
              to focus your learning efforts.
            </li>
            <li>
              <strong style={{ color: "#d5e8dc" }}>
                Learning roadmap:
              </strong>{" "}
              Build a practical plan to work towards your career goals.
            </li>
            <li>
              <strong style={{ color: "#d5e8dc" }}>
                Progress tracking:
              </strong>{" "}
              Monitor learning activities and track your development.
            </li>
          </ul>

          <p
            style={{
              color: "#a9bfb0",
              lineHeight: 1.9,
              maxWidth: 850,
              fontSize: 14,
              marginTop: 22,
              marginBottom: 0,
            }}
          >
            The goal is simple: help students move beyond choosing a career
            based only on their degree. Understand your strengths, recognise
            skill gaps and take practical steps towards becoming career-ready.
          </p>
        </section>

        {/* MODULES */}
        <section
          className="home-modules"
          style={{ marginBottom: 85 }}
        >
          <div
            className="home-modules-heading"
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "end",
              flexWrap: "wrap",
              gap: 15,
              marginBottom: 27,
            }}
          >
            <div>
              <div className="eyebrow">SYSTEM MODULES / 04</div>
              <h2
                style={{
                  fontSize: 34,
                  margin: "10px 0 0",
                }}
              >
                Your development system.
              </h2>
            </div>

            <span
              style={{
                color: "#91a99b",
                fontSize: 11,
                letterSpacing: 1.5,
              }}
            >
              FOUR STEPS. ONE DIRECTION.
            </span>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fit, minmax(min(100%, 245px), 1fr))",
              gap: 16,
            }}
          >
            {modules.map((module) => (
              <div
                key={module.number}
                className="card"
                style={{
                  padding: 24,
                  minHeight: 265,
                  display: "flex",
                  flexDirection: "column",
                  background:
                    "linear-gradient(145deg, rgba(22,35,27,0.96), rgba(9,15,11,0.99))",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span
                    style={{
                      color: module.color,
                      fontSize: 11,
                      letterSpacing: 2,
                      fontWeight: 900,
                    }}
                  >
                    MODULE {module.number}
                  </span>

                  <span
                    style={{
                      fontSize: 25,
                      color: module.color,
                    }}
                  >
                    {module.icon}
                  </span>
                </div>

                <div
                  style={{
                    color: "#819789",
                    fontSize: 9,
                    letterSpacing: 1.6,
                    marginTop: 23,
                  }}
                >
                  {module.code}
                </div>

                <h3
                  style={{
                    fontSize: 20,
                    margin: "9px 0",
                  }}
                >
                  {module.title}
                </h3>

                <p
                  style={{
                    color: "#a1b6a8",
                    fontSize: 13,
                    lineHeight: 1.8,
                    marginTop: 0,
                  }}
                >
                  {module.description}
                </p>

                <Link
                  href={module.href}
                  style={{
                    color: module.color,
                    fontSize: 12,
                    fontWeight: 800,
                    marginTop: "auto",
                    paddingTop: 18,
                  }}
                >
                  {module.action} ↗
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* FINAL CTA */}
        <section
          className="card home-final-cta"
          style={{
            position: "relative",
            overflow: "hidden",
            textAlign: "center",
            padding: "65px 25px",
            marginBottom: 35,
            borderRadius: 25,
            background:
              "radial-gradient(ellipse at 50% 120%, rgba(0,230,160,0.18), transparent 60%), linear-gradient(135deg, #14251b, #090f0b)",
            borderColor: "rgba(0,230,160,0.25)",
          }}
        >
          <div className="eyebrow">
            YOUR NEXT CHAPTER STARTS HERE
          </div>

          <h2
            style={{
              fontSize: "clamp(34px, 5vw, 55px)",
              letterSpacing: "-0.06em",
              margin: "18px 0",
            }}
          >
            Don't just plan a career.
            <br />
            <span className="gradient">Prepare for one.</span>
          </h2>

          <p
            style={{
              maxWidth: 550,
              margin: "0 auto",
              color: "#a9bfb0",
              lineHeight: 1.8,
              fontSize: 14,
            }}
          >
            Start understanding your skills and take the first
            practical step towards your professional goals.
          </p>

          <Link
            href="/assessment"
            className="btn"
            style={{
              marginTop: 27,
              padding: "15px 26px",
            }}
          >
            Discover your skill profile ↗
          </Link>

          <div
            style={{
              marginTop: 22,
              fontSize: 10,
              letterSpacing: 1.5,
              color: "#91a99b",
            }}
          >
            SKILL OS / CAREER INTELLIGENCE SYSTEM
          </div>
        </section>
      </div>
    </Frame>
  );
}
