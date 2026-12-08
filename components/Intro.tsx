
"use client";

import { useEffect, useState } from "react";

export function Intro() {
  const [visible, setVisible] = useState(false);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const key = "skill-os-intro-shown";

    if (sessionStorage.getItem(key)) return;

    sessionStorage.setItem(key, "true");
    setVisible(true);

    const fadeTimer = window.setTimeout(() => {
      setLeaving(true);
    }, 2550);

    const hideTimer = window.setTimeout(() => {
      setVisible(false);
    }, 3100);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <>
      <div className={`intro-screen ${leaving ? "intro-leave" : ""}`}>
        <div className="scanner-ring">
          <div className="scanner-inner" />
          <div className="scanner-orbit" />
        </div>

        <div className="intro-content">
          <div className="logo-symbol">
            <svg viewBox="0 0 240 190" fill="none">
              <path
                className="cap"
                d="M25 62 L120 18 L215 62 L120 105 Z"
              />
              <path
                className="cap-base"
                d="M65 81 V116 Q120 151 175 116 V81"
              />
              <path
                className="tassel"
                d="M215 62 V105"
              />
              <circle className="tassel-dot" cx="215" cy="112" r="5" />

              <rect className="skill-bar bar-one" x="76" y="116" width="20" height="42" rx="3" />
              <rect className="skill-bar bar-two" x="110" y="96" width="20" height="62" rx="3" />
              <rect className="skill-bar bar-three" x="144" y="75" width="20" height="83" rx="3" />

              <path
                className="orbit-line"
                d="M35 147 C55 185 173 188 207 137"
              />
              <circle className="orbit-dot" cx="207" cy="137" r="4" />
            </svg>
          </div>

          <div className="intro-brand">
            <div className="brand-name">
              SKILL<span>GAP</span>
            </div>
            <div className="brand-subtitle">
              C A L C U L A T O R
            </div>
          </div>

          <p className="tagline">
            Career clarity, built around you.
          </p>

          <div className="loading-track">
            <div className="loading-progress" />
          </div>

          <div className="creator-credit">
            Created by{" "}
            <strong>Arshpreet Singh Luthra</strong>
          </div>
        </div>
      </div>

      <style jsx>{`
        .intro-screen {
          position: fixed;
          inset: 0;
          z-index: 99999;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          background:
            radial-gradient(
              ellipse at 50% 45%,
              rgba(0, 230, 160, 0.09),
              transparent 48%
            ),
            #050907;
          color: #fff;
          opacity: 1;
          transition: opacity 0.55s ease, visibility 0.55s ease;
        }

        .intro-leave {
          opacity: 0;
          visibility: hidden;
        }

        .intro-content {
          position: relative;
          z-index: 2;
          width: 90%;
          max-width: 550px;
          text-align: center;
          animation: contentReveal 0.8s ease both;
        }

        .scanner-ring {
          position: absolute;
          width: min(85vw, 540px);
          aspect-ratio: 1;
          border: 1px solid rgba(0, 230, 160, 0.16);
          border-radius: 50%;
          animation: ringReveal 1s ease both;
        }

        .scanner-inner {
          position: absolute;
          inset: 9%;
          border: 1px solid rgba(0, 230, 160, 0.1);
          border-radius: 50%;
        }

        .scanner-orbit {
          position: absolute;
          inset: -1px;
          border-radius: 50%;
          border-top: 2px solid #00e6a0;
          border-right: 2px solid transparent;
          border-bottom: 2px solid transparent;
          border-left: 2px solid transparent;
          filter: drop-shadow(0 0 9px #00e6a0);
          animation: orbitSpin 2s linear infinite;
        }

        .logo-symbol {
          width: 190px;
          max-width: 55vw;
          margin: 0 auto 12px;
          filter: drop-shadow(0 0 22px rgba(0, 230, 160, 0.25));
        }

        .logo-symbol svg {
          width: 100%;
          overflow: visible;
        }

        .cap {
          fill: rgba(0, 230, 160, 0.16);
          stroke: #00e6a0;
          stroke-width: 3;
          stroke-linejoin: round;
          stroke-dasharray: 360;
          stroke-dashoffset: 360;
          animation: drawLogo 0.8s 0.2s ease forwards;
        }

        .cap-base {
          stroke: #80e8bd;
          stroke-width: 3;
          stroke-linecap: round;
          opacity: 0;
          animation: fadeIn 0.4s 0.8s forwards;
        }

        .tassel {
          stroke: #00e6a0;
          stroke-width: 3;
          stroke-dasharray: 50;
          stroke-dashoffset: 50;
          animation: drawLogo 0.4s 0.8s ease forwards;
        }

        .tassel-dot {
          fill: #00e6a0;
          opacity: 0;
          animation: fadeIn 0.3s 1s forwards;
        }

        .skill-bar {
          fill: #00e6a0;
          transform-box: fill-box;
          transform-origin: bottom;
          transform: scaleY(0);
          animation: barRise 0.5s ease forwards;
        }

        .bar-one { animation-delay: 0.65s; }
        .bar-two { animation-delay: 0.8s; }
        .bar-three { animation-delay: 0.95s; }

        .orbit-line {
          stroke: #80e8bd;
          stroke-width: 2.5;
          stroke-linecap: round;
          stroke-dasharray: 250;
          stroke-dashoffset: 250;
          animation: drawLogo 0.7s 1s ease forwards;
        }

        .orbit-dot {
          fill: #00e6a0;
          opacity: 0;
          animation: fadeIn 0.3s 1.4s forwards;
        }

        .brand-name {
          font-size: clamp(37px, 8vw, 61px);
          font-weight: 900;
          letter-spacing: 5px;
          line-height: 1.1;
          opacity: 0;
          animation: fadeUp 0.6s 1s ease forwards;
        }

        .brand-name span {
          color: #00e6a0;
          text-shadow: 0 0 22px rgba(0, 230, 160, 0.3);
        }

        .brand-subtitle {
          margin-top: 12px;
          color: #a9c5b4;
          font-size: 12px;
          letter-spacing: 5px;
          opacity: 0;
          animation: fadeUp 0.5s 1.2s ease forwards;
        }

        .tagline {
          margin-top: 27px;
          color: #a8cdb9;
          font-size: 13px;
          font-style: italic;
          letter-spacing: 1.5px;
          opacity: 0;
          animation: fadeUp 0.5s 1.4s ease forwards;
        }

        .loading-track {
          width: 70%;
          max-width: 300px;
          height: 3px;
          margin: 28px auto 25px;
          overflow: hidden;
          border-radius: 20px;
          background: rgba(0, 230, 160, 0.12);
        }

        .loading-progress {
          width: 0;
          height: 100%;
          border-radius: inherit;
          background: #00e6a0;
          box-shadow: 0 0 14px #00e6a0;
          animation: loading 2.2s 0.3s ease forwards;
        }

        .creator-credit {
          color: #a9b9ae;
          font-size: 12px;
          opacity: 0;
          animation: fadeUp 0.5s 1.65s ease forwards;
        }

        .creator-credit strong {
          color: #00e6a0;
          font-weight: 800;
        }

        @keyframes drawLogo {
          to { stroke-dashoffset: 0; }
        }

        @keyframes barRise {
          to { transform: scaleY(1); }
        }

        @keyframes fadeIn {
          to { opacity: 1; }
        }

        @keyframes fadeUp {
          from {
            opacity: 0;
            transform: translateY(12px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes contentReveal {
          from {
            opacity: 0;
            transform: scale(0.96);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        @keyframes ringReveal {
          from {
            opacity: 0;
            transform: scale(0.8);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        @keyframes orbitSpin {
          to { transform: rotate(360deg); }
        }

        @keyframes loading {
          to { width: 100%; }
        }

        @media (prefers-reduced-motion: reduce) {
          .intro-screen *,
          .intro-screen *::before,
          .intro-screen *::after {
            animation-duration: 0.01ms !important;
            animation-delay: 0ms !important;
          }
        }
      `}</style>
    </>
  );
}
