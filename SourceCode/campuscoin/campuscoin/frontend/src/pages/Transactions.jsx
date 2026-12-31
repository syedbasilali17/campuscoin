import { useEffect, useRef, useState } from "react";
import axios from "axios";

import "../styles/Transactions.css";
import DashboardSidebar from "../components/DashboardSidebar";

function Transactions() {

  const [categories, setCategories] = useState([]);
  const [transactions, setTransactions] = useState([]);

  const [recentActivities, setRecentActivities] = useState([]);
  const [viewingTransaction, setViewingTransaction] = useState(null);
  const [viewLoading, setViewLoading] = useState(false);

  const [type, setType] = useState("expense");
  const [categoryId, setCategoryId] = useState("");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [transactionDate, setTransactionDate] = useState("");
  const [isRecurring, setIsRecurring] = useState(false);
  const [recurrenceFrequency, setRecurrenceFrequency] = useState("");

  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [aiLoading, setAiLoading] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState(null);
  const [aiError, setAiError] = useState("");
  const aiRequestRef = useRef(null);

  const [showImportModal, setShowImportModal] = useState(false);
  const [csvFile, setCsvFile] = useState(null);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState(null);
  const fileInputRef = useRef(null);

  const [searchTerm, setSearchTerm] = useState("");

  const [transactionPage, setTransactionPage] = useState(1);
  const [activityPage, setActivityPage] = useState(1);

  const TRANSACTIONS_PER_PAGE = 5;
  const ACTIVITIES_PER_PAGE = 5;

  const filteredTransactions = transactions.filter((transaction) => {
    const search = searchTerm.trim().toLowerCase();

    if (!search) return true;

    const category = transaction.category?.name || "";
    const transactionType = transaction.type || "";
    const transactionDescription = transaction.description || "";
    const transactionAmount = String(transaction.amount || "");
    const date = transaction.transaction_date
      ? transaction.transaction_date.substring(0, 10)
      : "";

    return (
      category.toLowerCase().includes(search) ||
      transactionType.toLowerCase().includes(search) ||
      transactionDescription.toLowerCase().includes(search) ||
      transactionAmount.toLowerCase().includes(search) ||
      date.toLowerCase().includes(search)
    );
  });

  const transactionTotalPages = Math.max(
    1,
    Math.ceil(filteredTransactions.length / TRANSACTIONS_PER_PAGE)
  );

  const activityTotalPages = Math.max(
    1,
    Math.ceil(recentActivities.length / ACTIVITIES_PER_PAGE)
  );

  const transactionStart =
    (transactionPage - 1) * TRANSACTIONS_PER_PAGE;

  const activityStart =
    (activityPage - 1) * ACTIVITIES_PER_PAGE;

  const paginatedTransactions = filteredTransactions.slice(
    transactionStart,
    transactionStart + TRANSACTIONS_PER_PAGE
  );

  const paginatedActivities = recentActivities.slice(
    activityStart,
    activityStart + ACTIVITIES_PER_PAGE
  );

  const token = localStorage.getItem("token");

  useEffect(() => {
    if (transactionPage > transactionTotalPages) {
      setTransactionPage(transactionTotalPages);
    }
  }, [transactionPage, transactionTotalPages]);

  useEffect(() => {
    if (activityPage > activityTotalPages) {
      setActivityPage(activityTotalPages);
    }
  }, [activityPage, activityTotalPages]);

  useEffect(() => {
    setTransactionPage(1);
  }, [searchTerm]);


  const fetchCategories = async () => {
    try {
      const response = await axios.get(
        "http://127.0.0.1:8000/api/categories",
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      setCategories(response.data.categories || []);
    } catch (error) {
      console.error("Category Load Error:", error);

      setMessage(
        error.response?.data?.message ||
          "Could not load categories."
      );
    }
  };


  const fetchTransactions = async () => {
    try {
      const response = await axios.get(
        "http://127.0.0.1:8000/api/transactions",
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      setTransactions(response.data.transactions || []);
    } catch (error) {
      console.error("Transaction Load Error:", error);
    }
  };


  const fetchRecentActivities = async () => {
    try {
      const response = await axios.get(
        "http://127.0.0.1:8000/api/transactions/recent-activities",
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      setRecentActivities(response.data.activities || []);
    } catch (error) {
      console.error("Recent Activity Load Error:", error);
    }
  };

  useEffect(() => {
    fetchCategories();
    fetchTransactions();
    fetchRecentActivities();
  }, []);



  useEffect(() => {
    if (editingId) return;

    const cleanDescription = description.trim();

    if (cleanDescription.length < 3) {
      setAiSuggestion(null);
      setAiError("");
      setAiLoading(false);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setAiLoading(true);
        setAiError("");

        if (aiRequestRef.current) {
          aiRequestRef.current.abort();
        }

        const controller = new AbortController();
        aiRequestRef.current = controller;

        const response = await axios.post(
          "http://127.0.0.1:8000/api/transactions/suggest-category",
          {
            description: cleanDescription,
            type,
          },
          {
            headers: {
              Authorization: `Bearer ${token}`,
              Accept: "application/json",
              "Content-Type": "application/json",
            },
            signal: controller.signal,
          }
        );

        const suggestion = response.data?.suggested_category;

        if (suggestion?.id) {
          setAiSuggestion({
            ...suggestion,
            source: response.data?.source || "gemini",
          });

          setCategoryId(String(suggestion.id));
        }
      } catch (error) {
        if (
          error.code === "ERR_CANCELED" ||
          error.name === "CanceledError"
        ) {
          return;
        }

        console.error("AI Category Suggestion Error:", error);

        setAiSuggestion(null);

        setAiError(
          "AI suggestion unavailable. You can select a category manually."
        );
      } finally {
        setAiLoading(false);
      }
    }, 650);

    return () => clearTimeout(timer);
  }, [description, type, editingId, token]);


  const handleTypeChange = (e) => {
    setType(e.target.value);
    setCategoryId("");
    setAiSuggestion(null);
    setAiError("");
    setMessage("");
  };


  const resetForm = () => {
    setType("expense");
    setCategoryId("");
    setAmount("");
    setDescription("");
    setTransactionDate("");
    setRecurrenceFrequency("");
    setIsRecurring(false);
    setEditingId(null);
    setAiSuggestion(null);
    setAiError("");
    setAiLoading(false);
  };

  const saveTransaction = async (e) => {
    e.preventDefault();

    setMessage("");

    if (!categoryId) {
      setMessage("Please select a category.");
      return;
    }

    if (!amount || Number(amount) <= 0) {
      setMessage("Please enter a valid amount.");
      return;
    }

    if (!transactionDate) {
      setMessage("Please select transaction date.");
      return;
    }

    if (isRecurring && !recurrenceFrequency) {
      setMessage("Please select recurring frequency.");
      return;
    }

    const transactionData = {
      category_id: Number(categoryId),
      amount: Number(amount),
      type: type,
      description: description.trim() || null,

      ai_suggested_category_id:
        !editingId && aiSuggestion?.id
          ? Number(aiSuggestion.id)
          : null,

      transaction_date: transactionDate,
      is_recurring: isRecurring,

      recurrence_frequency: isRecurring
        ? recurrenceFrequency
        : null,
    };

    try {
      setSubmitting(true);

      if (editingId) {
        await axios.put(
          `http://127.0.0.1:8000/api/transactions/${editingId}`,
          transactionData,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              Accept: "application/json",
              "Content-Type": "application/json",
            },
          }
        );

        setMessage("Transaction updated successfully.");
      } else {
        await axios.post(
          "http://127.0.0.1:8000/api/transactions",
          transactionData,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              Accept: "application/json",
              "Content-Type": "application/json",
            },
          }
        );

        setMessage("Transaction added successfully.");
        setTransactionPage(1);
      }

      resetForm();

      await fetchTransactions();
      await fetchRecentActivities();
    } catch (error) {
      console.error("Transaction Error:", error);
      console.error("Backend Response:", error.response?.data);

      if (error.response?.data?.errors) {
        const errors = error.response.data.errors;
        const firstError = Object.values(errors)[0];

        setMessage(
          Array.isArray(firstError)
            ? firstError[0]
            : "Validation error."
        );
      } else {
        setMessage(
          error.response?.data?.message ||
            "Could not save transaction."
        );
      }
    } finally {
      setSubmitting(false);
    }
  };


  const viewTransaction = async (transaction) => {
    try {
      setViewLoading(true);

      const response = await axios.post(
        `http://127.0.0.1:8000/api/transactions/${transaction.id}/view`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      setViewingTransaction(
        response.data.transaction || transaction
      );

      await fetchRecentActivities();
    } catch (error) {
      console.error("View Transaction Error:", error);

      setMessage(
        error.response?.data?.message ||
          "Could not open transaction."
      );
    } finally {
      setViewLoading(false);
    }
  };

  const closeTransactionView = () => {
    setViewingTransaction(null);
  };

  const startEdit = (transaction) => {
    setEditingId(transaction.id);
    setType(transaction.type);
    setCategoryId(String(transaction.category_id));
    setAmount(transaction.amount);
    setDescription(transaction.description || "");

    setTransactionDate(
      transaction.transaction_date
        ? transaction.transaction_date.substring(0, 10)
        : ""
    );

    setIsRecurring(Boolean(transaction.is_recurring));

    setRecurrenceFrequency(
      transaction.recurrence_frequency || ""
    );

    setMessage(
      "Editing transaction. Update the fields and save."
    );

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const cancelEdit = () => {
    resetForm();
    setMessage("");
  };


  const deleteTransaction = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this transaction?"
    );

    if (!confirmDelete) return;

    try {
      await axios.delete(
        `http://127.0.0.1:8000/api/transactions/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      setMessage("Transaction deleted successfully.");

      if (editingId === id) {
        resetForm();
      }

      await fetchTransactions();
    } catch (error) {
      console.error("Delete Transaction Error:", error);

      setMessage(
        error.response?.data?.message ||
          "Could not delete transaction."
      );
    }
  };


  const openImportModal = () => {
    setCsvFile(null);
    setImportResult(null);
    setShowImportModal(true);
  };

  const closeImportModal = () => {
    if (importing) return;

    setShowImportModal(false);
    setCsvFile(null);
    setImportResult(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleCsvFileChange = (e) => {
    const selectedFile = e.target.files?.[0];

    setImportResult(null);

    if (!selectedFile) {
      setCsvFile(null);
      return;
    }

    const isCsv = selectedFile.name
      .toLowerCase()
      .endsWith(".csv");

    if (!isCsv) {
      setCsvFile(null);

      setImportResult({
        success: false,
        message: "Please select a valid CSV file.",
      });

      e.target.value = "";
      return;
    }

    setCsvFile(selectedFile);
  };

  const importCsv = async () => {
    if (!csvFile) {
      setImportResult({
        success: false,
        message: "Please select a CSV file first.",
      });

      return;
    }

    const formData = new FormData();
    formData.append("file", csvFile);

    try {
      setImporting(true);
      setImportResult(null);

      const response = await axios.post(
        "http://127.0.0.1:8000/api/transactions/import-csv",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      setImportResult({
        success: true,
        message:
          response.data.message ||
          "CSV imported successfully.",
        imported_count:
          response.data.imported_count ?? 0,
        failed_count:
          response.data.failed_count ?? 0,
        errors: response.data.errors || [],
      });

      setTransactionPage(1);

      await fetchTransactions();

      setMessage(
        `${
          response.data.imported_count ?? 0
        } transaction(s) imported successfully.`
      );

      setCsvFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (error) {
      console.error("CSV Import Error:", error);

      const data = error.response?.data;

      let errorMessage =
        data?.message || "Could not import CSV file.";

      if (data?.errors && !Array.isArray(data.errors)) {
        const firstError = Object.values(data.errors)[0];

        if (Array.isArray(firstError)) {
          errorMessage = firstError[0];
        }
      }

      setImportResult({
        success: false,
        message: errorMessage,
        imported_count: data?.imported_count ?? 0,
        failed_count: data?.failed_count ?? 0,
        errors: Array.isArray(data?.errors)
          ? data.errors
          : [],
      });
    } finally {
      setImporting(false);
    }
  };


  const renderPagination = (
    currentPage,
    totalPages,
    setPage
  ) => {
    if (totalPages <= 1) return null;

    return (
      <div className="simple-pagination">
        <button
          type="button"
          disabled={currentPage === 1}
          onClick={() =>
            setPage((page) => Math.max(1, page - 1))
          }
        >
          ‹
        </button>

        <span>
          Page {currentPage} of {totalPages}
        </span>

        <button
          type="button"
          disabled={currentPage === totalPages}
          onClick={() =>
            setPage((page) =>
              Math.min(totalPages, page + 1)
            )
          }
        >
          ›
        </button>
      </div>
    );
  };

  return (
    <div className="transactions-layout">
      <DashboardSidebar />

      <main className="transactions-main">
        <div className="transactions-page">


          <div className="transactions-page-header">
            <div>
              <span>FINANCE WORKSPACE</span>

              <h1>Transactions</h1>

              <p>
                Record and manage your income and expenses.
              </p>
            </div>

            {!editingId && (
              <button
                type="button"
                className="import-csv-btn"
                onClick={openImportModal}
              >
                <span className="import-icon">↑</span>
                Import CSV
              </button>
            )}
          </div>

          {message && (
            <div className="transaction-message">
              {message}
            </div>
          )}

          <div className="transaction-top-grid">


            <section className="transaction-card">
              <div className="transaction-header">
                <span className="section-label">
                  {editingId
                    ? "UPDATE RECORD"
                    : "NEW RECORD"}
                </span>

                <h2>
                  {editingId
                    ? "Edit Transaction"
                    : "Add Transaction"}
                </h2>

                <p className="transaction-subtitle">
                  {editingId
                    ? "Update your transaction details."
                    : "Enter the details of your transaction."}
                </p>
              </div>

              <form onSubmit={saveTransaction}>
                <div className="transaction-first-row">

                  <div className="transaction-field">
                    <label>
                      Transaction Type
                    </label>

                    <select
                      value={type}
                      onChange={handleTypeChange}
                    >
                      <option value="expense">
                        Expense
                      </option>

                      <option value="income">
                        Income
                      </option>
                    </select>
                  </div>

                  <div className="transaction-field">
                    <label>Category</label>

                    <select
                      value={categoryId}
                      onChange={(e) =>
                        setCategoryId(e.target.value)
                      }
                      required
                    >
                      <option value="">
                        Select Category
                      </option>

                      {categories.map((category) => {
                        const categoryType = String(
                          category.type || ""
                        )
                          .trim()
                          .toLowerCase();

                        const selectedType = String(type)
                          .trim()
                          .toLowerCase();

                        if (
                          categoryType !== selectedType
                        ) {
                          return null;
                        }

                        return (
                          <option
                            key={category.id}
                            value={category.id}
                          >
                            {category.name}
                            {category.is_default
                              ? " (Default)"
                              : " (Personal)"}
                          </option>
                        );
                      })}
                    </select>
                  </div>
                </div>

                <div className="transaction-second-row">

                  <div className="transaction-field">
                    <label>Amount</label>

                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      placeholder="Enter amount"
                      value={amount}
                      onChange={(e) =>
                        setAmount(e.target.value)
                      }
                      required
                    />
                  </div>

                  <div className="transaction-field">
                    <label>Description</label>

                    <input
                      type="text"
                      maxLength="255"
                      placeholder="e.g. Lunch at university"
                      value={description}
                      onChange={(e) =>
                        setDescription(e.target.value)
                      }
                    />
                  </div>
                </div>

                {!editingId && aiLoading && (
                  <div className="ai-category-status">
                    ✨ AI is analyzing your
                    transaction...
                  </div>
                )}

                {!editingId &&
                  !aiLoading &&
                  aiSuggestion && (
                    <div className="ai-category-suggestion">
                      <span>
                        {aiSuggestion.source ===
                        "learned"
                          ? "🧠 Learned Category:"
                          : "✨ AI Suggested Category:"}
                      </span>

                      <strong>
                        {aiSuggestion.name}
                      </strong>

                      <small>
                        {aiSuggestion.source ===
                        "learned"
                          ? "Based on your previous correction. You can still change it manually."
                          : "You can change the category manually if needed."}
                      </small>
                    </div>
                  )}

                {!editingId &&
                  !aiLoading &&
                  aiError && (
                    <div className="ai-category-error">
                      {aiError}
                    </div>
                  )}

                <div className="transaction-field">
                  <label>Date</label>

                  <input
                    type="date"
                    value={transactionDate}
                    onChange={(e) =>
                      setTransactionDate(
                        e.target.value
                      )
                    }
                    required
                  />
                </div>

                <label className="recurring-option">
                  <input
                    type="checkbox"
                    checked={isRecurring}
                    onChange={(e) => {
                      setIsRecurring(
                        e.target.checked
                      );

                      if (!e.target.checked) {
                        setRecurrenceFrequency("");
                      }
                    }}
                  />

                  <span>
                    Recurring Transaction
                  </span>
                </label>

                {isRecurring && (
                  <div className="recurring-frequency">
                    <label>
                      Recurring Frequency
                    </label>

                    <select
                      value={recurrenceFrequency}
                      onChange={(e) =>
                        setRecurrenceFrequency(
                          e.target.value
                        )
                      }
                      required
                    >
                      <option value="">
                        Select Frequency
                      </option>

                      <option value="weekly">
                        Weekly
                      </option>

                      <option value="monthly">
                        Monthly
                      </option>
                    </select>
                  </div>
                )}

                <button
                  type="submit"
                  className="add-transaction-btn"
                  disabled={submitting}
                >
                  {submitting
                    ? "Saving..."
                    : editingId
                    ? "Update Transaction"
                    : "Add Transaction"}
                </button>

                {editingId && (
                  <button
                    type="button"
                    className="cancel-edit-btn"
                    onClick={cancelEdit}
                  >
                    Cancel Edit
                  </button>
                )}
              </form>
            </section>


            <section className="recent-activity-section">
              <div className="recent-activity-heading">
                <div>
                  <span className="recent-activity-label">
                    SYSTEM INTELLIGENCE
                  </span>

                  <h2>Recent Activity</h2>

                  <p>
                    Recently viewed and edited
                    transactions saved across sessions.
                  </p>
                </div>

                <span className="recent-activity-count">
                  {recentActivities.length}
                </span>
              </div>

              {recentActivities.length === 0 ? (
                <p className="recent-activity-empty">
                  No recent activity yet.
                </p>
              ) : (
                <>
                  <div className="recent-activity-list">
                    {paginatedActivities.map(
                      (activity) => (
                        <div
                          className="recent-activity-item"
                          key={activity.id}
                        >
                          <div
                            className={`recent-activity-icon ${activity.activity_type}`}
                          >
                            {activity.activity_type ===
                            "edited"
                              ? "✎"
                              : "◉"}
                          </div>

                          <div className="recent-activity-info">
                            <strong>
                              {activity.activity_type ===
                              "edited"
                                ? "Edited"
                                : "Viewed"}{" "}
                              ·{" "}
                              {activity.transaction
                                ?.category?.name ||
                                "Transaction"}
                            </strong>

                            <span>
                              {activity.transaction
                                ?.type || ""}{" "}
                              · Rs.{" "}
                              {activity.transaction
                                ?.amount || "0.00"}
                            </span>

                            {activity.transaction
                              ?.description && (
                              <small>
                                {
                                  activity.transaction
                                    .description
                                }
                              </small>
                            )}
                          </div>

                          <time>
                            {activity.activity_at
                              ? new Date(
                                  activity.activity_at
                                ).toLocaleString()
                              : ""}
                          </time>
                        </div>
                      )
                    )}
                  </div>

                  {renderPagination(
                    activityPage,
                    activityTotalPages,
                    setActivityPage
                  )}
                </>
              )}
            </section>
          </div>


          <section className="transactions-list">
            <div className="transactions-list-top">

              <div className="transactions-list-heading">
                <div>
                  <span className="section-label">
                    ACTIVITY
                  </span>

                  <h2>Recent Transactions</h2>

                  <p>
                    Search and manage your latest records.
                  </p>
                </div>

                <span className="transaction-count">
                  {filteredTransactions.length}
                </span>
              </div>

              <div className="transaction-search">
                <span>⌕</span>

                <input
                  type="text"
                  placeholder="Search category, type, amount, description or date..."
                  value={searchTerm}
                  onChange={(e) =>
                    setSearchTerm(e.target.value)
                  }
                />

                {searchTerm && (
                  <button
                    type="button"
                    onClick={() =>
                      setSearchTerm("")
                    }
                  >
                    ×
                  </button>
                )}
              </div>
            </div>

            {filteredTransactions.length === 0 ? (
              <p className="no-transactions">
                {searchTerm
                  ? "No matching transactions found."
                  : "No transactions yet."}
              </p>
            ) : (
              <>
                <div className="transaction-table-wrap">

                  <div className="transaction-table-head">
                    <span>#</span>
                    <span>Category</span>
                    <span>Type</span>
                    <span>Amount</span>
                    <span>Description</span>
                    <span>Date</span>
                    <span>Actions</span>
                  </div>

                  <div className="transaction-records">
                    {paginatedTransactions.map(
                      (transaction, index) => (
                        <div
                          className="transaction-item"
                          key={transaction.id}
                        >
                          <div className="transaction-number">
                            {transactionStart +
                              index +
                              1}
                          </div>

                          <div className="transaction-category">
                            <strong>
                              {transaction.category
                                ?.name ||
                                "Unknown Category"}
                            </strong>

                            {transaction.is_recurring && (
                              <small>
                                Recurring
                                {transaction.recurrence_frequency
                                  ? ` · ${transaction.recurrence_frequency}`
                                  : ""}
                              </small>
                            )}
                          </div>

                          <div>
                            <span
                              className={`transaction-type ${transaction.type}`}
                            >
                              {transaction.type}
                            </span>
                          </div>

                          <div className="transaction-amount">
                            Rs. {transaction.amount}
                          </div>

                          <div className="transaction-description">
                            {transaction.description ||
                              "—"}

                            {(transaction.is_duplicate ||
                              transaction.is_unusual) && (
                              <div className="intelligence-badges">

                                {transaction.is_duplicate && (
                                  <span className="intelligence-badge duplicate">
                                    Duplicate
                                  </span>
                                )}

                                {transaction.is_unusual && (
                                  <span className="intelligence-badge unusual">
                                    Unusual
                                  </span>
                                )}

                              </div>
                            )}
                          </div>

                          <div className="transaction-date">
                            {transaction.transaction_date
                              ? transaction.transaction_date.substring(
                                  0,
                                  10
                                )
                              : "—"}
                          </div>

                          <div className="transaction-actions">

                            <button
                              type="button"
                              className="view-transaction-btn"
                              onClick={() =>
                                viewTransaction(
                                  transaction
                                )
                              }
                              disabled={viewLoading}
                            >
                              View
                            </button>

                            <button
                              type="button"
                              className="edit-transaction-btn"
                              onClick={() =>
                                startEdit(transaction)
                              }
                            >
                              Edit
                            </button>

                            <button
                              type="button"
                              className="delete-transaction-btn"
                              onClick={() =>
                                deleteTransaction(
                                  transaction.id
                                )
                              }
                            >
                              Delete
                            </button>

                          </div>
                        </div>
                      )
                    )}
                  </div>
                </div>

                {renderPagination(
                  transactionPage,
                  transactionTotalPages,
                  setTransactionPage
                )}
              </>
            )}
          </section>
        </div>
      </main>


      {viewingTransaction && (
        <div
          className="transaction-view-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              closeTransactionView();
            }
          }}
        >
          <div className="transaction-view-modal">

            <div className="transaction-view-header">
              <div>
                <span>
                  TRANSACTION DETAILS
                </span>

                <h2>
                  {viewingTransaction.category?.name ||
                    "Transaction"}
                </h2>
              </div>

              <button
                type="button"
                onClick={closeTransactionView}
              >
                ×
              </button>
            </div>

            <div className="transaction-view-grid">

              <div>
                <span>Type</span>
                <strong>
                  {viewingTransaction.type}
                </strong>
              </div>

              <div>
                <span>Amount</span>
                <strong>
                  Rs. {viewingTransaction.amount}
                </strong>
              </div>

              <div>
                <span>Date</span>
                <strong>
                  {viewingTransaction.transaction_date?.substring(
                    0,
                    10
                  ) || "—"}
                </strong>
              </div>

              <div>
                <span>Recurring</span>

                <strong>
                  {viewingTransaction.is_recurring
                    ? viewingTransaction.recurrence_frequency ||
                      "Yes"
                    : "No"}
                </strong>
              </div>
            </div>

            <div className="transaction-view-description">
              <span>Description</span>

              <p>
                {viewingTransaction.description ||
                  "No description provided."}
              </p>
            </div>

            {(viewingTransaction.is_duplicate ||
              viewingTransaction.is_unusual) && (
              <div className="transaction-view-intelligence">

                {viewingTransaction.is_duplicate && (
                  <span>
                    ⚠ Possible Duplicate
                  </span>
                )}

                {viewingTransaction.is_unusual && (
                  <span>
                    ↑ Unusual Spending
                  </span>
                )}

                {viewingTransaction.intelligence_message && (
                  <p>
                    {
                      viewingTransaction.intelligence_message
                    }
                  </p>
                )}

              </div>
            )}

            <button
              type="button"
              className="transaction-view-close"
              onClick={closeTransactionView}
            >
              Close
            </button>
          </div>
        </div>
      )}


      {showImportModal && (
        <div
          className="csv-modal-overlay"
          onMouseDown={(e) => {
            if (
              e.target === e.currentTarget &&
              !importing
            ) {
              closeImportModal();
            }
          }}
        >
          <div className="csv-modal">

            <div className="csv-modal-header">
              <div>
                <span className="csv-modal-label">
                  BULK IMPORT
                </span>

                <h2>
                  Import Transactions
                </h2>

                <p>
                  Upload multiple transactions using a
                  CSV file.
                </p>
              </div>

              <button
                type="button"
                className="csv-close-btn"
                onClick={closeImportModal}
                disabled={importing}
              >
                ×
              </button>
            </div>

            <div className="csv-format-box">
              <div className="csv-format-icon">
                CSV
              </div>

              <div>
                <strong>
                  Required CSV columns
                </strong>

                <p>
                  type, category, amount,
                  description, transaction_date
                </p>
              </div>
            </div>

            <div className="csv-example">
              <span>Example</span>

              <code>
                expense,Food,450,Lunch,2026-09-25
              </code>
            </div>

            <label
              className={`csv-upload-area ${
                csvFile ? "has-file" : ""
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,text/csv"
                onChange={handleCsvFileChange}
                disabled={importing}
              />

              <div className="csv-upload-symbol">
                ↑
              </div>

              {csvFile ? (
                <>
                  <strong>
                    {csvFile.name}
                  </strong>

                  <span>
                    {(csvFile.size / 1024).toFixed(1)} KB{" "}
                    • Ready to import
                  </span>
                </>
              ) : (
                <>
                  <strong>
                    Choose CSV file
                  </strong>

                  <span>
                    Click here to select your
                    transaction file
                  </span>
                </>
              )}
            </label>

            {importResult && (
              <div
                className={`csv-result ${
                  importResult.success
                    ? "success"
                    : "error"
                }`}
              >
                <strong>
                  {importResult.success
                    ? "Import Result"
                    : "Import Failed"}
                </strong>

                <p>
                  {importResult.message}
                </p>

                {(importResult.imported_count !==
                  undefined ||
                  importResult.failed_count !==
                    undefined) && (
                  <div className="csv-result-stats">

                    <span>
                      Imported:{" "}
                      <b>
                        {importResult.imported_count ||
                          0}
                      </b>
                    </span>

                    <span>
                      Failed:{" "}
                      <b>
                        {importResult.failed_count ||
                          0}
                      </b>
                    </span>

                  </div>
                )}

                {Array.isArray(
                  importResult.errors
                ) &&
                  importResult.errors.length > 0 && (
                    <div className="csv-error-list">
                      {importResult.errors.map(
                        (error, index) => (
                          <p key={index}>
                            {typeof error ===
                            "string"
                              ? error
                              : JSON.stringify(
                                  error
                                )}
                          </p>
                        )
                      )}
                    </div>
                  )}
              </div>
            )}

            <div className="csv-modal-actions">

              <button
                type="button"
                className="csv-cancel-btn"
                onClick={closeImportModal}
                disabled={importing}
              >
                Cancel
              </button>

              <button
                type="button"
                className="csv-import-confirm-btn"
                onClick={importCsv}
                disabled={!csvFile || importing}
              >
                {importing
                  ? "Importing..."
                  : "Import CSV"}
              </button>

            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Transactions;