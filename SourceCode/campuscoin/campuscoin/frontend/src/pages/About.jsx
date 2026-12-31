import React, { useEffect } from "react";
import { Link } from "react-router-dom";

import {
  FaArrowRight,
  FaBullseye,
  FaChartLine,
  FaCheck,
  FaLightbulb,
  FaPiggyBank,
  FaShieldAlt,
  FaWallet,
} from "react-icons/fa";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

import "../styles/About.css";

const VIDEO_PATH =
  "/Dollar_bill_tracking_student_budget_20260924113559.mp4";

const About = () => {
  useEffect(() => {
    const elements = document.querySelectorAll(".about-reveal");

    if (!("IntersectionObserver" in window)) {
      elements.forEach((element) => {
        element.classList.add("about-visible");
      });

      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("about-visible");
          } else {
            entry.target.classList.remove("about-visible");
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: "0px 0px -30px 0px",
      }
    );

    elements.forEach((element) => {
      observer.observe(element);
    });

    return () => {
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(hover: none)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;

    const hero = document.querySelector(".about-cinematic-hero");
    const cursor = hero?.querySelector(".about-cursor");
    const dot = hero?.querySelector(".about-cursor-dot");
    const ring = hero?.querySelector(".about-cursor-ring");

    if (!hero || !cursor || !dot || !ring) return;

    let mouseX = 0;
    let mouseY = 0;
    let ringX = 0;
    let ringY = 0;
    let rafId = null;

    const onEnter = () => cursor.classList.add("about-cursor-visible");
    const onLeave = () => cursor.classList.remove("about-cursor-visible");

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
      ripple.className = "about-cursor-ripple";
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

    const onHoverEnter = () => cursor.classList.add("about-cursor-hover");
    const onHoverLeave = () => cursor.classList.remove("about-cursor-hover");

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

      <main className="about-page">
        <section className="about-cinematic-hero">
          <div className="about-cursor" aria-hidden="true">
            <div className="about-cursor-ring" />
            <div className="about-cursor-dot">₨</div>
          </div>

          <video
            className="about-hero-video"
            src={VIDEO_PATH}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            aria-hidden="true"
          />

          <div className="about-hero-overlay" />
          <div className="about-hero-vignette" />
          <div className="about-hero-grid" />

          <div className="about-hero-glow about-glow-one" />
          <div className="about-hero-glow about-glow-two" />

          <div className="about-hero-container">
            <div className="about-hero-copy">
              <div className="about-hero-kicker">
                <span />
                CAMPUSCOIN · ABOUT US
              </div>

              <h1>
                <span className="about-word">Built for students.</span>
                <span className="about-word about-word-2">
                  Designed for
                </span>
                <em className="about-word about-word-3">
                  better money habits.
                </em>
              </h1>

              <p>
                One simple space for tracking spending, planning
                budgets and understanding your financial habits.
              </p>

              <a href="#about-story" className="about-hero-cta">
                <span>Discover Our Story</span>
                <FaArrowRight />
              </a>
            </div>
          </div>

          <div className="about-hero-bottom">
            <span>CAMPUSCOIN</span>

            <div />

            <span>STUDENT FIRST</span>

            <i />

            <span>SMARTER HABITS</span>

            <i />

            <span>BETTER CONTROL</span>
          </div>
        </section>

        <section className="about-story" id="about-story">
          <div className="about-container">
            <header className="about-story-header about-reveal">
              <div className="about-section-kicker">
                <span>01</span>
                THE IDEA BEHIND CAMPUSCOIN
              </div>

              <div className="about-story-heading">
                <h2>
                  Student money
                  <span>should feel simpler.</span>
                </h2>

                <div className="about-story-intro">
                  <span>WHY WE EXIST</span>

                  <p>
                    Student life already comes with enough decisions.
                    Managing everyday money should not add more
                    confusion. CampusCoin provides one clear place to
                    understand where money comes from, where it goes
                    and how to plan it better.
                  </p>
                </div>
              </div>
            </header>

            <div className="about-story-layout">
              <div className="about-story-visual about-reveal">
                <img
                  src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1500&q=90"
                  alt="Students working together on campus"
                />

                <div className="about-story-image-overlay" />

                <div className="about-story-image-copy">
                  <small>MADE FOR STUDENT LIFE</small>

                  <strong>
                    Less confusion.
                    <br />
                    More clarity.
                  </strong>
                </div>

                <div className="about-story-stamp">
                  <FaPiggyBank />

                  <span>
                    CAMPUS
                    <br />
                    COIN
                  </span>
                </div>
              </div>

              <div className="about-story-content about-reveal">
                <div className="about-story-content-top">
                  <span>OUR APPROACH</span>

                  <h3>
                    Money tools that
                    <em>make sense.</em>
                  </h3>

                  <p>
                    CampusCoin focuses on the financial activities
                    students deal with most — transactions,
                    categories, budgets, spending patterns and
                    useful saving guidance.
                  </p>
                </div>

                <div className="about-values">
                  <article>
                    <span>01</span>

                    <div className="about-value-icon">
                      <FaWallet />
                    </div>

                    <div>
                      <h4>Keep it organized</h4>

                      <p>
                        Bring everyday income and expenses into
                        one manageable space.
                      </p>
                    </div>
                  </article>

                  <article>
                    <span>02</span>

                    <div className="about-value-icon">
                      <FaChartLine />
                    </div>

                    <div>
                      <h4>Understand your spending</h4>

                      <p>
                        Review financial activity and see your
                        spending patterns more clearly.
                      </p>
                    </div>
                  </article>

                  <article>
                    <span>03</span>

                    <div className="about-value-icon">
                      <FaBullseye />
                    </div>

                    <div>
                      <h4>Plan with confidence</h4>

                      <p>
                        Set budgets and make better decisions about
                        everyday student expenses.
                      </p>
                    </div>
                  </article>
                </div>

                <div className="about-story-quote">
                  <FaLightbulb />

                  <p>
                    Clear financial information helps students make
                    more informed decisions about their money.
                  </p>
                </div>
              </div>
            </div>

            <div className="about-story-meta about-reveal">
              <span>STUDENT LIFE</span>

              <div />

              <span>TRACK</span>

              <i />

              <span>UNDERSTAND</span>

              <i />

              <span>PLAN</span>

              <i />

              <span>GROW</span>
            </div>
          </div>
        </section>

        <section className="about-why-section">
          <div className="about-why-left">
            <article className="about-why-card about-why-smart about-reveal">
              <div className="about-why-card-top">
                <span>01</span>

                <div className="about-why-icon">
                  <FaLightbulb />
                </div>
              </div>

              <div className="about-why-card-content">
                <small>SMART MONEY</small>

                <h3>
                  Spend With
                  <br />
                  Purpose.
                </h3>

                <p>
                  Understand your everyday spending and make more
                  informed financial decisions.
                </p>
              </div>
            </article>

            <article className="about-why-card about-why-budget about-reveal">
              <div className="about-why-card-top">
                <span>02</span>

                <div className="about-why-icon">
                  <FaWallet />
                </div>
              </div>

              <div className="about-why-card-content">
                <small>BETTER BUDGETING</small>

                <h3>
                  Stay On
                  <br />
                  Track.
                </h3>

                <p>
                  Plan monthly expenses and keep your student
                  budget easier to manage.
                </p>
              </div>
            </article>
          </div>

          <article className="about-why-image about-reveal">
            <img
             src="/aboutimg.avif"
            alt="University Student At Campus"
            />

            <div className="about-why-image-overlay" />

            <div className="about-why-image-number">03</div>

            <div className="about-why-image-content">
              <small>CAMPUSCOIN</small>

              <h3>
                Better Money.
                <br />
                Better Student Life.
              </h3>

              <p>
                A financial space designed around the way students
                manage their everyday money.
              </p>
            </div>
          </article>

          <div className="about-why-right">
            <article className="about-why-heading about-reveal">
              <small>BUILT FOR STUDENT LIFE</small>

              <h2>
                Why choose
                <strong>CampusCoin?</strong>
              </h2>

              <p>
                Simple tools, clear financial information and a
                student-focused experience — all in one place.
              </p>
            </article>

            <div className="about-why-right-cards">
              <article className="about-why-card about-why-organized about-reveal">
                <div className="about-why-card-top">
                  <span>04</span>

                  <div className="about-why-icon">
                    <FaCheck />
                  </div>
                </div>

                <div className="about-why-card-content">
                  <small>ORGANIZED</small>

                  <h3>
                    Everything In
                    <br />
                    One Place.
                  </h3>

                  <p>
                    Keep transactions, budgets and financial
                    activity organized in one workspace.
                  </p>
                </div>
              </article>

              <article className="about-why-card about-why-insights about-reveal">
                <div className="about-why-card-top">
                  <span>05</span>

                  <div className="about-why-icon">
                    <FaChartLine />
                  </div>
                </div>

                <div className="about-why-card-content">
                  <small>SMART INSIGHTS</small>

                  <h3>
                    Understand
                    <br />
                    Your Money.
                  </h3>

                  <p>
                    Review spending patterns and use practical
                    insights to improve financial habits.
                  </p>
                </div>
              </article>
            </div>
          </div>

          <div className="about-why-bottom about-reveal">
            <div>
              <FaWallet />

              <span>
                <small>01</small>
                Track Spending
              </span>
            </div>

            <div>
              <FaShieldAlt />

              <span>
                <small>02</small>
                Secure Access
              </span>
            </div>

            <div>
              <FaPiggyBank />

              <span>
                <small>03</small>
                Plan Savings
              </span>
            </div>

            <div>
              <FaChartLine />

              <span>
                <small>04</small>
                Better Habits
              </span>
            </div>
          </div>
        </section>

        <section className="about-final">
          <div className="about-final-inner about-reveal">
            <div>
              <small>READY TO START?</small>

              <h2>
                Take control of your
                <span>student money.</span>
              </h2>
            </div>

            <Link to="/signup">
              Create an Account
              <FaArrowRight />
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
};

export default About;