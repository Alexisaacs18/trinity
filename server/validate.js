// Slugs stay in step with client/src/content.js.
const READING_TYPES = new Set(["type-1", "type-2", "type-3"]);
const PARTNER_TYPE = "type-3";
const MEETINGS = new Set(["zoom", "in-person"]);

function text(value, max) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, max);
}

function isDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  if (year < 1900 || year > 2100) return false;
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function isTime(value) {
  if (!/^\d{2}:\d{2}$/.test(value)) return false;
  const [hour, minute] = value.split(":").map(Number);
  return hour >= 0 && hour <= 23 && minute >= 0 && minute <= 59;
}

function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 200;
}

export function validateInquiry(body) {
  const source = body && typeof body === "object" ? body : {};
  const fields = {};
  const readingType = text(source.readingType, 20);
  const meeting = text(source.meeting, 20);
  const firstName = text(source.firstName, 80);
  const lastName = text(source.lastName, 80);
  const email = text(source.email, 200);
  const phone = text(source.phone, 40);
  const birthDate = text(source.birthDate, 10);
  const birthTime = text(source.birthTime, 5);
  const birthCity = text(source.birthCity, 80);
  const birthCountry = text(source.birthCountry, 80);

  if (!READING_TYPES.has(readingType)) fields.readingType = "Choose a reading.";
  if (!MEETINGS.has(meeting)) fields.meeting = "Choose how you would like to meet.";
  if (!firstName) fields.firstName = "Enter a first name.";
  if (!lastName) fields.lastName = "Enter a last name.";
  if (!isEmail(email)) fields.email = "Enter a valid email.";
  if ((phone.match(/\d/g) || []).length < 7) fields.phone = "Enter a phone number.";
  if (!isDate(birthDate)) fields.birthDate = "Enter a date of birth.";
  if (!isTime(birthTime)) fields.birthTime = "Enter a time of birth.";
  if (!birthCity) fields.birthCity = "Enter a city of birth.";
  if (!birthCountry) fields.birthCountry = "Enter a country of birth.";

  const value = {
    readingType,
    meeting,
    firstName,
    lastName,
    email,
    phone,
    birthDate,
    birthTime,
    birthCity,
    birthCountry,
  };

  if (readingType === PARTNER_TYPE) {
    const partnerFirstName = text(source.partnerFirstName, 80);
    const partnerLastName = text(source.partnerLastName, 80);
    const partnerBirthDate = text(source.partnerBirthDate, 10);
    const partnerBirthTime = text(source.partnerBirthTime, 5);
    const partnerBirthCity = text(source.partnerBirthCity, 80);
    const partnerBirthCountry = text(source.partnerBirthCountry, 80);

    if (!partnerFirstName) fields.partnerFirstName = "Enter a first name.";
    if (!partnerLastName) fields.partnerLastName = "Enter a last name.";
    if (!isDate(partnerBirthDate)) fields.partnerBirthDate = "Enter a date of birth.";
    if (!isTime(partnerBirthTime)) fields.partnerBirthTime = "Enter a time of birth.";
    if (!partnerBirthCity) fields.partnerBirthCity = "Enter a city of birth.";
    if (!partnerBirthCountry) fields.partnerBirthCountry = "Enter a country of birth.";

    Object.assign(value, {
      partnerFirstName,
      partnerLastName,
      partnerBirthDate,
      partnerBirthTime,
      partnerBirthCity,
      partnerBirthCountry,
    });
  }

  if (Object.keys(fields).length > 0) return { ok: false, fields };
  return { ok: true, value };
}
