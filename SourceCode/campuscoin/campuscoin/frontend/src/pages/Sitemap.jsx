import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import {
  FaArrowRight,
  FaHome,
  FaLayerGroup,
  FaRoute,
  FaEnvelope,
  FaPiggyBank,
  FaInfoCircle,
  FaCommentDots,
  FaFileContract,
  FaShieldAlt,
  FaSignInAlt,
  FaUserPlus,
  FaUserGraduate,
  FaTachometerAlt,
  FaExchangeAlt,
  FaTags,
  FaWallet,
  FaChartPie,
  FaRobot,
  FaBookmark,
  FaUserCircle,
  FaUsersCog,
  FaBullhorn,
  FaChartLine,
  FaGlobe,
  FaLock,
  FaSitemap,
} from "react-icons/fa";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "../styles/Sitemap.css";

const VIDEO_PATH =
  "/Dollar_bill_tracking_student_budget_20260924113559.mp4";

const publicPages = [
  {
    icon: FaHome,
    title: "Home",
    text: "CampusCoin Landing Page",
    path: "/",
  },
  {
    icon: FaLayerGroup,
    title: "Features",
    text: "Explore Platform Features",
    path: "/features",
  },
  {
    icon: FaRoute,
    title: "How It Works",
    text: "Understand The Process",
    path: "/how-it-works",
  },
  {
    icon: FaEnvelope,
    title: "Contact Us",
    text: "Contact & Support",
    path: "/contactus",
  },
  {
    icon: FaPiggyBank,
    title: "Saving Tips",
    text: "Student Financial Tips",
    path: "/savingtipspages",
  },
  {
    icon: FaInfoCircle,
    title: "About Us",
    text: "About CampusCoin",
    path: "/aboutus",
  },
  {
    icon: FaCommentDots,
    title: "Feedback",
    text: "Share Your Experience",
    path: "/feedback",
  },
  {
    icon: FaFileContract,
    title: "Terms",
    text: "Terms & Conditions",
    path: "/terms",
  },
  {
    icon: FaShieldAlt,
    title: "Privacy",
    text: "Privacy Policy",
    path: "/privacy",
  },
  {
    icon: FaSitemap,
    title: "Site Map",
    text: "Website Structure",
    path: "/sitemap",
  },
];

const authPages = [
  {
    icon: FaSignInAlt,
    title: "Student Login",
    text: "Secure Student Access",
    path: "/auth",
  },
  {
    icon: FaUserPlus,
    title: "Student Register",
    text: "Create Student Account",
    path: "/auth",
  },
  {
    icon: FaLock,
    title: "Admin Login",
    text: "Secure Admin Access",
    path: "/admin/login",
  },
];

const studentPages = [
  {
    icon: FaTachometerAlt,
    title: "Dashboard",
    text: "Financial Overview",
    path: "/student/dashboard",
  },
  {
    icon: FaExchangeAlt,
    title: "Transactions",
    text: "Income & Expense Records",
    path: "/transactions",
  },
  {
    icon: FaTags,
    title: "Manage Categories",
    text: "Organize Transactions",
    path: "/manage-categories",
  },
  {
    icon: FaWallet,
    title: "Budgets",
    text: "Set & Track Budgets",
    path: "/budgets",
  },
  {
    icon: FaChartPie,
    title: "Reports",
    text: "Financial Reports & Charts",
    path: "/reports",
  },
  {
    icon: FaRobot,
    title: "AI Insights",
    text: "Smart Financial Insights",
    path: "/insights",
  },
  {
    icon: FaBookmark,
    title: "Bookmarks",
    text: "Saved Financial Content",
    path: "/bookmarks",
  },
  {
    icon: FaPiggyBank,
    title: "Saving Tips",
    text: "Smart Saving Guidance",
    path: "/saving-tips",
  },
  {
    icon: FaUserCircle,
    title: "Profile",
    text: "Account & Profile Settings",
    path: "/profile",
  },
];

const adminPages = [
  {
    icon: FaTachometerAlt,
    title: "Dashboard",
    text: "Admin Overview",
    path: "/admin/dashboard",
  },
  {
    icon: FaUsersCog,
    title: "Manage Users",
    text: "Registered Users",
    path: "/admin/users",
  },
  {
    icon: FaTags,
    title: "Categories",
    text: "Manage Default Categories",
    path: "/admin/categories",
  },
  {
    icon: FaBullhorn,
    title: "Announcements",
    text: "Manage Announcements",
    path: "/admin/announcements",
  },
  {
    icon: FaChartLine,
    title: "Statistics",
    text: "Platform Analytics",
    path: "/admin/statistics",
  },
];

function SiteMap() {
  useEffect(() => {
    const elements =
      document.querySelectorAll(".sitemap-reveal");

    if (!("IntersectionObserver" in window)) {
      elements.forEach((element) => {
        element.classList.add("sitemap-visible");
      });

      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add(
              "sitemap-visible"
            );
          } else {
            entry.target.classList.remove(
              "sitemap-visible"
            );
          }
        });
      },
      {
        threshold: 0.08,
        rootMargin: "-20px 0px -20px 0px",
      }
    );

    elements.forEach((element) => {
      observer.observe(element);
    });

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    if (
      window.matchMedia("(hover: none)").matches
    ) {
      return;
    }

    if (
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
    ) {
      return;
    }

    const hero = document.querySelector(
      ".sitemap-cinematic-hero"
    );

    const cursor =
      hero?.querySelector(".sitemap-cursor");

    const dot =
      hero?.querySelector(".sitemap-cursor-dot");

    const ring =
      hero?.querySelector(".sitemap-cursor-ring");

    if (!hero || !cursor || !dot || !ring) {
      return;
    }

    let mouseX = 0;
    let mouseY = 0;
    let ringX = 0;
    let ringY = 0;
    let rafId = null;

    const onEnter = () => {
      cursor.classList.add(
        "sitemap-cursor-visible"
      );
    };

    const onLeave = () => {
      cursor.classList.remove(
        "sitemap-cursor-visible"
      );
    };

    const animateRing = () => {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;

      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;

      if (
        Math.abs(mouseX - ringX) > 0.5 ||
        Math.abs(mouseY - ringY) > 0.5
      ) {
        rafId =
          requestAnimationFrame(animateRing);
      } else {
        rafId = null;
      }
    };

    const onMove = (event) => {
      const rect =
        hero.getBoundingClientRect();

      mouseX = event.clientX - rect.left;
      mouseY = event.clientY - rect.top;

      dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;

      if (!rafId) {
        animateRing();
      }
    };

    const onClick = () => {
      const ripple =
        document.createElement("span");

      ripple.className =
        "sitemap-cursor-ripple";

      ripple.style.left = `${mouseX}px`;
      ripple.style.top = `${mouseY}px`;

      cursor.appendChild(ripple);

      setTimeout(() => {
        ripple.remove();
      }, 800);
    };

    const onHoverEnter = () => {
      cursor.classList.add(
        "sitemap-cursor-hover"
      );
    };

    const onHoverLeave = () => {
      cursor.classList.remove(
        "sitemap-cursor-hover"
      );
    };

    hero.addEventListener(
      "mouseenter",
      onEnter
    );

    hero.addEventListener(
      "mouseleave",
      onLeave
    );

    hero.addEventListener(
      "mousemove",
      onMove
    );

    hero.addEventListener(
      "click",
      onClick
    );

    const interactiveElements =
      hero.querySelectorAll(
        "a, button, [data-cursor-hover]"
      );

    interactiveElements.forEach((element) => {
      element.addEventListener(
        "mouseenter",
        onHoverEnter
      );

      element.addEventListener(
        "mouseleave",
        onHoverLeave
      );
    });

    return () => {
      hero.removeEventListener(
        "mouseenter",
        onEnter
      );

      hero.removeEventListener(
        "mouseleave",
        onLeave
      );

      hero.removeEventListener(
        "mousemove",
        onMove
      );

      hero.removeEventListener(
        "click",
        onClick
      );

      interactiveElements.forEach(
        (element) => {
          element.removeEventListener(
            "mouseenter",
            onHoverEnter
          );

          element.removeEventListener(
            "mouseleave",
            onHoverLeave
          );
        }
      );

      if (rafId) {
        cancelAnimationFrame(rafId);
      }
    };
  }, []);

  const renderItems = (items) => {
    return items.map((item, index) => {
      const Icon = item.icon;

      return (
        <Link
          to={item.path}
          className="flow-item"
          key={`${item.title}-${index}`}
        >
          <span className="flow-item-icon">
            <Icon />
          </span>

          <span className="flow-item-copy">
            <strong>{item.title}</strong>
            <small>{item.text}</small>
          </span>

          <FaArrowRight className="flow-item-arrow" />
        </Link>
      );
    });
  };

  return (
    <>
      <Navbar />

      <main className="sitemap-page">
        <section className="sitemap-cinematic-hero">
          <div
            className="sitemap-cursor"
            aria-hidden="true"
          >
            <div className="sitemap-cursor-ring" />

            <div className="sitemap-cursor-dot">
              ₨
            </div>
          </div>

          <video
            className="sitemap-hero-video"
            src={VIDEO_PATH}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            aria-hidden="true"
          />

          <div className="sitemap-hero-overlay" />
          <div className="sitemap-hero-vignette" />
          <div className="sitemap-hero-grid" />

          <div className="sitemap-hero-glow sitemap-glow-one" />
          <div className="sitemap-hero-glow sitemap-glow-two" />

          <div className="sitemap-hero-container">
            <div className="sitemap-hero-copy">
              <div className="sitemap-hero-kicker">
                <span />
                CAMPUSCOIN · SITE MAP
              </div>

              <h1>
                <span className="sitemap-word">
                  Find your way.
                </span>

                <span className="sitemap-word sitemap-word-2">
                  Explore every
                </span>

                <em className="sitemap-word sitemap-word-3">
                  CampusCoin space.
                </em>
              </h1>

              <p>
                From public pages to student
                tools and secure account areas —
                everything in one clear path.
              </p>

              <a
                href="#campuscoin-map"
                className="sitemap-hero-cta"
              >
                <span>Explore Site Map</span>
                <FaArrowRight />
              </a>
            </div>
          </div>

          <div className="sitemap-hero-bottom">
            <span>CAMPUSCOIN</span>
            <div />
            <span>PUBLIC WEBSITE</span>
            <i />
            <span>STUDENT PORTAL</span>
            <i />
            <span>ADMIN PORTAL</span>
          </div>
        </section>

        <section
          className="campus-flow-section"
          id="campuscoin-map"
        >
          <div className="flow-bg-grid" />
          <span className="flow-orb flow-orb-one" />
          <span className="flow-orb flow-orb-two" />

          <div className="campus-flow-container">
            <header className="flow-heading sitemap-reveal">
              <span className="flow-heading-label">
                <FaSitemap />
                COMPLETE WEBSITE STRUCTURE
              </span>

              <h2>Site Map</h2>

              <p>
                Navigate every CampusCoin area
                through one connected structure,
                from public information to secure
                student and admin workspaces.
              </p>
            </header>

            <div className="flow-root sitemap-reveal">
              <Link
                to="/"
                className="flow-root-card"
              >
                <span className="flow-root-icon">
                  <FaHome />
                </span>

                <span className="flow-root-copy">
                  <strong>Home</strong>
                  <small>
                    CampusCoin Landing Page
                  </small>
                </span>

                <FaArrowRight />
              </Link>
            </div>

            <div className="flow-trunk">
              <span />
            </div>

            <div className="flow-desktop-connector">
              <span className="connector-horizontal" />
              <span className="connector-drop connector-drop-1" />
              <span className="connector-drop connector-drop-2" />
              <span className="connector-drop connector-drop-3" />
              <span className="connector-drop connector-drop-4" />
            </div>

            <div className="flow-columns">
              <article className="flow-column sitemap-reveal">
                <div className="flow-column-head">
                  <div className="flow-head-icon">
                    <FaGlobe />
                  </div>

                  <div className="flow-head-copy">
                    <h3>Public Website</h3>
                    <p>Accessible to Everyone</p>
                  </div>

                  <span className="flow-count">
                    {String(
                      publicPages.length
                    ).padStart(2, "0")}
                  </span>
                </div>

                <div className="flow-list">
                  {renderItems(publicPages)}
                </div>
              </article>

              <article className="flow-column sitemap-reveal">
                <div className="flow-column-head">
                  <div className="flow-head-icon">
                    <FaLock />
                  </div>

                  <div className="flow-head-copy">
                    <h3>Authentication</h3>
                    <p>Secure Account Access</p>
                  </div>

                  <span className="flow-count">
                    {String(
                      authPages.length
                    ).padStart(2, "0")}
                  </span>
                </div>

                <div className="flow-list">
                  {renderItems(authPages)}
                </div>

                <div className="auth-flow-note">
                  <span>LOGIN</span>
                  <i />
                  <span>ROLE CHECK</span>
                  <i />
                  <span>DASHBOARD</span>
                </div>
              </article>

              <article className="flow-column sitemap-reveal">
                <div className="flow-column-head">
                  <div className="flow-head-icon">
                    <FaUserGraduate />
                  </div>

                  <div className="flow-head-copy">
                    <h3>Student Dashboard</h3>
                    <p>Protected Student Area</p>
                  </div>

                  <span className="flow-count">
                    {String(
                      studentPages.length
                    ).padStart(2, "0")}
                  </span>
                </div>

                <div className="flow-list">
                  {renderItems(studentPages)}
                </div>
              </article>

              <article className="flow-column sitemap-reveal">
                <div className="flow-column-head">
                  <div className="flow-head-icon">
                    <FaShieldAlt />
                  </div>

                  <div className="flow-head-copy">
                    <h3>Admin Panel</h3>
                    <p>Protected Admin Area</p>
                  </div>

                  <span className="flow-count">
                    {String(
                      adminPages.length
                    ).padStart(2, "0")}
                  </span>
                </div>

                <div className="flow-list">
                  {renderItems(adminPages)}
                </div>
              </article>
            </div>

            <div className="flow-summary sitemap-reveal">
              <div className="flow-summary-item">
                <span className="flow-summary-icon">
                  <FaRoute />
                </span>

                <div>
                  <strong>
                    Simple Navigation
                  </strong>
                  <small>
                    Explore · Access · Manage
                  </small>
                </div>
              </div>

              <span className="flow-summary-divider" />

              <div className="flow-summary-item">
                <span className="flow-summary-icon">
                  <FaPiggyBank />
                </span>

                <div>
                  <strong>
                    Student Finance
                  </strong>
                  <small>
                    Track · Budget · Save · Grow
                  </small>
                </div>
              </div>

              <span className="flow-summary-divider" />

              <div className="flow-summary-item">
                <span className="flow-summary-icon">
                  <FaShieldAlt />
                </span>

                <div>
                  <strong>
                    Role Based Access
                  </strong>
                  <small>
                    Student & Admin Workspaces
                  </small>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}

export default SiteMap;