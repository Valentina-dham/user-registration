import crypto from "node:crypto";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import bcrypt from "bcryptjs";
import cookieParser from "cookie-parser";
import express from "express";
import { sql } from "./db.mjs";

const app = express();
const here = path.dirname(fileURLToPath(import.meta.url));
const staticDir = path.join(here, "public");
const sessionMs = 30 * 60 * 1000;
const secureCookie = process.env.NODE_ENV === "production";

app.set("trust proxy", 1);
app.disable("x-powered-by");
app.use(express.json({ limit: "32kb" }));
app.use(express.urlencoded({ extended: false, limit: "32kb" }));
app.use(cookieParser());

function wrap(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}

function jsonError(res, status, message, fieldErrors = {}) {
  return res.status(status).json({ message, fieldErrors });
}

function toUser(row) {
  return {
    id: Number(row.id),
    firstName: row.first_name,
    lastName: row.last_name,
    email: row.email,
    phone: row.phone,
    createdAt: new Date(row.created_at).toISOString(),
  };
}

function csrfCookie(res) {
  const token = crypto.randomBytes(24).toString("hex");
  res.cookie("XSRF-TOKEN", token, {
    httpOnly: false,
    sameSite: "lax",
    secure: secureCookie,
    path: "/",
  });
}

function sameOriginWrite(req) {
  const site = req.get("sec-fetch-site");
  if (site === "same-origin" || site === "none") return true;
  if (!site) {
    const origin = req.get("origin");
    return Boolean(origin) && origin !== "null";
  }
  return false;
}

function csrfOk(req) {
  if (!sameOriginWrite(req)) return false;
  const cookie = req.cookies["XSRF-TOKEN"];
  const header = req.get("x-xsrf-token");
  return Boolean(cookie) && Boolean(header) && cookie === header;
}

function requireCsrf(req, res, next) {
  if (!csrfOk(req)) {
    return jsonError(res, 403, "This page has expired. Reload it and try again.");
  }
  next();
}

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

function blankToNull(value) {
  if (value == null) return null;
  const trimmed = String(value).trim();
  return trimmed === "" ? null : trimmed;
}

function validateRegister(body) {
  const fieldErrors = {};
  const firstName = String(body.firstName || "").trim();
  const lastName = String(body.lastName || "").trim();
  const email = String(body.email || "").trim();
  const phone = String(body.phone || "").trim();
  const password = String(body.password || "");

  if (!firstName) fieldErrors.firstName = "Enter your first name.";
  else if (firstName.length > 50) fieldErrors.firstName = "Use 50 characters or fewer.";

  if (!lastName) fieldErrors.lastName = "Enter your last name.";
  else if (lastName.length > 50) fieldErrors.lastName = "Use 50 characters or fewer.";

  if (!email) fieldErrors.email = "Enter your email address.";
  else if (email.length > 254) fieldErrors.email = "Use 254 characters or fewer.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fieldErrors.email = "Enter a valid email address.";

  if (phone && !/^\+?[0-9 ()-]{7,19}$/.test(phone)) {
    fieldErrors.phone = "Enter a valid phone number.";
  }

  if (!password) fieldErrors.password = "Choose a password.";
  else if (!/^(?=.*[A-Za-z])(?=.*[0-9]).{8,72}$/.test(password)) {
    fieldErrors.password = "Use 8 to 72 characters with at least one letter and one number.";
  }

  return { fieldErrors, firstName, lastName, email, phone, password };
}

async function userFromSession(req) {
  const token = req.cookies.sid;
  if (!token) return null;
  const rows = await sql(
    `select u.id, u.first_name, u.last_name, u.email, u.phone, u.created_at
     from sessions s
     join users u on u.id = s.user_id
     where s.token = $1 and s.expires_at > now()`,
    [token],
  );
  return rows[0] ? toUser(rows[0]) : null;
}

async function createSession(res, userId) {
  const token = crypto.randomBytes(32).toString("hex");
  await sql(
    "insert into sessions (token, user_id, expires_at) values ($1, $2, now() + interval '30 minutes')",
    [token, userId],
  );
  res.cookie("sid", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: secureCookie,
    path: "/",
    maxAge: sessionMs,
  });
}

app.get("/api/auth/me", wrap(async (req, res) => {
  csrfCookie(res);
  const user = await userFromSession(req);
  if (!user) return res.status(200).json(null);
  return res.json(user);
}));

app.post("/api/users", requireCsrf, wrap(async (req, res) => {
  const parsed = validateRegister(req.body || {});
  if (Object.keys(parsed.fieldErrors).length > 0) {
    return jsonError(res, 400, "Check the highlighted fields.", parsed.fieldErrors);
  }
  const email = normalizeEmail(parsed.email);
  const existing = await sql("select id from users where email = $1", [email]);
  if (existing.length > 0) {
    return jsonError(res, 409, "An account with this email already exists.", {
      email: "An account with this email already exists.",
    });
  }
  const hash = await bcrypt.hash(parsed.password, 10);
  try {
    const rows = await sql(
      `insert into users (first_name, last_name, email, phone, password_hash, created_at)
       values ($1, $2, $3, $4, $5, now())
       returning id, first_name, last_name, email, phone, created_at`,
      [parsed.firstName, parsed.lastName, email, blankToNull(parsed.phone), hash],
    );
    return res.status(201).json(toUser(rows[0]));
  } catch (error) {
    const taken = await sql("select id from users where email = $1", [email]);
    if (taken.length > 0) {
      return jsonError(res, 409, "An account with this email already exists.", {
        email: "An account with this email already exists.",
      });
    }
    throw error;
  }
}));

app.post("/api/auth/login", requireCsrf, wrap(async (req, res) => {
  const email = normalizeEmail(req.body?.email);
  const password = String(req.body?.password || "");
  const rows = await sql(
    `select id, first_name, last_name, email, phone, created_at, password_hash
     from users where email = $1`,
    [email],
  );
  const row = rows[0];
  if (!row || !(await bcrypt.compare(password, row.password_hash))) {
    return jsonError(res, 401, "Email or password is incorrect.");
  }
  await createSession(res, row.id);
  return res.status(204).end();
}));

app.post("/api/auth/logout", requireCsrf, wrap(async (req, res) => {
  const token = req.cookies.sid;
  if (token) {
    await sql("delete from sessions where token = $1", [token]);
  }
  res.clearCookie("sid", { httpOnly: true, sameSite: "lax", secure: secureCookie, path: "/" });
  return res.status(204).end();
}));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.use(express.static(staticDir, { index: false }));

app.get(/^\/(?!api\/).*/, (req, res, next) => {
  if (req.method !== "GET" && req.method !== "HEAD") return next();
  const index = path.join(staticDir, "index.html");
  if (!existsSync(index)) {
    return res
      .status(503)
      .type("html")
      .send(
        "<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\"><title>Account signup</title></head><body style=\"font-family:sans-serif;padding:2rem\"><h1>Account signup</h1><p>The screens are still building. Refresh in a moment.</p></body></html>",
      );
  }
  res.sendFile(index);
});

app.use((error, _req, res, _next) => {
  const message = error && error.message ? error.message : "Server error";
  if (typeof message === "string" && message.includes("DATABASE_URL")) {
    return jsonError(res, 503, "The database is not ready yet.");
  }
  return jsonError(res, 500, "Can't reach the server. Try again in a moment.");
});

const port = Number(process.env.PORT || 3000);
app.listen(port, "0.0.0.0", () => {
  console.log(`listening on ${port}`);
});
