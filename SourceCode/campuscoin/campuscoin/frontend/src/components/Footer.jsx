import React, { useEffect } from "react";
import { Link } from "react-router-dom";

import {
  FaInstagram,
  FaLinkedinIn,
  FaYoutube,
  FaGithub,
  FaArrowUp,
} from "react-icons/fa";

import "./Footer.css";

const Footer = () => {
  useEffect(() => {
    const elements =
      document.querySelectorAll(".footer-reveal");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("footer-visible");
          } else {
            entry.target.classList.remove("footer-visible");
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: "0px 0px -20px 0px",
      }
    );

    elements.forEach((element) =>
      observer.observe(element)
    );

    return () => observer.disconnect();
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <footer className="campus-footer">

      <div
        className="footer-waves footer-reveal footer-wave-reveal"
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 1440 150"
          preserveAspectRatio="none"
          className="footer-wave-svg"
        >
          <defs>
            <linearGradient
              id="waveBackGlass"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop
                offset="0%"
                stopColor="#8caf98"
                stopOpacity="0.62"
              />
              <stop
                offset="50%"
                stopColor="#6f927e"
                stopOpacity="0.78"
              />
              <stop
                offset="100%"
                stopColor="#4f7866"
                stopOpacity="0.68"
              />
            </linearGradient>

            <linearGradient
              id="waveMiddleGlass"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop
                offset="0%"
                stopColor="#34715d"
                stopOpacity="0.82"
              />
              <stop
                offset="50%"
                stopColor="#18513f"
                stopOpacity="0.9"
              />
              <stop
                offset="100%"
                stopColor="#0f4133"
                stopOpacity="0.86"
              />
            </linearGradient>

            <linearGradient
              id="waveFrontGlass"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop
                offset="0%"
                stopColor="#0c3a2e"
              />
              <stop
                offset="50%"
                stopColor="#062a22"
              />
              <stop
                offset="100%"
                stopColor="#041f1a"
              />
            </linearGradient>

            <filter
              id="waveSoftGlow"
              x="-10%"
              y="-30%"
              width="120%"
              height="160%"
            >
              <feGaussianBlur
                stdDeviation="1.2"
                result="blur"
              />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <path
            className="footer-wave-back"
            d="
              M0,70
              C120,25 210,30 315,68
              C430,110 510,30 650,42
              C770,52 825,95 950,70
              C1080,42 1150,20 1260,38
              C1340,50 1395,70 1440,74
              L1440,150 L0,150 Z
            "
          />

          <path
            className="footer-wave-middle"
            d="
              M0,95
              C90,140 170,52 300,68
              C420,82 485,135 610,118
              C735,100 790,38 910,65
              C1030,92 1090,130 1205,96
              C1310,65 1380,75 1440,92
              L1440,150 L0,150 Z
            "
          />

          <path
            className="footer-wave-front"
            d="
              M0,122
              C120,78 215,100 330,123
              C455,148 520,104 650,121
              C760,138 820,75 940,92
              C1070,110 1110,145 1230,118
              C1330,95 1390,110 1440,125
              L1440,150 L0,150 Z
            "
          />
        </svg>
      </div>

      <div className="footer-main">

        <div className="footer-container">

          <div className="footer-brand footer-reveal footer-from-left">

            <Link
              to="/"
              className="footer-navbar-logo"
              aria-label="Campus Coin Home"
            >
              <div className="footer-logo-title">

                <span>CAMPUS C</span>

                <span
                  className="footer-coin-o"
                  aria-hidden="true"
                >
                  <span className="footer-coin-inner-dot"></span>
                  <span className="footer-coin-shine"></span>
                </span>

                <span>IN</span>

              </div>

              <div className="footer-logo-tagline">
                PLAN TODAY

                <span className="footer-tagline-dot">
                  •
                </span>

                FREEDOM TOMORROW
              </div>
            </Link>

            <p className="footer-brand-text">
              Smart Spending. Student Style.
            </p>

            <div className="footer-socials">

              <a href="#" aria-label="Instagram">
                <FaInstagram />
              </a>

              <a href="#" aria-label="LinkedIn">
                <FaLinkedinIn />
              </a>

              <a href="#" aria-label="YouTube">
                <FaYoutube />
              </a>

              <a href="#" aria-label="GitHub">
                <FaGithub />
              </a>

            </div>

          </div>

          <div className="footer-column footer-reveal footer-delay-one">

            <h4>Quick Links</h4>

            <Link to="/">Home</Link>
            <Link to="/aboutus">About Us</Link>
            <Link to="/features">Features</Link>
            <Link to="/how-it-works">How It Works</Link>
            <Link to="/contactus">Contact Us</Link>
            <Link to="/savingtipspages">Saving Tips</Link>

          </div>

          <div className="footer-column footer-reveal footer-delay-two">

            <h4>Support</h4>

            <Link to="/feedback">
              Feedback
            </Link>

            <Link to="/sitemap">
              Site Map
            </Link>

            <Link to="/privacy">
              Privacy Policy
            </Link>

            <Link to="/terms">
              Terms & Conditions
            </Link>

          </div>

          <div className="footer-newsletter footer-reveal footer-from-right">

            <h4>Stay Updated</h4>

            <p>
              Get tips, feature updates and campus
              finance insights.
            </p>

            <form
              className="footer-email-box"
              onSubmit={(e) => e.preventDefault()}
            >
              <input
                type="email"
                placeholder="Enter your email"
                aria-label="Enter your email"
              />

              <button type="submit">
                Subscribe
              </button>
            </form>

          </div>

        </div>

        <div className="footer-bottom footer-reveal">

          <p>
            © {new Date().getFullYear()} Campus Coin.
            All rights reserved.
          </p>

          <div className="footer-bottom-links">

            <span>Built for Students</span>

            <i></i>

            <span>Track</span>
            <b>•</b>
            <span>Learn</span>
            <b>•</b>
            <span>Grow</span>

          </div>

        </div>

        <button
          type="button"
          className="footer-back-top"
          onClick={scrollToTop}
          aria-label="Back to top"
        >
          <FaArrowUp />
        </button>

      </div>

    </footer>
  );
};

export default Footer;