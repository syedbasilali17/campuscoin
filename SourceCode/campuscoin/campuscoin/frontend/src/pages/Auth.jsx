import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import "../styles/Auth.css";

function Auth() {
  const navigate = useNavigate();

  const [mode, setMode] = useState("login");
  const [fieldErrors, setFieldErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [darkMode, setDarkMode] = useState(() => {
    const savedTheme = localStorage.getItem("campuscoin-theme");

    if (savedTheme) {
      return savedTheme === "dark";
    }

    return (
      document.documentElement.getAttribute("data-theme") === "dark"
    );
  });

  const [rememberMe, setRememberMe] = useState(
    () => !!localStorage.getItem("campuscoin_remember_email")
  );

  useEffect(() => {
    const theme = darkMode ? "dark" : "light";

    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("campuscoin-theme", theme);
  }, [darkMode]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    if (window.matchMedia("(hover: none)").matches) return;

    let rafId = null;

    const handle = (e) => {
      if (rafId) return;

      rafId = requestAnimationFrame(() => {
        rafId = null;

        const x = (e.clientX / window.innerWidth - 0.5) * 20;
        const y = (e.clientY / window.innerHeight - 0.5) * 20;

        document
          .querySelectorAll(
            ".auth-bg-orb, .auth-form-glow, .auth-premium-ring"
          )
          .forEach((el, i) => {
            const depth = (i + 1) * 0.6;

            el.style.transform = `translate3d(
              ${x * depth}px,
              ${y * depth}px,
              0
            )`;
          });
      });
    };

    window.addEventListener("mousemove", handle);

    return () => {
      window.removeEventListener("mousemove", handle);

      if (rafId) {
        cancelAnimationFrame(rafId);
      }
    };
  }, []);


  const emailValid = (value) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

  const strongPassword = (value) =>
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s])\S{8,}$/.test(
      value
    );

  const validate = (values, kind) => {
    const errors = {};

    if (kind === "register" && !values.name.trim()) {
      errors.name = "Full name is required.";
    } else if (
      kind === "register" &&
      values.name.trim().length < 2
    ) {
      errors.name = "Enter at least 2 letters.";
    } else if (
      kind === "register" &&
      !/^[\p{L}]+(?:[ .'-][\p{L}]+)*$/u.test(values.name.trim())
    ) {
      errors.name = "Name can contain letters only.";
    }

    if (!values.email.trim()) {
      errors.email = "Email is required.";
    } else if (!emailValid(values.email)) {
      errors.email = "Enter a valid email address.";
    }

    if (!values.password) {
      errors.password = "Password is required.";
    } else if (
      kind === "register" &&
      !strongPassword(values.password)
    ) {
      errors.password =
        "Use 8+ characters with uppercase, lowercase, number and symbol.";
    }

    if (
      kind === "register" &&
      !values.password_confirmation
    ) {
      errors.password_confirmation = "Confirm your password.";
    } else if (
      kind === "register" &&
      values.password !== values.password_confirmation
    ) {
      errors.password_confirmation = "Passwords do not match.";
    }

    return errors;
  };


  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [passwordView, setPasswordView] = useState("login");
  const [forgotEmail, setForgotEmail] = useState("");

  const [resetData, setResetData] = useState({
    reset_code: "",
    password: "",
    password_confirmation: "",
  });

  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);

  const [disabledAccount, setDisabledAccount] = useState(null);

  const [reactivationMessage, setReactivationMessage] =
    useState("");

  const [requestLoading, setRequestLoading] = useState(false);
  const [requestResult, setRequestResult] = useState("");
  const [requestSuccess, setRequestSuccess] = useState(false);

  const [registerData, setRegisterData] = useState({
    name: "",
    email: "",
    password: "",
    password_confirmation: "",
  });

  const [loginData, setLoginData] = useState({
    email:
      localStorage.getItem("campuscoin_remember_email") || "",
    password: "",
  });


  const handleRegisterChange = (e) => {
    if (
      e.target.name === "name" &&
      !/^[\p{L}\s.'-]*$/u.test(e.target.value)
    ) {
      setFieldErrors((previous) => ({
        ...previous,
        name: "Name can contain letters only.",
      }));

      return;
    }

    setFieldErrors((previous) => ({
      ...previous,
      [e.target.name]: "",
    }));

    setRegisterData({
      ...registerData,
      [e.target.name]: e.target.value,
    });
  };

  const handleLoginChange = (e) => {
    setFieldErrors((previous) => ({
      ...previous,
      [e.target.name]: "",
    }));

    setLoginData({
      ...loginData,
      [e.target.name]: e.target.value,
    });
  };

  const handleResetChange = (e) => {
    setResetData({
      ...resetData,
      [e.target.name]: e.target.value,
    });
  };


  const saveAuth = (data) => {
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
  };


  const handleRegister = async (e) => {
    e.preventDefault();

    setError("");

    const errors = validate(registerData, "register");

    setFieldErrors(errors);

    if (Object.keys(errors).length) return;

    setLoading(true);

    try {
      const response = await api.post("/register", registerData);

      saveAuth(response.data);

      navigate("/student/dashboard");
    } catch (err) {
      const errors = err.response?.data?.errors;

      if (errors) {
        setFieldErrors(errors);
        setError(Object.values(errors)[0]?.[0]);
      } else {
        setError(
          err.response?.data?.message || "Registration failed."
        );
      }
    } finally {
      setLoading(false);
    }
  };


  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");
    setDisabledAccount(null);
    setRequestResult("");
    setRequestSuccess(false);
    setReactivationMessage("");

    const errors = validate(loginData, "login");

    setFieldErrors(errors);

    if (Object.keys(errors).length) return;

    setLoading(true);

    try {
      const response = await api.post("/login", loginData);

      saveAuth(response.data);

      if (rememberMe) {
        localStorage.setItem(
          "campuscoin_remember_email",
          loginData.email.trim()
        );
      } else {
        localStorage.removeItem(
          "campuscoin_remember_email"
        );
      }

      const role = response.data?.user?.role;

      if (role === "admin") {
        navigate("/admin/dashboard");
      } else {
        navigate("/student/dashboard");
      }
    } catch (err) {
      const data = err.response?.data;

      if (
        data?.account_disabled === true ||
        data?.message === "Your account has been disabled."
      ) {
        setError("");

        setDisabledAccount({
          name: data?.user?.name || "Student",
          email: data?.user?.email || loginData.email,
          reason:
            data?.disabled_reason ||
            "Your account has been disabled by the administrator.",
          disabledAt: data?.disabled_at || null,
        });

        return;
      }

      const errors = data?.errors;

      if (errors) {
        setFieldErrors(errors);
        setError(Object.values(errors)[0]?.[0]);
      } else {
        setError(data?.message || "Login failed.");
      }
    } finally {
      setLoading(false);
    }
  };


  const openForgotPassword = () => {
    setError("");
    setPasswordError("");
    setPasswordMessage("");
    setForgotEmail(loginData.email || "");
    setPasswordView("forgot");
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();

    setPasswordError("");
    setPasswordMessage("");

    if (!forgotEmail.trim() || !emailValid(forgotEmail)) {
      setPasswordError(
        "Please enter a valid email address."
      );
      return;
    }

    try {
      setPasswordLoading(true);

      const response = await api.post("/forgot-password", {
        email: forgotEmail.trim(),
      });

      setPasswordMessage(
        response.data?.message ||
          "If this email is registered, a password reset code has been sent."
      );

      setPasswordView("reset");

      setResetData({
        reset_code: "",
        password: "",
        password_confirmation: "",
      });
    } catch (err) {
      const errors = err.response?.data?.errors;

      if (errors) {
        setPasswordError(Object.values(errors)[0]?.[0]);
      } else {
        setPasswordError(
          err.response?.data?.message ||
            "Could not send reset code. Please try again."
        );
      }
    } finally {
      setPasswordLoading(false);
    }
  };


  const handleResetPassword = async (e) => {
    e.preventDefault();

    setPasswordError("");
    setPasswordMessage("");

    if (!emailValid(forgotEmail)) {
      setPasswordError(
        "Please enter a valid email address."
      );
      return;
    }

    if (!/^\d{6}$/.test(resetData.reset_code)) {
      setPasswordError(
        "Please enter the 6-digit reset code."
      );
      return;
    }

    if (!strongPassword(resetData.password)) {
      setPasswordError(
        "Use 8+ characters with uppercase, lowercase, number and symbol."
      );
      return;
    }

    if (
      resetData.password !==
      resetData.password_confirmation
    ) {
      setPasswordError(
        "Password confirmation does not match."
      );
      return;
    }

    try {
      setPasswordLoading(true);

      const response = await api.post("/reset-password", {
        email: forgotEmail.trim(),
        reset_code: resetData.reset_code,
        password: resetData.password,
        password_confirmation:
          resetData.password_confirmation,
      });

      setLoginData((previous) => ({
        ...previous,
        email: forgotEmail.trim(),
        password: "",
      }));

      setResetData({
        reset_code: "",
        password: "",
        password_confirmation: "",
      });

      setPasswordView("login");

      setPasswordMessage(
        response.data?.message ||
          "Password reset successfully. You can now log in."
      );
    } catch (err) {
      const errors = err.response?.data?.errors;

      if (errors) {
        setPasswordError(Object.values(errors)[0]?.[0]);
      } else {
        setPasswordError(
          err.response?.data?.message ||
            "Password reset failed. Please check your code."
        );
      }
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleResendCode = async () => {
    setPasswordError("");
    setPasswordMessage("");

    if (!emailValid(forgotEmail)) {
      setPasswordError(
        "Email address is missing. Please start again."
      );
      return;
    }

    try {
      setPasswordLoading(true);

      const response = await api.post("/forgot-password", {
        email: forgotEmail.trim(),
      });

      setPasswordMessage(
        response.data?.message ||
          "A new reset code has been sent."
      );

      setResetData((previous) => ({
        ...previous,
        reset_code: "",
      }));
    } catch (err) {
      setPasswordError(
        err.response?.data?.message ||
          "Could not resend reset code."
      );
    } finally {
      setPasswordLoading(false);
    }
  };

  const backToLogin = () => {
    setPasswordView("login");
    setPasswordError("");
    setPasswordMessage("");

    setResetData({
      reset_code: "",
      password: "",
      password_confirmation: "",
    });
  };


  const handleReactivationRequest = async () => {
    try {
      setRequestLoading(true);
      setRequestResult("");
      setRequestSuccess(false);

      const response = await api.post(
        "/student/reactivation-request",
        {
          email: loginData.email,
          password: loginData.password,
          message: reactivationMessage.trim() || null,
        }
      );

      setRequestResult(response.data.message);
      setRequestSuccess(true);
      setReactivationMessage("");
    } catch (err) {
      const data = err.response?.data;

      if (data?.request_status === "pending") {
        setRequestResult(
          data.message ||
            "Your reactivation request is already pending."
        );

        setRequestSuccess(true);
        return;
      }

      setRequestResult(
        data?.message ||
          "Could not send reactivation request."
      );

      setRequestSuccess(false);
    } finally {
      setRequestLoading(false);
    }
  };


  const switchMode = (newMode) => {
    setMode(newMode);
    setFieldErrors({});
    setShowPassword(false);
    setError("");
    setDisabledAccount(null);
    setRequestResult("");
    setRequestSuccess(false);
    setReactivationMessage("");
    setPasswordView("login");
    setPasswordError("");
    setPasswordMessage("");
  };

  const closeDisabledModal = () => {
    setDisabledAccount(null);
    setReactivationMessage("");
    setRequestResult("");
    setRequestSuccess(false);
  };

  const viewKey =
    mode === "register"
      ? "register"
      : passwordView === "forgot"
      ? "forgot"
      : passwordView === "reset"
      ? "reset"
      : "login";


  return (
    <div
      className={`auth-page ${
        darkMode ? "auth-dark" : "auth-light"
      }`}
    >
      <div className="auth-bg-orb auth-bg-orb-one"></div>
      <div className="auth-bg-orb auth-bg-orb-two"></div>
      <div className="auth-bg-orb auth-bg-orb-three"></div>


      <div className="auth-top-controls">
        <button
          type="button"
          className="auth-page-back"
          onClick={() => navigate(-1)}
          aria-label="Go back"
        >
          <span>←</span>
        </button>

        <button
          type="button"
          className="auth-theme-toggle"
          onClick={() =>
            setDarkMode((previous) => !previous)
          }
          aria-label={
            darkMode
              ? "Switch to light mode"
              : "Switch to dark mode"
          }
        >
          <span
            className={`auth-toggle-track ${
              darkMode ? "active" : ""
            }`}
          >
            <span className="auth-toggle-icon">
              {darkMode ? "☾" : "☀"}
            </span>
          </span>
        </button>
      </div>

      <div className="auth-container">
        

        <div
          className="auth-intro"
          aria-label="Campus student with books and savings"
        >
          <img
            src="/auth-campus.png"
            alt="Student on campus with backpack, books and savings"
          />

          <div className="auth-image-overlay"></div>

          <div className="auth-image-brand">
            <div className="auth-image-logo">
              <span>CAMPUS C</span>

              <span className="auth-brand-coin">
                <span></span>
              </span>

              <span>IN</span>
            </div>

            <p>
              PLAN TODAY
              <b>•</b>
              FREEDOM TOMORROW
            </p>
          </div>

          <div className="auth-image-content">
            <span className="auth-image-eyebrow">
              SMARTER STUDENT FINANCE
            </span>

            <h1>
              Your money.
              <br />
              Your campus.
              <br />
              <em>Your future.</em>
            </h1>

            <p>
              Build better money habits, understand your
              spending and take control of your student
              finances.
            </p>

            <div className="auth-image-pills">
              <span>Track</span>
              <i></i>
              <span>Learn</span>
              <i></i>
              <span>Grow</span>
            </div>
          </div>
        </div>


        <div className="auth-main">
          <div className="auth-form-glow auth-form-glow-one"></div>
          <div className="auth-form-glow auth-form-glow-two"></div>

          <div className="auth-premium-ring auth-premium-ring-one"></div>
          <div className="auth-premium-ring auth-premium-ring-two"></div>

          <div
            className="auth-coin-watermark"
            aria-hidden="true"
          >
            <span className="auth-watermark-outer">
              <span className="auth-watermark-inner">
                <span>C</span>
              </span>
            </span>
          </div>

          <div className="auth-card">
            <div
              className="auth-form-accent"
              aria-hidden="true"
            >
              <span></span>
            </div>

            <div className="auth-card-content">
              <div className="auth-card-top">
                <div className="auth-mini-brand">
                  <span className="auth-mini-coin">C</span>

                  <div>
                    <strong>Campus Coin</strong>
                    <small>Student Finance</small>
                  </div>
                </div>
              </div>

              <div
                key={viewKey}
                className="auth-view auth-view-enter"
              >
              

                {mode === "register" ? (
                  <>
                    <div className="auth-heading-area">
                      <span className="auth-eyebrow">
                        START YOUR JOURNEY
                      </span>

                      <h2>
                        Create <em>Account</em>
                      </h2>

                      <p className="auth-subtitle">
                        Join Campus Coin and start building
                        smarter money habits.
                      </p>
                    </div>

                    {error && (
                      <div className="auth-error">
                        {error}
                      </div>
                    )}

                    <form
                      onSubmit={handleRegister}
                      noValidate
                    >
                      <label
                        className="sr-only"
                        htmlFor="register-name"
                      >
                        Full name
                      </label>

                      <div className="auth-input-wrap">
                        <span aria-hidden="true">♙</span>

                        <input
                          id="register-name"
                          type="text"
                          name="name"
                          value={registerData.name}
                          onChange={handleRegisterChange}
                          placeholder="Enter your full name"
                          autoComplete="name"
                        />
                      </div>

                      {fieldErrors.name && (
                        <span className="field-error">
                          {Array.isArray(fieldErrors.name)
                            ? fieldErrors.name[0]
                            : fieldErrors.name}
                        </span>
                      )}

                      <label
                        className="sr-only"
                        htmlFor="register-email"
                      >
                        Email
                      </label>

                      <div className="auth-input-wrap">
                        <span aria-hidden="true">✉</span>

                        <input
                          id="register-email"
                          type="email"
                          name="email"
                          value={registerData.email}
                          onChange={handleRegisterChange}
                          placeholder="Enter your university email"
                          autoComplete="email"
                        />
                      </div>

                      {fieldErrors.email && (
                        <span className="field-error">
                          {Array.isArray(fieldErrors.email)
                            ? fieldErrors.email[0]
                            : fieldErrors.email}
                        </span>
                      )}

                      <label
                        className="sr-only"
                        htmlFor="register-password"
                      >
                        Password
                      </label>

                      <div className="auth-input-wrap auth-password-wrap">
                        <span aria-hidden="true">◈</span>

                        <input
                          id="register-password"
                          type={
                            showPassword
                              ? "text"
                              : "password"
                          }
                          name="password"
                          value={registerData.password}
                          onChange={handleRegisterChange}
                          placeholder="8+ characters, Aa1!"
                          autoComplete="new-password"
                        />

                        <button
                          type="button"
                          className="auth-eye"
                          onClick={() =>
                            setShowPassword(
                              (value) => !value
                            )
                          }
                        >
                          {showPassword ? "◉" : "◎"}
                        </button>
                      </div>

                      {fieldErrors.password && (
                        <span className="field-error">
                          {Array.isArray(
                            fieldErrors.password
                          )
                            ? fieldErrors.password[0]
                            : fieldErrors.password}
                        </span>
                      )}

                      <label
                        className="sr-only"
                        htmlFor="register-confirm"
                      >
                        Confirm Password
                      </label>

                      <div className="auth-input-wrap">
                        <span aria-hidden="true">✓</span>

                        <input
                          id="register-confirm"
                          type="password"
                          name="password_confirmation"
                          value={
                            registerData.password_confirmation
                          }
                          onChange={handleRegisterChange}
                          placeholder="Confirm your password"
                          autoComplete="new-password"
                        />
                      </div>

                      {fieldErrors.password_confirmation && (
                        <span className="field-error">
                          {Array.isArray(
                            fieldErrors.password_confirmation
                          )
                            ? fieldErrors
                                .password_confirmation[0]
                            : fieldErrors.password_confirmation}
                        </span>
                      )}

                      <button
                        className="auth-submit"
                        type="submit"
                        disabled={loading}
                      >
                        <span>
                          {loading
                            ? "Creating Account..."
                            : "Create Account"}
                        </span>

                        {!loading && <b>→</b>}
                      </button>
                    </form>

                    <p className="auth-signup">
                      Already have an account?{" "}
                      <button
                        type="button"
                        onClick={() =>
                          switchMode("login")
                        }
                      >
                        Log In
                      </button>
                    </p>
                  </>
                ) : passwordView === "forgot" ? (
                  <>
         

                    <button
                      type="button"
                      className="password-back"
                      onClick={backToLogin}
                    >
                      <span>←</span>
                      Back to login
                    </button>

                    <div className="password-icon">?</div>

                    <span className="auth-eyebrow">
                      PASSWORD RECOVERY
                    </span>

                    <h2>
                      Forgot <em>password?</em>
                    </h2>

                    <p className="auth-subtitle">
                      Enter your email and we'll send you a
                      6-digit reset code.
                    </p>

                    {passwordError && (
                      <div className="auth-error">
                        {passwordError}
                      </div>
                    )}

                    {passwordMessage && (
                      <div className="auth-success">
                        {passwordMessage}
                      </div>
                    )}

                    <form onSubmit={handleForgotPassword}>
                      <label htmlFor="forgot-email">
                        Email Address
                      </label>

                      <div className="auth-field">
                        <span
                          className="auth-field-icon"
                          aria-hidden="true"
                        >
                          ✉
                        </span>

                        <input
                          id="forgot-email"
                          type="email"
                          value={forgotEmail}
                          onChange={(e) =>
                            setForgotEmail(e.target.value)
                          }
                          placeholder="Enter your email"
                          autoComplete="email"
                          required
                        />
                      </div>

                      <button
                        className="auth-submit"
                        type="submit"
                        disabled={passwordLoading}
                      >
                        <span>
                          {passwordLoading
                            ? "Sending Code..."
                            : "Send Reset Code"}
                        </span>

                        {!passwordLoading && <b>→</b>}
                      </button>
                    </form>
                  </>
                ) : passwordView === "reset" ? (
                  <>
              

                    <button
                      type="button"
                      className="password-back"
                      onClick={backToLogin}
                    >
                      <span>←</span>
                      Back to login
                    </button>

                    <div className="password-icon">✓</div>

                    <span className="auth-eyebrow">
                      CREATE NEW PASSWORD
                    </span>

                    <h2>
                      Reset <em>password</em>
                    </h2>

                    <p className="auth-subtitle">
                      We sent a 6-digit code to{" "}
                      <strong>{forgotEmail}</strong>. Enter
                      it below to create your new password.
                    </p>

                    {passwordError && (
                      <div className="auth-error">
                        {passwordError}
                      </div>
                    )}

                    {passwordMessage && (
                      <div className="auth-success">
                        {passwordMessage}
                      </div>
                    )}

                    <form onSubmit={handleResetPassword}>
                      <label htmlFor="reset-code">
                        Reset Code
                      </label>

                      <div className="auth-field">
                        <span
                          className="auth-field-icon"
                          aria-hidden="true"
                        >
                          #
                        </span>

                        <input
                          id="reset-code"
                          className="reset-code-input"
                          type="text"
                          name="reset_code"
                          inputMode="numeric"
                          autoComplete="one-time-code"
                          maxLength="6"
                          value={resetData.reset_code}
                          onChange={(e) => {
                            const value =
                              e.target.value.replace(
                                /\D/g,
                                ""
                              );

                            setResetData({
                              ...resetData,
                              reset_code: value,
                            });
                          }}
                          placeholder="000000"
                          required
                        />
                      </div>

                      <label htmlFor="reset-password">
                        New Password
                      </label>

                      <div className="auth-field">
                        <span
                          className="auth-field-icon"
                          aria-hidden="true"
                        >
                          ◈
                        </span>

                        <input
                          id="reset-password"
                          type="password"
                          name="password"
                          value={resetData.password}
                          onChange={handleResetChange}
                          placeholder="8+ characters, Aa1!"
                          required
                        />
                      </div>

                      <label htmlFor="reset-confirm-password">
                        Confirm New Password
                      </label>

                      <div className="auth-field">
                        <span
                          className="auth-field-icon"
                          aria-hidden="true"
                        >
                          ✓
                        </span>

                        <input
                          id="reset-confirm-password"
                          type="password"
                          name="password_confirmation"
                          value={
                            resetData.password_confirmation
                          }
                          onChange={handleResetChange}
                          placeholder="Confirm new password"
                          required
                        />
                      </div>

                      <button
                        className="auth-submit"
                        type="submit"
                        disabled={passwordLoading}
                      >
                        <span>
                          {passwordLoading
                            ? "Resetting Password..."
                            : "Reset Password"}
                        </span>

                        {!passwordLoading && <b>→</b>}
                      </button>

                      <div className="resend-code">
                        Didn't receive the code?

                        <button
                          type="button"
                          onClick={handleResendCode}
                          disabled={passwordLoading}
                        >
                          Resend Code
                        </button>
                      </div>
                    </form>
                  </>
                ) : (
                  <>
             

                    <div className="auth-heading-area">
                      <span className="auth-eyebrow">
                        WELCOME TO CAMPUS COIN
                      </span>

                      <h2 className="login-title">
                        Welcome <em>Back</em>
                      </h2>

                      <p className="auth-subtitle login-subtitle">
                        Log in to continue your Campus Coin
                        journey
                      </p>
                    </div>

                    {error && (
                      <div className="auth-error">
                        {error}
                      </div>
                    )}

                    {passwordMessage && (
                      <div className="auth-success">
                        {passwordMessage}
                      </div>
                    )}

                    <form
                      onSubmit={handleLogin}
                      noValidate
                      aria-busy={loading}
                    >
                      <label
                        className="sr-only"
                        htmlFor="login-email"
                      >
                        Email address
                      </label>

                      <div className="auth-input-wrap">
                        <span aria-hidden="true">✉</span>

                        <input
                          id="login-email"
                          type="email"
                          name="email"
                          value={loginData.email}
                          onChange={handleLoginChange}
                          placeholder="Enter your university email"
                          autoComplete="email"
                          aria-invalid={
                            !!fieldErrors.email
                          }
                        />
                      </div>

                      {fieldErrors.email && (
                        <span className="field-error">
                          {Array.isArray(fieldErrors.email)
                            ? fieldErrors.email[0]
                            : fieldErrors.email}
                        </span>
                      )}

                      <label
                        className="sr-only"
                        htmlFor="login-password"
                      >
                        Password
                      </label>

                      <div className="auth-input-wrap auth-password-wrap">
                        <span aria-hidden="true">◈</span>

                        <input
                          id="login-password"
                          type={
                            showPassword
                              ? "text"
                              : "password"
                          }
                          name="password"
                          value={loginData.password}
                          onChange={handleLoginChange}
                          placeholder="Enter your password"
                          autoComplete="current-password"
                          aria-invalid={
                            !!fieldErrors.password
                          }
                        />

                        <button
                          type="button"
                          className="auth-eye"
                          onClick={() =>
                            setShowPassword(
                              (value) => !value
                            )
                          }
                          aria-label={
                            showPassword
                              ? "Hide password"
                              : "Show password"
                          }
                        >
                          {showPassword ? "◉" : "◎"}
                        </button>
                      </div>

                      {fieldErrors.password && (
                        <span className="field-error">
                          {Array.isArray(
                            fieldErrors.password
                          )
                            ? fieldErrors.password[0]
                            : fieldErrors.password}
                        </span>
                      )}

                      <div className="auth-options">
                        <label className="remember-label">
                          <input
                            type="checkbox"
                            checked={rememberMe}
                            onChange={(e) =>
                              setRememberMe(
                                e.target.checked
                              )
                            }
                          />

                          <span>Remember me</span>
                        </label>

                        <button
                          type="button"
                          className="forgot-password-link"
                          onClick={openForgotPassword}
                        >
                          Forgot password?
                        </button>
                      </div>

                      <button
                        className="auth-submit"
                        type="submit"
                        disabled={loading}
                      >
                        <span>
                          {loading
                            ? "Logging in..."
                            : "Log In"}
                        </span>

                        {!loading && <b>→</b>}
                      </button>
                    </form>

                    <div className="auth-trust-row auth-trust-premium">
                      <span>
                        <i></i>
                        Secure Access
                      </span>

                      <span>
                        <i></i>
                        Private Data
                      </span>

                      <span>
                        <i></i>
                        Student First
                      </span>
                    </div>

                    <p className="auth-signup">
                      Don't have an account?{" "}
                      <button
                        type="button"
                        onClick={() =>
                          switchMode("register")
                        }
                      >
                        Sign Up
                      </button>
                    </p>
                  </>
                )}
              </div>
            </div>
          </div>

          <div
            className="auth-panel-signature"
            aria-hidden="true"
          >
            <span></span>
            CAMPUS COIN
          </div>
        </div>
      </div>

    

      {disabledAccount && (
        <div className="account-disabled-overlay">
          <div className="account-disabled-modal">
            <div className="account-disabled-icon">
              !
            </div>

            <span className="account-disabled-label">
              ACCESS RESTRICTED
            </span>

            <h2>Account Disabled</h2>

            <p className="account-disabled-text">
              Hi{" "}
              <strong>{disabledAccount.name}</strong>,
              your CampusCoin account has been disabled by
              the administrator.
            </p>

            <div className="account-disabled-reason">
              <span>REASON</span>

              <p>{disabledAccount.reason}</p>
            </div>

            <p className="account-disabled-note">
              You cannot log in until an administrator
              reactivates your account.
            </p>

            <div className="reactivation-section">
              <label htmlFor="reactivation-message">
                Request Reactivation
              </label>

              <textarea
                id="reactivation-message"
                rows="3"
                maxLength="1000"
                placeholder="Optional: Explain why your account should be reactivated..."
                value={reactivationMessage}
                onChange={(e) =>
                  setReactivationMessage(
                    e.target.value
                  )
                }
                disabled={
                  requestLoading || requestSuccess
                }
              />

              {requestResult && (
                <div
                  className={
                    requestSuccess
                      ? "reactivation-result success"
                      : "reactivation-result error"
                  }
                >
                  {requestResult}
                </div>
              )}

              <button
                type="button"
                className="reactivation-button"
                onClick={handleReactivationRequest}
                disabled={
                  requestLoading || requestSuccess
                }
              >
                {requestLoading
                  ? "Sending Request..."
                  : requestSuccess
                  ? "Request Sent"
                  : "Request Reactivation"}
              </button>
            </div>

            <button
              type="button"
              className="account-disabled-close"
              onClick={closeDisabledModal}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Auth;