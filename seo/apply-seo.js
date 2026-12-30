/**
 * apply-seo.js — Applies SEO meta tags, Open Graph, Twitter cards and
 * JSON-LD structured data to every HTML page using seo/keywords.json as the
 * single source of truth. Also generates robots.txt and sitemap.xml.
 *
 * Usage:
 *   node seo/apply-seo.js
 *
 * Refresh keywords: edit seo/keywords.json, then re-run this script.
 * It is idempotent — old SEO blocks are detected by markers and replaced.
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const KEYWORDS_FILE = path.join(__dirname, "keywords.json");
const MARKER_START = "<!-- SEO-BLOCK-START -->";
const MARKER_END = "<!-- SEO-BLOCK-END -->";
const JSONLD_START = "<!-- SEO-JSONLD-START -->";
const JSONLD_END = "<!-- SEO-JSONLD-END -->";
const COOKIE_START = "<!-- COOKIE-START -->";
const COOKIE_END = "<!-- COOKIE-END -->";

function loadConfig() {
  return JSON.parse(fs.readFileSync(KEYWORDS_FILE, "utf8"));
}

function loadProducts() {
  const file = path.join(ROOT, "js", "products.js");
  if (fs.existsSync(file)) {
    const src = fs.readFileSync(file, "utf8");
    const arr = src.match(/window\.GIFT_PRODUCTS\s*=\s*(\[[\s\S]*?\]);/);
    if (arr) {
      try {
        const parsed = JSON.parse(arr[1]);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) {}
    }
  }
  const seed = path.join(ROOT, "data", "products.json");
  try {
    const parsed = JSON.parse(fs.readFileSync(seed, "utf8"));
    if (Array.isArray(parsed)) return parsed;
  } catch (e) {}
  const products = [];
  if (!fs.existsSync(file)) return products;
  const src = fs.readFileSync(file, "utf8");
  const re = /{ id: (\d+), name: "([^"]+)", category: "([^"]+)", price: (\d+)/g;
  let m;
  while ((m = re.exec(src)) !== null) {
    products.push({ id: +m[1], name: m[2], category: m[3], price: +m[4] });
  }
  return products;
}

function esc(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function buildMetaBlock(page, cfg, site) {
  const url = page === "index.html" ? site.url + "/" : site.url + "/" + page;
  const title = cfg.title;
  const desc = cfg.description;
  const lines = [MARKER_START];

  if (cfg.type === "admin") {
    lines.push('<meta name="robots" content="noindex, nofollow">');
  } else {
    lines.push('<meta name="robots" content="index, follow, max-image-preview:large">');
  }

  if (site.googleVerification) {
    lines.push(`<meta name="google-site-verification" content="${esc(site.googleVerification)}">`);
  }
  if (site.bingVerification) {
    lines.push(`<meta name="msvalidate.01" content="${esc(site.bingVerification)}">`);
  }

  if (cfg.keywords && cfg.keywords.length) {
    lines.push(`<meta name="keywords" content="${esc(cfg.keywords.join(", "))}">`);
  }

  lines.push(`<link rel="canonical" href="${url}">`);
  if (cfg.type !== "admin") {
    const altHreflang = String(site.locale || "en_IN").toLowerCase().replace("_", "-") || "en-in";
    lines.push(`<link rel="alternate" hreflang="${altHreflang}" href="${url}">`);
    lines.push(`<link rel="alternate" hreflang="x-default" href="${url}">`);
  }
  lines.push(`<meta property="og:site_name" content="${site.name}">`);
  lines.push(`<meta property="og:title" content="${esc(title)}">`);
  lines.push(`<meta property="og:description" content="${esc(desc)}">`);
  lines.push(`<meta property="og:url" content="${url}">`);
  lines.push(`<meta property="og:type" content="website">`);
  lines.push(`<meta property="og:locale" content="${site.locale}">`);
  const ogImage = cfg.ogImage || site.ogImage;
  if (ogImage) {
    lines.push(`<meta property="og:image" content="${ogImage}">`);
    lines.push(`<meta property="og:image:width" content="1200">`);
    lines.push(`<meta property="og:image:height" content="800">`);
  }
  lines.push('<meta name="twitter:card" content="summary_large_image">');
  lines.push(`<meta name="twitter:title" content="${esc(title)}">`);
  lines.push(`<meta name="twitter:description" content="${esc(desc)}">`);
  if (ogImage) lines.push(`<meta name="twitter:image" content="${ogImage}">`);

  lines.push(MARKER_END);
  return lines.join("\n");
}

function breadcrumbList(items) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: it.url,
    })),
  };
}

function sitePartOf(site) {
  return { "@type": "WebSite", name: site.name, url: site.url };
}

function siteBase(site) {
  return String(site.url).replace(/\/+$/, "");
}

function postalAddress(site) {
  if (site.streetAddress || site.postalCode || site.addressLocality) {
    return {
      "@type": "PostalAddress",
      streetAddress: site.streetAddress || site.address,
      addressLocality: site.addressLocality || "Delhi",
      addressRegion: site.addressRegion || site.addressLocality || "Delhi",
      postalCode: site.postalCode || "110095",
      addressCountry: site.addressCountry || "IN",
    };
  }
  return site.address
    ? { "@type": "PostalAddress", streetAddress: site.address, addressCountry: "IN" }
    : undefined;
}

function sameAsList(site) {
  return Array.isArray(site.sameAs) && site.sameAs.length ? site.sameAs : undefined;
}

function organizationNode(site, description) {
  const base = siteBase(site);
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": base + "/#organization",
    name: site.name,
    url: base + "/",
    logo: { "@type": "ImageObject", url: site.logo || base + "/logo.svg" },
    description,
    telephone: site.phone || undefined,
    email: site.email || undefined,
    address: postalAddress(site),
    areaServed: { "@type": "Country", name: "India" },
    sameAs: sameAsList(site),
    contactPoint: site.phone || site.email
      ? {
          "@type": "ContactPoint",
          contactType: "customer service",
          telephone: site.phone || undefined,
          email: site.email || undefined,
          areaServed: "IN",
          availableLanguage: ["en", "hi"],
        }
      : undefined,
  };
}

function giftShopNode(site, description) {
  const base = siteBase(site);
  return {
    "@context": "https://schema.org",
    "@type": "GiftShop",
    "@id": base + "/#store",
    name: site.name,
    url: base + "/",
    image: site.ogImage || undefined,
    logo: { "@type": "ImageObject", url: site.logo || base + "/logo.svg" },
    description,
    telephone: site.phone || undefined,
    email: site.email || undefined,
    address: postalAddress(site),
    areaServed: { "@type": "Country", name: "India" },
    parentOrganization: { "@id": base + "/#organization" },
    sameAs: sameAsList(site),
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
        opens: "09:00",
        closes: "21:00",
      },
    ],
  };
}

/* Merchant listing / organic shopping structured data. The store delivers
   within India only (INR checkout + Indian pincodes), with free standard
   delivery and a 24-hour damage/wrong-item return window per refund-policy.html. */
function shippingDetails(site) {
  return {
    "@type": "OfferShippingDetails",
    shippingRate: {
      "@type": "MonetaryAmount",
      value: "0",
      currency: site.currency || "INR",
    },
    shippingDestination: {
      "@type": "DefinedRegion",
      addressCountry: "IN",
    },
    deliveryTime: {
      "@type": "ShippingDeliveryTime",
      handlingTime: {
        "@type": "QuantitativeValue",
        minValue: 0,
        maxValue: 1,
        unitCode: "DAY",
      },
      transitTime: {
        "@type": "QuantitativeValue",
        minValue: 1,
        maxValue: 3,
        unitCode: "DAY",
      },
    },
  };
}

function merchantReturnPolicy(site) {
  return {
    "@type": "MerchantReturnPolicy",
    applicableCountry: "IN",
    returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
    merchantReturnDays: 1,
    returnMethod: "https://schema.org/ReturnByMail",
    returnFees: "https://schema.org/FreeReturn",
    refundType: "https://schema.org/FullRefund",
    merchantReturnLink: (site.url || "https://gift-ora.online").replace(/\/$/, "") + "/refund-policy.html",
  };
}

function buildJsonLd(page, cfg, site, products) {
  if (cfg.type === "admin") return null;

  const base = siteBase(site);
  const url = page === "index.html" ? base + "/" : base + "/" + page;
  const blocks = [];

  if (cfg.type === "home") {
    blocks.push({
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": base + "/#website",
      name: site.name,
      url: base + "/",
      description: cfg.description,
      publisher: { "@id": base + "/#organization" },
      potentialAction: {
        "@type": "SearchAction",
        target: { "@type": "EntryPoint", urlTemplate: base + "/?q={search_term_string}" },
        "query-input": {
          "@type": "PropertyValueSpecification",
          valueRequired: true,
          valueName: "search_term_string",
        },
      },
    });
    blocks.push(organizationNode(site, cfg.description));
    blocks.push(giftShopNode(site, cfg.description));
  } else {
    const pageName = cfg.category || cfg.title.split(" — ")[0];
    blocks.push(breadcrumbList([
      { name: "Home", url: site.url + "/" },
      { name: pageName, url },
    ]));

    if (cfg.type === "category") {
      const pageType = cfg.category === "Special Offers" || cfg.category === "Festival Offer" || cfg.category === "Combo Offers"
        ? "CollectionPage" : "CollectionPage";
      const matched = cfg.category
        ? products.filter((p) => p.category && cfg.category.toLowerCase().includes(p.category.toLowerCase()) && Number(p.price) > 0)
        : [];
      const collection = {
        "@context": "https://schema.org",
        "@type": pageType,
        name: cfg.title,
        description: cfg.description,
        url,
        isPartOf: sitePartOf(site),
      };
      if (matched.length) {
        collection.mainEntity = {
          "@type": "ItemList",
          itemListElement: matched.map((p, i) => ({
            "@type": "ListItem",
            position: i + 1,
            item: {
              "@type": "Product",
              name: p.name,
              image: p.image ? `${site.url.replace(/\/$/, "")}${p.image}` : site.ogImage,
              offers: {
                "@type": "Offer",
                price: String(p.price),
                priceCurrency: site.currency,
                availability: "https://schema.org/InStock",
                shippingDetails: shippingDetails(site),
                hasMerchantReturnPolicy: merchantReturnPolicy(site),
              },
            },
          })),
        };
      }
      blocks.push(collection);
    } else if (cfg.type === "about") {
      blocks.push({
        "@context": "https://schema.org",
        "@type": "AboutPage",
        name: cfg.title,
        description: cfg.description,
        url,
        isPartOf: sitePartOf(site),
        about: { "@type": "Organization", "@id": base + "/#organization", name: site.name, url: base + "/" },
      });
    } else if (cfg.type === "contact") {
      blocks.push({
        "@context": "https://schema.org",
        "@type": "ContactPage",
        name: cfg.title,
        description: cfg.description,
        url,
        isPartOf: sitePartOf(site),
        mainEntity: {
          "@type": "Organization",
          "@id": base + "/#organization",
          name: site.name,
          url: base + "/",
          logo: { "@type": "ImageObject", url: site.logo || base + "/logo.svg" },
          telephone: site.phone || undefined,
          email: site.email || undefined,
          address: postalAddress(site),
          areaServed: { "@type": "Country", name: "India" },
          sameAs: sameAsList(site),
          contactPoint: {
            "@type": "ContactPoint",
            telephone: site.phone,
            email: site.email,
            contactType: "customer service",
            areaServed: "IN",
            availableLanguage: ["en", "hi"],
          },
        },
      });
    } else {
      blocks.push({
        "@context": "https://schema.org",
        "@type": "WebPage",
        name: cfg.title,
        description: cfg.description,
        url,
        isPartOf: sitePartOf(site),
      });
    }
  }

  return "[\n" + blocks.map((b) => JSON.stringify(b, null, 2)).join(",\n") + "\n]";
}

function replaceBlock(html, start, end, block) {
  const re = new RegExp(`[\\t ]*${escapeRegExp(start)}[\\s\\S]*?${escapeRegExp(end)}[\\t ]*\\n?`);
  const removed = html.replace(re, "");
  if (block === null) return removed;
  const anchor = "</head>";
  const idx = removed.indexOf(anchor);
  if (idx === -1) throw new Error("</head> not found");
  return removed.slice(0, idx) + block + "\n" + removed.slice(idx);
}

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function injectMeta(html, block) {
  const re = /<meta name="viewport" content="[^"]+">(\r?\n\t<meta name="theme-color" content="[^"]+">)?/;
  const m = html.match(re);
  if (!m) throw new Error("viewport meta not found");
  const next = '<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">';
  return html.replace(m[0], next + '\n\t<meta name="theme-color" content="#7c3aed">\n' + block);
}

function todayIso() {
  const d = new Date();
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}

function writeRobots(site) {
  const content = [
    "User-agent: *",
    "Allow: /",
    "",
    "Disallow: /admin.html",
    "Disallow: /checkout-preview.html",
    "Disallow: /banner-template.html",
    "Disallow: /blog-template.html",
    "Disallow: /data/",
    "Disallow: /seo/",
    "",
    `Sitemap: ${site.url}/sitemap.xml`,
    `Sitemap: ${site.url}/image-sitemap.xml`,
    "",
    "User-agent: GPTBot",
    "Allow: /",
    "",
    "User-agent: ChatGPT-User",
    "Allow: /",
    "",
    "User-agent: OAI-SearchBot",
    "Allow: /",
    "",
    "User-agent: PerplexityBot",
    "Allow: /",
    "",
    "User-agent: CCBot",
    "Allow: /",
    "",
    "User-agent: ClaudeBot",
    "Allow: /",
    "",
    "User-agent: Google-Extended",
    "Allow: /",
    "",
    "User-agent: Applebot-Extended",
    "Allow: /",
    "",
  ].join("\n");
  fs.writeFileSync(path.join(ROOT, "robots.txt"), content, "utf8");
  console.log("  robots.txt written");
}

function writeSitemap(site, pages, extraUrls = [], sitemapOnly = {}) {
  const lastmod = todayIso();
  const urlSet = new Map();

  // lastmod must reflect a real content change. Filesystem mtime is useless
  // here: a fresh clone, a checkout or a plain `touch` stamps every file with
  // the current time, which would mark the entire site as modified on every
  // regeneration. Resolve the date from git instead, and only fall back to
  // "today" when the file genuinely differs from the last commit.
  let gitUsable = null;
  const git = (args) => {
    if (gitUsable === false) return null;
    try {
      const out = require("child_process").execSync("git " + args, {
        cwd: ROOT,
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
        maxBuffer: 8 * 1024 * 1024,
      });
      gitUsable = true;
      return out;
    } catch (e) {
      gitUsable = false;
      return null;
    }
  };
  const gitArgs = (f) => " -- " + JSON.stringify(f.split(path.sep).join("/"));

  const fileDate = (file) => {
    const abs = path.join(ROOT, file);
    if (!fs.existsSync(abs)) return lastmod;

    const rel = file.split(path.sep).join("/");
    const status = git("status --porcelain" + gitArgs(rel));
    if (status !== null) {
      // Uncommitted or untracked => content changed now.
      if (status.trim() !== "") return lastmod;
      const committed = git("log -1 --format=%cs" + gitArgs(rel));
      if (committed && committed.trim()) return committed.trim();
      return lastmod;
    }

    try {
      const d = fs.statSync(abs).mtime;
      return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    } catch (e) {
      return lastmod;
    }
  };

  const addUrl = (loc, priority, changefreq, file) => {
    urlSet.set(loc, { priority: String(priority || "0.5"), changefreq: changefreq || "weekly", file });
  };

  const pageUrl = (file) => (file === "index.html" ? site.url + "/" : site.url + "/" + file);

  for (const [file, c] of Object.entries(pages)) {
    if (!c.sitemap) continue;
    addUrl(pageUrl(file), c.sitemap.priority, c.sitemap.changefreq, file);
  }

  for (const u of extraUrls) {
    addUrl(u.loc, u.priority, u.changefreq);
  }

  for (const [file, c] of Object.entries(sitemapOnly)) {
    // Guards: never advertise a URL that has no actual file on disk.
    // A stale/removed product or page must NOT appear in the sitemap,
    // otherwise Google/Bing crawl it and report 404s. This prevents the
    // "orphaned product slug" bug from ever recurring.
    const onDisk = fs.existsSync(path.join(ROOT, file));
    if (!onDisk) {
      console.warn("  [sitemap] skipped (no file on disk): " + file);
      continue;
    }
    addUrl(site.url + "/" + file, c.priority, c.changefreq, file);
  }

  const excluded = ["admin.html", "product.html", "404.html", "checkout-preview.html", "banner-template.html", "blog-template.html", "logos/logo-concepts.html", "banner-eggless-bold.html", "banner-eggless-cakes-clean.html", "banner-eggless-cakes-pro.html", "banner-eggless-cakes.html", "banner-eggless-simple.html", "banner-eggless-strong.html", "eggless-cakes-banner.html", "banner-eggless-cake-preview.html"];
  // Only root-level *.html and the products/ directory may appear in the
  // sitemap. Any other folder (a separate project dropped into the repo,
  // uploads, previews, ...) is rejected by construction so a foreign page can
  // never be advertised as a public URL again.
  const ALLOWED_SUBDIRS = new Set(["products"]);
  const walk = (dir) => {
    for (const f of fs.readdirSync(dir)) {
      const full = path.join(dir, f);
      const rel = path.relative(ROOT, full).replace(/\\/g, "/");
      if (fs.statSync(full).isDirectory()) {
        if (dir === ROOT && ALLOWED_SUBDIRS.has(f)) walk(full);
        else if (dir !== ROOT && f.endsWith(".html")) continue;
        continue;
      }
      if (!f.endsWith(".html")) continue;
      if (/^google[0-9a-f]{8,}\.html$/i.test(f) || /^ms[0-9a-f]{8,}\.txt$/i.test(f)) continue;
      if (!excluded.includes(rel) && !urlSet.has(pageUrl(rel))) {
        addUrl(pageUrl(rel), "0.5", "weekly", rel);
      }
    }
  };
  try {
    walk(ROOT);
  } catch (e) {
    console.error("  sitemap filesystem scan error:", e.message);
  }

  // ---- Final integrity gate ------------------------------------------------
  // Every URL about to be published must map to a real file on disk. If one
  // does not, ABORT the write instead of shipping a sitemap with dead URLs
  // (the "orphaned slug" / mixed-project mistake).
  const missing = [];
  for (const loc of urlSet.keys()) {
    const rel = loc.replace(/^https?:\/\/[^/]+/, "");
    const candidate = (rel === "/" || rel === "") ? "index.html" : rel.replace(/^\//, "");
    if (!fs.existsSync(path.join(ROOT, candidate))) missing.push(loc);
  }
  if (missing.length > 0) {
    throw new Error(
      "REFUSING to write sitemap.xml: " + missing.length + " URL(s) have no file on disk:\n  " +
      missing.slice(0, 10).join("\n  ") + "\nFix or remove them before regenerating the sitemap."
    );
  }

  const sorted = [...urlSet.entries()].sort((a, b) => {
    const pa = parseFloat(a[1].priority) || 0;
    const pb = parseFloat(b[1].priority) || 0;
    if (pb !== pa) return pb - pa;
    return a[0].localeCompare(b[0]);
  });

  const urls = sorted.map(([loc, m]) => [
    "  <url>",
    `    <loc>${esc(loc)}</loc>`,
    `    <lastmod>${m.file ? fileDate(m.file) : lastmod}</lastmod>`,
    `    <changefreq>${m.changefreq}</changefreq>`,
    `    <priority>${m.priority}</priority>`,
    "  </url>",
  ].join("\n"));

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    urls.join("\n"),
    "</urlset>",
    "",
  ].join("\n");
  fs.writeFileSync(path.join(ROOT, "sitemap.xml"), xml, "utf8");
  console.log("  sitemap.xml written (" + sorted.length + " URLs)");
}

function injectTitleDescription(html, cfg) {
  const title = cfg.title.replace(/&/g, "&amp;");
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${title}</title>`);
  const descRe = /<meta name="description" content="[^"]*">/;
  if (descRe.test(html)) {
    html = html.replace(descRe, `<meta name="description" content="${esc(cfg.description)}">`);
  }
  return html;
}

function cookieBannerBlock(prefix, includeTrack) {
  const lines = [
    COOKIE_START,
    '<div class="cookie-banner" id="cookieBanner" role="dialog" aria-label="Cookie consent" aria-hidden="true">',
    '\t<div class="cookie-banner-inner">',
    '\t\t<div class="cookie-banner-text">',
    '\t\t\t<span class="cookie-banner-icon" aria-hidden="true">🍪</span>',
    `\t\t\t<p>We use cookies to keep your cart saved and improve your experience. <a href="${prefix}privacy-policy.html">See our Privacy Policy</a>.</p>`,
    "\t\t</div>",
    "\t\t<div class=\"cookie-banner-actions\">",
    '\t\t\t<button type="button" class="cookie-btn cookie-btn-ghost" data-cookie-decline>Decline</button>',
    '\t\t\t<button type="button" class="cookie-btn cookie-btn-primary" data-cookie-accept>Accept All</button>',
    "\t\t</div>",
    "\t</div>",
    "</div>",
    `<script src="${prefix}js/cookies.js"></script>`,
  ];
  if (includeTrack) lines.push(`<script src="${prefix}js/track.js"></script>`);
  lines.push(`<script src="${prefix}js/analytics.js" defer></script>`);
  lines.push(`<script src="${prefix}js/footer.js?v=1" defer></script>`);
  lines.push(COOKIE_END);
  return lines.join("\n");
}

function injectCookieConsent(html, page) {
  const prefix = page.startsWith("products/") ? "../" : "";
  html = replaceBlock(html, COOKIE_START, COOKIE_END, null);
  const idx = html.lastIndexOf("</body>");
  if (idx === -1) throw new Error("</body> not found in " + page);
  return html.slice(0, idx) + cookieBannerBlock(prefix, page !== "admin.html") + "\n" + html.slice(idx);
}

function injectCookieSettingsLink(html) {
  if (html.indexOf("data-cookie-settings") !== -1) return html;
  const re = /([ \t]*)<li><a href="(?:\.\.\/)?privacy-policy\.html">Privacy Policy<\/a><\/li>/;
  return html.replace(re, (m, indent) =>
    m + "\n" + indent + '<li><a href="#" data-cookie-settings>Cookie Preferences</a></li>'
  );
}

function apply() {
  const cfg = loadConfig();
  const site = cfg.site;
  const pages = cfg.pages;
  const products = loadProducts();

  console.log("Applying SEO from seo/keywords.json ...");

  for (const [file, pageCfg] of Object.entries(pages)) {
    const filePath = path.join(ROOT, file);
    if (!fs.existsSync(filePath)) {
      console.log("  SKIP (missing): " + file);
      continue;
    }
    let html = fs.readFileSync(filePath, "utf8");
    const before = html;

    html = injectTitleDescription(html, pageCfg);

    const metaBlock = buildMetaBlock(file, pageCfg, site);
    html = replaceBlock(html, MARKER_START, MARKER_END, null);
    html = injectMeta(html, metaBlock);

    const jsonLd = buildJsonLd(file, pageCfg, site, products);
    html = replaceBlock(html, JSONLD_START, JSONLD_END, null);
    if (jsonLd !== null) {
      const block = JSONLD_START + "\n<script type=\"application/ld+json\">\n" + jsonLd + "\n</script>\n" + JSONLD_END;
      html = replaceBlock(html, JSONLD_START, JSONLD_END, block);
    }

    html = injectCookieSettingsLink(html);
    html = injectCookieConsent(html, file);

    if (html !== before) {
      fs.writeFileSync(filePath, html, "utf8");
      console.log("  updated: " + file);
    }
  }

  writeRobots(site);
  writeSitemap(site, pages, [], cfg.sitemapOnly || {});
  console.log("Done. Re-run this script any time after editing seo/keywords.json.");
}

module.exports = { apply, buildJsonLd, shippingDetails, merchantReturnPolicy, loadConfig, loadProducts, esc, writeRobots, writeSitemap, todayIso, injectCookieConsent, injectCookieSettingsLink };

if (require.main === module) apply();
