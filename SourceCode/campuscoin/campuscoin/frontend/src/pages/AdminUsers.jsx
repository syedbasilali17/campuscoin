import { useEffect, useState } from "react";
import {
  FaUsers,
  FaUserCheck,
  FaUserSlash,
  FaMagnifyingGlass,
  FaTriangleExclamation,
  FaXmark,
  FaRotate,
  FaCheck,
  FaKey,
  FaCopy,
} from "react-icons/fa6";

import DashboardSidebar from "../components/DashboardSidebar";
import api from "../api/axios";
import "../styles/AdminUsers.css";

function AdminUsers() {
  const [students, setStudents] = useState([]);
  const [reactivationRequests, setReactivationRequests] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");

  const [updatingId, setUpdatingId] = useState(null);
  const [reviewingRequestId, setReviewingRequestId] =
    useState(null);


  const [disableStudent, setDisableStudent] =
    useState(null);

  const [disableReason, setDisableReason] =
    useState("");

  const [reasonError, setReasonError] =
    useState("");


  const [resetStudent, setResetStudent] = useState(null);
  const [resettingId, setResettingId] = useState(null);
  const [temporaryPassword, setTemporaryPassword] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetchStudents();
  }, []);


  const fetchStudents = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        "/admin/users"
      );

      setStudents(
        response.data.students || []
      );

      setReactivationRequests(
        response.data.reactivation_requests || []
      );
    } catch (error) {
      console.error(
        "Admin Users Error:",
        error
      );

      setError(
        error.response?.data?.message ||
          "Could not load students."
      );
    } finally {
      setLoading(false);
    }
  };

 

  const openDisableModal = (student) => {
    setDisableStudent(student);
    setDisableReason("");
    setReasonError("");
    setError("");
    setMessage("");
  };

  const closeDisableModal = () => {
    if (updatingId) return;

    setDisableStudent(null);
    setDisableReason("");
    setReasonError("");
  };



  const disableAccount = async () => {
    const reason = disableReason.trim();

    if (reason.length < 5) {
      setReasonError(
        "Please enter a valid reason of at least 5 characters."
      );

      return;
    }

    try {
      setUpdatingId(
        disableStudent.id
      );

      setReasonError("");
      setError("");
      setMessage("");

      const response = await api.put(
        `/admin/users/${disableStudent.id}/status`,
        {
          is_active: false,
          reason,
        }
      );

      setStudents((currentStudents) =>
        currentStudents.map((student) =>
          student.id === disableStudent.id
            ? {
                ...student,
                ...response.data.student,
              }
            : student
        )
      );

  
      setReactivationRequests(
        (currentRequests) =>
          currentRequests.filter(
            (request) =>
              request.user_id !==
              disableStudent.id
          )
      );

      setMessage(
        response.data.message
      );

      setDisableStudent(null);
      setDisableReason("");

      setTimeout(() => {
        setMessage("");
      }, 3000);
    } catch (error) {
      console.error(
        "Disable Account Error:",
        error
      );

      const validationMessage =
        error.response?.data?.errors
          ?.reason?.[0];

      setReasonError(
        validationMessage ||
          error.response?.data?.message ||
          "Could not disable student account."
      );
    } finally {
      setUpdatingId(null);
    }
  };


  const enableAccount = async (student) => {
    const confirmed = window.confirm(
      `Enable ${student.name}'s account again?`
    );

    if (!confirmed) return;

    try {
      setUpdatingId(student.id);
      setError("");
      setMessage("");

      const response = await api.put(
        `/admin/users/${student.id}/status`,
        {
          is_active: true,
        }
      );

      setStudents((currentStudents) =>
        currentStudents.map((item) =>
          item.id === student.id
            ? {
                ...item,
                ...response.data.student,
              }
            : item
        )
      );

      setReactivationRequests(
        (currentRequests) =>
          currentRequests.filter(
            (request) =>
              request.user_id !== student.id
          )
      );

      setMessage(
        response.data.message
      );

      setTimeout(() => {
        setMessage("");
      }, 3000);
    } catch (error) {
      console.error(
        "Enable Account Error:",
        error
      );

      setError(
        error.response?.data?.message ||
          "Could not enable student account."
      );
    } finally {
      setUpdatingId(null);
    }
  };



  const approveReactivation = async (
    request
  ) => {
    const confirmed = window.confirm(
      `Approve ${request.user?.name || "this student's"} reactivation request?`
    );

    if (!confirmed) return;

    try {
      setReviewingRequestId(
        request.id
      );

      setError("");
      setMessage("");

      const response = await api.put(
        `/admin/reactivation-requests/${request.id}/approve`
      );

      setStudents((currentStudents) =>
        currentStudents.map((student) =>
          student.id ===
          response.data.student.id
            ? {
                ...student,
                ...response.data.student,
              }
            : student
        )
      );

      
      setReactivationRequests(
        (currentRequests) =>
          currentRequests.filter(
            (item) =>
              item.id !== request.id
          )
      );

      setMessage(
        response.data.message
      );

      setTimeout(() => {
        setMessage("");
      }, 3500);
    } catch (error) {
      console.error(
        "Approve Reactivation Error:",
        error
      );

      setError(
        error.response?.data?.message ||
          "Could not approve reactivation request."
      );
    } finally {
      setReviewingRequestId(null);
    }
  };

  

  const rejectReactivation = async (
    request
  ) => {
    const confirmed = window.confirm(
      `Reject ${request.user?.name || "this student's"} reactivation request? Their account will remain disabled.`
    );

    if (!confirmed) return;

    try {
      setReviewingRequestId(
        request.id
      );

      setError("");
      setMessage("");

      const response = await api.put(
        `/admin/reactivation-requests/${request.id}/reject`
      );

  
      setReactivationRequests(
        (currentRequests) =>
          currentRequests.filter(
            (item) =>
              item.id !== request.id
          )
      );

      setMessage(
        response.data.message
      );

      setTimeout(() => {
        setMessage("");
      }, 3500);
    } catch (error) {
      console.error(
        "Reject Reactivation Error:",
        error
      );

      setError(
        error.response?.data?.message ||
          "Could not reject reactivation request."
      );
    } finally {
      setReviewingRequestId(null);
    }
  };


  const openResetModal = (student) => {
    setResetStudent(student);
    setTemporaryPassword("");
    setCopied(false);
    setError("");
    setMessage("");
  };

  const closeResetModal = () => {
    if (resettingId) return;

    setResetStudent(null);
    setTemporaryPassword("");
    setCopied(false);
  };

 const resetStudentPassword = async () => {
  if (!resetStudent) return;

  try {
    setResettingId(resetStudent.id);
    setError("");
    setMessage("");

    const response = await api.post(
      `/admin/users/${resetStudent.id}/reset-password`
    );

    setMessage(
      response.data.message ||
        "Password reset successfully. Temporary password sent to student email."
    );

    setResetStudent(null);
    setTemporaryPassword("");
    setCopied(false);

    setTimeout(() => {
      setMessage("");
    }, 5000);

  } catch (error) {
    console.error(
      "Reset Student Password Error:",
      error
    );

    setError(
      error.response?.data?.message ||
        "Could not reset student password."
    );
  } finally {
    setResettingId(null);
  }
};

  const copyTemporaryPassword = async () => {
    if (!temporaryPassword) return;

    try {
      await navigator.clipboard.writeText(
        temporaryPassword
      );

      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 1800);
    } catch (error) {
      console.error("Copy Password Error:", error);
    }
  };



  const filteredStudents =
    students.filter((student) => {
      const value =
        search.toLowerCase().trim();

      if (!value) return true;

      return (
        student.name
          ?.toLowerCase()
          .includes(value) ||
        student.email
          ?.toLowerCase()
          .includes(value)
      );
    });

  const activeStudents =
    students.filter((student) =>
      Boolean(student.is_active)
    ).length;

  const disabledStudents =
    students.length -
    activeStudents;



  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(
      date
    ).toLocaleDateString("en-PK", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="admin-users-layout">
      <DashboardSidebar />

      <main className="admin-users-main">

      

        <header className="admin-users-header">
          <div>
            <span className="admin-users-label">
              USER MANAGEMENT
            </span>

            <h1>Students</h1>

            <p>
              View and manage registered
              CampusCoin student accounts.
            </p>
          </div>

          <div className="admin-users-count">
            <FaUsers />

            <div>
              <span>
                Total Students
              </span>

              <strong>
                {students.length}
              </strong>
            </div>
          </div>
        </header>

    

        <section className="admin-user-summary">

          <article>
            <div className="summary-user-icon active">
              <FaUserCheck />
            </div>

            <div>
              <span>
                Active Accounts
              </span>

              <strong>
                {activeStudents}
              </strong>
            </div>
          </article>

          <article>
            <div className="summary-user-icon disabled">
              <FaUserSlash />
            </div>

            <div>
              <span>
                Disabled Accounts
              </span>

              <strong>
                {disabledStudents}
              </strong>
            </div>
          </article>

          <article className="reactivation-summary-card">
            <div className="summary-user-icon pending">
              <FaRotate />
            </div>

            <div>
              <span>
                Reactivation Requests
              </span>

              <strong>
                {reactivationRequests.length}
              </strong>
            </div>
          </article>

        </section>

        

        {message && (
          <div className="admin-users-success">
            {message}
          </div>
        )}

        {error && (
          <div className="admin-users-error">
            {error}
          </div>
        )}

       

        {!loading &&
          reactivationRequests.length > 0 && (
            <section className="reactivation-admin-section">

              <div className="reactivation-admin-heading">

                <div>
                  <span>
                    ACCOUNT REQUESTS
                  </span>

                  <h2>
                    Pending Reactivation
                  </h2>

                  <p>
                    Review requests from
                    students whose accounts
                    are currently disabled.
                  </p>
                </div>

                <div className="pending-request-badge">
                  {reactivationRequests.length}{" "}
                  Pending
                </div>

              </div>

              <div className="reactivation-request-list">

                {reactivationRequests.map(
                  (request) => (
                    <article
                      className="reactivation-request-card"
                      key={request.id}
                    >

                      <div className="request-student-section">

                        <div className="request-student-avatar">
                          {request.user?.name
                            ?.charAt(0)
                            .toUpperCase() ||
                            "S"}
                        </div>

                        <div>
                          <strong>
                            {request.user?.name ||
                              "Student"}
                          </strong>

                          <span>
                            {request.user?.email ||
                              "-"}
                          </span>

                          <small>
                            Requested{" "}
                            {formatDate(
                              request.created_at
                            )}
                          </small>
                        </div>

                      </div>

                      <div className="request-information">

                        <div className="request-info-block">
                          <span>
                            DISABLED FOR
                          </span>

                          <p>
                            {request.user
                              ?.disabled_reason ||
                              "No reason recorded"}
                          </p>
                        </div>

                        <div className="request-info-block student-message">
                          <span>
                            STUDENT MESSAGE
                          </span>

                          <p>
                            {request.message ||
                              "No additional message provided."}
                          </p>
                        </div>

                      </div>

                      <div className="request-actions">

                        <span className="request-pending-status">
                          Pending
                        </span>

                        <div className="request-buttons">

                          <button
                            type="button"
                            className="request-reject-button"
                            disabled={
                              reviewingRequestId ===
                              request.id
                            }
                            onClick={() =>
                              rejectReactivation(
                                request
                              )
                            }
                          >
                            <FaXmark />

                            Reject
                          </button>

                          <button
                            type="button"
                            className="request-approve-button"
                            disabled={
                              reviewingRequestId ===
                              request.id
                            }
                            onClick={() =>
                              approveReactivation(
                                request
                              )
                            }
                          >
                            <FaCheck />

                            {reviewingRequestId ===
                            request.id
                              ? "Processing..."
                              : "Approve"}
                          </button>

                        </div>

                      </div>

                    </article>
                  )
                )}

              </div>

            </section>
          )}

       

        <section className="admin-users-card">

          <div className="admin-users-toolbar">

            <div>
              <span>
                REGISTERED USERS
              </span>

              <h2>
                Student Accounts
              </h2>
            </div>

            <div className="admin-user-search">
              <FaMagnifyingGlass />

              <input
                type="text"
                placeholder="Search name or email..."
                value={search}
                onChange={(e) =>
                  setSearch(
                    e.target.value
                  )
                }
              />
            </div>

          </div>

          {loading ? (
            <div className="admin-users-loading">
              <div className="admin-users-spinner"></div>

              <p>
                Loading students...
              </p>
            </div>
          ) : filteredStudents.length ===
            0 ? (
            <div className="admin-users-empty">
              <FaUsers />

              <h3>
                No students found
              </h3>

              <p>
                No student account matches
                your search.
              </p>
            </div>
          ) : (
            <div className="admin-users-table-wrapper">

              <table className="admin-users-table">

                <thead>
                  <tr>
                    <th>
                      Student
                    </th>

                    <th>
                      Joined
                    </th>

                    <th>
                      Status
                    </th>

                    <th>
                      Account Details
                    </th>

                    <th>
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody>

                  {filteredStudents.map(
                    (student) => {
                      const isActive =
                        Boolean(
                          student.is_active
                        );

                      return (
                        <tr
                          key={student.id}
                        >

                          <td>
                            <div className="admin-user-info">

                              <div className="admin-user-avatar">
                                {student.name
                                  ?.charAt(0)
                                  .toUpperCase() ||
                                  "S"}
                              </div>

                              <div>
                                <strong>
                                  {student.name}
                                </strong>

                                <span>
                                  {student.email}
                                </span>
                              </div>

                            </div>
                          </td>

                          <td>
                            {formatDate(
                              student.created_at
                            )}
                          </td>

                          <td>
                            <span
                              className={`admin-user-status ${
                                isActive
                                  ? "active"
                                  : "disabled"
                              }`}
                            >
                              {isActive
                                ? "Active"
                                : "Disabled"}
                            </span>
                          </td>

                          <td>
                            {isActive ? (
                              <span className="account-ok">
                                Account in good
                                standing
                              </span>
                            ) : (
                              <div className="disabled-details">

                                <strong>
                                  Disable reason
                                </strong>

                                <p>
                                  {student.disabled_reason ||
                                    "No reason recorded"}
                                </p>

                                {student.disabled_at && (
                                  <small>
                                    Disabled{" "}
                                    {formatDate(
                                      student.disabled_at
                                    )}
                                  </small>
                                )}

                              </div>
                            )}
                          </td>

                          <td>
                            <div className="admin-user-action-buttons">
                              <button
                                type="button"
                                className="admin-reset-button"
                                disabled={
                                  resettingId === student.id ||
                                  updatingId === student.id
                                }
                                onClick={() =>
                                  openResetModal(student)
                                }
                              >
                                <FaKey />
                                Reset
                              </button>

                              <button
                                type="button"
                                disabled={
                                  updatingId === student.id ||
                                  resettingId === student.id
                                }
                                className={`admin-status-button ${
                                  isActive
                                    ? "disable"
                                    : "enable"
                                }`}
                                onClick={() => {
                                  if (isActive) {
                                    openDisableModal(student);
                                  } else {
                                    enableAccount(student);
                                  }
                                }}
                              >
                                {updatingId === student.id
                                  ? "Updating..."
                                  : isActive
                                    ? "Disable"
                                    : "Enable"}
                              </button>
                            </div>
                          </td>

                        </tr>
                      );
                    }
                  )}

                </tbody>

              </table>

            </div>
          )}

        </section>

      </main>

   

      {disableStudent && (
        <div
          className="disable-modal-overlay"
          onMouseDown={(e) => {
            if (
              e.target ===
              e.currentTarget
            ) {
              closeDisableModal();
            }
          }}
        >

          <div className="disable-modal">

            <button
              type="button"
              className="disable-modal-close"
              onClick={
                closeDisableModal
              }
              disabled={Boolean(
                updatingId
              )}
            >
              <FaXmark />
            </button>

            <div className="disable-modal-icon">
              <FaTriangleExclamation />
            </div>

            <span className="disable-modal-label">
              ACCOUNT ACTION
            </span>

            <h2>
              Disable Student Account
            </h2>

            <p className="disable-modal-description">
              You are disabling{" "}

              <strong>
                {disableStudent.name}
              </strong>

              . The student will be signed
              out and prevented from
              accessing CampusCoin.
            </p>

            <label
              className="disable-reason-label"
              htmlFor="disable-reason"
            >
              Reason for disabling
              <span>*</span>
            </label>

            <textarea
              id="disable-reason"
              rows="5"
              maxLength="1000"
              value={disableReason}
              placeholder="Explain why this account is being disabled..."
              onChange={(e) => {
                setDisableReason(
                  e.target.value
                );

                if (reasonError) {
                  setReasonError("");
                }
              }}
            />

            <div className="disable-reason-meta">

              <span>
                {reasonError ||
                  "Minimum 5 characters"}
              </span>

              <span>
                {disableReason.length}
                /1000
              </span>

            </div>

            <div className="disable-modal-actions">

              <button
                type="button"
                className="disable-cancel-button"
                onClick={
                  closeDisableModal
                }
                disabled={Boolean(
                  updatingId
                )}
              >
                Cancel
              </button>

              <button
                type="button"
                className="disable-confirm-button"
                onClick={
                  disableAccount
                }
                disabled={Boolean(
                  updatingId
                )}
              >
                {updatingId
                  ? "Disabling..."
                  : "Disable Account"}
              </button>

            </div>

          </div>

        </div>
      )}

 

      {resetStudent && (
        <div
          className="reset-password-modal-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              closeResetModal();
            }
          }}
        >
          <div className="reset-password-modal">
            <button
              type="button"
              className="reset-password-modal-close"
              onClick={closeResetModal}
              disabled={Boolean(resettingId)}
            >
              <FaXmark />
            </button>

            <div className="reset-password-modal-icon">
              <FaKey />
            </div>

            <span className="reset-password-modal-label">
              PASSWORD RESET
            </span>

            <h2>
              {temporaryPassword
                ? "Temporary Password Created"
                : "Reset Student Password"}
            </h2>

            {!temporaryPassword ? (
              <>
                <p className="reset-password-modal-description">
                  Reset the password for{" "}
                  <strong>{resetStudent.name}</strong>.
                  Their existing login sessions will be
                  revoked and a new temporary password
                  will be generated.
                </p>

                <div className="reset-password-student">
                  <span>{resetStudent.name}</span>
                  <small>{resetStudent.email}</small>
                </div>

                <div className="reset-password-modal-actions">
                  <button
                    type="button"
                    className="reset-password-cancel"
                    onClick={closeResetModal}
                    disabled={Boolean(resettingId)}
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    className="reset-password-confirm"
                    onClick={resetStudentPassword}
                    disabled={Boolean(resettingId)}
                  >
                    {resettingId
                      ? "Resetting..."
                      : "Reset Password"}
                  </button>
                </div>
              </>
            ) : (
              <>
                <p className="reset-password-modal-description">
                  Password reset successful. Copy this
                  temporary password and provide it to{" "}
                  <strong>{resetStudent.name}</strong>.
                </p>

                <div className="temporary-password-box">
                  <div>
                    <span>Temporary Password</span>
                    <strong>{temporaryPassword}</strong>
                  </div>

                  <button
                    type="button"
                    onClick={copyTemporaryPassword}
                  >
                    <FaCopy />
                    {copied ? "Copied" : "Copy"}
                  </button>
                </div>

                <div className="reset-password-warning">
                  For security, close this window after
                  copying the password.
                </div>

                <button
                  type="button"
                  className="reset-password-done"
                  onClick={closeResetModal}
                >
                  Done
                </button>
              </>
            )}
          </div>
        </div>
      )}

    </div>
  );
}

export default AdminUsers;