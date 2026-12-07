
"use client";

import { useState } from "react";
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

  async function submit(e: React.FormEvent) {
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
          router.push("/dashboard");
          router.refresh();
        } else {
          setMsg("Account created! Please log in using your roll number and password.");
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

        router.push("/dashboard");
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

  const inputStyle: React.CSSProperties = {
    width: "100%",
    marginTop: 9,
    padding: "14px 15px",
    borderRadius: 12,
    fontSize: 14,
    boxSizing: "border-box",
  };

  const labelStyle: React.CSSProperties = {
    display: "block",
    marginBottom: 19,
    color: "#dce8fa",
    fontSize: 13,
    fontWeight: 600,
  };

  return (
    <Frame>
      <main
        style={{
          maxWidth: 1080,
          margin: "35px auto 70px",
          padding: "20px",
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 340px), 1fr))",
            gap: 25,
            alignItems: "stretch",
          }}
        >
          {/* LEFT: BRAND EXPERIENCE */}
          <section
            style={{
              position: "relative",
              overflow: "hidden",
              border: "1px solid rgba(85,200,255,0.2)",
              borderRadius: 25,
              padding: "38px 32px",
              minHeight: 520,
              background:
                "radial-gradient(circle at 85% 15%, rgba(85,200,255,0.19), transparent 35%), radial-gradient(circle at 10% 90%, rgba(121,102,255,0.2), transparent 40%), linear-gradient(145deg,#101b35,#090d1d 70%)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <div>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 9,
                  padding: "8px 12px",
                  border: "1px solid rgba(85,200,255,0.25)",
                  borderRadius: 30,
                  background: "rgba(85,200,255,0.07)",
                  color: "#7bd8ff",
                  fontSize: 11,
                  letterSpacing: 1.5,
                  fontWeight: 700,
                }}
              >
                <span
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: "50%",
                    background: "#53e6a2",
                    boxShadow: "0 0 12px #53e6a2",
                  }}
                />
                STUDENT INTELLIGENCE SYSTEM
              </div>

              <div style={{ marginTop: 55 }}>
                <div
                  style={{
                    fontSize: 13,
                    color: "#8ca8ce",
                    letterSpacing: 3,
                    fontWeight: 700,
                    marginBottom: 15,
                  }}
                >
                  YOUR NEXT CHAPTER STARTS HERE
                </div>

                <h1
                  style={{
                    fontSize: "clamp(38px, 5vw, 58px)",
                    lineHeight: 1.05,
                    letterSpacing: -2.5,
                    margin: "0 0 20px",
                    fontWeight: 850,
                  }}
                >
                  Your future.
                  <br />
                  <span
                    style={{
                      background:
                        "linear-gradient(90deg,#61d5ff,#8b83ff)",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                    }}
                  >
                    Decoded.
                  </span>
                </h1>

                <p
                  style={{
                    color: "#a8b8d2",
                    fontSize: 15,
                    lineHeight: 1.8,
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
                margin: "45px 0 30px",
                padding: 20,
                border: "1px solid rgba(130,170,255,0.17)",
                borderRadius: 18,
                background: "rgba(5,12,29,0.55)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 20,
                }}
              >
                <span
                  style={{
                    fontSize: 11,
                    color: "#91a8ca",
                    letterSpacing: 1.5,
                  }}
                >
                  YOUR CAREER PROFILE
                </span>
                <span style={{ fontSize: 10, color: "#53e6a2" }}>
                  ● SYSTEM READY
                </span>
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 18,
                }}
              >
                <div
                  style={{
                    width: 75,
                    height: 75,
                    flexShrink: 0,
                    borderRadius: "50%",
                    display: "grid",
                    placeItems: "center",
                    background:
                      "conic-gradient(#61d5ff 0deg 270deg,rgba(97,213,255,0.12) 270deg 360deg)",
                    boxShadow: "0 0 30px rgba(85,200,255,0.13)",
                  }}
                >
                  <div
                    style={{
                      width: 61,
                      height: 61,
                      borderRadius: "50%",
                      background: "#101b35",
                      display: "grid",
                      placeItems: "center",
                      color: "#7bd8ff",
                      fontSize: 20,
                      fontWeight: 800,
                    }}
                  >
                    AI
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: 15, fontWeight: 700 }}>
                    Potential detected.
                  </div>
                  <div
                    style={{
                      fontSize: 12,
                      color: "#8fa5c5",
                      marginTop: 6,
                      lineHeight: 1.6,
                    }}
                  >
                    Discover where your abilities<br />
                    can take you next.
                  </div>
                </div>
              </div>

              <div
                style={{
                  height: 1,
                  background: "rgba(150,180,230,0.13)",
                  margin: "20px 0",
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
                        color: "#6bd4ff",
                        fontSize: 11,
                        fontWeight: 800,
                      }}
                    >
                      {number}
                    </div>
                    <div
                      style={{
                        fontSize: 12,
                        color: "#c3d1e7",
                        marginTop: 5,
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
                fontSize: 11,
                color: "#7389aa",
                letterSpacing: 1,
              }}
            >
              SKILL OS / CAREER INTELLIGENCE PLATFORM
            </div>
          </section>

          {/* RIGHT: LOGIN / SIGNUP */}
          <section
            className="card"
            style={{
              borderRadius: 25,
              padding: "clamp(25px, 4vw, 40px)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              border: "1px solid rgba(130,170,255,0.15)",
              background: "rgba(12,18,36,0.88)",
            }}
          >
            <div
              style={{
                color: "#70d5ff",
                fontSize: 11,
                fontWeight: 800,
                letterSpacing: 2,
                marginBottom: 16,
              }}
            >
              CGC UNIVERSITY · STUDENT PORTAL
            </div>

            <h2
              style={{
                fontSize: 32,
                letterSpacing: -1,
                margin: "0 0 10px",
              }}
            >
              {signup ? "Create your account." : "Welcome back."}
            </h2>

            <p
              style={{
                color: "#91a2bf",
                fontSize: 14,
                lineHeight: 1.7,
                marginBottom: 30,
              }}
            >
              {signup
                ? "Set up your student identity and enter the SKILL OS universe."
                : "Your career intelligence workspace is waiting for you."}
            </p>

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
                      onChange={(e) => setRegistrationCode(e.target.value)}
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
                  padding: "15px",
                  borderRadius: 12,
                  fontSize: 14,
                  fontWeight: 800,
                  letterSpacing: 0.5,
                  opacity: loading ? 0.7 : 1,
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
                  padding: 13,
                  borderRadius: 12,
                  background: "rgba(85,200,255,0.08)",
                  border: "1px solid rgba(85,200,255,0.2)",
                  color: "#a9ddff",
                  fontSize: 13,
                  lineHeight: 1.6,
                }}
              >
                {msg}
              </div>
            )}

            <div
              style={{
                height: 1,
                background: "rgba(150,180,230,0.13)",
                margin: "27px 0 20px",
              }}
            />

            <div style={{ textAlign: "center" }}>
              <p style={{ color: "#879ab8", fontSize: 13 }}>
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
                  color: "#71d4ff",
                  fontSize: 14,
                  fontWeight: 800,
                  cursor: "pointer",
                  padding: "8px 10px",
                }}
              >
                {signup
                  ? "SIGN IN TO YOUR ACCOUNT"
                  : "CREATE YOUR STUDENT ACCOUNT"}
              </button>
            </div>

            <div
              style={{
                marginTop: 28,
                textAlign: "center",
                color: "#667b9d",
                fontSize: 11,
                lineHeight: 1.7,
              }}
            >
              SECURE STUDENT ACCESS
              <br />
              Your journey. Your skills. Your future.
            </div>
          </section>
        </div>
      </main>
    </Frame>
  );
}
