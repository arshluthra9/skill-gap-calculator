
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function Frame({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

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
          background: "rgba(5, 8, 20, 0.88)",
          backdropFilter: "blur(22px)",
          WebkitBackdropFilter: "blur(22px)",
          borderBottom: "1px solid rgba(120, 150, 255, 0.14)",
          padding: "15px 4%",
        }}
      >
        <div
          style={{
            maxWidth: 1500,
            margin: "auto",
          }}
        >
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
                  background:
                    "linear-gradient(135deg, #19baff, #6956ff 65%, #a34bff)",
                  display: "grid",
                  placeItems: "center",
                  boxShadow: "0 0 28px rgba(75, 120, 255, 0.35)",
                  fontSize: 19,
                  fontWeight: 900,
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
                  SKILL<span style={{ color: "#54c8ff" }}>OS</span>
                </div>

                <div
                  style={{
                    fontSize: 9,
                    letterSpacing: 2.2,
                    color: "#8c9ab9",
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
                gap: 8,
                color: "#a9b8d5",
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
                  background: "#42e6ae",
                  boxShadow: "0 0 12px #42e6ae",
                }}
              />
              SYSTEM ONLINE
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
                  borderRight: "1px solid rgba(130, 155, 210, 0.18)",
                }}
              >
                {group.links.map((link) => {
                  const active = isActive(link.href);

                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      aria-current={active ? "page" : undefined}
                      style={{
                        textDecoration: "none",
                        whiteSpace: "nowrap",
                        padding: "9px 12px",
                        borderRadius: 9,
                        fontSize: 12,
                        fontWeight: active ? 800 : 600,
                        letterSpacing: 0.2,
                        color: active ? "#ffffff" : "#8998b6",
                        background: active
                          ? "linear-gradient(135deg, rgba(25, 186, 255, 0.22), rgba(105, 86, 255, 0.22))"
                          : "transparent",
                        border: active
                          ? "1px solid rgba(84, 200, 255, 0.3)"
                          : "1px solid transparent",
                        boxShadow: active
                          ? "0 0 18px rgba(60, 130, 255, 0.12)"
                          : "none",
                      }}
                    >
                      {link.name}
                    </Link>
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
            borderTop: "1px solid rgba(120, 150, 255, 0.16)",
            paddingTop: 35,
          }}
        >
          <div
            style={{
              color: "#9eaccb",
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
            <span style={{ color: "#54c8ff" }}>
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
