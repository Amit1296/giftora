const http = require("http");
const https = require("https");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const zlib = require("zlib");

const ROOT = __dirname;

function loadEnvFile() {
  try {
    const raw = fs.readFileSync(path.join(ROOT, ".env"), "utf8");
    for (const line of raw.split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
      if (!m || line.trim().startsWith("#")) continue;
      let val = m[2].trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if (!(m[1] in process.env)) process.env[m[1]] = val;
    }
  } catch {}
}
loadEnvFile();

const mailer = require("./mailer");
const db = require("./db");
const apply = require("./seo/apply-seo");

const PORT = process.env.PORT || 8080;

const SITE_URL = (() => {
  try { return (apply.loadConfig().site || {}).url || "https://gift-ora.online"; }
  catch { return "https://gift-ora.online"; }
})();
const SITE_HOST = SITE_URL.replace(/^https?:\/\//, "").replace(/\/.*$/, "");

const DATA_DIR = db.DATA_DIR;
const UPLOADS_DIR = process.env.UPLOADS_DIR ? path.resolve(process.env.UPLOADS_DIR) : path.join(ROOT, "uploads");
const ADMIN_CONFIG = path.join(ROOT, "admin-config.json");

/* ---------- Keep js/products.js (the site's baked catalog) in sync with the DB ---------- */
function regenerateProductsJs(products) {
  try {
    const src = "window.GIFT_PRODUCTS = " + JSON.stringify(products, null, 2) + ";\n";
    fs.writeFileSync(path.join(ROOT, "js", "products.js"), src, "utf8");
  } catch (e) {
    console.error("Could not regenerate js/products.js:", e.message);
  }
}

let productsJsSynced = false;
async function syncProductsJsOnce() {
  if (productsJsSynced) return;
  try {
    const products = await db.getProducts();
    if (Array.isArray(products) && products.length > 0) {
      regenerateProductsJs(products);
      productsJsSynced = true;
    }
  } catch (e) {
    console.error("Could not sync js/products.js:", e.message);
  }
}

const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID || readLocalSecret("razorpay-key-id");
const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || readLocalSecret("razorpay-key-secret");

function isTestRazorpayKey() {
  return RAZORPAY_KEY_ID.startsWith("rzp_test_") || RAZORPAY_KEY_SECRET.startsWith("rzp_test_");
}

const MIDNIGHT_FEE = 300;

function readLocalSecret(name) {
  try {
    const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, "razorpay-config.json"), "utf8"));
    return String(cfg[name] || "");
  } catch {
    return "";
  }
}

function readUpiConfig() {
  try {
    const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, "upi-config.json"), "utf8"));
    return {
      upiId: String(cfg["upi-id"] || "").trim(),
      payeeName: String(cfg["payee-name"] || "Giftora").trim(),
      qrImage: String(cfg["qr-image"] || "").trim(),
    };
  } catch {
    return { upiId: "", payeeName: "Giftora", qrImage: "" };
  }
}

const MAX_BODY = 6 * 1024 * 1024;
const BODY_TIMEOUT_MS = 30 * 1000;
const SESSION_TTL_MS = 24 * 60 * 60 * 1000;
const LOGIN_MAX_FAILS = 10;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;

/* ---------- Rate limiting ---------- */
const RATE_WINDOW_MS = 60 * 1000;
const RATE_LIMITS = {
  api: { limit: 150, window: RATE_WINDOW_MS },
  post: { limit: 50, window: RATE_WINDOW_MS },
  track: { limit: 120, window: RATE_WINDOW_MS },
  admin: { limit: 90, window: RATE_WINDOW_MS },
  login: { limit: 20, window: RATE_WINDOW_MS },
  // Fake/automated checkout submissions were inflating GA4 purchase events.
  // Keeps legit retries working while capping order spam per IP.
  order: { limit: 10, window: 10 * 60 * 1000 },
};
const rateBuckets = new Map();

function rateLimit(key, limit, windowMs) {
  const now = Date.now();
  const b = rateBuckets.get(key);
  if (!b || now - b.start >= windowMs) {
    if (rateBuckets.size > 5000) {
      for (const [k, v] of rateBuckets) {
        if (now - v.start >= windowMs) rateBuckets.delete(k);
      }
    }
    rateBuckets.set(key, { start: now, count: 1 });
    return true;
  }
  b.count += 1;
  return b.count <= limit;
}

/* ---------- Security headers ---------- */
const SECURITY_HEADERS = {
  "Content-Security-Policy":
    "default-src 'self'; " +
    "script-src 'self' https://checkout.razorpay.com https://www.googletagmanager.com https://www.google-analytics.com; " +
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; " +
    "font-src 'self' data: https://fonts.gstatic.com; " +
    "img-src 'self' data: blob: https:; " +
    "connect-src 'self' https://api.razorpay.com https://checkout.razorpay.com https://www.googletagmanager.com https://www.google-analytics.com https://*.google-analytics.com https://www.merchant-center-analytics.goog; " +
    "frame-src 'self' https://checkout.razorpay.com https://api.razorpay.com; " +
    "object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "SAMEORIGIN",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-XSS-Protection": "0",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=()",
};

function applySecurityHeaders(res, req) {
  for (const [k, v] of Object.entries(SECURITY_HEADERS)) {
    res.setHeader(k, v);
  }
  const proto = String(req.headers["x-forwarded-proto"] || "").toLowerCase();
  if (req.socket.encrypted || proto === "https") {
    res.setHeader("Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload");
  }
}

/* ---------- Image signature validation ---------- */
function sniffImageExt(buffer) {
  if (!buffer || buffer.length < 12) return "";
  if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47 && buffer[4] === 0x0d && buffer[5] === 0x0a && buffer[6] === 0x1a && buffer[7] === 0x0a) return ".png";
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return ".jpg";
  if (buffer[0] === 0x47 && buffer[1] === 0x49 && buffer[2] === 0x46 && buffer[3] === 0x38) return ".gif";
  if (buffer[0] === 0x52 && buffer[1] === 0x49 && buffer[2] === 0x46 && buffer[3] === 0x46 && buffer[8] === 0x57 && buffer[9] === 0x45 && buffer[10] === 0x42 && buffer[11] === 0x50) return ".webp";
  return "";
}

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

/* Lowercase -> actual filename index of root-level .html pages (for case-fixing redirects) */
const ROOT_HTML_FILES = new Map();
for (const f of fs.readdirSync(ROOT)) {
  if (f.toLowerCase().endsWith(".html")) ROOT_HTML_FILES.set(f.toLowerCase(), f);
}

const ALLOWED_IMAGE_EXT = [".png", ".jpg", ".jpeg", ".gif", ".webp"];

const sessions = new Map();
const loginFails = new Map();

/* "Today" for a India-based store. toISOString() is UTC, which between 00:00
   and 05:30 IST is still yesterday — that made coupons expire 5.5h early,
   open 5.5h late, and zeroed out "active today" for the first 5.5 hours of
   every IST day. Sessions store local time, so compare against IST. */
function istDate(d) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d || new Date());
}

/* Order/enquiry ids embed local server time at 1-second resolution, so two
   orders in the same second produced the same id AND the same _file — and
   db.updateOrder resolves by _file, so marking one order "Shipped" patched the
   other. Format in IST (matching how the store reads its own dates) and append
   a short random suffix so ids stay unique within a second. */
let orderSeq = 0;
function timestamp() {
  const p = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false,
  }).formatToParts(new Date()).reduce((a, x) => (a[x.type] = x.value, a), {});
  const rand = Math.random().toString(36).slice(2, 6);
  orderSeq = (orderSeq + 1) % 1296;
  return (
    p.year + "-" + p.month + "-" + p.day +
    "_" + p.hour + "-" + p.minute + "-" + p.second +
    "-" + rand + orderSeq.toString(36)
  );
}

/* Resolve the real client IP for rate limiting and login lockout.
   X-Forwarded-For is attacker-controlled unless the request actually arrived
   through a proxy we trust, and nginx here uses $proxy_add_x_forwarded_for
   (which appends), so the left-most entry is whatever the caller sent. Reading
   element [0] unconditionally let anyone rotate a header per request and
   bypass every limiter, including the admin brute-force lockout.

   So: only honour the header when the immediate peer is a trusted proxy, then
   walk the chain right-to-left and return the first address that is not
   itself a trusted proxy. */
function isTrustedProxy(addr) {
  if (!addr) return false;
  let a = String(addr).trim().toLowerCase();
  // Node reports IPv4 peers as ::ffff:127.0.0.1
  if (a.startsWith("::ffff:")) a = a.slice(7);
  if (a === "::1" || a === "127.0.0.1" || a.startsWith("127.")) return true;
  // RFC1918
  if (/^10\./.test(a) || /^192\.168\./.test(a) || /^172\.(1[6-9]|2\d|3[01])\./.test(a)) return true;
  // IPv6 unique-local (fc00::/7)
  if (/^f[cd][0-9a-f]{2}:/.test(a)) return true;
  return false;
}

function clientIp(req) {
  const peer = req.socket.remoteAddress || "";
  if (isTrustedProxy(peer)) {
    const chain = String(req.headers["x-forwarded-for"] || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    for (let i = chain.length - 1; i >= 0; i--) {
      if (!isTrustedProxy(chain[i])) return chain[i];
    }
  }
  return peer || "unknown";
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    let over = false;
    const timer = setTimeout(() => {
      if (over) return;
      over = true;
      req.destroy();
      reject(new Error("Body timeout"));
    }, BODY_TIMEOUT_MS);
    req.on("data", (c) => {
      raw += c;
      if (raw.length > MAX_BODY) {
        over = true;
        clearTimeout(timer);
        reject(new Error("Body too large"));
        req.destroy();
      }
    });
    req.on("end", () => { if (!over) { clearTimeout(timer); resolve(raw); } });
    req.on("error", (e) => { clearTimeout(timer); reject(e); });
  });
}

function sendJson(res, status, payload) {
  const raw = JSON.stringify(payload);
  const acceptEncoding = (res.req && res.req.headers && res.req.headers["accept-encoding"]) || "";
  const useGzip = acceptEncoding.includes("gzip") && raw.length > 512;
  if (useGzip) {
    res.writeHead(status, {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Encoding": "gzip",
      "Vary": "Accept-Encoding",
    });
    zlib.gzip(Buffer.from(raw, "utf8"), (err, compressed) => {
      if (err) return res.end(raw);
      res.end(compressed);
    });
    return;
  }
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(raw);
}

/* Client-input rejection: expected 4xx, not a server fault. */
function expectedError(message) {
  const err = new Error(message);
  err.expected = true;
  return err;
}

function badRequest(res, e, fallbackMsg) {
  if (e && e.message === "Body too large") {
    return sendJson(res, 413, { success: false, message: "Request too large." });
  }
  return sendJson(res, 400, { success: false, message: fallbackMsg || "Invalid request." });
}

function adminConfigSource() {
  return process.env.ADMIN_USER && process.env.ADMIN_PASS ? "ADMIN_USER/ADMIN_PASS environment variables" : "admin-config.json";
}

function readAdminConfig() {
  if (process.env.ADMIN_USER && process.env.ADMIN_PASS) {
    return { username: process.env.ADMIN_USER, password: process.env.ADMIN_PASS };
  }
  try {
    return JSON.parse(fs.readFileSync(ADMIN_CONFIG, "utf8"));
  } catch {
    const generated = {
      username: "admin",
      password: crypto.randomBytes(9).toString("hex"),
    };
    try {
      fs.writeFileSync(ADMIN_CONFIG, JSON.stringify(generated, null, 2), "utf8");
      console.warn("[ADMIN] No ADMIN_USER/ADMIN_PASS env vars and no admin-config.json found.");
      console.warn("[ADMIN] Generated admin credentials: " + generated.username + " / " + generated.password);
      console.warn("[ADMIN] Set ADMIN_USER and ADMIN_PASS env vars (Render dashboard) to lock in your own credentials.");
    } catch (e) {
      console.warn("[ADMIN] Could not persist generated admin config (" + e.message + "). Login disabled until env vars are set.");
      return null;
    }
    return generated;
  }
}

function requireAuth(req, res) {
  const header = req.headers["authorization"] || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  const created = sessions.get(token);
  if (!token || !created || Date.now() - created > SESSION_TTL_MS) {
    sessions.delete(token);
    sendJson(res, 401, { success: false, message: "Unauthorized. Please log in." });
    return null;
  }
  sessions.set(token, Date.now());
  return token;
}

const CACHE_EXTENSIONS = {
  ".html": "no-cache",
  ".js": "public, max-age=2592000, must-revalidate",
  ".css": "public, max-age=2592000, must-revalidate",
  ".json": "no-cache, must-revalidate",
  ".txt": "no-cache, must-revalidate",
  ".xml": "no-cache, must-revalidate",
  ".svg": "public, max-age=31536000, immutable",
  ".png": "public, max-age=31536000, immutable",
  ".jpg": "public, max-age=31536000, immutable",
  ".jpeg": "public, max-age=31536000, immutable",
  ".gif": "public, max-age=31536000, immutable",
  ".webp": "public, max-age=31536000, immutable",
  ".ico": "public, max-age=31536000, immutable",
  ".woff": "public, max-age=31536000, immutable",
  ".woff2": "public, max-age=31536000, immutable",
};

function cacheControlFor(filePath, cacheControl, hasVersion) {
  const ext = path.extname(filePath).toLowerCase();
  if ((ext === ".js" || ext === ".css") && hasVersion) {
    return "public, max-age=31536000, immutable";
  }
  return cacheControl;
}

/* ------------------------------------------------------------------
 * Render-blocking / cache-lifetime fixes for static HTML responses:
 *  - inline the shared stylesheets (no render-blocking CSS fetch),
 *  - drop redundant <link rel="preload" href="...css" as="style">,
 *  - auto-version every external <script> and script preload with the
 *    file's mtime so the server can serve it immutable while still
 *    cache-busting automatically when the file changes on disk.
 * ------------------------------------------------------------------ */
const INLINE_STYLESHEETS = (() => {
  const map = {};
  for (const name of ["style.min.css", "fonts.css"]) {
    try {
      /* Strip a leading BOM. Inlined verbatim, a BOM becomes part of the first
         selector ("\uFEFF:root"), so that rule matches nothing and every custom
         property the stylesheet defines silently falls back to its initial
         value -- which is how the whole :root block was being dropped. */
      map["css/" + name] = fs.readFileSync(path.join(ROOT, "css", name), "utf8").replace(/^\uFEFF/, "");
    } catch (e) {
      console.error("Could not read css/" + name + ":", e.message);
    }
  }
  return map;
})();

const FONT_PRELOADS =
  '\t<link rel="preload" href="../fonts/fraunces-latin.woff2" as="font" type="font/woff2" crossorigin>\n' +
  '\t<link rel="preload" href="../fonts/poppins-latin-400.woff2" as="font" type="font/woff2" crossorigin>\n' +
  '\t<link rel="preload" href="../fonts/poppins-latin-500.woff2" as="font" type="font/woff2" crossorigin>\n' +
  '\t<link rel="preload" href="../fonts/poppins-latin-600.woff2" as="font" type="font/woff2" crossorigin>\n' +
  '\t<link rel="preload" href="../fonts/poppins-latin-700.woff2" as="font" type="font/woff2" crossorigin>\n' +
  '\t<link rel="preload" href="../fonts/dancing-script-latin.woff2" as="font" type="font/woff2" crossorigin>';

function statMtimeMs(file) {
  try {
    return String(Math.floor(fs.statSync(file).mtimeMs));
  } catch (e) {
    return null;
  }
}

function extractAttr(attrs, name) {
  const m = attrs.match(new RegExp("\\b" + name + "\\s*=\\s*([\"'])([^\"']+)\\1", "i"));
  return m ? m[2] : "";
}

function optimizeStaticHtml(html, fileDir) {
  html = html.replace(/<link\b[^>]*\brel=["']preload["'][^>]*\bas=["']style["'][^>]*>/gi, "");
  html = html.replace(/<link\b[^>]*\brel=["']preconnect["'][^>]*\bhref=["'][^"']*fonts\.(googleapis|gstatic)\.com["'][^>]*>/gi, "");

  html = html.replace(/<link\b([^>]*\brel=["']stylesheet["'][^>]*)>/gi, (match, attrs) => {
    const href = extractAttr(attrs, "href");
    if (!href) return match;
    if (href.toLowerCase().includes("fonts.googleapis.com")) {
      const fontsCss = INLINE_STYLESHEETS["css/fonts.css"];
      if (fontsCss == null) return match;
      return FONT_PRELOADS + '\t<style data-inline-css="fontscss">' + fontsCss + "</style>";
    }
    const resolved = path.resolve(fileDir, href.split("?")[0]);
    if (!resolved.toLowerCase().startsWith(ROOT.toLowerCase())) return match;
    const css = INLINE_STYLESHEETS[path.relative(ROOT, resolved).replace(/\\/g, "/")];
    if (css == null) return match;
    return '<style data-inline-css="' + path.basename(resolved).replace(/[^a-z0-9]+/gi, "") + '">' + css + "</style>";
  });

  const versionScript = (match, presrc, quote, src, _closingQuote, closers) => {
    const clean = src.split("?")[0];
    if (!clean.toLowerCase().endsWith(".js")) return match;
    const resolved = path.resolve(fileDir, clean);
    if (!resolved.toLowerCase().startsWith(ROOT.toLowerCase())) return match;
    const v = statMtimeMs(resolved);
    if (v == null) return match;
    return "<script" + presrc + quote + clean + "?v=" + v + quote + closers + ">";
  };
  html = html.replace(/<script\b([^>]*\bsrc\s*=\s*)(["'])([^"']+)(\2)([^>]*)>/gi, versionScript);

  html = html.replace(/<link\b([^>]*\brel=["']preload["'][^>]*\bas=["']script["'][^>]*)>/gi, (match, attrs) => {
    const href = extractAttr(attrs, "href");
    if (href && href.split("?")[0].toLowerCase().endsWith(".js")) {
      const resolved = path.resolve(fileDir, href.split("?")[0]);
      if (resolved.toLowerCase().startsWith(ROOT.toLowerCase())) {
        const v = statMtimeMs(resolved);
        if (v != null) return "<link " + attrs.replace(href, href.split("?")[0] + "?v=" + v) + ">";
      }
    }
    return match;
  });

  return html;
}

function sendHtmlBody(res, html, status, cacheControl, useGzip) {
  const buf = Buffer.from(html, "utf8");
  const headers = { "Content-Type": "text/html; charset=utf-8", "Cache-Control": cacheControl };
  if (useGzip && buf.length > 512) {
    res.writeHead(status, Object.assign({}, headers, { "Content-Encoding": "gzip", "Vary": "Accept-Encoding" }));
    return zlib.gzip(buf, (err, compressed) => {
      if (err) {
        res.writeHead(status, headers);
        return res.end(buf);
      }
      res.end(compressed);
    });
  }
  res.writeHead(status, headers);
  return res.end(buf);
}

const server = http.createServer(async (req, res) => {
  try {
    await handleRequest(req, res);
  } catch (e) {
    console.error("Unhandled request error:", e && e.stack ? e.stack : e);
    if (!res.headersSent) {
      return sendJson(res, 500, { success: false, message: "Server error. Please try again." });
    }
    try { res.end(); } catch {}
  }
});

async function handleRequest(req, res) {
  const method = req.method;
  /* A request-target starting with "//" (e.g. "///index.html") is parsed by
     WHATWG URL as an authority, so its path collapses to "/" and the URL gets
     served as a 200 duplicate of the homepage. Collapse the extra leading
     slashes and 301 to the canonical single-slash path instead. */
  const rawPath = (req.url || "/").split("?")[0];
  /* Browsers and chat apps treat "\" as "/" too; WHATWG URL also does, which
     turns "/\index.html" into the authority "index.html" and serves a 200
     homepage duplicate. Normalize before parsing so it 301s like //index.html. */
  const slashPath = rawPath.replace(/\\/g, "/");
  if ((method === "GET" || method === "HEAD") && (slashPath !== rawPath || /^\/{2,}/.test(slashPath))) {
    const collapsed = slashPath
      .replace(/^\/{2,}/, "/")
      .replace(/^\/index\.html$/i, "/");
    const search = req.url.slice(rawPath.length);
    res.writeHead(301, { Location: SITE_URL + collapsed + search, "Cache-Control": "public, max-age=86400" });
    return res.end();
  }
  const url = new URL((req.url || "/").replace(/\\/g, "/").replace(/^\/{2,}/, "/"), "http://localhost");
  const ip = clientIp(req);

  if (method === "GET" || method === "HEAD") {
    const host = (req.headers.host || "").toLowerCase().split(":")[0];
    const isLoopback = !host || host === "localhost" || host === "127.0.0.1" || host === "::1";
    if (!isLoopback && host !== SITE_HOST) {
      const dest = SITE_URL + url.pathname + (url.search || "");
      res.writeHead(301, { Location: dest, "Cache-Control": "public, max-age=86400" });
      return res.end();
    }
  }

  applySecurityHeaders(res, req);

  if (!["GET", "HEAD", "POST", "PUT", "DELETE"].includes(method)) {
    return sendJson(res, 405, { success: false, message: "Method not allowed." });
  }

  if (url.pathname.startsWith("/api/")) {
    let allowed = true;
    if (url.pathname === "/api/order") allowed = rateLimit("order:" + ip, RATE_LIMITS.order.limit, RATE_LIMITS.order.window);
    else if (url.pathname === "/api/track") allowed = rateLimit("track:" + ip, RATE_LIMITS.track.limit, RATE_LIMITS.track.window);
    else if (url.pathname === "/api/admin/login") allowed = rateLimit("login:" + ip, RATE_LIMITS.login.limit, RATE_LIMITS.login.window);
    else if (url.pathname.startsWith("/api/admin")) allowed = rateLimit("admin:" + ip, RATE_LIMITS.admin.limit, RATE_LIMITS.admin.window);
    else if (method === "POST" || method === "PUT") allowed = rateLimit("post:" + ip, RATE_LIMITS.post.limit, RATE_LIMITS.post.window);
    else allowed = rateLimit("api:" + ip, RATE_LIMITS.api.limit, RATE_LIMITS.api.window);
    if (!allowed) return sendJson(res, 429, { success: false, message: "Too many requests. Please try again later." });
  }

  /* ---------- Public POST endpoints ---------- */
  if (method === "POST") {
    if (url.pathname === "/api/order") {
      try {
        const data = JSON.parse(await readBody(req));
        const result = await placeOrder(data);
        return sendJson(res, 200, result);
      } catch (e) {
        console.error("Order error:", e.message);
        const msg = e && e.message && e.message.startsWith("ORDER:") ? e.message.slice(6) : "Could not save your order.";
        return sendJson(res, 400, { success: false, message: msg });
      }
    }

    if (url.pathname === "/api/payment/order") {
      try {
        const data = JSON.parse(await readBody(req));
        const result = await createRazorpayOrder(data);
        return sendJson(res, 200, result);
      } catch (e) {
        console.error("Payment order error:", e.message);
        if (e && e.status === 401) {
          return sendJson(res, 401, { success: false, message: "Payment gateway authentication failed. Check Razorpay keys." });
        }
        return badRequest(res, e, e && e.message ? e.message : "Could not start payment.");
      }
    }

    if (url.pathname === "/api/verify-payment") {
      try {
        const data = JSON.parse(await readBody(req));
        const result = await verifyRazorpayPayment(
          data.razorpay_order_id || data.orderId,
          data.razorpay_payment_id || data.paymentId,
          data.razorpay_signature || data.signature,
          data.amount
        );
        return sendJson(res, 200, { success: true, ...result });
      } catch (e) {
        console.error("Verify payment error:", e.message);
        if (e && e.status === 401) {
          return sendJson(res, 401, { success: false, message: "Payment gateway authentication failed. Check Razorpay keys." });
        }
        return sendJson(res, 400, { success: false, message: e && e.message ? e.message : "Payment verification failed." });
      }
    }

    if (url.pathname === "/api/enquiry") {
      try {
        const data = JSON.parse(await readBody(req));
        data.name = String(data.name || "").trim().slice(0, 100);
        data.email = String(data.email || "").trim().slice(0, 150);
        data.message = String(data.message || "").trim().slice(0, 3000);
        if (!data.name || !data.email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(data.email) || !data.message) {
          return sendJson(res, 400, { success: false, message: "Please provide your name, email and message." });
        }
        await db.addEnquiry({ ...data, _file: "enquiry_" + timestamp(), date: new Date().toISOString() });
        sendEnquiryEmail(data);
        return sendJson(res, 200, { success: true });
      } catch (e) {
        console.error("Enquiry error:", e.message);
        return badRequest(res, e, "Could not save your message.");
      }
    }

    if (url.pathname === "/api/newsletter" && req.method === "POST") {
      try {
        const data = JSON.parse(await readBody(req));
        const result = await db.addSubscriber({
          email: data.email,
          name: data.name,
          source: data.source,
        });
        return sendJson(res, 200, { success: true, exists: result.exists });
      } catch (e) {
        if (e.code === "INVALID_EMAIL") {
          return sendJson(res, 400, { success: false, message: "Please provide a valid email address." });
        }
        console.error("Newsletter error:", e.message);
        return badRequest(res, e, "Could not subscribe you right now.");
      }
    }

    if (url.pathname === "/api/vendor") {
      try {
        const data = JSON.parse(await readBody(req));
        data.businessName = String(data.businessName || "").trim().slice(0, 100);
        data.contactName = String(data.contactName || "").trim().slice(0, 100);
        data.email = String(data.email || "").trim().slice(0, 150);
        data.phone = String(data.phone || "").trim().slice(0, 20);
        if (!data.businessName || !data.contactName || !data.email || !data.phone) {
          return sendJson(res, 400, { success: false, message: "Please fill in all required fields." });
        }
        await db.addVendor({ ...data, _file: "vendor_" + timestamp(), date: new Date().toISOString() });
        sendVendorEmail(data);
        return sendJson(res, 200, { success: true });
      } catch (e) {
        console.error("Vendor error:", e.message);
        return badRequest(res, e, "Could not save your application.");
      }
    }

    /* ---------- Coupon validation (checkout) ---------- */
    if (url.pathname === "/api/coupon/validate") {
      try {
        const raw = await readBody(req);
        let data = {};
        if (raw && raw.trim()) {
          try {
            data = JSON.parse(raw);
          } catch {
            return badRequest(res, null, "Invalid request body.");
          }
        }
        const code = String(data.code || "").trim().toUpperCase();
        if (!code) throw expectedError("Please enter a coupon code.");
        data.coupon = code;
        const cart = await computeCart(data, "");
        if (!cart.coupon) throw expectedError("Invalid coupon code.");
        const label =
          cart.coupon.type === "fixed"
            ? "Rs." + cart.couponDiscount.toLocaleString("en-IN") + " off"
            : cart.coupon.value + "% off";
        return sendJson(res, 200, {
          success: true,
          code: cart.coupon.code,
          type: cart.coupon.type,
          value: cart.coupon.value,
          discount: cart.couponDiscount,
          label,
        });
      } catch (e) {
        const msg = (e && e.message) || "Invalid coupon code.";
        if (e && e.expected) {
          console.log("Coupon validate rejected:", msg);
          return sendJson(res, 200, { success: false, message: msg });
        }
        console.error("Coupon validate error:", msg);
        return badRequest(res, e, msg);
      }
    }

    /* ---------- Admin coupon creation ---------- */
    if (url.pathname === "/api/admin/coupons") {
      const auth = requireAuth(req, res);
      if (!auth) return;
      try {
        const body = JSON.parse(await readBody(req));
        const created = await createCoupons(body);
        return sendJson(res, 200, { success: true, coupons: created });
      } catch (e) {
        console.error("Coupon create error:", e.message);
        return badRequest(res, e, e.message || "Could not create coupons.");
      }
    }

    /* ---------- Public tracking (visitor analytics) ---------- */
    if (url.pathname === "/api/track") {
      try {
        const body = JSON.parse(await readBody(req));
        const rawIp = clientIp(req) || "0.0.0.0";
        const ipHash = crypto.createHash("sha256").update(rawIp + "|giftora_track").digest("hex").slice(0, 16);
        const country =
          req.headers["cf-ipcountry"] || req.headers["x-country"] || req.headers["x-geo-country"] || "";
        const meta = { ...(body.meta || {}), country, ipHash };
        await db.addVisitorBatch(body.vid, meta, body.events, new Date().toISOString());
        return sendJson(res, 200, { success: true });
      } catch (e) {
        console.error("Track error:", e.message);
        return sendJson(res, 400, { success: false, message: "Invalid tracking payload." });
      }
    }

    /* ---------- Admin auth ---------- */
    if (url.pathname === "/api/admin/login") {
      const ip = clientIp(req);
      let fail = loginFails.get(ip);
      if (fail && Date.now() - fail.first >= LOGIN_WINDOW_MS) {
        loginFails.delete(ip);
        fail = null;
      }
      if (fail && fail.count >= LOGIN_MAX_FAILS) {
        return sendJson(res, 429, { success: false, message: "Too many failed attempts. Try again in 15 minutes." });
      }
      try {
        const { username, password } = JSON.parse(await readBody(req));
        const cfg = readAdminConfig();
        if (!cfg) {
          return sendJson(res, 500, { success: false, message: "Admin not configured. Set ADMIN_USER and ADMIN_PASS environment variables." });
        }
        if (username === cfg.username && password === cfg.password) {
          loginFails.delete(ip);
          const token = crypto.randomBytes(24).toString("hex");
          sessions.set(token, Date.now());
          return sendJson(res, 200, { success: true, token });
        }
        console.warn("[ADMIN] Failed login attempt from " + ip);
        if (fail) {
          fail.count += 1;
        } else {
          loginFails.set(ip, { count: 1, first: Date.now() });
        }
        return sendJson(res, 401, { success: false, message: "Invalid username or password." });
      } catch (e) {
        console.error("[ADMIN] Login error:", e && e.message);
        if (e && e.message === "Body too large") {
          return sendJson(res, 413, { success: false, message: "Request too large." });
        }
        if (e && e.message === "Body timeout") {
          return sendJson(res, 408, { success: false, message: "Request timed out. Please try again." });
        }
        return sendJson(res, 400, { success: false, message: "Invalid request." });
      }
    }

    if (url.pathname === "/api/admin/logout") {
      const header = req.headers["authorization"] || "";
      const token = header.startsWith("Bearer ") ? header.slice(7) : "";
      sessions.delete(token);
      return sendJson(res, 200, { success: true });
    }

    if (url.pathname === "/api/admin/upload") {
      const auth = requireAuth(req, res);
      if (!auth) return;
      try {
        const { name, data } = JSON.parse(await readBody(req));
        const ext = path.extname(name || "").toLowerCase();
        if (!ALLOWED_IMAGE_EXT.includes(ext)) {
          return sendJson(res, 400, { success: false, message: "Only images (png, jpg, jpeg, gif, webp) are allowed." });
        }
        const buffer = Buffer.from(data, "base64");
        if (buffer.length === 0 || buffer.length > 5 * 1024 * 1024) {
          return sendJson(res, 400, { success: false, message: "Image must be between 1 byte and 5 MB." });
        }
        const sniffed = sniffImageExt(buffer);
        if (!sniffed) {
          return sendJson(res, 400, { success: false, message: "File content does not look like an image." });
        }
        const file = "img_" + timestamp().replace(/[^0-9]/g, "_") + crypto.randomBytes(3).toString("hex") + sniffed;
        fs.mkdirSync(UPLOADS_DIR, { recursive: true });
        fs.writeFileSync(path.join(UPLOADS_DIR, file), buffer);
        await db.saveUpload(file, buffer).catch(() => {});
        return sendJson(res, 200, { success: true, url: "/uploads/" + file });
      } catch (e) {
        console.error("Upload error:", e.message);
        return sendJson(res, 400, { success: false, message: "Could not upload image." });
      }
    }

    if (url.pathname === "/api/admin/products/restore") {
      const auth = requireAuth(req, res);
      if (!auth) return;
      try {
        const { index } = JSON.parse(await readBody(req));
        const ok = await db.restoreProducts(index);
        return sendJson(res, ok ? 200 : 400, {
          success: ok,
          message: ok ? "Product catalog restored from backup." : "Backup not found.",
        });
      } catch (e) {
        return sendJson(res, 400, { success: false, message: "Could not restore products." });
      }
    }

    return sendJson(res, 404, { success: false, message: "Not found." });
  }

  /* ---------- Public GET endpoints ---------- */

  if (method === "GET" && url.pathname === "/api/products") {
    try {
      return sendJson(res, 200, { success: true, products: await db.getProducts() });
    } catch (e) {
      console.error("Products API error:", e.message);
      return sendJson(res, 503, { success: false, message: "Temporarily unavailable. Please retry." });
    }
  }

  if (method === "GET" && url.pathname === "/api/festival") {
    try {
      return sendJson(res, 200, { success: true, festival: await db.getFestival() });
    } catch (e) {
      console.error("Festival API error:", e.message);
      return sendJson(res, 503, { success: false, message: "Temporarily unavailable. Please retry." });
    }
  }

  if (method === "GET" && url.pathname === "/api/banners") {
    try {
      const all = await db.getBanners();
      const active = (Array.isArray(all) ? all : [])
        .filter((b) => b && b.active)
        .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
      return sendJson(res, 200, { success: true, banners: active });
    } catch (e) {
      console.error("Banners API error:", e.message);
      return sendJson(res, 503, { success: false, message: "Temporarily unavailable. Please retry." });
    }
  }

  if (method === "GET" && url.pathname === "/api/pincode-check") {
    try {
      const pc = String(url.searchParams.get("pincode") || "").trim();
      if (!/^\d{6}$/.test(pc)) {
        return sendJson(res, 400, { success: false, message: "Enter a valid 6-digit pincode." });
      }
      const list = db.getPincodes ? await db.getPincodes() : [];
      if (!Array.isArray(list) || list.length === 0) {
        return sendJson(res, 200, {
          success: true,
          available: false,
          message: "Delivery availability is being updated. Please call or WhatsApp us to confirm.",
        });
      }
      const match = list.find(
        (r) => r && pc >= r.start && pc <= r.end
      );
      if (match) {
        return sendJson(res, 200, {
          success: true,
          available: true,
          city: match.city,
          slug: match.slug,
          slaText: match.slaText || "within 48 hours",
          message: match.slaText
            ? `We deliver to ${match.city} — your gift arrives ${match.slaText}.`
            : `Great news — we deliver to ${match.city}!`,
        });
      }
      return sendJson(res, 200, {
        success: true,
        available: false,
        message: "Sorry, we don't deliver to this pincode yet. Call or WhatsApp us — we may still be able to arrange it.",
      });
    } catch (e) {
      console.error("Pincode check error:", e.message);
      return sendJson(res, 503, { success: false, message: "Temporarily unavailable. Please retry." });
    }
  }

  if (method === "GET" && url.pathname === "/api/payment/config") {
    return sendJson(res, 200, {
      success: true,
      enabled: !!(RAZORPAY_KEY_ID && RAZORPAY_KEY_SECRET),
      key: RAZORPAY_KEY_ID || "",
      name: "Giftora",
    });
  }

  if (method === "GET" && url.pathname === "/api/upi/config") {
    const upi = readUpiConfig();
    return sendJson(res, 200, {
      success: true,
      enabled: !!upi.upiId,
      upiId: upi.upiId,
      payeeName: upi.payeeName,
      qrImage: upi.qrImage,
    });
  }

  /* ---------- Admin GET/PUT endpoints ---------- */
  if (url.pathname.startsWith("/api/admin")) {
    const auth = requireAuth(req, res);
    if (!auth) return;

    if (url.pathname === "/api/admin/products" && method === "GET") {
      return sendJson(res, 200, { success: true, products: await db.getProducts() });
    }

    if (url.pathname === "/api/admin/products" && method === "PUT") {
      try {
        const { products } = JSON.parse(await readBody(req));
        if (!Array.isArray(products)) throw new Error("bad payload");
        if (products.length === 0) {
          return sendJson(res, 400, {
            success: false,
            message: "Refusing to save an empty product list. Restore from backups instead.",
          });
        }
        await db.saveProducts(products);
        regenerateProductsJs(products);
        productsJsSynced = true;
        return sendJson(res, 200, { success: true });
      } catch (e) {
        return sendJson(res, 400, { success: false, message: "Could not save products." });
      }
    }

    if (url.pathname === "/api/admin/products/history" && method === "GET") {
      return sendJson(res, 200, { success: true, history: await db.getProductsHistory() });
    }

    if (url.pathname === "/api/admin/festival" && method === "GET") {
      return sendJson(res, 200, { success: true, festival: await db.getFestival() });
    }

    if (url.pathname === "/api/admin/festival" && method === "PUT") {
      try {
        const { festival } = JSON.parse(await readBody(req));
        if (!festival || typeof festival !== "object") throw new Error("bad payload");
        await db.saveFestival(festival);
        return sendJson(res, 200, { success: true });
      } catch (e) {
        return sendJson(res, 400, { success: false, message: "Could not save festival offer." });
      }
    }

    if (url.pathname === "/api/admin/banners" && method === "GET") {
      return sendJson(res, 200, { success: true, banners: (await db.getBanners()) || [] });
    }

    if (url.pathname === "/api/admin/banners" && method === "PUT") {
      try {
        const { banners } = JSON.parse(await readBody(req));
        if (!Array.isArray(banners)) throw new Error("bad payload");
        await db.saveBanners(banners);
        return sendJson(res, 200, { success: true, banners });
      } catch (e) {
        return sendJson(res, 400, { success: false, message: "Could not save banners." });
      }
    }

    if (url.pathname === "/api/admin/pincodes" && method === "GET") {
      return sendJson(res, 200, { success: true, pincodes: (await db.getPincodes()) || [] });
    }

    if (url.pathname === "/api/admin/pincodes" && method === "PUT") {
      try {
        const { pincodes } = JSON.parse(await readBody(req));
        if (!Array.isArray(pincodes)) throw new Error("bad payload");
        await db.savePincodes(pincodes);
        return sendJson(res, 200, { success: true, pincodes });
      } catch (e) {
        return sendJson(res, 400, { success: false, message: "Could not save pincode data." });
      }
    }

    if (url.pathname === "/api/admin/upi" && method === "GET") {
      return sendJson(res, 200, { success: true, upi: readUpiConfig() });
    }

    if (url.pathname === "/api/admin/upi" && method === "PUT") {
      try {
        const { upi } = JSON.parse(await readBody(req));
        const current = readUpiConfig();
        const pick = (key, fallback) => (upi && upi[key] !== undefined ? String(upi[key]).trim() : fallback);
        const merged = {
          upiId: pick("upiId", current.upiId),
          payeeName: pick("payeeName", current.payeeName || "Giftora"),
          qrImage: pick("qrImage", current.qrImage),
        };
        fs.writeFileSync(
          path.join(ROOT, "upi-config.json"),
          JSON.stringify({
            "upi-id": merged.upiId,
            "payee-name": merged.payeeName,
            "qr-image": merged.qrImage,
          }, null, 2),
          "utf8"
        );
        return sendJson(res, 200, { success: true });
      } catch (e) {
        return sendJson(res, 400, { success: false, message: "Could not save UPI settings." });
      }
    }

    if (url.pathname === "/api/admin/orders" && method === "GET") {
      return sendJson(res, 200, { success: true, orders: await db.getOrders() });
    }

    if (url.pathname === "/api/admin/orders" && method === "PUT") {
      try {
        const { file, status, paid } = JSON.parse(await readBody(req));
        const patch = {};
        if (status) patch.status = String(status).slice(0, 20);
        if (typeof paid === "boolean") {
          patch.paid = paid;
          patch.paymentStatus = paid ? "Paid" : "Pending";
        }
        await db.updateOrder(file, patch);
        return sendJson(res, 200, { success: true });
      } catch (e) {
        return sendJson(res, 400, { success: false, message: "Could not update order." });
      }
    }

    if (url.pathname === "/api/admin/enquiries" && method === "GET") {
      return sendJson(res, 200, { success: true, enquiries: await db.getEnquiries() });
    }

    if (url.pathname === "/api/admin/vendors" && method === "GET") {
      return sendJson(res, 200, { success: true, vendors: await db.getVendors() });
    }

    if (url.pathname === "/api/admin/coupons" && method === "GET") {
      return sendJson(res, 200, { success: true, coupons: await db.getCoupons() });
    }

    if (url.pathname === "/api/admin/coupons" && method === "PUT") {
      try {
        const { code, patch } = JSON.parse(await readBody(req));
        if (!code || !patch || typeof patch !== "object") throw new Error("bad payload");
        const coupons = await db.getCoupons();
        const i = coupons.findIndex((c) => c.code === String(code).toUpperCase());
        if (i < 0) return sendJson(res, 404, { success: false, message: "Coupon not found." });
        const clean = {};
        if (typeof patch.active === "boolean") clean.active = patch.active;
        if (patch.value !== undefined) clean.value = Math.max(0, Number(patch.value) || 0);
        if (patch.usageLimit !== undefined) clean.usageLimit = Math.max(0, parseInt(patch.usageLimit, 10) || 0);
        if (patch.minOrder !== undefined) clean.minOrder = Math.max(0, Number(patch.minOrder) || 0);
        if (patch.maxDiscount !== undefined) clean.maxDiscount = Math.max(0, Number(patch.maxDiscount) || 0);
        if (patch.validFrom !== undefined) clean.validFrom = String(patch.validFrom || "").slice(0, 10);
        if (patch.validUntil !== undefined) clean.validUntil = String(patch.validUntil || "").slice(0, 10);
        coupons[i] = { ...coupons[i], ...clean };
        await db.saveCoupons(coupons);
        return sendJson(res, 200, { success: true });
      } catch (e) {
        return sendJson(res, 400, { success: false, message: "Could not update coupon." });
      }
    }

    if (url.pathname === "/api/admin/coupons" && method === "DELETE") {
      try {
        const { code } = JSON.parse(await readBody(req));
        const key = String(code || "").toUpperCase();
        if (!key) throw new Error("bad payload");
        const coupons = await db.getCoupons();
        await db.saveCoupons(coupons.filter((c) => c.code !== key));
        return sendJson(res, 200, { success: true });
      } catch (e) {
        return sendJson(res, 400, { success: false, message: "Could not delete coupon." });
      }
    }

    if (url.pathname === "/api/admin/visitors/live" && method === "GET") {
      const store = await db.getVisitors();
      const orders = await db.getOrders();
      const rep = buildVisitorsReport(store, orders);
      return sendJson(res, 200, {
        success: true,
        serverNow: rep.serverNow,
        traffic: rep.traffic,
        counts: {
          now5: rep.summary.liveNow,
          active15: rep.summary.active15,
          activeHour: rep.summary.activeHour,
        },
        sessions: rep.summary.liveSessions,
      });
    }

    if (url.pathname === "/api/admin/visitors" && method === "GET") {
      return sendJson(res, 200, buildVisitorsReport(await db.getVisitors(), await db.getOrders()));
    }

    if (url.pathname === "/api/admin/visitors" && method === "DELETE") {
      await db.clearVisitors();
      return sendJson(res, 200, { success: true });
    }

    return sendJson(res, 404, { success: false, message: "Not found." });
  }

  /* ---------- Live sitemap: never let admin-added products drop out ----------
     The repo's sitemap.xml is regenerated by the SEO pipeline, but products
     added via /api/admin/products write straight to the live database. Until
     the next sync/deploy those products were reachable but absent from the
     sitemap, which is how newly added products kept landing in Search Console
     as "Crawled - currently not indexed". Serve the static sitemap plus any
     live catalogue product URL that is missing from it. Only append; never
     remove a URL (AGENTS.md rule 4). */
  if (url.pathname === "/sitemap.xml" && method === "GET") {
    try {
      const xmlPath = path.join(ROOT, "sitemap.xml");
      if (fs.existsSync(xmlPath)) {
        let xml = fs.readFileSync(xmlPath, "utf8");
        const renderProduct = require("./seo/render-product");
        const catMeta = renderProduct.CATEGORY_META || {};
        const products = await db.getProducts();
        const existing = new Set(
          [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim())
        );
        const base = SITE_URL.replace(/\/$/, "");
        const today = new Date().toISOString().slice(0, 10);
        const seen = new Set();
        const additions = [];
        for (const p of products) {
          if (!p || !p.name || !catMeta[p.category]) continue;
          const slug = renderProduct.slugifyName(p.name);
          if (!slug || seen.has(slug)) continue;
          seen.add(slug);
          const loc = `${base}/products/${slug}.html`;
          if (existing.has(loc)) continue;
          additions.push(
            "  <url>\n" +
            `    <loc>${loc}</loc>\n` +
            `    <lastmod>${today}</lastmod>\n` +
            "    <changefreq>weekly</changefreq>\n" +
            "    <priority>0.6</priority>\n" +
            "  </url>"
          );
        }
        if (additions.length) {
          xml = xml.replace(/<\/urlset>\s*$/, additions.join("\n") + "\n</urlset>\n");
        }
        const buf = Buffer.from(xml, "utf8");
        const useGzip = (req.headers["accept-encoding"] || "").includes("gzip");
        if (useGzip) {
          res.writeHead(200, {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "no-cache",
            "Content-Encoding": "gzip",
            "Vary": "Accept-Encoding",
          });
          return zlib.gzip(buf, (err, compressed) => {
            if (err) { res.end(buf); return; }
            res.end(compressed);
          });
        }
        res.writeHead(200, {
          "Content-Type": "application/xml; charset=utf-8",
          "Cache-Control": "no-cache",
        });
        return res.end(buf);
      }
    } catch (e) {
      console.error("Live sitemap render error:", e.message);
    }
  }

  /* ---------- Static files ---------- */
  let pathname;
  let requestedRoot = false;
  try {
    const decoded = decodeURIComponent(url.pathname);
    requestedRoot = decoded === "/";
    pathname = requestedRoot ? "/index.html" : decoded;
  } catch {
    res.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" });
    return res.end("Bad request");
  }
  if (/[\u0000-\u001f]/.test(pathname)) {
    res.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" });
    return res.end("Bad request");
  }
  pathname = pathname.replace(/\\/g, "/");

  /* Collapse "." / ".." segments before any allow/deny decision, so
     /./server.js and /uploads/../server.js cannot slip past the checks below. */
  pathname = path.posix.normalize(pathname);
  if (!pathname.startsWith("/")) pathname = "/" + pathname;

  /* /index.html is only a filesystem alias of "/" (its canonical). Serve the
     root URL directly with a 301 instead of a duplicate 200 page: keeping a
     second 200 URL with a canonical to "/" is exactly what Search Console
     reports forever as "Alternate page with proper canonical tag". Internal
     links, canonical tags and the sitemap all use "/". */
  if (!requestedRoot && pathname === "/index.html" && method === "GET") {
    res.writeHead(301, {
      Location: SITE_URL + "/" + (url.search || ""),
      "Cache-Control": "public, max-age=86400",
    });
    return res.end();
  }

  /* /products/index.html is the directory-index path of /products/ and was
     never a real page. 301 it to the homepage instead of 404ing, so it can
     never be reported as a dead indexed URL. */
  if (pathname === "/products/index.html" && method === "GET") {
    res.writeHead(301, { Location: SITE_URL + "/" + (url.search || ""), "Cache-Control": "public, max-age=86400" });
    return res.end();
  }

  /* /products and /products/ are the parent directory of the product pages and
     have no index.html; the extension allowlist used to answer them with a bare
     403. Redirect to the homepage, matching /products/index.html above. */
  if ((pathname === "/products" || pathname === "/products/") && method === "GET") {
    res.writeHead(301, { Location: SITE_URL + "/" + (url.search || ""), "Cache-Control": "public, max-age=86400" });
    return res.end();
  }

  /* Legacy .htm aliases (/index.htm, /about.htm) used to fall through the
     extension allowlist and return a bare 403. 301 them to the equivalent
     .html page when one exists; index's canonical is "/". Unknown .htm paths
     now fall through to the branded 404 instead of a 403. */
  const htmPath = pathname.replace(/\/+$/, "");
  if (/\.htm$/i.test(htmPath)) {
    const twin = path.basename(htmPath).toLowerCase().replace(/\.htm$/, ".html");
    const onDisk = ROOT_HTML_FILES.get(twin);
    if (onDisk) {
      const dest = twin === "index.html" ? "/" : "/" + onDisk;
      res.writeHead(301, { Location: SITE_URL + dest + (url.search || ""), "Cache-Control": "public, max-age=86400" });
      return res.end();
    }
  }

  /* Trailing slash after a page name (/gift-delivery-lucknow.html/): crawlers
     and chat apps invent this variant on their own. 301 to the real page so a
     guessed URL costs neither a dead end nor a wasted crawl. */
  if (/\.html\/+$/i.test(pathname)) {
    const dest = pathname.replace(/\/+$/, "").toLowerCase();
    const destFile = dest === "/index.html" ? "/" : dest;
    if (destFile === "/" || fs.existsSync(path.join(ROOT, dest))) {
      res.writeHead(301, { Location: SITE_URL + destFile + (url.search || ""), "Cache-Control": "public, max-age=86400" });
      return res.end();
    }
  }

  /* ---------- Dynamic product pages ---------- */
  const productMatch = pathname.match(/^\/products\/([a-z0-9\-]+)\.html$/);
  if (productMatch && method === "GET") {
    try {
      const renderProduct = require("./seo/render-product");
      const cfg = apply.loadConfig();
      const site = cfg.site;
      const products = await db.getProducts();
      const slug = productMatch[1];

      // Retired catalogue slugs. Checked before the catalogue lookup so an
      // already-indexed URL keeps resolving to a live page even if a stale row
      // is still present in the database.
      const retiredProductSlugs = {
        // "Money Bouquet" shipped as a "coming soon" placeholder with no price,
        // no stock and no photography, so Google read it as a soft 404. It is
        // no longer in the catalogue; send the URL to the flowers category.
        "money-bouquet": "/flowers.html",
      };
      if (retiredProductSlugs[slug]) {
        res.writeHead(301, {
          Location: `${site.url}${retiredProductSlugs[slug]}`,
          "Cache-Control": "public, max-age=86400",
        });
        return res.end();
      }

      const product = products.find((p) => renderProduct.slugifyName(p.name) === slug);
      if (!product) {
        // Permanent 301s for slugs from before product names were cleaned up.
        const renamed = {
          "mini-fittonia-green-nerve-plant-great-for-highlighting-desk-friendly-size": "mini-fittonia-green-nerve-plant",
          "aglaonema-red-chinese-evergreen-classic-simple-and-recognizable": "aglaonema-red-chinese-evergreen",
          "jadey-simple-sweet-and-classic": "jadey",
          "blushing-passion-highlights-the-soft-pink-tones-alongside-the-bold-red": "blushing-passion",
          "new-productdesigner-cake-luxury-perfume-gift-set-combo": "designer-cake-luxury-perfume-gift-set-combo",
          "new-productsweet-elegance-cadbury-vanilla-cake-pink-roses-combo": "sweet-elegance-cadbury-vanilla-cake-pink-roses-combo",
          // Product 230 had a paragraph pasted into its Product Name field, so its
          // original slug was 155 characters. The name was corrected on 2026-10-17;
          // keep the old URL working instead of letting it 404.
          "layers-of-ultra-soft-white-vanilla-sponge-enveloped-in-silky-vanilla-cream-beautifully-contrasted-with-rich-dark-chocolate-drips-and-decadent-cocoa-accents": "designer-white-vanilla-dark-chocolate-cake",
        };
        const target = renamed[slug];
        if (target) {
          res.writeHead(301, { Location: `${site.url}/products/${target}.html`, "Cache-Control": "no-cache" });
          return res.end();
        }

        // Permanent 301s for "phantom" catalog slugs that appeared in an old
        // sitemap and site copy but never had a real product. Send them to the
        // closest live category page so old, indexed or backlinked URLs stop
        // returning 404.
        const phantomToCategory = {
          "baby-doll-gift-set": "/toys.html",
          "birthday-surprise-box": "/combo.html",
          "braided-steel-genuine-leather-men-s-bracelet": "/jewellery.html",
          "bridal-jewellery-set-for-women": "/jewellery.html",
          "cake-flowers-combo": "/combo.html",
          "casual-canvas-belt": "/belts.html",
          "chocolate-truffle-cake-1kg": "/cakes.html",
          "classic-aviator-sunglasses": "/sunglasses.html",
          "classic-baseball-cap": "/caps.html",
          "classic-heart-pendant-necklace-for-her": "/jewellery.html",
          "classic-vanilla-birthday-cake": "/cakes.html",
          "classic-white-dress-shirt": "/clothes.html",
          "classic-white-sneakers": "/shoes.html",
          "cuddly-teddy-bear-40cm": "/teddy.html",
          "custom-name-necklace-for-women": "/jewellery.html",
          "embroidered-snapback-cap": "/caps.html",
          "executive-sterling-silver-chain-bracelet-for-men": "/jewellery.html",
          "floral-summer-midi-dress": "/clothes.html",
          "formal-black-belt": "/belts.html",
          "formal-leather-shoes": "/shoes.html",
          "fresh-red-rose-bouquet": "/flowers.html",
          "giant-teddy-bear-60cm": "/teddy.html",
          "heart-teddy-bear-with-card": "/teddy.html",
          "huggable-teddy-bear-40cm": "/teddy.html",
          "kids-cotton-hoodie-set": "/clothes.html",
          "kids-summer-sandals": "/shoes.html",
          "kundan-bridal-choker-necklace": "/jewellery.html",
          "leather-belt-brown": "/belts.html",
          "lucky-bamboo-plant": "/plants.html",
          "men-s-cuban-link-steel-chain": "/jewellery.html",
          "midnight-cz-pendant-chain-for-men": "/jewellery.html",
          "mixed-tulip-hand-tied-bouquet": "/flowers.html",
          "money-plant-in-ceramic-pot": "/plants.html",
          "orchid-planter-in-ceramic-pot": "/plants.html",
          "oxidised-silver-signet-ring-for-men": "/jewellery.html",
          "peace-lily-in-bloom-pot": "/plants.html",
          "perfume-flowers-combo": "/combo.html",
          "polarized-wayfarer-sunglasses": "/sunglasses.html",
          "premium-reversible-belt": "/belts.html",
          "red-velvet-celebration-cake-1kg": "/cakes.html",
          "remote-control-racing-car": "/toys.html",
          "round-retro-sunglasses": "/sunglasses.html",
          "rose-gold-floral-jhumka-earrings": "/jewellery.html",
          "saree-gift-pack-premium-silk": "/clothes.html",
          "snake-plant-in-decor-pot": "/plants.html",
          "sports-running-shoes": "/shoes.html",
          "sports-uv-sunglasses": "/sunglasses.html",
          "stem-building-blocks-set": "/toys.html",
          "strawberry-cream-cake-1kg": "/cakes.html",
          "summer-bucket-hat": "/caps.html",
          "sunflower-bunch-12-stems": "/flowers.html",
          "teddy-bear-gift-basket": "/teddy.html",
          "teddy-chocolates-combo": "/combo.html",
          "woolen-winter-beanie": "/caps.html",
          "cake": "/cakes.html",
        };
        const phantomTarget = phantomToCategory[slug];
        if (phantomTarget) {
          res.writeHead(301, { Location: `${site.url}${phantomTarget}`, "Cache-Control": "no-cache" });
          return res.end();
        }
      }
      if (product) {
        const html = renderProduct.renderProductPage(product, products, site);
        if (html) {
          const acceptEncoding = req.headers["accept-encoding"] || "";
          const useGzip = acceptEncoding.includes("gzip");
          const headers = {
            "Content-Type": "text/html; charset=utf-8",
            "Cache-Control": "no-cache",
          };
          if (useGzip) {
            headers["Content-Encoding"] = "gzip";
            headers["Vary"] = "Accept-Encoding";
            res.writeHead(200, headers);
            const buf = Buffer.from(html, "utf8");
            zlib.gzip(buf, (err, compressed) => {
              if (err) { res.end(html); return; }
              res.end(compressed);
            });
          } else {
            res.writeHead(200, headers);
            res.end(html);
          }
          return;
        }
      }
    } catch (e) {
      console.error("Dynamic product render error:", e.message);
    }
  }

  /* ---------- Legacy dynamic product URLs -> canonical static pages ---------- */
  if (pathname === "/product.html" && method === "GET") {
    const id = url.searchParams.get("id");
    if (id) {
      try {
        const renderProduct = require("./seo/render-product");
        const cfg = apply.loadConfig();
        const base = ((cfg.site && cfg.site.url) || SITE_URL).replace(/\/$/, "");
        const products = await db.getProducts();
        const product = products.find((p) => String(p.id) === String(id));
        if (product) {
          const slug = renderProduct.slugifyName(product.name);
          res.writeHead(301, { Location: `${base}/products/${slug}.html`, "Cache-Control": "no-cache" });
          return res.end();
        }
      } catch (e) {
        console.error("Legacy product redirect error:", e.message);
      }
    }
    /* No id, or an id we can't resolve: this is the old JS-only product shell.
       It renders no unique content, so 301 it to the shop instead of serving a
       thin duplicate page that Google could index under its own canonical. */
    res.writeHead(301, { Location: SITE_URL + "/", "Cache-Control": "public, max-age=86400" });
    return res.end();
  }

  /* ---------- Google Merchant Center feed ---------- */
  if (url.pathname === "/merchant-feed.xml" && method === "GET") {
    try {
      const cfg = apply.loadConfig();
      const site = cfg.site;
      const base = (site.url || SITE_URL).replace(/\/$/, "");
      const products = await db.getProducts();
      const items = products
        .filter((p) => p && p.name && (typeof p.price === "number") && p.price > 0)
        .map((p) => {
          const id = String(p.id);
          const slug = require("./seo/render-product").slugifyName(p.name);
          const link = `${base}/products/${slug}.html`;
          const image = p.image ? `${base}${p.image}` : "";
          const prices = p.sizePrices && Object.keys(p.sizePrices).length
            ? Object.keys(p.sizePrices).map((s) => Number(p.sizePrices[s])).filter((n) => n > 0)
            : [];
          const price = prices.length ? Math.min.apply(null, prices) : Number(p.price);
          const availability = typeof p.stock === "number" && p.stock <= 0
            ? "out of stock"
            : "in stock";
          const title = p.name.replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/&/g, "&amp;");
          const description = (p.description || `Buy ${title} online with same-day delivery at ${site.name}.`)
            .replace(/\s+/g, " ").trim().replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/&/g, "&amp;");
          const category = ((require("./seo/render-product").CATEGORY_META || {})[p.category] || {}).name || p.category || "";
          const lines = [
            "    <item>",
            `      <g:id>${id}</g:id>`,
            `      <g:title>${title}</g:title>`,
            `      <g:description>${description}</g:description>`,
            `      <g:link>${link}</g:link>`,
            image ? `      <g:image_link>${image}</g:image_link>` : "",
            `      <g:availability>${availability}</g:availability>`,
            `      <g:price>${price.toFixed(2)} ${site.currency || "INR"}</g:price>`,
            `      <g:brand>${(site.name || "Giftora").replace(/&/g, "&amp;")}</g:brand>`,
            `      <g:condition>new</g:condition>`,
            category ? `      <g:product_type>${category.replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/&/g, "&amp;")}</g:product_type>` : "",
            "    </item>",
          ].filter(Boolean).join("\n");
          return lines;
        }).join("\n");
      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">\n  <channel>\n    <title>${(site.name || "Giftora").replace(/&/g, "&amp;")} Products</title>\n    <link>${base}/</link>\n    <description>Giftora product feed for Google Merchant Center.</description>\n${items}\n  </channel>\n</rss>\n`;
      res.writeHead(200, { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "no-cache" });
      return res.end(xml);
    } catch (e) {
      console.error("Merchant feed error:", e.message);
      res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
      return res.end("Feed error");
    }
  }

  const lowerPath = pathname.toLowerCase();
  /* The medicine-medical-equipments module was a junk experiment (not part of
     the business) removed in commit 1c5b180f. It returned 410, which deindexes
     any of its URLs Google still knows; 301 them all to the homepage — the
     closest relevant live page — per AGENTS.md rule 1. */
  if (lowerPath === "/medicine-medical-equipments" || lowerPath.startsWith("/medicine-medical-equipments/")) {
    res.writeHead(301, { Location: SITE_URL + "/", "Cache-Control": "public, max-age=86400" });
    return res.end();
  }

  /* Old Rakhi Facebook banner pages were removed from disk (commit f2187efd)
     after the old sitemap listed them. 301 them to the live, sitemapped
     rakhi-gifts.html page so stale indexed/ad URLs stop 404ing, per AGENTS.md
     rule 1. */
  if (lowerPath === "/banners/rakhi-fb-banner.html" || lowerPath === "/banners/rakhi-fb-banner-landscape.html") {
    res.writeHead(301, { Location: SITE_URL + "/rakhi-gifts.html", "Cache-Control": "public, max-age=86400" });
    return res.end();
  }

  /* Static files are served by extension allowlist, not a blocklist: any new
     source/config/artifact file is denied the moment it lands in the repo,
     with no server.js edit required. */
  const PUBLIC_EXTS = new Set([
    ".html", ".htm", ".css", ".js", ".json", ".txt", ".xml", ".svg",
    ".png", ".jpg", ".jpeg", ".gif", ".webp", ".ico", ".woff", ".woff2",
  ]);
  /* Root-level non-asset files that must stay reachable regardless of extension. */
  const PUBLIC_ROOT_NAMES = new Set([
    "robots.txt", "llms.txt", "sitemap.xml", "bingSiteAuth.xml".toLowerCase(),
    "google7700e6aeefbc94c5.html", "logo.svg",
  ]);
  const PUBLIC_ROOT_EXTS = new Set([".html", ".htm", ".svg", ".xml"]);

  /* IndexNow key file (<key>.txt at the root) must stay reachable so search
     engines accept instant crawl pings (`npm run seo:ping`). */
  let indexNowKey = "";
  try {
    const keyFile = path.join(__dirname, "seo", "indexnow-key.txt");
    if (fs.existsSync(keyFile)) indexNowKey = fs.readFileSync(keyFile, "utf8").trim();
  } catch {}

  const requestExt = path.extname(lowerPath);
  const isRootFile = !lowerPath.slice(1).includes("/");
  const isIndexNowKey = Boolean(indexNowKey) && pathname === "/" + indexNowKey + ".txt";
  const extAllowed = requestExt
    ? PUBLIC_EXTS.has(requestExt)
    : PUBLIC_ROOT_NAMES.has(path.basename(lowerPath));
  const rootAllowed = !isRootFile || PUBLIC_ROOT_NAMES.has(path.basename(lowerPath)) || PUBLIC_ROOT_EXTS.has(requestExt) || isIndexNowKey;
  const hiddenSegment = lowerPath.split("/").some((seg) => seg.startsWith(".") && seg.length > 1);

  /* Directories whose contents pass the extension allowlist but must never ship
     (.json secrets, .js dependencies). */
  const privatePrefixes = ["/data/", "/node_modules/", "/hooks/", "/backups/", "/seo/", "/.git/", "/.opencode/", "/logs/", "/tmp/", "/admin/", "/checkout-preview"];

  /* Bare HTML URLs without .html (/products/<slug>, /gift-delivery-<city>): 301
     to the real page so typo'd or third-party links never land on a 403.
     Canonical stays self-referencing. Absolute Location so proxies/crawlers
     resolve it against the right host; the query string is preserved for ads. */
  const bareHtml =
    !requestExt &&
    ((lowerPath.startsWith("/products/") && pathname.length > "/products/".length) ||
      /^\/gift-delivery-[a-z-]+\/?$/.test(lowerPath));
  if (bareHtml) {
    const isProduct = lowerPath.startsWith("/products/");
    const htmlDest =
      (isProduct ? pathname : lowerPath.replace(/\/$/, "")) + ".html";
    /* Product pages are rendered from the catalogue, not stored on disk, so a
       bare /products/<slug> must redirect even when no file exists. */
    if (isProduct || fs.existsSync(path.join(ROOT, htmlDest))) {
      res.writeHead(301, {
        Location: SITE_URL + htmlDest + (url.search || ""),
        "Cache-Control": "public, max-age=86400",
      });
      return res.end();
    }
  }

  const privatePath = privatePrefixes.some(
    (b) => lowerPath === b.replace(/\/$/, "") || lowerPath.startsWith(b)
  );
  /* A missing page-like path (/gift-delivery-atlantis, /no-such-page) is a 404,
     not a 403; secret directories and hidden files stay forbidden. */
  const pageLikeMiss =
    !requestExt && !hiddenSegment && !privatePath && /^\/[a-z0-9-]+$/.test(lowerPath);

  if (
    (!extAllowed ||
      !rootAllowed ||
      hiddenSegment ||
      privatePath) &&
    !pageLikeMiss
  ) {
    res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
    return res.end("Forbidden");
  }

  let filePath = path.join(ROOT, pathname);

  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403);
    return res.end("Forbidden");
  }

  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, "index.html");
  }

  if (!fs.existsSync(filePath)) {
    if (lowerPath.startsWith("/uploads/")) {
      const key = pathname.slice("/uploads/".length).split("/")[0];
      if (key) {
        try {
          const buf = await db.getUpload(key);
          if (buf) {
            const type = MIME[path.extname(key).toLowerCase()] || "application/octet-stream";
            res.writeHead(200, { "Content-Type": type, "Cache-Control": "public, max-age=31536000, immutable" });
            return res.end(buf);
          }
        } catch (e) {
          console.error("Upload DB read error:", e.message);
        }
      }
    }
    /* Case-mismatched .html request: 301 to the correctly-cased page (Linux is case-sensitive).
       /Index.html and friends jump straight to "/" (the /index.html handler would 301 again,
       an avoidable second hop for Googlebot). Absolute Location keeps the target unambiguous. */
    if (!fs.existsSync(filePath) && /[A-Z]/.test(pathname) && /\.html$/i.test(pathname)) {
      const hit = ROOT_HTML_FILES.get(path.basename(pathname).toLowerCase());
      if (hit && hit !== path.basename(pathname)) {
        const dest = hit.toLowerCase() === "index.html"
          ? "/" + (url.search || "")
          : "/" + hit;
        res.writeHead(301, { Location: SITE_URL + dest, "Cache-Control": "public, max-age=86400" });
        return res.end();
      }
    }
    /* Branded 404 for page requests; missing assets keep the plain reply so a
       broken image never returns HTML. */
    const wantsHtml = !requestExt || requestExt === ".html" || requestExt === ".htm";
    const notFoundFile = path.join(ROOT, "404.html");
    if (wantsHtml && fs.existsSync(notFoundFile)) {
      try {
        const page = optimizeStaticHtml(fs.readFileSync(notFoundFile, "utf8"), ROOT);
        return sendHtmlBody(
          res,
          page,
          404,
          "no-store",
          (req.headers["accept-encoding"] || "").includes("gzip")
        );
      } catch (e) {
        console.error("404 page render error:", e.message);
      }
    }
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    return res.end("Not found");
  }

  let ext = path.extname(filePath).toLowerCase();
  let type = MIME[ext] || "application/octet-stream";

  /* Photos are uploaded as PNG/JPEG, but a same-name .webp may sit next to them
     (see tools/make-webp.sh). Serve that version to clients that advertise
     support, so URLs, product data and social previews keep pointing at the
     original file while browsers download a fraction of the bytes. */
  if ((ext === ".png" || ext === ".jpg" || ext === ".jpeg") &&
      /image\/webp/i.test(req.headers["accept"] || "")) {
    const webpPath = filePath.replace(/\.(png|jpe?g)$/i, ".webp");
    if (fs.existsSync(webpPath)) {
      filePath = webpPath;
      ext = ".webp";
      type = MIME[".webp"];
    }
  }

  const cacheControl = cacheControlFor(filePath, CACHE_EXTENSIONS[ext] || "no-cache", url.searchParams.has("v"));

  const acceptEncoding = req.headers["accept-encoding"] || "";
  const useGzip = acceptEncoding.includes("gzip");

  if (ext === ".html" && !/admin\.html$/i.test(path.basename(filePath))) {
    let html;
    try {
      html = fs.readFileSync(filePath, "utf8");
    } catch (e) {
      res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
      return res.end("Server error");
    }
    html = optimizeStaticHtml(html, path.dirname(filePath));
    const buf = Buffer.from(html, "utf8");
    /* The error template is never a real page: keep it at 404 even when
       requested directly so it cannot be indexed. */
    const htmlStatus = path.basename(filePath).toLowerCase() === "404.html" ? 404 : 200;
    if (useGzip && buf.length > 512) {
      res.writeHead(htmlStatus, {
        "Content-Type": type,
        "Cache-Control": cacheControl,
        "Content-Encoding": "gzip",
        "Vary": "Accept-Encoding",
      });
      return zlib.gzip(buf, (err, compressed) => {
        if (err) {
          res.writeHead(htmlStatus, { "Content-Type": type, "Cache-Control": cacheControl });
          return res.end(buf);
        }
        res.end(compressed);
      });
    }
    res.writeHead(htmlStatus, { "Content-Type": type, "Cache-Control": cacheControl });
    return res.end(buf);
  }

  const compressible = [".css", ".js", ".json", ".svg", ".woff2"].includes(ext);
  if (useGzip && compressible) {
    res.writeHead(200, {
      "Content-Type": type,
      "Cache-Control": cacheControl,
      "Content-Encoding": "gzip",
      "Vary": "Accept-Encoding",
    });
    const stream = fs.createReadStream(filePath);
    stream.pipe(zlib.createGzip()).pipe(res);
    stream.on("error", () => res.end());
  } else {
    const headers = { "Content-Type": type, "Cache-Control": cacheControl };
    if (type.startsWith("image/")) headers.Vary = "Accept";
    res.writeHead(200, headers);
    const stream = fs.createReadStream(filePath);
    stream.pipe(res);
    stream.on("error", () => res.end());
  }
}

process.on("unhandledRejection", (reason) => {
  console.error("Unhandled promise rejection:", reason && reason.stack ? reason.stack : reason);
});
process.on("uncaughtException", (err) => {
  console.error("Uncaught exception:", err && err.stack ? err.stack : err);
});

function boot() {
  server.listen(PORT, () => {
  console.log("Giftora static site running at http://localhost:" + PORT);
  console.log("Admin dashboard:  http://localhost:" + PORT + "/admin.html");
  const cfg = readAdminConfig();
  console.log("[ADMIN] Login username: " + (cfg ? cfg.username : "(unavailable)") + "  (from " + adminConfigSource() + ")");
  console.log("Data saved to: " + DATA_DIR);
  console.log("Uploads saved to: " + UPLOADS_DIR);
  if (RAZORPAY_KEY_ID && RAZORPAY_KEY_SECRET) {
    if (isTestRazorpayKey()) {
      console.warn("[PAYMENTS] WARNING: Razorpay is using TEST keys (rzp_test_...). Real money will NOT work. Set live keys (rzp_live_...) via RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET env vars or razorpay-config.json.");
    } else {
      console.log("[PAYMENTS] Razorpay live keys detected (rzp_live_...).");
    }
  } else {
    console.warn("[PAYMENTS] Razorpay keys are NOT configured. Card/UPI payments are disabled.");
  }
  });
}

server.requestTimeout = 120 * 1000;
server.headersTimeout = 65 * 1000;
server.keepAliveTimeout = 72 * 1000;
server.maxHeadersCount = 80;

/* A failed listen() (EADDRINUSE, EACCES) emits 'error' on the server. With no
   listener Node rethrows it, and the uncaughtException handler above only logs
   it -- which leaves PM2 holding a process it reports as "online" while every
   connection is refused. Exit non-zero instead so the failure is visible and
   the restart policy can act on it. */
server.on("error", (err) => {
  if (err && err.code === "EADDRINUSE") {
    console.error(
      "[FATAL] Port " + PORT + " is already in use. Stop the process holding it (or set PORT) and restart."
    );
  } else if (err && err.code === "EACCES") {
    console.error("[FATAL] Not permitted to bind port " + PORT + ". Use a port above 1023 or grant the capability.");
  } else {
    console.error("[FATAL] Server error:", err && err.stack ? err.stack : err);
  }
  process.exit(1);
});

/* Repair js/products.js from the DB before accepting traffic, so the very first
   visitor never gets a catalog whose image paths 404 (e.g. after a .webp
   rewrite whose converted files were never uploaded). */
syncProductsJsOnce().then(boot, boot);

/* ---------- Graceful shutdown (avoid dropped requests on deploys) ---------- */
let shuttingDown = false;
function gracefulShutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log("Received " + signal + ". Draining connections before exit...");
  server.close(() => {
    console.log("Server closed cleanly.");
    process.exit(0);
  });
  setTimeout(() => {
    console.log("Grace period elapsed, forcing exit.");
    process.exit(0);
  }, 20000).unref();
}
process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
process.on("SIGINT", () => gracefulShutdown("SIGINT"));

function visitorInterest(session, orderCount) {
  if (orderCount > 0) return "converted";
  if (session.checkoutStarted > 0) return "checkout";
  if ((session.cartAdds || []).length > 0) return "hot";
  if (Object.keys(session.productViews || {}).length > 0 || session.cartOpened > 0) return "warm";
  return "cold";
}

function buildTrafficSeries(sessions) {
  const HOUR_MS = 3600 * 1000;
  const now = new Date();
  const startLast = new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours(), 0, 0, 0).getTime();
  const startFirst = startLast - 23 * HOUR_MS;
  const counts = new Array(24).fill(0);
  const pageNow = Object.create(null);
  for (const s of sessions || []) {
    for (const p of s.pages || []) {
      const t = Date.parse(p.time);
      if (isNaN(t)) continue;
      const idx = Math.floor((t - startFirst) / HOUR_MS);
      if (idx >= 0 && idx < 24) counts[idx] += 1;
      if (t >= startLast - 2 * HOUR_MS && p.path) {
        pageNow[p.path] = (pageNow[p.path] || 0) + 1;
      }
    }
  }
  const labels = counts.map((_, i) => {
    const h = new Intl.DateTimeFormat("en-US", { hour: "2-digit", hour12: false, timeZone: "Asia/Kolkata" }).format(new Date(startFirst + i * HOUR_MS));
    return h + ":00";
  });
  return {
    labels,
    values: counts,
    topPagesNow: Object.entries(pageNow)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([path, count]) => ({ path, count })),
  };
}

function buildVisitorsReport(store, orders) {
  const sessions = store.sessions || [];
  const orderByVid = Object.create(null);
  for (const o of orders || []) {
    if (!o.vid) continue;
    orderByVid[o.vid] = orderByVid[o.vid] || { count: 0, ids: [] };
    orderByVid[o.vid].count += 1;
    orderByVid[o.vid].ids.push(o._file || o.orderId || "");
  }

  const enriched = sessions.map((s) => {
    const ord = orderByVid[s.vid];
    const orderCount = ord ? ord.count : 0;
    return {
      vid: s.vid,
      firstSeen: s.firstSeen,
      lastSeen: s.lastSeen,
      views: s.views || 0,
      device: s.device || "",
      browser: s.browser || "",
      os: s.os || "",
      country: s.country || "",
      referrer: s.referrer || "",
      ipHash: s.ipHash || "",
      pages: (s.pages || []).slice(-8),
      productViews: s.productViews || {},
      cartAdds: (s.cartAdds || []).slice(-5),
      cartOpened: s.cartOpened || 0,
      checkoutStarted: s.checkoutStarted || 0,
      orderCount,
      lastOrderId: ord ? ord.ids[ord.ids.length - 1] : "",
      interest: visitorInterest(s, orderCount),
    };
  });

  const today = istDate(new Date());
  // Keyed by visitor-supplied strings (page paths, product names), so these
  // must not inherit from Object.prototype — a page path or product name of
  // "__proto__" / "constructor" would otherwise corrupt the prototype chain.
  const pageCounts = Object.create(null);
  const productCounts = Object.create(null);
  const interestBuckets = { converted: 0, checkout: 0, hot: 0, warm: 0, cold: 0 };
  let views = 0;
  let cartAdds = 0;
  let checkouts = 0;
  let conversions = 0;
  let activeToday = 0;
  const nowMs = Date.now();
  const MIN5 = 5 * 60 * 1000;
  const MIN15 = 15 * 60 * 1000;
  const HOUR = 60 * 60 * 1000;
  let activeHour = 0;
  const live15 = [];
  const live5 = [];

  for (const s of enriched) {
    views += s.views;
    cartAdds += s.cartAdds.length;
    checkouts += s.checkoutStarted;
    conversions += s.orderCount;
    interestBuckets[s.interest] += 1;
    if ((s.lastSeen || "").slice(0, 10) === today) activeToday += 1;
    for (const p of s.pages) pageCounts[p.path] = (pageCounts[p.path] || 0) + 1;
    for (const [name, n] of Object.entries(s.productViews)) {
      productCounts[name] = (productCounts[name] || 0) + n;
    }
    const lastMs = Date.parse(s.lastSeen);
    if (isNaN(lastMs) || nowMs - lastMs > MIN15) continue;
    const pages = s.pages || [];
    const current = pages.length
      ? { page: pages[pages.length - 1].path, pageTime: pages[pages.length - 1].time }
      : { page: "", pageTime: "" };
    const liveEntry = {
      vid: s.vid,
      device: s.device,
      browser: s.browser,
      os: s.os,
      country: s.country,
      lastSeen: s.lastSeen,
      views: s.views,
      ...current,
    };
    activeHour += 1;
    live15.push(liveEntry);
    if (nowMs - lastMs <= MIN5) live5.push(liveEntry);
  }

  const sortDesc = (obj, n) => Object.entries(obj).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => ({ key: k, count: v }));

  return {
    success: true,
    serverNow: new Date().toISOString(),
    traffic: buildTrafficSeries(sessions),
    sessions: enriched.slice(0, 2000),
    summary: {
      totalSessions: sessions.length,
      activeToday,
      views,
      cartAdds,
      checkouts,
      conversions,
      topPages: sortDesc(pageCounts, 10),
      topProducts: sortDesc(productCounts, 10),
      interestBuckets,
      liveNow: live5.length,
      active15: live15.length,
      activeHour,
      liveSessions: live5.slice(0, 25),
    },
  };
}

function razorpayRequest(path, body, method) {
  return new Promise((resolve, reject) => {
    const verb = method || "POST";
    const payload = body ? JSON.stringify(body) : "";
    const auth = "Basic " + Buffer.from(RAZORPAY_KEY_ID + ":" + RAZORPAY_KEY_SECRET).toString("base64");
    const headers = {
      Authorization: auth,
    };
    if (verb === "POST") {
      headers["Content-Type"] = "application/json";
      headers["Content-Length"] = Buffer.byteLength(payload);
    }
    const options = {
      hostname: "api.razorpay.com",
      port: 443,
      path,
      method: verb,
      headers,
    };
    const req = https.request(options, (res) => {
      let raw = "";
      res.on("data", (c) => (raw += c));
      res.on("end", () => {
        try {
          const data = JSON.parse(raw);
          if (res.statusCode >= 200 && res.statusCode < 300) {
            resolve(data);
          } else {
            const err = new Error((data.error && data.error.description) || ("Razorpay error " + res.statusCode));
            err.status = res.statusCode;
            reject(err);
          }
        } catch (e) {
          const err = new Error("Razorpay error " + res.statusCode);
          err.status = res.statusCode;
          reject(err);
        }
      });
    });
    req.on("error", reject);
    if (verb === "POST") req.write(payload);
    req.end();
  });
}

/* ---------- Coupon helpers ---------- */
const COUPON_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function makeCouponCode(prefix, usedCodes) {
  let code = "";
  do {
    const chars = [];
    for (let i = 0; i < 6; i++) chars.push(COUPON_ALPHABET[crypto.randomInt(COUPON_ALPHABET.length)]);
    code = (prefix ? prefix + "-" : "") + chars.join("");
  } while (usedCodes.has(code));
  return code;
}

async function createCoupons(body) {
  const c = (body && body.coupon) || {};
  const count = Math.max(1, Math.min(500, parseInt(body && body.count, 10) || 1));
  const prefix = String((body && body.prefix) || "")
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 10);
  const existing = await db.getCoupons();
  const existingCodes = new Set(existing.map((x) => x.code));
  const template = {
    type: c.type === "fixed" ? "fixed" : "percent",
    value: Math.max(0, Number(c.value) || 0),
    minOrder: Math.max(0, Number(c.minOrder) || 0),
    maxDiscount: Math.max(0, Number(c.maxDiscount) || 0),
    validFrom: String(c.validFrom || "").slice(0, 10),
    validUntil: String(c.validUntil || "").slice(0, 10),
    usageLimit: Math.max(0, parseInt(c.usageLimit, 10) || 0),
    active: c.active !== false,
    used: 0,
  };
  const created = [];
  const pushCode = (code) => {
    created.push({ ...template, code, created: new Date().toISOString() });
    existingCodes.add(code);
  };
  const customCode = String(c.code || "").trim().toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 24);
  if (count === 1 && customCode) {
    if (!customCode) throw new Error("Coupon code must contain letters or numbers.");
    if (existingCodes.has(customCode)) throw new Error("Coupon code " + customCode + " already exists.");
    pushCode(customCode);
  } else {
    for (let i = 0; i < count; i++) pushCode(makeCouponCode(prefix, existingCodes));
  }
  await db.saveCoupons([...created, ...existing]);
  return created;
}

async function evaluateCoupon(code, subtotal) {
  const coupons = await db.getCoupons();
  const c = coupons.find((x) => x.code === code);
  if (!c) throw expectedError("Invalid coupon code.");
  if (!c.active) throw expectedError("This coupon code is not active right now.");
  const today = istDate(new Date());
  if (c.validFrom && today < c.validFrom.slice(0, 10)) throw expectedError("This coupon is not valid yet.");
  if (c.validUntil && today > c.validUntil.slice(0, 10)) throw expectedError("This coupon has expired.");
  const limit = Number(c.usageLimit) || 0;
  if (limit > 0 && (Number(c.used) || 0) >= limit) throw expectedError("This coupon code has been fully used.");
  const minOrder = Number(c.minOrder) || 0;
  if (minOrder > 0 && subtotal < minOrder) {
    throw expectedError("Minimum order value for this coupon is Rs." + minOrder.toLocaleString("en-IN"));
  }
  let discount = 0;
  if (c.type === "fixed") {
    discount = Math.min(Number(c.value) || 0, subtotal);
  } else {
    discount = Math.round((subtotal * (Number(c.value) || 0)) / 100);
    const maxDiscount = Number(c.maxDiscount) || 0;
    if (maxDiscount > 0 && discount > maxDiscount) discount = maxDiscount;
  }
  discount = Math.max(0, Math.min(discount, subtotal));
  return { coupon: c, discount };
}

async function computeCart(data, prefix) {
  const E = (msg) => {
    const err = new Error((prefix || "") + msg);
    err.expected = true;
    throw err;
  };
  const rawItems = Array.isArray(data.items) ? data.items.slice(0, 50) : [];
  if (!rawItems.length) E("Your cart is empty.");
  const products = await db.getProducts();
  const festival = await db.getFestival();
  const festivalDiscount = festival && festival.active ? (Number(festival.discount) || 0) : 0;
  // Clamp to a sane range: an unclamped value (>100, or negative) produced
  // negative unit prices and made the whole order free.
  const festivalPct = Math.max(0, Math.min(90, festivalDiscount));
  const items = [];
  const stockUsed = new Map();
  let subtotal = 0;
  for (const it of rawItems) {
    const id = Number(it.id);
    const qty = Math.max(1, Math.min(99, parseInt(it.qty, 10) || 1));
    const p = products.find((x) => x.id === id);
    if (!p) E("A product in your cart is no longer available.");
    if (!(Number(p.price) > 0)) E(p.name + " is coming soon.");
    const cap = typeof p.stock === "number" && p.stock >= 0 ? p.stock : Infinity;
    // Enforce the cap across every line for this product, not per line, or the
    // same product split over two lines (or two sizes) would oversell.
    const alreadyUsed = stockUsed.get(id) || 0;
    if (alreadyUsed + qty > cap) {
      const left = cap === Infinity ? 0 : cap - alreadyUsed;
      E(cap === Infinity ? "Invalid quantity." : "Only " + left + " of " + p.name + " left in stock.");
    }
    stockUsed.set(id, alreadyUsed + qty);
    let size = "";
    if (p.sizes && p.sizes.length) {
      size = String(it.size || "");
      if (!p.sizes.includes(size)) {
        if (p.sizes.length !== 1) E("Please select a size for " + p.name + ".");
        else size = p.sizes[0];
      }
    }
    let base = p.price;
    if (size && p.sizePrices && p.sizePrices[size] != null) base = Number(p.sizePrices[size]) || p.price;
    const price = festivalPct > 0 ? Math.max(0, Math.round((base * (100 - festivalPct)) / 100)) : base;
    subtotal += price * qty;
    items.push({ id, name: p.name, qty, size, price });
  }
  const midnightDelivery = data.midnightDelivery === true || data.midnightDelivery === "true";
  const midnightFee = midnightDelivery ? MIDNIGHT_FEE : 0;
  let coupon = null;
  let couponDiscount = 0;
  const couponCode = String(data.coupon || "").trim().toUpperCase();
  if (couponCode) {
    const result = await evaluateCoupon(couponCode, subtotal);
    coupon = result.coupon;
    couponDiscount = result.discount;
  }
  return {
    products,
    festivalDiscount,
    items,
    subtotal,
    midnightDelivery,
    midnightFee,
    coupon,
    couponDiscount,
    total: Math.max(0, subtotal + midnightFee - couponDiscount),
  };
}

async function markCouponUsed(code) {
  const coupons = await db.getCoupons();
  const c = coupons.find((x) => x.code === code);
  if (!c) return;
  c.used = (Number(c.used) || 0) + 1;
  await db.saveCoupons(coupons);
}

function razorpaySignatureMatches(orderId, paymentId, signature) {
  const expected = crypto.createHmac("sha256", RAZORPAY_KEY_SECRET).update(orderId + "|" + paymentId).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(String(signature || ""));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

async function verifyRazorpayPayment(orderId, paymentId, signature, expectedAmountPaise) {
  if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) {
    throw new Error("Online payments are not configured yet. Please try again later.");
  }
  const id = String(orderId || "").trim();
  const pid = String(paymentId || "").trim();
  const sig = String(signature || "").trim();
  if (!id || !pid || !sig) {
    throw new Error("Missing payment details (order id, payment id and signature are required).");
  }
  if (!razorpaySignatureMatches(id, pid, sig)) {
    throw new Error("Payment signature verification failed.");
  }
  const pay = await razorpayRequest("/v1/payments/" + encodeURIComponent(pid), null, "GET");
  if (pay.order_id !== id) {
    throw new Error("Payment does not belong to this order.");
  }
  if (expectedAmountPaise != null && Number(pay.amount) !== Number(expectedAmountPaise)) {
    throw new Error("Paid amount does not match the order total.");
  }
  if (!["captured", "authorized"].includes(pay.status)) {
    throw new Error("Payment is not completed (status: " + pay.status + ").");
  }
  return { verified: true, orderId: id, paymentId: pid, amount: pay.amount, status: pay.status };
}

async function createRazorpayOrder(data) {
  if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) {
    throw new Error("Online payments are not configured yet. Please try again later.");
  }
  const cart = await computeCart(data, "");
  if (cart.total <= 0) {
    return {
      success: true,
      zeroPay: true,
      key: RAZORPAY_KEY_ID,
      couponCode: cart.coupon ? cart.coupon.code : "",
      couponDiscount: cart.couponDiscount || 0,
    };
  }
  const amountPaise = Math.round(cart.total * 100);
  if (!Number.isFinite(amountPaise) || amountPaise < 100) {
    throw new Error("Order total must be at least Rs.1 to pay online.");
  }
  if (cart.coupon) {
    cart.couponCode = cart.coupon.code;
    cart.couponLabel =
      cart.coupon.type === "fixed"
        ? "Rs." + cart.couponDiscount.toLocaleString("en-IN") + " off"
        : cart.coupon.value + "% off";
  }
  const order = await razorpayRequest("/v1/orders", {
    amount: amountPaise,
    currency: "INR",
    receipt: "gift_" + timestamp().replace(/[^0-9]/g, "").slice(0, 12),
    notes: { source: "giftora-store" },
  });
  return {
    success: true,
    key: RAZORPAY_KEY_ID,
    orderId: order.id,
    amount: order.amount,
    currency: order.currency,
    receipt: order.receipt,
    couponCode: cart.couponCode || "",
    couponDiscount: cart.couponDiscount || 0,
    couponLabel: cart.couponLabel || "",
  };
}

async function placeOrder(data) {
  const name = String(data.name || "").trim().slice(0, 100);
  const phone = String(data.phone || "").trim().slice(0, 20);
  const email = String(data.email || "").trim().slice(0, 150).toLowerCase();
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    throw new Error("ORDER:Please provide a valid email address.");
  }
  const customerMessage = String(data.message || "").trim().slice(0, 500);
  const address = String(data.address || "").trim().slice(0, 600);
  const payment = ["UPI", "Card", "UPI QR"].includes(data.payment) ? data.payment : "UPI";
  if (!name || !phone || !/^[0-9+\-()\s]{7,20}$/.test(phone) || !address) {
    throw new Error("ORDER:Please provide a valid name, phone and address.");
  }
  const senderName = (String(data.senderName || "").trim() || name).slice(0, 100);
  const senderPhone = String(data.senderPhone || "").trim().slice(0, 20);
  const senderCity = String(data.senderCity || "").trim().slice(0, 100);

  const cart = await computeCart(data, "ORDER:");
  const { items, total, midnightDelivery, midnightFee } = cart;

  const isOnline = payment === "UPI" || payment === "Card";
  let rzpPaymentId = "";
  if (isOnline) {
    if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) {
      throw new Error("ORDER:Online payments are not configured yet. Please try again later.");
    }
    const rzpOrderId = String(data.razorpayOrderId || "").trim();
    rzpPaymentId = String(data.razorpayPaymentId || "").trim();
    const rzpSignature = String(data.razorpaySignature || "").trim();
    if (!rzpOrderId || !rzpPaymentId || !rzpSignature) {
      throw new Error("ORDER:Payment was not completed.");
    }
    try {
      await verifyRazorpayPayment(rzpOrderId, rzpPaymentId, rzpSignature, Math.round(cart.total * 100));
    } catch (e) {
      throw new Error("ORDER:" + (e && e.message ? e.message : "Payment verification failed."));
    }
  }
  for (const it of items) {
    const p = cart.products.find((x) => x.id === it.id);
    if (p && typeof p.stock === "number" && p.stock >= 0) {
      p.stock = Math.max(0, p.stock - it.qty);
    }
  }
  await db.saveProducts(cart.products);
  if (cart.coupon) await markCouponUsed(cart.coupon.code);

  const orderId = "order_" + timestamp();
  await db.addOrder({
    name,
    phone,
    email,
    message: customerMessage,
    address,
    payment,
    items,
    total,
    deliveryDate: String(data.deliveryDate || "").trim().slice(0, 20),
    midnightDelivery,
    midnightFee,
    coupon: cart.coupon ? cart.coupon.code : "",
    couponDiscount: cart.couponDiscount || 0,
    vid: String(data.vid || "").slice(0, 64),
    razorpayPaymentId: rzpPaymentId,
    _file: orderId,
    status: "New",
    paid: isOnline,
    paymentStatus: isOnline ? "Paid" : "Pending",
    date: new Date().toISOString(),
    senderName,
    senderPhone,
    senderCity,
  });
  const orderData = { name, phone, email, message: customerMessage, address, payment, items, total, deliveryDate: String(data.deliveryDate || "").trim().slice(0, 20), midnightDelivery, midnightFee, paid: isOnline, coupon: cart.coupon ? cart.coupon.code : "", couponDiscount: cart.couponDiscount || 0, senderName, senderPhone, senderCity };
  sendOrderEmail(orderData, orderId);
  if (email) sendCustomerReceipt(orderData, orderId);
  return { success: true, orderId, total, paid: isOnline, payment };
}

function sendOrderEmail(order, orderId) {
  const lines = order.items.map((i) => `- ${i.qty} x ${i.name}${i.size ? " (" + i.size + ")" : ""} @ Rs.${i.price}`).join("\n");
  const paymentNote =
    order.payment === "UPI QR" && !order.paid
      ? `Payment Status: PENDING — customer scanned the UPI QR. Verify payment before dispatch.`
      : `Payment Status: Paid`;
  const couponLine = order.coupon
    ? `Coupon: ${order.coupon} (saved Rs.${order.couponDiscount || 0})\n`
    : "";
  mailer.send({
    subject: `New Order #${orderId}`,
    text:
      `New order received:\n\n` +
      `Order ID: ${orderId}\n` +
      `Name: ${order.name}\n` +
      `Phone: ${order.phone}\n` +
      (order.senderName || order.senderPhone || order.senderCity
        ? `Sender: ${[order.senderName, order.senderPhone, order.senderCity].filter(Boolean).join(" | ")}\n`
        : "") +
      `Shipping Address: ${order.address}\n` +
      (order.message ? `Customer Message: ${order.message}\n` : "") +
      `Payment Method: ${order.payment || "UPI"}\n` +
      `${paymentNote}\n` +
      `Delivery Date: ${order.deliveryDate || "Not set"}\n` +
      `Midnight Delivery: ${order.midnightDelivery ? "Yes (+ Rs." + MIDNIGHT_FEE + ")" : "No"}\n` +
      `${couponLine}` +
      `Items:\n${lines}\n\n` +
      `Total: Rs.${order.total}`,
  });
}

function sendCustomerReceipt(order, orderId) {
  const lines = order.items.map((i) => `- ${i.qty} x ${i.name}${i.size ? " (" + i.size + ")" : ""} @ Rs.${i.price}`).join("\n");
  const paymentNote = order.paid
    ? "Payment Status: Paid"
    : order.payment === "UPI QR"
      ? "Payment Status: Pending (UPI QR) - we will confirm once verified."
      : "Payment Status: Pay on delivery / as selected";
  mailer.send({
    to: order.email,
    subject: `Order Confirmation - #${orderId} | Giftora`,
    text:
      `Hi ${order.name},\n\n` +
      `Thank you for your order at Giftora! Here are your order details.\n\n` +
      `Order ID: ${orderId}\n` +
      paymentNote + "\n" +
      `Delivery Date: ${order.deliveryDate || "To be confirmed"}\n` +
      (order.midnightDelivery ? `Midnight Delivery: Yes (+ Rs.${MIDNIGHT_FEE})\n` : "") +
      (order.coupon ? `Coupon Applied: ${order.coupon} (saved Rs.${order.couponDiscount || 0})\n` : "") +
      `\nItems:\n${lines}\n\n` +
      (order.midnightFee ? `Midnight delivery fee: Rs.${order.midnightFee}\n` : "") +
      `Total: Rs.${order.total}\n\n` +
      `Shipping Address:\n${order.address}\n\n` +
      `Need help with this order? WhatsApp us: https://api.whatsapp.com/send?phone=916397570746&text=` +
      encodeURIComponent("Hi Giftora! Please send me an update on order #" + orderId).replace(/%20/g, "%20") + "\n\n" +
      `Warm regards,\nTeam Giftora\nhttps://gift-ora.online`,
  });
}

function sendEnquiryEmail(enquiry) {
  mailer.send({
    subject: `New Enquiry from ${enquiry.name || "Website"}`,
    text:
      `New contact message:\n\n` +
      `Name: ${enquiry.name}\n` +
      `Email: ${enquiry.email}\n` +
      `Date: ${enquiry.date}\n\n` +
      `Message:\n${enquiry.message}`,
  });
}

function sendVendorEmail(vendor) {
  mailer.send({
    subject: `New Vendor Application from ${vendor.businessName || "Unknown Business"}`,
    text:
      `New vendor / partner application:\n\n` +
      `Business: ${vendor.businessName}\n` +
      `Contact Person: ${vendor.contactName}\n` +
      `Email: ${vendor.email}\n` +
      `Phone: ${vendor.phone}\n` +
      `City: ${vendor.city || "-"}\n` +
      `Category: ${vendor.category || "-"}\n` +
      `Website/Social: ${vendor.website || "-"}\n` +
      `Date: ${vendor.date}\n\n` +
      `Message:\n${vendor.message}`,
  });
}