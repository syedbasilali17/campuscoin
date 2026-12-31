import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom";

import LandingPage from "./pages/LandingPage";
import Auth from "./pages/Auth";
import AdminLogin from "./pages/AdminLogin";

import StudentDashboard from "./pages/StudentDashboard";
import AdminDashboard from "./pages/AdminDashboard";

import ManageCategories from "./pages/ManageCategories";
import Transactions from "./pages/Transactions";
import Budgets from "./pages/Budgets";
import Reports from "./pages/Reports";
import Insights from "./pages/Insights";
import Bookmarks from "./pages/Bookmarks";
import Profile from "./pages/Profile";

import AdminUsers from "./pages/AdminUsers";
import AdminCategories from "./pages/AdminCategories";
import AdminAnnouncements from "./pages/AdminAnnouncements";
import AdminStatistics from "./pages/AdminStatistics";

import ProtectedRoute from "./components/ProtectedRoute";
import SavingTips from "./pages/SavingTips";

import ScrollToTop from "./components/ScrollToTop";
import FeaturesPage from "./pages/FeaturesPage";
import HowItWorks from "./pages/HowItWorks";
import Contactus from "./pages/Contactus";
import SavingTipsPage from "./pages/SavingTipsPage";
import About from "./pages/About";
import Sitemap from "./pages/Sitemap";
import Feedback from "./pages/Feedback";
import Terms from "./pages/Terms";
import Privacy from "./pages/Privacy";
import AdminContactMessages from "./pages/AdminContactMessages";

function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        {/* PUBLIC */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/features" element={<FeaturesPage />} />
        <Route path="/how-it-works" element={<HowItWorks />} />
        <Route path="/contactus" element={<Contactus />} />
        <Route path="/savingtipspages" element={<SavingTipsPage />} />
        <Route path="/aboutus" element={<About />} />
        <Route path="/sitemap" element={<Sitemap />} />
        <Route path="/feedback" element={<Feedback />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/auth" element={<Auth />} />
        <Route path="/admin/login" element={<AdminLogin />} />

        {/* STUDENT */}
        <Route
          path="/student/dashboard"
          element={
            <ProtectedRoute role="student">
              <StudentDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/transactions"
          element={
            <ProtectedRoute role="student">
              <Transactions />
            </ProtectedRoute>
          }
        />

        <Route
          path="/manage-categories"
          element={
            <ProtectedRoute role="student">
              <ManageCategories />
            </ProtectedRoute>
          }
        />

        <Route
          path="/budgets"
          element={
            <ProtectedRoute role="student">
              <Budgets />
            </ProtectedRoute>
          }
        />

        <Route
          path="/reports"
          element={
            <ProtectedRoute role="student">
              <Reports />
            </ProtectedRoute>
          }
        />

        <Route
          path="/insights"
          element={
            <ProtectedRoute role="student">
              <Insights />
            </ProtectedRoute>
          }
        />

        <Route
          path="/bookmarks"
          element={
            <ProtectedRoute role="student">
              <Bookmarks />
            </ProtectedRoute>
          }
        />

        <Route
          path="/profile"
          element={
            <ProtectedRoute role="student">
              <Profile />
            </ProtectedRoute>
          }
        />

        <Route
          path="/saving-tips"
          element={
            <ProtectedRoute role="student">
              <SavingTips />
            </ProtectedRoute>
          }
        />

        {/* ADMIN */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute role="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/users"
          element={
            <ProtectedRoute role="admin">
              <AdminUsers />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/categories"
          element={
            <ProtectedRoute role="admin">
              <AdminCategories />
            </ProtectedRoute>
          }
        />
<Route
  path="/admin/contact-messages"
  element={
    <ProtectedRoute role="admin">
      <AdminContactMessages />
    </ProtectedRoute>
  }
/>
        <Route
          path="/admin/announcements"
          element={
            <ProtectedRoute role="admin">
              <AdminAnnouncements />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/statistics"
          element={
            <ProtectedRoute role="admin">
              <AdminStatistics />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
