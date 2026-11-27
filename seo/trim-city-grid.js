#!/usr/bin/env node
/**
 * trim-city-grid.js
 *
 * PROBLEM
 * The sitewide footer carried a link to all 100 city delivery pages on every
 * one of the 365 HTML pages. That is ~100 identical boilerplate links per page
 * (about half of every page's internal links), which flattens the link graph
 * and makes the city set read as a templated directory.
 *
 * WHAT THIS DOES
 * Trims the static footer grid to the "All India" hub + the 13 largest metros.
 * Nothing is deleted and nothing is deindexed:
 *   - gift-delivery-india.html keeps the complete 100-link list (crawl path)
 *   - sitemap.xml and robots.txt are never touched
 *   - every city page stays reachable from the hub and stays in the sitemap
 *   - js/footer.js re-hydrates the full list from js/cities.json at runtime,
 *     so the footer's "search your city" box still covers all 100
 *
 * Regenerates js/cities.json from the hub page, which is the single source of
 * truth for the city set.
 *
 * Idempotent. Usage:
 *   node seo/trim-city-grid.js          # rewrite pages
 *   node seo/trim-city-grid.js --check  # exit 1 if any page is untrimmed
 *   node seo/trim-city-grid.js --dry    # report only
 */

"use strict";

const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const HUB_PAGE = "gift-delivery-india.html";
const FEED = path.join(ROOT, "js", "cities.json");

/* Largest metros kept in the static footer. Ordered alphabetically to match
   the existing footer ordering, so the trimmed list looks native. */
const TOP_SLUGS = [
  "ahmedabad",
  "bengaluru",
  "chandigarh",
  "chennai",
  "delhi",
  "delhi-ncr",
  "hyderabad",
  "jaipur",
  "kochi",
  "kolkata",
  "lucknow",
  "mumbai",
  "pune",
];

const DRY = process.argv.includes("--dry") || process.argv.includes("--check");
const CHECK = process.argv.includes("--check");

const GRID_RE = /(<ul class="gt-citygrid"[^>]*>)([\s\S]*?)<\/ul>/;
const ITEM_RE = /<li([^>]*)><a href="([^"]+)">([^<]+)<\/a><\/li>/g;

function eolOf(s) {
  return s.includes("\r\n") ? "\r\n" : "\n";
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/* Read the authoritative city list out of the hub page's footer grid. */
function readHubCities() {
  const html = fs.readFileSync(path.join(ROOT, HUB_PAGE), "utf8");
  const m = html.match(GRID_RE);
  if (!m) throw new Error(HUB_PAGE + ": city grid not found");

  const cities = [];
  for (const [, attrs, href, name] of m[2].matchAll(ITEM_RE)) {
    const slugMatch = href.match(/(?:\.\.\/)?gift-delivery-([a-z-]+)\.html$/);
    if (!slugMatch) continue;
    if (/class="hub"/.test(attrs)) continue; // "All India" hub link
    cities.push({ slug: slugMatch[1], name: name.trim() });
  }
  if (cities.length < 2) throw new Error(HUB_PAGE + ": parsed only " + cities.length + " cities");
  return cities;
}

function htmlFiles() {
  const out = [];
  for (const f of fs.readdirSync(ROOT)) {
    if (f.endsWith(".html")) out.push(f);
  }
  const prod = path.join(ROOT, "products");
  if (fs.existsSync(prod)) {
    for (const f of fs.readdirSync(prod)) {
      if (f.endsWith(".html")) out.push("products/" + f);
    }
  }
  return out;
}

/* Build the replacement grid inner HTML, mirroring add-cities.js formatting. */
function buildInner(openTag, inner, eol, cities) {
  const liMatch = inner.match(/([ \t]*)<li/);
  const indent = liMatch ? liMatch[1] : "";
  const prefixMatch = inner.match(/<li[^>]*>\s*<a href="((?:\.\.\/)?)gift-delivery-/);
  const prefix = prefixMatch ? prefixMatch[1] : "";
  const keepHub = /<li class="hub">/.test(inner);

  const top = cities.filter((c) => TOP_SLUGS.includes(c.slug));

  const lines = [];
  if (keepHub) {
    lines.push(`<li class="hub"><a href="${prefix}gift-delivery-india.html">All India</a></li>`);
  }
  for (const c of top) {
    lines.push(`${indent}<li><a href="${prefix}gift-delivery-${c.slug}.html">${escapeHtml(c.name)}</a></li>`);
  }

  const closeIndent = (inner.match(/([ \t]*)$/) || ["", ""])[1];

  return `${openTag}${eol}${lines.join(eol)}${eol}${closeIndent}</ul>`;
}

function main() {
  const cities = readHubCities();
  const missing = TOP_SLUGS.filter((s) => !cities.some((c) => c.slug === s));
  if (missing.length) throw new Error("TOP_SLUGS not present in city list: " + missing.join(", "));

  /* Keep the runtime feed complete and in the same alphabetical order. */
  const feedBody = JSON.stringify(cities, null, 2) + "\n";
  let feedChanged = true;
  if (fs.existsSync(FEED)) feedChanged = fs.readFileSync(FEED, "utf8") !== feedBody;
  if (feedChanged && !DRY) fs.writeFileSync(FEED, feedBody, "utf8");

  const files = htmlFiles();
  const changed = [];
  const skipped = [];

  for (const rel of files) {
    const file = path.join(ROOT, rel);
    const html = fs.readFileSync(file, "utf8");
    const m = html.match(GRID_RE);
    if (!m) {
      skipped.push(rel);
      continue;
    }
    /* Hub page deliberately keeps the full list: it is the crawl path to every
       city page and must never be trimmed. */
    if (rel.split(path.sep).join("/") === HUB_PAGE) continue;

    const eol = eolOf(html);
    const replacement = buildInner(m[1], m[2], eol, cities);
    if (replacement === m[0]) continue; // already trimmed

    changed.push(rel);
    if (!DRY) fs.writeFileSync(file, html.replace(GRID_RE, replacement), "utf8");
  }

  console.log("City delivery footer grid");
  console.log("------------------------------------------------------------------");
  console.log("  cities in hub list      : " + cities.length);
  console.log("  kept in static footer   : " + TOP_SLUGS.length + " (+ All India hub)");
  console.log("  js/cities.json          : " + (feedChanged ? (DRY ? "would update" : "updated") : "unchanged"));
  console.log("  pages trimmed           : " + changed.length + (DRY ? " (would change)" : ""));
  console.log("  pages without a grid    : " + skipped.length);
  console.log("  hub page (full list)    : " + HUB_PAGE);

  if (CHECK) {
    if (changed.length || feedChanged) {
      console.error("\nRESULT: FAIL — " + changed.length + " page(s) still carry the full city grid. Run: node seo/trim-city-grid.js");
      process.exit(1);
    }
    console.log("\nRESULT: OK — footer city grid is trimmed on every page.");
    return;
  }

  if (DRY) {
    changed.slice(0, 5).forEach((f) => console.log("    would trim: " + f));
    console.log("\nDRY RUN — nothing written.");
    return;
  }

  console.log("\nDone. Hub page untouched; sitemap.xml and robots.txt not touched.");
}

try {
  main();
} catch (e) {
  console.error("trim-city-grid failed: " + e.message);
  process.exit(1);
}
