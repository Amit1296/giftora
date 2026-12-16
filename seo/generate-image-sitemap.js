/**
 * generate-image-sitemap.js — builds image-sitemap.xml.
 *
 * Google discovers photos fastest through an image sitemap. The product photos
 * on Giftora are painted by JavaScript, so most static pages contain no <img>
 * the crawler can grab. This sitemap lists the real, on-disk photo for every
 * URL in sitemap.xml:
 *   - product pages: that product's photo;
 *   - category pages: their catalogue photos (or visible photos when the
 *     category has no catalogue match);
 *   - every other page: visible /uploads/ photos from the page, falling back to
 *     its og:image so city, blog and policy pages are all covered too.
 *
 * Safety rules (see AGENTS.md):
 *   - Purely additive: it never edits sitemap.xml, robots.txt, canonical tags or
 *     robots meta. The main sitemap is untouched.
 *   - It refuses to write if any sitemap URL has no local HTML file or if any
 *     advertised image has no file on disk, so a dead URL can never be
 *     published.
 *
 * Usage:
 *   node seo/generate-image-sitemap.js
 */
const fs = require("fs");
const path = require("path");
const { loadConfig, loadProducts } = require("./apply-seo");
const { slugifyName } = require("./render-product");

const ROOT = path.resolve(__dirname, "..");
const OUT_FILE = path.join(ROOT, "image-sitemap.xml");
const SITEMAP_FILE = path.join(ROOT, "sitemap.xml");
// Google allows up to 1,000 image entries per page; keep the file sane.
const MAX_IMAGES_PER_CATEGORY = 100;

// A few category pages use a display name that differs from the catalogue's
// internal category key. Map them so those photos are not silently dropped.
// (Verified against data/products.json: "teddy" and "combo" exist there.)
const CATEGORY_ALIASES = {
  "teddy bears": "teddy",
  "combo offers": "combo",
};

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function absUrl(site, rel) {
  if (!rel) return null;
  if (/^https?:\/\//i.test(rel)) return rel;
  return site.url.replace(/\/$/, "") + (rel.startsWith("/") ? rel : "/" + rel);
}

function isRemote(url) {
  return /^https?:\/\//i.test(url);
}

/** Normalise a site image URL to a root-relative /uploads/... path. */
function siteRelative(site, raw) {
  if (!raw) return null;
  let u = String(raw).trim();
  if (!u || /^(data:|mailto:|javascript:)/i.test(u)) return null;
  u = u.replace(/&amp;/g, "&");
  if (isRemote(u)) {
    const base = site.url.replace(/\/$/, "");
    if (!u.startsWith(base + "/")) return null;
    u = u.slice(base.length);
  }
  if (!u.startsWith("/")) u = "/" + u;
  if (!/^\/uploads\/[^?#"'\s]+$/i.test(u)) return null;
  if (/\.svg$/i.test(u)) return null;
  return u;
}

/** Local file backing an /uploads/... URL, or null when the URL is remote. */
function localFile(site, url) {
  if (isRemote(url)) return null;
  const rel = url.replace(site.url.replace(/\/$/, ""), "").replace(/^\//, "");
  return path.join(ROOT, rel.split("/").join(path.sep));
}

/** Map a sitemap URL back to its local HTML file. */
function pageFile(site, loc) {
  const base = site.url.replace(/\/$/, "");
  let rel = loc.startsWith(base) ? loc.slice(base.length).replace(/^\/+/, "") : loc;
  rel = rel.split(/[?#]/)[0];
  if (!rel || rel.endsWith("/")) rel += "index.html";
  return { rel, file: path.join(ROOT, rel.split("/").join(path.sep)) };
}

function extractUploadImages(site, html) {
  const out = [];
  const push = (raw) => {
    const u = siteRelative(site, raw);
    if (u && !out.includes(u)) out.push(u);
  };
  // Visible <img> tags (either attribute order).
  for (const m of html.matchAll(/<img\b[^>]*>/gi)) {
    const tag = m[0];
    const src = /\bsrc=["']([^"']+)["']/i.exec(tag);
    if (src) push(src[1]);
  }
  return out;
}

function extractOgImage(site, html) {
  const patterns = [
    /<meta\s+[^>]*(?:property|name)=["'](?:og:image|og:image:url|twitter:image)["'][^>]*content=["']([^"']+)["']/i,
    /<meta\s+[^>]*content=["']([^"']+)["'][^>]*(?:property|name)=["'](?:og:image|og:image:url|twitter:image)["']/i,
  ];
  for (const re of patterns) {
    const m = re.exec(html);
    if (m) {
      const u = siteRelative(site, m[1]);
      if (u) return u;
    }
  }
  return null;
}

function generate() {
  const cfg = loadConfig();
  const site = cfg.site;
  const pages = cfg.pages || {};
  const products = loadProducts();

  if (!fs.existsSync(SITEMAP_FILE)) {
    throw new Error("sitemap.xml is missing — run seo/apply-seo.js first");
  }
  const sitemapLocs = [...fs.readFileSync(SITEMAP_FILE, "utf8").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) =>
    m[1].replace(/&amp;/g, "&").trim()
  );
  if (!sitemapLocs.length) throw new Error("sitemap.xml has no <loc> URLs");

  const entries = []; // { loc, images: [ { loc } ] }
  const dead = [];
  const noImages = [];

  const push = (loc, images) => {
    const list = [];
    for (const raw of images) {
      const rel = siteRelative(site, raw);
      if (!rel) continue;
      const url = absUrl(site, rel);
      if (!url) continue;
      if (!isRemote(url)) {
        const f = localFile(site, url);
        if (!f || !fs.existsSync(f)) {
          dead.push(url);
          continue;
        }
      }
      if (!list.includes(url)) list.push(url);
    }
    if (!list.length) {
      noImages.push(loc);
      return;
    }
    entries.push({ loc, images: list });
  };

  // Product page lookup by slug (only when the page exists on disk).
  const productBySlug = new Map();
  for (const p of products) {
    const slug = slugifyName(p.name);
    if (fs.existsSync(path.join(ROOT, "products", slug + ".html"))) {
      productBySlug.set("products/" + slug + ".html", p);
    }
  }

  const catImages = (key) => {
    const k = String(key || "").toLowerCase().trim();
    if (!k) return [];
    if (k === "special") return products.filter((p) => Number(p.oldPrice || 0) > 0);
    const keys = new Set([k, CATEGORY_ALIASES[k]].filter(Boolean));
    return products.filter((p) => keys.has(String(p.category || "").toLowerCase()));
  };

  for (const loc of sitemapLocs) {
    const { rel, file } = pageFile(site, loc);
    if (!fs.existsSync(file)) {
      throw new Error("REFUSING to write image-sitemap.xml: sitemap URL has no local file: " + loc + " -> " + rel);
    }
    const html = fs.readFileSync(file, "utf8");

    // 1) Product page → that product's own photo.
    const product = productBySlug.get(rel);
    if (product) {
      push(loc, [product.image]);
      continue;
    }

    const images = [];

    // 2) Category page → its catalogue photos (or visible photos if empty).
    const cfgPage = pages[rel] || {};
    const bodyCatMatch = /<body\b[^>]*\bdata-category=["']([^"']+)["']/i.exec(html);
    const categoryKey = cfgPage.type === "category" ? cfgPage.category : bodyCatMatch ? bodyCatMatch[1] : "";
    if (categoryKey) {
      const matched = catImages(categoryKey);
      if (matched.length) {
        for (const p of matched.slice(0, MAX_IMAGES_PER_CATEGORY)) images.push(p.image);
      }
    }

    // 3) Visible /uploads/ photos from the HTML itself.
    for (const img of extractUploadImages(site, html)) {
      if (!images.includes(img)) images.push(img);
      if (images.length >= MAX_IMAGES_PER_CATEGORY) break;
    }

    // 4) Fallback to the page's own social image so every sitemap URL is listed.
    if (!images.length) {
      const og = extractOgImage(site, html) || site.ogImage;
      if (og) images.push(og);
    }

    push(loc, images);
  }

  if (dead.length) {
    throw new Error(
      "REFUSING to write image-sitemap.xml: " + dead.length +
      " image(s) have no file on disk:\n  " + dead.slice(0, 10).join("\n  ")
    );
  }
  if (noImages.length) {
    throw new Error(
      "REFUSING to write image-sitemap.xml: " + noImages.length +
      " sitemap page(s) have no image:\n  " + noImages.slice(0, 10).join("\n  ")
    );
  }

  // Stable order so re-running never produces a noisy diff.
  entries.sort((a, b) => a.loc.localeCompare(b.loc));

  const blocks = entries.map((e) =>
    [
      "  <url>",
      `    <loc>${esc(e.loc)}</loc>`,
      ...e.images.map((img) => [
        "    <image:image>",
        `      <image:loc>${esc(img)}</image:loc>`,
        "    </image:image>",
      ].join("\n")),
      "  </url>",
    ].join("\n")
  );

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
    '        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
    blocks.join("\n"),
    "</urlset>",
    "",
  ].join("\n");

  fs.writeFileSync(OUT_FILE, xml, "utf8");
  const totalImgs = entries.reduce((n, e) => n + e.images.length, 0);
  console.log("  image-sitemap.xml written (" + entries.length + " pages, " + totalImgs + " images)");
}

module.exports = { generate };

if (require.main === module) generate();
