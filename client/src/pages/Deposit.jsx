import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { depositCopy, site } from "../content.js";

export function Deposit() {
  const [params] = useSearchParams();
  const id = Number(params.get("id"));
  const hasInquiry = Number.isInteger(id) && id > 0;
  const [deposit, setDeposit] = useState({ loading: true, connected: false, url: "" });

  useEffect(() => {
    document.title = `${depositCopy.tab} — ${site.name}`;
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/deposit")
      .then((response) => response.json())
      .then((data) => {
        if (!active) return;
        setDeposit({
          loading: false,
          connected: Boolean(data.connected && data.url),
          url: data.url || "",
        });
      })
      .catch(() => {
        if (active) setDeposit({ loading: false, connected: false, url: "" });
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="content">
      <h1 className="page-title">{depositCopy.heading}</h1>
      <p className="body-text">{depositCopy.body}</p>
      <p className="deposit-amount">{depositCopy.amount}</p>
      {hasInquiry ? <p className="note">{depositCopy.held}</p> : null}
      <div className="cta">
        {deposit.connected ? (
          <a className="btn" href={deposit.url}>
            {depositCopy.button}
          </a>
        ) : (
          <button className="btn" type="button" disabled>
            {depositCopy.button}
          </button>
        )}
        {!deposit.loading && !deposit.connected ? (
          <p className="note">{depositCopy.unavailable}</p>
        ) : null}
      </div>
    </div>
  );
}
