import { useEffect, useState } from "react";
import {
  FaLightbulb,
  FaThumbtack,
  FaTimes,
  FaRedo,
} from "react-icons/fa";

import api from "../api/axios";
import DashboardSidebar from "../components/DashboardSidebar";
import "../styles/SavingTips.css";

function SavingTips() {
  const [tips, setTips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadTips = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/saving-tips");

      setTips(response.data.tips || []);
    } catch (err) {
      console.error("Saving Tips Error:", err);

      setError(
        "Unable to load saving tips. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTips();
  }, []);

  const togglePin = async (id) => {
    try {
      const response = await api.patch(
        `/saving-tips/${id}/pin`
      );

      const updatedTip = response.data.tip;

      setTips((currentTips) =>
        currentTips
          .map((tip) =>
            tip.id === id ? updatedTip : tip
          )
          .sort((a, b) => {
            if (a.is_pinned !== b.is_pinned) {
              return (
                Number(b.is_pinned) -
                Number(a.is_pinned)
              );
            }

            return b.priority - a.priority;
          })
      );
    } catch (err) {
      console.error("Pin Error:", err);

      setError("Unable to update this tip.");
    }
  };

  const dismissTip = async (id) => {
    try {
      await api.patch(
        `/saving-tips/${id}/dismiss`
      );

      setTips((currentTips) =>
        currentTips.filter(
          (tip) => tip.id !== id
        )
      );
    } catch (err) {
      console.error("Dismiss Error:", err);

      setError("Unable to dismiss this tip.");
    }
  };

  const getPriority = (priority) => {
    if (priority === 3) {
      return {
        label: "High Priority",
        className: "high",
      };
    }

    if (priority === 2) {
      return {
        label: "Medium Priority",
        className: "medium",
      };
    }

    return {
      label: "Smart Tip",
      className: "normal",
    };
  };


  useEffect(() => {
    if (loading) return;

    const elements =
      document.querySelectorAll(
        ".saving-scroll-animate"
      );

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add(
              "is-visible"
            );

            observer.unobserve(
              entry.target
            );
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin:
          "0px 0px -30px 0px",
      }
    );

    elements.forEach((element) => {
      observer.observe(element);
    });

    return () => {
      observer.disconnect();
    };
  }, [loading, tips]);

  return (
    <div className="saving-tips-layout">
      <DashboardSidebar />

      <main className="saving-tips-main">


        <section className="saving-tips-header saving-scroll-animate">
          <div className="saving-tips-heading">
            <span className="saving-tips-eyebrow">
              SMART SAVINGS
            </span>

            <h1>Your Saving Tips</h1>

            <p>
              Personalized suggestions based on your
              spending, budgets and monthly activity.
            </p>
          </div>

          <button
            type="button"
            className="saving-tips-refresh"
            onClick={loadTips}
            disabled={loading}
          >
            <FaRedo />
            <span>Refresh Tips</span>
          </button>
        </section>



        {error && (
          <div className="saving-tips-error">
            {error}
          </div>
        )}



        {loading ? (
          <div className="saving-tips-loading">
            <div className="saving-tips-loader" />

            <p>
              Analyzing your spending...
            </p>
          </div>
        ) : tips.length === 0 ? (



          <div className="saving-tips-empty saving-scroll-animate">
            <div className="saving-tips-empty-icon">
              <FaLightbulb />
            </div>

            <span className="saving-empty-eyebrow">
              SMART SAVINGS
            </span>

            <h2>You're all caught up</h2>

            <p>
              No active saving tips right now.
              Keep tracking your transactions and
              budgets to receive personalized
              suggestions.
            </p>

            <button
              type="button"
              onClick={loadTips}
            >
              Check Again
            </button>
          </div>
        ) : (
          <>



            <div className="saving-tips-summary saving-scroll-animate">

              <div className="saving-summary-card">
                <div className="saving-summary-icon">
                  <FaLightbulb />
                </div>

                <div>
                  <strong>
                    {tips.length}
                  </strong>

                  <span>
                    Active Tips
                  </span>
                </div>
              </div>

              <div className="saving-summary-card">
                <div className="saving-summary-icon pinned">
                  <FaThumbtack />
                </div>

                <div>
                  <strong>
                    {
                      tips.filter(
                        (tip) => tip.is_pinned
                      ).length
                    }
                  </strong>

                  <span>
                    Pinned
                  </span>
                </div>
              </div>

              <div className="saving-summary-card">
                <div className="saving-summary-icon priority">
                  !
                </div>

                <div>
                  <strong>
                    {
                      tips.filter(
                        (tip) =>
                          tip.priority === 3
                      ).length
                    }
                  </strong>

                  <span>
                    High Priority
                  </span>
                </div>
              </div>
            </div>


            <section className="saving-tips-grid">
              {tips.map((tip, index) => {
                const priority =
                  getPriority(tip.priority);

                return (
                  <article
                    className={`saving-tip-card saving-scroll-animate ${
                      tip.is_pinned
                        ? "pinned"
                        : ""
                    }`}
                    style={{
                      "--saving-delay":
                        `${index * 70}ms`,
                    }}
                    key={tip.id}
                  >
                    <div className="saving-tip-top">
                      <div
                        className={`saving-tip-icon ${priority.className}`}
                      >
                        <FaLightbulb />
                      </div>

                      <div className="saving-tip-actions">
                        <button
                          type="button"
                          className={
                            tip.is_pinned
                              ? "pin active"
                              : "pin"
                          }
                          onClick={() =>
                            togglePin(tip.id)
                          }
                          title={
                            tip.is_pinned
                              ? "Unpin tip"
                              : "Pin tip"
                          }
                          aria-label={
                            tip.is_pinned
                              ? "Unpin tip"
                              : "Pin tip"
                          }
                        >
                          <FaThumbtack />
                        </button>

                        <button
                          type="button"
                          className="dismiss"
                          onClick={() =>
                            dismissTip(tip.id)
                          }
                          title="Dismiss tip"
                          aria-label="Dismiss tip"
                        >
                          <FaTimes />
                        </button>
                      </div>
                    </div>

                    <div className="saving-tip-badges">
                      <span
                        className={`saving-tip-priority ${priority.className}`}
                      >
                        {priority.label}
                      </span>

                      {tip.is_pinned && (
                        <span className="saving-tip-pinned">
                          <FaThumbtack />
                          Pinned
                        </span>
                      )}
                    </div>

                    <h2>
                      {tip.title}
                    </h2>

                    <p>
                      {tip.message}
                    </p>

                    {tip.category?.name && (
                      <div className="saving-tip-category">
                        <span>
                          Category
                        </span>

                        <strong>
                          {tip.category.name}
                        </strong>
                      </div>
                    )}
                  </article>
                );
              })}
            </section>
          </>
        )}
      </main>
    </div>
  );
}

export default SavingTips;