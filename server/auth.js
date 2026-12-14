import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";

function allowedEmail() {
  return (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
}

export function googleConfigured() {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID &&
      process.env.GOOGLE_CLIENT_SECRET &&
      allowedEmail(),
  );
}

export function isAdmin(user) {
  const allowed = allowedEmail();
  const email = (user?.email || "").trim().toLowerCase();
  return Boolean(allowed && email && email === allowed);
}

export function requireAdmin(req, res, next) {
  if (!isAdmin(req.user)) {
    return res.status(401).json({ error: "Sign in required." });
  }
  next();
}

function front(pathname) {
  const origin = (process.env.PUBLIC_ORIGIN || "").replace(/\/$/, "");
  return `${origin}${pathname}`;
}

export function setupAuth(app) {
  passport.serializeUser((user, done) => done(null, user));
  passport.deserializeUser((user, done) => done(null, user));

  if (googleConfigured()) {
    passport.use(
      new GoogleStrategy(
        {
          clientID: process.env.GOOGLE_CLIENT_ID,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          callbackURL:
            process.env.GOOGLE_CALLBACK_URL ||
            "http://localhost:3000/auth/google/callback",
        },
        (accessToken, refreshToken, profile, done) => {
          const email = profile.emails?.[0]?.value || "";
          done(null, { email, name: profile.displayName || "" });
        },
      ),
    );
  }

  app.use(passport.initialize());
  app.use(passport.session());

  app.get("/auth/google", (req, res, next) => {
    if (!googleConfigured()) return res.redirect(front("/admin?unconfigured=1"));
    passport.authenticate("google", { scope: ["profile", "email"] })(req, res, next);
  });

  app.get("/auth/google/callback", (req, res, next) => {
    if (!googleConfigured()) return res.redirect(front("/admin?unconfigured=1"));
    passport.authenticate("google", (error, user) => {
      if (error || !user) return res.redirect(front("/admin?error=1"));
      if (!isAdmin(user)) return res.redirect(front("/admin?denied=1"));
      req.logIn(user, (loginError) => {
        if (loginError) return next(loginError);
        res.redirect(front("/admin"));
      });
    })(req, res, next);
  });

  app.post("/auth/logout", (req, res) => {
    const finish = () => {
      res.clearCookie("trinity.sid");
      res.json({ ok: true });
    };
    if (typeof req.logout === "function") {
      req.logout(() => {
        if (req.session) req.session.destroy(finish);
        else finish();
      });
      return;
    }
    finish();
  });
}
