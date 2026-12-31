import { useEffect, useState } from "react";
import {
  FaBookmark,
  FaRegBookmark,
  FaChevronLeft,
  FaChevronRight,
  FaWallet,
  FaArrowTrendUp,
  FaScaleBalanced,
} from "react-icons/fa6";
import DashboardSidebar from "../components/DashboardSidebar";
import api from "../api/axios";
import "../styles/Bookmarks.css";

function Bookmarks() {
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState(null);
  const [error, setError] = useState("");


  const [currentPage, setCurrentPage] = useState(1);

  const ITEMS_PER_PAGE = 4;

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


  const fetchBookmarks = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/insights/bookmarked");

      setBookmarks(response.data.bookmarks || []);
    } catch (err) {
      console.error("Bookmarks Error:", err);

      setError(
        err.response?.data?.message ||
          "Could not load your bookmarked insights."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookmarks();
  }, []);

  const removeBookmark = async (id) => {
    if (!id || removingId) return;

    try {
      setRemovingId(id);
      setError("");

      await api.patch(`/insights/${id}/bookmark`);

      setBookmarks((current) =>
        current.filter((item) => item.id !== id)
      );
    } catch (err) {
      console.error("Remove Bookmark Error:", err);

      setError(
        err.response?.data?.message ||
          "Could not remove this bookmark."
      );
    } finally {
      setRemovingId(null);
    }
  };

  const formatMoney = (value) =>
    Number(value || 0).toLocaleString("en-PK", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const totalPages = Math.max(
    1,
    Math.ceil(bookmarks.length / ITEMS_PER_PAGE)
  );

  const safeCurrentPage = Math.min(
    currentPage,
    totalPages
  );

  const startIndex =
    (safeCurrentPage - 1) * ITEMS_PER_PAGE;

  const endIndex =
    startIndex + ITEMS_PER_PAGE;

  const paginatedBookmarks =
    bookmarks.slice(startIndex, endIndex);


  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [bookmarks.length, currentPage, totalPages]);

  useEffect(() => {
    if (loading) return;

    const elements =
      document.querySelectorAll(
        ".bookmark-scroll-animate"
      );

    const observer =
      new IntersectionObserver(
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

    elements.forEach((element) =>
      observer.observe(element)
    );

    return () =>
      observer.disconnect();
  }, [
    loading,
    safeCurrentPage,
    bookmarks.length,
  ]);


  const changePage = (page) => {
    if (
      page < 1 ||
      page > totalPages ||
      page === safeCurrentPage
    ) {
      return;
    }

    setCurrentPage(page);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <div className="bookmarks-layout">
      <DashboardSidebar />

      <main className="bookmarks-main">


        <header className="bookmarks-header bookmark-scroll-animate">
          <div className="bookmarks-heading">
            <span className="bookmarks-eyebrow">
              SAVED INSIGHTS
            </span>

            <h1>My Bookmarks</h1>

            <p>
              Your saved financial insights are
              collected here so you can review
              important spending patterns and
              recommendations anytime.
            </p>
          </div>

          <div className="bookmarks-total">
            <div className="bookmarks-total-icon">
              <FaBookmark />
            </div>

            <div>
              <strong>
                {bookmarks.length}
              </strong>

              <span>
                Saved Insights
              </span>
            </div>
          </div>
        </header>


        {error && (
          <div className="bookmarks-error">
            {error}
          </div>
        )}


        {loading ? (
          <div className="bookmarks-loading">
            <div className="bookmarks-loader" />

            <p>
              Loading saved insights...
            </p>
          </div>
        ) : bookmarks.length === 0 ? (


          <section className="bookmarks-empty bookmark-scroll-animate">
            <div className="bookmarks-empty-icon">
              <FaRegBookmark />
            </div>

            <span className="empty-label">
              SAVED INSIGHTS
            </span>

            <h2>
              No bookmarks yet
            </h2>

            <p>
              Bookmark an insight from the
              Financial Insights page and it
              will appear here.
            </p>
          </section>
        ) : (
          <>


            <section className="bookmarks-grid">
              {paginatedBookmarks.map(
                (item, index) => (
                  <article
                    className="bookmark-card bookmark-scroll-animate"
                    key={item.id}
                    style={{
                      "--bookmark-delay":
                        `${index * 80}ms`,
                    }}
                  >



                    <div className="bookmark-card-top">
                      <div>
                        <span className="bookmark-period-label">
                          MONTHLY INSIGHT
                        </span>

                        <h2>
                          {monthNames[
                            Number(item.month) - 1
                          ] || "Month"}{" "}
                          {item.year}
                        </h2>
                      </div>

                      <button
                        type="button"
                        className="bookmark-remove-btn"
                        onClick={() =>
                          removeBookmark(item.id)
                        }
                        disabled={
                          removingId === item.id
                        }
                        title="Remove bookmark"
                      >
                        <FaBookmark />

                        <span>
                          {removingId === item.id
                            ? "Removing..."
                            : "Remove"}
                        </span>
                      </button>
                    </div>


                    <p className="bookmark-summary">
                      {item.summary}
                    </p>


                    <div className="bookmark-stats">

                      <div className="bookmark-stat">
                        <span className="bookmark-stat-icon">
                          <FaArrowTrendUp />
                        </span>

                        <div>
                          <span>
                            Income
                          </span>

                          <strong>
                            Rs.{" "}
                            {formatMoney(
                              item.total_income
                            )}
                          </strong>
                        </div>
                      </div>

                      <div className="bookmark-stat">
                        <span className="bookmark-stat-icon">
                          <FaWallet />
                        </span>

                        <div>
                          <span>
                            Expenses
                          </span>

                          <strong>
                            Rs.{" "}
                            {formatMoney(
                              item.total_expenses
                            )}
                          </strong>
                        </div>
                      </div>

                      <div className="bookmark-stat">
                        <span className="bookmark-stat-icon">
                          <FaScaleBalanced />
                        </span>

                        <div>
                          <span>
                            Balance
                          </span>

                          <strong>
                            Rs.{" "}
                            {formatMoney(
                              item.balance
                            )}
                          </strong>
                        </div>
                      </div>
                    </div>


                    {item.top_category && (
                      <div className="bookmark-top-category">
                        <div>
                          <span>
                            TOP SPENDING CATEGORY
                          </span>

                          <strong>
                            {item.top_category}
                          </strong>
                        </div>

                        <div className="top-category-dot" />
                      </div>
                    )}


                    {Array.isArray(
                      item.growth_flags
                    ) &&
                      item.growth_flags.length >
                        0 && (
                        <div className="bookmark-section">
                          <div className="bookmark-section-heading">
                            <span className="section-line" />

                            <h3>
                              Spending Patterns
                            </h3>
                          </div>

                          <ul>
                            {item.growth_flags.map(
                              (flag, index) => (
                                <li
                                  key={`${item.id}-flag-${index}`}
                                >
                                  {flag}
                                </li>
                              )
                            )}
                          </ul>
                        </div>
                      )}

                    {Array.isArray(
                      item.recommendations
                    ) &&
                      item.recommendations
                        .length > 0 && (
                        <div className="bookmark-section bookmark-recommendations">
                          <div className="bookmark-section-heading">
                            <span className="section-line" />

                            <h3>
                              Recommendations
                            </h3>
                          </div>

                          <ul>
                            {item.recommendations.map(
                              (tip, index) => (
                                <li
                                  key={`${item.id}-tip-${index}`}
                                >
                                  {tip}
                                </li>
                              )
                            )}
                          </ul>
                        </div>
                      )}
                  </article>
                )
              )}
            </section>


            {bookmarks.length >
              ITEMS_PER_PAGE && (
              <div className="bookmarks-pagination bookmark-scroll-animate">

                <div className="bookmarks-pagination-info">
                  Showing{" "}
                  <strong>
                    {startIndex + 1}-
                    {Math.min(
                      endIndex,
                      bookmarks.length
                    )}
                  </strong>{" "}
                  of{" "}
                  <strong>
                    {bookmarks.length}
                  </strong>{" "}
                  saved insights
                </div>

                <div className="bookmarks-pagination-controls">

                  <button
                    type="button"
                    className="pagination-arrow"
                    onClick={() =>
                      changePage(
                        safeCurrentPage - 1
                      )
                    }
                    disabled={
                      safeCurrentPage === 1
                    }
                    aria-label="Previous page"
                  >
                    <FaChevronLeft />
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
                          pageNumber ===
                          safeCurrentPage
                            ? "active"
                            : ""
                        }`}
                        onClick={() =>
                          changePage(
                            pageNumber
                          )
                        }
                      >
                        {pageNumber}
                      </button>
                    )
                  )}

                  <button
                    type="button"
                    className="pagination-arrow"
                    onClick={() =>
                      changePage(
                        safeCurrentPage + 1
                      )
                    }
                    disabled={
                      safeCurrentPage ===
                      totalPages
                    }
                    aria-label="Next page"
                  >
                    <FaChevronRight />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default Bookmarks;