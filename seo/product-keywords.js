const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const KEYWORDS_TAG = /<meta\s+name="keywords"\s+content="([^"]*)"/i;

function decodeEntities(s) {
  return String(s)
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function normalizeName(s) {
  return String(s).replace(/,/g, " ").replace(/\s+/g, " ").trim().toLowerCase();
}

/* The generated product HTML owns the sitewide-deduped keyword set (each term
   has exactly one owning page). Both the static generator and the runtime
   product renderer reuse that list so they always emit identical keywords and
   never reintroduce cross-page duplicates. If the product was renamed or the
   static file is missing, return null so callers fall back to name-only terms. */
function readStaticProductKeywords(product, slug) {
  try {
    const file = path.join(ROOT, "products", slug + ".html");
    const html = fs.readFileSync(file, "utf8");
    const m = html.match(KEYWORDS_TAG);
    if (!m) return null;
    const kws = m[1]
      .split(",")
      .map((s) => decodeEntities(s).trim())
      .filter(Boolean);
    if (!kws.length) return null;
    if (normalizeName(kws[0]) !== normalizeName(product && product.name)) return null;
    return kws;
  } catch (e) {
    return null;
  }
}

module.exports = { readStaticProductKeywords };
