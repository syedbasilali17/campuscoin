import { useEffect, useState } from "react";

import {
  FaUser,
  FaEnvelope,
  FaPen,
  FaCheck,
  FaGraduationCap,
  FaWallet,
  FaBullseye,
} from "react-icons/fa";

import DashboardSidebar from "../components/DashboardSidebar";
import api from "../api/axios";
import "../styles/Profile.css";

function Profile() {
  const emptyProfile = {
    name: "",
    email: "",
    academic_year: "",
    monthly_allowance: "",
    savings_goal: "",
  };

  const [form, setForm] = useState(emptyProfile);
  const [originalData, setOriginalData] = useState(emptyProfile);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");


  useEffect(() => {
    const loadProfile = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/me");
        const user = response.data.user;

        const data = {
          name: user?.name || "",
          email: user?.email || "",
          academic_year: user?.academic_year || "",
          monthly_allowance:
            user?.monthly_allowance ?? "",
          savings_goal:
            user?.savings_goal ?? "",
        };

        setForm(data);
        setOriginalData(data);
      } catch (error) {
        setError(
          error.response?.data?.message ||
            "Could not load your profile."
        );
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);



  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setMessage("");
    setError("");
  };


  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setMessage("");
      setError("");

      const response = await api.put("/profile", {
        name: form.name.trim(),
        email: form.email.trim(),

        academic_year:
          form.academic_year.trim() || null,

        monthly_allowance:
          form.monthly_allowance === ""
            ? null
            : Number(form.monthly_allowance),

        savings_goal:
          form.savings_goal === ""
            ? null
            : Number(form.savings_goal),
      });

      const updatedUser = response.data.user;

      const currentLocalUser = JSON.parse(
        localStorage.getItem("user") || "{}"
      );

      const newLocalUser = {
        ...currentLocalUser,
        ...updatedUser,
      };

      localStorage.setItem(
        "user",
        JSON.stringify(newLocalUser)
      );

      const updatedData = {
        name: updatedUser?.name || "",
        email: updatedUser?.email || "",

        academic_year:
          updatedUser?.academic_year || "",

        monthly_allowance:
          updatedUser?.monthly_allowance ?? "",

        savings_goal:
          updatedUser?.savings_goal ?? "",
      };

      setForm(updatedData);
      setOriginalData(updatedData);

      setMessage(
        response.data.message ||
          "Profile updated successfully."
      );
    } catch (error) {
      const validationErrors =
        error.response?.data?.errors;

      if (validationErrors) {
        const firstError =
          Object.values(validationErrors)
            .flat()[0];

        setError(firstError);
      } else {
        setError(
          error.response?.data?.message ||
            "Could not update profile."
        );
      }
    } finally {
      setSaving(false);
    }
  };


  const hasChanges =
    String(form.name) !==
      String(originalData.name) ||

    String(form.email) !==
      String(originalData.email) ||

    String(form.academic_year) !==
      String(originalData.academic_year) ||

    String(form.monthly_allowance) !==
      String(originalData.monthly_allowance) ||

    String(form.savings_goal) !==
      String(originalData.savings_goal);


  useEffect(() => {
    if (loading) return;

    const elements =
      document.querySelectorAll(
        ".profile-scroll-animate"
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

    elements.forEach((element) => {
      observer.observe(element);
    });

    return () => {
      observer.disconnect();
    };
  }, [loading]);

  if (loading) {
    return (
      <div className="profile-layout">
        <DashboardSidebar />

        <main className="profile-main">
          <div className="profile-loading">
            <div className="profile-loader" />
            <span>Loading profile...</span>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="profile-layout">
      <DashboardSidebar />

      <main className="profile-main">

        <header className="profile-header profile-scroll-animate">
          <div>
            <span className="profile-label">
              ACCOUNT SETTINGS
            </span>

            <h1>My Profile</h1>

            <p>
              Manage your personal and financial
              profile information.
            </p>
          </div>

          <div className="profile-header-icon">
            <FaUser />
          </div>
        </header>


        <section className="profile-grid">

          <aside className="profile-summary-card profile-scroll-animate">

            <div className="profile-avatar">
              {originalData.name
                ?.charAt(0)
                .toUpperCase() || "S"}
            </div>

            <h2>
              {originalData.name || "Student"}
            </h2>

            <p className="profile-summary-email">
              {originalData.email}
            </p>

            <span className="profile-role">
              STUDENT ACCOUNT
            </span>

            <div className="profile-summary-line" />

            <div className="profile-account-status">
              <span className="status-dot" />

              Active Account
            </div>

            <div className="profile-financial-summary">

              <div>
                <span>
                  Academic Year
                </span>

                <strong>
                  {originalData.academic_year ||
                    "Not set"}
                </strong>
              </div>

              <div>
                <span>
                  Monthly Allowance
                </span>

                <strong>
                  {originalData.monthly_allowance !== ""
                    ? `Rs. ${Number(
                        originalData.monthly_allowance
                      ).toLocaleString()}`
                    : "Not set"}
                </strong>
              </div>

              <div>
                <span>
                  Savings Goal
                </span>

                <strong>
                  {originalData.savings_goal !== ""
                    ? `Rs. ${Number(
                        originalData.savings_goal
                      ).toLocaleString()}`
                    : "Not set"}
                </strong>
              </div>
            </div>
          </aside>

          <section className="profile-form-card profile-scroll-animate">

            <div className="profile-form-heading">
              <div>
                <span>
                  PERSONAL & FINANCIAL DETAILS
                </span>

                <h2>Edit Profile</h2>
              </div>

              <div className="profile-edit-icon">
                <FaPen />
              </div>
            </div>


            {message && (
              <div className="profile-success">
                <FaCheck />

                <span>
                  {message}
                </span>
              </div>
            )}


            {error && (
              <div className="profile-error">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>


              <div className="profile-fields-grid">

                <div className="profile-field">
                  <label htmlFor="name">
                    Full Name
                  </label>

                  <div className="profile-input-wrap">
                    <FaUser />

                    <input
                      id="name"
                      name="name"
                      type="text"
                      value={form.name}
                      onChange={handleChange}
                      placeholder="Enter your name"
                      required
                      maxLength={100}
                    />
                  </div>
                </div>

                <div className="profile-field">
                  <label htmlFor="email">
                    Email Address
                  </label>

                  <div className="profile-input-wrap">
                    <FaEnvelope />

                    <input
                      id="email"
                      name="email"
                      type="email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="Enter your email"
                      required
                    />
                  </div>
                </div>
              </div>


              <div className="profile-section-divider">
                <span>
                  STUDENT FINANCIAL PROFILE
                </span>
              </div>


              <div className="profile-field">
                <label htmlFor="academic_year">
                  Academic Year
                </label>

                <div className="profile-input-wrap">
                  <FaGraduationCap />

                  <input
                    id="academic_year"
                    name="academic_year"
                    type="text"
                    value={form.academic_year}
                    onChange={handleChange}
                    placeholder="e.g. 2nd Year"
                    maxLength={50}
                  />
                </div>
              </div>


              <div className="profile-fields-grid">

                <div className="profile-field">
                  <label htmlFor="monthly_allowance">
                    Monthly Allowance
                  </label>

                  <div className="profile-input-wrap">
                    <FaWallet />

                    <input
                      id="monthly_allowance"
                      name="monthly_allowance"
                      type="number"
                      min="0"
                      step="0.01"
                      value={form.monthly_allowance}
                      onChange={handleChange}
                      placeholder="e.g. 15000"
                    />
                  </div>
                </div>

                <div className="profile-field">
                  <label htmlFor="savings_goal">
                    Monthly Savings Goal
                  </label>

                  <div className="profile-input-wrap">
                    <FaBullseye />

                    <input
                      id="savings_goal"
                      name="savings_goal"
                      type="number"
                      min="0"
                      step="0.01"
                      value={form.savings_goal}
                      onChange={handleChange}
                      placeholder="e.g. 5000"
                    />
                  </div>
                </div>
              </div>

              <div className="profile-note">
                These details help personalize your
                CampusCoin budgeting and savings
                experience.
              </div>

              <div className="profile-form-footer">

                <div className="profile-change-status">
                  {hasChanges ? (
                    <>
                      <span className="unsaved-dot" />
                      Unsaved changes
                    </>
                  ) : (
                    <>
                      <FaCheck />
                      All changes saved
                    </>
                  )}
                </div>

                <button
                  type="submit"
                  className="profile-save-btn"
                  disabled={
                    saving || !hasChanges
                  }
                >
                  {saving
                    ? "Saving..."
                    : "Save Changes"}
                </button>
              </div>
            </form>
          </section>
        </section>
      </main>
    </div>
  );
}

export default Profile;