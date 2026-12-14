import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { formCopy, meetings, readingBySlug, readings, site } from "../content.js";

const empty = {
  readingType: "",
  meeting: "",
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  birthDate: "",
  birthTime: "",
  birthCity: "",
  birthCountry: "",
  partnerFirstName: "",
  partnerLastName: "",
  partnerBirthDate: "",
  partnerBirthTime: "",
  partnerBirthCity: "",
  partnerBirthCountry: "",
};

function Field({ id, label, error, children }) {
  return (
    <div className="field">
      <label className="field-label" htmlFor={id}>
        {label}
      </label>
      {children}
      {error ? <p className="field-error">{error}</p> : null}
    </div>
  );
}

export function Request() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const requested = params.get("type");
  const [form, setForm] = useState(() => ({
    ...empty,
    readingType: readingBySlug(requested) ? requested : "",
  }));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [sending, setSending] = useState(false);
  const needsPartner = readingBySlug(form.readingType)?.needsPartner;

  useEffect(() => {
    document.title = `${formCopy.tab} — ${site.name}`;
  }, []);

  function update(name, value) {
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function onSubmit(event) {
    event.preventDefault();
    setSending(true);
    setFormError("");
    setErrors({});
    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setErrors(data.fields || {});
        setFormError(data.error || "Check the fields and try again.");
        return;
      }
      navigate(`/request/deposit?id=${data.id}`);
    } catch {
      setFormError("Something went wrong. Try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="content">
      <h1 className="page-title">{formCopy.heading}</h1>
      <form onSubmit={onSubmit} noValidate>
        {formError ? <p className="note form-error">{formError}</p> : null}

        <Field id="reading-type" label="Type of reading" error={errors.readingType}>
          <select
            id="reading-type"
            value={form.readingType}
            onChange={(event) => update("readingType", event.target.value)}
            required
          >
            <option value="">Choose a reading</option>
            {readings.map((reading) => (
              <option key={reading.slug} value={reading.slug}>
                {reading.name}
              </option>
            ))}
          </select>
        </Field>

        <fieldset>
          <legend className="section-label">How would you like to meet?</legend>
          <div className="choices">
            {meetings.map((meeting) => (
              <label className="choice" key={meeting.value}>
                <input
                  type="radio"
                  name="meeting"
                  value={meeting.value}
                  checked={form.meeting === meeting.value}
                  onChange={() => update("meeting", meeting.value)}
                  required
                />
                {meeting.label}
              </label>
            ))}
          </div>
          {errors.meeting ? <p className="field-error">{errors.meeting}</p> : null}
        </fieldset>

        <div className="section-rule" aria-hidden="true">
          <span>Personal details</span>
        </div>

        <div className="fields">
          <Field id="first-name" label="First name" error={errors.firstName}>
            <input
              id="first-name"
              autoComplete="given-name"
              placeholder="first name"
              value={form.firstName}
              onChange={(event) => update("firstName", event.target.value)}
              required
            />
          </Field>
          <Field id="last-name" label="Last name" error={errors.lastName}>
            <input
              id="last-name"
              autoComplete="family-name"
              placeholder="last name"
              value={form.lastName}
              onChange={(event) => update("lastName", event.target.value)}
              required
            />
          </Field>
          <Field id="email" label="Email address" error={errors.email}>
            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@email.com"
              value={form.email}
              onChange={(event) => update("email", event.target.value)}
              required
            />
          </Field>
          <Field id="phone" label="Phone number" error={errors.phone}>
            <input
              id="phone"
              type="tel"
              autoComplete="tel"
              placeholder="+1 (000) 000-0000"
              value={form.phone}
              onChange={(event) => update("phone", event.target.value)}
              required
            />
          </Field>
          <Field id="birth-date" label="Date of birth" error={errors.birthDate}>
            <input
              id="birth-date"
              type="date"
              autoComplete="bday"
              value={form.birthDate}
              onChange={(event) => update("birthDate", event.target.value)}
              required
            />
          </Field>
          <Field id="birth-time" label="Time of birth" error={errors.birthTime}>
            <input
              id="birth-time"
              type="time"
              value={form.birthTime}
              onChange={(event) => update("birthTime", event.target.value)}
              required
            />
          </Field>
          <Field id="birth-city" label="City of birth" error={errors.birthCity}>
            <input
              id="birth-city"
              autoComplete="address-level2"
              placeholder="city"
              value={form.birthCity}
              onChange={(event) => update("birthCity", event.target.value)}
              required
            />
          </Field>
          <Field id="birth-country" label="Country of birth" error={errors.birthCountry}>
            <input
              id="birth-country"
              autoComplete="country-name"
              placeholder="country"
              value={form.birthCountry}
              onChange={(event) => update("birthCountry", event.target.value)}
              required
            />
          </Field>
        </div>

        {needsPartner ? (
          <div className="partner">
            <div className="section-rule">
              <span>Second person</span>
            </div>
            <p className="body-text">Birth details for the other person.</p>
            <div className="fields">
              <Field id="partner-first-name" label="First name" error={errors.partnerFirstName}>
                <input
                  id="partner-first-name"
                  value={form.partnerFirstName}
                  onChange={(event) => update("partnerFirstName", event.target.value)}
                  required
                />
              </Field>
              <Field id="partner-last-name" label="Last name" error={errors.partnerLastName}>
                <input
                  id="partner-last-name"
                  value={form.partnerLastName}
                  onChange={(event) => update("partnerLastName", event.target.value)}
                  required
                />
              </Field>
              <Field id="partner-birth-date" label="Date of birth" error={errors.partnerBirthDate}>
                <input
                  id="partner-birth-date"
                  type="date"
                  value={form.partnerBirthDate}
                  onChange={(event) => update("partnerBirthDate", event.target.value)}
                  required
                />
              </Field>
              <Field id="partner-birth-time" label="Time of birth" error={errors.partnerBirthTime}>
                <input
                  id="partner-birth-time"
                  type="time"
                  value={form.partnerBirthTime}
                  onChange={(event) => update("partnerBirthTime", event.target.value)}
                  required
                />
              </Field>
              <Field id="partner-birth-city" label="City of birth" error={errors.partnerBirthCity}>
                <input
                  id="partner-birth-city"
                  placeholder="city"
                  value={form.partnerBirthCity}
                  onChange={(event) => update("partnerBirthCity", event.target.value)}
                  required
                />
              </Field>
              <Field id="partner-birth-country" label="Country of birth" error={errors.partnerBirthCountry}>
                <input
                  id="partner-birth-country"
                  placeholder="country"
                  value={form.partnerBirthCountry}
                  onChange={(event) => update("partnerBirthCountry", event.target.value)}
                  required
                />
              </Field>
            </div>
          </div>
        ) : null}

        <div className="cta">
          <button className="btn" type="submit" disabled={sending}>
            {sending ? "Sending" : "Continue to deposit"}
          </button>
        </div>
      </form>
    </div>
  );
}
