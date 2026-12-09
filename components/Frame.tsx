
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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

  const linkStyle = (href: string) => {
    const active = isActive(href);

    return {
      display: "inline-block",
      textDecoration: "none",
      whiteSpace: "nowrap" as const,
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
    };
  };

  return (
    <>
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 100,
          background: "rgba(8, 13, 10, 0.96)",
          backdropFilter: "blur(22px)",
          WebkitBackdropFilter: "blur(22px)",
          borderBottom: "1px solid rgba(0, 230, 160, 0.16)",
          padding: "15px 4%",
        }}
      >
        <div style={{ maxWidth: 1500, margin: "auto" }}>
          <div className="frame-top">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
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
                className="frame-logo"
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
                  className="frame-tagline"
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

            <div className="frame-actions">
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

          {/* Desktop navigation */}
          <nav
            className="desktop-navigation"
            aria-label="Main navigation"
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
                {group.links.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    aria-current={
                      isActive(link.href) ? "page" : undefined
                    }
                    style={linkStyle(link.href)}
                  >
                    {link.name}
                  </a>
                ))}
              </div>
            ))}
          </nav>

          {/* Mobile menu button */}
          <button
            className="mobile-menu-button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
          >
            <span>
              {mobileMenuOpen ? "CLOSE MENU" : "OPEN NAVIGATION"}
            </span>
            <span className="menu-icon">
              {mobileMenuOpen ? "−" : "+"}
            </span>
          </button>

          {/* Mobile navigation */}
          {mobileMenuOpen && (
            <nav
              id="mobile-navigation"
              className="mobile-navigation"
              aria-label="Mobile navigation"
            >
              {groups.map((group) => (
                <div key={group.label} className="mobile-nav-group">
                  <div className="mobile-nav-heading">
                    {group.label}
                  </div>

                  <div className="mobile-nav-links">
                    {group.links.map((link) => (
                      <a
                        key={link.href}
                        href={link.href}
                        aria-current={
                          isActive(link.href) ? "page" : undefined
                        }
                        onClick={() => setMobileMenuOpen(false)}
                        style={linkStyle(link.href)}
                      >
                        {link.name}
                        {isActive(link.href) && (
                          <span className="active-indicator">●</span>
                        )}
                      </a>
                    ))}
                  </div>
                </div>
              ))}
            </nav>
          )}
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

      <style jsx global>{`
        .desktop-navigation {
          display: flex;
          align-items: center;
          gap: 9px;
          margin-top: 17px;
          overflow-x: auto;
          padding-bottom: 3px;
          scrollbar-width: thin;
        }

        .frame-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          flex-wrap: wrap;
        }

        .frame-actions {
          display: flex;
          align-items: center;
          gap: 14px;
          flex-wrap: wrap;
        }

        .mobile-menu-button,
        .mobile-navigation {
          display: none;
        }

        @media (max-width: 760px) {
          .frame-top {
            gap: 15px;
          }

          .frame-actions {
            width: 100%;
            justify-content: space-between;
            gap: 10px;
          }

          .frame-logo {
            width: 43px !important;
            height: 43px !important;
          }

          .desktop-navigation {
            display: none;
          }

          .mobile-menu-button {
            width: 100%;
            display: flex;
            align-items: center;
            justify-content: space-between;
            margin-top: 16px;
            padding: 13px 15px;
            border: 1px solid rgba(0, 230, 160, 0.28);
            border-radius: 11px;
            background: rgba(0, 230, 160, 0.07);
            color: #00e6a0;
            font-size: 11px;
            font-weight: 800;
            letter-spacing: 1.5px;
            cursor: pointer;
          }

          .menu-icon {
            font-size: 23px;
            line-height: 14px;
          }

          .mobile-navigation {
            display: block;
            margin-top: 12px;
            padding: 15px;
            border: 1px solid rgba(0, 230, 160, 0.2);
            border-radius: 13px;
            background: rgba(10, 22, 15, 0.98);
            animation: mobileMenuAppear 0.2s ease-out;
          }

          .mobile-nav-group {
            padding: 8px 0 13px;
          }

          .mobile-nav-group + .mobile-nav-group {
            border-top: 1px solid rgba(0, 230, 160, 0.12);
            padding-top: 15px;
          }

          .mobile-nav-heading {
            margin-bottom: 9px;
            color: #00e6a0;
            font-size: 9px;
            font-weight: 800;
            letter-spacing: 2px;
          }

          .mobile-nav-links {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 7px;
          }

          .mobile-nav-links a {
            display: flex !important;
            align-items: center;
            justify-content: space-between;
            min-width: 0;
            padding: 12px 10px !important;
            white-space: normal !important;
            font-size: 12px !important;
          }

          .active-indicator {
            color: #00e6a0;
            font-size: 7px;
            margin-left: 5px;
          }
        }

        @keyframes mobileMenuAppear {
          from {
            opacity: 0;
            transform: translateY(-6px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .mobile-navigation {
            animation: none;
          }
        }
      `}</style>
    </>
  );
}

