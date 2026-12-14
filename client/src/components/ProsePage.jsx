import { useEffect } from "react";
import { pages, site } from "../content.js";

export function ProsePage({ pageKey }) {
  const page = pages[pageKey];

  useEffect(() => {
    document.title = `${page.tab} — ${site.name}`;
  }, [page.tab]);

  return (
    <div className="content">
      <h1 className="page-title">{page.title}</h1>
      {page.paragraphs.map((paragraph) => (
        <p className="body-text" key={paragraph}>
          {paragraph}
        </p>
      ))}
    </div>
  );
}
