import path from "path";
import { mkdirSync } from "fs";
import { fileURLToPath } from "url";
import Database from "better-sqlite3";
import { loadEnv } from "./env.js";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
loadEnv(root);

const sourcePath = process.env.DATABASE_PATH || path.join(root, "data", "trinity.db");
const day = new Date().toISOString().slice(0, 10);
const destDir = path.join(root, "data", "backups");
mkdirSync(destDir, { recursive: true });
const dest = path.join(destDir, `trinity-${day}.db`);

const db = new Database(sourcePath, { readonly: true });
await db.backup(dest);
db.close();
console.log(dest);
