import { useEffect, useMemo, useState } from "react";
import {
  FaBullhorn,
  FaPlus,
  FaPen,
  FaTrash,
  FaLightbulb,
  FaCircleCheck,
  FaCircleXmark,
  FaXmark,
  FaCalendarDays,
} from "react-icons/fa6";

import DashboardSidebar from "../components/DashboardSidebar";
import api from "../api/axios";
import "../styles/AdminAnnouncements.css";

function AdminAnnouncements() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusLoadingId, setStatusLoadingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const [filter, setFilter] = useState("all");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const [formData, setFormData] = useState({
    title: "",
    message: "",
    type: "announcement",
    is_active: true,
    start_date: "",
    end_date: "",
  });

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/announcements");

      setItems(response.data.announcements || []);
    } catch (err) {
      console.error("Announcements Error:", err);

      setError(
        err.response?.data?.message ||
          "Could not load announcements."
      );
    } finally {
      setLoading(false);
    }
  };



  const counts = useMemo(() => {
    return {
      total: items.length,

      announcements: items.filter(
        (item) => item.type === "announcement"
      ).length,

      tips: items.filter(
        (item) => item.type === "saving_tip"
      ).length,

      active: items.filter(
        (item) => Boolean(item.is_active)
      ).length,
    };
  }, [items]);


  const filteredItems = useMemo(() => {
    if (filter === "announcement") {
      return items.filter(
        (item) => item.type === "announcement"
      );
    }

    if (filter === "saving_tip") {
      return items.filter(
        (item) => item.type === "saving_tip"
      );
    }

    return items;
  }, [items, filter]);


  const openAddModal = () => {
    setEditingItem(null);

    setFormData({
      title: "",
      message: "",
      type: "announcement",
      is_active: true,
      start_date: "",
      end_date: "",
    });

    setError("");
    setMessage("");
    setShowModal(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);

    setFormData({
      title: item.title || "",
      message: item.message || "",
      type: item.type || "announcement",
      is_active: Boolean(item.is_active),

      start_date: item.start_date
        ? item.start_date.substring(0, 10)
        : "",

      end_date: item.end_date
        ? item.end_date.substring(0, 10)
        : "",
    });

    setError("");
    setMessage("");
    setShowModal(true);
  };

  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setEditingItem(null);
    setError("");
  };


  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      setError("Title is required.");
      return;
    }

    if (!formData.message.trim()) {
      setError("Message is required.");
      return;
    }

    if (
      formData.start_date &&
      formData.end_date &&
      formData.end_date < formData.start_date
    ) {
      setError(
        "End date cannot be earlier than start date."
      );
      return;
    }

    const payload = {
      title: formData.title.trim(),
      message: formData.message.trim(),
      type: formData.type,
      is_active: Boolean(formData.is_active),
      start_date: formData.start_date || null,
      end_date: formData.end_date || null,
    };

    try {
      setSaving(true);
      setError("");
      setMessage("");

      let response;

      if (editingItem) {
        response = await api.put(
          `/admin/announcements/${editingItem.id}`,
          payload
        );

        setItems((current) =>
          current.map((item) =>
            item.id === editingItem.id
              ? response.data.announcement
              : item
          )
        );
      } else {
        response = await api.post(
          "/admin/announcements",
          payload
        );

        setItems((current) => [
          response.data.announcement,
          ...current,
        ]);
      }

      setShowModal(false);
      setEditingItem(null);

      showSuccess(response.data.message);
    } catch (err) {
      console.error("Save Announcement Error:", err);

      const validationErrors =
        err.response?.data?.errors;

      setError(
        validationErrors?.title?.[0] ||
          validationErrors?.message?.[0] ||
          validationErrors?.type?.[0] ||
          validationErrors?.start_date?.[0] ||
          validationErrors?.end_date?.[0] ||
          err.response?.data?.message ||
          "Could not save this item."
      );
    } finally {
      setSaving(false);
    }
  };



  const toggleStatus = async (item) => {
    try {
      setStatusLoadingId(item.id);
      setError("");
      setMessage("");

      const response = await api.put(
        `/admin/announcements/${item.id}/status`,
        {
          is_active: !Boolean(item.is_active),
        }
      );

      setItems((current) =>
        current.map((currentItem) =>
          currentItem.id === item.id
            ? response.data.announcement
            : currentItem
        )
      );

      showSuccess(response.data.message);
    } catch (err) {
      console.error("Status Update Error:", err);

      setError(
        err.response?.data?.message ||
          "Could not update status."
      );
    } finally {
      setStatusLoadingId(null);
    }
  };

 

  const deleteItem = async (item) => {
    const confirmed = window.confirm(
      `Delete "${item.title}"?`
    );

    if (!confirmed) return;

    try {
      setDeletingId(item.id);
      setError("");
      setMessage("");

      const response = await api.delete(
        `/admin/announcements/${item.id}`
      );

      setItems((current) =>
        current.filter(
          (currentItem) => currentItem.id !== item.id
        )
      );

      showSuccess(response.data.message);
    } catch (err) {
      console.error("Delete Announcement Error:", err);

      setError(
        err.response?.data?.message ||
          "Could not delete this item."
      );
    } finally {
      setDeletingId(null);
    }
  };

 

  const showSuccess = (text) => {
    setMessage(text);

    setTimeout(() => {
      setMessage("");
    }, 3000);
  };

  const formatDate = (date) => {
    if (!date) return null;

    return new Date(date).toLocaleDateString(
      undefined,
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    );
  };


  return (
    <div className="admin-announcements-layout">
      <DashboardSidebar />

      <main className="admin-announcements-main">


        <header className="admin-announcements-header">
          <div>
            <span className="admin-announcements-label">
              COMMUNICATION
            </span>

            <h1>Announcements & Tips</h1>

            <p className="admin-announcements-subtitle">
              Manage student announcements and financial
              saving tips.
            </p>
          </div>

          <button
            type="button"
            className="admin-announcements-add"
            onClick={openAddModal}
          >
            <FaPlus />
            Create New
          </button>
        </header>



        <section className="announcement-summary-grid">
          <article>
            <div className="announcement-summary-icon total">
              <FaBullhorn />
            </div>

            <div>
              <span>Total Items</span>
              <strong>{counts.total}</strong>
            </div>
          </article>

          <article>
            <div className="announcement-summary-icon announce">
              <FaBullhorn />
            </div>

            <div>
              <span>Announcements</span>
              <strong>{counts.announcements}</strong>
            </div>
          </article>

          <article>
            <div className="announcement-summary-icon tips">
              <FaLightbulb />
            </div>

            <div>
              <span>Saving Tips</span>
              <strong>{counts.tips}</strong>
            </div>
          </article>

          <article>
            <div className="announcement-summary-icon active">
              <FaCircleCheck />
            </div>

            <div>
              <span>Active</span>
              <strong>{counts.active}</strong>
            </div>
          </article>
        </section>


        {message && (
          <div className="announcement-success-message">
            {message}
          </div>
        )}

        {error && !showModal && (
          <div className="announcement-error-message">
            {error}
          </div>
        )}

        <section className="announcement-toolbar">
          <div>
            <button
              className={
                filter === "all" ? "active" : ""
              }
              onClick={() => setFilter("all")}
            >
              All
              <span>{counts.total}</span>
            </button>

            <button
              className={
                filter === "announcement"
                  ? "active"
                  : ""
              }
              onClick={() =>
                setFilter("announcement")
              }
            >
              Announcements
              <span>{counts.announcements}</span>
            </button>

            <button
              className={
                filter === "saving_tip"
                  ? "active"
                  : ""
              }
              onClick={() =>
                setFilter("saving_tip")
              }
            >
              Saving Tips
              <span>{counts.tips}</span>
            </button>
          </div>
        </section>


        {loading ? (
          <div className="announcement-loading">
            <div className="announcement-spinner"></div>
            <p>Loading announcements...</p>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="announcement-empty">
            <FaBullhorn />

            <h2>No items found</h2>

            <p>
              Create an announcement or saving tip for
              CampusCoin students.
            </p>

            <button onClick={openAddModal}>
              <FaPlus />
              Create First Item
            </button>
          </div>
        ) : (
          <section className="announcement-list">
            {filteredItems.map((item) => (
              <article
                className="announcement-item"
                key={item.id}
              >
                <div
                  className={`announcement-item-icon ${
                    item.type === "saving_tip"
                      ? "tip"
                      : "announcement"
                  }`}
                >
                  {item.type === "saving_tip" ? (
                    <FaLightbulb />
                  ) : (
                    <FaBullhorn />
                  )}
                </div>

                <div className="announcement-item-content">
                  <div className="announcement-item-top">
                    <div className="announcement-badges">
                      <span
                        className={`announcement-type-badge ${
                          item.type
                        }`}
                      >
                        {item.type === "saving_tip"
                          ? "Saving Tip"
                          : "Announcement"}
                      </span>

                      <span
                        className={`announcement-status-badge ${
                          item.is_active
                            ? "active"
                            : "inactive"
                        }`}
                      >
                        {item.is_active
                          ? "Active"
                          : "Inactive"}
                      </span>
                    </div>

                    <div className="announcement-actions">
                      <button
                        className="announcement-edit-button"
                        onClick={() =>
                          openEditModal(item)
                        }
                        title="Edit"
                      >
                        <FaPen />
                      </button>

                      <button
                        className="announcement-delete-button"
                        disabled={
                          deletingId === item.id
                        }
                        onClick={() =>
                          deleteItem(item)
                        }
                        title="Delete"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </div>

                  <h2>{item.title}</h2>

                  <p>{item.message}</p>

                  <div className="announcement-item-footer">
                    <div className="announcement-dates">
                      {(item.start_date ||
                        item.end_date) && (
                        <>
                          <FaCalendarDays />

                          <span>
                            {item.start_date
                              ? formatDate(
                                  item.start_date
                                )
                              : "Immediately"}

                            {" — "}

                            {item.end_date
                              ? formatDate(
                                  item.end_date
                                )
                              : "No end date"}
                          </span>
                        </>
                      )}
                    </div>

                    <button
                      className={`announcement-status-button ${
                        item.is_active
                          ? "deactivate"
                          : "activate"
                      }`}
                      disabled={
                        statusLoadingId === item.id
                      }
                      onClick={() =>
                        toggleStatus(item)
                      }
                    >
                      {item.is_active ? (
                        <>
                          <FaCircleXmark />
                          Deactivate
                        </>
                      ) : (
                        <>
                          <FaCircleCheck />
                          Activate
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </section>
        )}
      </main>


      {showModal && (
        <div
          className="announcement-modal-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              closeModal();
            }
          }}
        >
          <div className="announcement-modal">
            <button
              type="button"
              className="announcement-modal-close"
              onClick={closeModal}
              disabled={saving}
            >
              <FaXmark />
            </button>

            <div className="announcement-modal-icon">
              {editingItem ? <FaPen /> : <FaPlus />}
            </div>

            <span className="announcement-modal-label">
              {editingItem
                ? "EDIT COMMUNICATION"
                : "NEW COMMUNICATION"}
            </span>

            <h2>
              {editingItem
                ? "Edit Item"
                : "Create New Item"}
            </h2>

            <p>
              Publish an announcement or financial saving
              tip for CampusCoin students.
            </p>

            {error && (
              <div className="announcement-modal-error">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="announcement-form-field">
                <label>Type</label>

                <div className="announcement-type-options">
                  <button
                    type="button"
                    className={
                      formData.type === "announcement"
                        ? "selected"
                        : ""
                    }
                    onClick={() =>
                      setFormData((current) => ({
                        ...current,
                        type: "announcement",
                      }))
                    }
                  >
                    <FaBullhorn />
                    Announcement
                  </button>

                  <button
                    type="button"
                    className={
                      formData.type === "saving_tip"
                        ? "selected"
                        : ""
                    }
                    onClick={() =>
                      setFormData((current) => ({
                        ...current,
                        type: "saving_tip",
                      }))
                    }
                  >
                    <FaLightbulb />
                    Saving Tip
                  </button>
                </div>
              </div>

              <div className="announcement-form-field">
                <label htmlFor="announcement-title">
                  Title
                </label>

                <input
                  id="announcement-title"
                  type="text"
                  maxLength="150"
                  placeholder="Enter title"
                  value={formData.title}
                  onChange={(e) => {
                    setFormData((current) => ({
                      ...current,
                      title: e.target.value,
                    }));

                    if (error) setError("");
                  }}
                />
              </div>

              <div className="announcement-form-field">
                <label htmlFor="announcement-message">
                  Message
                </label>

                <textarea
                  id="announcement-message"
                  maxLength="2000"
                  placeholder="Write your message..."
                  value={formData.message}
                  onChange={(e) => {
                    setFormData((current) => ({
                      ...current,
                      message: e.target.value,
                    }));

                    if (error) setError("");
                  }}
                />

                <span className="announcement-character-count">
                  {formData.message.length}/2000
                </span>
              </div>

              <div className="announcement-date-grid">
                <div className="announcement-form-field">
                  <label htmlFor="announcement-start">
                    Start Date
                  </label>

                  <input
                    id="announcement-start"
                    type="date"
                    value={formData.start_date}
                    onChange={(e) =>
                      setFormData((current) => ({
                        ...current,
                        start_date: e.target.value,
                      }))
                    }
                  />
                </div>

                <div className="announcement-form-field">
                  <label htmlFor="announcement-end">
                    End Date
                  </label>

                  <input
                    id="announcement-end"
                    type="date"
                    min={formData.start_date || undefined}
                    value={formData.end_date}
                    onChange={(e) =>
                      setFormData((current) => ({
                        ...current,
                        end_date: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              <label className="announcement-active-control">
                <input
                  type="checkbox"
                  checked={formData.is_active}
                  onChange={(e) =>
                    setFormData((current) => ({
                      ...current,
                      is_active: e.target.checked,
                    }))
                  }
                />

                <span className="announcement-switch">
                  <span></span>
                </span>

                <div>
                  <strong>Active</strong>
                  <small>
                    Make this item available to students.
                  </small>
                </div>
              </label>

              <div className="announcement-modal-actions">
                <button
                  type="button"
                  className="announcement-cancel"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="announcement-save"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingItem
                      ? "Save Changes"
                      : "Publish Item"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminAnnouncements;