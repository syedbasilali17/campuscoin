import { useEffect, useMemo, useState } from "react";
import {
  FaTags,
  FaPlus,
  FaPen,
  FaTrash,
  FaArrowTrendUp,
  FaArrowTrendDown,
  FaXmark,
} from "react-icons/fa6";

import DashboardSidebar from "../components/DashboardSidebar";
import api from "../api/axios";
import "../styles/AdminCategories.css";

function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    type: "expense",
  });

  useEffect(() => {
    fetchCategories();
  }, []);



  const fetchCategories = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/categories");

      setCategories(response.data.categories || []);
    } catch (error) {
      console.error("Admin Categories Error:", error);

      setError(
        error.response?.data?.message ||
          "Could not load default categories."
      );
    } finally {
      setLoading(false);
    }
  };



  const incomeCategories = useMemo(
    () =>
      categories.filter(
        (category) => category.type === "income"
      ),
    [categories]
  );

  const expenseCategories = useMemo(
    () =>
      categories.filter(
        (category) => category.type === "expense"
      ),
    [categories]
  );



  const openAddModal = () => {
    setEditingCategory(null);

    setFormData({
      name: "",
      type: "expense",
    });

    setError("");
    setMessage("");
    setShowModal(true);
  };

  const openEditModal = (category) => {
    setEditingCategory(category);

    setFormData({
      name: category.name,
      type: category.type,
    });

    setError("");
    setMessage("");
    setShowModal(true);
  };

  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setEditingCategory(null);

    setFormData({
      name: "",
      type: "expense",
    });
  };

 

  const handleSubmit = async (e) => {
    e.preventDefault();

    const name = formData.name.trim();

    if (!name) {
      setError("Category name is required.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      let response;

      if (editingCategory) {
        response = await api.put(
          `/admin/categories/${editingCategory.id}`,
          {
            name,
            type: formData.type,
          }
        );

        setCategories((current) =>
          current
            .map((category) =>
              category.id === editingCategory.id
                ? response.data.category
                : category
            )
            .sort((a, b) => {
              if (a.type !== b.type) {
                return a.type.localeCompare(b.type);
              }

              return a.name.localeCompare(b.name);
            })
        );
      } else {
        response = await api.post("/admin/categories", {
          name,
          type: formData.type,
        });

        setCategories((current) =>
          [...current, response.data.category].sort((a, b) => {
            if (a.type !== b.type) {
              return a.type.localeCompare(b.type);
            }

            return a.name.localeCompare(b.name);
          })
        );
      }

      setMessage(response.data.message);
      closeModal();

      setTimeout(() => {
        setMessage("");
      }, 3000);
    } catch (error) {
      console.error("Save Category Error:", error);

      const validationErrors = error.response?.data?.errors;

      setError(
        validationErrors?.name?.[0] ||
          validationErrors?.type?.[0] ||
          error.response?.data?.message ||
          "Could not save default category."
      );
    } finally {
      setSaving(false);
    }
  };

 

  const deleteCategory = async (category) => {
    const confirmed = window.confirm(
      `Delete "${category.name}" from CampusCoin default categories?`
    );

    if (!confirmed) return;

    try {
      setDeletingId(category.id);
      setError("");
      setMessage("");

      const response = await api.delete(
        `/admin/categories/${category.id}`
      );

      setCategories((current) =>
        current.filter((item) => item.id !== category.id)
      );

      setMessage(response.data.message);

      setTimeout(() => {
        setMessage("");
      }, 3000);
    } catch (error) {
      console.error("Delete Category Error:", error);

      setError(
        error.response?.data?.message ||
          "Could not delete default category."
      );
    } finally {
      setDeletingId(null);
    }
  };


  const renderCategory = (category) => (
    <article className="admin-category-item" key={category.id}>
      <div
        className={`admin-category-icon ${category.type}`}
      >
        {category.type === "income" ? (
          <FaArrowTrendUp />
        ) : (
          <FaArrowTrendDown />
        )}
      </div>

      <div className="admin-category-info">
        <strong>{category.name}</strong>

        <div>
          <span
            className={`admin-category-type ${category.type}`}
          >
            {category.type}
          </span>

          <span className="admin-category-default">
            System Default
          </span>
        </div>
      </div>

      <div className="admin-category-actions">
        <button
          type="button"
          className="admin-category-edit"
          onClick={() => openEditModal(category)}
          title="Edit category"
        >
          <FaPen />
        </button>

        <button
          type="button"
          className="admin-category-delete"
          disabled={deletingId === category.id}
          onClick={() => deleteCategory(category)}
          title="Delete category"
        >
          <FaTrash />
        </button>
      </div>
    </article>
  );

  return (
    <div className="admin-categories-layout">
      <DashboardSidebar />

      <main className="admin-categories-main">


        <header className="admin-categories-header">
          <div>
            <span className="admin-categories-label">
              CATEGORY MANAGEMENT
            </span>

            <h1>Default Categories</h1>

            <p className="admin-categories-subtitle">
              Manage system categories available to all
              CampusCoin students.
            </p>
          </div>

          <button
            type="button"
            className="admin-add-category-button"
            onClick={openAddModal}
          >
            <FaPlus />
            Add Category
          </button>
        </header>


        <section className="admin-category-summary">
          <article>
            <div className="category-summary-icon total">
              <FaTags />
            </div>

            <div>
              <span>Total Categories</span>
              <strong>{categories.length}</strong>
            </div>
          </article>

          <article>
            <div className="category-summary-icon income">
              <FaArrowTrendUp />
            </div>

            <div>
              <span>Income Categories</span>
              <strong>{incomeCategories.length}</strong>
            </div>
          </article>

          <article>
            <div className="category-summary-icon expense">
              <FaArrowTrendDown />
            </div>

            <div>
              <span>Expense Categories</span>
              <strong>{expenseCategories.length}</strong>
            </div>
          </article>
        </section>


        {message && (
          <div className="admin-category-success">
            {message}
          </div>
        )}

        {error && !showModal && (
          <div className="admin-category-error">
            {error}
          </div>
        )}


        {loading ? (
          <div className="admin-category-loading">
            <div className="admin-category-spinner"></div>
            <p>Loading default categories...</p>
          </div>
        ) : (
          <section className="admin-category-columns">

            <div className="admin-category-group">
              <div className="admin-category-group-header">
                <div>
                  <span className="group-label income">
                    INCOME
                  </span>

                  <h2>Income Categories</h2>

                  <p>
                    Default sources of money available to
                    students.
                  </p>
                </div>

                <strong>{incomeCategories.length}</strong>
              </div>

              <div className="admin-category-list">
                {incomeCategories.length > 0 ? (
                  incomeCategories.map(renderCategory)
                ) : (
                  <div className="admin-category-empty">
                    No income categories available.
                  </div>
                )}
              </div>
            </div>
            <div className="admin-category-group">
              <div className="admin-category-group-header">
                <div>
                  <span className="group-label expense">
                    EXPENSE
                  </span>

                  <h2>Expense Categories</h2>

                  <p>
                    Default spending categories available to
                    students.
                  </p>
                </div>

                <strong>{expenseCategories.length}</strong>
              </div>

              <div className="admin-category-list">
                {expenseCategories.length > 0 ? (
                  expenseCategories.map(renderCategory)
                ) : (
                  <div className="admin-category-empty">
                    No expense categories available.
                  </div>
                )}
              </div>
            </div>
          </section>
        )}
      </main>


      {showModal && (
        <div
          className="admin-category-modal-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              closeModal();
            }
          }}
        >
          <div className="admin-category-modal">
            <button
              type="button"
              className="admin-category-modal-close"
              onClick={closeModal}
              disabled={saving}
            >
              <FaXmark />
            </button>

            <div className="admin-category-modal-icon">
              {editingCategory ? <FaPen /> : <FaPlus />}
            </div>

            <span className="admin-category-modal-label">
              {editingCategory
                ? "EDIT SYSTEM CATEGORY"
                : "NEW SYSTEM CATEGORY"}
            </span>

            <h2>
              {editingCategory
                ? "Edit Default Category"
                : "Add Default Category"}
            </h2>

            <p>
              This category will be available as a system
              default for CampusCoin students.
            </p>

            {error && (
              <div className="admin-category-modal-error">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <label htmlFor="admin-category-name">
                Category Name
              </label>

              <input
                id="admin-category-name"
                type="text"
                maxLength="100"
                autoFocus
                placeholder="e.g. Freelance"
                value={formData.name}
                onChange={(e) => {
                  setFormData((current) => ({
                    ...current,
                    name: e.target.value,
                  }));

                  if (error) setError("");
                }}
              />

              <label htmlFor="admin-category-type">
                Category Type
              </label>

              <select
                id="admin-category-type"
                value={formData.type}
                onChange={(e) =>
                  setFormData((current) => ({
                    ...current,
                    type: e.target.value,
                  }))
                }
              >
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>

              <div className="admin-category-modal-actions">
                <button
                  type="button"
                  className="admin-category-cancel"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-category-save"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingCategory
                      ? "Save Changes"
                      : "Add Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminCategories;