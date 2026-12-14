import session from "express-session";

const FALLBACK_AGE = 1000 * 60 * 60 * 24 * 14;

export class SqliteSessionStore extends session.Store {
  constructor(db) {
    super();
    this.db = db;
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS sessions (
        sid TEXT PRIMARY KEY,
        sess TEXT NOT NULL,
        expire INTEGER NOT NULL
      )
    `);
    this.getStmt = this.db.prepare(
      "SELECT sess FROM sessions WHERE sid = ? AND expire > ?",
    );
    this.setStmt = this.db.prepare(`
      INSERT INTO sessions (sid, sess, expire) VALUES (@sid, @sess, @expire)
      ON CONFLICT(sid) DO UPDATE SET sess = excluded.sess, expire = excluded.expire
    `);
    this.destroyStmt = this.db.prepare("DELETE FROM sessions WHERE sid = ?");
    this.touchStmt = this.db.prepare("UPDATE sessions SET expire = ? WHERE sid = ?");
    this.pruneStmt = this.db.prepare("DELETE FROM sessions WHERE expire <= ?");
    this.prune();
    this.timer = setInterval(() => this.prune(), 60 * 60 * 1000);
    this.timer.unref();
  }

  prune() {
    this.pruneStmt.run(Date.now());
  }

  get(sid, callback) {
    try {
      const row = this.getStmt.get(sid, Date.now());
      callback(null, row ? JSON.parse(row.sess) : null);
    } catch (error) {
      callback(error);
    }
  }

  set(sid, sess, callback) {
    try {
      const maxAge = sess.cookie?.maxAge ?? FALLBACK_AGE;
      this.setStmt.run({
        sid,
        sess: JSON.stringify(sess),
        expire: Date.now() + maxAge,
      });
      callback(null);
    } catch (error) {
      callback(error);
    }
  }

  destroy(sid, callback) {
    try {
      this.destroyStmt.run(sid);
      callback(null);
    } catch (error) {
      callback(error);
    }
  }

  touch(sid, sess, callback) {
    try {
      const maxAge = sess.cookie?.maxAge ?? FALLBACK_AGE;
      this.touchStmt.run(Date.now() + maxAge, sid);
      callback(null);
    } catch (error) {
      callback(error);
    }
  }
}
