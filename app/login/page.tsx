
"use client";

import { useEffect, useState } from "react";
import type { FormEvent, CSSProperties } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { Frame } from "@/components/Frame";

export default function Login() {
  const router = useRouter();

  const [signup, setSignup] = useState(false);
  const [fullName, setFullName] = useState("");
  const [rollNumber, setRollNumber] = useState("");
  const [registrationCode, setRegistrationCode] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const [nextPath, setNextPath] = useState("/dashboard");
  const [requestedSection, setRequestedSection] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requestedPath = params.get("next");

    const safePath =
      requestedPath &&
      requestedPath.startsWith("/") &&
      !requestedPath.startsWith("//")
        ? requestedPath
        : "/dashboard";

    setNextPath(safePath);

    const sectionNames: Record<string, string> = {
      "/": "Home",
      "/about": "About",
      "/how-it-works": "How It Works",
      "/assessment": "Assessment",
      "/results": "Results",
      "/dashboard": "Dashboard",
      "/careers": "Career Explorer",
      "/courses": "Course Finder",
      "/roadmap": "Learning Roadmap",
      "/progress": "Progress Tracker",
      "/admin": "Admin Dashboard",
    };

    setRequestedSection(
      requestedPath
        ? sectionNames[safePath] || "this section"
        : ""
    );
  }, []);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMsg("");

    if (!supabase) {
      setMsg("Supabase is not configured.");
      return;
    }

    setLoading(true);

    try {
      if (signup) {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim().toLowerCase(),
          password,
          options: {
            data: {
              full_name: fullName.trim(),
              roll_number: rollNumber.trim().toUpperCase(),
              registration_code: registrationCode.trim().toUpperCase(),
            },
          },
        });

        if (error) throw error;

        if (data.session) {
          router.push(nextPath);
          router.refresh();
        } else {
          setMsg(
            "Account created! Please log in using your roll number and password."
          );
          setSignup(false);
        }
      } else {
        const response = await fetch("/api/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            rollNumber: rollNumber.trim().toUpperCase(),
            password,
          }),
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || "Login failed.");
        }

        const { error } = await supabase.auth.setSession({
          access_token: result.access_token,
          refresh_token: result.refresh_token,
        });

        if (error) throw error;

        router.push(nextPath);
        router.refresh();
      }
    } catch (error) {
      setMsg(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  const inputStyle: CSSProperties = {
    width: "100%",
    marginTop: 9,
    padding: "15px 16px",
    borderRadius: 12,
    fontSize: 14,
    boxSizing: "border-box",
    background: "#080f0b",
    border: "1px solid rgba(0,230,160,0.17)",
    color: "#f1fff8",
    outline: "none",
  };

  const labelStyle: CSSProperties = {
    display: "block",
    marginBottom: 20,
    color: "#c5d9ce",
    fontSize: 12,
    fontWeight: 700,
    letterSpacing: 0.8,
  };

  const mutedText = "#91a69a";
  const emerald = "#00e6a0";

  return (
    <Frame>
      <main
        style={{
          maxWidth: 850,
          margin: "20px auto 60px",
          padding: 20,
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 22,
            alignItems: "stretch",
          }}
        >
          {/* LOGIN / SIGNUP FIRST */}

          <section
            className="card"
            style={{
              order: 1,
              width: "100%",
              maxWidth: 620,
              alignSelf: "center",
              boxSizing: "border-box",
              borderRadius: 25,
              padding: "clamp(26px, 4vw, 42px)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              border: "1px solid rgba(0,230,160,0.17)",
              background:
                "linear-gradient(155deg,rgba(17,27,20,0.98),rgba(9,15,11,0.98))",
              boxShadow: "0 20px 65px rgba(0,0,0,0.22)",
            }}
          >
            <div
              style={{
                color: "#70f5c2",
                fontSize: 10,
                fontWeight: 850,
                letterSpacing: 2,
                marginBottom: 17,
              }}
            >
              CGC UNIVERSITY · STUDENT PORTAL
            </div>

            <h2
              style={{
                fontSize: 32,
                letterSpacing: -1.2,
                margin: "0 0 11px",
                color: "#f2fff7",
              }}
            >
              {signup ? "Create your account." : "Welcome back."}
            </h2>

            <p
              style={{
                color: mutedText,
                fontSize: 13,
                lineHeight: 1.8,
                marginBottom: 31,
              }}
            >
              {signup
                ? "Set up your student identity and enter the SKILL OS universe."
                : "Your career intelligence workspace is waiting for you."}
            </p>

            {requestedSection && (
              <div
                style={{
                  marginBottom: 24,
                  padding: 15,
                  borderRadius: 12,
                  background: "rgba(0,230,160,0.07)",
                  border: "1px solid rgba(0,230,160,0.25)",
                  color: "#a4f5d1",
                  fontSize: 12,
                  lineHeight: 1.8,
                }}
              >
                <strong style={{ color: "#70f5c2" }}>
                  Student login required
                </strong>
                <br />
                You tried to access{" "}
                <strong>{requestedSection}</strong>. Please sign in with
                your student account to continue.
              </div>
            )}

            <form onSubmit={submit}>
              {signup && (
                <>
                  <label style={labelStyle}>
                    FULL NAME
                    <input
                      className="field"
                      style={inputStyle}
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Enter your full name"
                    />
                  </label>

                  <label style={labelStyle}>
                    EMAIL ADDRESS
                    <input
                      className="field"
                      style={inputStyle}
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Personal or college email"
                    />
                  </label>

                  <label style={labelStyle}>
                    REGISTRATION CODE
                    <input
                      className="field"
                      style={inputStyle}
                      type="text"
                      required
                      value={registrationCode}
                      onChange={(e) =>
                        setRegistrationCode(e.target.value)
                      }
                      placeholder="Enter your unique CGC code"
                    />
                  </label>
                </>
              )}

              <label style={labelStyle}>
                COLLEGE ROLL NUMBER
                <input
                  className="field"
                  style={inputStyle}
                  type="text"
                  required
                  value={rollNumber}
                  onChange={(e) => setRollNumber(e.target.value)}
                  placeholder="Enter your CGC roll number"
                />
              </label>

              <label style={labelStyle}>
                PASSWORD
                <input
                  className="field"
                  style={inputStyle}
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                />
              </label>

              <button
                className="btn"
                type="submit"
                disabled={loading}
                style={{
                  width: "100%",
                  marginTop: 8,
                  padding: "16px",
                  borderRadius: 12,
                  fontSize: 13,
                  fontWeight: 850,
                  letterSpacing: 0.7,
                  opacity: loading ? 0.7 : 1,
                  background:
                    "linear-gradient(110deg,#00b87d,#00e6a0)",
                  color: "#03140c",
                  border: "1px solid rgba(0,230,160,0.4)",
                  boxShadow: "0 8px 25px rgba(0,230,160,0.12)",
                  cursor: loading ? "not-allowed" : "pointer",
                }}
              >
                {loading
                  ? "AUTHENTICATING..."
                  : signup
                    ? "CREATE STUDENT ACCOUNT →"
                    : "ENTER SKILL OS →"}
              </button>
            </form>

            {msg && (
              <div
                role="status"
                style={{
                  marginTop: 20,
                  padding: 14,
                  borderRadius: 12,
                  background: "rgba(0,230,160,0.07)",
                  border: "1px solid rgba(0,230,160,0.2)",
                  color: "#a4f5d1",
                  fontSize: 12,
                  lineHeight: 1.7,
                }}
              >
                {msg}
              </div>
            )}

            <div
              style={{
                height: 1,
                background: "rgba(0,230,160,0.13)",
                margin: "28px 0 21px",
              }}
            />

            <div style={{ textAlign: "center" }}>
              <p
                style={{
                  color: mutedText,
                  fontSize: 12,
                }}
              >
                {signup
                  ? "Already have an account?"
                  : "New to the platform?"}
              </p>

              <button
                type="button"
                onClick={() => {
                  setSignup(!signup);
                  setMsg("");
                }}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "#70f5c2",
                  fontSize: 12,
                  fontWeight: 850,
                  letterSpacing: 0.4,
                  cursor: "pointer",
                  padding: "9px 10px",
                }}
              >
                {signup
                  ? "SIGN IN TO YOUR ACCOUNT"
                  : "CREATE YOUR STUDENT ACCOUNT"}
              </button>
            </div>

            <div
              style={{
                marginTop: 29,
                textAlign: "center",
                color: "#718579",
                fontSize: 10,
                lineHeight: 1.9,
                letterSpacing: 0.5,
              }}
            >
              SECURE STUDENT ACCESS
              <br />
              Your journey. Your skills. Your future.
            </div>
          </section>

          {/* BRAND GRAPHICS BELOW LOGIN */}

          <section
            style={{
              order: 2,
              position: "relative",
              overflow: "hidden",
              border: "1px solid rgba(0,230,160,0.2)",
              borderRadius: 25,
              padding: "clamp(28px, 4vw, 40px) 32px",
              minHeight: "auto",
              background:
                "radial-gradient(circle at 85% 12%, rgba(0,230,160,0.14), transparent 36%), radial-gradient(circle at 8% 90%, rgba(0,150,95,0.13), transparent 42%), linear-gradient(145deg,#101b14,#080d0a 75%)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              boxShadow: "0 20px 65px rgba(0,0,0,0.2)",
            }}
          >
            <div>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 9,
                  padding: "9px 13px",
                  border: "1px solid rgba(0,230,160,0.25)",
                  borderRadius: 30,
                  background: "rgba(0,230,160,0.07)",
                  color: "#70f5c2",
                  fontSize: 10,
                  letterSpacing: 1.5,
                  fontWeight: 800,
                }}
              >
                <span
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: "50%",
                    background: emerald,
                    boxShadow: "0 0 13px rgba(0,230,160,0.9)",
                  }}
                />
                STUDENT INTELLIGENCE SYSTEM
              </div>

              <div style={{ marginTop: 30 }}>
                <div
                  style={{
                    fontSize: 11,
                    color: "#8fa99a",
                    letterSpacing: 2.5,
                    fontWeight: 800,
                    marginBottom: 17,
                  }}
                >
                  YOUR NEXT CHAPTER STARTS HERE
                </div>

                <h1
                  style={{
                    fontSize: "clamp(40px, 5vw, 61px)",
                    lineHeight: 1.04,
                    letterSpacing: -2.8,
                    margin: "0 0 22px",
                    fontWeight: 850,
                    color: "#f3fff8",
                  }}
                >
                  Your future.
                  <br />
                  <span
                    style={{
                      background:
                        "linear-gradient(90deg,#00e6a0,#8affc9)",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                    }}
                  >
                    Decoded.
                  </span>
                </h1>

                <p
                  style={{
                    color: "#a9bdb1",
                    fontSize: 14,
                    lineHeight: 1.9,
                    maxWidth: 390,
                  }}
                >
                  One space to understand your strengths, discover career
                  possibilities and build the skills your future demands.
                </p>
              </div>
            </div>

            {/* SYSTEM VISUAL */}

            <div
              style={{
                position: "relative",
                margin: "30px 0",
                padding: 21,
                border: "1px solid rgba(0,230,160,0.16)",
                borderRadius: 19,
                background: "rgba(3,12,7,0.65)",
                boxShadow: "inset 0 0 35px rgba(0,230,160,0.025)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 22,
                }}
              >
                <span
                  style={{
                    fontSize: 10,
                    color: "#91a99a",
                    letterSpacing: 1.5,
                    fontWeight: 700,
                  }}
                >
                  YOUR CAREER PROFILE
                </span>

                <span
                  style={{
                    fontSize: 10,
                    color: emerald,
                    fontWeight: 700,
                  }}
                >
                  ● SYSTEM READY
                </span>
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 19,
                }}
              >
                <div
                  style={{
                    width: 78,
                    height: 78,
                    flexShrink: 0,
                    borderRadius: "50%",
                    display: "grid",
                    placeItems: "center",
                    background:
                      "conic-gradient(#00e6a0 0deg 270deg,rgba(0,230,160,0.12) 270deg 360deg)",
                    boxShadow: "0 0 28px rgba(0,230,160,0.12)",
                  }}
                >
                  <div
                    style={{
                      width: 63,
                      height: 63,
                      borderRadius: "50%",
                      background: "#101b14",
                      display: "grid",
                      placeItems: "center",
                      color: "#70f5c2",
                      fontSize: 20,
                      fontWeight: 850,
                    }}
                  >
                    AI
                  </div>
                </div>

                <div>
                  <div
                    style={{
                      fontSize: 15,
                      fontWeight: 750,
                      color: "#edfff4",
                    }}
                  >
                    Potential detected.
                  </div>

                  <div
                    style={{
                      fontSize: 12,
                      color: "#91a99a",
                      marginTop: 7,
                      lineHeight: 1.7,
                    }}
                  >
                    Discover where your abilities
                    <br />
                    can take you next.
                  </div>
                </div>
              </div>

              <div
                style={{
                  height: 1,
                  background: "rgba(0,230,160,0.13)",
                  margin: "22px 0",
                }}
              />

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(3,1fr)",
                  gap: 10,
                }}
              >
                {[
                  ["01", "Discover"],
                  ["02", "Analyse"],
                  ["03", "Improve"],
                ].map(([number, title]) => (
                  <div key={number}>
                    <div
                      style={{
                        color: emerald,
                        fontSize: 11,
                        fontWeight: 850,
                      }}
                    >
                      {number}
                    </div>

                    <div
                      style={{
                        fontSize: 12,
                        color: "#c5d9ce",
                        marginTop: 6,
                      }}
                    >
                      {title}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div
              style={{
                fontSize: 10,
                color: "#72877a",
                letterSpacing: 1.4,
                fontWeight: 700,
              }}
            >
              SKILL OS / CAREER INTELLIGENCE PLATFORM
            </div>
          </section>
        </div>
      </main>
    </Frame>
  );
}
