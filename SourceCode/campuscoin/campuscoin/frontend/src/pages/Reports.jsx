import { useEffect, useMemo, useRef, useState } from "react";
import DashboardSidebar from "../components/DashboardSidebar";
import {
  FaArrowDown,
  FaArrowLeft,
  FaArrowRight,
  FaArrowUp,
  FaBalanceScale,
  FaCalendarAlt,
  FaChartLine,
  FaCoins,
  FaFilter,
  FaReceipt,
  FaWallet,
} from "react-icons/fa";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import api from "../api/axios";
import "../styles/Reports.css";

function Reports() {
  const reportRef = useRef(null);
  const today = new Date();

  const [month, setMonth] = useState(today.getMonth() + 1);
  const [year, setYear] = useState(today.getFullYear());

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [spendingView, setSpendingView] = useState("daily");

  const [categories, setCategories] = useState([]);
  const [categoryId, setCategoryId] = useState("");
  const [type, setType] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 10;

  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await api.get("/categories");
        setCategories(response.data.categories || []);
      } catch (error) {
        console.error("Category Error:", error);
      }
    };

    fetchCategories();
  }, []);
  useEffect(() => {
    const fetchReport = async () => {
      try {
        setLoading(true);
        setError("");

        const params = new URLSearchParams();

        params.append("month", month);
        params.append("year", year);

        if (categoryId) {
          params.append("category_id", categoryId);
        }

        if (type) {
          params.append("type", type);
        }

        if (dateFrom) {
          params.append("date_from", dateFrom);
        }

        if (dateTo) {
          params.append("date_to", dateTo);
        }

        const response = await api.get(
          `/reports?${params.toString()}`
        );

        setReport(response.data.report);
      } catch (error) {
        console.error("Report Error:", error);

        setError(
          error.response?.data?.message ||
            "Could not load report."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchReport();
  }, [
    month,
    year,
    categoryId,
    type,
    dateFrom,
    dateTo,
  ]);

  useEffect(() => {
    setCurrentPage(1);
  }, [
    month,
    year,
    categoryId,
    type,
    dateFrom,
    dateTo,
  ]);

  const resetFilters = () => {
    setCategoryId("");
    setType("");
    setDateFrom("");
    setDateTo("");
    setCurrentPage(1);
  };

  const exportAsImage = async () => {
    try {
      if (!reportRef.current) return;

      const canvas = await html2canvas(
        reportRef.current,
        {
          scale: 2,
          backgroundColor: "#F7F3E9",
          useCORS: true,
        }
      );

      const image = canvas.toDataURL("image/png");

      const link = document.createElement("a");

      link.href = image;
      link.download =
        `CampusCoin-Report-${month}-${year}.png`;

      link.click();
    } catch (error) {
      console.error("Image Export Error:", error);

      setError(
        "Could not export report as image."
      );
    }
  };

  const exportAsPDF = async () => {
    try {
      if (!reportRef.current) return;

      const canvas = await html2canvas(
        reportRef.current,
        {
          scale: 2,
          backgroundColor: "#F7F3E9",
          useCORS: true,
        }
      );

      const imageData =
        canvas.toDataURL("image/png");

      const pdf = new jsPDF(
        "p",
        "mm",
        "a4"
      );

      const pdfWidth =
        pdf.internal.pageSize.getWidth();

      const pdfHeight =
        pdf.internal.pageSize.getHeight();

      const margin = 8;

      const imageWidth =
        pdfWidth - margin * 2;

      const imageHeight =
        (canvas.height * imageWidth) /
        canvas.width;

      let heightLeft = imageHeight;
      let position = margin;

      pdf.addImage(
        imageData,
        "PNG",
        margin,
        position,
        imageWidth,
        imageHeight
      );

      heightLeft -=
        pdfHeight - margin * 2;

      while (heightLeft > 0) {
        position =
          heightLeft - imageHeight + margin;

        pdf.addPage();

        pdf.addImage(
          imageData,
          "PNG",
          margin,
          position,
          imageWidth,
          imageHeight
        );

        heightLeft -=
          pdfHeight - margin * 2;
      }

      pdf.save(
        `CampusCoin-Report-${month}-${year}.pdf`
      );
    } catch (error) {
      console.error(
        "PDF Export Error:",
        error
      );

      setError(
        "Could not export report as PDF."
      );
    }
  };
  const formatMoney = (value) => {
    return Number(value || 0).toLocaleString(
      "en-PK",
      {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }
    );
  };
  const categoryMax = Math.max(
    ...(report?.category_spending?.map(
      (item) => Number(item.total)
    ) || [0]),
    1
  );
  const monthlySpending = useMemo(() => {
    if (!report) return [];

    const expenseTotal =
      report.summary?.total_expenses || 0;

    return [
      {
        month: monthNames[month - 1],
        total: Number(expenseTotal),
      },
    ];
  }, [report, month]);

  const spendingData =
    spendingView === "daily"
      ? report?.daily_spending || []
      : spendingView === "weekly"
      ? report?.weekly_spending || []
      : monthlySpending;

  const spendingMax = Math.max(
    ...spendingData.map((item) =>
      Number(item.total)
    ),
    1
  );

  const filteredTransactions =
    report?.filtered_transactions || [];

  const totalPages = Math.max(
    1,
    Math.ceil(
      filteredTransactions.length /
        recordsPerPage
    )
  );

  const safeCurrentPage = Math.min(
    currentPage,
    totalPages
  );

  const firstRecordIndex =
    (safeCurrentPage - 1) *
    recordsPerPage;

  const lastRecordIndex =
    firstRecordIndex + recordsPerPage;

  const paginatedTransactions =
    filteredTransactions.slice(
      firstRecordIndex,
      lastRecordIndex
    );

  const goToPage = (page) => {
    if (
      page >= 1 &&
      page <= totalPages
    ) {
      setCurrentPage(page);
    }
  };

  const chartData =
    report?.six_months || [];

  const graphWidth = 900;
  const graphHeight = 300;
  const graphPaddingX = 45;
  const graphPaddingTop = 30;
  const graphPaddingBottom = 50;

  const graphMax = Math.max(
    ...chartData.flatMap((item) => [
      Number(item.income || 0),
      Number(item.expense || 0),
    ]),
    1
  );

  const createPoints = (key) => {
    if (!chartData.length) return [];

    const usableWidth =
      graphWidth -
      graphPaddingX * 2;

    const usableHeight =
      graphHeight -
      graphPaddingTop -
      graphPaddingBottom;

    return chartData.map(
      (item, index) => {
        const x =
          chartData.length === 1
            ? graphWidth / 2
            : graphPaddingX +
              (index /
                (chartData.length - 1)) *
                usableWidth;

        const value = Number(
          item[key] || 0
        );

        const y =
          graphPaddingTop +
          usableHeight -
          (value / graphMax) *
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
  };

  const createSmoothPath = (points) => {
    if (!points.length) return "";

    if (points.length === 1) {
      return `M ${points[0].x} ${points[0].y}`;
    }

    let path =
      `M ${points[0].x} ${points[0].y}`;

    for (
      let i = 0;
      i < points.length - 1;
      i++
    ) {
      const current = points[i];
      const next = points[i + 1];

      const middleX =
        (current.x + next.x) / 2;

      path +=
        ` C ${middleX} ${current.y}, ` +
        `${middleX} ${next.y}, ` +
        `${next.x} ${next.y}`;
    }

    return path;
  };

  const incomePoints =
    createPoints("income");

  const expensePoints =
    createPoints("expense");

  const incomePath =
    createSmoothPath(incomePoints);

  const expensePath =
    createSmoothPath(expensePoints);

  const createAreaPath = (
    points,
    linePath
  ) => {
    if (!points.length) return "";

    const last =
      points[points.length - 1];

    return (
      `${linePath} ` +
      `L ${last.x} ${
        graphHeight -
        graphPaddingBottom
      } ` +
      `L ${points[0].x} ${
        graphHeight -
        graphPaddingBottom
      } Z`
    );
  };

  const incomeArea =
    createAreaPath(
      incomePoints,
      incomePath
    );

  const expenseArea =
    createAreaPath(
      expensePoints,
      expensePath
    );
  const totalIncome = Number(
    report?.summary?.total_income || 0
  );

  const totalExpenses = Number(
    report?.summary?.total_expenses || 0
  );

  const balance = Number(
    report?.summary?.balance || 0
  );

  const spendingPercentage =
    totalIncome > 0
      ? Math.min(
          100,
          (totalExpenses /
            totalIncome) *
            100
        )
      : 0;

  const savingPercentage =
    totalIncome > 0
      ? Math.max(
          0,
          (balance / totalIncome) *
            100
        )
      : 0;

  const topCategory =
    report?.category_spending?.[0];

  return (
    <div className="reports-layout">
      <DashboardSidebar />

      <main className="reports-main">
        <header className="reports-header">
          <div className="reports-heading">
            <span className="reports-label">
              FINANCIAL REPORTS
            </span>

            <h1>
              Spending Analysis
            </h1>

            <p>
              Understand where your money
              goes and track your financial
              activity.
            </p>
          </div>

          <div className="reports-header-actions">
            <div className="report-filter">
              <select
                value={month}
                onChange={(e) =>
                  setMonth(
                    Number(e.target.value)
                  )
                }
              >
                {monthNames.map(
                  (name, index) => (
                    <option
                      key={name}
                      value={index + 1}
                    >
                      {name}
                    </option>
                  )
                )}
              </select>

              <input
                type="number"
                value={year}
                min="2020"
                max="2100"
                onChange={(e) =>
                  setYear(
                    Number(e.target.value)
                  )
                }
              />

              <select
                value={categoryId}
                onChange={(e) =>
                  setCategoryId(
                    e.target.value
                  )
                }
              >
                <option value="">
                  All Categories
                </option>

                {categories.map(
                  (category) => (
                    <option
                      key={category.id}
                      value={category.id}
                    >
                      {category.name}
                    </option>
                  )
                )}
              </select>

              <select
                value={type}
                onChange={(e) =>
                  setType(e.target.value)
                }
              >
                <option value="">
                  All Types
                </option>

                <option value="income">
                  Income
                </option>

                <option value="expense">
                  Expense
                </option>
              </select>

              <div className="filter-date">
                <label>From</label>

                <input
                  type="date"
                  value={dateFrom}
                  onChange={(e) =>
                    setDateFrom(
                      e.target.value
                    )
                  }
                />
              </div>

              <div className="filter-date">
                <label>To</label>

                <input
                  type="date"
                  value={dateTo}
                  min={
                    dateFrom ||
                    undefined
                  }
                  onChange={(e) =>
                    setDateTo(
                      e.target.value
                    )
                  }
                />
              </div>

              <button
                type="button"
                className="reset-filter-btn"
                onClick={resetFilters}
              >
                <FaFilter />
                Reset
              </button>
            </div>

            <div className="report-export-actions">
              <button
                type="button"
                className="export-btn secondary"
                onClick={exportAsImage}
              >
                Export Image
              </button>

              <button
                type="button"
                className="export-btn"
                onClick={exportAsPDF}
              >
                Export PDF
              </button>
            </div>
          </div>
        </header>

        {error && (
          <div className="reports-error">
            {error}
          </div>
        )}

        <div
          className="report-export-area"
          ref={reportRef}
        >
          {loading ? (
            <div className="reports-loading">
              <div className="report-loader" />
              Loading financial report...
            </div>
          ) : report ? (
            <>
              <section className="report-summary">
                <div className="report-summary-card income">
                  <div className="report-summary-icon">
                    <FaArrowUp />
                  </div>

                  <div>
                    <span>
                      TOTAL INCOME
                    </span>

                    <h2>
                      Rs.{" "}
                      {formatMoney(
                        report.summary
                          .total_income
                      )}
                    </h2>

                    <small>
                      {
                        monthNames[
                          month - 1
                        ]
                      }{" "}
                      {year}
                    </small>
                  </div>
                </div>

                <div className="report-summary-card expense">
                  <div className="report-summary-icon">
                    <FaArrowDown />
                  </div>

                  <div>
                    <span>
                      TOTAL EXPENSES
                    </span>

                    <h2>
                      Rs.{" "}
                      {formatMoney(
                        report.summary
                          .total_expenses
                      )}
                    </h2>

                    <small>
                      {
                        monthNames[
                          month - 1
                        ]
                      }{" "}
                      {year}
                    </small>
                  </div>
                </div>

                <div className="report-summary-card balance">
                  <div className="report-summary-icon">
                    <FaBalanceScale />
                  </div>

                  <div>
                    <span>
                      NET BALANCE
                    </span>

                    <h2>
                      Rs.{" "}
                      {formatMoney(
                        report.summary
                          .balance
                      )}
                    </h2>

                    <small>
                      Income - Expenses
                    </small>
                  </div>
                </div>
              </section>

              <section className="spending-overview">
                <div className="overview-main-card">
                  <div className="overview-top">
                    <div>
                      <span className="section-eyebrow">
                        MONTHLY HEALTH
                      </span>

                      <h2>
                        Your Spending Overview
                      </h2>

                      <p>
                        A quick view of how your
                        income is being used this
                        month.
                      </p>
                    </div>

                    <div className="overview-icon">
                      <FaChartLine />
                    </div>
                  </div>

                  <div className="money-flow-meter">
                    <div className="money-flow-header">
                      <span>
                        Income Used
                      </span>

                      <strong>
                        {spendingPercentage.toFixed(
                          0
                        )}
                        %
                      </strong>
                    </div>

                    <div className="money-flow-track">
                      <div
                        className="money-flow-fill"
                        style={{
                          width: `${spendingPercentage}%`,
                        }}
                      />
                    </div>
                  </div>

                  <div className="overview-bottom">
                    <div>
                      <span>
                        Available Balance
                      </span>

                      <strong>
                        Rs.{" "}
                        {formatMoney(
                          balance
                        )}
                      </strong>
                    </div>

                    <div>
                      <span>
                        Savings Rate
                      </span>

                      <strong>
                        {savingPercentage.toFixed(
                          0
                        )}
                        %
                      </strong>
                    </div>
                  </div>
                </div>

                <div className="overview-side-grid">
                  <article className="mini-analysis-card">
                    <div className="mini-analysis-icon">
                      <FaCoins />
                    </div>

                    <span>
                      Top Expense
                    </span>

                    <h3>
                      {topCategory
                        ?.category_name ||
                        "No spending"}
                    </h3>

                    <p>
                      {topCategory
                        ? `Rs. ${formatMoney(
                            topCategory.total
                          )}`
                        : "No expense data"}
                    </p>
                  </article>

                  <article className="mini-analysis-card">
                    <div className="mini-analysis-icon">
                      <FaWallet />
                    </div>

                    <span>
                      Money Retained
                    </span>

                    <h3>
                      Rs.{" "}
                      {formatMoney(
                        Math.max(
                          balance,
                          0
                        )
                      )}
                    </h3>

                    <p>
                      Remaining after
                      expenses
                    </p>
                  </article>
                </div>
              </section>

              <div className="report-analysis-grid">
              <section className="report-panel category-panel">
                <div className="report-panel-header">
                  <div>
                    <span>
                      CATEGORY BREAKDOWN
                    </span>

                    <h2>
                      Spending by Category
                    </h2>

                    <p>
                      See which categories
                      receive the largest
                      share of your spending.
                    </p>
                  </div>

                  <div className="report-period">
                    <FaCalendarAlt />
                    {
                      monthNames[
                        month - 1
                      ]
                    }{" "}
                    {year}
                  </div>
                </div>

                {report.category_spending
                  .length === 0 ? (
                  <div className="report-empty">
                    No expense data
                    available for this
                    month.
                  </div>
                ) : (
                  (() => {
                    const categoryColors = [
                      "#0B2E23",
                      "#315C4B",
                      "#557A62",
                      "#7F9B78",
                      "#A9B78A",
                      "#C9A96A",
                      "#A9865F",
                      "#D8C7A3",
                    ];

                    const categoryTotal =
                      report.category_spending.reduce(
                        (sum, item) =>
                          sum + Number(item.total || 0),
                        0
                      );

                    let runningPercentage = 0;
                    const donutSegments =
                      report.category_spending.map(
                        (item, index) => {
                          const percentage =
                            categoryTotal > 0
                              ? (Number(item.total || 0) /
                                  categoryTotal) *
                                100
                              : 0;
                          const start = runningPercentage;
                          runningPercentage += percentage;

                          return {
                            ...item,
                            percentage,
                            start,
                            end: runningPercentage,
                            color:
                              categoryColors[
                                index % categoryColors.length
                              ],
                          };
                        }
                      );

                    const donutGradient = donutSegments
                      .map(
                        (item) =>
                          `${item.color} ${item.start}% ${item.end}%`
                      )
                      .join(", ");

                    return (
                      <div className="category-donut-layout">
                        <div className="category-donut-wrap">
                          <div
                            className="category-donut"
                            style={{
                              background: `conic-gradient(${donutGradient})`,
                            }}
                            aria-label="Spending by category chart"
                          >
                            <div className="category-donut-center">
                              <span>Total Spent</span>
                              <strong>
                                Rs. {formatMoney(categoryTotal)}
                              </strong>
                            </div>
                          </div>
                        </div>

                        <div className="category-donut-legend">
                          {donutSegments.map((item) => (
                            <div
                              className="category-legend-item"
                              key={item.category_id}
                            >
                              <span
                                className="category-legend-dot"
                                style={{
                                  background: item.color,
                                }}
                              />
                              <div className="category-legend-copy">
                                <strong>
                                  {item.category_name}
                                </strong>
                                <small>
                                  {item.percentage.toFixed(0)}%
                                </small>
                              </div>
                              <span className="category-legend-amount">
                                Rs. {formatMoney(item.total)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })()
                )}
              </section>

              <section className="report-panel activity-report-panel compact-activity-panel">
                <div className="report-panel-header">
                  <div>
                    <span>
                      SPENDING ACTIVITY
                    </span>

                    <h2>
                      {spendingView ===
                      "daily"
                        ? "Daily Spending"
                        : spendingView ===
                          "weekly"
                        ? "Weekly Spending"
                        : "Monthly Spending"}
                    </h2>

                    <p>
                      Switch the view to
                      understand your
                      spending at different
                      time intervals.
                    </p>
                  </div>

                  <div className="spending-toggle">
                    <button
                      type="button"
                      className={
                        spendingView ===
                        "daily"
                          ? "active"
                          : ""
                      }
                      onClick={() =>
                        setSpendingView(
                          "daily"
                        )
                      }
                    >
                      Daily
                    </button>

                    <button
                      type="button"
                      className={
                        spendingView ===
                        "weekly"
                          ? "active"
                          : ""
                      }
                      onClick={() =>
                        setSpendingView(
                          "weekly"
                        )
                      }
                    >
                      Weekly
                    </button>

                    <button
                      type="button"
                      className={
                        spendingView ===
                        "monthly"
                          ? "active"
                          : ""
                      }
                      onClick={() =>
                        setSpendingView(
                          "monthly"
                        )
                      }
                    >
                      Monthly
                    </button>
                  </div>
                </div>

                {spendingData.length ===
                0 ? (
                  <div className="report-empty">
                    No spending activity
                    available.
                  </div>
                ) : (
                  <div className="activity-list">
                    {spendingData.map(
                      (item, index) => {
                        const width =
                          (Number(
                            item.total
                          ) /
                            spendingMax) *
                          100;

                        const label =
                          spendingView ===
                          "daily"
                            ? item.date
                            : spendingView ===
                              "weekly"
                            ? item.week
                            : item.month;

                        return (
                          <div
                            className="activity-row"
                            key={`${label}-${index}`}
                            style={{
                              "--activity-delay": `${index * 60}ms`,
                            }}
                          >
                            <div className="activity-label">
                              {label}
                            </div>

                            <div className="activity-bar-area">
                              <div className="activity-track">
                                <div
                                  className="activity-fill"
                                  style={{
                                    width: `${width}%`,
                                  }}
                                />
                              </div>
                            </div>

                            <strong>
                              Rs.{" "}
                              {formatMoney(
                                item.total
                              )}
                            </strong>
                          </div>
                        );
                      }
                    )}
                  </div>
                )}
              </section>
              </div>

              <section className="report-panel wave-report-panel">
                <div className="report-panel-header wave-header">
                  <div>
                    <span>
                      SIX MONTH TREND
                    </span>

                    <h2>
                      Income vs Expenses
                    </h2>

                    <p>
                      Compare your income
                      and spending movement
                      across the last six
                      months.
                    </p>
                  </div>

                  <div className="chart-legend">
                    <span>
                      <i className="income-dot" />
                      Income
                    </span>

                    <span>
                      <i className="expense-dot" />
                      Expenses
                    </span>
                  </div>
                </div>

                {!chartData.length ? (
                  <div className="report-empty">
                    No six-month trend data
                    available.
                  </div>
                ) : (
                  <div className="wave-chart-container">
                    <div className="wave-chart-scroll">
                      <svg
                        className="wave-chart"
                        viewBox={`0 0 ${graphWidth} ${graphHeight}`}
                        role="img"
                        aria-label="Income versus expenses over six months"
                      >
                        <defs>
                          <linearGradient
                            id="incomeAreaGradient"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="0%"
                              stopColor="#6B8F72"
                              stopOpacity="0.3"
                            />

                            <stop
                              offset="100%"
                              stopColor="#6B8F72"
                              stopOpacity="0"
                            />
                          </linearGradient>

                          <linearGradient
                            id="expenseAreaGradient"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="0%"
                              stopColor="#C9A96A"
                              stopOpacity="0.25"
                            />

                            <stop
                              offset="100%"
                              stopColor="#C9A96A"
                              stopOpacity="0"
                            />
                          </linearGradient>
                        </defs>

                        {[0, 1, 2, 3].map(
                          (line) => {
                            const y =
                              graphPaddingTop +
                              (line *
                                (graphHeight -
                                  graphPaddingTop -
                                  graphPaddingBottom)) /
                                3;

                            return (
                              <line
                                key={line}
                                className="wave-grid-line"
                                x1={
                                  graphPaddingX
                                }
                                x2={
                                  graphWidth -
                                  graphPaddingX
                                }
                                y1={y}
                                y2={y}
                              />
                            );
                          }
                        )}

                        <path
                          className="wave-area income-area"
                          d={incomeArea}
                        />

                        <path
                          className="wave-area expense-area"
                          d={expenseArea}
                        />

                        <path
                          className="wave-line income-wave"
                          d={incomePath}
                        />

                        <path
                          className="wave-line expense-wave"
                          d={expensePath}
                        />

                        {incomePoints.map(
                          (
                            point,
                            index
                          ) => (
                            <g
                              key={`income-${index}`}
                              className="wave-point-group"
                            >
                              <circle
                                className="wave-point income-point"
                                cx={
                                  point.x
                                }
                                cy={
                                  point.y
                                }
                                r="5"
                              >
                                <title>
                                  {`${point.month} ${point.year} - Income: Rs. ${formatMoney(
                                    point.value
                                  )}`}
                                </title>
                              </circle>
                            </g>
                          )
                        )}

                        {expensePoints.map(
                          (
                            point,
                            index
                          ) => (
                            <g
                              key={`expense-${index}`}
                              className="wave-point-group"
                            >
                              <circle
                                className="wave-point expense-point"
                                cx={
                                  point.x
                                }
                                cy={
                                  point.y
                                }
                                r="5"
                              >
                                <title>
                                  {`${point.month} ${point.year} - Expenses: Rs. ${formatMoney(
                                    point.value
                                  )}`}
                                </title>
                              </circle>
                            </g>
                          )
                        )}

                        {chartData.map(
                          (
                            item,
                            index
                          ) => {
                            const point =
                              incomePoints[
                                index
                              ];

                            return (
                              <g
                                key={`${item.month}-${item.year}`}
                              >
                                <text
                                  className="wave-month-label"
                                  x={
                                    point.x
                                  }
                                  y={
                                    graphHeight -
                                    22
                                  }
                                  textAnchor="middle"
                                >
                                  {
                                    item.month
                                  }
                                </text>

                                <text
                                  className="wave-year-label"
                                  x={
                                    point.x
                                  }
                                  y={
                                    graphHeight -
                                    7
                                  }
                                  textAnchor="middle"
                                >
                                  {
                                    item.year
                                  }
                                </text>
                              </g>
                            );
                          }
                        )}
                      </svg>
                    </div>
                  </div>
                )}
              </section>

              <section className="report-panel filtered-transactions-panel">
                <div className="report-panel-header">
                  <div>
                    <span>
                      FILTER RESULTS
                    </span>

                    <h2>
                      Filtered Transactions
                    </h2>

                    <p>
                      Transactions matching
                      your selected report
                      filters.
                    </p>
                  </div>

                  <div className="filtered-record-count">
                    <FaReceipt />
                    {report
                      .filtered_summary
                      ?.total_records ||
                      filteredTransactions.length}{" "}
                    Records
                  </div>
                </div>

                <div className="filtered-summary">
                  <div className="filtered-summary-card income">
                    <span>
                      Income
                    </span>

                    <strong>
                      Rs.{" "}
                      {formatMoney(
                        report
                          .filtered_summary
                          ?.total_income
                      )}
                    </strong>
                  </div>

                  <div className="filtered-summary-card expense">
                    <span>
                      Expenses
                    </span>

                    <strong>
                      Rs.{" "}
                      {formatMoney(
                        report
                          .filtered_summary
                          ?.total_expenses
                      )}
                    </strong>
                  </div>

                  <div className="filtered-summary-card balance">
                    <span>
                      Balance
                    </span>

                    <strong>
                      Rs.{" "}
                      {formatMoney(
                        report
                          .filtered_summary
                          ?.balance
                      )}
                    </strong>
                  </div>
                </div>

                {!filteredTransactions.length ? (
                  <div className="report-empty">
                    No transactions match
                    the selected filters.
                  </div>
                ) : (
                  <>
                    <div className="filtered-table-wrapper">
                      <table className="filtered-table">
                        <thead>
                          <tr>
                            <th>Date</th>
                            <th>
                              Description
                            </th>
                            <th>
                              Category
                            </th>
                            <th>Type</th>
                            <th>
                              Amount
                            </th>
                          </tr>
                        </thead>

                        <tbody>
                          {paginatedTransactions.map(
                            (
                              transaction,
                              index
                            ) => (
                              <tr
                                key={
                                  transaction.id
                                }
                                style={{
                                  "--row-delay": `${index * 35}ms`,
                                }}
                              >
                                <td>
                                  {transaction.transaction_date
                                    ? new Date(
                                        transaction.transaction_date
                                      ).toLocaleDateString(
                                        "en-PK"
                                      )
                                    : "-"}
                                </td>

                                <td>
                                  <strong className="transaction-description">
                                    {transaction.description ||
                                      "No description"}
                                  </strong>
                                </td>

                                <td>
                                  {transaction
                                    .category
                                    ?.name ||
                                    "-"}
                                </td>

                                <td>
                                  <span
                                    className={`transaction-type-badge ${transaction.type}`}
                                  >
                                    {transaction.type ===
                                    "income"
                                      ? "Income"
                                      : "Expense"}
                                  </span>
                                </td>

                                <td
                                  className={
                                    transaction.type ===
                                    "income"
                                      ? "filtered-income"
                                      : "filtered-expense"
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
                                </td>
                              </tr>
                            )
                          )}
                        </tbody>
                      </table>
                    </div>

                    <div className="report-pagination">
                      <div className="pagination-info">
                        Showing{" "}
                        <strong>
                          {firstRecordIndex +
                            1}
                        </strong>{" "}
                        -{" "}
                        <strong>
                          {Math.min(
                            lastRecordIndex,
                            filteredTransactions.length
                          )}
                        </strong>{" "}
                        of{" "}
                        <strong>
                          {
                            filteredTransactions.length
                          }
                        </strong>
                      </div>

                      <div className="pagination-controls">
                        <button
                          type="button"
                          className="pagination-arrow"
                          disabled={
                            safeCurrentPage ===
                            1
                          }
                          onClick={() =>
                            goToPage(
                              safeCurrentPage -
                                1
                            )
                          }
                          aria-label="Previous page"
                        >
                          <FaArrowLeft />
                        </button>

                        {Array.from(
                          {
                            length:
                              totalPages,
                          },
                          (_, index) =>
                            index + 1
                        ).map(
                          (pageNumber) => (
                            <button
                              type="button"
                              key={
                                pageNumber
                              }
                              className={`pagination-number ${
                                safeCurrentPage ===
                                pageNumber
                                  ? "active"
                                  : ""
                              }`}
                              onClick={() =>
                                goToPage(
                                  pageNumber
                                )
                              }
                            >
                              {
                                pageNumber
                              }
                            </button>
                          )
                        )}

                        <button
                          type="button"
                          className="pagination-arrow"
                          disabled={
                            safeCurrentPage ===
                            totalPages
                          }
                          onClick={() =>
                            goToPage(
                              safeCurrentPage +
                                1
                            )
                          }
                          aria-label="Next page"
                        >
                          <FaArrowRight />
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </section>

            </>
          ) : null}
        </div>
      </main>
    </div>
  );
}

export default Reports;