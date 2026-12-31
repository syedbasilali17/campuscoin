import { useEffect, useState } from "react";

import {
  FaUsers,
  FaReceipt,
  FaArrowTrendUp,
  FaArrowTrendDown,
  FaTags,
  FaCalendarDays,
  FaChartLine,
} from "react-icons/fa6";

import DashboardSidebar from "../components/DashboardSidebar";
import api from "../api/axios";
import "../styles/AdminDashboard.css";

function AdminDashboard() {
  const [user, setUser] = useState(null);
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const storedUser = localStorage.getItem("user");

    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (error) {
        console.error("Stored user error:", error);
      }
    }

    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/dashboard");

      setDashboard(response.data.dashboard);
    } catch (error) {
      console.error("Admin Dashboard Error:", error);

      setError(
        error.response?.data?.message ||
          "Could not load admin dashboard."
      );
    } finally {
      setLoading(false);
    }
  };

  const formatMoney = (value) => {
    return Number(value || 0).toLocaleString("en-PK", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const formatDate = (value) => {
    if (!value) return "-";

    return new Date(value).toLocaleDateString("en-PK", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const totalIncome = Number(dashboard?.total_income || 0);
  const totalExpenses = Number(dashboard?.total_expenses || 0);

  const financeMax = Math.max(
    totalIncome,
    totalExpenses,
    1
  );

  const incomeHeight =
    totalIncome > 0
      ? Math.max((totalIncome / financeMax) * 100, 8)
      : 0;

  const expenseHeight =
    totalExpenses > 0
      ? Math.max((totalExpenses / financeMax) * 100, 8)
      : 0;

  const recentTransactions =
    dashboard?.recent_transactions || [];

  const recentMax = Math.max(
    ...recentTransactions.map((transaction) =>
      Number(transaction.amount || 0)
    ),
    1
  );

 
  const getFinanceY = (value) => {
    const percentage = Number(value || 0) / financeMax;
    return 150 - percentage * 100;
  };

  const financeIncomeY = getFinanceY(totalIncome);
  const financeExpenseY = getFinanceY(totalExpenses);

  const financeLinePath = `
    M 35 ${financeIncomeY}
    C 85 ${financeIncomeY - 25},
      135 ${financeExpenseY + 25},
      185 ${financeExpenseY}
    S 285 ${financeIncomeY - 5},
      335 ${financeIncomeY}
  `;

  const financeAreaPath = `
    ${financeLinePath}
    L 335 165
    L 35 165
    Z
  `;

  const recentGraphPoints = recentTransactions.map(
    (transaction, index) => {
      const amount = Number(transaction.amount || 0);

      const x =
        recentTransactions.length === 1
          ? 50
          : 5 +
            (index / (recentTransactions.length - 1)) * 90;

      const y =
        amount > 0
          ? 82 - (amount / recentMax) * 62
          : 82;

      return {
        x,
        y,
        amount,
        transaction,
      };
    }
  );

  const createSmoothPath = (points) => {
    if (!points.length) return "";

    if (points.length === 1) {
      return `M ${points[0].x} ${points[0].y}`;
    }

    let path = `M ${points[0].x} ${points[0].y}`;

    for (let i = 0; i < points.length - 1; i++) {
      const current = points[i];
      const next = points[i + 1];

      const middleX = (current.x + next.x) / 2;

      path += `
        C ${middleX} ${current.y},
          ${middleX} ${next.y},
          ${next.x} ${next.y}
      `;
    }

    return path;
  };

  const recentLinePath =
    createSmoothPath(recentGraphPoints);

  const recentAreaPath =
    recentGraphPoints.length > 0
      ? `
          ${recentLinePath}
          L ${
            recentGraphPoints[
              recentGraphPoints.length - 1
            ].x
          } 90
          L ${recentGraphPoints[0].x} 90
          Z
        `
      : "";

  return (
    <div className="admin-dashboard-layout">
      <DashboardSidebar />

      <main className="admin-dashboard-main">


        <header className="admin-dashboard-header">
          <div>
            <span className="admin-dashboard-label">
              ADMIN DASHBOARD
            </span>

            <h1>
              Welcome
              {user?.name ? `, ${user.name}` : ""}
            </h1>

            <p>
              Monitor CampusCoin users, transactions and
              platform activity.
            </p>
          </div>

          
        </header>


        {error && (
          <div className="admin-dashboard-error">
            {error}
          </div>
        )}


        {loading ? (
          <div className="admin-dashboard-loading">
            <div className="admin-dashboard-spinner"></div>

            <p>Loading dashboard...</p>
          </div>
        ) : dashboard ? (
          <>

            <section className="admin-stat-grid">
              <article className="admin-stat-card admin-stat-featured">
                <div className="admin-stat-top">
                  <span>Total Students</span>

                  <div className="admin-stat-icon">
                    <FaUsers />
                  </div>
                </div>

                <strong>
                  {dashboard.total_students || 0}
                </strong>

                <small>
                  Registered student accounts
                </small>
              </article>

              <article className="admin-stat-card">
                <div className="admin-stat-top">
                  <span>Total Transactions</span>

                  <div className="admin-stat-icon">
                    <FaReceipt />
                  </div>
                </div>

                <strong>
                  {dashboard.total_transactions || 0}
                </strong>

                <small>
                  Recorded on CampusCoin
                </small>
              </article>

              <article className="admin-stat-card">
                <div className="admin-stat-top">
                  <span>Total Categories</span>

                  <div className="admin-stat-icon">
                    <FaTags />
                  </div>
                </div>

                <strong>
                  {dashboard.total_categories || 0}
                </strong>

                <small>
                  {dashboard.default_categories || 0}{" "}
                  default categories
                </small>
              </article>

              <article className="admin-stat-card">
                <div className="admin-stat-top">
                  <span>This Month</span>

                  <div className="admin-stat-icon">
                    <FaCalendarDays />
                  </div>
                </div>

                <strong>
                  {dashboard.monthly_transactions || 0}
                </strong>

                <small>
                  Transactions this month
                </small>
              </article>
            </section>


            <section className="admin-analytics-layout">


              <article className="admin-chart-card">
                <div className="admin-section-heading">
                  <div>
                    <span>FINANCIAL ANALYTICS</span>

                    <h2>
                      Income & Expense Overview
                    </h2>
                  </div>

                  <div className="admin-chart-legend">
                    <div>
                      <i className="income-dot"></i>
                      Income
                    </div>

                    <div>
                      <i className="expense-dot"></i>
                      Expense
                    </div>
                  </div>
                </div>

                <div className="admin-wave-chart">
                  <div className="admin-wave-scale">
                    <span>
                      Rs. {formatMoney(financeMax)}
                    </span>

                    <span>
                      Rs.{" "}
                      {formatMoney(
                        financeMax * 0.75
                      )}
                    </span>

                    <span>
                      Rs.{" "}
                      {formatMoney(
                        financeMax * 0.5
                      )}
                    </span>

                    <span>
                      Rs.{" "}
                      {formatMoney(
                        financeMax * 0.25
                      )}
                    </span>

                    <span>0</span>
                  </div>

                  <div className="admin-wave-stage">
                    <div className="admin-wave-grid">
                      <i></i>
                      <i></i>
                      <i></i>
                      <i></i>
                      <i></i>
                    </div>

                    <svg
                      className="admin-finance-wave-svg"
                      viewBox="0 0 370 180"
                      preserveAspectRatio="none"
                    >
                      <defs>
                        <linearGradient
                          id="financeAreaGradient"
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
                      </defs>

                      <path
                        className="admin-finance-wave-area"
                        d={financeAreaPath}
                      />

                      <path
                        className="admin-finance-wave-line"
                        d={financeLinePath}
                      />

                      <circle
                        className="admin-wave-point income"
                        cx="35"
                        cy={financeIncomeY}
                        r="5"
                      />

                      <circle
                        className="admin-wave-point expense"
                        cx="185"
                        cy={financeExpenseY}
                        r="5"
                      />

                      <circle
                        className="admin-wave-point income"
                        cx="335"
                        cy={financeIncomeY}
                        r="5"
                      />
                    </svg>

                    <div className="admin-wave-labels">
                      <span>Income</span>
                      <span>Expense</span>
                      <span>Income</span>
                    </div>
                  </div>
                </div>

                <div className="admin-chart-bottom">
                  <div>
                    <span>Total Income</span>

                    <strong>
                      Rs. {formatMoney(totalIncome)}
                    </strong>
                  </div>

                  <div>
                    <span>Total Expenses</span>

                    <strong>
                      Rs. {formatMoney(totalExpenses)}
                    </strong>
                  </div>
                </div>
              </article>

              <div className="admin-side-stack">
                <article className="admin-overview-card">
                  <div className="admin-overview-title">
                    <div>
                      <span>OVERVIEW</span>

                      <h2>Platform Activity</h2>
                    </div>

                    <FaChartLine />
                  </div>

                  <div className="admin-overview-list">
                    <div>
                      <span>Students</span>

                      <strong>
                        {dashboard.total_students || 0}
                      </strong>
                    </div>

                    <div>
                      <span>Transactions</span>

                      <strong>
                        {dashboard.total_transactions || 0}
                      </strong>
                    </div>

                    <div>
                      <span>Categories</span>

                      <strong>
                        {dashboard.total_categories || 0}
                      </strong>
                    </div>
                  </div>
                </article>

                <article className="admin-month-card">
                  <div className="admin-month-card-top">
                    <div>
                      <span>MONTHLY ACTIVITY</span>

                      <strong>
                        {dashboard.monthly_transactions ||
                          0}
                      </strong>
                    </div>

                    <FaCalendarDays />
                  </div>

                  <p>
                    Transactions recorded during the
                    current month.
                  </p>

                  <div className="admin-month-wave">
                    <svg
                      viewBox="0 0 300 60"
                      preserveAspectRatio="none"
                    >
                      <path
                        d="
                          M 0 42
                          C 35 42, 35 15, 70 20
                          S 110 48, 145 32
                          S 185 8, 220 22
                          S 260 45, 300 15
                        "
                      />
                    </svg>
                  </div>
                </article>
              </div>
            </section>


            <section className="admin-activity-section">
              <div className="admin-section-heading">
                <div>
                  <span>RECENT ANALYTICS</span>

                  <h2>Transaction Activity</h2>
                </div>

                <p>
                  Latest transaction values
                </p>
              </div>

              {recentTransactions.length > 0 ? (
                <>
                  <div className="admin-recent-wave-chart">
                    <div className="admin-recent-grid">
                      <i></i>
                      <i></i>
                      <i></i>
                      <i></i>
                    </div>

                    <svg
                      viewBox="0 0 100 100"
                      preserveAspectRatio="none"
                    >
                      <defs>
                        <linearGradient
                          id="recentAreaGradient"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor="currentColor"
                            stopOpacity="0.3"
                          />

                          <stop
                            offset="100%"
                            stopColor="currentColor"
                            stopOpacity="0"
                          />
                        </linearGradient>
                      </defs>

                      <path
                        className="admin-recent-wave-area"
                        d={recentAreaPath}
                      />

                      <path
                        className="admin-recent-wave-line"
                        d={recentLinePath}
                      />

                      {recentGraphPoints.map(
                        (point, index) => (
                          <circle
                            key={
                              point.transaction.id ||
                              index
                            }
                            className={`admin-recent-point ${
                              point.transaction.type ===
                              "income"
                                ? "income"
                                : "expense"
                            }`}
                            cx={point.x}
                            cy={point.y}
                            r="1.7"
                          />
                        )
                      )}
                    </svg>
                  </div>

                  <div className="admin-recent-wave-labels">
                    {recentGraphPoints.map(
                      (point, index) => (
                        <div
                          key={
                            point.transaction.id ||
                            index
                          }
                        >
                          <span>
                            {point.transaction.category
                              ?.name || "Transaction"}
                          </span>

                          <strong>
                            Rs.{" "}
                            {formatMoney(
                              point.amount
                            )}
                          </strong>
                        </div>
                      )
                    )}
                  </div>
                </>
              ) : (
                <div className="admin-no-activity compact">
                  <FaChartLine />

                  <h3>No graph data yet</h3>

                  <p>
                    Recent transactions will
                    automatically appear here.
                  </p>
                </div>
              )}
            </section>


            <section className="admin-finance-section">
              <div className="admin-section-heading">
                <div>
                  <span>PLATFORM ACTIVITY</span>

                  <h2>Financial Overview</h2>
                </div>

                <p>
                  Amounts recorded by CampusCoin students
                </p>
              </div>

              <div className="admin-finance-grid">
                <article className="admin-finance-card">
                  <div className="admin-finance-icon income">
                    <FaArrowTrendUp />
                  </div>

                  <div>
                    <span>
                      Total Income Recorded
                    </span>

                    <strong>
                      Rs.{" "}
                      {formatMoney(
                        dashboard.total_income
                      )}
                    </strong>
                  </div>
                </article>

                <article className="admin-finance-card">
                  <div className="admin-finance-icon expense">
                    <FaArrowTrendDown />
                  </div>

                  <div>
                    <span>
                      Total Expenses Recorded
                    </span>

                    <strong>
                      Rs.{" "}
                      {formatMoney(
                        dashboard.total_expenses
                      )}
                    </strong>
                  </div>
                </article>
              </div>
            </section>

          

            <section className="admin-recent-section">
              <div className="admin-section-heading">
                <div>
                  <span>RECENT ACTIVITY</span>

                  <h2>Latest Transactions</h2>
                </div>
              </div>

              {dashboard.recent_transactions?.length >
              0 ? (
                <div className="admin-table-wrapper">
                  <table className="admin-transaction-table">
                    <thead>
                      <tr>
                        <th>Student</th>
                        <th>Category</th>
                        <th>Type</th>
                        <th>Amount</th>
                        <th>Date</th>
                      </tr>
                    </thead>

                    <tbody>
                      {dashboard.recent_transactions.map(
                        (transaction) => (
                          <tr key={transaction.id}>
                            <td>
                              <div className="admin-student-cell">
                                <div className="student-mini-avatar">
                                  {transaction.user?.name
                                    ?.charAt(0)
                                    .toUpperCase() ||
                                    "S"}
                                </div>

                                <div>
                                  <strong>
                                    {transaction.user
                                      ?.name ||
                                      "Student"}
                                  </strong>

                                  <span>
                                    {transaction.user
                                      ?.email || ""}
                                  </span>
                                </div>
                              </div>
                            </td>

                            <td>
                              {transaction.category
                                ?.name || "-"}
                            </td>

                            <td>
                              <span
                                className={`admin-type-badge ${
                                  transaction.type ===
                                  "income"
                                    ? "income"
                                    : "expense"
                                }`}
                              >
                                {transaction.type}
                              </span>
                            </td>

                            <td>
                              <strong>
                                Rs.{" "}
                                {formatMoney(
                                  transaction.amount
                                )}
                              </strong>
                            </td>

                            <td>
                              {formatDate(
                                transaction.transaction_date
                              )}
                            </td>
                          </tr>
                        )
                      )}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="admin-no-activity">
                  <FaReceipt />

                  <h3>No transactions yet</h3>

                  <p>
                    Student transaction activity will
                    appear here.
                  </p>
                </div>
              )}
            </section>
          </>
        ) : null}
      </main>
    </div>
  );
}

export default AdminDashboard;