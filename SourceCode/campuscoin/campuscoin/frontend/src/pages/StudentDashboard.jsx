import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  FaWallet,
  FaArrowUp,
  FaArrowDown,
  FaCoins,
  FaTrophy,
  FaBullhorn,
  FaLightbulb,
} from "react-icons/fa";

import api from "../api/axios";
import CampusLoader from "../components/CampusLoader";
import DashboardSidebar from "../components/DashboardSidebar";
import "../styles/Dashboard.css";

function StudentDashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);

  const [dashboard, setDashboard] = useState({
    total_income: 0,
    total_expenses: 0,
    balance: 0,
    top_category: null,
    recent_transactions: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [announcements, setAnnouncements] = useState([]);
  const [savingTips, setSavingTips] = useState([]);
  const [communicationLoading, setCommunicationLoading] =
    useState(true);



  useEffect(() => {
    const storedUser = localStorage.getItem("user");

    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);


  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);

        const response = await api.get("/dashboard");

        setDashboard(response.data.dashboard);

        setError("");
      } catch (error) {
        console.error("Dashboard Error:", error);

        setError(
          error.response?.data?.message ||
            "Could not load dashboard data."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  useEffect(() => {
    const fetchCommunication = async () => {
      try {
        setCommunicationLoading(true);

        const response = await api.get(
          "/student/announcements"
        );

        setAnnouncements(
          response.data.announcements || []
        );

        setSavingTips(
          response.data.saving_tips || []
        );
      } catch (error) {
        console.error(
          "Announcements Error:",
          error
        );
      } finally {
        setCommunicationLoading(false);
      }
    };

    fetchCommunication();
  }, []);


  const logout = async () => {
    try {
      await api.post("/logout");
    } catch (error) {
      console.error(error);
    } finally {
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      navigate("/");
    }
  };

  const formatMoney = (amount) => {
    return Number(amount || 0).toLocaleString(
      "en-PK",
      {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }
    );
  };


  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleDateString(
      "en-PK",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    );
  };


  const totalIncome =
    Number(dashboard.total_income) || 0;

  const totalExpenses =
    Number(dashboard.total_expenses) || 0;

  const currentBalance =
    Number(dashboard.balance) || 0;

  const financialTotal =
    totalIncome + totalExpenses;

  const incomePercentage =
    financialTotal > 0
      ? (totalIncome / financialTotal) * 100
      : 0;

  const expensePercentage =
    financialTotal > 0
      ? (totalExpenses / financialTotal) * 100
      : 0;

  const donutRadius = 62;
  const donutCircumference =
    2 * Math.PI * donutRadius;

  const incomeDash =
    (incomePercentage / 100) *
    donutCircumference;

  const expenseDash =
    (expensePercentage / 100) *
    donutCircumference;

  const savingsRate =
    totalIncome > 0
      ? Math.max(
          0,
          Math.min(
            100,
            (currentBalance / totalIncome) * 100
          )
        )
      : 0;


  const recentGraphTransactions =
    dashboard.recent_transactions || [];

  const waveValues =
    recentGraphTransactions.length > 0
      ? recentGraphTransactions
          .slice(0, 7)
          .reverse()
          .map((transaction) => {
            const value =
              Number(transaction.amount) || 0;

            return transaction.type === "expense"
              ? -value
              : value;
          })
      : [0, 0, 0, 0, 0, 0, 0];

  const maxWaveValue = Math.max(
    ...waveValues.map((value) =>
      Math.abs(value)
    ),
    1
  );

  const wavePoints = waveValues
    .map((value, index) => {
      const x =
        waveValues.length === 1
          ? 50
          : 5 +
            (index /
              (waveValues.length - 1)) *
              90;

      const normalized =
        value / maxWaveValue;

      const y =
        50 - normalized * 32;

      return `${x},${y}`;
    })
    .join(" ");

  const waveAreaPoints =
    waveValues.length > 0
      ? `5,88 ${wavePoints} 95,88`
      : "5,88 95,88";

  return (
    <div className="dashboard-layout">
      <DashboardSidebar />

      <main className="dashboard-main">


        <header className="dashboard-header">
          <div>
            <span className="dashboard-label">
              STUDENT DASHBOARD
            </span>

            <h1>
              Welcome
              {user?.name
                ? `, ${user.name}`
                : ""}
            </h1>

            <p>
              Here's your CampusCoin overview
              for this month.
            </p>
          </div>

          <div className="user-avatar">
            {user?.name
              ?.charAt(0)
              .toUpperCase() || "S"}
          </div>
        </header>


        {error && (
          <div className="dashboard-error">
            {error}
          </div>
        )}


     {loading ? (
  <CampusLoader text="Preparing your financial overview..." />
) : (
  <>


            <section className="dashboard-stats">


              <div className="stat-card balance-card">
                <div className="stat-icon">
                  <FaWallet />
                </div>

                <div>
                  <span>
                    Current Balance
                  </span>

                  <h2>
                    Rs.{" "}
                    {formatMoney(
                      dashboard.balance
                    )}
                  </h2>

                  <small>
                    This month
                  </small>
                </div>
              </div>


              <div className="stat-card">
                <div className="stat-icon">
                  <FaArrowUp />
                </div>

                <div>
                  <span>
                    Total Income
                  </span>

                  <h2>
                    Rs.{" "}
                    {formatMoney(
                      dashboard.total_income
                    )}
                  </h2>

                  <small>
                    This month
                  </small>
                </div>
              </div>


              <div className="stat-card">
                <div className="stat-icon">
                  <FaArrowDown />
                </div>

                <div>
                  <span>
                    Total Expenses
                  </span>

                  <h2>
                    Rs.{" "}
                    {formatMoney(
                      dashboard.total_expenses
                    )}
                  </h2>

                  <small>
                    This month
                  </small>
                </div>
              </div>


              <div className="stat-card">
                <div className="stat-icon">
                  <FaTrophy />
                </div>

                <div>
                  <span>
                    Top Category
                  </span>

                  <h2 className="category-name">
                    {dashboard.top_category
                      ?.name || "No spending"}
                  </h2>

                  <small>
                    {dashboard.top_category
                      ? `Rs. ${formatMoney(
                          dashboard
                            .top_category
                            .amount
                        )}`
                      : "No expenses yet"}
                  </small>
                </div>
              </div>

            </section>


            <section className="financial-insights-section">


              <div className="financial-chart-card wave-chart-card">

                <div className="chart-card-header">

                  <div>
                    <span className="chart-eyebrow">
                      FINANCIAL FLOW
                    </span>

                    <h2>
                      Money Movement
                    </h2>

                    <p>
                      Your latest income and expense activity.
                    </p>
                  </div>

                  <div className="chart-live-badge">
                    <span></span>
                    LIVE
                  </div>

                </div>

                <div className="wave-summary-row">

                  <div className="wave-summary-item">
                    <span>
                      Income
                    </span>

                    <strong>
                      Rs. {formatMoney(totalIncome)}
                    </strong>
                  </div>

                  <div className="wave-summary-divider"></div>

                  <div className="wave-summary-item">
                    <span>
                      Expenses
                    </span>

                    <strong>
                      Rs. {formatMoney(totalExpenses)}
                    </strong>
                  </div>

                  <div className="wave-summary-divider"></div>

                  <div className="wave-summary-item">
                    <span>
                      Balance
                    </span>

                    <strong>
                      Rs. {formatMoney(currentBalance)}
                    </strong>
                  </div>

                </div>

                <div className="wave-chart-wrapper">

                  <svg
                    className="finance-wave-chart"
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                  >

                    <defs>

                      <linearGradient
                        id="waveAreaGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="currentColor"
                          stopOpacity="0.28"
                        />

                        <stop
                          offset="100%"
                          stopColor="currentColor"
                          stopOpacity="0"
                        />
                      </linearGradient>

                      <filter
                        id="waveGlow"
                        x="-20%"
                        y="-20%"
                        width="140%"
                        height="140%"
                      >
                        <feGaussianBlur
                          stdDeviation="1.1"
                          result="blur"
                        />

                        <feMerge>
                          <feMergeNode in="blur" />
                          <feMergeNode in="SourceGraphic" />
                        </feMerge>
                      </filter>

                    </defs>

                    <line
                      x1="5"
                      y1="18"
                      x2="95"
                      y2="18"
                      className="wave-grid-line"
                    />

                    <line
                      x1="5"
                      y1="50"
                      x2="95"
                      y2="50"
                      className="wave-grid-line wave-grid-middle"
                    />

                    <line
                      x1="5"
                      y1="82"
                      x2="95"
                      y2="82"
                      className="wave-grid-line"
                    />

                    <polygon
                      points={waveAreaPoints}
                      className="wave-area"
                    />

                    <polyline
                      points={wavePoints}
                      className="wave-line"
                      filter="url(#waveGlow)"
                    />

                    {waveValues.map(
                      (value, index) => {
                        const x =
                          waveValues.length === 1
                            ? 50
                            : 5 +
                              (index /
                                (waveValues.length -
                                  1)) *
                                90;

                        const normalized =
                          value / maxWaveValue;

                        const y =
                          50 -
                          normalized * 32;

                        return (
                          <g
                            key={`${index}-${value}`}
                            className="wave-point-group"
                          >
                            <circle
                              cx={x}
                              cy={y}
                              r="2.3"
                              className="wave-point-halo"
                            />

                            <circle
                              cx={x}
                              cy={y}
                              r="1.25"
                              className="wave-point"
                            />
                          </g>
                        );
                      }
                    )}

                  </svg>

                  {recentGraphTransactions.length ===
                    0 && (
                    <div className="wave-empty-message">
                      Add transactions to build your activity graph.
                    </div>
                  )}

                </div>

                <div className="wave-chart-footer">

                  <span>
                    Latest activity
                  </span>

                  <span className="wave-footer-status">
                    <i></i>
                    Income
                  </span>

                  <span className="wave-footer-status expense">
                    <i></i>
                    Expense
                  </span>

                </div>

              </div>


              <div className="financial-chart-card donut-chart-card">

                <div className="chart-card-header">

                  <div>
                    <span className="chart-eyebrow">
                      MONEY SPLIT
                    </span>

                    <h2>
                      Income vs Expense
                    </h2>

                    <p>
                      Monthly financial distribution.
                    </p>
                  </div>

                </div>

                <div className="donut-content">

                  <div className="donut-chart-wrapper">

                    <svg
                      className="donut-chart"
                      viewBox="0 0 180 180"
                    >

                      <circle
                        cx="90"
                        cy="90"
                        r={donutRadius}
                        className="donut-track"
                      />

                      <circle
                        cx="90"
                        cy="90"
                        r={donutRadius}
                        className="donut-income"
                        strokeDasharray={`${incomeDash} ${
                          donutCircumference -
                          incomeDash
                        }`}
                        strokeDashoffset="0"
                      />

                      <circle
                        cx="90"
                        cy="90"
                        r={donutRadius}
                        className="donut-expense"
                        strokeDasharray={`${expenseDash} ${
                          donutCircumference -
                          expenseDash
                        }`}
                        strokeDashoffset={
                          -incomeDash
                        }
                      />

                    </svg>

                    <div className="donut-center">
                      <span>
                        Savings
                      </span>

                      <strong>
                        {savingsRate.toFixed(0)}%
                      </strong>

                      <small>
                        this month
                      </small>
                    </div>

                  </div>

                  <div className="donut-details">

                    <div className="donut-detail-item income">

                      <div className="donut-detail-heading">
                        <span className="donut-dot"></span>
                        <span>Income</span>
                      </div>

                      <strong>
                        {incomePercentage.toFixed(0)}%
                      </strong>

                      <small>
                        Rs. {formatMoney(totalIncome)}
                      </small>

                    </div>

                    <div className="donut-detail-item expense">

                      <div className="donut-detail-heading">
                        <span className="donut-dot"></span>
                        <span>Expenses</span>
                      </div>

                      <strong>
                        {expensePercentage.toFixed(0)}%
                      </strong>

                      <small>
                        Rs. {formatMoney(totalExpenses)}
                      </small>

                    </div>

                  </div>

                </div>

                <div className="chart-balance-strip">

                  <div>
                    <span>
                      Available Balance
                    </span>

                    <strong>
                      Rs. {formatMoney(currentBalance)}
                    </strong>
                  </div>

                  <div className="balance-strip-icon">
                    <FaWallet />
                  </div>

                </div>

              </div>

            </section>


            {!communicationLoading &&
              (announcements.length > 0 ||
                savingTips.length > 0) && (

                <section className="student-communication-section">

                  {announcements.length > 0 && (
                    <div className="student-announcement-panel">

                      <div className="communication-heading">

                        <div className="communication-heading-icon announcement">
                          <FaBullhorn />
                        </div>

                        <div>
                          <span>
                            FROM CAMPUSCOIN
                          </span>

                          <h2>
                            Announcements
                          </h2>
                        </div>

                      </div>

                      <div className="student-announcement-list">

                        {announcements.map(
                          (item) => (

                            <article
                              className="student-announcement-item"
                              key={item.id}
                            >
                              <div>

                                <span className="communication-badge">
                                  ANNOUNCEMENT
                                </span>

                                <h3>
                                  {item.title}
                                </h3>

                                <p>
                                  {item.message}
                                </p>

                              </div>

                              {item.end_date && (
                                <small>
                                  Available until{" "}
                                  {formatDate(
                                    item.end_date
                                  )}
                                </small>
                              )}

                            </article>

                          )
                        )}

                      </div>

                    </div>
                  )}


                  {savingTips.length > 0 && (
                    <div className="student-tip-panel">

                      <div className="communication-heading">

                        <div className="communication-heading-icon tip">
                          <FaLightbulb />
                        </div>

                        <div>
                          <span>
                            SMART MONEY
                          </span>

                          <h2>
                            Saving Tips
                          </h2>
                        </div>

                      </div>

                      <div className="student-tip-list">

                        {savingTips.map(
                          (tip) => (

                            <article
                              className="student-tip-item"
                              key={tip.id}
                            >

                              <div className="student-tip-number">
                                <FaLightbulb />
                              </div>

                              <div>
                                <h3>
                                  {tip.title}
                                </h3>

                                <p>
                                  {tip.message}
                                </p>
                              </div>

                            </article>

                          )
                        )}

                      </div>

                    </div>
                  )}

                </section>

              )}


            <section className="dashboard-content-grid">


              <div className="dashboard-panel">

                <div className="panel-header">

                  <div>
                    <span className="panel-label">
                      ACTIVITY
                    </span>

                    <h2>
                      Recent Transactions
                    </h2>
                  </div>

                  <button
                    className="view-all-btn"
                    onClick={() =>
                      navigate(
                        "/transactions"
                      )
                    }
                  >
                    View All
                  </button>

                </div>

                {dashboard
                  .recent_transactions
                  ?.length === 0 ? (

                  <div className="dashboard-no-data">

                    <FaCoins />

                    <p>
                      No transactions yet.
                    </p>

                    <button
                      onClick={() =>
                        navigate(
                          "/transactions"
                        )
                      }
                    >
                      + Add Transaction
                    </button>

                  </div>

                ) : (

                  <div className="recent-list">

                    {dashboard
                      .recent_transactions
                      .map(
                        (transaction) => (

                          <div
                            className="recent-item"
                            key={
                              transaction.id
                            }
                          >

                            <div className="recent-left">

                              <div
                                className={`recent-type-icon ${transaction.type}`}
                              >
                                {transaction.type ===
                                "income" ? (
                                  <FaArrowUp />
                                ) : (
                                  <FaArrowDown />
                                )}
                              </div>

                              <div>
                                <strong>
                                  {transaction
                                    .category
                                    ?.name ||
                                    "Category"}
                                </strong>

                                <span>
                                  {transaction.description ||
                                    "No description"}
                                </span>
                              </div>

                            </div>

                            <div className="recent-right">

                              <strong
                                className={
                                  transaction.type
                                }
                              >
                                {transaction.type ===
                                "income"
                                  ? "+"
                                  : "-"}

                                Rs.{" "}

                                {formatMoney(
                                  transaction.amount
                                )}
                              </strong>

                              <span>
                                {transaction
                                  .transaction_date
                                  ?.substring(
                                    0,
                                    10
                                  )}
                              </span>

                            </div>

                          </div>

                        )
                      )}

                  </div>

                )}

              </div>


              <div className="dashboard-panel quick-panel">

                <span className="panel-label">
                  QUICK ACTION
                </span>

                <h2>
                  Add Transaction
                </h2>

                <p>
                  Record a new income or
                  expense and keep your
                  balance updated.
                </p>

                <button
                  className="quick-add-btn"
                  onClick={() =>
                    navigate(
                      "/transactions"
                    )
                  }
                >
                  + Add Transaction
                </button>

              </div>

            </section>

          </>
        )}

      </main>
    </div>
  );
}

export default StudentDashboard;