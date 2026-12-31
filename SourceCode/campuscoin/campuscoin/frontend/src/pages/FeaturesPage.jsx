import React, { useEffect, useRef, useState } from "react";
import {
  FaArrowRight,
  FaChartPie,
  FaWallet,
  FaShieldAlt,
  FaLightbulb,
  FaTimes,
  FaExpand,
} from "react-icons/fa";

import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";
import "../styles/Features.css";

const VIDEO_PATH =
  "/Dollar_bill_tracking_student_budget_20260924113559.mp4";

const featureNodes = [
  {
    id: 0,
    title: "AI Insights",
    category: "SMART ADVICE",
    desc: "Understand your spending patterns with personalized insights designed around student life.",
    icon: <FaChartPie />,
    highlight: "Smarter decisions from everyday spending",
  },
  {
    id: 1,
    title: "Smart Budgeting",
    category: "ALLOCATION",
    desc: "Create simple budgets for food, transport, academics and everyday campus expenses.",
    icon: <FaWallet />,
    highlight: "Keep monthly spending under control",
  },
  {
    id: 2,
    title: "Secure & Private",
    category: "ENCRYPTION",
    desc: "Keep your financial information protected while managing your money in one secure place.",
    icon: <FaShieldAlt />,
    highlight: "Your financial data stays protected",
  },
  {
    id: 3,
    title: "Track & Grow",
    category: "MILESTONES",
    desc: "Track your progress, build better habits and see how small savings move you toward your goals.",
    icon: <FaLightbulb />,
    highlight: "Turn small habits into visible progress",
  },
];

function FeaturesPage() {
  const [activeFeature, setActiveFeature] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const innerVideoRef = useRef(null);
  const outerVideoRef = useRef(null);

  useEffect(() => {
    const elements =
      document.querySelectorAll(".feature-reveal");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("feature-visible");
          } else {
            entry.target.classList.remove("feature-visible");
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -40px 0px",
      }
    );

    elements.forEach((element) =>
      observer.observe(element)
    );

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const videos = [
      innerVideoRef.current,
      outerVideoRef.current,
    ];

    videos.forEach((video) => {
      if (!video) return;

      video.muted = true;
      video.defaultMuted = true;

      video.play().catch(() => {});
    });
  }, []);

  useEffect(() => {
    const section = document.querySelector(".cc-whole-section-scroll");

    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          section.classList.add("cc-whole-section-visible");
        } else {
          section.classList.remove("cc-whole-section-visible");
        }
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -40px 0px",
      }
    );

    observer.observe(section);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(hover: none)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;

    const hero = document.querySelector(".features-video-hero");
    const cursor = hero?.querySelector(".features-cursor");
    const dot = hero?.querySelector(".features-cursor-dot");
    const ring = hero?.querySelector(".features-cursor-ring");

    if (!hero || !cursor || !dot || !ring) return;

    let mouseX = 0;
    let mouseY = 0;
    let ringX = 0;
    let ringY = 0;
    let rafId = null;

    const onEnter = () => cursor.classList.add("features-cursor-visible");
    const onLeave = () => cursor.classList.remove("features-cursor-visible");

    const onMove = (e) => {
      const rect = hero.getBoundingClientRect();
      mouseX = e.clientX - rect.left;
      mouseY = e.clientY - rect.top;

      dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;

      if (!rafId) animateRing();
    };

    const animateRing = () => {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;

      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;

      if (
        Math.abs(mouseX - ringX) > 0.5 ||
        Math.abs(mouseY - ringY) > 0.5
      ) {
        rafId = requestAnimationFrame(animateRing);
      } else {
        rafId = null;
      }
    };

    const onClick = () => {
      const ripple = document.createElement("span");
      ripple.className = "features-cursor-ripple";
      ripple.style.left = `${mouseX}px`;
      ripple.style.top = `${mouseY}px`;
      cursor.appendChild(ripple);
      setTimeout(() => ripple.remove(), 800);
    };

    hero.addEventListener("mouseenter", onEnter);
    hero.addEventListener("mouseleave", onLeave);
    hero.addEventListener("mousemove", onMove);
    hero.addEventListener("click", onClick);

    const interactiveEls = hero.querySelectorAll(
      "a, button, [data-cursor-hover]"
    );

    const onHoverEnter = () => cursor.classList.add("features-cursor-hover");
    const onHoverLeave = () => cursor.classList.remove("features-cursor-hover");

    interactiveEls.forEach((el) => {
      el.addEventListener("mouseenter", onHoverEnter);
      el.addEventListener("mouseleave", onHoverLeave);
    });

    return () => {
      hero.removeEventListener("mouseenter", onEnter);
      hero.removeEventListener("mouseleave", onLeave);
      hero.removeEventListener("mousemove", onMove);
      hero.removeEventListener("click", onClick);

      interactiveEls.forEach((el) => {
        el.removeEventListener("mouseenter", onHoverEnter);
        el.removeEventListener("mouseleave", onHoverLeave);
      });

      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const handleVideoSync = () => {
    if (
      !innerVideoRef.current ||
      !outerVideoRef.current
    ) {
      return;
    }

    const difference = Math.abs(
      outerVideoRef.current.currentTime -
        innerVideoRef.current.currentTime
    );

    if (difference > 0.25) {
      outerVideoRef.current.currentTime =
        innerVideoRef.current.currentTime;
    }
  };

  return (
    <>
      <Navbar />

      <main className="features-page">
        <section className="features-video-hero">
          <div className="features-cursor" aria-hidden="true">
            <div className="features-cursor-ring" />
            <div className="features-cursor-dot">₨</div>
          </div>

          <video
            className="features-video-hero-media"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            aria-hidden="true"
          >
            <source src={VIDEO_PATH} type="video/mp4" />
          </video>

          <div className="features-video-hero-overlay" />
          <div className="features-video-hero-vignette" />
          <div className="features-video-hero-grid" />
          <div className="features-hero-glow" />

          <div className="features-video-hero-container">
            <div className="features-video-copy">
              <div className="features-video-eyebrow">
                <span className="features-video-eyebrow-dot" />
                CAMPUSCOIN SMART FEATURES
              </div>

              <h1 className="features-video-title">
                <span className="features-word">
                  Everything you need
                </span>
                <span className="features-word features-word-2">
                  to manage money
                </span>
                <em className="features-word features-word-3">
                  smarter.
                </em>
              </h1>

              <p className="features-video-description">
                Smart budgeting, expense tracking, AI insights
                and secure tools — all in one place.
              </p>

              <a
                href="#smart-ring"
                className="features-video-cta"
              >
                <span>Explore Smart Features</span>
                <FaArrowRight />
              </a>
            </div>
          </div>

          <div className="features-video-bottom">
            <span>SMART MONEY TOOLS</span>
            <div className="features-video-bottom-line" />
            <span>EXPLORE THE FEATURES</span>
          </div>
        </section>

        <section
          className="features-ring-section"
          id="smart-ring"
        >
          <div
            className="floating-leaf leaf-top-left"
            aria-hidden="true"
          >
            <svg viewBox="0 0 100 100" fill="none">
              <path
                d="M10 80C15 45 45 20 90 10C85 55 55 80 10 80Z"
                fill="#2e7352"
                opacity="0.85"
              />
              <path
                d="M10 80Q50 45 90 10"
                stroke="#4fb380"
                strokeWidth="2"
                opacity="0.6"
              />
            </svg>
          </div>

          <div
            className="floating-leaf leaf-top-right"
            aria-hidden="true"
          >
            <svg viewBox="0 0 120 120" fill="none">
              <path
                d="M15 105C20 60 60 25 115 15C105 70 70 105 15 105Z"
                fill="#387654"
                opacity="0.75"
              />
              <path
                d="M15 105Q65 60 115 15"
                stroke="#78cca2"
                strokeWidth="2"
                opacity="0.5"
              />
            </svg>
          </div>

          <div
            className="floating-leaf leaf-mid-left"
            aria-hidden="true"
          >
            <svg viewBox="0 0 80 80" fill="none">
              <path
                d="M8 65C12 36 36 16 72 8C68 44 44 65 8 65Z"
                fill="#245e43"
                opacity="0.6"
              />
            </svg>
          </div>

          <div
            className="floating-leaf leaf-bottom-right"
            aria-hidden="true"
          >
            <svg viewBox="0 0 110 110" fill="none">
              <path
                d="M12 95C18 55 55 22 105 12C95 65 65 95 12 95Z"
                fill="#2e7352"
                opacity="0.7"
              />
              <path
                d="M12 95Q58 55 105 12"
                stroke="#a3e0ba"
                strokeWidth="1.8"
                opacity="0.4"
              />
            </svg>
          </div>

          <div className="features-ring-header feature-reveal feature-reveal-up">
            <span className="ring-subtitle">
              <span className="ring-subtitle-dots">•••</span>
              BUILT AROUND YOUR MONEY
              <span className="ring-subtitle-dots">•••</span>
            </span>

            <h2>Smart Features</h2>

            <p className="ring-header-lead">
              Explore the tools that help you budget, understand
              your spending, protect your data and build better
              financial habits throughout student life.
            </p>
          </div>

          <div className="features-ring-layout">
            <div className="ring-cards-col ring-cards-left">
              {[featureNodes[0], featureNodes[2]].map((node) => (
                <div
                  key={node.id}
                  className={`ring-feature-card ${
                    activeFeature === node.id ? "active" : ""
                  }`}
                  onClick={() => setActiveFeature(node.id)}
                >
                  <div className="ring-card-header">
                    <span className="card-kicker">
                      {node.category}
                    </span>
                    <span className="card-mobile-badge">
                      {node.icon}
                    </span>
                  </div>

                  <h4>{node.title}</h4>
                  <p>{node.desc}</p>

                  <div className="ring-card-indicator">
                    <span className="card-dot" />
                    <span className="card-line" />
                  </div>
                </div>
              ))}
            </div>

            <div className="ring-visual-stage feature-reveal feature-reveal-scale">
              <div className="ring-nature-backdrop">
                <video
                  ref={outerVideoRef}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="ring-outer-video"
                  aria-hidden="true"
                >
                  <source src={VIDEO_PATH} type="video/mp4" />
                </video>
                <div className="ring-nature-overlay" />
              </div>

              <div className="ring-orbital-rim" />
              <div className="ring-orbital-guide" />

              <div
                className="ring-inner-glow-aura"
                aria-hidden="true"
              />

              <div
                className="ring-central-showcase"
                onClick={() => setIsModalOpen(true)}
                title="View CampusCoin demo"
              >
                <video
                  ref={innerVideoRef}
                  autoPlay
                  loop
                  muted
                  playsInline
                  onTimeUpdate={handleVideoSync}
                  className="ring-video-element"
                >
                  <source src={VIDEO_PATH} type="video/mp4" />
                </video>

                <div className="ring-center-expand-cue">
                  <FaExpand />
                  <span>Full Demo</span>
                </div>
              </div>

              <div className="ring-inner-badges-overlay">
                {featureNodes.map((node) => (
                  <button
                    key={node.id}
                    type="button"
                    className={`ring-inner-badge-dot badge-pos-${node.id} ${
                      activeFeature === node.id ? "active" : ""
                    }`}
                    onClick={() => setActiveFeature(node.id)}
                    aria-label={node.title}
                    title={node.title}
                  >
                    <span className="inner-badge-icon">
                      {node.icon}
                    </span>
                    <span className="inner-badge-pulse" />
                  </button>
                ))}
              </div>
            </div>

            <div className="ring-cards-col ring-cards-right">
              {[featureNodes[1], featureNodes[3]].map((node) => (
                <div
                  key={node.id}
                  className={`ring-feature-card ${
                    activeFeature === node.id ? "active" : ""
                  }`}
                  onClick={() => setActiveFeature(node.id)}
                >
                  <div className="ring-card-header">
                    <span className="card-kicker">
                      {node.category}
                    </span>
                    <span className="card-mobile-badge">
                      {node.icon}
                    </span>
                  </div>

                  <h4>{node.title}</h4>
                  <p>{node.desc}</p>

                  <div className="ring-card-indicator">
                    <span className="card-dot" />
                    <span className="card-line" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="ring-interactive-tip feature-reveal feature-reveal-up">
            <span />
            Currently highlighting:
            <strong>
              {featureNodes[activeFeature].title}
            </strong>
            — {featureNodes[activeFeature].highlight}
          </div>
        </section>

        {isModalOpen && (
          <div
            className="video-walkthrough-modal-backdrop"
            onClick={() => setIsModalOpen(false)}
          >
            <div
              className="video-walkthrough-modal-card"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="modal-video-header">
                <div className="modal-title-group">
                  <span className="modal-kicker">
                    CAMPUSCOIN FEATURES
                  </span>
                  <h4>Smart Student Finance in Action</h4>
                </div>

                <button
                  type="button"
                  className="modal-close-btn"
                  onClick={() => setIsModalOpen(false)}
                  aria-label="Close"
                >
                  <FaTimes />
                </button>
              </div>

              <div className="modal-video-wrapper">
                <video
                  autoPlay
                  controls
                  playsInline
                  className="modal-video-player"
                >
                  <source src={VIDEO_PATH} type="video/mp4" />
                </video>
              </div>
            </div>
          </div>
        )}

        <section className="cc-feature-showcase cc-whole-section-scroll">
          <img
            className="cc-feature-showcase-bg"
            src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1800&q=90"
            alt="Students on university campus"
          />

          <div className="cc-feature-showcase-overlay"></div>
          <div className="cc-feature-showcase-gradient"></div>
          <div className="cc-feature-showcase-glow"></div>

          <div className="cc-feature-showcase-container">
            <div className="cc-feature-showcase-copy">
              <div className="cc-feature-showcase-kicker">
                <span></span>
                FEATURES MADE FOR STUDENTS
              </div>

              <h2 className="cc-feature-showcase-title">
                One place.
                <span>Smarter money.</span>
                <em>Better habits.</em>
              </h2>

              <p className="cc-feature-showcase-description">
                CampusCoin gives students the tools to understand
                spending, plan budgets, protect their financial
                data and make steady progress toward their
                saving goals.
              </p>

              <a
                href="#smart-ring"
                className="cc-feature-showcase-button"
              >
                <span>Explore Features</span>
                <FaArrowRight />
              </a>
            </div>

            <div className="cc-feature-showcase-panel">
              <div className="cc-feature-showcase-panel-top">
                <div>
                  <small>THE CAMPUSCOIN EXPERIENCE</small>
                  <h3>Everything works together.</h3>
                </div>

                <span className="cc-feature-showcase-big-number">
                  04
                </span>
              </div>

              <div className="cc-feature-showcase-list">
                <div className="cc-feature-showcase-item">
                  <span className="cc-feature-showcase-no">
                    01
                  </span>
                  <div>
                    <small>SMART BUDGETING</small>
                    <strong>Plan before you spend.</strong>
                    <p>
                      Create simple budgets for food,
                      transport, academics and everyday
                      student expenses.
                    </p>
                  </div>
                </div>

                <div className="cc-feature-showcase-item">
                  <span className="cc-feature-showcase-no">
                    02
                  </span>
                  <div>
                    <small>AI INSIGHTS</small>
                    <strong>Understand your money.</strong>
                    <p>
                      Discover spending patterns and get
                      clearer insights into your financial
                      habits.
                    </p>
                  </div>
                </div>

                <div className="cc-feature-showcase-item">
                  <span className="cc-feature-showcase-no">
                    03
                  </span>
                  <div>
                    <small>SECURE & PRIVATE</small>
                    <strong>Your data stays protected.</strong>
                    <p>
                      Manage your financial information
                      through a secure student-focused
                      experience.
                    </p>
                  </div>
                </div>

                <div className="cc-feature-showcase-item">
                  <span className="cc-feature-showcase-no">
                    04
                  </span>
                  <div>
                    <small>TRACK & GROW</small>
                    <strong>Turn saving into progress.</strong>
                    <p>
                      Set goals, follow your progress and
                      build stronger money habits over time.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="cc-feature-showcase-bottom">
            <span>CAMPUSCOIN</span>
            <div></div>
            <span>BUDGET</span>
            <i>•</i>
            <span>TRACK</span>
            <i>•</i>
            <span>SAVE</span>
            <i>•</i>
            <span>GROW</span>
          </div>
        </section>

        <Footer />
      </main>
    </>
  );
}

export default FeaturesPage;