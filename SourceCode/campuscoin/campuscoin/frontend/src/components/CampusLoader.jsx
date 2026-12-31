import React, { useEffect, useState } from "react";
import "./CampusLoader.css";

function CampusLoader({
  text = "Building smarter money habits...",
}) {

  const getCurrentTheme = () => {
    const htmlTheme =
      document.documentElement.getAttribute("data-theme");

    if (htmlTheme === "dark" || htmlTheme === "light") {
      return htmlTheme;
    }

    const savedTheme =
      localStorage.getItem("campuscoin-theme");

    if (savedTheme === "dark" || savedTheme === "light") {
      return savedTheme;
    }

    return "light";
  };

  const [theme, setTheme] = useState(getCurrentTheme);

  useEffect(() => {

    const syncTheme = () => {
      const currentTheme = getCurrentTheme();

      setTheme(currentTheme);
    };

    syncTheme();
    const observer = new MutationObserver(() => {
      syncTheme();
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    window.addEventListener("storage", syncTheme);

    return () => {
      observer.disconnect();
      window.removeEventListener("storage", syncTheme);
    };

  }, []);

  return (
    <div
      className="campus-loader-screen"
      data-theme={theme}
      data-loader-theme={theme}
    >


      <div className="campus-loader-background">

        <div className="campus-loader-grid"></div>

        <span className="campus-bg-orb campus-bg-orb-one"></span>
        <span className="campus-bg-orb campus-bg-orb-two"></span>

        <span className="campus-bg-line campus-bg-line-one"></span>
        <span className="campus-bg-line campus-bg-line-two"></span>

      </div>


      <div className="campus-loader-content">


        <div className="campus-finance-scene">

          <div className="campus-orbit campus-orbit-outer">
            <span className="orbit-light orbit-light-one"></span>
          </div>

          <div className="campus-orbit campus-orbit-middle">
            <span className="orbit-light orbit-light-two"></span>
          </div>

          <div className="campus-orbit campus-orbit-inner"></div>


      
          <div className="finance-orbit-item finance-money">

            <div className="finance-mini-card">
              <span>$</span>
            </div>

          </div>

          <div className="finance-orbit-item finance-chart">

            <div className="finance-mini-card chart-card">

              <span className="chart-bar bar-one"></span>
              <span className="chart-bar bar-two"></span>
              <span className="chart-bar bar-three"></span>

            </div>

          </div>

          <div className="finance-orbit-item finance-wallet">

            <div className="finance-mini-card wallet-card">

              <span className="wallet-line"></span>
              <span className="wallet-dot"></span>

            </div>

          </div>

          <div className="campus-loader-coin-scene">

            <div className="campus-loader-coin-3d">

              <div className="coin-face coin-front">

                <div className="coin-inner-ring">

                  <span className="coin-main-letter">
                    C
                  </span>

                  <small>CAMPUS</small>

                </div>

              </div>


              <div className="coin-face coin-back">

                <div className="coin-inner-ring">

                  <span className="coin-main-letter">
                    C
                  </span>

                  <small>COIN</small>

                </div>

              </div>


              <div className="coin-edge"></div>

            </div>


            <div className="coin-ground-shadow"></div>

          </div>

        </div>


        <div className="campus-loader-brand">

          <h1>
            CAMPUS<span>COIN</span>
          </h1>


          <div className="campus-loader-tagline">

            <span className="tagline-line"></span>

            <p>{text}</p>

            <span className="tagline-line"></span>

          </div>

        </div>



        <div className="campus-loader-progress">

          <div className="campus-loader-progress-glow"></div>

          <div className="campus-loader-progress-fill"></div>

        </div>



        <div className="campus-loader-status">

          <span className="status-dot"></span>

          <span>
            SMARTER STUDENT FINANCE
          </span>

        </div>

      </div>

    </div>
  );
}

export default CampusLoader;