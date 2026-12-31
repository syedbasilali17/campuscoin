import React, { useEffect, useState } from "react";
import {
  FaEnvelope,
  FaUser,
  FaTag,
  FaRegCommentAlt,
  FaPaperPlane,
  FaPhoneAlt,
  FaMapMarkerAlt,
  FaCheck,
  FaArrowRight,
  FaClock,
  FaShieldAlt,
} from "react-icons/fa";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api from "../api/axios";
import "../styles/Contactus.css";

const VIDEO_PATH =
  "/Dollar_bill_tracking_student_budget_20260924113559.mp4";

const Contactus = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    const elements = document.querySelectorAll(".contact-reveal");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("contact-visible");
          } else {
            entry.target.classList.remove("contact-visible");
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

    const hero = document.querySelector(".contact-cinematic-hero");
    const cursor = hero?.querySelector(".contact-cursor");
    const dot = hero?.querySelector(".contact-cursor-dot");
    const ring = hero?.querySelector(".contact-cursor-ring");

    if (!hero || !cursor || !dot || !ring) return;

    let mouseX = 0;
    let mouseY = 0;
    let ringX = 0;
    let ringY = 0;
    let rafId = null;

    const onEnter = () => cursor.classList.add("contact-cursor-visible");
    const onLeave = () => cursor.classList.remove("contact-cursor-visible");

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
      ripple.className = "contact-cursor-ripple";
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

    const onHoverEnter = () => cursor.classList.add("contact-cursor-hover");
    const onHoverLeave = () => cursor.classList.remove("contact-cursor-hover");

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

    if (!formData.subject) {
      newErrors.subject = "Please select a subject.";
    }

    if (!formData.message.trim()) {
      newErrors.message = "Please enter your message.";
    } else if (formData.message.trim().length < 10) {
      newErrors.message = "Message must be at least 10 characters.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setSubmitted(false);
    setSubmitError("");

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await api.post("/contact", {
        name: formData.name.trim(),
        email: formData.email.trim(),
        subject: formData.subject,
        message: formData.message.trim(),
      });

      if (response.data?.success) {
        setSubmitted(true);

        setFormData({
          name: "",
          email: "",
          subject: "",
          message: "",
        });

        setErrors({});
      }
    } catch (error) {
      console.error("Contact form error:", error);

      if (error.response?.status === 422) {
        const backendErrors = error.response?.data?.errors || {};

        setErrors((prev) => ({
          ...prev,
          name: backendErrors.name?.[0] || prev.name || "",
          email: backendErrors.email?.[0] || prev.email || "",
          subject: backendErrors.subject?.[0] || prev.subject || "",
          message: backendErrors.message?.[0] || prev.message || "",
        }));

        setSubmitError("Please check the information and try again.");
      } else {
        setSubmitError(
          error.response?.data?.message ||
            "Unable to send your message. Please try again."
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Navbar />

      <main className="contact-page">
        <section className="contact-cinematic-hero">
          <div className="contact-cursor" aria-hidden="true">
            <div className="contact-cursor-ring" />
            <div className="contact-cursor-dot">₨</div>
          </div>

          <video
            className="contact-cinematic-video"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            aria-hidden="true"
          >
            <source src={VIDEO_PATH} type="video/mp4" />
          </video>

          <div className="contact-cinematic-overlay" />
          <div className="contact-cinematic-vignette" />
          <div className="contact-cinematic-grid" />
          <div className="contact-cinematic-glow" />

          <div className="contact-cinematic-container">
            <div className="contact-cinematic-copy">
              <div className="contact-cinematic-kicker">
                <span />
                CAMPUSCOIN CONTACT
              </div>

              <h1>
                <span className="contact-word">Let's talk.</span>
                <span className="contact-word contact-word-2">
                  We're here
                </span>
                <em className="contact-word contact-word-3">to help.</em>
              </h1>

              <p>
                Questions, suggestions or feedback — reach out and
                help us build a smarter student experience.
              </p>

              <a
                href="#contact-form"
                className="contact-cinematic-button"
              >
                <span>Send a Message</span>
                <FaArrowRight />
              </a>
            </div>
          </div>

          <div className="contact-cinematic-bottom">
            <span>CAMPUSCOIN</span>
            <div />
            <span>QUESTIONS</span>
            <i />
            <span>SUGGESTIONS</span>
            <i />
            <span>FEEDBACK</span>
          </div>
        </section>

        <section className="contact-form-section" id="contact-form">
          <div className="contact-form-grid" />
          <div className="contact-form-line line-one" />
          <div className="contact-form-line line-two" />

          <div className="contact-form-orb orb-one" />
          <div className="contact-form-orb orb-two" />

          <div className="contact-form-dollar dollar-one">$</div>
          <div className="contact-form-dollar dollar-two">$</div>

          <div className="contact-section-heading contact-reveal">
            <div className="contact-section-kicker">
              <span />
              GET IN TOUCH
              <span />
            </div>

            <h2>
              How can we <span>help?</span>
            </h2>

            <p>Send us a message or reach us directly.</p>
          </div>

          <div className="contact-form-container">
            <div className="contact-form-card contact-reveal contact-from-left">
              <div className="contact-form-heading">
                <div className="contact-form-heading-icon">
                  <FaEnvelope />
                </div>

                <div>
                  <h2>Send Us a Message</h2>

                  <p>
                    Fill out the form below and we'll get back to
                    you as soon as possible.
                  </p>
                </div>
              </div>

              <form onSubmit={handleSubmit} noValidate>
                <div className="contact-form-row">
                  <div className="contact-field">
                    <label htmlFor="name">
                      Full Name <span>*</span>
                    </label>

                    <div
                      className={`contact-input-wrap ${
                        errors.name ? "contact-input-error" : ""
                      }`}
                    >
                      <FaUser />

                      <input
                        id="name"
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Enter your full name"
                        autoComplete="name"
                      />

                      {formData.name && !errors.name && (
                        <FaCheck className="contact-valid-icon" />
                      )}
                    </div>

                    {errors.name && (
                      <p className="contact-error">{errors.name}</p>
                    )}
                  </div>

                  <div className="contact-field">
                    <label htmlFor="email">
                      Email Address <span>*</span>
                    </label>

                    <div
                      className={`contact-input-wrap ${
                        errors.email ? "contact-input-error" : ""
                      }`}
                    >
                      <FaEnvelope />

                      <input
                        id="email"
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="Enter your email address"
                        autoComplete="email"
                      />

                      {formData.email && !errors.email && (
                        <FaCheck className="contact-valid-icon" />
                      )}
                    </div>

                    {errors.email && (
                      <p className="contact-error">{errors.email}</p>
                    )}
                  </div>
                </div>

                <div className="contact-field">
                  <label htmlFor="subject">
                    Subject <span>*</span>
                  </label>

                  <div
                    className={`contact-input-wrap ${
                      errors.subject ? "contact-input-error" : ""
                    }`}
                  >
                    <FaTag />

                    <select
                      id="subject"
                      name="subject"
                      value={formData.subject}
                      onChange={handleChange}
                    >
                      <option value="">Select a subject</option>
                      <option value="question">General Question</option>
                      <option value="feedback">Feedback</option>
                      <option value="suggestion">Suggestion</option>
                      <option value="technical">Technical Support</option>
                      <option value="other">Other</option>
                    </select>

                    {formData.subject && !errors.subject && (
                      <FaCheck className="contact-valid-icon" />
                    )}
                  </div>

                  {errors.subject && (
                    <p className="contact-error">{errors.subject}</p>
                  )}
                </div>

                <div className="contact-field">
                  <label htmlFor="message">
                    Your Message <span>*</span>
                  </label>

                  <div
                    className={`contact-textarea-wrap ${
                      errors.message ? "contact-input-error" : ""
                    }`}
                  >
                    <FaRegCommentAlt />

                    <textarea
                      id="message"
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      placeholder="Type your message here..."
                      maxLength="500"
                    />

                    <div className="contact-counter">
                      {formData.message.length}/500
                    </div>
                  </div>

                  {errors.message && (
                    <p className="contact-error">{errors.message}</p>
                  )}
                </div>

                <div className="contact-form-action">
                  <button
                    type="submit"
                    className="contact-submit-btn"
                    disabled={isSubmitting}
                  >
                    <FaPaperPlane />
                    <span>{isSubmitting ? "Sending..." : "Send Message"}</span>
                    <FaArrowRight />
                  </button>

                  {submitError && (
                    <p className="contact-error">{submitError}</p>
                  )}

                  {submitted && (
                    <div className="contact-success">
                      <div>
                        <FaCheck />
                      </div>

                      <p>
                        <strong>Message sent successfully!</strong>

                        <span>We'll get back to you soon.</span>
                      </p>
                    </div>
                  )}
                </div>
              </form>
            </div>

            <aside className="contact-side contact-reveal contact-from-right">
              <div className="contact-info-card">
                <div className="contact-info-badge">CONTACT INFO</div>

                <h2>Get in Touch</h2>

                <p className="contact-info-intro">
                  Prefer a different way? Reach us directly.
                </p>

                <div className="contact-info-item">
                  <div className="contact-info-icon">
                    <FaPhoneAlt />
                  </div>

                  <div>
                    <h3>Call Us</h3>

                    <p>Mon – Fri, 9:00 AM – 6:00 PM</p>

                    <a href="tel:+442012345678">+44 20 1234 5678</a>
                  </div>
                </div>

                <div className="contact-info-item">
                  <div className="contact-info-icon gold">
                    <FaEnvelope />
                  </div>

                  <div>
                    <h3>Email Us</h3>

                    <p>We usually respond within 24 hours.</p>

                    <a href="mailto:support@campuscoin.com">
                      support@campuscoin.com
                    </a>
                  </div>
                </div>

                <div className="contact-info-item">
                  <div className="contact-info-icon">
                    <FaMapMarkerAlt />
                  </div>

                  <div>
                    <h3>Visit Us</h3>

                    <p>
                      Westminster
                      <br />
                      London, United Kingdom
                    </p>
                  </div>
                </div>
              </div>

              <div className="contact-location-card">
                <div className="contact-location-circle">
                  <FaMapMarkerAlt />
                </div>

                <div>
                  <small>CAMPUSCOIN</small>
                  <h3>London Office</h3>
                  <p>Student-focused support hub.</p>
                </div>

                <FaArrowRight />
              </div>
            </aside>
          </div>
        </section>

        <section className="contact-map-section">
          <div className="contact-map-heading contact-reveal">
            <div>
              <div className="contact-map-kicker">
                <FaMapMarkerAlt />
                FIND US
              </div>

              <h2>
                Come say <span>hello.</span>
              </h2>
            </div>

            <div className="contact-map-location">
              <FaMapMarkerAlt />

              <div>
                <small>DEMO LOCATION</small>
                <strong>Westminster, London</strong>
                <p>United Kingdom</p>
              </div>
            </div>
          </div>

          <div className="contact-map-frame contact-reveal">
            <iframe
              title="CampusCoin London Location"
              src="https://www.google.com/maps?q=Westminster%20London%20United%20Kingdom&z=14&output=embed"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />

            <div className="contact-map-floating-card">
              <div className="contact-map-pin">
                <FaMapMarkerAlt />
              </div>

              <div>
                <small>VISIT US</small>
                <strong>CampusCoin London</strong>
                <span>Westminster, United Kingdom</span>
              </div>
            </div>
          </div>

          <div className="contact-map-meta contact-reveal">
            <div>
              <FaClock />

              <span>
                SUPPORT HOURS
                <strong>Mon – Fri • 9:00 AM – 6:00 PM</strong>
              </span>
            </div>

            <div>
              <FaEnvelope />

              <span>
                EMAIL SUPPORT
                <strong>support@campuscoin.com</strong>
              </span>
            </div>

            <div>
              <FaShieldAlt />

              <span>
                PLATFORM
                <strong>Secure & Student Focused</strong>
              </span>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
};

export default Contactus;