import { useState } from "react";
import {
  Link,
  useNavigate,
} from "react-router-dom";

import api from "../api/axios";
import "../styles/Auth.css";

function AdminLogin() {
  const navigate = useNavigate();

  const [formData, setFormData] =
    useState({
      email: "",
      password: "",
    });

  const [error, setError] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await api.post(
        "/admin/login",
        formData
      );

      localStorage.setItem(
        "token",
        response.data.token
      );

      localStorage.setItem(
        "user",
        JSON.stringify(response.data.user)
      );

      navigate("/admin/dashboard");
    } catch (err) {
      const errors =
        err.response?.data?.errors;

      if (errors) {
        setError(
          Object.values(errors)[0]?.[0]
        );
      } else {
        setError(
          err.response?.data?.message ||
            "Admin login failed."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">

      <Link
        to="/"
        className="auth-logo"
      >
        <span className="auth-logo-icon">
          C
        </span>

        Campus<strong>Coin</strong>
      </Link>

      <div className="auth-container">

        <div className="auth-intro">
          <span>
            CAMPUSCOIN ADMINISTRATION
          </span>

          <h1>
            Manage the
            <br />
            platform.
          </h1>

          <p>
            Secure administrator access for
            managing CampusCoin users,
            categories and platform activity.
          </p>
        </div>

        <div className="auth-card">

          <h2>Admin Login</h2>

          <p className="auth-subtitle">
            Authorized administrators only.
          </p>

          {error && (
            <div className="auth-error">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>

            <label>Email Address</label>

            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="admin@campuscoin.com"
              required
            />

            <label>Password</label>

            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter password"
              required
            />

            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading
                ? "Signing in..."
                : "Admin Login"}
            </button>

          </form>

          <div className="admin-access">
            Student?

            <Link to="/auth">
              Student Login
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
}

export default AdminLogin;