import { mkdirSync } from "fs";
import path from "path";
import Database from "better-sqlite3";

const SCHEMA = `
CREATE TABLE IF NOT EXISTS inquiries (
  id INTEGER PRIMARY KEY,
  created_at TEXT NOT NULL,
  reading_type TEXT NOT NULL,
  meeting TEXT NOT NULL,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  birth_date TEXT NOT NULL,
  birth_time TEXT NOT NULL,
  birth_city TEXT NOT NULL,
  birth_country TEXT NOT NULL,
  partner_first_name TEXT,
  partner_last_name TEXT,
  partner_birth_date TEXT,
  partner_birth_time TEXT,
  partner_birth_city TEXT,
  partner_birth_country TEXT,
  deposit_status TEXT NOT NULL DEFAULT 'awaiting_deposit'
);

CREATE INDEX IF NOT EXISTS inquiries_created_at ON inquiries (created_at DESC, id DESC);
`;

function toInquiry(row) {
  if (!row) return null;
  return {
    id: row.id,
    createdAt: row.created_at,
    readingType: row.reading_type,
    meeting: row.meeting,
    firstName: row.first_name,
    lastName: row.last_name,
    email: row.email,
    phone: row.phone,
    birthDate: row.birth_date,
    birthTime: row.birth_time,
    birthCity: row.birth_city,
    birthCountry: row.birth_country,
    partnerFirstName: row.partner_first_name,
    partnerLastName: row.partner_last_name,
    partnerBirthDate: row.partner_birth_date,
    partnerBirthTime: row.partner_birth_time,
    partnerBirthCity: row.partner_birth_city,
    partnerBirthCountry: row.partner_birth_country,
    depositStatus: row.deposit_status,
  };
}

export function openDatabase(file) {
  mkdirSync(path.dirname(file), { recursive: true });
  const db = new Database(file);
  db.pragma("journal_mode = WAL");
  db.pragma("busy_timeout = 5000");
  db.exec(SCHEMA);

  const insert = db.prepare(`
    INSERT INTO inquiries (
      created_at, reading_type, meeting, first_name, last_name, email, phone,
      birth_date, birth_time, birth_city, birth_country,
      partner_first_name, partner_last_name, partner_birth_date, partner_birth_time,
      partner_birth_city, partner_birth_country, deposit_status
    ) VALUES (
      @createdAt, @readingType, @meeting, @firstName, @lastName, @email, @phone,
      @birthDate, @birthTime, @birthCity, @birthCountry,
      @partnerFirstName, @partnerLastName, @partnerBirthDate, @partnerBirthTime,
      @partnerBirthCity, @partnerBirthCountry, 'awaiting_deposit'
    )
  `);

  const list = db.prepare(`
    SELECT id, created_at, reading_type, meeting, first_name, last_name, email, deposit_status
    FROM inquiries
    ORDER BY created_at DESC, id DESC
  `);

  const get = db.prepare("SELECT * FROM inquiries WHERE id = ?");

  return {
    raw: db,
    insertInquiry(value) {
      const info = insert.run({
        createdAt: new Date().toISOString(),
        partnerFirstName: null,
        partnerLastName: null,
        partnerBirthDate: null,
        partnerBirthTime: null,
        partnerBirthCity: null,
        partnerBirthCountry: null,
        ...value,
      });
      return { id: Number(info.lastInsertRowid), depositStatus: "awaiting_deposit" };
    },
    listInquiries() {
      return list.all().map(toInquiry);
    },
    getInquiry(id) {
      return toInquiry(get.get(id));
    },
    close() {
      db.close();
    },
  };
}
