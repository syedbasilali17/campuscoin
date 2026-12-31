import React, { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import {
  FiSun,
  FiMoon,
  FiMenu,
  FiX,
  FiArrowUpRight,
} from "react-icons/fi";

import "./Navbar.css";

const navItems = [
  { name: "Home", path: "/" },
  { name: "Features", path: "/features" },
  { name: "How It Works", path: "/how-it-works" },
  { name: "Contact Us", path: "/contactus" },
  { name: "Saving Tips", path: "/savingtipspages" },
  { name: "About Us", path: "/aboutus" },
];

const Navbar = () => {
  const location = useLocation();

  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const [darkMode, setDarkMode] = useState(() => {
    const savedTheme = localStorage.getItem("campuscoin-theme");

    if (savedTheme) {
      return savedTheme === "dark";
    }

    return false;
  });

  const themeButtonRef = useRef(null);

 

  useEffect(() => {
    const theme = darkMode ? "dark" : "light";

    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("campuscoin-theme", theme);
  }, [darkMode]);

 

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

 

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

 

  useEffect(() => {
    if (menuOpen) {
      document.body.classList.add("menu-open");
    } else {
      document.body.classList.remove("menu-open");
    }

    return () => {
      document.body.classList.remove("menu-open");
    };
  }, [menuOpen]);



  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, []);


  const handleThemeToggle = () => {
    const nextDarkMode = !darkMode;

    const button = themeButtonRef.current;

    if (!button) {
      setDarkMode(nextDarkMode);
      return;
    }

    const rect = button.getBoundingClientRect();

    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;

    const reveal = document.createElement("div");

    reveal.className = `theme-reveal ${
      nextDarkMode ? "reveal-dark" : "reveal-light"
    }`;

    reveal.style.setProperty("--reveal-x", `${x}px`);
    reveal.style.setProperty("--reveal-y", `${y}px`);

    document.body.appendChild(reveal);

    requestAnimationFrame(() => {
      reveal.classList.add("theme-reveal-active");
    });

    setTimeout(() => {
      setDarkMode(nextDarkMode);
    }, 250);

    setTimeout(() => {
      reveal.remove();
    }, 750);
  };

  const closeMenu = () => {
    setMenuOpen(false);
  };

  return (
    <>
      <header
        className={`navbar ${
          scrolled ? "navbar-scrolled" : ""
        }`}
      >
        <div className="navbar-container">

  

          <Link
            to="/"
            className="navbar-logo navbar-enter-logo"
            onClick={closeMenu}
            aria-label="Campus Coin Home"
          >
            <div className="logo-title">
              <span>CAMPUS C</span>

              <span className="coin-o" aria-hidden="true">
                <span className="coin-inner-dot"></span>
                <span className="coin-shine"></span>
              </span>

              <span>IN</span>
            </div>

            <div className="logo-tagline">
              PLAN TODAY
              <span className="tagline-dot">•</span>
              FREEDOM TOMORROW
            </div>
          </Link>


          <nav
            className="desktop-nav"
            aria-label="Main navigation"
          >
            {navItems.map((item, index) => (
              <NavLink
                key={item.name}
                to={item.path}
                end={item.path === "/"}
                className={({ isActive }) =>
                  `nav-link nav-enter ${
                    isActive ? "active" : ""
                  }`
                }
                style={{
                  "--nav-delay": `${150 + index * 70}ms`,
                }}
              >
                <span>{item.name}</span>
              </NavLink>
            ))}
          </nav>

        

          <div className="navbar-actions navbar-enter-actions">

            

            <button
              ref={themeButtonRef}
              type="button"
              className={`theme-toggle ${
                darkMode ? "theme-toggle-dark" : ""
              }`}
              onClick={handleThemeToggle}
              aria-label={
                darkMode
                  ? "Switch to light mode"
                  : "Switch to dark mode"
              }
              title={
                darkMode
                  ? "Switch to Light Mode"
                  : "Switch to Dark Mode"
              }
            >
              <span className="theme-toggle-track">

                <span className="theme-sun-bg">
                  <FiSun />
                </span>

                <span className="theme-moon-bg">
                  <FiMoon />
                </span>

                <span className="theme-toggle-circle">
                  {darkMode ? <FiMoon /> : <FiSun />}
                </span>

              </span>
            </button>


            <Link
              to="/Auth"
              className="get-started-btn"
            >
              <span className="cta-shimmer"></span>

              <span className="cta-text">
                Get Started
              </span>

              <FiArrowUpRight className="cta-arrow" />
            </Link>

            <button
              type="button"
              className={`hamburger ${
                menuOpen ? "hamburger-active" : ""
              }`}
              onClick={() =>
                setMenuOpen((prev) => !prev)
              }
              aria-label={
                menuOpen
                  ? "Close navigation menu"
                  : "Open navigation menu"
              }
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
            >
              <span className="hamburger-line line-one"></span>
              <span className="hamburger-line line-two"></span>
              <span className="hamburger-line line-three"></span>
            </button>

          </div>
        </div>
      </header>


      <button
        type="button"
        aria-label="Close menu"
        className={`mobile-menu-overlay ${
          menuOpen ? "overlay-visible" : ""
        }`}
        onClick={closeMenu}
      />

     

      <aside
        id="mobile-navigation"
        className={`mobile-navigation ${
          menuOpen ? "mobile-navigation-open" : ""
        }`}
        aria-hidden={!menuOpen}
      >
  

        <div className="mobile-menu-decoration decoration-one"></div>
        <div className="mobile-menu-decoration decoration-two"></div>

        <div className="mobile-nav-content">

          <div className="mobile-nav-label">
            Navigation
          </div>

          <nav className="mobile-nav-links">
            {navItems.map((item, index) => (
              <NavLink
                key={item.name}
                to={item.path}
                end={item.path === "/"}
                onClick={closeMenu}
                className={({ isActive }) =>
                  `mobile-nav-link ${
                    isActive
                      ? "mobile-link-active"
                      : ""
                  }`
                }
                style={{
                  "--mobile-delay": `${
                    80 + index * 60
                  }ms`,
                }}
              >
                <span className="mobile-link-number">
                  0{index + 1}
                </span>

                <span className="mobile-link-name">
                  {item.name}
                </span>

                <span className="mobile-link-arrow">
                  <FiArrowUpRight />
                </span>
              </NavLink>
            ))}
          </nav>

  

          <div className="mobile-nav-actions">
            <Link
              to="/Auth"
              onClick={closeMenu}
              className="mobile-start-btn"
            >
              <span>Get Started</span>
              <FiArrowUpRight />
            </Link>
          </div>

          <div className="mobile-nav-footer">
            <span>Campus Coin</span>
            <span className="mobile-footer-line"></span>
            <span>Smart Spending. Student Style.</span>
          </div>

        </div>
      </aside>
    </>
  );
};

export default Navbar;