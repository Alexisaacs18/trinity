import express from "express";
import helmet from "helmet";
import session from "express-session";
import { rateLimit } from "express-rate-limit";
import path from "path";
import { existsSync } from "fs";
import { fileURLToPath } from "url";
import { loadEnv } from "./env.js";
import { openDatabase } from "./db.js";
import { SqliteSessionStore } from "./session-store.js";
import { validateInquiry } from "./validate.js";
import { googleConfigured, isAdmin, requireAdmin, setupAuth } from "./auth.js";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
loadEnv(root);

const isProd = process.env.NODE_ENV === "production";
const port = Number(process.env.PORT) || 3000;

if (!isProd && process.env.PUBLIC_ORIGIN === undefined) {
  process.env.PUBLIC_ORIGIN = "http://localhost:5173";
}

const sessionSecret = (process.env.SESSION_SECRET || "").trim();
if (isProd && !sessionSecret) {
  console.error("SESSION_SECRET is required in production.");
  process.exit(1);
}
if (!sessionSecret) {
  console.warn("SESSION_SECRET is empty. Using a development-only secret.");
}
if (!process.env.ADMIN_EMAIL) {
  console.warn("ADMIN_EMAIL is empty. /admin will not open for anyone.");
}
if (!(process.env.STRIPE_DEPOSIT_LINK || "").trim()) {
  console.warn("STRIPE_DEPOSIT_LINK is empty. The deposit step stays a placeholder.");
}

const databasePath = process.env.DATABASE_PATH || path.join(root, "data", "trinity.db");
const db = openDatabase(databasePath);

const app = express();
app.disable("x-powered-by");
if (isProd) app.set("trust proxy", 1);

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "https://fonts.googleapis.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com"],
        imgSrc: ["'self'", "data:"],
        scriptSrc: ["'self'"],
        connectSrc: ["'self'", "https://fonts.googleapis.com", "https://fonts.gstatic.com"],
        formAction: ["'self'", "https://accounts.google.com"],
        baseUri: ["'self'"],
        objectSrc: ["'none'"],
        frameAncestors: ["'none'"],
      },
    },
    crossOriginEmbedderPolicy: false,
  }),
);

app.use(express.json({ limit: "32kb" }));
app.use(
  session({
    store: new SqliteSessionStore(db.raw),
    name: "trinity.sid",
    secret: sessionSecret || "dev-only-session-secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: isProd,
      maxAge: 1000 * 60 * 60 * 24 * 14,
    },
  }),
);

setupAuth(app);

app.get("/health", (req, res) => {
  res.json({ ok: true });
});

app.get("/api/deposit", (req, res) => {
  const url = (process.env.STRIPE_DEPOSIT_LINK || "").trim();
  const connected = url.startsWith("https://");
  res.json({ connected, url: connected ? url : "" });
});

const inquiryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({ error: "Too many requests. Try again later." });
  },
});

app.post("/api/inquiries", inquiryLimiter, (req, res) => {
  const result = validateInquiry(req.body);
  if (!result.ok) {
    return res.status(400).json({
      error: "Check the fields and try again.",
      fields: result.fields,
    });
  }
  const saved = db.insertInquiry(result.value);
  res.status(201).json(saved);
});

app.get("/api/admin/me", (req, res) => {
  if (!googleConfigured() || !isAdmin(req.user)) {
    return res.status(401).json({ configured: googleConfigured() });
  }
  res.json({ email: req.user.email });
});

app.get("/api/admin/inquiries", requireAdmin, (req, res) => {
  res.json({ inquiries: db.listInquiries() });
});

app.get("/api/admin/inquiries/:id", requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    return res.status(404).json({ error: "Not found." });
  }
  const inquiry = db.getInquiry(id);
  if (!inquiry) return res.status(404).json({ error: "Not found." });
  res.json(inquiry);
});

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Check the fields and try again." });
  }
  console.error(error);
  res.status(500).json({ error: "Something went wrong." });
});

if (isProd) {
  const dist = path.join(root, "client", "dist");
  if (!existsSync(dist)) {
    console.error("Missing client/dist. Run npm run build.");
    process.exit(1);
  }
  app.use(
    express.static(dist, {
      index: false,
      maxAge: "1y",
      immutable: true,
      setHeaders(res, filePath) {
        if (filePath.endsWith(`${path.sep}index.html`)) {
          res.setHeader("Cache-Control", "no-cache");
        }
      },
    }),
  );
  app.get("*", (req, res, next) => {
    if (
      req.path.startsWith("/api") ||
      req.path.startsWith("/auth") ||
      req.path === "/health"
    ) {
      return next();
    }
    if (path.extname(req.path)) return res.status(404).end();
    res.setHeader("Cache-Control", "no-cache");
    res.sendFile(path.join(dist, "index.html"));
  });
}

const server = app.listen(port, "0.0.0.0", () => {
  console.log(`Listening on ${port}`);
});

function shutdown() {
  server.close(() => {
    db.close();
    process.exit(0);
  });
}

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
