import React from "react";
import "../styles/footer.css"

export function Footer() {
  return (
    <div className="footer">
      <p className="footer-text">
        &copy; {new Date().getFullYear()} Reif World Explorer. All rights reserved.
      </p>
    </div>
  );
}
