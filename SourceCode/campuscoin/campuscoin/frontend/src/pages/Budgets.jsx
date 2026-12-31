import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  FaBullseye,
  FaEdit,
  FaTrash,
  FaArrowLeft,
  FaExclamationTriangle,
  FaCheckCircle,
  FaChartLine,
  FaWallet,
  FaPlus,
  FaTimes,
} from "react-icons/fa";

import api from "../api/axios";
import DashboardSidebar from "../components/DashboardSidebar";
import "../styles/Budgets.css";


function Budgets() {
  const navigate = useNavigate();

  const today = new Date();

  const [categories, setCategories] = useState([]);
  const [budgets, setBudgets] = useState([]);

  const [categoryId, setCategoryId] = useState("");
  const [amount, setAmount] = useState("");

  const [month, setMonth] = useState(
    today.getMonth() + 1
  );

  const [year, setYear] = useState(
    today.getFullYear()
  );

  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");


  const fetchCategories = async () => {
    try {
      const response = await api.get(
        "/categories"
      );

      const allCategories =
        response.data.categories || [];

      const expenseCategories =
        allCategories.filter(
          (category) =>
            category.type === "expense"
        );

      setCategories(expenseCategories);
    } catch (error) {
      console.error(
        "Category Error:",
        error
      );
    }
  };


  const fetchBudgets = async () => {
    try {
      setLoading(true);

      const response = await api.get(
        `/budgets?month=${month}&year=${year}`
      );

      setBudgets(
        response.data.budgets || []
      );

      setError("");
    } catch (error) {
      console.error(
        "Budget Error:",
        error
      );

      setError(
        error.response?.data?.message ||
          "Could not load budgets."
      );
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    fetchCategories();
  }, []);


  useEffect(() => {
    fetchBudgets();
  }, [month, year]);



  const resetForm = () => {
    setCategoryId("");
    setAmount("");
    setEditingId(null);
  };


  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (!amount || Number(amount) <= 0) {
      setError(
        "Please enter a valid budget amount."
      );

      return;
    }

    if (!editingId && !categoryId) {
      setError(
        "Please select a category."
      );

      return;
    }

    try {
      setSaving(true);

      if (editingId) {
        await api.put(
          `/budgets/${editingId}`,
          {
            amount: Number(amount),
          }
        );

        setMessage(
          "Budget updated successfully."
        );
      } else {
        await api.post("/budgets", {
          category_id:
            Number(categoryId),

          amount:
            Number(amount),

          month:
            Number(month),

          year:
            Number(year),
        });

        setMessage(
          "Budget created successfully."
        );
      }

      resetForm();

      await fetchBudgets();
    } catch (error) {
      console.error(error);

      setError(
        error.response?.data?.message ||
          Object.values(
            error.response?.data?.errors ||
              {}
          )?.[0]?.[0] ||
          "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  };



  const startEdit = (budget) => {
    setEditingId(budget.id);

    setCategoryId(
      budget.category.id
    );

    setAmount(budget.amount);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };



  const deleteBudget = async (id) => {
    const confirmed =
      window.confirm(
        "Are you sure you want to delete this budget?"
      );

    if (!confirmed) {
      return;
    }

    try {
      await api.delete(
        `/budgets/${id}`
      );

      setMessage(
        "Budget deleted successfully."
      );

      if (editingId === id) {
        resetForm();
      }

      await fetchBudgets();
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Could not delete budget."
      );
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



  const getStatusText = (status) => {
    if (status === "exceeded") {
      return "Exceeded";
    }

    if (status === "near_limit") {
      return "Near Limit";
    }

    return "Safe";
  };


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


  const exceededBudgets =
    budgets.filter(
      (budget) =>
        budget.status === "exceeded"
    );


  const nearLimitBudgets =
    budgets.filter(
      (budget) =>
        budget.status === "near_limit"
    );


  const safeBudgets =
    budgets.filter(
      (budget) =>
        budget.status !== "exceeded" &&
        budget.status !== "near_limit"
    );


  const totalBudget =
    budgets.reduce(
      (total, budget) =>
        total +
        Number(budget.amount || 0),
      0
    );


  const totalSpent =
    budgets.reduce(
      (total, budget) =>
        total +
        Number(budget.spent || 0),
      0
    );


  return (
    <div className="budget-layout">

      <DashboardSidebar />


      <main className="budget-main">



        <header className="budget-header">

          <div className="budget-header-copy">

            <span className="budget-label">
              BUDGET PLANNER
            </span>

            <h1>
              Monthly Budgets
            </h1>

            <p>
              Set spending limits and keep
              your monthly expenses under
              control.
            </p>

          </div>


          <button
            className="back-dashboard-btn"
            onClick={() =>
              navigate(
                "/student/dashboard"
              )
            }
          >
            <FaArrowLeft />

            Dashboard
          </button>

        </header>



        {exceededBudgets.length > 0 && (

          <section className="budget-warning-banner">

            <div className="budget-warning-icon">
              <FaExclamationTriangle />
            </div>


            <div className="budget-warning-content">

              <span>
                BUDGET ALERT
              </span>

              <h3>
                {exceededBudgets.length === 1
                  ? "1 budget has exceeded its limit"
                  : `${exceededBudgets.length} budgets have exceeded their limits`}
              </h3>

              <p>
                {exceededBudgets
                  .map(
                    (budget) =>
                      budget.category?.name
                  )
                  .join(", ")}
              </p>

            </div>


            <div className="budget-warning-count">
              {exceededBudgets.length}
            </div>

          </section>

        )}



        {message && (

          <div className="budget-success">

            <FaCheckCircle />

            <span>
              {message}
            </span>

            <button
              type="button"
              onClick={() =>
                setMessage("")
              }
            >
              <FaTimes />
            </button>

          </div>

        )}


        {error && (

          <div className="budget-error">

            <FaExclamationTriangle />

            <span>
              {error}
            </span>

            <button
              type="button"
              onClick={() =>
                setError("")
              }
            >
              <FaTimes />
            </button>

          </div>

        )}

        {!loading &&
          budgets.length > 0 && (

          <section className="budget-summary-grid">

            <article className="budget-summary-card">

              <div className="budget-summary-icon">
                <FaWallet />
              </div>

              <div>
                <span>
                  Total Budget
                </span>

                <strong>
                  Rs.{" "}
                  {formatMoney(
                    totalBudget
                  )}
                </strong>
              </div>

            </article>


            <article className="budget-summary-card">

              <div className="budget-summary-icon">
                <FaChartLine />
              </div>

              <div>
                <span>
                  Total Spent
                </span>

                <strong>
                  Rs.{" "}
                  {formatMoney(
                    totalSpent
                  )}
                </strong>
              </div>

            </article>


            <article className="budget-summary-card">

              <div className="budget-summary-icon safe">
                <FaCheckCircle />
              </div>

              <div>
                <span>
                  Safe Budgets
                </span>

                <strong>
                  {safeBudgets.length}
                </strong>
              </div>

            </article>


            <article className="budget-summary-card">

              <div className="budget-summary-icon warning">
                <FaExclamationTriangle />
              </div>

              <div>
                <span>
                  Need Attention
                </span>

                <strong>
                  {nearLimitBudgets.length +
                    exceededBudgets.length}
                </strong>
              </div>

            </article>

          </section>

        )}



        <section className="budget-form-card">

          <div className="budget-card-heading">

            <div className="budget-card-title">

              <div className="budget-card-icon">
                <FaBullseye />
              </div>


              <div>

                <span>
                  {editingId
                    ? "EDIT BUDGET"
                    : "NEW BUDGET"}
                </span>

                <h2>
                  {editingId
                    ? "Update Budget"
                    : "Set a Spending Limit"}
                </h2>

              </div>

            </div>

          </div>


          <form
            className="budget-form"
            onSubmit={handleSubmit}
          >

            <div className="budget-field">

              <label>
                Expense Category
              </label>

              <select
                value={categoryId}
                onChange={(e) =>
                  setCategoryId(
                    e.target.value
                  )
                }
                disabled={!!editingId}
              >
                <option value="">
                  Select category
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

            </div>


            <div className="budget-field">

              <label>
                Monthly Limit (Rs.)
              </label>

              <input
                type="number"
                min="0.01"
                step="0.01"
                placeholder="e.g. 5000"
                value={amount}
                onChange={(e) =>
                  setAmount(
                    e.target.value
                  )
                }
              />

            </div>


            <div className="budget-field">

              <label>
                Month
              </label>

              <select
                value={month}
                disabled={!!editingId}
                onChange={(e) =>
                  setMonth(
                    Number(
                      e.target.value
                    )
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

            </div>


            <div className="budget-field">

              <label>
                Year
              </label>

              <input
                type="number"
                value={year}
                disabled={!!editingId}
                onChange={(e) =>
                  setYear(
                    Number(
                      e.target.value
                    )
                  )
                }
              />

            </div>


            <div className="budget-form-actions">

              <button
                className="save-budget-btn"
                type="submit"
                disabled={saving}
              >

                {!saving && !editingId && (
                  <FaPlus />
                )}

                {!saving && editingId && (
                  <FaEdit />
                )}

                {saving
                  ? "Saving..."
                  : editingId
                  ? "Update Budget"
                  : "Set Budget"}

              </button>


              {editingId && (

                <button
                  type="button"
                  className="cancel-budget-btn"
                  onClick={resetForm}
                >
                  Cancel
                </button>

              )}

            </div>

          </form>

        </section>



        <section className="budget-list-section">

          <div className="budget-list-header">

            <div>

              <span>
                MONTHLY OVERVIEW
              </span>

              <h2>
                {monthNames[month - 1]}{" "}
                {year}
              </h2>

            </div>


            <div className="budget-count">
              {budgets.length}{" "}
              {budgets.length === 1
                ? "Budget"
                : "Budgets"}
            </div>

          </div>


          {loading ? (

            <div className="budget-loading">

              <span className="budget-loader" />

              <h3>
                Loading budgets
              </h3>

              <p>
                Getting your monthly
                budget information...
              </p>

            </div>

          ) : budgets.length === 0 ? (

            <div className="budget-empty">

              <div className="budget-empty-icon">
                <FaBullseye />
              </div>

              <h3>
                No budgets set yet
              </h3>

              <p>
                Choose an expense category
                above and set your monthly
                spending limit.
              </p>

            </div>

          ) : (

            <div className="budget-grid">

              {budgets.map((budget) => {

                const progressWidth =
                  Math.min(
                    Number(
                      budget.percentage || 0
                    ),
                    100
                  );


                return (

                  <article
                    className={`budget-item ${budget.status}`}
                    key={budget.id}
                  >


                    <div className="budget-item-top">

                      <div>

                        <span className="budget-category-label">
                          EXPENSE CATEGORY
                        </span>

                        <h3>
                          {
                            budget.category
                              ?.name
                          }
                        </h3>

                      </div>


                      <span
                        className={`budget-status ${budget.status}`}
                      >
                        {getStatusText(
                          budget.status
                        )}
                      </span>

                    </div>


    

                    <div className="budget-numbers">

                      <div>

                        <span>
                          Spent
                        </span>

                        <strong>
                          Rs.{" "}
                          {formatMoney(
                            budget.spent
                          )}
                        </strong>

                      </div>


                      <div>

                        <span>
                          Monthly Limit
                        </span>

                        <strong>
                          Rs.{" "}
                          {formatMoney(
                            budget.amount
                          )}
                        </strong>

                      </div>

                    </div>


          

                    <div className="budget-progress">

                      <div className="progress-info">

                        <span>
                          {budget.percentage}%
                          {" "}
                          used
                        </span>


                        <span
                          className={
                            budget.remaining < 0
                              ? "budget-over-text"
                              : ""
                          }
                        >

                          {budget.remaining >= 0
                            ? `Rs. ${formatMoney(
                                budget.remaining
                              )} left`
                            : `Rs. ${formatMoney(
                                Math.abs(
                                  budget.remaining
                                )
                              )} over`}

                        </span>

                      </div>


                      <div className="progress-track">

                        <div
                          className={`progress-fill ${budget.status}`}
                          style={{
                            width:
                              `${progressWidth}%`,
                          }}
                        />

                      </div>

                    </div>


                    {budget.status ===
                      "near_limit" && (

                      <div className="budget-alert near">

                        <span className="budget-alert-icon">
                          <FaExclamationTriangle />
                        </span>

                        <div>

                          <strong>
                            Approaching limit
                          </strong>

                          <p>
                            Only Rs.{" "}
                            {formatMoney(
                              budget.remaining
                            )}{" "}
                            remaining in{" "}
                            {
                              budget.category
                                ?.name
                            }.
                          </p>

                        </div>

                      </div>

                    )}


                    {budget.status ===
                      "exceeded" && (

                      <div className="budget-alert exceeded">

                        <span className="budget-alert-icon">
                          <FaExclamationTriangle />
                        </span>

                        <div>

                          <strong>
                            Budget exceeded
                          </strong>

                          <p>
                            {
                              budget.category
                                ?.name
                            }{" "}
                            is over budget by
                            Rs.{" "}
                            {formatMoney(
                              Math.abs(
                                budget.remaining
                              )
                            )}.
                          </p>

                        </div>

                      </div>

                    )}




                    <div className="budget-actions">

                      <button
                        type="button"
                        className="budget-edit-btn"
                        onClick={() =>
                          startEdit(
                            budget
                          )
                        }
                      >
                        <FaEdit />

                        Edit
                      </button>


                      <button
                        type="button"
                        className="budget-delete-btn"
                        onClick={() =>
                          deleteBudget(
                            budget.id
                          )
                        }
                      >
                        <FaTrash />

                        Delete
                      </button>

                    </div>

                  </article>

                );

              })}

            </div>

          )}

        </section>

      </main>

    </div>
  );
}


export default Budgets;