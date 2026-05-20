import React from "react";
import { useUser } from "@clerk/react";
import { Navigate } from "react-router-dom";









export function AdminRoute({ children }) {
  const { user, isLoaded } = useUser();

  if (!isLoaded) {
    return (
      <div className="protected-loading">
        <div className="protected-loading__spinner" />
        <p>Se verifică permisiunile...</p>
      </div>
    );
  }

  const isAdmin = user?.publicMetadata?.role === "admin";

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default AdminRoute;
