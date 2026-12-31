import React, { useEffect, useRef, useState } from "react";
import {
  FaArrowRight,
  FaCheck,
  FaChartLine,
  FaChartPie,
  FaCompass,
  FaPiggyBank,
  FaShieldAlt,
  FaUser,
  FaWallet,
} from "react-icons/fa";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "../styles/HowItWorks.css";

const VIDEO_PATH =
  "/Dollar_bill_tracking_student_budget_20260924113559.mp4";

const journeySteps = [
  {
    number: "01",
    short: "START",
    eyebrow: "CREATE YOUR SPACE",
    title: "Start with your CampusCoin account.",
    description:
      "Create your profile and enter one simple dashboard built around your student money journey.",
    image:
      "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1400&q=90",
    imageAlt: "Students working together",
    Icon: FaUser,
    tags: ["QUICK SETUP", "SECURE ACCESS"],
    floatLabel: "PROFILE READY",
    floatValue: "100%",
  },
  {
    number: "02",
    short: "TRACK",
    eyebrow: "SEE YOUR MONEY",
    title: "Record what comes in and goes out.",
    description:
      "Add income and everyday expenses, then organize them into categories so your money never feels scattered.",
    image:
      "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1400&q=90",
    imageAlt: "Digital payment and transaction tracking",
    Icon: FaWallet,
    tags: ["INCOME", "EXPENSES", "CATEGORIES"],
    floatLabel: "THIS MONTH",
    floatValue: "TRACKED",
  },
  {
    number: "03",
    short: "PLAN",
    eyebrow: "BUILD YOUR BUDGET",
    title: "Give every rupee a clearer purpose.",
    description:
      "Plan your spending around student life and keep an eye on how much money is still available during the month.",
    image:
      "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1400&q=90",
    imageAlt: "Student budget planning",
    Icon: FaChartPie,
    tags: ["MONTHLY PLAN", "LIMITS", "BALANCE"],
    floatLabel: "BUDGET",
    floatValue: "ON TRACK",
  },
  {
    number: "04",
    short: "GROW",
    eyebrow: "UNDERSTAND & IMPROVE",
    title: "Turn activity into better money habits.",
    description:
      "Understand your spending patterns, follow saving progress and use clear insights to make smarter everyday decisions.",
    image:
      "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1400&q=90",
    imageAlt: "Students building better financial habits",
    Icon: FaChartLine,
    tags: ["INSIGHTS", "SAVINGS", "PROGRESS"],
    floatLabel: "SAVING HABIT",
    floatValue: "+18%",
  },
];

const HowItWorks = () => {
  const [activeStep, setActiveStep] = useState(0);
  const trailRef = useRef(null);


  useEffect(() => {
    const elements = document.querySelectorAll(".hiw-reveal");

    if (!("IntersectionObserver" in window)) {
      elements.forEach((element) =>
        element.classList.add("hiw-visible")
      );
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("hiw-visible");
          } else {
            entry.target.classList.remove("hiw-visible");
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
    );

    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, []);


  useEffect(() => {
    const steps = document.querySelectorAll(".hiw-journey-step");

    if (!("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleEntries = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visibleEntries.length) {
          const index = Number(
            visibleEntries[0].target.dataset.step
          );
          setActiveStep(index);
        }
      },
      {
        threshold: [0.2, 0.35, 0.5, 0.65],
        rootMargin: "-20% 0px -35% 0px",
      }
    );

    steps.forEach((step) => observer.observe(step));

    return () => observer.disconnect();
  }, []);

 
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(hover: none)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;

    const buttons = document.querySelectorAll("[data-magnetic]");
    const handlers = [];

    buttons.forEach((btn) => {
      const onMove = (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        btn.style.transform = `translate(${x * 0.15}px, ${y * 0.2}px)`;
      };

      const onLeave = () => {
        btn.style.transform = "";
      };

      btn.addEventListener("mousemove", onMove);
      btn.addEventListener("mouseleave", onLeave);
      handlers.push({ btn, onMove, onLeave });
    });

    return () => {
      handlers.forEach(({ btn, onMove, onLeave }) => {
        btn.removeEventListener("mousemove", onMove);
        btn.removeEventListener("mouseleave", onLeave);
      });
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(hover: none)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;

    const hero = document.querySelector(".hiw-hero");
    const cursor = hero?.querySelector(".hiw-cursor");
    const dot = hero?.querySelector(".hiw-cursor-dot");
    const ring = hero?.querySelector(".hiw-cursor-ring");

    if (!hero || !cursor || !dot || !ring) return;

    let mouseX = 0;
    let mouseY = 0;
    let ringX = 0;
    let ringY = 0;
    let rafId = null;

    const onEnter = () => cursor.classList.add("hiw-cursor-visible");
    const onLeave = () => cursor.classList.remove("hiw-cursor-visible");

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
      ripple.className = "hiw-cursor-ripple";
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

    const onHoverEnter = () => cursor.classList.add("hiw-cursor-hover");
    const onHoverLeave = () => cursor.classList.remove("hiw-cursor-hover");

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

  return (
    <>
      <Navbar />
      <div className="hiw-page">
        <main>
          <section className="hiw-hero">
            
            <div className="hiw-cursor" aria-hidden="true">
              <div className="hiw-cursor-ring" />
              <div className="hiw-cursor-dot">₨</div>
            </div>

            <video
              className="hiw-hero-video"
              src={VIDEO_PATH}
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              aria-hidden="true"
            />

            <div className="hiw-hero-overlay" />
            <div className="hiw-hero-vignette" />
            <div className="hiw-hero-grid" />
            <div className="hiw-hero-glow" />

            <div className="hiw-hero-container">
              <div className="hiw-hero-copy">
                <div className="hiw-hero-kicker">
                  <span />
                  CAMPUSCOIN · HOW IT WORKS
                </div>

                <h1>
                  <span className="hiw-word">Your money.</span>
                  <span className="hiw-word hiw-word-2">
                    Your journey.
                  </span>
                  <em className="hiw-word hiw-word-3">
                    Four simple steps.
                  </em>
                </h1>

                <p>
                  Track everyday money, build a practical budget
                  and understand your progress through one
                  student-focused experience.
                </p>

                <a
                  href="#student-financial-trail"
                  className="hiw-hero-cta"
                  data-magnetic
                >
                  <span>Follow the Journey</span>
                  <FaArrowRight />
                </a>
              </div>
            </div>

            <div className="hiw-hero-bottom">
              <span>CAMPUSCOIN</span>
              <div />

              <span
                className={`hiw-step-chip ${
                  activeStep === 0 ? "active" : ""
                }`}
              >
                01 START
              </span>
              <i className={activeStep === 0 ? "glow" : ""} />

              <span
                className={`hiw-step-chip ${
                  activeStep === 1 ? "active" : ""
                }`}
              >
                02 TRACK
              </span>
              <i className={activeStep === 1 ? "glow" : ""} />

              <span
                className={`hiw-step-chip ${
                  activeStep === 2 ? "active" : ""
                }`}
              >
                03 PLAN
              </span>
              <i className={activeStep === 2 ? "glow" : ""} />

              <span
                className={`hiw-step-chip ${
                  activeStep === 3 ? "active" : ""
                }`}
              >
                04 GROW
              </span>
            </div>
          </section>

          <section
            className="hiw-trail-section"
            id="student-financial-trail"
            ref={trailRef}
          >
            <div className="hiw-bg-grid" />

            <div className="hiw-bg-orb hiw-orb-one" />
            <div className="hiw-bg-orb hiw-orb-two" />

            <div className="hiw-trail-container">
              <header className="hiw-trail-intro hiw-reveal">
                <div className="hiw-section-kicker">
                  <FaCompass />
                  <span>HOW IT WORKS · 4 SIMPLE STEPS</span>
                </div>

                <h2>
                  THE STUDENT
                  <span> FINANCIAL TRAIL</span>
                </h2>

                <p>
                  No complicated finance language. Just a clear
                  path from tracking everyday money to building
                  better financial habits.
                </p>

                <div className="hiw-progress-nav">
                  {journeySteps.map((step, index) => (
                    <button
                      type="button"
                      key={step.number}
                      className={
                        activeStep === index ? "active" : ""
                      }
                      onClick={() => {
                        document
                          .querySelector(
                            `[data-step="${index}"]`
                          )
                          ?.scrollIntoView({
                            behavior: "smooth",
                            block: "center",
                          });
                      }}
                    >
                      <span>{step.number}</span>
                      {step.short}
                    </button>
                  ))}
                </div>
              </header>

              <div className="hiw-journey">
                <svg
                  className="hiw-route"
                  viewBox="0 0 1000 1840"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    className="hiw-route-base"
                    d="
                      M 500 0
                      C 500 130, 790 140, 790 350
                      C 790 560, 215 550, 215 770
                      C 215 990, 790 970, 790 1190
                      C 790 1410, 220 1400, 220 1610
                      C 220 1740, 500 1740, 500 1840
                    "
                  />

                  <path
                    className="hiw-route-dash"
                    d="
                      M 500 0
                      C 500 130, 790 140, 790 350
                      C 790 560, 215 550, 215 770
                      C 215 990, 790 970, 790 1190
                      C 790 1410, 220 1400, 220 1610
                      C 220 1740, 500 1740, 500 1840
                    "
                  />
                </svg>

                <div className="hiw-mobile-route" />

                {journeySteps.map((step, index) => {
                  const Icon = step.Icon;
                  const imageRight = index % 2 === 0;

                  return (
                    <article
                      key={step.number}
                      data-step={index}
                      className={`hiw-journey-step ${
                        imageRight
                          ? "hiw-image-right"
                          : "hiw-image-left"
                      } ${
                        activeStep === index
                          ? "hiw-step-active"
                          : ""
                      }`}
                    >
                      <div className="hiw-checkpoint">
                        <span className="hiw-checkpoint-wave" />

                        <div className="hiw-checkpoint-core">
                          {step.number}
                        </div>
                      </div>

                      <div
                        className={`hiw-step-copy hiw-reveal ${
                          imageRight
                            ? "hiw-from-left"
                            : "hiw-from-right"
                        }`}
                      >
                        <div className="hiw-watermark">
                          {step.short}
                        </div>

                        <div className="hiw-step-label">
                          <span>{step.number}</span>

                          {step.eyebrow}
                        </div>

                        <h3>{step.title}</h3>

                        <p>{step.description}</p>

                        <div className="hiw-tags">
                          {step.tags.map((tag) => (
                            <span key={tag}>
                              <FaCheck />
                              {tag}
                            </span>
                          ))}
                        </div>

                        <div className="hiw-step-line">
                          <span />

                          CAMPUSCOIN · STEP {step.number}
                        </div>
                      </div>

                      <div
                        className={`hiw-step-visual hiw-reveal ${
                          imageRight
                            ? "hiw-from-right"
                            : "hiw-from-left"
                        }`}
                      >
                        <div
                          className={`hiw-image-shell hiw-shape-${
                            index + 1
                          }`}
                        >
                          <img
                            src={step.image}
                            alt={step.imageAlt}
                            loading="lazy"
                          />

                          <div className="hiw-image-shade" />

                          <div className="hiw-image-top">
                            <Icon />

                            <span>{step.short}</span>
                          </div>

                          <div className="hiw-image-bottom">
                            <small>STEP {step.number}</small>

                            <strong>
                              {step.eyebrow}
                            </strong>
                          </div>
                        </div>

                        <div className="hiw-floating-stat">
                          <small>{step.floatLabel}</small>
                          <strong>{step.floatValue}</strong>
                        </div>

                        <div className="hiw-floating-coin">
                          <span>₨</span>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              <section className="hiw-finish hiw-reveal">
                <div className="hiw-finish-glow" />

                <div className="hiw-finish-number">
                  04
                  <span>/04</span>
                </div>

                <div className="hiw-finish-copy">
                  <div className="hiw-finish-kicker">
                    JOURNEY COMPLETE
                  </div>

                  <h3>
                    Better awareness.
                    <br />
                    <span>Better money habits.</span>
                  </h3>

                  <p>
                    CampusCoin brings tracking, budgeting and
                    financial insights together so managing student
                    money feels less complicated.
                  </p>
                </div>

                <div className="hiw-finish-right">
                  <div>
                    <FaWallet />
                    <span>
                      <small>TRACK</small>
                      Know your money
                    </span>
                  </div>

                  <div>
                    <FaPiggyBank />
                    <span>
                      <small>SAVE</small>
                      Follow progress
                    </span>
                  </div>

                  <div>
                    <FaShieldAlt />
                    <span>
                      <small>CONTROL</small>
                      Stay organized
                    </span>
                  </div>
                </div>
              </section>
            </div>
          </section>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default HowItWorks;