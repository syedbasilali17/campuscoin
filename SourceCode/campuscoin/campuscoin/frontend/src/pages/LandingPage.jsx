import React, {
  useEffect,
  useRef,
  useState,
} from "react";

import { Link } from "react-router-dom";

import {
  FaArrowRight,
  FaPlay,
  
  FaChartPie,
  FaWallet,
  FaShieldAlt,
  FaLightbulb,
  FaPiggyBank,
  FaCoins,
  FaChartLine,
} from "react-icons/fa";

import CampusLoader from "../components/CampusLoader";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "../styles/LandingPage.css";



function Magnetic({ children, strength = 0.25 }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const handleMove = (e) => {
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      el.style.transform = `translate3d(${x * strength}px, ${y * strength}px, 0)`;
    };

    const handleLeave = () => {
      el.style.transform = "translate3d(0, 0, 0)";
    };

    el.addEventListener("mousemove", handleMove);
    el.addEventListener("mouseleave", handleLeave);

    return () => {
      el.removeEventListener("mousemove", handleMove);
      el.removeEventListener("mouseleave", handleLeave);
    };
  }, [strength]);

  return (
    <span
      ref={ref}
      style={{
        display: "inline-flex",
        transition: "transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)",
        willChange: "transform",
      }}
    >
      {children}
    </span>
  );
}


const heroSlides = [
  {
    id: "01",
    eyebrow: "Smart Finance",
    titleWords: ["Money", "made"],
    accent: "clearer.",
    description:
      "See where your money goes, understand your everyday spending and take control without making finance feel complicated.",
    image: "/hero-img.png",
    stat1Label: "Total Balance",
    stat1Value: "Rs. 24,850",
    stat1Meta: "+12.5% this month",
    stat2Label: "Top Category",
    stat2Value: "Food & Dining",
    stat2Meta: "Rs. 3,240 spent",
  },
  {
    id: "02",
    eyebrow: "Plan With Purpose",
    titleWords: ["Plan", "today."],
    accent: "Live bigger tomorrow.",
    description:
      "Build simple budgets around real student life, plan your expenses and give every rupee a purpose before you spend it.",
    image: "/heroimg1.png",
    stat1Label: "Monthly Budget",
    stat1Value: "Rs. 18,400",
    stat1Meta: "+8.2% saved",
    stat2Label: "Top Category",
    stat2Value: "Transport",
    stat2Meta: "Rs. 1,860 spent",
  },
  {
    id: "03",
    eyebrow: "Smaller Steps",
    titleWords: ["Small", "choices."],
    accent: "Bigger future.",
    description:
      "Turn everyday money decisions into better habits, meaningful savings and more room for the things that matter next.",
    image: "/heroimg2.png",
    stat1Label: "Savings Goal",
    stat1Value: "Rs. 31,200",
    stat1Meta: "+18.9% this month",
    stat2Label: "Milestone",
    stat2Value: "Rs. 5,000",
    stat2Meta: "73% completed",
  },
];


const studentLifeCards = [
  {
    id: "01",
    title: "Allowance",
    amount: "+ Rs. 5,000",
    positive: true,
    activity: "Money in",
    progress: "88%",
    image:
      "https://images.unsplash.com/photo-1579621970795-87facc2f976d?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: "02",
    title: "Canteen",
    amount: "- Rs. 650",
    positive: false,
    activity: "Weekly activity",
    progress: "68%",
    image:
      "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: "03",
    title: "Transport",
    amount: "- Rs. 200",
    positive: false,
    activity: "Within budget",
    progress: "42%",
    image:
      "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: "04",
    title: "Academics",
    amount: "- Rs. 1,500",
    positive: false,
    activity: "Planned expense",
    progress: "78%",
    image:
      "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: "05",
    title: "Subscriptions",
    amount: "- Rs. 450",
    positive: false,
    activity: "Monthly activity",
    progress: "38%",
    image:
      "https://images.unsplash.com/photo-1611162617474-5b21e879e113?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: "06",
    title: "Weekend",
    amount: "- Rs. 800",
    positive: false,
    activity: "Lifestyle spend",
    progress: "56%",
    image:
      "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: "07",
    title: "Still Saving!",
    amount: "+ Rs. 1,400",
    positive: true,
    activity: "Goal progress",
    progress: "73%",
    image:
      "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=900&q=85",
  },
];


const smartFeatures = [
  {
    id: 0,
    title: "AI Insights",
    category: "SMART ADVICE",
    description:
      "Personalized insights help you understand your spending and build smarter money habits.",
    icon: <FaChartPie />,
  },
  {
    id: 1,
    title: "Smart Budgeting",
    category: "BUDGET CONTROL",
    description:
      "Set monthly budgets for food, books and everyday campus expenses.",
    icon: <FaWallet />,
  },
  {
    id: 2,
    title: "Secure & Private",
    category: "PRIVACY",
    description:
      "Your financial information stays protected while you manage your student finances.",
    icon: <FaShieldAlt />,
  },
  {
    id: 3,
    title: "Track & Grow",
    category: "PROGRESS",
    description:
      "Track your savings and understand your financial progress with simple insights.",
    icon: <FaLightbulb />,
  },
];


const SMART_VIDEO =
  "/Dollar_bill_tracking_student_budget_20260924113559.mp4";


function LandingPage() {

  const [pageLoading, setPageLoading] = useState(true);
  const [activeHeroSlide, setActiveHeroSlide] = useState(0);
  const [activeSmartFeature, setActiveSmartFeature] = useState(0);
  const [moneyMode, setMoneyMode] = useState("saving");

  const activeSlide = heroSlides[activeHeroSlide];


  const heroRef = useRef(null);
  const activeSlideRef = useRef(0);

  const studentLifeRef = useRef(null);
  const smartInnerVideoRef = useRef(null);
  const smartOuterVideoRef = useRef(null);

  const touchStartYRef = useRef(null);
  const touchChangedRef = useRef(false);
  const touchEnteredLastRef = useRef(false);



  useEffect(() => {
    activeSlideRef.current = activeHeroSlide;
  }, [activeHeroSlide]);



  const moveStudentLife = (direction) => {
    const slider = studentLifeRef.current;
    if (!slider) return;

    const card = slider.querySelector(".student-month-card");
    const distance = card ? card.getBoundingClientRect().width + 14 : 220;

    slider.scrollBy({
      left: direction === "next" ? distance : -distance,
      behavior: "smooth",
    });
  };


  const handleSmartVideoSync = () => {
    if (smartInnerVideoRef.current && smartOuterVideoRef.current) {
      const difference = Math.abs(
        smartOuterVideoRef.current.currentTime -
          smartInnerVideoRef.current.currentTime
      );

      if (difference > 0.3) {
        smartOuterVideoRef.current.currentTime =
          smartInnerVideoRef.current.currentTime;
      }
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => setPageLoading(false), 1800);
    return () => clearTimeout(timer);
  }, []);


  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;

    const LAST_SLIDE = heroSlides.length - 1;

    let locked = false;
    let accumulated = 0;
    let unlockTimer = null;
    let resetTimer = null;

    const THRESHOLD = 55;
    const LOCK_TIME = 650;

    const heroIsActive = () => {
      const rect = hero.getBoundingClientRect();
      return rect.top <= 100 && rect.bottom > 100;
    };

    const resetAccumulator = () => {
      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        accumulated = 0;
      }, 150);
    };

    const lock = () => {
      locked = true;
      clearTimeout(unlockTimer);
      unlockTimer = setTimeout(() => {
        locked = false;
      }, LOCK_TIME);
    };

    const changeSlide = (index) => {
      activeSlideRef.current = index;
      setActiveHeroSlide(index);
      accumulated = 0;
      lock();
    };

    const handleWheel = (event) => {
      if (!heroIsActive()) return;

      const current = activeSlideRef.current;

      if (event.deltaY > 0) {
        if (current < LAST_SLIDE) {
          event.preventDefault();
          if (locked) return;

          accumulated += Math.abs(event.deltaY);
          resetAccumulator();

          if (accumulated < THRESHOLD) return;

          changeSlide(current + 1);
          return;
        }

        if (current === LAST_SLIDE) {
          event.preventDefault();
          if (locked) return;

          const campusStory = document.getElementById("campus-story");
          if (!campusStory) {
            console.error("Campus Story section not found");
            return;
          }

          locked = true;

          campusStory.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });

          unlockTimer = setTimeout(() => {
            locked = false;
          }, 900);

          return;
        }
      }

      if (event.deltaY < 0) {
        const rect = hero.getBoundingClientRect();

        if (rect.top < -100) return;

        if (current > 0) {
          event.preventDefault();
          if (locked) return;

          accumulated += Math.abs(event.deltaY);
          resetAccumulator();

          if (accumulated < THRESHOLD) return;

          changeSlide(current - 1);
          return;
        }
      }
    };

    window.addEventListener("wheel", handleWheel, { passive: false });

    return () => {
      clearTimeout(unlockTimer);
      clearTimeout(resetTimer);
      window.removeEventListener("wheel", handleWheel);
    };
  }, []);

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;

    const LAST_SLIDE = heroSlides.length - 1;
    const SWIPE_THRESHOLD = 45;

    const isHeroActive = () => {
      const rect = hero.getBoundingClientRect();
      return (
        rect.top <= 90 &&
        rect.bottom > window.innerHeight * 0.45
      );
    };

    const handleTouchStart = (event) => {
      if (!isHeroActive()) return;

      touchStartYRef.current = event.touches[0].clientY;
      touchChangedRef.current = false;
      touchEnteredLastRef.current = false;
    };

    const handleTouchMove = (event) => {
      if (touchStartYRef.current === null || !isHeroActive()) return;

      const currentY = event.touches[0].clientY;
      const difference = touchStartYRef.current - currentY;
      const current = activeSlideRef.current;

      if (difference > 0) {
        if (current < LAST_SLIDE) {
          event.preventDefault();

          if (touchChangedRef.current) return;
          if (difference < SWIPE_THRESHOLD) return;

          const next = current + 1;
          activeSlideRef.current = next;
          setActiveHeroSlide(next);
          touchChangedRef.current = true;

          if (next === LAST_SLIDE) {
            touchEnteredLastRef.current = true;
          }

          return;
        }

        if (
          current === LAST_SLIDE &&
          (touchEnteredLastRef.current || touchChangedRef.current)
        ) {
          event.preventDefault();
          return;
        }

        return;
      }

      if (difference < -SWIPE_THRESHOLD && current > 0) {
        event.preventDefault();

        if (touchChangedRef.current) return;

        const previous = current - 1;
        activeSlideRef.current = previous;
        setActiveHeroSlide(previous);
        touchChangedRef.current = true;

        return;
      }
    };

    const handleTouchEnd = () => {
      touchStartYRef.current = null;
      touchChangedRef.current = false;
      touchEnteredLastRef.current = false;
    };

    hero.addEventListener("touchstart", handleTouchStart, { passive: true });
    hero.addEventListener("touchmove", handleTouchMove, { passive: false });
    hero.addEventListener("touchend", handleTouchEnd, { passive: true });

    return () => {
      hero.removeEventListener("touchstart", handleTouchStart);
      hero.removeEventListener("touchmove", handleTouchMove);
      hero.removeEventListener("touchend", handleTouchEnd);
    };
  }, []);


  useEffect(() => {
    const storyElements = document.querySelectorAll(".story-reveal");

    const storyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("story-visible");
          } else {
            entry.target.classList.remove("story-visible");
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );

    storyElements.forEach((el) => storyObserver.observe(el));

    return () => storyObserver.disconnect();
  }, []);


  useEffect(() => {
    const elements = document.querySelectorAll(".money-reveal");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("money-visible");
          } else {
            entry.target.classList.remove("money-visible");
          }
        });
      },
      { threshold: 0.16, rootMargin: "0px 0px -45px 0px" }
    );

    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);


  useEffect(() => {
    const elements = document.querySelectorAll(".student-month-reveal");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("student-month-show");
          } else {
            entry.target.classList.remove("student-month-show");
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -5% 0px" }
    );

    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);


  useEffect(() => {
    const videos = [
      smartInnerVideoRef.current,
      smartOuterVideoRef.current,
    ];

    videos.forEach((video) => {
      if (!video) return;
      video.muted = true;
      video.defaultMuted = true;
      video.play().catch(() => {});
    });
  }, []);



  useEffect(() => {
    const elements = document.querySelectorAll(".landing-smart-reveal");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("landing-smart-visible");
          } else {
            entry.target.classList.remove("landing-smart-visible");
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -35px 0px" }
    );

    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);


  useEffect(() => {
    const items = document.querySelectorAll(".cc-why-reveal");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("cc-why-visible");
          } else {
            entry.target.classList.remove("cc-why-visible");
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    items.forEach((item) => observer.observe(item));

    return () => observer.disconnect();
  }, []);



  useEffect(() => {
    const elements = document.querySelectorAll(".cc-last-reveal");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("cc-last-visible");
          } else {
            entry.target.classList.remove("cc-last-visible");
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );

    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  return (
    <>
      {pageLoading && (
        <CampusLoader text="Preparing your CampusCoin experience" />
      )}

      <Navbar />

      <main className="landing-page">


        <section
          className="premium-hero premium-hero-scroll"
          id="home"
          ref={heroRef}
          aria-label="CampusCoin introduction"
        >
          <div className="hero-carousel-images" aria-hidden="true">
            {heroSlides.map((slide, index) => (
              <div
                key={slide.id}
                className={`hero-photo hero-carousel-photo ${
                  index === activeHeroSlide ? "hero-slide-image-active" : ""
                }`}
              >
                <img
                  src={slide.image}
                  alt=""
                  draggable="false"
                  loading={index === 0 ? "eager" : "lazy"}
                />
              </div>
            ))}
          </div>

          <div className="hero-bg-grid" aria-hidden="true" />
          <div className="hero-bg-glow" aria-hidden="true" />

          <div className="hero-overlay-base" aria-hidden="true" />
          <div className="hero-overlay-side" aria-hidden="true" />
          <div className="hero-overlay-bottom" aria-hidden="true" />
          <div className="hero-grain" aria-hidden="true" />

          <header className="hero-meta-top">
            <div className="hero-meta-brand">
              <span className="hero-meta-dot" />
              <span className="hero-meta-brand-text">CampusCoin</span>
              <span className="hero-meta-badge">v2.0</span>
            </div>

            <div className="hero-meta-index">
              <span className="hero-meta-current">{activeSlide.id}</span>
              <span className="hero-meta-sep">/</span>
              <span className="hero-meta-total">
                {String(heroSlides.length).padStart(2, "0")}
              </span>
            </div>
          </header>

          <div className="hero-grid">
            <div className="hero-grid-content">
              <div
                key={`content-${activeHeroSlide}`}
                className="hero-content-block"
              >
                <span className="hero-eyebrow">
                  <span className="hero-eyebrow-line" />
                  {activeSlide.eyebrow}
                </span>

                <h1 className="hero-title">
                  {activeSlide.titleWords.map((word, i) => (
                    <span
                      key={i}
                      className="hero-title-word"
                      style={{ animationDelay: `${0.1 + i * 0.08}s` }}
                    >
                      {word}
                      {i < activeSlide.titleWords.length - 1 ? "\u00A0" : ""}
                    </span>
                  ))}
                  <span
                    className="hero-title-accent"
                    style={{ animationDelay: "0.28s" }}
                  >
                    {activeSlide.accent}
                  </span>
                </h1>

                <p
                  className="hero-description"
                  style={{ animationDelay: "0.42s" }}
                >
                  {activeSlide.description}
                </p>
              </div>

              <div
                key={`actions-${activeHeroSlide}`}
                className="hero-actions-block"
              >
                <Magnetic strength={0.25}>
                  <Link to="/signup" className="hero-cta-primary">
                    <span className="hero-cta-text">Start Your Journey</span>
                    <span className="hero-cta-icon">
                      <FaArrowRight />
                    </span>
                  </Link>
                </Magnetic>

                <a href="#campus-story" className="hero-cta-secondary">
                  <span className="hero-cta-play">
                    <FaPlay />
                  </span>
                  <span>See How It Works</span>
                </a>
              </div>

              <div
                className="hero-trust-row"
                key={`trust-${activeHeroSlide}`}
              >
                <div className="hero-trust-item">
                  <span className="hero-trust-value">10K+</span>
                  <span className="hero-trust-label">Students</span>
                </div>
                <div className="hero-trust-divider" />
                <div className="hero-trust-item">
                  <span className="hero-trust-value">50+</span>
                  <span className="hero-trust-label">Campuses</span>
                </div>
                <div className="hero-trust-divider" />
                <div className="hero-trust-item">
                  <span className="hero-trust-value">95%</span>
                  <span className="hero-trust-label">In Control</span>
                </div>
              </div>
            </div>

            <div className="hero-grid-visual">
              <div
                key={`visual-${activeHeroSlide}`}
                className="hero-visual"
              >
                <div className="hero-visual-glow" aria-hidden="true" />
                <div className="hero-visual-ring" aria-hidden="true" />

                <div className="hero-visual-card hero-visual-card-main">
                  <div className="hero-visual-card-head">
                    <span className="hero-visual-card-label">
                      {activeSlide.stat1Label}
                    </span>
                    <span className="hero-visual-card-dot" />
                  </div>

                  <span className="hero-visual-card-value">
                    {activeSlide.stat1Value}
                  </span>

                  <span className="hero-visual-card-meta">
                    {activeSlide.stat1Meta}
                  </span>

                  <div className="hero-visual-card-line" />
                </div>

                <div className="hero-visual-card hero-visual-card-sub">
                  <div className="hero-visual-card-head">
                    <span className="hero-visual-card-label">
                      {activeSlide.stat2Label}
                    </span>
                  </div>

                  <span className="hero-visual-card-value-sm">
                    {activeSlide.stat2Value}
                  </span>

                  <span className="hero-visual-card-meta">
                    {activeSlide.stat2Meta}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <nav className="hero-slide-nav" aria-label="Hero slide navigation">
            {heroSlides.map((slide, index) => (
              <button
                key={slide.id}
                type="button"
                className={`hero-slide-nav-item ${
                  index === activeHeroSlide ? "is-active" : ""
                }`}
                onClick={() => setActiveHeroSlide(index)}
                aria-label={`Go to slide ${slide.id}`}
                aria-current={index === activeHeroSlide ? "true" : "false"}
              >
                <span className="hero-slide-nav-number">{slide.id}</span>
                <span className="hero-slide-nav-track">
                  <span className="hero-slide-nav-progress" />
                </span>
                <span className="hero-slide-nav-label">{slide.eyebrow}</span>
              </button>
            ))}
          </nav>
        </section>


        <section className="why-campuscoin-section" id="campus-story">
          <div className="why-campuscoin-orb why-orb-one" aria-hidden="true" />
          <div className="why-campuscoin-orb why-orb-two" aria-hidden="true" />

          <div className="why-campuscoin-container">
            <div className="why-campuscoin-left">
              <h2 className="why-campuscoin-title">
                <span className="why-title-line cc-why-reveal">
                  Smarter Money Habits
                </span>
                <span className="why-title-line why-title-delay cc-why-reveal">
                  for a <em>Brighter Future</em>
                </span>
              </h2>

              <p className="why-campuscoin-description cc-why-reveal">
                CampusCoin isn&apos;t just a tracker —
                it&apos;s your personal finance companion.
                Designed for students, built for real life.
              </p>

              <div className="why-feature-grid">
                <div className="why-feature-item cc-why-reveal">
                  <div className="why-feature-icon"><FaWallet /></div>
                  <div>
                    <h3>Track Your Money</h3>
                    <p>Log income & expenses in seconds. Stay in control of your finances.</p>
                  </div>
                </div>

                <div className="why-feature-item cc-why-reveal">
                  <div className="why-feature-icon"><FaLightbulb /></div>
                  <div>
                    <h3>AI-Powered Insights</h3>
                    <p>Get personalized tips and smart suggestions based on your spending habits.</p>
                  </div>
                </div>

                <div className="why-feature-item cc-why-reveal">
                  <div className="why-feature-icon"><FaChartLine /></div>
                  <div>
                    <h3>Visual Reports</h3>
                    <p>See where your money goes with easy-to-understand charts and summaries.</p>
                  </div>
                </div>

                <div className="why-feature-item cc-why-reveal">
                  <div className="why-feature-icon"><FaShieldAlt /></div>
                  <div>
                    <h3>Secure & Private</h3>
                    <p>Your data is safe with advanced security and privacy measures.</p>
                  </div>
                </div>
              </div>

              <Link to="/features" className="why-campuscoin-button cc-why-reveal">
                <span>Explore Features</span>
                <FaArrowRight />
              </Link>
            </div>

            <div className="why-campuscoin-visual cc-why-reveal">
              <div className="why-visual-blob" aria-hidden="true" />
              <div className="why-visual-ring" aria-hidden="true" />

              <div className="why-main-photo-wrap">
                <img
                  src="/why-campuscoin-student.png"
                  alt="Student managing finances with CampusCoin"
                  className="why-main-photo"
                />
                <div className="why-photo-fade"></div>
              </div>

              <div className="why-overview-card">
                <div className="why-overview-top">
                  <div>
                    <span className="why-blue-dot"><FaChartPie /></span>
                    <strong>Monthly Overview</strong>
                  </div>
                  <span className="why-month-pill">This Month</span>
                </div>

                <div className="why-overview-body">
                  <div className="why-donut">
                    <div className="why-donut-center">
                      <strong>Rs. 1,245</strong>
                      <small>Total Spent</small>
                    </div>
                  </div>

                  <div className="why-chart-legend">
                    <span><i className="legend-food"></i> Food <b>32%</b></span>
                    <span><i className="legend-transport"></i> Transport <b>21%</b></span>
                    <span><i className="legend-hostel"></i> Hostel <b>15%</b></span>
                    <span><i className="legend-study"></i> Study <b>12%</b></span>
                    <span><i className="legend-other"></i> Other <b>20%</b></span>
                  </div>
                </div>
              </div>

              <div className="why-saving-card">
                <div>
                  <span>Your Savings</span>
                  <strong>Rs. 320</strong>
                  <small>+12% this month</small>
                </div>

                <div className="why-saving-chart">
                  <svg viewBox="0 0 100 55" aria-hidden="true">
                    <path
                      d="M4 44 L20 28 L35 36 L52 20 L67 26 L84 8 L96 13"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </div>

              <div className="why-ai-card">
                <div className="why-ai-title">
                  <span><FaLightbulb /></span>
                  <strong>AI Insight</strong>
                </div>
                <p>
                  You spent 20% more on food this month.
                  Consider cooking at hostel to save more!
                </p>
                <FaArrowRight className="why-ai-arrow" />
              </div>

              <div className="why-growth-coin" aria-hidden="true">
                <div className="why-coin-circle"><span>₨</span></div>
                <div className="why-growth-bars">
                  <i></i><i></i><i></i>
                </div>
              </div>
            </div>
          </div>
        </section>


        <section className="student-month-section" id="student-life">
          <div className="student-month-container">
            <div className="student-month-header student-month-reveal student-month-up">
              <div className="student-month-heading">
                <span className="student-month-kicker">STUDENT MONEY, IN REAL LIFE</span>
                <h2>A Month in<em> Student Life.</em></h2>
                <p>
                  From allowance day to everyday expenses,
                  see how student money moves through a typical month.
                </p>
              </div>

              <div className="student-month-controls">
                <button
                  type="button"
                  className="student-month-prev"
                  onClick={() => moveStudentLife("prev")}
                  aria-label="Previous student moment"
                >
                  <FaArrowRight />
                </button>

                <button
                  type="button"
                  className="student-month-next"
                  onClick={() => moveStudentLife("next")}
                  aria-label="Next student moment"
                >
                  <FaArrowRight />
                </button>
              </div>
            </div>

            <div className="student-month-slider-wrap">
              <div className="student-month-slider" ref={studentLifeRef}>
                {studentLifeCards.map((card, index) => (
                  <article
                    key={card.id}
                    className={`
                      student-month-card
                      student-month-reveal
                      student-month-up
                      student-month-delay-${Math.min(index + 1, 4)}
                    `}
                  >
                    <div className="student-month-image">
                      <img src={card.image} alt={card.title} />
                    </div>

                    <div className="student-month-card-shade"></div>

                    <div className="student-month-card-top">
                      <span className="student-month-card-number">
                        {String(index + 1).padStart(2, "0")}
                      </span>

                      <span
                        className={
                          card.positive
                            ? "student-month-type student-month-type-positive"
                            : "student-month-type student-month-type-expense"
                        }
                      >
                        {card.positive ? "INCOME" : "EXPENSE"}
                      </span>
                    </div>

                    <div className="student-month-info">
                      <span className="student-month-title">{card.title}</span>

                      <strong
                        className={
                          card.positive
                            ? "student-month-positive"
                            : "student-month-negative"
                        }
                      >
                        {card.amount}
                      </strong>

                      <div className="student-month-meta">
                        <span>{card.activity}</span>
                        <span>{card.progress}</span>
                      </div>

                      <div className="student-month-progress">
                        <span style={{ width: card.progress }}></span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>


        <section className="landing-smart-section" id="smart-features">
          <div className="landing-smart-container">
            <div className="landing-smart-header landing-smart-reveal landing-smart-up">
              <span className="landing-smart-label">BUILT FOR STUDENT LIFE</span>
              <h2>Smart Features</h2>
              <p>
                Everything you need to understand,
                plan and improve your everyday
                student finances.
              </p>
            </div>

            <div className="landing-smart-layout">
              <div className="landing-smart-column landing-smart-left">
                {[smartFeatures[0], smartFeatures[2]].map((feature, index) => (
                  <button
                    type="button"
                    key={feature.id}
                    className={`
                      landing-smart-card
                      landing-smart-card-${index + 1}
                      ${activeSmartFeature === feature.id ? "active" : ""}
                    `}
                    onClick={() => setActiveSmartFeature(feature.id)}
                  >
                    <div className="landing-smart-card-icon">{feature.icon}</div>
                    <div className="landing-smart-card-content">
                      <span>{feature.category}</span>
                      <h3>{feature.title}</h3>
                      <p>{feature.description}</p>
                    </div>
                  </button>
                ))}
              </div>

              <div className="landing-smart-stage landing-smart-reveal landing-smart-scale">
                <div className="landing-smart-outer">
                  <video
                    ref={smartOuterVideoRef}
                    autoPlay loop muted playsInline
                    className="landing-smart-outer-video"
                    aria-hidden="true"
                  >
                    <source src={SMART_VIDEO} type="video/mp4" />
                  </video>
                  <div className="landing-smart-outer-overlay"></div>
                </div>

                <div className="landing-smart-ring"></div>
                <div className="landing-smart-center-glow"></div>

                <div className="landing-smart-video-circle">
                  <video
                    ref={smartInnerVideoRef}
                    autoPlay loop muted playsInline
                    onTimeUpdate={handleSmartVideoSync}
                    className="landing-smart-video"
                  >
                    <source src={SMART_VIDEO} type="video/mp4" />
                  </video>
                </div>

                <div className="landing-smart-badges">
                  {smartFeatures.map((feature) => (
                    <button
                      type="button"
                      key={feature.id}
                      className={`
                        landing-smart-badge
                        landing-smart-badge-${feature.id}
                        ${activeSmartFeature === feature.id ? "active" : ""}
                      `}
                      onClick={() => setActiveSmartFeature(feature.id)}
                      aria-label={feature.title}
                      title={feature.title}
                    >
                      {feature.icon}
                    </button>
                  ))}
                </div>
              </div>

              <div className="landing-smart-column landing-smart-right">
                {[smartFeatures[1], smartFeatures[3]].map((feature, index) => (
                  <button
                    type="button"
                    key={feature.id}
                    className={`
                      landing-smart-card
                      landing-smart-card-${index + 1}
                      ${activeSmartFeature === feature.id ? "active" : ""}
                    `}
                    onClick={() => setActiveSmartFeature(feature.id)}
                  >
                    <div className="landing-smart-card-icon">{feature.icon}</div>
                    <div className="landing-smart-card-content">
                      <span>{feature.category}</span>
                      <h3>{feature.title}</h3>
                      <p>{feature.description}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="landing-smart-current landing-smart-reveal landing-smart-up">
              <span className="landing-smart-current-dot"></span>
              <span>Currently exploring</span>
              <strong>{smartFeatures[activeSmartFeature].title}</strong>
            </div>
          </div>
        </section>


        <section className="cc-why-section">
          <div className="cc-why-grid">
            <div className="cc-why-left">
              <article className="cc-why-block cc-why-green cc-why-reveal cc-why-from-left">
                <div className="cc-why-icon-box"><FaLightbulb /></div>
                <span className="cc-why-eyebrow">SMART MONEY</span>
                <h3>Spend With<br />Purpose.</h3>
                <p>Understand where your money goes and make smarter everyday choices.</p>
              </article>

              <article className="cc-why-block cc-why-light cc-why-reveal cc-why-from-left cc-why-delay-2">
                <div className="cc-why-icon-box"><FaWallet /></div>
                <span className="cc-why-eyebrow">BUDGETING</span>
                <h3>Stay On<br />Track.</h3>
                <p>Plan your monthly expenses without making student life complicated.</p>
              </article>
            </div>

            <div className="cc-why-image cc-why-reveal cc-why-scale">
              <div className="cc-why-main-photo">
                <img
                  src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=88"
                  alt="Students working together on campus"
                />
                <div className="cc-why-image-shade"></div>
                <div className="cc-why-image-copy">
                  <span>CAMPUS COIN</span>
                  <h3>Better Money.<br />Better Student Life.</h3>
                </div>
              </div>

              <div className="cc-why-second-photo">
                <img
                  src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=900&q=88"
                  alt="Students enjoying campus life"
                />
                <div className="cc-why-second-overlay"></div>
                <div className="cc-why-second-tag">
                  <span></span>
                  MADE FOR STUDENTS
                </div>
              </div>

              <div className="cc-why-photo-note">
                <span>01</span>
                <p>Understand.<br />Plan. Grow.</p>
              </div>
            </div>

            <div className="cc-why-right">
              <div className="cc-why-heading cc-why-reveal cc-why-from-right">
                <span>BUILT FOR STUDENT LIFE</span>
                <h2>
                  WHY
                  <strong>CHOOSE</strong>
                  <em>CAMPUS COIN?</em>
                </h2>
                <p>
                  Simple tools that help students
                  understand, organize and improve
                  their everyday finances.
                </p>
              </div>

              <div className="cc-why-right-bottom">
                <article className="cc-why-mini cc-why-sage cc-why-reveal cc-why-from-bottom">
                  <div className="cc-why-icon-box"><FaChartLine /></div>
                  <span className="cc-why-eyebrow">ORGANIZED</span>
                  <h3>Plan It.<br />Manage It.</h3>
                  <p>Create better routines with simple budgeting tools.</p>
                </article>

                <article className="cc-why-mini cc-why-dark cc-why-reveal cc-why-from-bottom cc-why-delay-2">
                  <div className="cc-why-icon-box"><FaLightbulb /></div>
                  <span className="cc-why-eyebrow">AI INSIGHTS</span>
                  <h3>Smarter<br />Suggestions.</h3>
                  <p>Get useful insights based on your spending habits.</p>
                </article>
              </div>
            </div>
          </div>

          <div className="cc-why-strip cc-why-reveal cc-why-from-bottom">
            <div className="cc-why-strip-item"><FaCoins /><span>One Place</span></div>
            <div className="cc-why-strip-item"><FaShieldAlt /><span>Secure Data</span></div>
            <div className="cc-why-strip-item"><FaPiggyBank /><span>Easy Saving</span></div>
            <div className="cc-why-strip-item"><FaChartLine /><span>Better Habits</span></div>
          </div>
        </section>


        <section className="student-money-section" id="student-money">
          <div className="student-money-overlay"></div>

          <div className="student-money-container">
            <div className="student-money-content cc-why-reveal student-money-left-reveal">
              <div className="student-money-kicker">
                <span className="student-money-kicker-icon"><FaPiggyBank /></span>
                <span>BUILT FOR STUDENTS</span>
              </div>

              <h2 className="student-money-title">
                Smarter Money Habits
                <br />
                <span>for a Brighter Tomorrow</span>
              </h2>

              <p className="student-money-description">
                CampusCoin helps you understand your spending,
                manage everyday expenses and build better financial
                habits without making student life complicated.
              </p>

              <div className="student-money-benefits">
                <div className="student-money-benefit">
                  <div className="student-money-benefit-icon"><FaChartLine /></div>
                  <div>
                    <strong>Stay in Control</strong>
                    <span>Track your spending</span>
                  </div>
                </div>

                <div className="student-money-benefit">
                  <div className="student-money-benefit-icon"><FaPiggyBank /></div>
                  <div>
                    <strong>Achieve Goals</strong>
                    <span>Save for what matters</span>
                  </div>
                </div>

                <div className="student-money-benefit">
                  <div className="student-money-benefit-icon"><FaWallet /></div>
                  <div>
                    <strong>Student Friendly</strong>
                    <span>Simple and easy to use</span>
                  </div>
                </div>
              </div>

              <Link to="/auth" className="student-money-button">
                <span>Start Your Journey</span>
                <FaArrowRight />
              </Link>
            </div>

            <div className="student-money-note-wrap cc-why-reveal student-money-right-reveal">
              <div className="student-money-note">
                <span className="student-money-tape" aria-hidden="true"></span>

                <div className="student-money-note-heading">
                  <span>STUDENT NOTE</span>
                  <h3>A Smarter You<br />Starts Here.</h3>
                  <p>Simple habits today can make student finances easier tomorrow.</p>
                </div>

                <div className="student-money-note-list">
                  <div className="student-money-note-item">
                    <div className="student-money-note-icon"><FaWallet /></div>
                    <div>
                      <strong>Track Expenses</strong>
                      <span>Know where your money goes.</span>
                    </div>
                  </div>

                  <div className="student-money-note-item">
                    <div className="student-money-note-icon"><FaPiggyBank /></div>
                    <div>
                      <strong>Set Saving Goals</strong>
                      <span>Save for the things that matter.</span>
                    </div>
                  </div>

                  <div className="student-money-note-item">
                    <div className="student-money-note-icon"><FaChartLine /></div>
                    <div>
                      <strong>Build Better Habits</strong>
                      <span>Make smarter everyday decisions.</span>
                    </div>
                  </div>

                  <div className="student-money-note-item">
                    <div className="student-money-note-icon"><FaLightbulb /></div>
                    <div>
                      <strong>Learn As You Go</strong>
                      <span>Small changes can make a difference.</span>
                    </div>
                  </div>
                </div>

                <div className="student-money-note-quote">
                  <span>Small Steps.</span>
                  <strong>Big Goals.</strong>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="cc-last-section">
          <div className="cc-last-bg-word">CAMPUSCOIN</div>

          <div className="cc-last-deco cc-last-deco-one"></div>
          <div className="cc-last-deco cc-last-deco-two"></div>

          <div className="cc-last-container">
            <div className="cc-last-content cc-last-reveal">
              <div className="cc-last-kicker">
                <span></span>
                MADE FOR STUDENT BUDGETS
              </div>

              <h2 className="cc-last-title">
                Make your money
                <br />
                <span>last longer</span>
              </h2>

              <p className="cc-last-description">
                Keep track of what you spend, set a monthly budget
                and save a little along the way. CampusCoin keeps
                everything in one place.
              </p>

              <div className="cc-last-toggle">
                <span
                  className={`cc-last-toggle-bg ${
                    moneyMode === "saving" ? "move-right" : ""
                  }`}
                ></span>

                <button
                  type="button"
                  className={moneyMode === "spending" ? "active" : ""}
                  onClick={() => setMoneyMode("spending")}
                >
                  <FaWallet />
                  Spending
                </button>

                <button
                  type="button"
                  className={moneyMode === "saving" ? "active" : ""}
                  onClick={() => setMoneyMode("saving")}
                >
                  <FaPiggyBank />
                  Saving
                </button>
              </div>

              <div
                key={`message-${moneyMode}`}
                className="cc-last-mode-message"
              >
                <span>
                  {moneyMode === "saving" ? "YOUR SAVINGS" : "YOUR SPENDING"}
                </span>

                <strong>
                  {moneyMode === "saving"
                    ? "See how close you are to your goal."
                    : "See where your money went this month."}
                </strong>
              </div>

              <Link to="/register" className="cc-last-cta">
                <span>Create an Account</span>
                <div><FaArrowRight /></div>
              </Link>
            </div>

            <div className="cc-last-visual cc-last-reveal">
              <div className="cc-last-arch-bg"></div>

              <div className="cc-last-orbit"><span></span></div>

              <div className="cc-last-photo">
                <img src="/campus-student.webp" alt="Student using CampusCoin" />
                <div className="cc-last-photo-shade"></div>

                <div className="cc-last-photo-caption">
                  <small>CAMPUSCOIN</small>
                  <strong>Your budget,<br />in one place.</strong>
                </div>
              </div>

              <div
                key={`finance-${moneyMode}`}
                className="cc-last-finance-card"
              >
                <div className="cc-last-finance-top">
                  <div className="cc-last-finance-icon">
                    {moneyMode === "saving" ? <FaPiggyBank /> : <FaWallet />}
                  </div>

                  <div>
                    <small>
                      {moneyMode === "saving"
                        ? "SAVED THIS MONTH"
                        : "LEFT THIS MONTH"}
                    </small>
                    <strong>
                      {moneyMode === "saving" ? "Rs. 6,850" : "Rs. 8,400"}
                    </strong>
                  </div>
                </div>

                <div className="cc-last-card-divider"></div>

                <div className="cc-last-progress-info">
                  <span>
                    {moneyMode === "saving" ? "Savings goal" : "Budget used"}
                  </span>
                  <strong>
                    {moneyMode === "saving" ? "68%" : "72%"}
                  </strong>
                </div>

                <div className="cc-last-progress">
                  <span
                    style={{
                      width: moneyMode === "saving" ? "68%" : "72%",
                    }}
                  ></span>
                </div>
              </div>

              <div className="cc-last-mini-card cc-last-mini-top">
                <div><FaChartLine /></div>
                <span>
                  <small>
                    {moneyMode === "saving" ? "THIS MONTH" : "BUDGET LEFT"}
                  </small>
                  <strong>
                    {moneyMode === "saving" ? "+18% saved" : "28% remaining"}
                  </strong>
                </span>
              </div>

              <div className="cc-last-mini-card cc-last-mini-bottom">
                <div><FaCoins /></div>
                <span>
                  <small>QUICK UPDATE</small>
                  <strong>
                    {moneyMode === "saving"
                      ? "Goal: Rs. 10,000"
                      : "Food: Rs. 3,200"}
                  </strong>
                </span>
              </div>
            </div>
          </div>
        </section>

        <Footer />
      </main>
    </>
  );
}

export default LandingPage;