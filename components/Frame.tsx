
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { supabase } from "@/lib/supabase";

export function Frame({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    if (!supabase || loggingOut) return;

    setLoggingOut(true);

    const { error } = await supabase.auth.signOut();

    if (error) {
      alert("Logout failed. Please try again.");
      setLoggingOut(false);
      return;
    }

    router.replace("/login");
    router.refresh();
  };

  const groups = [
    {
      label: "DISCOVER",
      links: [
        { name: "Home", href: "/" },
        { name: "About", href: "/about" },
        { name: "How It Works", href: "/how-it-works" },
      ],
    },
    {
      label: "INTELLIGENCE",
      links: [
        { name: "Assessment", href: "/assessment" },
        { name: "Results", href: "/results" },
        { name: "Careers", href: "/careers" },
      ],
    },
    {
      label: "MY SPACE",
      links: [
        { name: "Dashboard", href: "/dashboard" },
        { name: "Courses", href: "/courses" },
        { name: "Roadmap", href: "/roadmap" },
        { name: "Progress", href: "/progress" },
      ],
    },
    {
      label: "CONTROL",
      links: [{ name: "Admin", href: "/admin" }],
    },
  ];

  const isActive = (href: string) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(href + "/");

  return (
    <>
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 100,
          background: "rgba(8, 13, 10, 0.92)",
          backdropFilter: "blur(22px)",
          WebkitBackdropFilter: "blur(22px)",
          borderBottom: "1px solid rgba(0, 230, 160, 0.16)",
          padding: "15px 4%",
        }}
      >
        <div style={{ maxWidth: 1500, margin: "auto" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 20,
              flexWrap: "wrap",
            }}
          >
            <Link
              href="/"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                textDecoration: "none",
                color: "#ffffff",
                flexShrink: 0,
              }}
            >
              <div
                style={{
                  width: 43,
                  height: 43,
                  borderRadius: 14,
                  background: "linear-gradient(135deg, #00a875, #00e6a0)",
                  display: "grid",
                  placeItems: "center",
                  boxShadow: "0 0 28px rgba(0, 230, 160, 0.25)",
                  fontSize: 19,
                  fontWeight: 900,
                  color: "#04140d",
                }}
              >
                S
              </div>

              <div>
                <div
                  style={{
                    fontSize: 18,
                    fontWeight: 900,
                    letterSpacing: 1.5,
                  }}
                >
                  SKILL<span style={{ color: "#00e6a0" }}>OS</span>
                </div>

                <div
                  style={{
                    fontSize: 9,
                    letterSpacing: 2.2,
                    color: "#91a99b",
                    marginTop: 3,
                  }}
                >
                  CAREER INTELLIGENCE SYSTEM
                </div>
              </div>
            </Link>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 14,
                flexWrap: "wrap",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  color: "#a9c5b4",
                  fontSize: 11,
                  letterSpacing: 1.2,
                  fontWeight: 700,
                }}
              >
                <span
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: "50%",
                    background: "#00e6a0",
                    boxShadow: "0 0 12px #00e6a0",
                  }}
                />
                SYSTEM ONLINE
              </div>

              <button
                onClick={handleLogout}
                disabled={loggingOut}
                style={{
                  padding: "9px 15px",
                  borderRadius: 9,
                  border: "1px solid rgba(255, 100, 100, 0.35)",
                  background: "rgba(255, 70, 70, 0.08)",
                  color: "#ff9999",
                  fontSize: 11,
                  fontWeight: 800,
                  letterSpacing: 1,
                  cursor: loggingOut ? "wait" : "pointer",
                  opacity: loggingOut ? 0.6 : 1,
                }}
              >
                {loggingOut ? "LOGGING OUT..." : "LOG OUT ↗"}
              </button>
            </div>
          </div>

          <nav
            aria-label="Main navigation"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 9,
              marginTop: 17,
              overflowX: "auto",
              paddingBottom: 3,
              scrollbarWidth: "thin",
            }}
          >
            {groups.map((group) => (
              <div
                key={group.label}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 5,
                  flexShrink: 0,
                  paddingRight: 12,
                  borderRight: "1px solid rgba(0, 230, 160, 0.16)",
                }}
              >
                {group.links.map((link) => {
                  const active = isActive(link.href);

                  return (
                    <a
                      key={link.href}
                      href={link.href}
                      aria-current={active ? "page" : undefined}
                      style={{
                        display: "inline-block",
                        textDecoration: "none",
                        whiteSpace: "nowrap",
                        padding: "9px 12px",
                        borderRadius: 9,
                        fontSize: 12,
                        fontWeight: active ? 800 : 600,
                        letterSpacing: 0.2,
                        color: active ? "#ffffff" : "#91a99b",
                        background: active
                          ? "linear-gradient(135deg, rgba(0, 168, 117, 0.22), rgba(0, 230, 160, 0.12))"
                          : "transparent",
                        border: active
                          ? "1px solid rgba(0, 230, 160, 0.3)"
                          : "1px solid transparent",
                        boxShadow: active
                          ? "0 0 18px rgba(0, 230, 160, 0.1)"
                          : "none",
                        cursor: "pointer",
                      }}
                    >
                      {link.name}
                    </a>
                  );
                })}
              </div>
            ))}
          </nav>
        </div>
      </header>

      <main className="shell">
        {children}

        <footer
          className="footer"
          style={{
            marginTop: 70,
            borderTop: "1px solid rgba(0, 230, 160, 0.16)",
            paddingTop: 35,
          }}
        >
          <div
            style={{
              color: "#9bb8a7",
              fontSize: 12,
              letterSpacing: 1.5,
              marginBottom: 15,
            }}
          >
            SKILL OS / CAREER INTELLIGENCE
          </div>

          <div style={{ marginBottom: 12 }}>
            Built for students finding their next step.
          </div>

          <div
            style={{
              fontSize: 14,
              fontWeight: 600,
              marginBottom: 12,
            }}
          >
            Created with purpose by{" "}
            <span style={{ color: "#00e6a0" }}>
              Arshpreet Singh Luthra
            </span>
          </div>

          <small>
            Career matches are guidance, not guarantees of employment or
            validated psychometric results.
          </small>

          <div
            style={{
              marginTop: 16,
              fontSize: 11,
              opacity: 0.55,
              letterSpacing: 0.5,
            }}
          >
            © 2026 Skill Gap Calculator. All rights reserved.
          </div>
        </footer>
      </main>
    </>
  );
}
