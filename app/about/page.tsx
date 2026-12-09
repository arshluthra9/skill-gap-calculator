
import type { Metadata } from "next";
import { Frame } from "@/components/Frame";

export const metadata: Metadata = {
  title: "About SKILL OS | Student Skill Assessment & Career Guidance",
  description:
    "Discover SKILL OS, a free educational platform helping college students assess their skills, identify skill gaps, explore career paths and build a personalised learning roadmap.",
  keywords: [
    "about SKILL OS",
    "student career guidance",
    "skill assessment platform",
    "skill gap analysis for students",
    "career planning for college students",
    "career development platform",
  ],
};

const principles = [
  {
    number: "01",
    title: "Know your starting point",
    description:
      "Understand your current skills, academic background and career interests through a structured self-assessment covering technical abilities, people skills and practical experience.",
  },
  {
    number: "02",
    title: "Discover the gap",
    description:
      "Compare your current abilities with skills commonly associated with different career paths. Recognise your strengths and identify areas where further learning may help.",
  },
  {
    number: "03",
    title: "Build your direction",
    description:
      "Turn your skill gaps into practical learning priorities and a structured 30-day roadmap designed to help you take meaningful steps towards your career goals.",
  },
];

export default function About() {
  return (
    <Frame>
      <main style={{ paddingBottom: 70 }}>
        {/* HERO */}
        <section
          className="hero"
          style={{
            position: "relative",
            overflow: "hidden",
            padding: "65px 35px",
            marginBottom: 35,
            background:
              "radial-gradient(ellipse at 90% 10%, rgba(0,230,160,0.16), transparent 42%), linear-gradient(135deg, #14251c, #080e0b 75%)",
            border: "1px solid rgba(0,230,160,0.16)",
          }}
        >
          <div
            style={{
              position: "absolute",
              width: 280,
              height: 280,
              borderRadius: "50%",
              background: "rgba(0,230,160,0.13)",
              filter: "blur(90px)",
              right: -70,
              top: -100,
              pointerEvents: "none",
            }}
          />

          <div style={{ position: "relative" }}>
            <div className="eyebrow">ABOUT THE PLATFORM / 001</div>

            <h1
              style={{
                fontSize: "clamp(2.5rem, 6vw, 4.5rem)",
                lineHeight: 1.08,
                maxWidth: 800,
                margin: "22px 0",
              }}
            >
              Career clarity
              <br />
              should be <span className="gradient">accessible.</span>
            </h1>

            <p
              className="muted"
              style={{
                maxWidth: 680,
                fontSize: 16,
                lineHeight: 1.9,
              }}
            >
              SKILL OS is a free student-focused skill assessment and
              career guidance platform. Your career journey shouldn't
              begin with confusion. It should begin with understanding
              what you know, what you need to learn, and where you want
              to go.
            </p>

            <div
              style={{
                display: "flex",
                gap: 12,
                flexWrap: "wrap",
                marginTop: 30,
              }}
            >
              <span className="pill">CAREER INTELLIGENCE</span>
              <span className="pill">SKILL ANALYSIS</span>
              <span className="pill">LEARNING DIRECTION</span>
            </div>
          </div>
        </section>

        {/* THE IDEA */}
        <section
          className="card"
          style={{
            padding: 30,
            marginBottom: 30,
            borderColor: "rgba(0,230,160,0.14)",
            background:
              "linear-gradient(145deg, rgba(17,29,23,0.96), rgba(9,15,12,0.98))",
          }}
        >
          <div className="eyebrow">THE IDEA BEHIND SKILL OS</div>

          <h2 style={{ fontSize: 27, margin: "15px 0" }}>
            Turning uncertainty into direction.
          </h2>

          <p
            className="muted"
            style={{ lineHeight: 1.9, maxWidth: 850 }}
          >
            SKILL OS, formerly known as Skill Gap Calculator, is an
            educational career guidance platform designed to help
            college students understand the skills commonly associated
            with different professional career paths.
          </p>

          <p
            className="muted"
            style={{ lineHeight: 1.9, maxWidth: 850 }}
          >
            Whether you are pursuing BBA, BCom, BCA, MBA or another
            degree, your academic qualification is only one part of
            your professional journey. Understanding your abilities
            and identifying areas for improvement can help you make
            more informed career decisions.
          </p>

          <p
            className="muted"
            style={{ lineHeight: 1.9, maxWidth: 850 }}
          >
            The platform helps students identify existing strengths,
            recognise areas that may need improvement, explore career
            possibilities and organise their next 30 days of learning.
          </p>
        </section>

        {/* HOW IT WORKS */}
        <section style={{ marginBottom: 35 }}>
          <div className="eyebrow">HOW THE PLATFORM THINKS</div>

          <h2 style={{ fontSize: 28, margin: "12px 0 22px" }}>
            Three steps. One clearer direction.
          </h2>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 16,
            }}
          >
            {principles.map((item) => (
              <div
                className="card"
                key={item.number}
                style={{
                  padding: 24,
                  background:
                    "linear-gradient(145deg, rgba(17,29,23,0.96), rgba(9,15,12,0.98))",
                  border: "1px solid rgba(0,230,160,0.13)",
                  transition: "transform 0.2s ease, border-color 0.2s ease",
                }}
              >
                <div
                  style={{
                    color: "#00e6a0",
                    fontSize: 13,
                    fontWeight: 800,
                    letterSpacing: 2,
                  }}
                >
                  / {item.number}
                </div>

                <h3 style={{ fontSize: 19, margin: "20px 0 10px" }}>
                  {item.title}
                </h3>

                <p
                  className="muted"
                  style={{ lineHeight: 1.8, fontSize: 14 }}
                >
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* PLATFORM FEATURES */}
        <section
          className="card"
          style={{
            padding: 30,
            marginBottom: 30,
            borderColor: "rgba(0,230,160,0.14)",
            background:
              "linear-gradient(145deg, rgba(17,29,23,0.96), rgba(9,15,12,0.98))",
          }}
        >
          <div className="eyebrow">WHAT STUDENTS CAN EXPLORE</div>

          <h2 style={{ fontSize: 27, margin: "15px 0" }}>
            More than a basic skill assessment.
          </h2>

          <p
            className="muted"
            style={{ lineHeight: 1.9, maxWidth: 850 }}
          >
            SKILL OS brings different parts of career preparation
            together in one place.
          </p>

          <ul
            className="muted"
            style={{
              lineHeight: 2,
              paddingLeft: 22,
              fontSize: 14,
            }}
          >
            <li>
              <strong>Skill assessment:</strong> Evaluate technical
              skills, communication, teamwork, leadership and other
              abilities.
            </li>
            <li>
              <strong>Career exploration:</strong> Explore professional
              roles and compare your skill profile with career
              requirements.
            </li>
            <li>
              <strong>Skill gap analysis:</strong> Identify skills
              that may need improvement.
            </li>
            <li>
              <strong>Learning resources:</strong> Discover courses
              and learning materials to support skill development.
            </li>
            <li>
              <strong>Personalised roadmap:</strong> Organise learning
              priorities into a practical 30-day plan.
            </li>
            <li>
              <strong>Progress tracking:</strong> Monitor learning
              activities and track your development over time.
            </li>
          </ul>
        </section>

        {/* PHILOSOPHY AND CREATOR */}
        <section
          className="card"
          style={{
            padding: 30,
            borderColor: "rgba(0,230,160,0.24)",
            background:
              "radial-gradient(ellipse at 90% 0%, rgba(0,230,160,0.11), transparent 45%), linear-gradient(135deg, #122019, #0a100c)",
          }}
        >
          <div className="eyebrow">OUR PHILOSOPHY</div>

          <h2 style={{ fontSize: 25, margin: "14px 0" }}>
            Your future is not a fixed score.
          </h2>

          <p
            className="muted"
            style={{ lineHeight: 1.9, maxWidth: 800 }}
          >
            A skill assessment is only a starting point. Skills can
            be developed, interests can change, and career paths can
            evolve. SKILL OS is designed to provide direction, not
            limitations. Your results should help you make better
            decisions, not define what you are capable of achieving.
          </p>

          <div
            style={{
              marginTop: 28,
              paddingTop: 20,
              borderTop: "1px solid var(--line)",
            }}
          >
            <div className="eyebrow">CREATED BY</div>

            <h3 style={{ margin: "10px 0 5px", fontSize: 21 }}>
              Arshpreet Singh Luthra
            </h3>

            <p className="muted" style={{ fontSize: 13 }}>
              Built with a purpose: making career guidance more accessible.
            </p>
          </div>
        </section>

        {/* DISCLAIMER */}
        <p
          className="muted"
          style={{
            fontSize: 12,
            lineHeight: 1.8,
            textAlign: "center",
            marginTop: 28,
            maxWidth: 850,
            marginInline: "auto",
          }}
        >
          SKILL OS is an educational guidance tool. Its assessments
          and career matches are indicative and based on available
          information. They are not hiring tests, professional career
          counselling, guarantees of employment, or predictions of
          career outcomes.
        </p>
      </main>
    </Frame>
  );
}
