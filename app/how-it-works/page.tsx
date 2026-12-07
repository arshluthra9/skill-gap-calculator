

import { Frame } from "@/components/Frame";

const steps = [
  {
    number: "01",
    phase: "YOUR PROFILE",
    title: "Start with yourself.",
    description:
      "Tell us about your degree, academic background, specialisation and the career areas that interest you.",
    detail: "ACADEMIC PROFILE + CAREER INTERESTS",
  },
  {
    number: "02",
    phase: "SKILL DISCOVERY",
    title: "Measure what you know.",
    description:
      "Rate your technical skills, people skills and practical experience on a scale of 0 to 5.",
    detail: "TECHNICAL + PEOPLE SKILLS",
  },
  {
    number: "03",
    phase: "CAREER INTELLIGENCE",
    title: "Discover your compatibility.",
    description:
      "Your skill profile is compared with career skill requirements to identify potential matches and development areas.",
    detail: "WEIGHTED CAREER MATCHING",
  },
  {
    number: "04",
    phase: "YOUR NEXT MOVE",
    title: "Turn insights into action.",
    description:
      "Review your skill gaps, explore relevant learning resources and follow a structured 30-day learning roadmap.",
    detail: "COURSES + LEARNING ROADMAP",
  },
];

export default function How() {
  return (
    <Frame>
      <main style={{ paddingBottom: 70 }}>
        <section
          className="hero"
          style={{
            padding: "55px 32px",
            position: "relative",
            overflow: "hidden",
            marginBottom: 35,
          }}
        >
          <div
            style={{
              position: "absolute",
              width: 260,
              height: 260,
              borderRadius: "50%",
              background: "rgba(0, 230, 160, 0.13)",
              filter: "blur(90px)",
              right: -50,
              top: -100,
              pointerEvents: "none",
            }}
          />

          <div className="eyebrow">SYSTEM GUIDE / HOW IT WORKS</div>

          <h1
            style={{
              fontSize: "clamp(2.5rem, 6vw, 4.3rem)",
              lineHeight: 1.08,
              maxWidth: 800,
              margin: "20px 0",
            }}
          >
            From self-assessment
            <br />
            to <span className="gradient">action.</span>
          </h1>

          <p
            className="muted"
            style={{ maxWidth: 650, lineHeight: 1.9, fontSize: 16 }}
          >
            Four stages take you from understanding your current abilities
            to building a clearer direction for your professional future.
          </p>

          <div
            style={{
              display: "flex",
              gap: 12,
              marginTop: 28,
              flexWrap: "wrap",
            }}
          >
            <span className="pill">04 STAGES</span>
            <span className="pill">0–5 SKILL SCALE</span>
            <span className="pill">30-DAY ROADMAP</span>
          </div>
        </section>

        <section style={{ marginBottom: 35 }}>
          <div className="eyebrow">THE WORKFLOW</div>

          <h2 style={{ fontSize: 27, margin: "12px 0 25px" }}>
            Your journey, mapped out.
          </h2>

          <div style={{ display: "grid", gap: 16 }}>
            {steps.map((step) => (
              <div
                key={step.number}
                className="card"
                style={{
                  padding: "25px 28px",
                  display: "grid",
                  gridTemplateColumns: "75px 1fr",
                  gap: 20,
                  alignItems: "start",
                  position: "relative",
                  overflow: "hidden",
                  borderColor: "rgba(0, 230, 160, 0.13)",
                }}
              >
                <div
                  style={{
                    fontSize: 30,
                    fontWeight: 800,
                    color: "#00e6a0",
                  }}
                >
                  {step.number}
                </div>

                <div>
                  <div className="eyebrow">{step.phase}</div>

                  <h3 style={{ fontSize: 21, margin: "10px 0" }}>
                    {step.title}
                  </h3>

                  <p
                    className="muted"
                    style={{ lineHeight: 1.8, maxWidth: 750, margin: 0 }}
                  >
                    {step.description}
                  </p>

                  <div
                    style={{
                      marginTop: 17,
                      fontSize: 10,
                      letterSpacing: 1.5,
                      color: "#00e6a0",
                      fontWeight: 800,
                    }}
                  >
                    {step.detail}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section
          className="card"
          style={{
            padding: 28,
            background:
              "linear-gradient(135deg, rgba(0,230,160,0.09), rgba(0,184,125,0.035))",
            borderColor: "rgba(0, 230, 160, 0.2)",
          }}
        >
          <div className="eyebrow">THE END RESULT</div>

          <h2 style={{ fontSize: 25, margin: "12px 0" }}>
            Clarity is the beginning. Progress is the goal.
          </h2>

          <p className="muted" style={{ lineHeight: 1.9, maxWidth: 760 }}>
            The platform brings your assessment, career matches, skill
            development priorities and learning activities together so
            you can make more informed decisions about your next steps.
          </p>

          <p className="muted" style={{ fontSize: 12, marginTop: 18 }}>
            Career matches are indicative guidance, not guarantees of
            employment or career success.
          </p>
        </section>
      </main>
    </Frame>
  );
}
