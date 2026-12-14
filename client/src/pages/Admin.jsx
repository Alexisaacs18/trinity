import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { meetingLabel, readingBySlug, site } from "../content.js";

function formatWhen(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });
}

function statusLabel(value) {
  if (value === "awaiting_deposit") return "Awaiting deposit";
  return value;
}

export function Admin() {
  const [params] = useSearchParams();
  const [gate, setGate] = useState("loading");
  const [email, setEmail] = useState("");
  const [inquiries, setInquiries] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailError, setDetailError] = useState("");

  useEffect(() => {
    document.title = `Forms — ${site.name}`;
    let meta = document.querySelector('meta[name="robots"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "robots";
      document.head.appendChild(meta);
    }
    meta.content = "noindex";
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/me")
      .then(async (response) => {
        const data = await response.json().catch(() => ({}));
        if (!active) return;
        if (!response.ok) {
          setGate(data.configured ? "signed-out" : "unconfigured");
          return;
        }
        setEmail(data.email || "");
        const listResponse = await fetch("/api/admin/inquiries");
        const list = await listResponse.json();
        if (!active) return;
        if (!listResponse.ok) {
          setGate("signed-out");
          return;
        }
        setInquiries(list.inquiries || []);
        setGate("in");
      })
      .catch(() => {
        if (active) setGate("error");
      });
    return () => {
      active = false;
    };
  }, []);

  async function openInquiry(id) {
    if (selectedId === id) {
      setSelectedId(null);
      setDetail(null);
      return;
    }
    setSelectedId(id);
    setDetail(null);
    setDetailError("");
    const response = await fetch(`/api/admin/inquiries/${id}`);
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      setDetailError(data.error || "That form could not be opened.");
      return;
    }
    setDetail(data);
  }

  async function logout() {
    await fetch("/auth/logout", { method: "POST" });
    setGate("signed-out");
    setEmail("");
    setInquiries([]);
    setSelectedId(null);
    setDetail(null);
  }

  const denied = params.get("denied") === "1";
  const failed = params.get("error") === "1";
  const unconfigured = params.get("unconfigured") === "1" || gate === "unconfigured";

  return (
    <div className="content">
      <div className="inbox-head">
        <h1 className="page-title">Forms</h1>
        {gate === "in" ? (
          <button type="button" className="nav-link" onClick={logout}>
            Sign out
          </button>
        ) : null}
      </div>

      {gate === "loading" ? <p className="body-text">Opening the inbox.</p> : null}
      {gate === "error" ? <p className="body-text">The inbox could not be opened.</p> : null}

      {gate !== "in" && gate !== "loading" && gate !== "error" ? (
        <>
          {unconfigured ? (
            <p className="body-text">
              [Owner: Google sign-in is not connected yet. Set GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, and ADMIN_EMAIL.]
            </p>
          ) : (
            <>
              {denied ? <p className="note">That Google account cannot open this page.</p> : null}
              {failed ? <p className="note">Google sign-in did not finish. Try again.</p> : null}
              <div className="cta">
                <a className="btn" href="/auth/google">
                  Continue with Google
                </a>
              </div>
            </>
          )}
        </>
      ) : null}

      {gate === "in" ? (
        <>
          <p className="inbox-meta">{email}</p>
          {inquiries.length === 0 ? <p className="body-text">No forms yet.</p> : null}
          <div className="inbox-list">
            {inquiries.map((inquiry) => {
              const reading = readingBySlug(inquiry.readingType);
              return (
                <div className="inbox-item" key={inquiry.id}>
                  <button
                    type="button"
                    className="inbox-row"
                    aria-expanded={selectedId === inquiry.id}
                    onClick={() => openInquiry(inquiry.id)}
                  >
                    <span className="inbox-name">
                      {inquiry.firstName} {inquiry.lastName}
                    </span>
                    <span className="inbox-meta">
                      {formatWhen(inquiry.createdAt)}
                      {" · "}
                      {reading?.name || inquiry.readingType}
                      {" · "}
                      {meetingLabel(inquiry.meeting)}
                      {" · "}
                      {statusLabel(inquiry.depositStatus)}
                    </span>
                  </button>
                  {selectedId === inquiry.id ? (
                    detailError ? (
                      <p className="note">{detailError}</p>
                    ) : detail ? (
                      <Detail inquiry={detail} />
                    ) : (
                      <p className="body-text">Opening.</p>
                    )
                  ) : null}
                </div>
              );
            })}
          </div>
        </>
      ) : null}
    </div>
  );
}

function Item({ label, value, wide = false }) {
  return (
    <div className={wide ? "field-span" : undefined}>
      <dt>{label}</dt>
      <dd>{value || "—"}</dd>
    </div>
  );
}

function Detail({ inquiry }) {
  const reading = readingBySlug(inquiry.readingType);
  const partner = inquiry.partnerFirstName || inquiry.partnerLastName;
  return (
    <dl className="detail">
      <Item label="Deposit" value={statusLabel(inquiry.depositStatus)} />
      <Item label="Reading" value={reading?.name || inquiry.readingType} />
      <Item label="Meeting" value={meetingLabel(inquiry.meeting)} />
      <Item label="Email" value={inquiry.email} />
      <Item label="Phone" value={inquiry.phone} wide />
      <Item label="Date of birth" value={inquiry.birthDate} />
      <Item label="Time of birth" value={inquiry.birthTime} />
      <Item label="City of birth" value={inquiry.birthCity} />
      <Item label="Country of birth" value={inquiry.birthCountry} />
      {partner ? (
        <>
          <Item
            wide
            label="Second person"
            value={`${inquiry.partnerFirstName} ${inquiry.partnerLastName}`}
          />
          <Item label="Date of birth" value={inquiry.partnerBirthDate} />
          <Item label="Time of birth" value={inquiry.partnerBirthTime} />
          <Item label="City of birth" value={inquiry.partnerBirthCity} />
          <Item label="Country of birth" value={inquiry.partnerBirthCountry} />
        </>
      ) : null}
    </dl>
  );
}
