// Fails the deploy when city pages lose authored facts or become too templated.

"use strict";

const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

const ROOT = path.resolve(__dirname, "..");
const CITY_IDS = new Set(["about-city", "city-local-guide", "faq"]);
const LIMITS = {
  fullMedian: 0.5,
  fullMax: 0.7,
  cityMedian: 0.3,
  cityMax: 0.6,
};
const errors = [];

function fail(message) {
  errors.push(message);
}

function readJson(relativePath) {
  try {
    return JSON.parse(fs.readFileSync(path.join(ROOT, relativePath), "utf8"));
  } catch (error) {
    fail(`${relativePath}: ${error.message}`);
    return null;
  }
}

function decodeEntities(value) {
  return String(value == null ? "" : value)
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&rsaquo;/gi, "\u203a")
    .replace(/&nbsp;/gi, " ");
}

function visibleText(html) {
  return decodeEntities(
    String(html || "")
      .replace(/<script\b[\s\S]*?<\/script>/gi, " ")
      .replace(/<style\b[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ")
  ).replace(/\s+/g, " ").trim();
}

function mainContent(html) {
  const match = /<main\b[^>]*>([\s\S]*?)<\/main>/i.exec(html);
  return match ? match[1] : "";
}

function citySpecificText(html) {
  const main = mainContent(html);
  const marks = [...main.matchAll(/<(?:section|div)\b[^>]*\bid="([^"]+)"[^>]*>/gi)];
  const parts = [];
  for (let i = 0; i < marks.length; i++) {
    if (!CITY_IDS.has(marks[i][1])) continue;
    const end = i + 1 < marks.length ? marks[i + 1].index : main.length;
    parts.push(main.slice(marks[i].index, end));
  }
  return visibleText(parts.join(" "));
}

function shingles(text) {
  const words = text.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(Boolean);
  const set = new Set();
  for (let i = 0; i + 5 <= words.length; i++) set.add(words.slice(i, i + 5).join(" "));
  return set;
}

function containment(a, b) {
  if (!a.size || !b.size) return 0;
  const small = a.size <= b.size ? a : b;
  const large = a.size <= b.size ? b : a;
  let shared = 0;
  for (const value of small) if (large.has(value)) shared++;
  return shared / small.size;
}

function median(values) {
  if (!values.length) return 0;
  const sorted = values.slice().sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

function comparePages(pages, key) {
  const rows = [];
  for (let i = 0; i < pages.length; i++) {
    for (let j = i + 1; j < pages.length; j++) {
      rows.push({
        a: pages[i].file,
        b: pages[j].file,
        score: containment(pages[i][key], pages[j][key]),
      });
    }
  }
  rows.sort((a, b) => b.score - a.score || a.a.localeCompare(b.a) || a.b.localeCompare(b.b));
  return rows;
}

function countOccurrences(html, needle) {
  return html.split(needle).length - 1;
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function expectedArticle(city) {
  return /^[aeiou]/i.test(city) ? "an" : "a";
}

function validateProfiles(cities, profiles, cityBySlug) {
  if (!Array.isArray(cities) || !profiles || typeof profiles !== "object" || Array.isArray(profiles)) {
    fail("city data or profiles have an invalid top-level shape");
    return;
  }

  const slugs = new Set();
  for (const city of cities) {
    if (!city || typeof city.slug !== "string" || !/^[a-z0-9-]+$/.test(city.slug)) {
      fail(`invalid city-data slug: ${JSON.stringify(city && city.slug)}`);
      continue;
    }
    if (slugs.has(city.slug)) fail(`duplicate city-data slug: ${city.slug}`);
    slugs.add(city.slug);
  }

  for (const slug of slugs) {
    const profile = profiles[slug];
    if (!profile || typeof profile !== "object" || Array.isArray(profile)) {
      fail(`${slug}: missing city profile`);
      continue;
    }
    for (const key of ["known", "spot", "festival"]) {
      if (typeof profile[key] !== "string" || !profile[key].trim()) fail(`${slug}: empty profile ${key}`);
    }
    if (!Array.isArray(profile.nearby)) {
      fail(`${slug}: nearby must be an array`);
      continue;
    }
    const seen = new Set();
    for (const nearby of profile.nearby) {
      if (!slugs.has(nearby)) fail(`${slug}: unknown nearby slug ${nearby}`);
      if (nearby === slug) fail(`${slug}: nearby links to itself`);
      if (seen.has(nearby)) fail(`${slug}: duplicate nearby slug ${nearby}`);
      seen.add(nearby);
    }
  }

  for (const slug of Object.keys(profiles)) {
    if (!slugs.has(slug)) fail(`${slug}: profile has no city-data entry`);
  }

  for (const city of cities) {
    if (!cityBySlug.has(city.slug)) fail(`${city.slug}: city map is incomplete`);
  }
}

function validateFaqSchema(html, file) {
  const faqList = /<div class="faq-list">([\s\S]*?)<\/div>/i.exec(html);
  if (!faqList) {
    fail(`${file}: FAQ list missing`);
    return;
  }
  const visible = [];
  const seen = new Set();
  const itemRe = /<details class="faq-item"[^>]*>\s*<summary>([\s\S]*?)<\/summary>\s*<p>([\s\S]*?)<\/p>\s*<\/details>/gi;
  let match;
  while ((match = itemRe.exec(faqList[1])) !== null) {
    const question = visibleText(match[1]);
    const answer = visibleText(match[2]);
    if (!question || !answer || seen.has(question)) continue;
    seen.add(question);
    visible.push({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } });
  }
  if (!visible.length) {
    fail(`${file}: no visible FAQs found`);
    return;
  }

  let faqNode = null;
  const scriptRe = /<script\b[^>]*\btype=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  while ((match = scriptRe.exec(html)) !== null) {
    let data;
    try {
      data = JSON.parse(match[1]);
    } catch (error) {
      fail(`${file}: invalid JSON-LD (${error.message})`);
      return;
    }
    const nodes = Array.isArray(data) ? data : [data];
    const found = nodes.find((node) => node && node["@type"] === "FAQPage");
    if (found) {
      faqNode = found;
      break;
    }
  }
  if (!faqNode) {
    fail(`${file}: FAQPage JSON-LD missing`);
    return;
  }
  if (JSON.stringify(faqNode.mainEntity || []) !== JSON.stringify(visible)) {
    fail(`${file}: FAQPage JSON-LD does not match visible FAQs`);
  }
}

function validatePage(file, html, city, profile) {
  for (const marker of ["CITY-LOCAL-START", "CITY-LOCAL-END"]) {
    if (countOccurrences(html, `<!-- ${marker} -->`) !== 1) fail(`${file}: expected one ${marker} marker`);
  }
  if (city) {
    for (const marker of ["CITY-LOCAL-FAQ-START", "CITY-LOCAL-FAQ-END"]) {
      if (countOccurrences(html, `<!-- ${marker} -->`) !== 1) fail(`${file}: expected one ${marker} marker`);
    }
  }
  for (const id of CITY_IDS) {
    if (countOccurrences(html, `id="${id}"`) !== 1) fail(`${file}: expected one #${id} section`);
  }

  const text = visibleText(mainContent(html));
  if (!text) fail(`${file}: main content is empty`);
  if (/&amp;(?:amp|lt|gt|quot|#39);/i.test(html)) fail(`${file}: double-escaped HTML entity`);
  if (/\b(?:TODO|TBD|lorem ipsum)\b/i.test(text)) fail(`${file}: placeholder copy`);
  if (/deliver(?:ed|y)[^.<]{0,50}\bare typically delivered\b/i.test(text)) fail(`${file}: repeated delivery wording`);

  if (city) {
    if (city.state === city.name && text.includes(city.name + ", " + city.name)) {
      fail(`${file}: duplicate city/state wording`);
    }
    const articleRe = new RegExp(`\\b(a|an) ${escapeRegExp(city.name)}\\b`, "gi");
    let match;
    while ((match = articleRe.exec(text)) !== null) {
      if (match[1].toLowerCase() !== expectedArticle(city.name)) {
        fail(`${file}: wrong article before ${city.name} ("${match[0]}")`);
      }
    }

    if (profile && !(Array.isArray(city.localGuide) && city.localGuide.length)) {
      const guideMatch = /<!-- CITY-LOCAL-START -->([\s\S]*?)<!-- CITY-LOCAL-END -->/.exec(html);
      const guide = guideMatch ? visibleText(guideMatch[1]) : "";
      for (const key of ["known", "spot", "festival"]) {
        if (!guide.includes(profile[key])) fail(`${file}: local guide is missing profile ${key}`);
      }
      for (const nearby of profile.nearby || []) {
        if (!guideMatch || !guideMatch[1].includes(`href="gift-delivery-${nearby}.html"`)) {
          fail(`${file}: local guide is missing nearby link ${nearby}`);
        }
      }
    }
  }

  validateFaqSchema(html, file);
  return {
    file,
    words: text ? text.split(/\s+/).length : 0,
    full: shingles(text),
    city: shingles(citySpecificText(html)),
  };
}

function runGeneratorCheck() {
  const result = spawnSync(process.execPath, [path.join(__dirname, "enrich-city-unique.js"), "--check"], {
    cwd: ROOT,
    encoding: "utf8",
    maxBuffer: 1024 * 1024,
  });
  if (result.error || result.status !== 0) {
    fail("generated city copy is stale — run node seo/enrich-city-unique.js");
    const detail = (result.stdout || result.stderr || (result.error && result.error.message) || "").trim();
    if (detail) console.error(detail.split(/\r?\n/).slice(0, 12).join("\n"));
  }
}

function main() {
  const cities = readJson("seo/city-data.json");
  const profiles = readJson("seo/city-profiles.json");
  if (!Array.isArray(cities) || !profiles) return finish();

  const cityBySlug = new Map(cities.map((city) => [city.slug, city]));
  validateProfiles(cities, profiles, cityBySlug);
  runGeneratorCheck();

  const expectedFiles = new Set([
    ...cities.map((city) => `gift-delivery-${city.slug}.html`),
    "gift-delivery-delhi-ncr.html",
  ]);
  const actualFiles = fs.readdirSync(ROOT)
    .filter((file) => /^gift-delivery-[a-z0-9-]+\.html$/.test(file) && file !== "gift-delivery-india.html")
    .sort();

  for (const file of expectedFiles) {
    if (!fs.existsSync(path.join(ROOT, file))) fail(`${file}: expected city page is missing`);
  }
  for (const file of actualFiles) {
    if (!expectedFiles.has(file)) fail(`${file}: city page has no city-data/profile entry`);
  }

  const pages = [];
  for (const file of actualFiles) {
    const fullPath = path.join(ROOT, file);
    if (!fs.existsSync(fullPath)) continue;
    const html = fs.readFileSync(fullPath, "utf8");
    const slug = file.slice("gift-delivery-".length, -".html".length);
    const page = validatePage(file, html, cityBySlug.get(slug), profiles[slug]);
    if (page.full.size < 100) fail(`${file}: too little visible text for a reliable overlap measurement`);
    if (page.city.size < 20) fail(`${file}: too little city-specific text for a reliable overlap measurement`);
    pages.push(page);
  }

  const fullRows = comparePages(pages, "full");
  const cityRows = comparePages(pages, "city");
  const metrics = {
    fullMedian: median(fullRows.map((row) => row.score)),
    fullMax: fullRows.length ? fullRows[0].score : 0,
    cityMedian: median(cityRows.map((row) => row.score)),
    cityMax: cityRows.length ? cityRows[0].score : 0,
  };

  if (metrics.fullMedian > LIMITS.fullMedian) fail(`full-page median containment ${percent(metrics.fullMedian)} exceeds ${percent(LIMITS.fullMedian)}`);
  if (metrics.fullMax > LIMITS.fullMax) fail(`full-page maximum containment ${percent(metrics.fullMax)} exceeds ${percent(LIMITS.fullMax)}`);
  if (metrics.cityMedian > LIMITS.cityMedian) fail(`city-section median containment ${percent(metrics.cityMedian)} exceeds ${percent(LIMITS.cityMedian)}`);
  if (metrics.cityMax > LIMITS.cityMax) fail(`city-section maximum containment ${percent(metrics.cityMax)} exceeds ${percent(LIMITS.cityMax)}`);

  console.log(`City uniqueness — ${pages.length} pages, ${cities.length} authored profiles`);
  console.log(`  Full page:       median ${percent(metrics.fullMedian)}, max ${percent(metrics.fullMax)} (limits ${percent(LIMITS.fullMedian)} / ${percent(LIMITS.fullMax)})`);
  console.log(`  City sections:   median ${percent(metrics.cityMedian)}, max ${percent(metrics.cityMax)} (limits ${percent(LIMITS.cityMedian)} / ${percent(LIMITS.cityMax)})`);
  if (fullRows[0]) console.log(`  Closest pair:    ${fullRows[0].a} ~ ${fullRows[0].b}`);
  if (cityRows[0]) console.log(`  Closest local:   ${cityRows[0].a} ~ ${cityRows[0].b}`);
  finish();
}

function percent(value) {
  return (value * 100).toFixed(1) + "%";
}

function finish() {
  if (errors.length) {
    console.error(`\nRESULT: FAIL — ${errors.length} city uniqueness error(s).`);
    for (const error of errors.slice(0, 30)) console.error(`  [ ] ${error}`);
    if (errors.length > 30) console.error(`  ... ${errors.length - 30} more`);
    process.exit(1);
  }
  console.log("\nRESULT: OK — city copy is sufficiently differentiated.");
}

main();
