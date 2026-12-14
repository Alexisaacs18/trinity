import { useEffect } from "react";
import { Link } from "react-router-dom";
import { site } from "../content.js";

export function NotFound() {
  useEffect(() => {
    document.title = `Not found — ${site.name}`;
  }, []);

  return (
    <div className="content">
      <h1 className="page-title">That page is not here.</h1>
      <p className="body-text">
        <Link className="nav-link" to="/">
          Back to the business page
        </Link>
      </p>
    </div>
  );
}
