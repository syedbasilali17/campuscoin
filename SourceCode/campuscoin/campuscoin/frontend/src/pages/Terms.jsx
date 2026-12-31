import React, { useEffect } from "react";
import {
  FaArrowRight,
  FaFileContract,
  FaUserCheck,
  FaWallet,
  FaShieldAlt,
  FaCheck,
  FaEnvelope,
} from "react-icons/fa";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "../styles/Terms.css";

const VIDEO_PATH =
  "/Dollar_bill_tracking_student_budget_20260924113559.mp4";

const Terms = () => {
  useEffect(() => {
    const elements = document.querySelectorAll(".terms-reveal");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("terms-visible");
          } else {
            entry.target.classList.remove("terms-visible");
          }
        });
      },
      {
        threshold: 0.08,
        rootMargin: "0px 0px -25px 0px",
      }
    );

    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(hover: none)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;

    const hero = document.querySelector(".terms-hero");
    const cursor = hero?.querySelector(".terms-cursor");
    const dot = hero?.querySelector(".terms-cursor-dot");
    const ring = hero?.querySelector(".terms-cursor-ring");

    if (!hero || !cursor || !dot || !ring) return;

    let mouseX = 0;
    let mouseY = 0;
    let ringX = 0;
    let ringY = 0;
    let rafId = null;

    const onEnter = () => cursor.classList.add("terms-cursor-visible");
    const onLeave = () => cursor.classList.remove("terms-cursor-visible");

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
      ripple.className = "terms-cursor-ripple";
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

    const onHoverEnter = () => cursor.classList.add("terms-cursor-hover");
    const onHoverLeave = () => cursor.classList.remove("terms-cursor-hover");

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
    <div className="terms-page">
      <Navbar />

      <section className="terms-hero">
        <div className="terms-cursor" aria-hidden="true">
          <div className="terms-cursor-ring" />
          <div className="terms-cursor-dot">₨</div>
        </div>

        <video
          className="terms-hero-video"
          src={VIDEO_PATH}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
        />

        <div className="terms-hero-overlay" />
        <div className="terms-hero-vignette" />
        <div className="terms-hero-grid" />
        <div className="terms-hero-glow" />

        <div className="terms-hero-container">
          <div className="terms-hero-copy">
            <div className="terms-hero-kicker">
              <span />
              CAMPUSCOIN TERMS
            </div>

            <h1>
              <span className="terms-word">Clear terms.</span>
              <span className="terms-word terms-word-2">Fair use.</span>
              <em className="terms-word terms-word-3">
                Simple from the start.
              </em>
            </h1>

            <p>
              Basic rules for using CampusCoin and how our
              student finance platform is meant to be used.
            </p>

            <a href="#terms-content" className="terms-hero-button">
              <span>Explore Terms</span>
              <FaArrowRight />
            </a>
          </div>
        </div>

        <div className="terms-hero-bottom">
          <span>CAMPUSCOIN</span>
          <div />
          <span>RESPONSIBLE</span>
          <i />
          <span>TRANSPARENT</span>
          <i />
          <span>STUDENT FOCUSED</span>
        </div>
      </section>

      <section className="terms-info-section" id="terms-content">
        <div className="terms-info-grid-bg" />

        <div className="terms-orb terms-orb-one" />
        <div className="terms-orb terms-orb-two" />

        <div className="terms-container">
          <div className="terms-info-heading terms-reveal">
            <div className="terms-section-kicker">
              <span />
              USING CAMPUSCOIN
            </div>

            <div className="terms-title-row">
              <h2>
                Simple rules.
                <br />
                <span>Better experience.</span>
              </h2>

              <div className="terms-big-number">01</div>
            </div>

            <p>
              By using CampusCoin, you agree to use the platform
              responsibly and provide accurate information where
              needed. Our goal is to keep the experience useful,
              secure and easy for every student.
            </p>
          </div>

          <div className="terms-card-grid">
            <article className="terms-card terms-reveal">
              <div className="terms-card-head">
                <div className="terms-card-icon">
                  <FaUserCheck />
                </div>

                <span>01</span>
              </div>

              <div className="terms-card-content">
                <small>YOUR ACCOUNT</small>

                <h3>Use it responsibly</h3>

                <p>
                  Keep your account details accurate, protect your
                  login information and avoid allowing unauthorized
                  access to your CampusCoin account.
                </p>
              </div>

              <div className="terms-card-bottom">
                <span />
                RESPONSIBLE USE
              </div>
            </article>

            <article className="terms-card terms-card-featured terms-reveal">
              <div className="terms-card-head">
                <div className="terms-card-icon">
                  <FaWallet />
                </div>

                <span>02</span>
              </div>

              <div className="terms-card-content">
                <small>FINANCIAL TOOLS</small>

                <h3>Plan, don't predict</h3>

                <p>
                  CampusCoin provides budgeting, expense tracking and
                  saving tools to support financial organization. The
                  information shown should not be treated as
                  professional financial advice.
                </p>
              </div>

              <div className="terms-card-bottom">
                <span />
                SMARTER PLANNING
              </div>
            </article>

            <article className="terms-card terms-reveal">
              <div className="terms-card-head">
                <div className="terms-card-icon">
                  <FaShieldAlt />
                </div>

                <span>03</span>
              </div>

              <div className="terms-card-content">
                <small>PLATFORM USE</small>

                <h3>Keep it secure</h3>

                <p>
                  Do not misuse CampusCoin, attempt unauthorized
                  access, interfere with platform security or use the
                  service for unlawful activities.
                </p>
              </div>

              <div className="terms-card-bottom">
                <span />
                SAFE PLATFORM
              </div>
            </article>
          </div>

          <div className="terms-info-note terms-reveal">
            <div className="terms-note-icon">
              <FaFileContract />
            </div>

            <div className="terms-note-content">
              <small>GOOD TO KNOW</small>

              <strong>
                CampusCoin is designed as a student budgeting and
                money management platform.
              </strong>
            </div>

            <span className="terms-note-label">TERMS OF USE</span>
          </div>
        </div>
      </section>

      <section className="terms-agreement-section">
        <div className="terms-agreement-grid-bg" />

        <div className="terms-agreement-glow terms-glow-one" />
        <div className="terms-agreement-glow terms-glow-two" />

        <div className="terms-agreement-circle circle-one" />
        <div className="terms-agreement-circle circle-two" />

        <div className="terms-container terms-agreement-container">
          <div className="terms-agreement-copy terms-reveal terms-from-left">
            <div className="terms-agreement-number">02</div>

            <div className="terms-agreement-kicker">
              <span />
              FAIR USE • CLEAR EXPECTATIONS
            </div>

            <h2>
              Know the rules.
              <br />
              Stay in <span>control.</span>
            </h2>

            <p>
              CampusCoin aims to provide a reliable student finance
              experience. These simple expectations help protect your
              account, your information and the platform for
              everyone.
            </p>

            <a
              href="mailto:support@campuscoin.com"
              className="terms-contact-button"
            >
              <FaEnvelope />

              <span>Questions About Terms?</span>

              <FaArrowRight />
            </a>
          </div>

          <div className="terms-list terms-reveal terms-from-right">
            <div className="terms-list-item">
              <span className="terms-list-number">01</span>

              <div className="terms-check">
                <FaCheck />
              </div>

              <div>
                <h3>Accurate information</h3>

                <p>
                  Provide accurate details when creating and managing
                  your CampusCoin account.
                </p>
              </div>
            </div>

            <div className="terms-list-item">
              <span className="terms-list-number">02</span>

              <div className="terms-check">
                <FaCheck />
              </div>

              <div>
                <h3>Personal responsibility</h3>

                <p>
                  You remain responsible for the financial decisions
                  you make using information available through
                  CampusCoin.
                </p>
              </div>
            </div>

            <div className="terms-list-item">
              <span className="terms-list-number">03</span>

              <div className="terms-check">
                <FaCheck />
              </div>

              <div>
                <h3>Respect the platform</h3>

                <p>
                  Do not attempt to damage, disrupt or gain
                  unauthorized access to CampusCoin services.
                </p>
              </div>
            </div>

            <div className="terms-list-item">
              <span className="terms-list-number">04</span>

              <div className="terms-check">
                <FaCheck />
              </div>

              <div>
                <h3>Terms may evolve</h3>

                <p>
                  These terms may be updated as CampusCoin features
                  and services continue to develop.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="terms-agreement-bottom">
          <span>FAIR USE</span>
          <i />
          <span>ACCOUNT SECURITY</span>
          <i />
          <span>CLEAR EXPECTATIONS</span>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Terms;