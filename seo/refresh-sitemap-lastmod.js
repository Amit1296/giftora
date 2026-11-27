#!/usr/bin/env node
/**
 * refresh-sitemap-lastmod.js — set every <lastmod> in sitemap.xml to the page's
 * real change date.
 *
 * The date for a page is the day of the last commit that touched its HTML file.
 * A page with uncommitted edits gets today, because this deploy is the change
 * Google should be told about. This is the same rule writeSitemap() in
 * apply-seo.js uses, but as a standalone pass: it only touches <lastmod> lines,
 * so it never re-applies titles or meta blocks as a side effect.
 *
 * Usage:
 *   node seo/refresh-sitemap-lastmod.js          rewrite sitemap.xml
 *   node seo/refresh-sitemap-lastmod.js --dry    show what would change
 *   node seo/refresh-sitemap-lastmod.js --check  exit 1 when any date is stale
 */
"use strict";

const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const ROOT = path.resolve(__dirname, "..");
const SITEMAP = path.join(ROOT, "sitemap.xml");
const SITE = (process.env.SITE_URL || "https://gift-ora.online").replace(/\/+$/, "");
const DRY = process.argv.includes("--dry");
const CHECK = process.argv.includes("--check");

const today = () => new Date().toISOString().slice(0, 10);

function git(args) {
  return execFileSync("git", args, {
    cwd: ROOT,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
    maxBuffer: 256 * 1024 * 1024,
  });
}

function commitDates() {
  let log;
  try {
    log = git(["log", "--format=__DATE__%cs", "--name-only"]);
  } catch {
    return null;
  }
  const dates = new Map();
  let date = null;
  for (const line of log.split(/\r?\n/)) {
    if (line.startsWith("__DATE__")) {
      date = line.slice("__DATE__".length);
      continue;
    }
    if (!line.trim() || !date) continue;
    if (!dates.has(line)) dates.set(line, date);
  }
  return dates;
}

function changedFiles() {
  try {
    const out = git(["status", "--porcelain"]);
    const files = new Set();
    for (const line of out.split(/\r?\n/)) {
      if (!line.trim()) continue;
      files.add(line.slice(3).trim().split(" -> ").pop());
    }
    return files;
  } catch {
    return null;
  }
}

function pageFile(loc) {
  const rel = loc.startsWith(SITE) ? loc.slice(SITE.length) : loc;
  const clean = rel === "" || rel === "/" ? "index.html" : rel.replace(/^\/+/, "");
  try {
    return decodeURIComponent(clean);
  } catch {
    return clean;
  }
}

function main() {
  if (!fs.existsSync(SITEMAP)) {
    console.error("sitemap.xml not found");
    process.exit(1);
  }
  const xml = fs.readFileSync(SITEMAP, "utf8");
  const dates = commitDates();
  if (!dates) {
    console.error("git history unavailable — cannot resolve real page dates");
    process.exit(1);
  }
  const dirty = changedFiles();

  const wanted = (file) => {
    if (!fs.existsSync(path.join(ROOT, file))) return null;
    const rel = file.split(path.sep).join("/");
    if (dirty && dirty.has(rel)) return today();
    return dates.get(rel) || today();
  };

  const changes = [];
  const updated = xml.replace(/<url>[\s\S]*?<\/url>/g, (block) => {
    const loc = (block.match(/<loc>\s*([^<\s]+?)\s*<\/loc>/) || [])[1];
    if (!loc) return block;
    const want = wanted(pageFile(loc));
    if (!want) return block;
    const current = (block.match(/<lastmod>([^<]*)<\/lastmod>/) || [])[1];
    if (current === want) return block;
    changes.push({ loc: loc.replace(SITE, "") || "/", from: current || "none", to: want });
    if (current !== undefined) {
      return block.replace(/<lastmod>[^<]*<\/lastmod>/, "<lastmod>" + want + "</lastmod>");
    }
    return block.replace(/(<\/loc>\n)/, "$1    <lastmod>" + want + "</lastmod>\n");
  });

  const total = (xml.match(/<url>/g) || []).length;
  if (CHECK) {
    if (changes.length) {
      console.log("stale lastmod on " + changes.length + " of " + total + " sitemap URLs:");
      for (const c of changes.slice(0, 25)) {
        console.log("  " + c.loc + "  " + c.from + " -> " + c.to);
      }
      if (changes.length > 25) console.log("  … and " + (changes.length - 25) + " more");
      console.log("Fix: node seo/refresh-sitemap-lastmod.js");
      process.exit(1);
    }
    console.log("all " + total + " sitemap lastmod dates match git");
    return;
  }

  if (!changes.length) {
    console.log("sitemap.xml already current (" + total + " URLs)");
    return;
  }

  if (DRY) {
    for (const c of changes) console.log("  " + c.loc + "  " + c.from + " -> " + c.to);
    console.log("dry run: " + changes.length + " of " + total + " dates would change");
    return;
  }

  fs.writeFileSync(SITEMAP, updated, "utf8");
  const oldest = changes.reduce((a, c) => (c.to < a ? c.to : a), changes[0].to);
  console.log("sitemap.xml lastmod refreshed: " + changes.length + " of " + total + " URLs (newest " + changes[0].to + ", oldest " + oldest + ")");
}

main();
