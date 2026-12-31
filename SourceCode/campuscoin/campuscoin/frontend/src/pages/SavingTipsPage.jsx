import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  FaPiggyBank,
  FaUtensils,
  FaBook,
  FaHome,
  FaStar,
  FaCheckCircle,
  FaExpandAlt,
  FaTimes,
  FaArrowRight,
  FaLightbulb,
  FaChartPie,
  FaBell,
} from "react-icons/fa";

import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";

import "../styles/SavingTipsPage.css";

const VIDEO_PATH =
  "/Dollar_bill_tracking_student_budget_20260924113559.mp4";

const IMAGES = {
  ambient:
    "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=1800&q=80",
  budget:
    "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=1200&q=85",
  food:
    "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1200&q=85",
  books:
    "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=1200&q=85",
  housing:
    "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1200&q=85",
  spending:
    "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1200&q=85",
  saving:
    "https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?auto=format&fit=crop&w=1200&q=85",
  student:
    "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=85",
};

const SAVING_TIPS = [
  {
    id: "tip-1",
    num: "01",
    category: "Budget Planning",
    shortCategory: "Budget",
    icon: FaPiggyBank,
    title: "Build a Monthly Budget",
    tagline: "Plan Before You Spend",
    impact: "High Impact",
    meta: "Budget • Track • Control",
    summary:
      "Create a monthly budget around your expected income and expenses. CampusCoin helps students compare actual spending with planned limits so they can stay in control throughout the month.",
    image: IMAGES.budget,
    metrics: [
      { label: "Focus", value: "Monthly Budget" },
      { label: "Tracks", value: "Income & Expense" },
      { label: "Goal", value: "Stay Within Limit" },
    ],
    checklist: [
      "Set a monthly budget before regular spending begins.",
      "Record income and expenses consistently.",
      "Compare actual spending with your planned budget.",
      "Adjust category limits when your spending pattern changes.",
    ],
  },
  {
    id: "tip-2",
    num: "02",
    category: "Food Spending",
    shortCategory: "Food",
    icon: FaUtensils,
    title: "Control Food Expenses",
    tagline: "Understand Your Food Spending",
    impact: "Medium Impact",
    meta: "Food • Review • Improve",
    summary:
      "Track food expenses as a separate category to understand how much of your monthly budget is being used on meals, snacks and other food-related purchases.",
    image: IMAGES.food,
    metrics: [
      { label: "Category", value: "Food" },
      { label: "Review", value: "Spending Pattern" },
      { label: "Action", value: "Reduce Overspending" },
    ],
    checklist: [
      "Record food expenses when transactions occur.",
      "Review your food spending during the month.",
      "Compare food expenses with the category budget.",
      "Reduce unnecessary purchases when spending approaches the limit.",
    ],
  },
  {
    id: "tip-3",
    num: "03",
    category: "Academics",
    shortCategory: "Academics",
    icon: FaBook,
    title: "Plan Academic Expenses",
    tagline: "Keep Study Costs Organized",
    impact: "Medium Impact",
    meta: "Academics • Budget • Review",
    summary:
      "Keep academic expenses separate from everyday spending. Tracking books, study materials and other education costs helps students understand their real academic spending.",
    image: IMAGES.books,
    metrics: [
      { label: "Category", value: "Academics" },
      { label: "Tracks", value: "Study Expenses" },
      { label: "Benefit", value: "Clearer Budget" },
    ],
    checklist: [
      "Record academic purchases under the correct category.",
      "Include expected academic costs in your monthly budget.",
      "Review spending before making additional purchases.",
      "Use your transaction history to plan future academic expenses.",
    ],
  },
  {
    id: "tip-4",
    num: "04",
    category: "Hostel / Rent",
    shortCategory: "Housing",
    icon: FaHome,
    title: "Manage Hostel & Rent",
    tagline: "Protect Your Essential Budget",
    impact: "High Impact",
    meta: "Rent • Essential • Priority",
    summary:
      "Hostel and rent expenses are important recurring costs. Keep them visible in your budget so essential payments are considered before non-essential spending.",
    image: IMAGES.housing,
    metrics: [
      { label: "Category", value: "Hostel / Rent" },
      { label: "Priority", value: "Essential" },
      { label: "Planning", value: "Monthly" },
    ],
    checklist: [
      "Include hostel or rent in the monthly budget first.",
      "Keep essential money separate from optional spending.",
      "Record recurring payments in your transaction history.",
      "Review the remaining balance after essential expenses.",
    ],
  },
  {
    id: "tip-5",
    num: "05",
    category: "Budget Alerts",
    shortCategory: "Alerts",
    icon: FaBell,
    title: "Watch Your Budget Limit",
    tagline: "Act Before You Overspend",
    impact: "High Impact",
    meta: "Monitor • Alert • Adjust",
    summary:
      "Monitor category spending throughout the month. When a large portion of a budget has already been used, reduce optional spending before the category limit is exceeded.",
    image: IMAGES.spending,
    metrics: [
      { label: "Monitor", value: "Budget Usage" },
      { label: "Warning", value: "Near Limit" },
      { label: "Response", value: "Adjust Spending" },
    ],
    checklist: [
      "Check category progress regularly.",
      "Pay attention when spending approaches the budget limit.",
      "Reduce non-essential purchases when necessary.",
      "Update your budget if your financial situation changes.",
    ],
  },
  {
    id: "tip-6",
    num: "06",
    category: "AI Saving Tips",
    shortCategory: "AI Tips",
    icon: FaLightbulb,
    title: "Use AI Saving Insights",
    tagline: "Recommendations From Your Spending",
    impact: "Smart Insight",
    meta: "History • Pattern • Suggestion",
    summary:
      "CampusCoin can use transaction history, historical spending patterns and budget goals to provide personalized saving recommendations that help students identify possible areas for improvement.",
    image: IMAGES.saving,
    metrics: [
      { label: "Uses", value: "Transaction History" },
      { label: "Analyzes", value: "Spending Patterns" },
      { label: "Provides", value: "Saving Suggestions" },
    ],
    checklist: [
      "Review AI-generated saving recommendations.",
      "Compare suggestions with your actual financial needs.",
      "Focus first on recommendations with useful savings impact.",
      "Treat recommendations as guidance when making financial decisions.",
    ],
  },
  {
    id: "tip-7",
    num: "07",
    category: "Spending Analysis",
    shortCategory: "Analysis",
    icon: FaChartPie,
    title: "Understand Spending Patterns",
    tagline: "Turn Transactions Into Insight",
    impact: "Smart Insight",
    meta: "Track • Analyze • Improve",
    summary:
      "Review your transaction history by category to understand where money is being spent. Clear spending patterns make it easier to improve future budgets and saving goals.",
    image: IMAGES.student,
    metrics: [
      { label: "Source", value: "Transactions" },
      { label: "View", value: "By Category" },
      { label: "Outcome", value: "Better Decisions" },
    ],
    checklist: [
      "Review recent income and expense transactions.",
      "Identify categories receiving the most spending.",
      "Compare current spending with previous patterns.",
      "Use those insights when creating the next budget.",
    ],
  },
];

function getCardPosition(index, currentIndex, total) {
  let difference = index - currentIndex;

  if (difference > total / 2) difference -= total;
  if (difference < -total / 2) difference += total;

  if (difference === 0) return "card-center-active";
  if (difference === -1) return "card-left-one";
  if (difference === 1) return "card-right-one";
  if (difference === -2) return "card-left-two";
  if (difference === 2) return "card-right-two";

  return "card-hidden";
}

export default function SavingTipsPage() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [modalTip, setModalTip] = useState(null);

  const [touchStartX, setTouchStartX] = useState(null);
  const [touchEndX, setTouchEndX] = useState(null);

  const sceneRef = useRef(null);
  const wheelLock = useRef(false);

  const total = SAVING_TIPS.length;
  const currentTip = SAVING_TIPS[currentIndex];

  const nextSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % total);
  }, [total]);

  const prevSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  useEffect(() => {
    const handleKeyboard = (event) => {
      if (modalTip) {
        if (event.key === "Escape") setModalTip(null);
        return;
      }

      if (event.key === "ArrowRight") nextSlide();
      if (event.key === "ArrowLeft") prevSlide();
    };

    window.addEventListener("keydown", handleKeyboard);

    return () => {
      window.removeEventListener("keydown", handleKeyboard);
    };
  }, [modalTip, nextSlide, prevSlide]);

  useEffect(() => {
    const elements = document.querySelectorAll(".saving-reveal");

    if (!("IntersectionObserver" in window)) {
      elements.forEach((element) =>
        element.classList.add("saving-visible")
      );
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("saving-visible");
          } else {
            entry.target.classList.remove("saving-visible");
          }
        });
      },
      {
        threshold: 0.06,
        rootMargin: "0px 0px -20px 0px",
      }
    );

    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    document.body.style.overflow = modalTip ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [modalTip]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(hover: none)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;

    const hero = document.querySelector(".saving-cinematic-hero");
    const cursor = hero?.querySelector(".saving-cursor");
    const dot = hero?.querySelector(".saving-cursor-dot");
    const ring = hero?.querySelector(".saving-cursor-ring");

    if (!hero || !cursor || !dot || !ring) return;

    let mouseX = 0;
    let mouseY = 0;
    let ringX = 0;
    let ringY = 0;
    let rafId = null;

    const onEnter = () => cursor.classList.add("saving-cursor-visible");
    const onLeave = () => cursor.classList.remove("saving-cursor-visible");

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
      ripple.className = "saving-cursor-ripple";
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

    const onHoverEnter = () => cursor.classList.add("saving-cursor-hover");
    const onHoverLeave = () =>
      cursor.classList.remove("saving-cursor-hover");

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

  const handleTouchStart = (event) => {
    setTouchEndX(null);
    setTouchStartX(event.targetTouches[0].clientX);
  };

  const handleTouchMove = (event) => {
    setTouchEndX(event.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (touchStartX === null || touchEndX === null) return;

    const distance = touchStartX - touchEndX;

    if (distance > 45) nextSlide();
    if (distance < -45) prevSlide();

    setTouchStartX(null);
    setTouchEndX(null);
  };

  const handleWheel = (event) => {
    if (wheelLock.current) return;

    if (Math.abs(event.deltaX) > 25) {
      wheelLock.current = true;

      if (event.deltaX > 0) nextSlide();
      else prevSlide();

      window.setTimeout(() => {
        wheelLock.current = false;
      }, 550);
    }
  };

  const categories = [
    "All",
    "Budget",
    "Food",
    "Academics",
    "Housing",
    "Alerts",
    "AI Tips",
    "Analysis",
  ];

  const categoryIcons = {
    All: FaStar,
    Budget: FaPiggyBank,
    Food: FaUtensils,
    Academics: FaBook,
    Housing: FaHome,
    Alerts: FaBell,
    "AI Tips": FaLightbulb,
    Analysis: FaChartPie,
  };

  const handleCategory = (category) => {
    setSelectedCategory(category);

    if (category === "All") {
      setCurrentIndex(0);
      return;
    }

    const foundIndex = SAVING_TIPS.findIndex(
      (tip) => tip.shortCategory === category
    );

    if (foundIndex !== -1) setCurrentIndex(foundIndex);
  };

  const scrollToStrategies = () => {
    sceneRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <div className="saving-tips-viewport-page">
      <Navbar />

      <section className="saving-cinematic-hero">
        <div className="saving-cursor" aria-hidden="true">
          <div className="saving-cursor-ring" />
          <div className="saving-cursor-dot">₨</div>
        </div>

        <video
          className="saving-cinematic-video"
          src={VIDEO_PATH}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
        />

        <div className="saving-cinematic-overlay" />
        <div className="saving-cinematic-vignette" />
        <div className="saving-cinematic-grid" />

        <div className="saving-cinematic-glow saving-glow-one" />
        <div className="saving-cinematic-glow saving-glow-two" />

        <div className="saving-cinematic-container">
          <div className="saving-cinematic-copy">
            <div className="saving-cinematic-kicker">
              <span />
              CAMPUSCOIN · AI SAVING TIPS
            </div>

            <h1>
              <span className="saving-word">Spend smarter.</span>
              <span className="saving-word saving-word-2">Save more.</span>
              <em className="saving-word saving-word-3">
                Built for student budgets.
              </em>
            </h1>

            <p>
              Personalized saving guidance from your transaction
              history and spending patterns.
            </p>

            <button
              type="button"
              className="saving-cinematic-cta"
              onClick={scrollToStrategies}
            >
              Explore Saving Insights
              <FaArrowRight />
            </button>
          </div>
        </div>

        <div className="saving-cinematic-bottom">
          <span>CAMPUSCOIN</span>
          <div />
          <span>TRANSACTIONS</span>
          <i />
          <span>BUDGETS</span>
          <i />
          <span>AI INSIGHTS</span>
        </div>
      </section>

      <section
        ref={sceneRef}
        className="tips-3d-scene"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onWheel={handleWheel}
      >
        <div className="tips-ambient-stage">
          <img
            src={IMAGES.ambient}
            alt=""
            className="tips-ambient-room-img"
          />

          <div
            className="tips-ambient-active-wash"
            style={{
              backgroundImage: `url("${currentTip.image}")`,
            }}
          />

          <div className="tips-ambient-lighting-overlay" />
        </div>

        <div className="tips-stage-header saving-reveal">
          <div className="tips-kicker-pill">
            <FaPiggyBank className="kicker-ico" />
            SMART STUDENT MONEY GUIDANCE
          </div>

          <h2 className="tips-stage-title">
            Turn Spending
            <br />
            Into Better Decisions.
          </h2>

          <p className="tips-stage-drag-hint">
            Explore CampusCoin saving guidance for budgets,
            transaction categories, spending patterns and
            AI-powered recommendations.
          </p>

          <div className="tips-tubler-bar">
            {categories.map((category) => {
              const CategoryIcon = categoryIcons[category];

              return (
                <button
                  key={category}
                  type="button"
                  className={`tips-tubler-tab ${
                    selectedCategory === category
                      ? "tubler-active"
                      : ""
                  }`}
                  onClick={() => handleCategory(category)}
                >
                  <CategoryIcon className="tubler-icon" />
                  <span>{category}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="tips-coverflow-viewport saving-reveal">
          <div className="tips-fanned-cards-stage">
            {SAVING_TIPS.map((tip, index) => {
              const TipIcon = tip.icon;

              const positionClass = getCardPosition(
                index,
                currentIndex,
                total
              );

              const isCenter = index === currentIndex;

              return (
                <article
                  key={tip.id}
                  className={`tips-glass-card ${positionClass}`}
                  onClick={() => {
                    if (!isCenter) {
                      setCurrentIndex(index);
                      setSelectedCategory(tip.shortCategory);
                    }
                  }}
                >
                  <div className="card-media-viewport">
                    <img
                      src={tip.image}
                      alt={tip.title}
                      className="card-media-photo"
                    />
                    <div className="card-media-vignette" />
                  </div>

                  <div className="card-glass-sheen" />

                  <div className="card-top-controls-bar">
                    {isCenter ? (
                      <button
                        type="button"
                        className="card-expand-glass-btn"
                        onClick={(event) => {
                          event.stopPropagation();
                          setModalTip(tip);
                        }}
                      >
                        <FaExpandAlt className="expand-ico" />
                        View Insight
                      </button>
                    ) : (
                      <div className="card-empty-placeholder" />
                    )}

                    <button
                      type="button"
                      className="card-more-pill"
                      onClick={(event) => {
                        event.stopPropagation();
                        setModalTip(tip);
                      }}
                      aria-label={`Open ${tip.title}`}
                    >
                      <TipIcon />
                    </button>
                  </div>

                  <div className="card-bottom-info-panel">
                    <div className="card-title-row">
                      <h3 className="card-main-title">
                        {tip.title}
                      </h3>

                      <span className="card-index-indicator">
                        {tip.num}
                      </span>
                    </div>

                    <p className="card-description-paragraph">
                      {tip.summary}
                    </p>

                    <div className="card-insight-meta">
                      <FaChartPie className="card-insight-icon" />

                      <div>
                        <span>{tip.category}</span>
                        <small>{tip.meta}</small>
                      </div>
                    </div>

                    <div className="card-side-subtitle-wrap">
                      <span className="card-side-subtitle">
                        {tip.tagline}
                      </span>

                      <span className="card-impact-pill">
                        {tip.impact}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        <div className="tips-navigation-row">
          <button
            type="button"
            className="tips-nav-arrow"
            onClick={prevSlide}
            aria-label="Previous saving insight"
          >
            ←
          </button>

          <div className="tips-dots-track">
            {SAVING_TIPS.map((tip, index) => (
              <button
                key={tip.id}
                type="button"
                className={`tips-dot ${
                  index === currentIndex ? "active" : ""
                }`}
                onClick={() => {
                  setCurrentIndex(index);
                  setSelectedCategory(tip.shortCategory);
                }}
                aria-label={`Open ${tip.title}`}
              />
            ))}
          </div>

          <button
            type="button"
            className="tips-nav-arrow"
            onClick={nextSlide}
            aria-label="Next saving insight"
          >
            →
          </button>
        </div>
      </section>

      {modalTip && (
        <div
          className="tips-modal-backdrop"
          onClick={() => setModalTip(null)}
        >
          <div
            className="tips-expanded-modal-card"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="tips-modal-header">
              <div className="tips-modal-header-titles">
                <span className="tips-modal-tag-badge">
                  INSIGHT {modalTip.num}
                </span>

                <h2 className="tips-modal-title">
                  {modalTip.title}
                </h2>

                <span className="tips-modal-sub">
                  {modalTip.tagline}
                </span>
              </div>

              <button
                type="button"
                className="tips-modal-close-btn"
                onClick={() => setModalTip(null)}
                aria-label="Close insight"
              >
                <FaTimes />
              </button>
            </div>

            <div className="tips-modal-body">
              <div className="tips-modal-banner-wrap">
                <img
                  src={modalTip.image}
                  alt={modalTip.title}
                  className="tips-modal-banner-img"
                />

                <div className="tips-modal-banner-tag">
                  {React.createElement(modalTip.icon)}
                  {modalTip.category}
                </div>
              </div>

              <div>
                <h3 className="tips-modal-section-h">
                  CampusCoin Insight
                </h3>

                <p className="tips-modal-strategy-text">
                  {modalTip.summary}
                </p>
              </div>

              <div>
                <h3 className="tips-modal-section-h">
                  What It Focuses On
                </h3>

                <div className="tips-modal-metrics-grid">
                  {modalTip.metrics.map((metric) => (
                    <div
                      key={`${modalTip.id}-${metric.label}`}
                      className="tips-modal-metric-card"
                    >
                      <span className="metric-label">
                        {metric.label}
                      </span>

                      <span className="metric-val">
                        {metric.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="tips-modal-section-h">
                  Recommended Actions
                </h3>

                <ul className="tips-checklist-list">
                  {modalTip.checklist.map((item) => (
                    <li
                      key={item}
                      className="tips-checklist-item"
                    >
                      <FaCheckCircle className="check-ico" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="tips-ai-note">
                <FaLightbulb />

                <p>
                  CampusCoin saving recommendations are advisory.
                  Review suggestions alongside your own budget,
                  priorities and financial situation.
                </p>
              </div>
            </div>

            <div className="tips-modal-footer">
              <div>
                <span>INSIGHT TYPE</span>
                <strong>{modalTip.impact}</strong>
              </div>

              <button
                type="button"
                onClick={() => setModalTip(null)}
              >
                Got It
                <FaCheckCircle />
              </button>
            </div>
          </div>
        </div>
      )}

      <section className="saving-life-section">
        <div className="saving-life-container">
          <div className="saving-life-content saving-reveal">
            <div className="saving-life-kicker">
              <span />
              SMARTER STUDENT MONEY HABITS
            </div>

            <h2>
              Understand your
              <span>money better.</span>
              Spend with purpose.
            </h2>

            <p className="saving-life-description">
              CampusCoin brings your transactions, budgets and
              saving guidance together, helping you understand
              everyday spending and make more informed financial
              decisions.
            </p>

            <div className="saving-life-features">
              <div className="saving-life-feature">
                <span className="saving-life-feature-no">01</span>

                <div>
                  <strong>Track your spending</strong>
                  <p>
                    Keep income and expenses organized across
                    your student spending categories.
                  </p>
                </div>
              </div>

              <div className="saving-life-feature">
                <span className="saving-life-feature-no">02</span>

                <div>
                  <strong>Stay within your budget</strong>
                  <p>
                    Review category spending against your
                    planned monthly limits.
                  </p>
                </div>
              </div>

              <div className="saving-life-feature">
                <span className="saving-life-feature-no">03</span>

                <div>
                  <strong>Use personalized insights</strong>
                  <p>
                    Explore saving guidance based on transaction
                    history and spending patterns.
                  </p>
                </div>
              </div>
            </div>

            <div className="saving-life-note">
              <FaLightbulb />

              <div>
                <small>PERSONALIZED GUIDANCE</small>
                <p>
                  Saving recommendations are designed to support
                  your decisions while keeping you in control of
                  your budget.
                </p>
              </div>
            </div>
          </div>

          <div className="saving-life-gallery saving-reveal">
            <div className="saving-gallery-line saving-gallery-line-one" />
            <div className="saving-gallery-line saving-gallery-line-two" />

            <div className="saving-gallery-main">
              <img
                src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=90"
                alt="Students managing university life"
              />

              <div className="saving-gallery-main-overlay" />

              <div className="saving-gallery-caption">
                <small>CAMPUSCOIN</small>

                <strong>
                  Built around
                  <br />
                  student life.
                </strong>
              </div>

              <span className="saving-gallery-index">
                01
              </span>
            </div>

            <div className="saving-float-img saving-float-img-one">
              <img
                src="https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=600&q=85"
                alt="Academic books"
              />
              <span>ACADEMICS</span>
            </div>

            <div className="saving-float-img saving-float-img-two">
              <img
                src="https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=600&q=85"
                alt="Student food expenses"
              />
              <span>FOOD</span>
            </div>

            <div className="saving-float-img saving-float-img-three">
              <img
                src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=600&q=85"
                alt="Digital spending"
              />
              <span>SPENDING</span>
            </div>

            <div className="saving-float-img saving-float-img-four">
              <img
                src="https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?auto=format&fit=crop&w=600&q=85"
                alt="Saving money"
              />
              <span>SAVINGS</span>
            </div>

            <div className="saving-float-img saving-float-img-five">
              <img
                src="https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=600&q=85"
                alt="Budget planning"
              />
              <span>BUDGET</span>
            </div>

            <div className="saving-gallery-info-card">
              <div className="saving-gallery-info-icon">
                <FaChartPie />
              </div>

              <div>
                <small>ONE CLEAR VIEW</small>
                <strong>See the bigger picture.</strong>
              </div>
            </div>

            <div className="saving-gallery-circle">
              <span>CC</span>
            </div>
          </div>
        </div>

        <div className="saving-life-bottom">
          <span>CAMPUSCOIN</span>
          <div />
          <span>TRACK</span>
          <i />
          <span>UNDERSTAND</span>
          <i />
          <span>PLAN</span>
          <i />
          <span>SAVE</span>
        </div>
      </section>

      <Footer />
    </div>
  );
}