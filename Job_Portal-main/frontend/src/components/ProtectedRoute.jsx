import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children, requiredUserType }) {
  const [isAuthenticated, setIsAuthenticated] = useState(null);
  const [userType, setUserType] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("user") || "{}");

    if (token && user.userType) {
      setIsAuthenticated(true);
      setUserType(user.userType);
    } else {
      setIsAuthenticated(false);
    }
  }, []);

  // Loading state
  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-black via-purple-900 to-indigo-900">
        <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-indigo-500"></div>
      </div>
    );
  }

  // Not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Check user type if required
  if (requiredUserType && userType !== requiredUserType) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}
