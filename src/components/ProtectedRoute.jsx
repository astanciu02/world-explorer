import React from "react";
import { useAuth, SignInButton } from "@clerk/react";
import { AnalyticsTracker } from "./AnalyticsTracker";
import "../styles/protectedGate.css";

export function ProtectedRoute({ children }) {
  const { isSignedIn, isLoaded } = useAuth();

  if (!isLoaded) {
    return (
      <div className="protected-loading">
        <div className="protected-loading__spinner" />
        <p>Se încarcă...</p>
      </div>
    );
  }

  if (!isSignedIn) {
    return (
      <div className="protected-gate">
        <div className="protected-gate__grid-bg" />
        <div className="protected-gate__card">
          <div className="protected-gate__icon-container">
            <div className="protected-gate__icon-glow" />
            <div className="protected-gate__icon">🌍</div>
          </div>
          <h2 className="protected-gate__title">Autentificare necesară</h2>
          <p className="protected-gate__desc">
            Trebuie să fii autentificat pentru a accesa World Explorer.
          </p>
          <SignInButton mode="modal">
            <button className="protected-gate__btn">Sign In</button>
          </SignInButton>
        </div>
      </div>
    );
  }

  return (
    <>
      <AnalyticsTracker />
      {children}
    </>
  );
}

export default ProtectedRoute;
