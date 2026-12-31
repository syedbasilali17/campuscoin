import { useEffect, useState } from "react";



import {



  FaWallet,



  FaLightbulb,



  FaChartPie,



  FaArrowTrendUp,



  FaArrowTrendDown,



  FaTriangleExclamation,



  FaClockRotateLeft,



  FaBookmark,



  FaRegBookmark,



} from "react-icons/fa6";







import DashboardSidebar from "../components/DashboardSidebar";



import api from "../api/axios";



import "../styles/Insights.css";







function Insights() {



  const today = new Date();







  const [month, setMonth] = useState(



    today.getMonth() + 1



  );







  const [year, setYear] = useState(



    today.getFullYear()



  );







  const [insight, setInsight] = useState(null);



  const [history, setHistory] = useState([]);



  const [forecast, setForecast] = useState(null);

  const [forecastLoading, setForecastLoading] = useState(true);

  const [forecastError, setForecastError] = useState("");







  const [loading, setLoading] = useState(true);



  const [bookmarkingId, setBookmarkingId] =



    useState(null);







  const [error, setError] = useState("");



  const [message, setMessage] = useState("");

  const [historyPage, setHistoryPage] = useState(1);
  const HISTORY_PER_PAGE = 10;

  const historyTotalPages = Math.max(
    1,
    Math.ceil(history.length / HISTORY_PER_PAGE)
  );

  const safeHistoryPage = Math.min(historyPage, historyTotalPages);
  const historyStartIndex =
    (safeHistoryPage - 1) * HISTORY_PER_PAGE;

  const paginatedHistory = history.slice(
    historyStartIndex,
    historyStartIndex + HISTORY_PER_PAGE
  );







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



  const fetchInsights = async () => {



    try {



      setLoading(true);



      setError("");







      const response = await api.get(



        `/insights?month=${month}&year=${year}`



      );







      setInsight(



        response.data.insight || null



      );







      setHistory(



        response.data.history || []



      );



    } catch (err) {



      console.error(



        "Insight Error:",



        err



      );







      setError(



        err.response?.data?.message ||



          "Could not load financial insights."



      );



    } finally {



      setLoading(false);



    }



  };

  const fetchForecast = async () => {

    try {

      setForecastLoading(true);

      setForecastError("");



      const response = await api.get("/forecast/next-month");



      if (response.data?.success && response.data?.has_enough_data && response.data?.forecast) {

        setForecast(response.data.forecast);

      } else {

        setForecast(null);

        setForecastError(

          response.data?.message ||

          "Add more expense transactions to generate a forecast."

        );

      }

    } catch (err) {

      console.error("Forecast Error:", err);

      setForecast(null);

      setForecastError(

        err.response?.data?.message ||

        "Could not load spending forecast."

      );

    } finally {

      setForecastLoading(false);

    }

  };









  useEffect(() => {



    fetchInsights();



  }, [month, year]);



  useEffect(() => {

    fetchForecast();

  }, []);

  useEffect(() => {
    setHistoryPage(1);
  }, [month, year, history.length]);

  useEffect(() => {
    if (loading) return;

    const elements = document.querySelectorAll(".insight-animate");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.14,
        rootMargin: "0px 0px -35px 0px",
      }
    );

    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, [loading, forecast, safeHistoryPage]);






  const toggleBookmark = async (id) => {



    if (!id || bookmarkingId) {



      return;



    }







    try {



      setBookmarkingId(id);



      setMessage("");



      setError("");







      const response = await api.patch(



        `/insights/${id}/bookmark`



      );







      const newBookmarkState =



        Boolean(



          response.data.insight



            ?.is_bookmarked



        );






      setInsight((current) => {



        if (



          !current ||



          current.id !== id



        ) {



          return current;



        }







        return {



          ...current,



          is_bookmarked:



            newBookmarkState,



        };



      });




      setHistory((currentHistory) =>



        currentHistory.map((item) =>



          item.id === id



            ? {



                ...item,



                is_bookmarked:



                  newBookmarkState,



              }



            : item



        )



      );







      setMessage(



        response.data.message ||



          (newBookmarkState



            ? "Insight bookmarked successfully."



            : "Insight removed from bookmarks.")



      );



    } catch (err) {



      console.error(



        "Bookmark Error:",



        err



      );







      setError(



        err.response?.data?.message ||



          "Could not update bookmark."



      );



    } finally {



      setBookmarkingId(null);



    }



  };







  const formatMoney = (value) => {



    return Number(



      value || 0



    ).toLocaleString("en-PK", {



      minimumFractionDigits: 2,



      maximumFractionDigits: 2,



    });



  };







  return (



    <div className="insights-layout">



      <DashboardSidebar />







      <main className="insights-main">







  







        <header className="insights-header">



          <div>



            <span className="insights-label">



              SMART FINANCIAL ANALYSIS



            </span>







            <h1>



              Financial Insights



            </h1>







            <p>



              Understand your spending



              patterns and discover practical



              ways to improve your savings.



            </p>



          </div>







          <div className="insight-period">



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



              min="2000"



              max="2100"



              value={year}



              onChange={(e) =>



                setYear(



                  Number(e.target.value)



                )



              }



            />



          </div>



        </header>














        {message && (



          <div className="insight-success">



            {message}



          </div>



        )}














        {error && (



          <div className="insight-error">



            {error}



          </div>



        )}











        {loading ? (



          <div className="insight-loading">



            <div className="insight-loader"></div>







            <p>



              Analyzing your finances...



            </p>



          </div>



        ) : insight ? (



          <>














            <section className="insight-summary-card requirement-highlight insight-animate">







              <div className="summary-icon">



                <FaLightbulb />



              </div>







              <div className="summary-content">
                  <div className="requirement-badge">
                    <span className="requirement-badge-dot"></span>
                    REQUIREMENT INCLUDED
                  </div>



                <span>



                  MONTHLY SUMMARY



                </span>







                <h2>



                  {insight.month_name}{" "}



                  {insight.year}



                </h2>







                <p>



                  {insight.summary}



                </p>



              </div>







              <button



                type="button"



                className={`insight-bookmark-btn ${



                  insight.is_bookmarked



                    ? "bookmarked"



                    : ""



                }`}



                disabled={



                  bookmarkingId ===



                  insight.id



                }



                onClick={() =>



                  toggleBookmark(



                    insight.id



                  )



                }



                title={



                  insight.is_bookmarked



                    ? "Remove bookmark"



                    : "Bookmark insight"



                }



              >



                {insight.is_bookmarked ? (



                  <FaBookmark />



                ) : (



                  <FaRegBookmark />



                )}







                <span>



                  {bookmarkingId ===



                  insight.id



                    ? "Saving..."



                    : insight.is_bookmarked



                    ? "Bookmarked"



                    : "Bookmark"}



                </span>



              </button>







            </section>













            <section className="insight-metrics insight-animate">







              <article className="insight-metric-card">



                <div className="metric-icon">



                  <FaWallet />



                </div>







                <span>



                  Monthly Balance



                </span>







                <strong>



                  Rs.{" "}



                  {formatMoney(



                    insight.balance



                  )}



                </strong>







                <small>



                  Income Rs.{" "}



                  {formatMoney(



                    insight.total_income



                  )}



                </small>



              </article>







              <article className="insight-metric-card">



                <div className="metric-icon">



                  <FaArrowTrendUp />



                </div>







                <span>



                  Savings Rate



                </span>







                <strong>



                  {insight.savings_rate}%



                </strong>







                <small>



                  Based on this month's



                  income



                </small>



              </article>







              <article className="insight-metric-card">



                <div className="metric-icon">



                  <FaChartPie />



                </div>







                <span>



                  Top Spending



                </span>







                <strong>



                  {insight.top_category



                    ?.name ||



                    "No spending"}



                </strong>







                <small>



                  {insight.top_category



                    ? `Rs. ${formatMoney(



                        insight



                          .top_category



                          .amount



                      )}`



                    : "No expense recorded"}



                </small>



              </article>







              <article className="insight-metric-card">



                <div className="metric-icon">



                  {insight.expense_change !==



                    null &&



                  Number(



                    insight.expense_change



                  ) > 0 ? (



                    <FaArrowTrendUp />



                  ) : (



                    <FaArrowTrendDown />



                  )}



                </div>







                <span>



                  Expense Change



                </span>







                <strong>



                  {insight.expense_change ===



                  null



                    ? "N/A"



                    : `${insight.expense_change}%`}



                </strong>







                <small>



                  Compared with previous



                  month



                </small>



              </article>







            </section>










            <section className="insight-grid">








              <article className="insight-panel requirement-highlight growth-highlight insight-animate">
                  <div className="requirement-badge panel-requirement-badge">
                    <span className="requirement-badge-dot"></span>
                    REQUIREMENT INCLUDED
                  </div>



                <div className="insight-panel-heading">







                  <div className="panel-icon">



                    <FaTriangleExclamation />



                  </div>







                  <div>



                    <span>



                      SPENDING ANALYSIS



                    </span>







                    <h2>



                      Growth Flags



                    </h2>



                  </div>







                </div>







                <div className="insight-list">



                  {insight.growth_flags?.map(



                    (flag, index) => (



                      <div



                        className="insight-list-item"



                        key={index}



                      >



                        <span className="insight-dot"></span>







                        <p>



                          {flag}



                        </p>



                      </div>



                    )



                  )}



                </div>



              </article>












              <article className="insight-panel requirement-highlight recommendation-highlight insight-animate">
                  <div className="requirement-badge panel-requirement-badge">
                    <span className="requirement-badge-dot"></span>
                    REQUIREMENT INCLUDED
                  </div>



                <div className="insight-panel-heading">







                  <div className="panel-icon">



                    <FaLightbulb />



                  </div>







                  <div>



                    <span>



                      SMART SAVING TIPS



                    </span>







                    <h2>



                      Recommendations



                    </h2>



                  </div>







                </div>







                <div className="insight-list">



                  {insight.recommendations?.map(



                    (tip, index) => (



                      <div



                        className="insight-list-item"



                        key={index}



                      >



                        <span className="insight-dot"></span>







                        <p>



                          {tip}



                        </p>



                      </div>



                    )



                  )}



                </div>



              </article>







            </section>



            <section className="forecast-section insight-animate">

              <div className="forecast-heading">

                <div className="forecast-heading-icon"><FaArrowTrendUp /></div>

                <div>

                  <span>PREDICTIVE ANALYSIS</span>

                  <h2>Next Month Spending Forecast</h2>

                  <p>Estimated from your recent CampusCoin transaction history.</p>

                </div>

              </div>



              {forecastLoading ? (

                <div className="forecast-loading">

                  <div className="forecast-mini-loader"></div>

                  <span>Calculating forecast...</span>

                </div>

              ) : forecast ? (

                <>

                  <div className="forecast-main-grid">

                    <div className="forecast-primary-card">

                      <span className="forecast-card-label">ESTIMATED SPENDING</span>

                      <h3>{forecast.month} {forecast.year}</h3>

                      <strong>Rs. {formatMoney(forecast.estimated_spending)}</strong>

                      <p>{forecast.message}</p>

                    </div>



                    <div className="forecast-stat-card">

                      <span>Recent Average</span>

                      <strong>Rs. {formatMoney(forecast.average_monthly_spending)}</strong>

                      <small>Average from recent monthly expenses</small>

                    </div>



                    <div className="forecast-stat-card">

                      <span>Spending Trend</span>

                      <strong className={`forecast-trend ${forecast.trend || "stable"}`}>

                        {forecast.trend === "increasing" ? "↑ " : forecast.trend === "decreasing" ? "↓ " : "→ "}

                        {forecast.trend ? forecast.trend.charAt(0).toUpperCase() + forecast.trend.slice(1) : "Stable"}

                      </strong>

                      <small>{Number(forecast.trend_percentage || 0).toFixed(1)}% recent change</small>

                    </div>



                    <div className="forecast-stat-card">

                      <span>Forecast Confidence</span>

                      <strong className="forecast-confidence">

                        {forecast.confidence ? forecast.confidence.charAt(0).toUpperCase() + forecast.confidence.slice(1) : "Low"}

                      </strong>

                      <small>Based on {forecast.months_analyzed || 0} month(s) of history</small>

                    </div>

                  </div>



                  {forecast.category_forecast?.length > 0 && (

                    <div className="forecast-categories">

                      <div className="forecast-category-header">

                        <div><span>EXPECTED DISTRIBUTION</span><h3>Category Forecast</h3></div>

                        <small>Estimated share of next month's expenses</small>

                      </div>



                      <div className="forecast-category-list">

                        {forecast.category_forecast.slice(0, 5).map((item, index) => (

                          <div className="forecast-category-item" key={`${item.category}-${index}`}>

                            <div className="forecast-category-info">

                              <div>

                                <strong>{item.category}</strong>

                                <span>{item.share_percentage}% of predicted spending</span>

                              </div>

                              <strong>Rs. {formatMoney(item.estimated_amount)}</strong>

                            </div>

                            <div className="forecast-progress">

                              <div className="forecast-progress-fill"

                                style={{ width: `${Math.min(Number(item.share_percentage || 0), 100)}%` }}>

                              </div>

                            </div>

                          </div>

                        ))}

                      </div>

                    </div>

                  )}

                </>

              ) : (

                <div className="forecast-empty">

                  <FaChartPie />

                  <div>

                    <strong>Forecast not available yet</strong>

                    <p>{forecastError || "Add more expense transactions to generate your next-month forecast."}</p>

                  </div>

                </div>

              )}

            </section>








            <section className="insight-history insight-animate">







              <div className="insight-history-heading">







                <div className="panel-icon">



                  <FaClockRotateLeft />



                </div>







                <div>



                  <span>



                    PREVIOUS ANALYSIS



                  </span>







                  <h2>



                    Insight History



                  </h2>



                </div>







              </div>







              {history.length === 0 ? (



                <div className="history-empty">



                  No previous insights



                  available yet.



                </div>



              ) : (



                <div className="history-list">







                  {paginatedHistory.map((item) => (



                    <div



                     className={`history-item ${
  item.is_bookmarked ? "history-bookmarked" : ""
}`}



                      key={item.id}



                    >







                      <div className="history-date">



                        <span>



                          {monthNames[



                            Number(



                              item.month



                            ) - 1



                          ]?.slice(0, 3)}



                        </span>







                        <strong>



                          {item.year}



                        </strong>



                      </div>







                      <div className="history-content">



                        <h3>



                          {



                            monthNames[



                              Number(



                                item.month



                              ) - 1



                            ]



                          }{" "}



                          {item.year}



                        </h3>







                        <p>



                          {item.summary}



                        </p>



                      </div>







                      <button



                        type="button"



                        className={`history-bookmark-btn ${



                          item.is_bookmarked



                            ? "bookmarked"



                            : ""



                        }`}



                        disabled={



                          bookmarkingId ===



                          item.id



                        }



                        onClick={() =>



                          toggleBookmark(



                            item.id



                          )



                        }



                        title={



                          item.is_bookmarked



                            ? "Remove bookmark"



                            : "Bookmark insight"



                        }



                      >



                        {item.is_bookmarked ? (



                          <FaBookmark />



                        ) : (



                          <FaRegBookmark />



                        )}



                      </button>







                    </div>



                  ))}







                </div>



              )}







            

              {history.length > HISTORY_PER_PAGE && (
                <div className="insight-pagination">
                  <div className="insight-pagination-info">
                    Showing{" "}
                    <strong>
                      {historyStartIndex + 1}-
                      {Math.min(
                        historyStartIndex + HISTORY_PER_PAGE,
                        history.length
                      )}
                    </strong>{" "}
                    of <strong>{history.length}</strong>
                  </div>

                  <div className="insight-pagination-controls">
                    <button
                      type="button"
                      onClick={() =>
                        setHistoryPage((page) => Math.max(1, page - 1))
                      }
                      disabled={safeHistoryPage === 1}
                      aria-label="Previous history page"
                    >
                      ‹
                    </button>

                    {Array.from(
                      { length: historyTotalPages },
                      (_, index) => index + 1
                    ).map((pageNumber) => (
                      <button
                        type="button"
                        key={pageNumber}
                        className={
                          pageNumber === safeHistoryPage ? "active" : ""
                        }
                        onClick={() => setHistoryPage(pageNumber)}
                      >
                        {pageNumber}
                      </button>
                    ))}

                    <button
                      type="button"
                      onClick={() =>
                        setHistoryPage((page) =>
                          Math.min(historyTotalPages, page + 1)
                        )
                      }
                      disabled={safeHistoryPage === historyTotalPages}
                      aria-label="Next history page"
                    >
                      ›
                    </button>
                  </div>
                </div>
              )}
</section>








            <p className="insight-disclaimer">



              Insights and forecasts are based on your



              recorded CampusCoin transactions



              and are provided as financial



              guidance only.



            </p>







          </>



        ) : null}







      </main>



    </div>



  );



}







export default Insights;