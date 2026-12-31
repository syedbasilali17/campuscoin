import React, { useEffect } from "react";
import {
  FaArrowRight,
  FaShieldAlt,
  FaLock,
  FaDatabase,
  FaChartPie,
  FaEnvelope,
  FaCheck,
} from "react-icons/fa";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "../styles/Privacy.css";

const VIDEO_PATH =
  "/Dollar_bill_tracking_student_budget_20260924113559.mp4";

const Privacy = () => {
  useEffect(() => {
    const elements = document.querySelectorAll(".privacy-reveal");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("privacy-visible");
          } else {
            entry.target.classList.remove("privacy-visible");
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

    const hero = document.querySelector(".privacy-hero");
    const cursor = hero?.querySelector(".privacy-cursor");
    const dot = hero?.querySelector(".privacy-cursor-dot");
    const ring = hero?.querySelector(".privacy-cursor-ring");

    if (!hero || !cursor || !dot || !ring) return;

    let mouseX = 0;
    let mouseY = 0;
    let ringX = 0;
    let ringY = 0;
    let rafId = null;

    const onEnter = () => cursor.classList.add("privacy-cursor-visible");
    const onLeave = () => cursor.classList.remove("privacy-cursor-visible");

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
      ripple.className = "privacy-cursor-ripple";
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

    const onHoverEnter = () => cursor.classList.add("privacy-cursor-hover");
    const onHoverLeave = () => cursor.classList.remove("privacy-cursor-hover");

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
    <div className="privacy-page">
      <Navbar />

      <section className="privacy-hero">
        <div className="privacy-cursor" aria-hidden="true">
          <div className="privacy-cursor-ring" />
          <div className="privacy-cursor-dot">₨</div>
        </div>

        <video
          className="privacy-hero-video"
          src={VIDEO_PATH}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
        />

        <div className="privacy-hero-overlay" />
        <div className="privacy-hero-vignette" />
        <div className="privacy-hero-grid" />
        <div className="privacy-hero-glow" />

        <div className="privacy-hero-container">
          <div className="privacy-hero-copy">
            <div className="privacy-hero-kicker">
              <span />
              CAMPUSCOIN PRIVACY
            </div>

            <h1>
              <span className="privacy-word">Your data.</span>
              <span className="privacy-word privacy-word-2">
                Your control.
              </span>
              <em className="privacy-word privacy-word-3">
                Privacy comes first.
              </em>
            </h1>

            <p>
              How we handle your information and keep your
              experience private.
            </p>

            <a href="#privacy-info" className="privacy-hero-button">
              <span>Explore Privacy</span>
              <FaArrowRight />
            </a>
          </div>
        </div>

        <div className="privacy-hero-bottom">
          <span>CAMPUSCOIN</span>
          <div />
          <span>SECURE</span>
          <i />
          <span>PRIVATE</span>
          <i />
          <span>TRANSPARENT</span>
        </div>
      </section>

      <section className="privacy-info-section" id="privacy-info">
        <div className="privacy-info-grid-bg" />

        <div className="privacy-info-orb privacy-info-orb-one" />
        <div className="privacy-info-orb privacy-info-orb-two" />

        <div className="privacy-container">
          <div className="privacy-info-heading privacy-reveal">
            <div className="privacy-section-kicker">
              <span />
              PRIVACY AT CAMPUSCOIN
            </div>

            <div className="privacy-info-title-row">
              <h2>
                Your information.
                <br />
                <span>Handled with care.</span>
              </h2>

              <div className="privacy-info-number">01</div>
            </div>

            <p>
              CampusCoin uses the information you provide to help you
              manage budgets, track expenses and build better saving
              habits. We keep the process simple, transparent and
              focused on your experience.
            </p>
          </div>

          <div className="privacy-card-grid">
            <article className="privacy-card privacy-reveal">
              <div className="privacy-card-head">
                <div className="privacy-card-icon">
                  <FaDatabase />
                </div>

                <span>01</span>
              </div>

              <div className="privacy-card-content">
                <small>INFORMATION</small>

                <h3>What we collect</h3>

                <p>
                  We may use basic account details and the financial
                  information you choose to add, including expenses,
                  categories and savings goals.
                </p>
              </div>

              <div className="privacy-card-bottom">
                <span />
                YOUR DATA
              </div>
            </article>

            <article className="privacy-card privacy-card-featured privacy-reveal">
              <div className="privacy-card-head">
                <div className="privacy-card-icon">
                  <FaLock />
                </div>

                <span>02</span>
              </div>

              <div className="privacy-card-content">
                <small>PROTECTION</small>

                <h3>How we protect it</h3>

                <p>
                  Reasonable safeguards are used to help protect your
                  information from unauthorized access, misuse,
                  alteration or loss.
                </p>
              </div>

              <div className="privacy-card-bottom">
                <span />
                SECURE BY DESIGN
              </div>
            </article>

            <article className="privacy-card privacy-reveal">
              <div className="privacy-card-head">
                <div className="privacy-card-icon">
                  <FaChartPie />
                </div>

                <span>03</span>
              </div>

              <div className="privacy-card-content">
                <small>PURPOSE</small>

                <h3>Why we use it</h3>

                <p>
                  Your information helps CampusCoin provide budgeting
                  tools, spending insights and a more useful student
                  finance experience.
                </p>
              </div>

              <div className="privacy-card-bottom">
                <span />
                SMARTER EXPERIENCE
              </div>
            </article>
          </div>

          <div className="privacy-info-note privacy-reveal">
            <div className="privacy-note-icon">
              <FaShieldAlt />
            </div>

            <div className="privacy-note-content">
              <small>OUR APPROACH</small>

              <strong>
                Your personal budgeting information is not meant to
                be public.
              </strong>
            </div>

            <div className="privacy-note-tag">PRIVACY FIRST</div>
          </div>
        </div>
      </section>

      <section className="privacy-control-section">
        <div className="privacy-control-grid-bg" />

        <div className="privacy-control-glow privacy-control-glow-one" />
        <div className="privacy-control-glow privacy-control-glow-two" />

        <div className="privacy-control-circle privacy-control-circle-one" />
        <div className="privacy-control-circle privacy-control-circle-two" />

        <div className="privacy-container privacy-control-container">
          <div className="privacy-control-copy privacy-reveal privacy-from-left">
            <div className="privacy-control-big-number">02</div>

            <div className="privacy-control-kicker">
              <span />
              YOUR DATA • YOUR CONTROL
            </div>

            <h2>
              Privacy should
              <br />
              feel <span>simple.</span>
            </h2>

            <p>
              You should understand what happens to your information.
              CampusCoin aims to give you clear choices and practical
              control over the data connected with your account.
            </p>

            <a
              href="mailto:support@campuscoin.com"
              className="privacy-contact-button"
            >
              <FaEnvelope />

              <span>Privacy Questions</span>

              <FaArrowRight />
            </a>
          </div>

          <div className="privacy-control-list privacy-reveal privacy-from-right">
            <div className="privacy-control-item">
              <span className="privacy-control-index">01</span>

              <div className="privacy-control-check">
                <FaCheck />
              </div>

              <div className="privacy-control-text">
                <h3>Review your information</h3>

                <p>
                  View the account information connected with your
                  CampusCoin profile.
                </p>
              </div>
            </div>

            <div className="privacy-control-item">
              <span className="privacy-control-index">02</span>

              <div className="privacy-control-check">
                <FaCheck />
              </div>

              <div className="privacy-control-text">
                <h3>Update your details</h3>

                <p>
                  Keep your account information accurate and manage
                  the records you enter.
                </p>
              </div>
            </div>

            <div className="privacy-control-item">
              <span className="privacy-control-index">03</span>

              <div className="privacy-control-check">
                <FaCheck />
              </div>

              <div className="privacy-control-text">
                <h3>Manage your preferences</h3>

                <p>
                  Control your budgeting information and preferences
                  used within CampusCoin.
                </p>
              </div>
            </div>

            <div className="privacy-control-item">
              <span className="privacy-control-index">04</span>

              <div className="privacy-control-check">
                <FaCheck />
              </div>

              <div className="privacy-control-text">
                <h3>Ask us anytime</h3>

                <p>
                  Contact us if you have questions about privacy or
                  how your information is handled.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="privacy-control-footer">
          <span>SECURE</span>
          <i />
          <span>TRANSPARENT</span>
          <i />
          <span>STUDENT FOCUSED</span>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Privacy;