import {
  useEffect,
  useState,
} from "react";

import {
  Navigate,
} from "react-router-dom";

import api from "../api/axios";

function ProtectedRoute({
  children,
  role,
}) {
  const [loading, setLoading] =
    useState(true);

  const [allowed, setAllowed] =
    useState(false);

  const [actualRole, setActualRole] =
    useState(null);

  useEffect(() => {
    const verifyUser = async () => {
      const token =
        localStorage.getItem("token");

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response =
          await api.get("/me");

        const user =
          response.data.user;

        localStorage.setItem(
          "user",
          JSON.stringify(user)
        );

        setActualRole(user.role);

        if (user.role === role) {
          setAllowed(true);
        }
      } catch {
        localStorage.removeItem(
          "token"
        );

        localStorage.removeItem(
          "user"
        );
      } finally {
        setLoading(false);
      }
    };

    verifyUser();
  }, [role]);



  if (loading) {
    return null;
  }


  if (allowed) {
    return children;
  }



  if (actualRole === "admin") {
    return (
      <Navigate
        to="/admin/dashboard"
        replace
      />
    );
  }


  if (actualRole === "student") {
    return (
      <Navigate
        to="/student/dashboard"
        replace
      />
    );
  }


  return (
    <Navigate
      to="/auth"
      replace
    />
  );
}

export default ProtectedRoute;