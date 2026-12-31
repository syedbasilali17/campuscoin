import React, { useEffect, useState } from "react";
import {
  FaStar,
  FaRegStar,
  FaCommentDots,
  FaUser,
  FaEnvelope,
  FaTag,
  FaRegCommentAlt,
  FaPaperPlane,
  FaCheck,
  FaArrowRight,
  FaLightbulb,
  FaHeart,
  FaShieldAlt,
} from "react-icons/fa";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "../styles/Feedback.css";

const VIDEO_PATH =
  "/Dollar_bill_tracking_student_budget_20260924113559.mp4";

const FEEDBACK_IMAGE =
  "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1400&q=90";

const Feedback = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    type: "",
    message: "",
  });

  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const elements = document.querySelectorAll(".feedback-reveal");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("feedback-visible");
          } else {
            entry.target.classList.remove("feedback-visible");
          }
        });
      },
      {
        threshold: 0.08,
        rootMargin: "0px 0px -20px 0px",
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

    const hero = document.querySelector(".feedback-hero");
    const cursor = hero?.querySelector(".feedback-cursor");
    const dot = hero?.querySelector(".feedback-cursor-dot");
    const ring = hero?.querySelector(".feedback-cursor-ring");

    if (!hero || !cursor || !dot || !ring) return;

    let mouseX = 0;
    let mouseY = 0;
    let ringX = 0;
    let ringY = 0;
    let rafId = null;

    const onEnter = () => cursor.classList.add("feedback-cursor-visible");
    const onLeave = () => cursor.classList.remove("feedback-cursor-visible");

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
      ripple.className = "feedback-cursor-ripple";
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

    const onHoverEnter = () => cursor.classList.add("feedback-cursor-hover");
    const onHoverLeave = () => cursor.classList.remove("feedback-cursor-hover");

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

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }

    if (submitted) {
      setSubmitted(false);
    }
  };

  const validateForm = () => {
    const newErrors = {};

    const nameRegex = /^[A-Za-z\s.'-]{2,50}$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!formData.name.trim()) {
      newErrors.name = "Please enter your full name.";
    } else if (!nameRegex.test(formData.name.trim())) {
      newErrors.name = "Please enter a valid name.";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Please enter your email address.";
    } else if (!emailRegex.test(formData.email.trim())) {
      newErrors.email = "Please enter a valid email address.";
    }

    if (!formData.type) {
      newErrors.type = "Please select a feedback type.";
    }

    if (!rating) {
      newErrors.rating = "Please select a rating.";
    }

    if (!formData.message.trim()) {
      newErrors.message = "Please enter your feedback.";
    } else if (formData.message.trim().length < 10) {
      newErrors.message = "Feedback must be at least 10 characters.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validateForm()) {
      setSubmitted(false);
      return;
    }

    setSubmitted(true);

    setFormData({
      name: "",
      email: "",
      type: "",
      message: "",
    });

    setRating(0);
    setHoverRating(0);
  };

  return (
    <>
      <Navbar />

      <main className="feedback-page">
        <section className="feedback-hero">
          <div className="feedback-cursor" aria-hidden="true">
            <div className="feedback-cursor-ring" />
            <div className="feedback-cursor-dot">₨</div>
          </div>

          <video
            className="feedback-hero-video"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            aria-hidden="true"
          >
            <source src={VIDEO_PATH} type="video/mp4" />
          </video>

          <div className="feedback-hero-overlay" />
          <div className="feedback-hero-vignette" />
          <div className="feedback-hero-grid" />
          <div className="feedback-hero-glow" />

          <div className="feedback-hero-container">
            <div className="feedback-hero-copy">
              <div className="feedback-hero-kicker">
                <span />
                CAMPUSCOIN FEEDBACK
              </div>

              <h1>
                <span className="feedback-word">Your voice.</span>
                <span className="feedback-word feedback-word-2">
                  Our next move.
                </span>
                <em className="feedback-word feedback-word-3">
                  Help us build better.
                </em>
              </h1>

              <p>
                Tell us what works and what could be better.
              </p>

              <a
                href="#feedback-form"
                className="feedback-hero-button"
              >
                <span>Share Feedback</span>
                <FaArrowRight />
              </a>
            </div>
          </div>

          <div className="feedback-hero-bottom">
            <span>CAMPUSCOIN</span>
            <div />
            <span>RATE</span>
            <i />
            <span>SHARE</span>
            <i />
            <span>IMPROVE</span>
          </div>
        </section>

        <section className="feedback-section" id="feedback-form">
          <div className="feedback-grid" />

          <div className="feedback-line feedback-line-one" />
          <div className="feedback-line feedback-line-two" />

          <div className="feedback-orb feedback-orb-one" />
          <div className="feedback-orb feedback-orb-two" />

          <div className="feedback-bg-star feedback-bg-star-one">★</div>
          <div className="feedback-bg-star feedback-bg-star-two">★</div>

          <div className="feedback-section-heading feedback-reveal">
            <div className="feedback-section-kicker">
              <span />
              WE&apos;RE LISTENING
              <span />
            </div>

            <h2>
              Tell us what you <span>think.</span>
            </h2>

            <p>
              Your experience matters. Help us make CampusCoin better
              for every student.
            </p>
          </div>

          <div className="feedback-layout">
            <div className="feedback-form-card feedback-reveal feedback-from-left">
              <div className="feedback-form-heading">
                <div className="feedback-form-heading-icon">
                  <FaCommentDots />
                </div>

                <div>
                  <h2>Share Your Feedback</h2>

                  <p>
                    It only takes a minute and helps us improve your
                    experience.
                  </p>
                </div>
              </div>

              <form onSubmit={handleSubmit} noValidate>
                <div className="feedback-rating-block">
                  <div className="feedback-rating-copy">
                    <label>
                      How was your experience?
                      <span>*</span>
                    </label>

                    <p>Tap a star to rate CampusCoin.</p>
                  </div>

                  <div
                    className="feedback-stars"
                    onMouseLeave={() => setHoverRating(0)}
                  >
                    {[1, 2, 3, 4, 5].map((star) => {
                      const active = star <= (hoverRating || rating);

                      return (
                        <button
                          key={star}
                          type="button"
                          className={
                            active ? "feedback-star-active" : ""
                          }
                          onMouseEnter={() => setHoverRating(star)}
                          onClick={() => {
                            setRating(star);

                            setErrors((prev) => ({
                              ...prev,
                              rating: "",
                            }));

                            setSubmitted(false);
                          }}
                          aria-label={`Rate ${star} out of 5`}
                        >
                          {active ? <FaStar /> : <FaRegStar />}
                        </button>
                      );
                    })}
                  </div>

                  {errors.rating && (
                    <p className="feedback-error">{errors.rating}</p>
                  )}
                </div>

                <div className="feedback-form-row">
                  <div className="feedback-field">
                    <label htmlFor="feedback-name">
                      Full Name
                      <span>*</span>
                    </label>

                    <div
                      className={`feedback-input-wrap ${
                        errors.name ? "feedback-input-error" : ""
                      }`}
                    >
                      <FaUser />

                      <input
                        id="feedback-name"
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Enter your full name"
                        autoComplete="name"
                      />

                      {formData.name && !errors.name && (
                        <FaCheck className="feedback-valid-icon" />
                      )}
                    </div>

                    {errors.name && (
                      <p className="feedback-error">{errors.name}</p>
                    )}
                  </div>

                  <div className="feedback-field">
                    <label htmlFor="feedback-email">
                      Email Address
                      <span>*</span>
                    </label>

                    <div
                      className={`feedback-input-wrap ${
                        errors.email ? "feedback-input-error" : ""
                      }`}
                    >
                      <FaEnvelope />

                      <input
                        id="feedback-email"
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="Enter your email"
                        autoComplete="email"
                      />

                      {formData.email && !errors.email && (
                        <FaCheck className="feedback-valid-icon" />
                      )}
                    </div>

                    {errors.email && (
                      <p className="feedback-error">{errors.email}</p>
                    )}
                  </div>
                </div>

                <div className="feedback-field">
                  <label htmlFor="feedback-type">
                    Feedback Type
                    <span>*</span>
                  </label>

                  <div
                    className={`feedback-input-wrap ${
                      errors.type ? "feedback-input-error" : ""
                    }`}
                  >
                    <FaTag />

                    <select
                      id="feedback-type"
                      name="type"
                      value={formData.type}
                      onChange={handleChange}
                    >
                      <option value="">Select feedback type</option>
                      <option value="experience">Overall Experience</option>
                      <option value="feature">Feature Feedback</option>
                      <option value="suggestion">Suggestion</option>
                      <option value="design">Design & User Experience</option>
                      <option value="issue">Report an Issue</option>
                      <option value="other">Other</option>
                    </select>

                    {formData.type && !errors.type && (
                      <FaCheck className="feedback-valid-icon" />
                    )}
                  </div>

                  {errors.type && (
                    <p className="feedback-error">{errors.type}</p>
                  )}
                </div>

                <div className="feedback-field">
                  <label htmlFor="feedback-message">
                    Your Feedback
                    <span>*</span>
                  </label>

                  <div
                    className={`feedback-textarea-wrap ${
                      errors.message ? "feedback-input-error" : ""
                    }`}
                  >
                    <FaRegCommentAlt />

                    <textarea
                      id="feedback-message"
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      placeholder="Tell us about your experience..."
                      maxLength="500"
                    />

                    <div className="feedback-counter">
                      {formData.message.length}/500
                    </div>
                  </div>

                  {errors.message && (
                    <p className="feedback-error">{errors.message}</p>
                  )}
                </div>

                <div className="feedback-form-action">
                  <button
                    type="submit"
                    className="feedback-submit-btn"
                  >
                    <FaPaperPlane />

                    <span>Submit Feedback</span>

                    <FaArrowRight />
                  </button>

                  {submitted && (
                    <div className="feedback-success">
                      <div>
                        <FaCheck />
                      </div>

                      <p>
                        <strong>Thank you!</strong>

                        <span>Your feedback has been received.</span>
                      </p>
                    </div>
                  )}
                </div>
              </form>
            </div>

            <aside className="feedback-visual feedback-reveal feedback-from-right">
              <div className="feedback-image-card">
                <img
                  src={FEEDBACK_IMAGE}
                  alt="Students discussing ideas together"
                />

                <div className="feedback-image-overlay" />

                <div className="feedback-image-top">
                  <div className="feedback-image-badge">
                    <FaHeart />
                    STUDENT VOICES
                  </div>
                </div>

                <div className="feedback-image-content">
                  <small>BUILT WITH YOU</small>

                  <h2>
                    Your ideas
                    <span>shape what’s next.</span>
                  </h2>

                  <p>
                    Every suggestion gives us another opportunity to
                    make CampusCoin simpler, smarter and more useful.
                  </p>
                </div>
              </div>

              <div className="feedback-score-card">
                <div className="feedback-score-number">4.9</div>

                <div>
                  <div className="feedback-score-stars">
                    <FaStar />
                    <FaStar />
                    <FaStar />
                    <FaStar />
                    <FaStar />
                  </div>

                  <strong>Student Experience</strong>

                  <span>Designed around student needs.</span>
                </div>
              </div>

              <div className="feedback-mini-grid">
                <div className="feedback-mini-card">
                  <div className="feedback-mini-icon">
                    <FaLightbulb />
                  </div>

                  <div>
                    <small>SHARE IDEAS</small>
                    <strong>Suggest something new.</strong>
                  </div>
                </div>

                <div className="feedback-mini-card">
                  <div className="feedback-mini-icon">
                    <FaShieldAlt />
                  </div>

                  <div>
                    <small>YOUR VOICE</small>
                    <strong>Feedback that matters.</strong>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
};

export default Feedback;