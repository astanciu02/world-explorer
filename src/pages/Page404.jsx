import React from "react";
import { Link } from "react-router-dom";
import "../styles/page404.css";

export function Page404() {
  return (
    <main className="page404 page-transition">
      <div className="page404__content">

        <div className="page404__code">404</div>

        <h1 className="page404__title">Pagina nu a fost găsită</h1>

        <p className="page404__subtitle">
          Orașul pe care îl cauți nu există pe harta noastră... sau poate ai greșit adresa.
        </p>

        <Link to="/" className="page404__btn">
          ← Înapoi acasă
        </Link>

      </div>
    </main>
  );
}

export default Page404;
