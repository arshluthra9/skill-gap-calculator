

"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { supabase } from "@/lib/supabase";

export function Frame({ children }: { children: React.ReactNode }) {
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
      <header className="frame-header">
        <div className="frame-container">
          <div className="frame-top">
            <Link href="/" className="frame-brand">
              <div className="frame-logo">S</div>
              <div>
                <div className="frame-brand-name">
                  SKILL<span>OS</span>
                </div>
                <div className="frame-tagline">
                  CAREER INTELLIGENCE SYSTEM
                </div>
              </div>
            </Link>

            <div className="frame-actions">
              <div className="frame-status">
                <span className="status-dot" />
                SYSTEM ONLINE
              </div>

              <button
                onClick={handleLogout}
                disabled={loggingOut}
                className="logout-button"
              >
                {loggingOut ? "LOGGING OUT..." : "LOG OUT ↗"}
              </button>
            </div>
          </div>

          {/* Desktop navigation */}
          <nav className="desktop-navigation" aria-label="Main navigation">
            {groups.map((group) => (
              <div className="desktop-nav-group" key={group.label}>
                {group.links.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    aria-current={isActive(link.href) ? "page" : undefined}
                    style={linkStyle(link.href)}
                  >
                    {link.name}
                  </a>
                ))}
              </div>
            ))}
          </nav>

          {/* Always-visible mobile navigation */}
          <nav className="mobile-navigation" aria-label="Main navigation">
            {groups.map((group) => (
              <div className="mobile-nav-group" key={group.label}>
                <div className="mobile-nav-heading">{group.label}</div>

                <div className="mobile-nav-links">
                  {group.links.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      aria-current={isActive(link.href) ? "page" : undefined}
                      style={linkStyle(link.href)}
                    >
                      {link.name}
                      {isActive(link.href) && (
                        <span className="mobile-active-dot">●</span>
                      )}
                    </a>
                  ))}
                </div>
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

      <style jsx global>{`
        .frame-header {
          position: sticky;
          top: 0;
          z-index: 100;
          background: rgba(8, 13, 10, 0.96);
          backdrop-filter: blur(22px);
          -webkit-backdrop-filter: blur(22px);
          border-bottom: 1px solid rgba(0, 230, 160, 0.16);
          padding: 15px 4%;
        }

        .frame-container {
          max-width: 1500px;
          margin: auto;
        }

        .frame-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          flex-wrap: wrap;
        }

        .frame-brand {
          display: flex;
          align-items: center;
          gap: 12px;
          text-decoration: none;
          color: #fff;
          flex-shrink: 0;
        }

        .frame-logo {
          width: 43px;
          height: 43px;
          border-radius: 14px;
          background: linear-gradient(135deg, #00a875, #00e6a0);
          display: grid;
          place-items: center;
          box-shadow: 0 0 28px rgba(0, 230, 160, 0.25);
          font-size: 19px;
          font-weight: 900;
          color: #04140d;
        }

        .frame-brand-name {
          font-size: 18px;
          font-weight: 900;
          letter-spacing: 1.5px;
        }

        .frame-brand-name span {
          color: #00e6a0;
        }

        .frame-tagline {
          font-size: 9px;
          letter-spacing: 2.2px;
          color: #91a99b;
          margin-top: 3px;
        }

        .frame-actions {
          display: flex;
          align-items: center;
          gap: 14px;
          flex-wrap: wrap;
        }

        .frame-status {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #a9c5b4;
          font-size: 11px;
          letter-spacing: 1.2px;
          font-weight: 700;
        }

        .status-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #00e6a0;
          box-shadow: 0 0 12px #00e6a0;
        }

        .logout-button {
          padding: 9px 15px;
          border-radius: 9px;
          border: 1px solid rgba(255, 100, 100, 0.35);
          background: rgba(255, 70, 70, 0.08);
          color: #ff9999;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1px;
          cursor: pointer;
        }

        .desktop-navigation {
          display: flex;
          align-items: center;
          gap: 9px;
          margin-top: 17px;
          overflow-x: auto;
          padding-bottom: 3px;
          scrollbar-width: thin;
        }

        .desktop-nav-group {
          display: flex;
          align-items: center;
          gap: 5px;
          flex-shrink: 0;
          padding-right: 12px;
          border-right: 1px solid rgba(0, 230, 160, 0.16);
        }

        .mobile-navigation {
          display: none;
        }

        @media (max-width: 760px) {
          .frame-top {
            gap: 14px;
          }

          .frame-actions {
            width: 100%;
            justify-content: space-between;
            gap: 10px;
          }

          .desktop-navigation {
            display: none;
          }

          .mobile-navigation {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 12px;
            margin-top: 18px;
            padding-top: 15px;
            border-top: 1px solid rgba(0, 230, 160, 0.13);
          }

          .mobile-nav-group {
            min-width: 0;
            padding: 10px;
            border: 1px solid rgba(0, 230, 160, 0.13);
            border-radius: 11px;
            background: rgba(0, 230, 160, 0.025);
          }

          .mobile-nav-heading {
            color: #00e6a0;
            font-size: 9px;
            font-weight: 900;
            letter-spacing: 1.5px;
            margin-bottom: 8px;
          }

          .mobile-nav-links {
            display: flex;
            flex-direction: column;
            gap: 5px;
          }

          .mobile-nav-links a {
            display: flex !important;
            align-items: center;
            justify-content: space-between;
            width: 100%;
            box-sizing: border-box;
            padding: 10px 8px !important;
            white-space: normal !important;
            font-size: 11px !important;
            line-height: 1.4;
          }

          .mobile-active-dot {
            color: #00e6a0;
            font-size: 7px;
            margin-left: 5px;
          }
        }

        @media (max-width: 380px) {
          .mobile-navigation {
            gap: 7px;
          }

          .mobile-nav-group {
            padding: 7px;
          }

          .mobile-nav-links a {
            font-size: 10px !important;
            padding: 9px 6px !important;
          }

          .frame-tagline {
            font-size: 8px;
            letter-spacing: 1.5px;
          }
        }
      `}</style>
    </>
  );
}
