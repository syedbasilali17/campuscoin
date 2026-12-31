import { useEffect, useMemo, useState } from "react";

import {
  FaChartLine,
  FaUsers,
  FaReceipt,
  FaArrowTrendUp,
  FaArrowTrendDown,
  FaLayerGroup,
  FaUserCheck,
  FaUserSlash,
  FaWallet,
} from "react-icons/fa6";

import DashboardSidebar from "../components/DashboardSidebar";
import api from "../api/axios";
import "../styles/AdminStatistics.css";

function AdminStatistics() {
  const [statistics, setStatistics] = useState({
    students: {
      total: 0,
      active: 0,
      disabled: 0,
    },

    transactions: {
      total: 0,
      current_month: 0,
      total_income: 0,
      total_expenses: 0,
    },

    categories: {
      total: 0,
      default: 0,
      personal: 0,
    },

    top_categories: [],
    monthly_activity: [],
    recent_transactions: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");



  useEffect(() => {
    const fetchStatistics = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(
          "/admin/statistics"
        );

        setStatistics(
          response.data.statistics || {}
        );
      } catch (error) {
        console.error(
          "Statistics Error:",
          error
        );

        setError(
          error.response?.data?.message ||
            "Could not load platform statistics."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchStatistics();
  }, []);



  const formatMoney = (amount) => {
    return Number(amount || 0).toLocaleString(
      "en-PK",
      {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }
    );
  };


  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString(
      "en-PK",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    );
  };


  const maxCategoryAmount = useMemo(() => {
    const values =
      statistics.top_categories?.map(
        (item) =>
          Number(item.total_amount || 0)
      ) || [];

    return Math.max(...values, 1);
  }, [statistics.top_categories]);


  const monthlyGraph = useMemo(() => {
    const activity =
      statistics.monthly_activity || [];

    if (!activity.length) {
      return {
        points: [],
        linePath: "",
        areaPath: "",
      };
    }

    const chartWidth = 1000;
    const chartHeight = 230;

    const sidePadding = 45;
    const topPadding = 30;
    const bottomPadding = 25;

    const usableWidth =
      chartWidth - sidePadding * 2;

    const usableHeight =
      chartHeight -
      topPadding -
      bottomPadding;

    const maxValue = Math.max(
      ...activity.map((item) =>
        Number(item.transaction_count || 0)
      ),
      1
    );

    const points = activity.map(
      (item, index) => {
        const value = Number(
          item.transaction_count || 0
        );

        const x =
          activity.length === 1
            ? chartWidth / 2
            : sidePadding +
              (index /
                (activity.length - 1)) *
                usableWidth;

        const y =
          topPadding +
          usableHeight -
          (value / maxValue) *
            usableHeight;

        return {
          x,
          y,
          value,
          month: item.month,
          year: item.year,
        };
      }
    );

    const createSmoothPath = (
      chartPoints
    ) => {
      if (!chartPoints.length) {
        return "";
      }

      if (chartPoints.length === 1) {
        return `M ${chartPoints[0].x} ${chartPoints[0].y}`;
      }

      let path =
        `M ${chartPoints[0].x} ${chartPoints[0].y}`;

      for (
        let i = 0;
        i < chartPoints.length - 1;
        i++
      ) {
        const current =
          chartPoints[i];

        const next =
          chartPoints[i + 1];

        const controlX =
          (current.x + next.x) / 2;

        path +=
          ` C ${controlX} ${current.y},` +
          ` ${controlX} ${next.y},` +
          ` ${next.x} ${next.y}`;
      }

      return path;
    };

    const linePath =
      createSmoothPath(points);

    const firstPoint = points[0];
    const lastPoint =
      points[points.length - 1];

    const areaPath =
      `${linePath} ` +
      `L ${lastPoint.x} ${chartHeight} ` +
      `L ${firstPoint.x} ${chartHeight} Z`;

    return {
      points,
      linePath,
      areaPath,
    };
  }, [statistics.monthly_activity]);



  if (loading) {
    return (
      <div className="admin-statistics-layout">
        <DashboardSidebar />

        <main className="admin-statistics-main">
          <div className="statistics-loading">
            <div className="statistics-spinner"></div>

            <p>
              Loading platform analytics...
            </p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="admin-statistics-layout">
      <DashboardSidebar />

      <main className="admin-statistics-main">

      

        <header className="statistics-header">
          <div>
            <span className="admin-statistics-label">
              PLATFORM ANALYTICS
            </span>

            <h1>Statistics</h1>

            <p className="admin-statistics-subtitle">
              Monitor CampusCoin usage and
              platform activity.
            </p>
          </div>

          <div className="statistics-header-icon">
            <FaChartLine />
          </div>
        </header>


        {error && (
          <div className="statistics-error">
            {error}
          </div>
        )}

      

        <section className="statistics-summary-grid">

          <article className="statistics-summary-card">
            <div className="statistics-card-icon students">
              <FaUsers />
            </div>

            <div>
              <span>Total Students</span>

              <h2>
                {statistics.students?.total || 0}
              </h2>

              <small>
                Registered student accounts
              </small>
            </div>
          </article>

          <article className="statistics-summary-card">
            <div className="statistics-card-icon transactions">
              <FaReceipt />
            </div>

            <div>
              <span>Total Transactions</span>

              <h2>
                {statistics.transactions?.total ||
                  0}
              </h2>

              <small>
                {statistics.transactions
                  ?.current_month || 0}{" "}
                this month
              </small>
            </div>
          </article>

          <article className="statistics-summary-card income">
            <div className="statistics-card-icon income">
              <FaArrowTrendUp />
            </div>

            <div>
              <span>Total Income</span>

              <h2>
                Rs.{" "}
                {formatMoney(
                  statistics.transactions
                    ?.total_income
                )}
              </h2>

              <small>
                Recorded across CampusCoin
              </small>
            </div>
          </article>

          <article className="statistics-summary-card expense">
            <div className="statistics-card-icon expense">
              <FaArrowTrendDown />
            </div>

            <div>
              <span>Total Expenses</span>

              <h2>
                Rs.{" "}
                {formatMoney(
                  statistics.transactions
                    ?.total_expenses
                )}
              </h2>

              <small>
                Recorded across CampusCoin
              </small>
            </div>
          </article>

        </section>

       

        <section className="statistics-mini-grid">

          <div className="statistics-mini-card">

            <div className="statistics-section-heading">
              <div>
                <span>USERS</span>
                <h2>Student Accounts</h2>
              </div>

              <FaUsers />
            </div>

            <div className="student-account-stats">

              <div>
                <span className="student-stat-icon active">
                  <FaUserCheck />
                </span>

                <div>
                  <strong>
                    {statistics.students
                      ?.active || 0}
                  </strong>

                  <small>
                    Active Students
                  </small>
                </div>
              </div>

              <div>
                <span className="student-stat-icon disabled">
                  <FaUserSlash />
                </span>

                <div>
                  <strong>
                    {statistics.students
                      ?.disabled || 0}
                  </strong>

                  <small>
                    Disabled Students
                  </small>
                </div>
              </div>

            </div>
          </div>

          <div className="statistics-mini-card">

            <div className="statistics-section-heading">
              <div>
                <span>CATEGORIES</span>
                <h2>Category Usage</h2>
              </div>

              <FaLayerGroup />
            </div>

            <div className="category-stat-row">

              <div>
                <span>Total</span>
                <strong>
                  {statistics.categories
                    ?.total || 0}
                </strong>
              </div>

              <div>
                <span>Default</span>
                <strong>
                  {statistics.categories
                    ?.default || 0}
                </strong>
              </div>

              <div>
                <span>Personal</span>
                <strong>
                  {statistics.categories
                    ?.personal || 0}
                </strong>
              </div>

            </div>
          </div>

        </section>

     

        <section className="statistics-panel">

          <div className="statistics-panel-header">

            <div>
              <span className="statistics-panel-label">
                LAST 6 MONTHS
              </span>

              <h2>
                Platform Activity
              </h2>
            </div>

            <div className="statistics-panel-badge">
              <FaChartLine />
              Transactions
            </div>

          </div>

          {statistics.monthly_activity?.length >
          0 ? (
            <div className="monthly-wave-chart">

              <div className="monthly-wave-grid">
                <span></span>
                <span></span>
                <span></span>
                <span></span>
              </div>

              <svg
                className="monthly-wave-svg"
                viewBox="0 0 1000 230"
                preserveAspectRatio="none"
                role="img"
                aria-label="Monthly transaction activity"
              >
                <defs>
                  <linearGradient
                    id="monthlyActivityArea"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor="currentColor"
                      stopOpacity="0.24"
                    />

                    <stop
                      offset="55%"
                      stopColor="currentColor"
                      stopOpacity="0.08"
                    />

                    <stop
                      offset="100%"
                      stopColor="currentColor"
                      stopOpacity="0"
                    />
                  </linearGradient>
                </defs>

                <path
                  className="monthly-wave-fill"
                  d={monthlyGraph.areaPath}
                />

                <path
                  className="monthly-wave-line"
                  d={monthlyGraph.linePath}
                  pathLength="1"
                />

                {monthlyGraph.points.map(
                  (point, index) => (
                    <g
                      className="monthly-wave-point-group"
                      key={`${point.month}-${point.year}-${index}`}
                    >
                      <circle
                        className="monthly-wave-point-halo"
                        cx={point.x}
                        cy={point.y}
                        r="13"
                      />

                      <circle
                        className="monthly-wave-point"
                        cx={point.x}
                        cy={point.y}
                        r="6"
                      />

                      <g className="monthly-wave-tooltip">
                        <rect
                          x={point.x - 30}
                          y={Math.max(
                            point.y - 46,
                            3
                          )}
                          width="60"
                          height="29"
                          rx="9"
                        />

                        <text
                          x={point.x}
                          y={Math.max(
                            point.y - 27,
                            22
                          )}
                          textAnchor="middle"
                        >
                          {point.value}
                        </text>
                      </g>
                    </g>
                  )
                )}
              </svg>

              <div className="monthly-wave-labels">
                {statistics.monthly_activity.map(
                  (item, index) => (
                    <div
                      className="monthly-wave-label"
                      key={`${item.month}-${item.year}-${index}`}
                    >
                      <strong>
                        {item.month}
                      </strong>

                      <span>
                        {item.year}
                      </span>
                    </div>
                  )
                )}
              </div>

            </div>
          ) : (
            <div className="statistics-empty">
              No monthly activity available yet.
            </div>
          )}

        </section>

       

        <section className="statistics-lower-grid">

         

          <div className="statistics-panel">

            <div className="statistics-panel-header">
              <div>
                <span className="statistics-panel-label">
                  SPENDING
                </span>

                <h2>
                  Top Expense Categories
                </h2>
              </div>

              <FaWallet />
            </div>

            {statistics.top_categories
              ?.length === 0 ? (

              <div className="statistics-empty">
                No expense data available yet.
              </div>

            ) : (

              <div className="top-category-list">

                {statistics.top_categories.map(
                  (category, index) => {

                    const width =
                      (Number(
                        category.total_amount ||
                          0
                      ) /
                        maxCategoryAmount) *
                      100;

                    return (
                      <div
                        className="top-category-item"
                        key={category.id}
                      >

                        <div className="top-category-info">

                          <div>
                            <span className="category-rank">
                              {index + 1}
                            </span>

                            <strong>
                              {category.name}
                            </strong>
                          </div>

                          <span>
                            Rs.{" "}
                            {formatMoney(
                              category.total_amount
                            )}
                          </span>

                        </div>

                        <div className="category-progress">
                          <div
                            style={{
                              width: `${width}%`,
                            }}
                          ></div>
                        </div>

                        <small>
                          {category.transaction_count}{" "}
                          transaction
                          {Number(
                            category.transaction_count
                          ) !== 1
                            ? "s"
                            : ""}
                        </small>

                      </div>
                    );
                  }
                )}

              </div>

            )}

          </div>


          <div className="statistics-panel">

            <div className="statistics-panel-header">
              <div>
                <span className="statistics-panel-label">
                  RECENT
                </span>

                <h2>
                  Platform Activity
                </h2>
              </div>
            </div>

            {statistics.recent_transactions
              ?.length === 0 ? (

              <div className="statistics-empty">
                No recent transactions.
              </div>

            ) : (

              <div className="statistics-recent-list">

                {statistics.recent_transactions.map(
                  (transaction) => (

                    <div
                      className="statistics-recent-item"
                      key={transaction.id}
                    >

                      <div
                        className={`recent-stat-icon ${transaction.type}`}
                      >
                        {transaction.type ===
                        "income" ? (
                          <FaArrowTrendUp />
                        ) : (
                          <FaArrowTrendDown />
                        )}
                      </div>

                      <div className="recent-stat-info">

                        <strong>
                          {transaction.user
                            ?.name ||
                            "Student"}
                        </strong>

                        <span>
                          {transaction.category
                            ?.name ||
                            "Category"}
                          {" • "}
                          {formatDate(
                            transaction.transaction_date
                          )}
                        </span>

                      </div>

                      <strong
                        className={`recent-stat-amount ${transaction.type}`}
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

                    </div>

                  )
                )}

              </div>

            )}

          </div>

        </section>

      </main>
    </div>
  );
}

export default AdminStatistics;