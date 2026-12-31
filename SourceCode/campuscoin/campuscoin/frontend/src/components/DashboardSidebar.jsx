import { NavLink, useLocation, useNavigate } from "react-router-dom";

import { useEffect, useRef, useState } from "react";

import "../styles/DashboardSidebar.css";

import {
  FaHome,
  FaChartPie,
  FaBullseye,
  FaChartBar,
  FaLightbulb,
  FaBookmark,
  FaTags,
  FaUsers,
  FaBullhorn,
  FaChartLine,
  FaSignOutAlt,
  FaPiggyBank,
  FaSun,
  FaMoon,
  FaBars,
  FaTimes,
  FaChevronLeft,
  FaChevronRight,
  FaChevronDown,
  FaUser,
  FaEnvelope,
  FaBell,
  FaFont,
  FaMinus,
  FaPlus,
  FaExclamationTriangle,
} from "react-icons/fa";

import api from "../api/axios";

function DashboardSidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  const profileMenuRef = useRef(null);
  const notificationRef = useRef(null);
  const accessibilityRef = useRef(null);

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const role = user?.role;

  const userName =
    user?.name || user?.full_name || user?.username || "CampusCoin User";

  const userEmail = user?.email || "Email not available";

  const userInitial = userName?.trim()?.charAt(0)?.toUpperCase() || "U";

  const [theme, setTheme] = useState(() => {
    return (
      localStorage.getItem("campuscoin-theme") ||
      document.documentElement.getAttribute("data-theme") ||
      "light"
    );
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);

    localStorage.setItem("campuscoin-theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((currentTheme) => (currentTheme === "dark" ? "light" : "dark"));
  };

  const [fontSize, setFontSize] = useState(() => {
    return localStorage.getItem("campuscoin-font-size") || "normal";
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-font-size", fontSize);

    localStorage.setItem("campuscoin-font-size", fontSize);
  }, [fontSize]);

  const increaseFontSize = () => {
    setFontSize((current) => {
      if (current === "normal") {
        return "large";
      }

      if (current === "large") {
        return "xlarge";
      }

      return "xlarge";
    });
  };

  const decreaseFontSize = () => {
    setFontSize((current) => {
      if (current === "xlarge") {
        return "large";
      }

      if (current === "large") {
        return "normal";
      }

      return "normal";
    });
  };

  const [profileOpen, setProfileOpen] = useState(false);

  const [accessibilityOpen, setAccessibilityOpen] = useState(false);

  const [notificationOpen, setNotificationOpen] = useState(false);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(event.target)
      ) {
        setProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        accessibilityRef.current &&
        !accessibilityRef.current.contains(event.target)
      ) {
        setAccessibilityOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setNotificationOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  useEffect(() => {
    setProfileOpen(false);
    setAccessibilityOpen(false);
    setNotificationOpen(false);
  }, [location.pathname]);

  const [budgetNotifications, setBudgetNotifications] = useState([]);

  const [notificationLoading, setNotificationLoading] = useState(false);

  const fetchBudgetNotifications = async () => {
    if (role !== "student") {
      setBudgetNotifications([]);
      return;
    }

    try {
      setNotificationLoading(true);

      const now = new Date();

      const month = now.getMonth() + 1;

      const year = now.getFullYear();

      const response = await api.get(`/budgets?month=${month}&year=${year}`);

      const budgetData = response.data?.budgets || [];

      const exceeded = budgetData.filter(
        (budget) => budget.status === "exceeded",
      );

      setBudgetNotifications(exceeded);
    } catch (error) {
      console.error("Budget Notification Error:", error);

      setBudgetNotifications([]);
    } finally {
      setNotificationLoading(false);
    }
  };

  useEffect(() => {
    fetchBudgetNotifications();
  }, [role, location.pathname]);

  useEffect(() => {
    const refreshNotifications = () => {
      fetchBudgetNotifications();
    };

    window.addEventListener("campuscoin-budget-updated", refreshNotifications);

    return () => {
      window.removeEventListener(
        "campuscoin-budget-updated",
        refreshNotifications,
      );
    };
  }, [role]);

  const formatMoney = (value) => {
    return Number(value || 0).toLocaleString("en-PK", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });
  };

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  const [collapsed, setCollapsed] = useState(false);

  const toggleCollapsed = () => {
    setCollapsed((current) => !current);
  };

  useEffect(() => {
    document.documentElement.setAttribute(
      "data-dashboard-sidebar",
      collapsed ? "collapsed" : "expanded",
    );

    return () => {
      document.documentElement.removeAttribute("data-dashboard-sidebar");
    };
  }, [collapsed]);

  const logout = async () => {
    try {
      await api.post("/logout");
    } catch (error) {
      console.error("Logout Error:", error);
    } finally {
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      navigate("/");
    }
  };

  const breadcrumbNames = {
  "/student/dashboard": "Overview",
  "/transactions": "Transactions",
  "/manage-categories": "Categories",
  "/budgets": "Budgets",
  "/reports": "Reports",
  "/insights": "Insights",
  "/bookmarks": "Bookmarks",
  "/saving-tips": "Saving Tips",
  "/profile": "Profile",

  "/admin/dashboard": "Dashboard",
  "/admin/users": "Users",
  "/admin/categories": "Default Categories",
  "/admin/announcements": "Announcements",
  "/admin/contact-messages": "Contact Messages",
  "/admin/statistics": "Statistics",
};

  const getCurrentBreadcrumb = () => {
    if (breadcrumbNames[location.pathname]) {
      return breadcrumbNames[location.pathname];
    }

    const parts = location.pathname.split("/").filter(Boolean);

    if (parts.length === 0) {
      return "Dashboard";
    }

    return parts[parts.length - 1]
      .replace(/-/g, " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  };

  const currentBreadcrumb = getCurrentBreadcrumb();

  const dashboardHome =
    role === "admin" ? "/admin/dashboard" : "/student/dashboard";

  const toggleAccessibilityMenu = () => {
    setAccessibilityOpen((current) => !current);

    setNotificationOpen(false);
    setProfileOpen(false);
  };

  const toggleNotificationMenu = () => {
    setNotificationOpen((current) => !current);

    setAccessibilityOpen(false);
    setProfileOpen(false);
  };

  const toggleProfileMenu = () => {
    setProfileOpen((current) => !current);

    setAccessibilityOpen(false);
    setNotificationOpen(false);
  };

  return (
    <>
      <header className="cc-top-navbar">
        <div className="cc-top-navbar-left">
          <button
            type="button"
            className="cc-top-mobile-menu"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open dashboard menu"
          >
            <FaBars />
          </button>

          <nav className="cc-top-breadcrumb" aria-label="Breadcrumb">
            <NavLink to={dashboardHome} className="cc-top-breadcrumb-home">
              <FaHome />

              <span>Dashboard</span>
            </NavLink>

            {currentBreadcrumb !== "Dashboard" && (
              <>
                <span className="cc-top-breadcrumb-separator">/</span>

                <span className="cc-top-breadcrumb-current">
                  {currentBreadcrumb}
                </span>
              </>
            )}
          </nav>
        </div>

        <div className="cc-top-navbar-right">
          <div className="cc-mode-control">
            <FaSun
              className={`cc-mode-icon ${theme === "light" ? "active" : ""}`}
            />

            <button
              type="button"
              className={`cc-mode-switch ${
                theme === "dark" ? "cc-mode-switch-dark" : ""
              }`}
              onClick={toggleTheme}
              aria-label="Toggle light and dark mode"
              title={
                theme === "light"
                  ? "Switch to dark mode"
                  : "Switch to light mode"
              }
            >
              <span className="cc-mode-switch-circle" />
            </button>

            <FaMoon
              className={`cc-mode-icon ${theme === "dark" ? "active" : ""}`}
            />
          </div>

          <div className="cc-accessibility-menu" ref={accessibilityRef}>
            <button
              type="button"
              className={`cc-accessibility-trigger ${
                accessibilityOpen ? "active" : ""
              }`}
              onClick={toggleAccessibilityMenu}
              aria-label="Font size accessibility options"
              aria-expanded={accessibilityOpen}
              title="Adjust text size"
            >
              <FaFont />

              <span className="cc-accessibility-label">Text</span>
            </button>

            {accessibilityOpen && (
              <div className="cc-accessibility-dropdown">
                <div className="cc-accessibility-heading">
                  <span>ACCESSIBILITY</span>

                  <strong>Text Size</strong>
                </div>

                <p className="cc-accessibility-description">
                  Adjust text size across the complete dashboard.
                </p>

                <div className="cc-font-controls">
                  <button
                    type="button"
                    onClick={decreaseFontSize}
                    disabled={fontSize === "normal"}
                    aria-label="Decrease text size"
                    title="Decrease text size"
                  >
                    <FaMinus />
                  </button>

                  <div className="cc-font-preview">
                    <FaFont />

                    <span>
                      {fontSize === "normal"
                        ? "Normal"
                        : fontSize === "large"
                          ? "Large"
                          : "Extra Large"}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={increaseFontSize}
                    disabled={fontSize === "xlarge"}
                    aria-label="Increase text size"
                    title="Increase text size"
                  >
                    <FaPlus />
                  </button>
                </div>

                <button
                  type="button"
                  className="cc-font-reset"
                  onClick={() => setFontSize("normal")}
                >
                  Reset text size
                </button>
              </div>
            )}
          </div>

          {role === "student" && (
            <div className="cc-notification-menu" ref={notificationRef}>
              <button
                type="button"
                className={`cc-notification-trigger ${
                  notificationOpen ? "active" : ""
                }`}
                onClick={toggleNotificationMenu}
                aria-label={`Budget notifications. ${budgetNotifications.length} alerts`}
                aria-expanded={notificationOpen}
                title="Budget notifications"
              >
                <FaBell />

                {budgetNotifications.length > 0 && (
                  <span className="cc-notification-badge">
                    {budgetNotifications.length > 9
                      ? "9+"
                      : budgetNotifications.length}
                  </span>
                )}
              </button>

              {notificationOpen && (
                <div className="cc-notification-dropdown">
                  <div className="cc-notification-header">
                    <div>
                      <span>NOTIFICATIONS</span>

                      <strong>Budget Alerts</strong>
                    </div>

                    {budgetNotifications.length > 0 && (
                      <span className="cc-notification-total">
                        {budgetNotifications.length}
                      </span>
                    )}
                  </div>

                  <div className="cc-notification-divider" />

                  {notificationLoading ? (
                    <div className="cc-notification-empty">
                      <span className="cc-notification-empty-icon">
                        <FaBell />
                      </span>

                      <strong>Checking budgets...</strong>

                      <p>Loading your current budget alerts.</p>
                    </div>
                  ) : budgetNotifications.length === 0 ? (
                    <div className="cc-notification-empty">
                      <span className="cc-notification-empty-icon">
                        <FaBell />
                      </span>

                      <strong>You're all caught up</strong>

                      <p>No budget has exceeded its limit this month.</p>
                    </div>
                  ) : (
                    <div className="cc-notification-list">
                      {budgetNotifications.map((budget) => (
                        <button
                          type="button"
                          key={budget.id}
                          className="cc-notification-item"
                          onClick={() => {
                            setNotificationOpen(false);

                            navigate("/budgets");
                          }}
                        >
                          <span className="cc-notification-alert-icon">
                            <FaExclamationTriangle />
                          </span>

                          <span className="cc-notification-content">
                            <strong>Budget exceeded</strong>

                            <span>{budget.category?.name || "Budget"}</span>

                            <small>
                              Spent Rs. {formatMoney(budget.spent)} of Rs.{" "}
                              {formatMoney(budget.amount)}
                            </small>
                          </span>
                        </button>
                      ))}
                    </div>
                  )}

                  <button
                    type="button"
                    className="cc-notification-view"
                    onClick={() => {
                      setNotificationOpen(false);

                      navigate("/budgets");
                    }}
                  >
                    View Budgets
                  </button>
                </div>
              )}
            </div>
          )}

          <div className="cc-user-menu" ref={profileMenuRef}>
            <button
              type="button"
              className={`cc-user-trigger ${profileOpen ? "active" : ""}`}
              onClick={toggleProfileMenu}
              aria-expanded={profileOpen}
            >
              <span className="cc-user-avatar">{userInitial}</span>

              <span className="cc-user-basic">
                <strong>{userName}</strong>

                <small>{role || "User"}</small>
              </span>

              <FaChevronDown className="cc-user-arrow" />
            </button>

            {profileOpen && (
              <div className="cc-user-dropdown">
                <div className="cc-user-dropdown-header">
                  <span className="cc-user-dropdown-avatar">{userInitial}</span>

                  <div className="cc-user-dropdown-title">
                    <strong>{userName}</strong>

                    <span>
                      {role === "admin" ? "Administrator" : "Student"}
                    </span>
                  </div>
                </div>

                <div className="cc-user-dropdown-line" />

                <div className="cc-user-detail-row">
                  <span className="cc-user-detail-icon">
                    <FaEnvelope />
                  </span>

                  <div className="cc-user-detail-text">
                    <small>Email</small>

                    <span>{userEmail}</span>
                  </div>
                </div>

                <div className="cc-user-detail-row">
                  <span className="cc-user-detail-icon">
                    <FaUser />
                  </span>

                  <div className="cc-user-detail-text">
                    <small>Account Type</small>

                    <span>
                      {role === "admin" ? "Administrator" : "Student Account"}
                    </span>
                  </div>
                </div>

                <div className="cc-user-dropdown-line" />

                {role === "student" && (
                  <NavLink
                    to="/profile"
                    className="cc-user-dropdown-action"
                    onClick={() => setProfileOpen(false)}
                  >
                    <FaUser />

                    <span>View Profile</span>
                  </NavLink>
                )}

                <button
                  type="button"
                  className="cc-user-dropdown-logout"
                  onClick={logout}
                >
                  <FaSignOutAlt />

                  <span>Logout</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <button
        type="button"
        className={`dashboard-sidebar-overlay ${
          sidebarOpen ? "dashboard-sidebar-overlay-open" : ""
        }`}
        onClick={closeSidebar}
        aria-label="Close dashboard menu"
      />

      <aside
        className={`dashboard-sidebar ${
          sidebarOpen ? "dashboard-sidebar-open" : ""
        } ${collapsed ? "dashboard-sidebar-collapsed" : ""}`}
      >
        <div className="dashboard-sidebar-bg" aria-hidden="true">
          <span className="dashboard-bg-glow dashboard-bg-glow-one" />

          <span className="dashboard-bg-glow dashboard-bg-glow-two" />
        </div>

        <div className="dashboard-sidebar-header">
          <div className="dashboard-navbar-logo">
            <span className="dashboard-navbar-word">Campus</span>

            <span className="dashboard-navbar-coin">
              <span>C</span>
            </span>

            <span className="dashboard-navbar-word dashboard-navbar-word-coin">
              oin
            </span>
          </div>

          <button
            type="button"
            className="dashboard-sidebar-close"
            onClick={closeSidebar}
            aria-label="Close dashboard menu"
          >
            <FaTimes />
          </button>
        </div>

        <button
          type="button"
          className="dashboard-collapse-button"
          onClick={toggleCollapsed}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <FaChevronRight /> : <FaChevronLeft />}
        </button>

        {role === "student" && (
          <nav className="dashboard-sidebar-nav">
            <NavLink
              to="/student/dashboard"
              onClick={closeSidebar}
              title="Overview"
            >
              <span className="dashboard-nav-icon">
                <FaHome />
              </span>

              <span className="dashboard-nav-label">Overview</span>
            </NavLink>

            <NavLink
              to="/transactions"
              onClick={closeSidebar}
              title="Transactions"
            >
              <span className="dashboard-nav-icon">
                <FaChartPie />
              </span>

              <span className="dashboard-nav-label">Transactions</span>
            </NavLink>

            <NavLink
              to="/manage-categories"
              onClick={closeSidebar}
              title="Categories"
            >
              <span className="dashboard-nav-icon">
                <FaTags />
              </span>

              <span className="dashboard-nav-label">Categories</span>
            </NavLink>

            <NavLink to="/budgets" onClick={closeSidebar} title="Budgets">
              <span className="dashboard-nav-icon">
                <FaBullseye />
              </span>

              <span className="dashboard-nav-label">Budgets</span>
            </NavLink>

            <NavLink to="/reports" onClick={closeSidebar} title="Reports">
              <span className="dashboard-nav-icon">
                <FaChartBar />
              </span>

              <span className="dashboard-nav-label">Reports</span>
            </NavLink>

            <NavLink to="/insights" onClick={closeSidebar} title="Insights">
              <span className="dashboard-nav-icon">
                <FaLightbulb />
              </span>

              <span className="dashboard-nav-label">Insights</span>
            </NavLink>

            <NavLink to="/bookmarks" onClick={closeSidebar} title="Bookmarks">
              <span className="dashboard-nav-icon">
                <FaBookmark />
              </span>

              <span className="dashboard-nav-label">Bookmarks</span>
            </NavLink>

            <NavLink
              to="/saving-tips"
              onClick={closeSidebar}
              title="Saving Tips"
            >
              <span className="dashboard-nav-icon">
                <FaPiggyBank />
              </span>

              <span className="dashboard-nav-label">Saving Tips</span>
            </NavLink>
          </nav>
        )}

        {role === "admin" && (
  <nav className="dashboard-sidebar-nav">
    <NavLink
      to="/admin/dashboard"
      onClick={closeSidebar}
      title="Dashboard"
    >
      <span className="dashboard-nav-icon">
        <FaHome />
      </span>

      <span className="dashboard-nav-label">Dashboard</span>
    </NavLink>

    <NavLink
      to="/admin/users"
      onClick={closeSidebar}
      title="Users"
    >
      <span className="dashboard-nav-icon">
        <FaUsers />
      </span>

      <span className="dashboard-nav-label">Users</span>
    </NavLink>

    <NavLink
      to="/admin/categories"
      onClick={closeSidebar}
      title="Default Categories"
    >
      <span className="dashboard-nav-icon">
        <FaTags />
      </span>

      <span className="dashboard-nav-label">
        Default Categories
      </span>
    </NavLink>

    <NavLink
      to="/admin/announcements"
      onClick={closeSidebar}
      title="Announcements"
    >
      <span className="dashboard-nav-icon">
        <FaBullhorn />
      </span>

      <span className="dashboard-nav-label">
        Announcements
      </span>
    </NavLink>

    <NavLink
      to="/admin/contact-messages"
      onClick={closeSidebar}
      title="Contact Messages"
    >
      <span className="dashboard-nav-icon">
        <FaEnvelope />
      </span>

      <span className="dashboard-nav-label">
        Contact Messages
      </span>
    </NavLink>

    <NavLink
      to="/admin/statistics"
      onClick={closeSidebar}
      title="Statistics"
    >
      <span className="dashboard-nav-icon">
        <FaChartLine />
      </span>

      <span className="dashboard-nav-label">
        Statistics
      </span>
    </NavLink>
  </nav>
)}
      </aside>
    </>
  );
}

export default DashboardSidebar;
