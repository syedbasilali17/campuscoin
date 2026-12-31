import { useEffect, useState } from "react";
import axios from "axios";
import DashboardSidebar from "../components/DashboardSidebar";
import "../styles/ManageCategories.css";

function ManageCategories() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [type, setType] = useState("expense");
  const [message, setMessage] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");
  const [editType, setEditType] = useState("expense");

  const [currentPage, setCurrentPage] = useState(1);

  const CATEGORIES_PER_PAGE = 10;

  const token = localStorage.getItem("token");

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

      setCategories(response.data.categories);
    } catch (error) {
      console.error(error);
      setMessage("Could not load categories.");
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const totalPages = Math.max(
    1,
    Math.ceil(categories.length / CATEGORIES_PER_PAGE)
  );

  const categoryStart =
    (currentPage - 1) * CATEGORIES_PER_PAGE;

  const paginatedCategories = categories.slice(
    categoryStart,
    categoryStart + CATEGORIES_PER_PAGE
  );

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);


  const addCategory = async (e) => {
    e.preventDefault();

    try {
      await axios.post(
        "http://127.0.0.1:8000/api/categories",
        { name, type },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      setName("");
      setType("expense");
      setMessage("Category added successfully.");
      fetchCategories();
    } catch (error) {
      console.error(error);

      setMessage(
        error.response?.data?.message ||
          "Could not add category."
      );
    }
  };

  const startEdit = (category) => {
    setEditingId(category.id);
    setEditName(category.name);
    setEditType(category.type);
    setMessage("");
  };


  const cancelEdit = () => {
    setEditingId(null);
    setEditName("");
    setEditType("expense");
  };


  const updateCategory = async (id) => {
    try {
      await axios.put(
        `http://127.0.0.1:8000/api/categories/${id}`,
        {
          name: editName,
          type: editType,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      setMessage("Category updated successfully.");
      setEditingId(null);
      fetchCategories();
    } catch (error) {
      console.error(error);

      setMessage(
        error.response?.data?.message ||
          "Could not update category."
      );
    }
  };


  const deleteCategory = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this category?"
    );

    if (!confirmDelete) return;

    try {
      await axios.delete(
        `http://127.0.0.1:8000/api/categories/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      setMessage("Category deleted successfully.");
      fetchCategories();
    } catch (error) {
      console.error(error);

      setMessage(
        error.response?.data?.message ||
          "Could not delete category."
      );
    }
  };

  return (
    <div className="categories-layout">
      <DashboardSidebar />

      <main className="categories-main">
        <div className="categories-page">
          <div className="categories-container">

            <header className="categories-header">
              <div>
                <span className="categories-eyebrow">
                  FINANCE WORKSPACE
                </span>

                <h1>Manage Categories</h1>

                <p>
                  Organize your income and expenses with
                  default and personal categories.
                </p>
              </div>
            </header>


            <section className="category-form-card">
              <div className="category-card-heading">
                <div>
                  <span className="category-section-label">
                    NEW CATEGORY
                  </span>

                  <h2>Add Personal Category</h2>

                  <p>
                    Create your own category to organize
                    transactions more effectively.
                  </p>
                </div>
              </div>

              <form
                className="category-form"
                onSubmit={addCategory}
              >
                <div className="category-field">
                  <label>Category Name</label>

                  <input
                    type="text"
                    placeholder="Enter category name"
                    value={name}
                    onChange={(e) =>
                      setName(e.target.value)
                    }
                    required
                  />
                </div>

                <div className="category-field">
                  <label>Category Type</label>

                  <select
                    value={type}
                    onChange={(e) =>
                      setType(e.target.value)
                    }
                  >
                    <option value="expense">
                      Expense
                    </option>

                    <option value="income">
                      Income
                    </option>
                  </select>
                </div>

                <div className="category-submit-wrap">
                  <button
                    type="submit"
                    className="add-category-btn"
                  >
                    <span>+</span>
                    Add Category
                  </button>
                </div>
              </form>

              {message && (
                <div className="category-message">
                  <span className="category-message-icon">
                    ✓
                  </span>

                  <span>{message}</span>
                </div>
              )}
            </section>


            <section className="category-list-card">
              <div className="category-list-header">
                <div>
                  <span className="category-section-label">
                    YOUR COLLECTION
                  </span>

                  <h2>Your Categories</h2>

                  <p>
                    Default categories are protected.
                    Personal categories can be edited or
                    deleted.
                  </p>
                </div>

                <div className="category-total">
                  <strong>{categories.length}</strong>
                  <span>Categories</span>
                </div>
              </div>


              <div className="category-grid">
                {paginatedCategories.map(
                  (category, index) => (
                    <article
                      className={`category-item ${
                        category.is_default
                          ? "default-category"
                          : "personal-category"
                      }`}
                      key={category.id}
                      style={{
                        "--category-delay": `${Math.min(
                          index * 45,
                          360
                        )}ms`,
                      }}
                    >
                      <div className="category-info">
                        <div
                          className={`category-type-icon ${
                            category.type === "income"
                              ? "income"
                              : "expense"
                          }`}
                        >
                          {category.type === "income"
                            ? "↑"
                            : "↓"}
                        </div>

                        <div className="category-text">
                          <span className="category-name">
                            {category.name}
                          </span>

                          <span
                            className={`category-type ${
                              category.type === "income"
                                ? "income"
                                : "expense"
                            }`}
                          >
                            {category.type}
                          </span>
                        </div>
                      </div>

                      <div className="category-actions">
                        {category.is_default ? (
                          <span className="default-badge">
                            Default
                          </span>
                        ) : (
                          <>
                            <span className="personal-badge">
                              Personal
                            </span>

                            <button
                              type="button"
                              className="edit-btn"
                              onClick={() =>
                                startEdit(category)
                              }
                            >
                              Edit
                            </button>

                            <button
                              type="button"
                              className="delete-btn"
                              onClick={() =>
                                deleteCategory(
                                  category.id
                                )
                              }
                            >
                              Delete
                            </button>
                          </>
                        )}
                      </div>
                    </article>
                  )
                )}
              </div>


              {categories.length === 0 && (
                <div className="categories-empty">
                  <div className="categories-empty-icon">
                    +
                  </div>

                  <h3>No categories available</h3>

                  <p>
                    Add your first personal category using
                    the form above.
                  </p>
                </div>
              )}


              {categories.length > 0 &&
                totalPages > 1 && (
                  <div className="categories-pagination">
                    <button
                      type="button"
                      aria-label="Previous page"
                      disabled={currentPage === 1}
                      onClick={() =>
                        setCurrentPage((page) =>
                          Math.max(1, page - 1)
                        )
                      }
                    >
                      ‹
                    </button>

                    <span>
                      Page {currentPage} of{" "}
                      {totalPages}
                    </span>

                    <button
                      type="button"
                      aria-label="Next page"
                      disabled={
                        currentPage === totalPages
                      }
                      onClick={() =>
                        setCurrentPage((page) =>
                          Math.min(
                            totalPages,
                            page + 1
                          )
                        )
                      }
                    >
                      ›
                    </button>
                  </div>
                )}
            </section>
          </div>
        </div>
      </main>


      {editingId !== null && (
        <div
          className="category-modal-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              cancelEdit();
            }
          }}
        >
          <div
            className="category-edit-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-category-title"
          >

            <div className="category-modal-header">
              <div>
                <span className="category-modal-label">
                  PERSONAL CATEGORY
                </span>

                <h2 id="edit-category-title">
                  Edit Category
                </h2>

                <p>
                  Update the category name or transaction
                  type.
                </p>
              </div>

              <button
                type="button"
                className="category-modal-close"
                onClick={cancelEdit}
                aria-label="Close edit modal"
              >
                ×
              </button>
            </div>


            <div className="category-modal-body">
              <div className="modal-category-field">
                <label>Category Name</label>

                <input
                  type="text"
                  value={editName}
                  onChange={(e) =>
                    setEditName(e.target.value)
                  }
                  placeholder="Enter category name"
                />
              </div>

              <div className="modal-category-field">
                <label>Category Type</label>

                <select
                  value={editType}
                  onChange={(e) =>
                    setEditType(e.target.value)
                  }
                >
                  <option value="expense">
                    Expense
                  </option>

                  <option value="income">
                    Income
                  </option>
                </select>
              </div>
            </div>


            <div className="category-modal-actions">
              <button
                type="button"
                className="modal-cancel-btn"
                onClick={cancelEdit}
              >
                Cancel
              </button>

              <button
                type="button"
                className="modal-save-btn"
                onClick={() =>
                  updateCategory(editingId)
                }
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ManageCategories;