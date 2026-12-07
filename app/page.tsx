
import Link from "next/link";
import { Frame } from "@/components/Frame";

const modules = [
  {
    number: "01",
    code: "DIAGNOSTICS",
    title: "Know your current level.",
    description:
      "Evaluate your technical abilities, people skills, academic background and practical experience.",
    icon: "◈",
    color: "#54caff",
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
    color: "#a68aff",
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
    color: "#49e6b1",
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
    color: "#ffb86b",
    href: "/progress",
    action: "View progress",
  },
];

export default function Home() {
  return (
    <Frame>
      <div style={{ overflow: "hidden" }}>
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
                "radial-gradient(circle, rgba(75,105,255,0.15), transparent 68%)",
              filter: "blur(25px)",
              pointerEvents: "none",
            }}
          />

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1.05fr 0.95fr",
              alignItems: "center",
              gap: 45,
              position: "relative",
            }}
          >
            <div className="fade-up">
              <div
                className="pill"
                style={{
                  marginBottom: 25,
                  padding: "9px 14px",
                  letterSpacing: 1.5,
                }}
              >
                <span style={{ color: "#49e6b1" }}>●</span>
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
                  color: "#a8b6d2",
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
                  color: "#8292b0",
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
            <div
              style={{
                position: "relative",
                minWidth: 0,
                padding: "15px 0",
              }}
            >
              <div
                className="card"
                style={{
                  position: "relative",
                  padding: 24,
                  borderRadius: 25,
                  background:
                    "linear-gradient(145deg, rgba(19,30,61,0.96), rgba(8,12,27,0.98))",
                  borderColor: "rgba(111,151,255,0.27)",
                  boxShadow:
                    "0 30px 100px rgba(0,0,0,0.4), 0 0 60px rgba(66,111,255,0.1)",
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
                    style={{ color: "#49e6b1" }}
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
                    className="float"
                    style={{
                      position: "relative",
                      width: 215,
                      height: 215,
                      display: "grid",
                      placeItems: "center",
                      borderRadius: "50%",
                      background:
                        "radial-gradient(circle, rgba(55,106,255,0.16), rgba(9,15,36,0.1) 68%)",
                      border: "1px solid rgba(100,157,255,0.2)",
                      boxShadow:
                        "0 0 55px rgba(70,112,255,0.13), inset 0 0 35px rgba(70,112,255,0.1)",
                    }}
                  >
                    <div
                      style={{
                        position: "absolute",
                        inset: 12,
                        borderRadius: "50%",
                        border: "1px dashed rgba(107,173,255,0.32)",
                      }}
                    />

                    <div
                      style={{
                        position: "absolute",
                        inset: 31,
                        borderRadius: "50%",
                        border: "1px solid rgba(107,173,255,0.2)",
                      }}
                    />

                    <div
                      style={{
                        position: "absolute",
                        width: 7,
                        height: 7,
                        borderRadius: "50%",
                        background: "#56d1ff",
                        top: 24,
                        right: 48,
                        boxShadow: "0 0 15px #56d1ff",
                      }}
                    />

                    <div
                      style={{
                        position: "absolute",
                        width: 6,
                        height: 6,
                        borderRadius: "50%",
                        background: "#a68aff",
                        bottom: 40,
                        left: 26,
                        boxShadow: "0 0 14px #a68aff",
                      }}
                    />

                    <div style={{ textAlign: "center", zIndex: 1 }}>
                      <div
                        style={{
                          fontSize: 49,
                          fontWeight: 900,
                          letterSpacing: "-0.07em",
                          lineHeight: 1,
                          background:
                            "linear-gradient(120deg, white, #61cfff, #9881ff)",
                          backgroundClip: "text",
                          WebkitBackgroundClip: "text",
                          color: "transparent",
                        }}
                      >
                        78%
                      </div>

                      <div
                        style={{
                          color: "#9eafd0",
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
                      "1px solid rgba(130,160,255,0.13)",
                  }}
                >
                  <span style={{ fontSize: 13, fontWeight: 700 }}>
                    SKILL ANALYSIS
                  </span>
                  <span
                    style={{
                      color: "#8293b5",
                      fontSize: 10,
                      letterSpacing: 1,
                    }}
                  >
                    SAMPLE PROFILE
                  </span>
                </div>

                {[
                  ["Communication", 80, "#56caff"],
                  ["Excel & analytics", 60, "#9c83ff"],
                  ["Problem solving", 100, "#48e2ae"],
                  ["SQL fundamentals", 40, "#ffb86b"],
                ].map(([name, value, color]) => (
                  <div key={String(name)} style={{ marginBottom: 15 }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: 12,
                        marginBottom: 7,
                      }}
                    >
                      <span style={{ color: "#c6d2e9" }}>
                        {name}
                      </span>
                      <span style={{ color: "#8798ba" }}>
                        {value}%
                      </span>
                    </div>

                    <div
                      style={{
                        height: 5,
                        background: "#202a46",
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
                    background: "rgba(72,226,174,0.06)",
                    border: "1px solid rgba(72,226,174,0.14)",
                    color: "#9de9ce",
                    fontSize: 11,
                    textAlign: "center",
                  }}
                >
                  ◈ A clearer picture of your next step.
                </div>

                <p
                  style={{
                    fontSize: 10,
                    color: "#71809e",
                    textAlign: "center",
                    marginBottom: 0,
                  }}
                >
                  Illustrative preview only. Not a real student result.
                </p>
              </div>

              <div
                style={{
                  position: "absolute",
                  top: 0,
                  right: -12,
                  background: "#101b36",
                  border: "1px solid rgba(104,158,255,0.24)",
                  padding: "10px 14px",
                  borderRadius: 12,
                  color: "#b6d9ff",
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
              "linear-gradient(90deg, transparent, rgba(90,150,255,0.5), transparent)",
            margin: "5px 0 60px",
          }}
        />

        {/* INTRODUCTION */}
        <section style={{ marginBottom: 65 }}>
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
            <span className="gradient"> Your skills show what you can do.</span>
          </h2>

          <p
            style={{
              maxWidth: 680,
              lineHeight: 1.9,
              color: "#9baac7",
            }}
          >
            Education is one part of your professional journey.
            Understanding your abilities, identifying what needs
            improvement and taking action can help you make more
            informed career decisions.
          </p>
        </section>

        {/* MODULES */}
        <section style={{ marginBottom: 85 }}>
          <div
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
                color: "#8192b1",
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
                    "linear-gradient(145deg, rgba(17,26,51,0.95), rgba(8,12,25,0.98))",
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
                    color: "#7486a9",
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
                    color: "#93a2bf",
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
          className="card"
          style={{
            position: "relative",
            overflow: "hidden",
            textAlign: "center",
            padding: "65px 25px",
            marginBottom: 35,
            borderRadius: 25,
            background:
              "radial-gradient(ellipse at 50% 120%, rgba(77,104,255,0.27), transparent 60%), linear-gradient(135deg, #111b3a, #090e20)",
            borderColor: "rgba(108,155,255,0.28)",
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
              color: "#a0afcd",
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
              color: "#7184a8",
            }}
          >
            SKILL OS / CAREER INTELLIGENCE SYSTEM
          </div>
        </section>
      </div>
    </Frame>
  );
}
