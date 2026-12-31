import { useEffect, useMemo, useState } from "react";
import {
  FaEnvelope,
  FaEnvelopeOpen,
  FaPaperPlane,
  FaRotate,
  FaUser,
  FaClock,
  FaCheck,
  FaArrowLeft,
} from "react-icons/fa6";

import DashboardSidebar from "../components/DashboardSidebar";
import api from "../api/axios";
import "../styles/AdminContactMessages.css";

function AdminContactMessages() {
  const [messages, setMessages] = useState([]);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [reply, setReply] = useState("");
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [opening, setOpening] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetchMessages();
  }, []);

  const fetchMessages = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/contact-messages");
      setMessages(response.data?.messages || []);
    } catch (err) {
      console.error("Contact Messages Error:", err);
      setError(
        err.response?.data?.message ||
          "Could not load contact messages."
      );
    } finally {
      setLoading(false);
    }
  };

  const openMessage = async (id) => {
    try {
      setOpening(true);
      setError("");
      setSuccess("");

      const response = await api.get(
        `/admin/contact-messages/${id}`
      );

      const message = response.data?.message;

      if (!message) {
        setError("Message could not be opened.");
        return;
      }

      setSelectedMessage(message);
      setReply(message.admin_reply || "");

      setMessages((current) =>
        current.map((item) =>
          item.id === message.id ? message : item
        )
      );
    } catch (err) {
      console.error("Open Contact Message Error:", err);
      setError(
        err.response?.data?.message ||
          "Could not open this message."
      );
    } finally {
      setOpening(false);
    }
  };

  const sendReply = async (event) => {
    event.preventDefault();

    const cleanReply = reply.trim();

    if (cleanReply.length < 2) {
      setError("Please enter a reply before sending.");
      return;
    }

    try {
      setSending(true);
      setError("");
      setSuccess("");

      const response = await api.post(
        `/admin/contact-messages/${selectedMessage.id}/reply`,
        { reply: cleanReply }
      );

      const updatedMessage =
        response.data?.data || {
          ...selectedMessage,
          admin_reply: cleanReply,
          status: "replied",
          replied_at: new Date().toISOString(),
        };

      setSelectedMessage(updatedMessage);

      setMessages((current) =>
        current.map((item) =>
          item.id === updatedMessage.id
            ? updatedMessage
            : item
        )
      );

      setSuccess("Reply sent successfully to the user's email.");
    } catch (err) {
      console.error("Contact Reply Error:", err);

      const validationReply =
        err.response?.data?.errors?.reply?.[0];

      setError(
        validationReply ||
          err.response?.data?.message ||
          "Unable to send the reply email."
      );
    } finally {
      setSending(false);
    }
  };

  const formatDate = (value) => {
    if (!value) return "-";

    return new Date(value).toLocaleString("en-PK", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const subjectLabel = (subject) => {
    const labels = {
      question: "Question",
      feedback: "Feedback",
      suggestion: "Suggestion",
      technical: "Technical Issue",
      other: "Other",
    };

    return labels[subject] || subject || "No Subject";
  };

  const counts = useMemo(() => {
    return {
      all: messages.length,
      new: messages.filter((item) => item.status === "new").length,
      read: messages.filter((item) => item.status === "read").length,
      replied: messages.filter((item) => item.status === "replied").length,
    };
  }, [messages]);

  const filteredMessages = useMemo(() => {
    const query = search.trim().toLowerCase();

    return messages.filter((item) => {
      const matchesStatus =
        filter === "all" || item.status === filter;

      const matchesSearch =
        !query ||
        item.name?.toLowerCase().includes(query) ||
        item.email?.toLowerCase().includes(query) ||
        subjectLabel(item.subject).toLowerCase().includes(query) ||
        item.message?.toLowerCase().includes(query);

      return matchesStatus && matchesSearch;
    });
  }, [messages, filter, search]);

  const closeDetails = () => {
    setSelectedMessage(null);
    setReply("");
    setError("");
    setSuccess("");
  };

  return (
    <div className="admin-contact-layout">
      <DashboardSidebar />

      <main className="admin-contact-main">
        <header className="admin-contact-header">
          <div>
            <span className="admin-contact-eyebrow">
              ADMIN SUPPORT
            </span>
            <h1>Contact Messages</h1>
            <p>
              Review visitor messages and reply directly to
              their submitted email address.
            </p>
          </div>

          <button
            type="button"
            className="admin-contact-refresh"
            onClick={fetchMessages}
            disabled={loading}
          >
            <FaRotate />
            <span>{loading ? "Refreshing..." : "Refresh"}</span>
          </button>
        </header>

        <section className="admin-contact-stats">
          <article className="admin-contact-stat admin-contact-stat-featured">
            <span>All Messages</span>
            <strong>{counts.all}</strong>
            <small>Total contact requests</small>
          </article>

          <article className="admin-contact-stat">
            <span>New</span>
            <strong>{counts.new}</strong>
            <small>Waiting to be opened</small>
          </article>

          <article className="admin-contact-stat">
            <span>Read</span>
            <strong>{counts.read}</strong>
            <small>Opened, not replied</small>
          </article>

          <article className="admin-contact-stat">
            <span>Replied</span>
            <strong>{counts.replied}</strong>
            <small>Email reply sent</small>
          </article>
        </section>

        {error && !selectedMessage && (
          <div className="admin-contact-alert admin-contact-alert-error">
            {error}
          </div>
        )}

        <section className="admin-contact-panel">
          <div className="admin-contact-toolbar">
            <div className="admin-contact-filters">
              {["all", "new", "read", "replied"].map((status) => (
                <button
                  key={status}
                  type="button"
                  className={filter === status ? "active" : ""}
                  onClick={() => setFilter(status)}
                >
                  {status === "all"
                    ? "All"
                    : status.charAt(0).toUpperCase() +
                      status.slice(1)}
                  <span>{counts[status]}</span>
                </button>
              ))}
            </div>

            <input
              type="search"
              className="admin-contact-search"
              placeholder="Search name, email, subject..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          {loading ? (
            <div className="admin-contact-state">
              <div className="admin-contact-spinner" />
              <p>Loading contact messages...</p>
            </div>
          ) : filteredMessages.length === 0 ? (
            <div className="admin-contact-state">
              <FaEnvelope className="admin-contact-empty-icon" />
              <h3>No messages found</h3>
              <p>
                There are no contact messages matching this view.
              </p>
            </div>
          ) : (
            <div className="admin-contact-list">
              {filteredMessages.map((item) => (
                <button
                  type="button"
                  className={`admin-contact-item ${
                    item.status === "new"
                      ? "admin-contact-item-new"
                      : ""
                  }`}
                  key={item.id}
                  onClick={() => openMessage(item.id)}
                  disabled={opening}
                >
                  <div className="admin-contact-item-icon">
                    {item.status === "new" ? (
                      <FaEnvelope />
                    ) : (
                      <FaEnvelopeOpen />
                    )}
                  </div>

                  <div className="admin-contact-item-body">
                    <div className="admin-contact-item-top">
                      <div>
                        <strong>{item.name}</strong>
                        <span>{item.email}</span>
                      </div>

                      <span
                        className={`admin-contact-status status-${item.status}`}
                      >
                        {item.status || "new"}
                      </span>
                    </div>

                    <h3>{subjectLabel(item.subject)}</h3>

                    <p>{item.message}</p>

                    <div className="admin-contact-item-footer">
                      <span>
                        <FaClock />
                        {formatDate(item.created_at)}
                      </span>

                      {item.status === "replied" && (
                        <span className="admin-contact-replied-note">
                          <FaCheck />
                          Reply sent
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>
      </main>

      {selectedMessage && (
        <div
          className="admin-contact-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeDetails();
            }
          }}
        >
          <section className="admin-contact-modal">
            <div className="admin-contact-modal-header">
              <button
                type="button"
                className="admin-contact-back"
                onClick={closeDetails}
              >
                <FaArrowLeft />
              </button>

              <div>
                <span>CONTACT REQUEST</span>
                <h2>{subjectLabel(selectedMessage.subject)}</h2>
              </div>

              <span
                className={`admin-contact-status status-${selectedMessage.status}`}
              >
                {selectedMessage.status}
              </span>
            </div>

            <div className="admin-contact-sender">
              <div className="admin-contact-sender-avatar">
                <FaUser />
              </div>

              <div>
                <strong>{selectedMessage.name}</strong>
                <a href={`mailto:${selectedMessage.email}`}>
                  {selectedMessage.email}
                </a>
              </div>

              <time>
                {formatDate(selectedMessage.created_at)}
              </time>
            </div>

            <div className="admin-contact-message-box">
              <span>MESSAGE</span>
              <p>{selectedMessage.message}</p>
            </div>

            {selectedMessage.status === "replied" &&
              selectedMessage.admin_reply && (
                <div className="admin-contact-previous-reply">
                  <span>REPLY SENT</span>
                  <p>{selectedMessage.admin_reply}</p>
                  <small>
                    {formatDate(selectedMessage.replied_at)}
                  </small>
                </div>
              )}

            <form
              className="admin-contact-reply-form"
              onSubmit={sendReply}
            >
              <label htmlFor="admin-contact-reply">
                {selectedMessage.status === "replied"
                  ? "Send another reply"
                  : "Write reply"}
              </label>

              <textarea
                id="admin-contact-reply"
                value={reply}
                onChange={(event) => {
                  setReply(event.target.value);
                  setError("");
                  setSuccess("");
                }}
                placeholder="Write your response to the user..."
                maxLength={2000}
                rows={7}
                disabled={sending}
              />

              <div className="admin-contact-reply-meta">
                <span>{reply.length}/2000</span>
                <span>
                  Reply will be emailed to{" "}
                  <strong>{selectedMessage.email}</strong>
                </span>
              </div>

              {error && (
                <div className="admin-contact-alert admin-contact-alert-error">
                  {error}
                </div>
              )}

              {success && (
                <div className="admin-contact-alert admin-contact-alert-success">
                  {success}
                </div>
              )}

              <button
                type="submit"
                className="admin-contact-send"
                disabled={sending || reply.trim().length < 2}
              >
                <FaPaperPlane />
                <span>
                  {sending ? "Sending Email..." : "Send Reply"}
                </span>
              </button>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

export default AdminContactMessages;
