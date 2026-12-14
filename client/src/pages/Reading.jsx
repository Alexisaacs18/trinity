import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { readingBySlug, site } from "../content.js";

export function Reading() {
  const { slug } = useParams();
  const reading = readingBySlug(slug);

  useEffect(() => {
    document.title = reading
      ? `${reading.name} — ${site.name}`
      : `Reading — ${site.name}`;
  }, [reading]);

  if (!reading) {
    return (
      <div className="content">
        <h1 className="page-title">That reading is not listed.</h1>
        <p className="body-text">
          <Link className="nav-link" to="/">
            Back to the business page
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div className="content">
      <article className="reading">
        <div className="reading-head">
          <h1 className="reading-name">{reading.name}</h1>
          <span className="reading-meta">
            {reading.duration} · {reading.price}
          </span>
        </div>
        <p className="body-text">{reading.description}</p>
      </article>
      <div className="cta">
        <Link className="btn" to={`/request?type=${reading.slug}`}>
          Book this reading
        </Link>
      </div>
    </div>
  );
}
