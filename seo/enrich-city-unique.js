/**
 * enrich-city-unique.js - fixes "thin / template-based content" on the
 * gift-delivery-<city>.html pages.
 *
 * Each city page carried only ~69 words of unique copy (intro + area chips +
 * 2 FAQs); everything else was byte-identical boilerplate with the city name
 * string-swapped. This script adds two marker-guarded, per-city unique blocks
 * and keeps the FAQ schema in sync with the visible page:
 *
 *   1. CITY-LOCAL block: a "local gifting guide" section inserted between the
 *      CITY-BLOCK and the how-it-works section. Authored facts come from
 *      seo/city-profiles.json; delivery facts come from seo/city-data.json and
 *      data/pincodes.json. Sentence frames vary deterministically per slug.
 *
 *   2. CITY-LOCAL-FAQ block: three profile-driven FAQs appended after
 *      CITY-FAQ-END (outside the enrich-cities.js region, so re-running
 *      enrich-cities.js is safe).
 *
 *   3. Generic FAQ answers: the four city-name-swapped answers are rewritten
 *      with each city's profile, areas, pincode range and delivery window.
 *
 *   4. FAQPage JSON-LD sync: the visible faq-item details are parsed and
 *      written into the existing FAQPage node inside the SEO-JSONLD block.
 *
 * Fact-checking: no invented products, prices or services. Product, payment,
 * tracking, personalised-note and WhatsApp wording is copied from existing
 * site copy; local facts come from city-profiles.json and route facts come
 * from the two data files above.
 *
 * Per-city overrides: a city entry in seo/city-data.json may also carry
 *   "localGuide": ["<p>…</p>", …]  trusted HTML paragraphs for this city only
 *   "localFaqs":  [{"q":"…","a":"…"}, …]  plain-text FAQs for this city only
 * Durgapur uses both to carry hand-authored, city-specific copy.
 *
 * Idempotent - marker regions are replaced, never duplicated. Safe to re-run
 * after seo/add-cities.js or seo/enrich-cities.js.
 *
 * Usage:
 *   node seo/enrich-city-unique.js            # rewrite all city pages
 *   node seo/enrich-city-unique.js --check    # verify only (exit 1 on drift)
 *   node seo/enrich-city-unique.js --only=durgapur  # rewrite one city only
 *
 * NOTE: if seo/add-cities.js ever generates NEW cities, re-run this script
 * afterwards (same rule as seo/dedup-city-copy.js).
 */

const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const CITY_DATA = path.join(__dirname, "city-data.json");
const CITY_PROFILES = path.join(__dirname, "city-profiles.json");
const PINCODES = path.join(ROOT, "data", "pincodes.json");

const CHECK_ONLY = process.argv.includes("--check");
const ONLY_ARG = process.argv.find(function (a) {
  return a.indexOf("--only=") === 0;
});
const ONLY = ONLY_ARG ? new Set(ONLY_ARG.slice(7).split(",").map(function (s) { return s.trim(); }).filter(Boolean)) : null;

function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function unesc(s) {
  return String(s == null ? "" : s)
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&rsaquo;/g, "\u203a")
    .replace(/&nbsp;/g, " ")
    .replace(/<[^>]*>/g, "")
    .trim();
}

function hash(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return h;
}

function pickIdx(h, salt, len) {
  let x = (h ^ Math.imul(salt + 1, 0x9e3779b1)) >>> 0;
  x ^= x >>> 16;
  x = Math.imul(x, 0x85ebca6b) >>> 0;
  x ^= x >>> 13;
  return (x >>> 0) % len;
}

// ---------------------------------------------------------------- helpers

function area(c, i) {
  return c.areas[i % c.areas.length];
}

// ------------------------------------------------- profile data + helpers

let PROFILES = {};
let CITY_BY_SLUG = {};

function article(word) {
  return /^[aeiou]/i.test(word) ? "An" : "A";
}

function cityState(c) {
  return c.state === c.name ? c.name : c.name + ", " + c.state;
}

function pinRange(p) {
  return p ? "pincodes " + p.start + "–" + p.end : "all listed localities";
}

function pinSentence(p) {
  return p
    ? "Pincodes " + p.start + "–" + p.end + " are served."
    : "Every listed locality is served.";
}

function deliverySentence(c) {
  if (c.zone === "ncr") {
    return "Orders placed before the cut-off can reach the receiver the same evening on our same-day route.";
  }
  if (/same day/i.test(c.slaText || "")) {
    return "Orders placed before 5 PM can arrive the same day.";
  }
  return "Parcels are typically delivered " + (c.slaText || "within 48 hours") + ".";
}

function deliveryClause(c) {
  if (c.zone === "ncr") {
    return "can reach the receiver the same evening on our same-day route when ordered before the cut-off";
  }
  if (/same day/i.test(c.slaText || "")) {
    return "can arrive the same day when ordered before 5 PM";
  }
  return "are typically delivered " + (c.slaText || "within 48 hours");
}

function listJoin(items) {
  if (items.length < 2) return items[0] || "";
  if (items.length === 2) return items[0] + " or " + items[1];
  return items.slice(0, -1).join(", ") + ", or " + items[items.length - 1];
}

function nearbySentence(profile) {
  if (!profile.nearby.length) {
    return "Browse the full city-delivery list below if you are sending elsewhere in India.";
  }
  const links = profile.nearby.map(function (slug) {
    const city = CITY_BY_SLUG[slug];
    return '<a href="gift-delivery-' + slug + '.html">' + esc(city.name) + "</a>";
  });
  return "Also sending nearby? See gift delivery in " + listJoin(links) + ".";
}

// ------------------------------------------------- paragraph template pools

const PROFILE_PLACE = [
  function (c) {
    const f = PROFILES[c.slug];
    return (
      esc(c.name) + " is known for " + esc(f.known) + ". A visit to " + esc(f.spot) +
      " gives you a starting point, but the city's character also lives in everyday places: " +
      esc(area(c, 0)) + ", " + esc(area(c, 1)) + " and " + esc(area(c, 2)) +
      ". When you cannot be there in person, a cake, bouquet, plant or teddy bear can carry the sentiment without asking the recipient to organise anything. Choose the occasion, add your message and enter the full address; Giftora handles the packing and local handover."
    );
  },
  function (c) {
    const f = PROFILES[c.slug];
    return (
      "If " + esc(f.spot) + " is the first image that comes to mind when you think of " + esc(c.name) +
      ", its " + esc(f.known) + " add plenty more context. A gift can be as practical as a desk plant for " +
      esc(area(c, 3)) + " or as celebratory as cakes and flowers for " + esc(area(c, 4)) +
      ". It does not need to be elaborate: a hamper, soft toy or bouquet paired with a personal note is enough to mark a birthday, anniversary, housewarming or thank-you."
    );
  },
  function (c) {
    const f = PROFILES[c.slug];
    return (
      esc(c.name) + "'s reputation for " + esc(f.known) +
      " makes it easy to see why people want to send a little of the occasion home. Around " +
      esc(f.spot) + ", celebrations and family visits often overlap, and the same is true in " +
      esc(area(c, 0)) + ", " + esc(area(c, 1)) + " and " + esc(area(c, 2)) +
      ". Choose something the receiver can use or enjoy — indoor plants, teddy bears, flowers, cakes or combo hampers — and let the delivery do the travelling."
    );
  },
  function (c) {
    const f = PROFILES[c.slug];
    return (
      "A trip past " + esc(f.spot) + " is only one way to get to know " + esc(c.name) + "; " +
      esc(f.known) + " tell the rest of the story. For friends in " + esc(area(c, 0)) +
      ", a bouquet and handwritten note suit an anniversary; for a new home in " + esc(area(c, 1)) +
      ", consider a plant or dry-fruit hamper. Giftora's catalogue keeps those choices in one place, whether you are across town or ordering from another country."
    );
  },
];

const PROFILE_GIFTS = [
  function (c) {
    const f = PROFILES[c.slug];
    return (
      "The gifting calendar around " + esc(f.festival) + " gives " + esc(c.name) +
      " its own festive rhythm, but gifting does not need a festival date. A birthday in " +
      esc(area(c, 2)) + ", a new job in " + esc(area(c, 3)) + " or a family reunion in " +
      esc(area(c, 4)) +
      " can be just as good a reason to send something. Cakes and roses are a familiar pairing; teddy bears, plants and dry-fruit hampers work well when you want a gift that lasts beyond the first evening. Add a personalised note at checkout so the parcel feels like it came from you, not just from a catalogue."
    );
  },
  function (c) {
    const f = PROFILES[c.slug];
    return (
      "Around " + esc(f.festival) + ", senders often look for a gift that feels connected to the place. You can keep that connection simple: a floral arrangement for a family function, a cake for a birthday in " +
      esc(area(c, 3)) + ", or a combo hamper for a housewarming in " + esc(area(c, 4)) +
      ". Choose from flowers, cakes, plants, teddy bears and hampers, then include a short message that matters to the receiver."
    );
  },
  function (c) {
    const f = PROFILES[c.slug];
    return (
      "Whether the calendar points to " + esc(f.festival) +
      " or an ordinary weekend, the best gift is the one that suits the person. For a home or office in " +
      esc(area(c, 2)) + ", plants and small hampers are easy choices; for a celebration in " +
      esc(area(c, 1)) +
      ", cakes and flowers keep the moment clear. Teddy bears and combo sets work for younger recipients, while dry-fruit hampers are a practical option for family visits. Every order can carry your own note."
    );
  },
  function (c) {
    const f = PROFILES[c.slug];
    return (
      esc(c.name) + " celebrations shaped by " + esc(f.festival) +
      " sit alongside birthdays, anniversaries and quieter thank-yous. That variety is useful when you are choosing from afar: send flowers to " +
      esc(area(c, 0)) + " for a congratulation, a plant to " + esc(area(c, 3)) +
      " for a new workspace, or a cake or teddy bear for a child's party in " + esc(area(c, 4)) +
      ". These are existing Giftora categories, so the receiver gets the same catalogue whether you order from " +
      esc(c.name) + " or from outside India."
    );
  },
];

const PROFILE_DELIVERY = [
  function (c, p) {
    const f = PROFILES[c.slug];
    return (
      "For delivery inside " + esc(c.name) + ", the route list runs from " + esc(area(c, 0)) +
      " and " + esc(area(c, 1)) + " to " + esc(area(c, 2)) + ", " + esc(area(c, 3)) +
      " and " + esc(area(c, c.areas.length - 1)) + ". " + pinSentence(p) + " " +
      deliverySentence(c) + " Add the receiver's phone number and a nearby landmark at checkout; parcels are tracked, the recipient is called before the drop and you receive a WhatsApp confirmation after handover. " +
      nearbySentence(f)
    );
  },
  function (c, p) {
    const f = PROFILES[c.slug];
    return (
      "Giftora serves " + pinRange(p) + " across " + esc(c.name) + ", including " +
      esc(area(c, 4)) + ", " + esc(area(c, 5)) + " and " + esc(area(c, c.areas.length - 1)) +
      ". " + deliverySentence(c) +
      " The rider calls before the final handover, and you get a WhatsApp confirmation when the parcel changes hands. Use the full building, gate and flat details — especially for office receptions and society entrances — so the first attempt is the right one. " +
      nearbySentence(f)
    );
  },
  function (c, p) {
    const f = PROFILES[c.slug];
    return (
      "Delivery in " + esc(c.name) + " covers " + esc(area(c, 0)) + ", " + esc(area(c, 1)) +
      " and " + esc(area(c, 2)) + ", plus the outer stops around " + esc(area(c, c.areas.length - 1)) +
      ". " + pinSentence(p) + " " + deliverySentence(c) +
      " The parcel is packed with your note, tracked end to end and handed over after a call to the receiver. If you are sending from outside India, an international card works at checkout and the same WhatsApp updates keep you informed. " +
      nearbySentence(f)
    );
  },
  function (c, p) {
    const f = PROFILES[c.slug];
    return (
      "The checkout address decides the local slot for " + esc(c.name) +
      "; use the exact pincode, building name and receiver's number. We cover " + pinRange(p) +
      ", from " + esc(area(c, 0)) + " to " + esc(area(c, c.areas.length - 1)) +
      ", and parcels " + deliveryClause(c) +
      ". The parcel is tracked, with a call before the drop and WhatsApp confirmation after handover. " +
      nearbySentence(f)
    );
  },
];

const PROFILE_DETAIL = [
  function (c) {
    const f = PROFILES[c.slug];
    return (
      article(c.name) + " " + esc(c.name) + " gift can be practical without losing its sense of place. For a family in " +
      esc(area(c, 5)) + ", a plant or dry-fruit hamper suits a housewarming; for an office in " +
      esc(area(c, 6)) +
      ", flowers and a combo box are easy to hand over at reception. If the recipient has a connection to " +
      esc(f.spot) + ", mention it in your note rather than adding an extra item. During " + esc(f.festival) +
      ", order ahead and choose a slot that leaves time for the receiver's own plans."
    );
  },
  function (c) {
    const f = PROFILES[c.slug];
    return (
      "Think about where the gift will be opened. A cake for a birthday in " + esc(area(c, 7)) +
      " needs the flat or room number; a bouquet for " + esc(area(c, 8)) +
      " may need a gate or reception name. " + esc(c.name) + "'s " + esc(f.known) +
      " are conversation starters, not requirements for the parcel. Choose the person's favourite category, add a line about " +
      esc(f.spot) + " or " + esc(f.festival) + ", and keep the delivery details precise."
    );
  },
  function (c) {
    const f = PROFILES[c.slug];
    return (
      "Sending to " + esc(c.name) +
      " from another city or country works best when the note carries the context. You might be congratulating someone near " +
      esc(area(c, 9)) + ", wishing a family well after a visit to " + esc(f.spot) +
      ", or simply marking " + esc(f.festival) +
      " from afar. A cake, flowers, teddy bear or hamper covers those moments; the personalised message explains why you chose it."
    );
  },
  function (c) {
    const f = PROFILES[c.slug];
    return (
      "For a recipient in " + esc(area(c, 0)) + ", a small bouquet and a handwritten message can feel more personal than a large hamper. For a family in " +
      esc(area(c, c.areas.length - 1)) + ", a plant, dry-fruit box or cake may be easier to share. If the occasion is " +
      esc(f.festival) +
      ", book early; if it is an ordinary birthday or anniversary, the same catalogue and delivery process apply."
    );
  },
];

function profileGuide(c, p) {
  const h = hash(c.slug);
  return [
    PROFILE_PLACE[pickIdx(h, 0, PROFILE_PLACE.length)](c, p),
    PROFILE_GIFTS[pickIdx(h, 1, PROFILE_GIFTS.length)](c, p),
    PROFILE_DETAIL[pickIdx(h, 3, PROFILE_DETAIL.length)](c, p),
    PROFILE_DELIVERY[pickIdx(h, 2, PROFILE_DELIVERY.length)](c, p),
  ];
}

// ---------------------------------------------------------------- FAQs

function profileFaqs(c, p) {
  const f = PROFILES[c.slug];
  const h = hash(c.slug);
  const last = area(c, c.areas.length - 1);
  const giftAnswers = [
    "Choose something that fits the person and the occasion. " + c.name + " is known for " +
      f.known + ", and " + f.spot +
      " is a useful reminder of the place, but the parcel itself can stay simple: flowers for a congratulation, a cake for a birthday, a plant for a new home or a dry-fruit hamper for a family visit. Add a personalised note at checkout.",
    "A bouquet, celebration cake or combo hamper works for most occasions. For something connected to " +
      c.name + ", think about " + f.known + "; for a recipient who has just visited " +
      f.spot +
      ", a small teddy bear, indoor plant or sweet hamper can be a lasting reminder. The catalogue is the same whether you order locally or from abroad.",
    "During " + f.festival +
      ", flowers, cakes and festive hampers are natural choices, but birthdays and anniversaries need no special theme. Pick from teddy bears, plants, dry-fruit hampers or combos, then add your own note. Every " +
      c.name + " parcel is packed and tracked for the local handover.",
  ];
  const coverageAnswers = [
    "Yes. Both sit on the " + c.name + " route, and the listed coverage spans " + pinRange(p) +
      ". " + deliverySentence(c) +
      " The rider calls before the drop and you receive a WhatsApp confirmation after handover; include the building name, gate and receiver's number to make the first attempt count.",
    "Yes. " + area(c, 1) + ", " + area(c, 2) + ", " + area(c, 3) + " and the outer " +
      last + " belt use the same " + c.name + " schedule. " + pinSentence(p) + " " +
      deliverySentence(c) +
      " Add a landmark if the street is hard to find; the parcel is tracked and the receiver is called before handover.",
    "Yes. Enter the full address for " + area(c, 0) + " or " + last +
      " at checkout and we route it with the rest of " + c.name + ". " + pinSentence(p) + " " +
      deliverySentence(c) +
      " Society gates and office receptions are handled with a call-ahead, followed by a WhatsApp confirmation to you.",
  ];
  const abroadAnswers = [
    "Yes. International cards are accepted at checkout, and your personalised note travels with the gift. " +
      deliverySentence(c) +
      " The recipient is called before the drop, while you receive tracking and WhatsApp confirmation wherever you are.",
    "Yes. Choose from the same Giftora catalogue and pay by international card. " +
      deliverySentence(c) +
      " The receiver gets a call before handover and you get a WhatsApp confirmation after the gift changes hands.",
    "Yes. You can order online from abroad using an international card, then add the receiver's local phone number and complete address. " +
      deliverySentence(c) +
      " Every parcel is tracked, the recipient is called before handover, and the WhatsApp confirmation reaches you outside India too.",
  ];
  return [
    {
      q: "What is a thoughtful gift to send to " + c.name + "?",
      a: giftAnswers[pickIdx(h, 3, giftAnswers.length)],
    },
    {
      q: "Do you deliver to " + area(c, 0) + " and " + last + "?",
      a: coverageAnswers[pickIdx(h, 4, coverageAnswers.length)],
    },
    {
      q: "Can I send " + article(c.name).toLowerCase() + " " + c.name + " gift from outside India?",
      a: abroadAnswers[pickIdx(h, 5, abroadAnswers.length)],
    },
  ];
}

function extraFaqs(c, p) {
  if (Array.isArray(c.localFaqs) && c.localFaqs.length) {
    return c.localFaqs.map(function (f) {
      return { q: String(f.q), a: String(f.a) };
    });
  }
  return profileFaqs(c, p);
}

function genericFaqAnswer(q, c, p) {
  const f = PROFILES[c.slug];
  const h = hash(c.slug);
  const last = area(c, c.areas.length - 1);
  if (q === "Can I get gifts delivered in " + c.name + "?") {
    return [
      "Yes. Giftora delivers cakes, flowers, teddy bears, rakhi and gift combos to " + cityState(c) +
        ". " + c.name + "'s " + f.known +
        " give you plenty of reasons to mark an occasion, and the same catalogue covers birthdays, anniversaries, housewarmings and festivals. Add a personalised note; the parcel is tracked and the receiver is called before handover.",
      "Yes. Cakes, bouquets, plants, teddies, rakhi sets and combo hampers are delivered to " +
        cityState(c) + ". Whether the occasion is " + f.festival +
        " or an ordinary birthday, choose online and enter the full address. Your note is included, every parcel is tracked and you receive a WhatsApp confirmation after handover.",
      "Yes. Giftora's full gifting catalogue reaches " + cityState(c) +
        ", from " + area(c, 0) + " to " + last + ". " + deliverySentence(c) +
        " Choose cakes, flowers, plants, teddy bears or hampers, add your message and let the local rider coordinate the handover by phone.",
    ][pickIdx(h, 6, 3)];
  }
  if (q === "Can I send a cake to " + c.name + "?") {
    return [
      "Yes. Fresh celebration cakes can be delivered to " + area(c, 0) + ", " +
        area(c, 1) + ", " + area(c, 2) + " and the other listed " + c.name +
        " localities. " + deliverySentence(c) +
        " Choose the cake online, add a note and include the receiver's number so the rider can confirm the drop.",
      "Yes. Order a celebration cake for " + c.name +
        " delivery and enter the complete address, including the building or society name. Coverage includes " +
        area(c, 3) + ", " + area(c, 4) + " and " + pinRange(p) +
        ". The parcel is tracked, the recipient is called and you get a WhatsApp confirmation after handover.",
      "Yes. Cake delivery runs across " + cityState(c) + ", including " +
        area(c, 0) + " and " + last + ". " + deliverySentence(c) +
        " Select the flavour and size available on the product page, add your personalised message and checkout online; no separate local booking is needed.",
    ][pickIdx(h, 7, 3)];
  }
  if (q === "Can I order a rakhi gift for delivery in " + c.name + "?") {
    return [
      "Yes. Rakhi combos, teddy bears, flowers, cakes and gift sets can be sent to " + area(c, 3) +
        ", " + area(c, 4) + " and the rest of " + c.name +
        ". During Raksha Bandhan, order early to secure a preferred slot; after handover you receive a WhatsApp confirmation.",
      "Yes. Choose a rakhi combo or build a gift with flowers, a cake or a teddy bear for delivery in " +
        c.name + ". The same route covers " + area(c, 0) + ", " + area(c, 1) +
        " and " + last +
        ". Add a note at checkout and keep the receiver's phone number current for the call before the drop.",
      "Yes. Giftora's rakhi and gift-set range is available for " + cityState(c) +
        ". " + deliverySentence(c) +
        " Enter the full address for the recipient, add your message and track the parcel through to the WhatsApp handover confirmation.",
    ][pickIdx(h, 8, 3)];
  }
  if (q === "How do I pay for a gift order in " + c.name + "?") {
    return [
      "Pay by card, UPI or UPI QR at Giftora checkout; international cards are also accepted. " +
        deliverySentence(c) +
        " Keep the phone number used for checkout handy for WhatsApp updates, and the receiver will get a call before the final drop in " +
        c.name + ".",
      "Card, UPI and UPI QR payments all work at checkout, including international cards. Your " +
        c.name +
        " order can be placed from India or abroad, with a personalised note included. The parcel is tracked, the receiver is called and you receive a WhatsApp confirmation after handover.",
      "Use a card, UPI or UPI QR at Giftora checkout; international cards are accepted too. Deliveries to " +
        area(c, 0) + ", " + area(c, 1) + " and the other " + c.name +
        " areas follow the local delivery window. " + deliverySentence(c) +
        " You also get call-ahead handover and WhatsApp confirmation as the sender.",
    ][pickIdx(h, 9, 3)];
  }
  return null;
}

function rewriteGenericFaqs(html, c, p) {
  let rewritten = 0;
  let legacy = 0;
  const legacyPatterns = [
    /^Yes\. Giftora delivers cakes, flowers, teddy bears, rakhi and gift combos to /,
    /^Yes\. Order fresh celebration cakes online at Giftora for delivery in /,
    /^Yes\. Giftora has dedicated rakhi combos, teddy bears, flowers, cakes and gift sets delivered across India\./,
    /^Pay by card, UPI or UPI QR at Giftora checkout\. International cards are also accepted\./,
  ];
  const next = html.replace(FAQ_ITEM_RE, function (full, qRaw, aRaw) {
    const answer = genericFaqAnswer(unesc(qRaw), c, p);
    if (!answer) {
      const plain = unesc(aRaw);
      if (legacyPatterns.some(function (re) { return re.test(plain); })) legacy++;
      return full;
    }
    rewritten++;
    return full.replace(/<p>[\s\S]*?<\/p>/, "<p>" + esc(answer) + "</p>");
  });
  return [next, { rewritten: rewritten, legacy: legacy }];
}

// ---------------------------------------------------------------- blocks

function localBlock(c, p) {
  const paras =
    Array.isArray(c.localGuide) && c.localGuide.length
      ? c.localGuide.slice()
      : profileGuide(c, p);

  const lines = [];
  lines.push("<!-- CITY-LOCAL-START -->");
  lines.push('\t<section class="features" id="city-local-guide">');
  lines.push('\t\t<div class="container">');
  lines.push('\t\t\t<div class="section-header">');
  lines.push('\t\t\t\t<span class="section-tag">Inside ' + esc(c.name) + "</span>");
  lines.push("\t\t\t\t<h2>Local gifting guide for <span class=\"text-gradient\">" + esc(c.name) + "</span></h2>");
  lines.push("\t\t\t</div>");
  lines.push('\t\t\t<div class="city-copy">');
  for (const t of paras) lines.push("\t\t\t\t<p>" + t + "</p>");
  lines.push("\t\t\t</div>");
  lines.push("\t\t</div>");
  lines.push("\t</section>");
  lines.push("\t<!-- CITY-LOCAL-END -->");
  return lines.join("\n");
}

function localFaqBlock(c, p) {
  const items = extraFaqs(c, p).map(function (f) {
    return [
      '\t\t\t\t<details class="faq-item">',
      "\t\t\t\t\t<summary>" + esc(f.q) + "</summary>",
      "\t\t\t\t\t<p>" + esc(f.a) + "</p>",
      "\t\t\t\t</details>",
    ].join("\n");
  });
  const lines = [];
  lines.push("<!-- CITY-LOCAL-FAQ-START -->");
  for (const it of items) lines.push(it);
  lines.push("\t\t\t\t<!-- CITY-LOCAL-FAQ-END -->");
  return lines.join("\n");
}

// ---------------------------------------------------------------- JSON-LD

const FAQ_ITEM_RE =
  /<details class="faq-item"[^>]*>\s*<summary>([\s\S]*?)<\/summary>\s*<p>([\s\S]*?)<\/p>\s*<\/details>/g;

function syncFaqSchema(html) {
  const m = html.match(/<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/);
  if (!m) return [html, "jsonld-skipped(no-script)"];

  let data;
  try {
    data = JSON.parse(m[1]);
  } catch (e) {
    return [html, "jsonld-skipped(invalid-json)"];
  }
  if (!Array.isArray(data)) return [html, "jsonld-skipped(not-array)"];

  const faqNode = data.find(function (b) {
    return b && b["@type"] === "FAQPage";
  });
  if (!faqNode) return [html, "jsonld-skipped(no-faqpage)"];

  // Collect every visible FAQ from the page so schema mirrors what users see.
  const lm = html.match(/<div class="faq-list">([\s\S]*?)<\/div>/);
  if (!lm) return [html, "jsonld-skipped(no-faq-list)"];

  const seen = new Set();
  const mainEntity = [];
  let fm;
  FAQ_ITEM_RE.lastIndex = 0;
  while ((fm = FAQ_ITEM_RE.exec(lm[1])) !== null) {
    const q = unesc(fm[1]);
    const a = unesc(fm[2]);
    if (!q || !a || seen.has(q)) continue;
    seen.add(q);
    mainEntity.push({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    });
  }
  if (!mainEntity.length) return [html, "jsonld-skipped(no-faqs-found)"];

  if (JSON.stringify(mainEntity) === JSON.stringify(faqNode.mainEntity || [])) {
    return [html, "jsonld-ok(in-sync)"];
  }

  faqNode.mainEntity = mainEntity;
  const parts = data.map(function (b) {
    return JSON.stringify(b, null, 2);
  });
  const newJson = "[\n" + parts.join(",\n") + "\n]";
  const newScript = '<script type="application/ld+json">\n' + newJson + "\n</script>";
  return [html.replace(m[0], newScript), "jsonld-synced(" + mainEntity.length + " faqs)"];
}

// ---------------------------------------------------------------- inject

function inject(html, c, p) {
  const changed = [];

  if (c.state === c.name && html.includes(c.name + ", " + c.state)) {
    html = html.split(c.name + ", " + c.state).join(c.name);
    changed.push("duplicate-city-state-removed");
  }
  if (c.state === c.name) {
    const headingDuplicate = c.name + ", <span class=\"text-gradient\">" + c.state + "</span>";
    const keywordDuplicate = "gift delivery " + c.name + " " + c.state;
    if (html.includes(headingDuplicate)) {
      html = html.split(headingDuplicate).join(c.name);
      changed.push("duplicate-city-state-heading-removed");
    }
    if (html.includes(keywordDuplicate)) {
      html = html.split(keywordDuplicate).join("gift delivery " + c.name);
      changed.push("duplicate-city-state-keyword-removed");
    }
  }

  // 1. Local guide section: between CITY-BLOCK-END and the how-it-works section.
  // Replacement strings are byte-identical to the insert form below so the
  // script converges (run N output === run N+1 output).
  const block = localBlock(c, p);
  const blockRe = /(?:\r?\n)?[\t ]*<!-- CITY-LOCAL-START -->[\s\S]*?<!-- CITY-LOCAL-END -->[\t ]*(?:\r?\n[\t ]*){0,2}/;
  const howAnchor = '<section class="features" id="how">';
  if (blockRe.test(html)) {
    html = html.replace(blockRe, "\n" + block + "\n\n\t");
    changed.push("local-block-replaced");
  } else if (html.includes(howAnchor)) {
    html = html.replace(howAnchor, block + "\n\n\t" + howAnchor);
    changed.push("local-block-inserted");
  } else {
    changed.push("LOCAL-BLOCK-SKIPPED(no-anchor)");
  }

  // 2. Rewrite the four generic city-name-swapped FAQ answers.
  const genericRes = rewriteGenericFaqs(html, c, p);
  html = genericRes[0];
  changed.push("generic-faqs-rewritten(" + genericRes[1].rewritten + ")");
  if (genericRes[1].legacy) changed.push("GENERIC-FAQ-SKIPPED(" + genericRes[1].legacy + " legacy answers)");

  // 3. Extra FAQs AFTER CITY-FAQ-END (outside the enrich-cities.js region).
  const faqBlock = localFaqBlock(c, p);
  const faqRe = /(?:\r?\n)?[\t ]*<!-- CITY-LOCAL-FAQ-START -->[\s\S]*?<!-- CITY-LOCAL-FAQ-END -->[\t ]*(?:\r?\n[\t ]*){0,2}/;
  const faqEnd = /(\s*<!-- CITY-FAQ-END -->)/;
  if (faqRe.test(html)) {
    html = html.replace(faqRe, "\n" + faqBlock + "\n\t\t\t");
    changed.push("local-faq-replaced");
  } else if (faqEnd.test(html)) {
    html = html.replace(faqEnd, "$1\n" + faqBlock);
    changed.push("local-faq-inserted");
  } else {
    changed.push("LOCAL-FAQ-SKIPPED(no-anchor)");
  }

  // 4. FAQPage schema sync (last - reads the final visible FAQs).
  const res = syncFaqSchema(html);
  html = res[0];
  changed.push(res[1]);

  return [html, changed];
}

// ---------------------------------------------------------------- main

function validateProfiles(cities, profiles) {
  const errors = [];
  const slugs = new Set(cities.map(function (c) { return c.slug; }));
  for (const c of cities) {
    const p = profiles[c.slug];
    if (!p || typeof p !== "object") {
      errors.push(c.slug + ": missing city profile");
      continue;
    }
    for (const key of ["known", "spot", "festival"]) {
      if (typeof p[key] !== "string" || !p[key].trim()) errors.push(c.slug + ": empty " + key);
    }
    if (!Array.isArray(p.nearby)) {
      errors.push(c.slug + ": nearby must be an array");
      continue;
    }
    for (const slug of p.nearby) {
      if (!slugs.has(slug)) errors.push(c.slug + ": unknown nearby slug " + slug);
    }
  }
  for (const slug of Object.keys(profiles)) {
    if (!slugs.has(slug)) errors.push(slug + ": profile has no city-data entry");
  }
  return errors;
}

function main() {
  const cities = JSON.parse(fs.readFileSync(CITY_DATA, "utf8"));
  const pincodes = JSON.parse(fs.readFileSync(PINCODES, "utf8"));
  PROFILES = JSON.parse(fs.readFileSync(CITY_PROFILES, "utf8"));
  CITY_BY_SLUG = Object.fromEntries(cities.map(function (c) { return [c.slug, c]; }));
  const pinMap = new Map(
    pincodes.map(function (p) {
      return [p.slug, p];
    })
  );

  let updated = 0;
  const problems = validateProfiles(cities, PROFILES);

  for (const c of cities) {
    if (ONLY && !ONLY.has(c.slug)) continue;
    const file = path.join(ROOT, "gift-delivery-" + c.slug + ".html");
    if (!fs.existsSync(file)) {
      problems.push(c.slug + ": page file missing");
      continue;
    }
    const original = fs.readFileSync(file, "utf8");
    /* Compare and regenerate on LF only: the repo is checked out with CRLF on
     * Windows, while inject() emits LF, so a raw string compare reported drift
     * on every page that had already been generated. Remember the file's own
     * EOL style and restore it on write so a no-op run stays a no-op. */
    const usesCrlf = original.indexOf("\r\n") !== -1;
    const normalized = original.replace(/\r\n/g, "\n");
    const res = inject(normalized, c, pinMap.get(c.slug) || null);
    const next = res[0];
    const changes = res[1];

    const bad = changes.filter(function (x) {
      return x.indexOf("SKIPPED") !== -1 || x.indexOf("skipped") !== -1;
    });
    if (bad.length) problems.push(c.slug + ": " + bad.join(", "));

    if (CHECK_ONLY) {
      if (next !== normalized) problems.push(c.slug + ": drift (run script without --check)");
      continue;
    }

    if (next !== normalized) {
      fs.writeFileSync(file, usesCrlf ? next.replace(/\n/g, "\r\n") : next, "utf8");
      updated++;
      console.log("  " + c.slug + ": " + changes.join(", "));
    } else {
      console.log("  " + c.slug + ": unchanged");
    }
  }

  const label = CHECK_ONLY ? "Check" : "Done";
  const upd = CHECK_ONLY ? "" : "Updated " + updated + "/" + cities.length + " city pages. ";
  console.log(label + ". " + upd + (problems.length ? "" : "All pages OK."));
  if (problems.length) {
    console.log("PROBLEMS (" + problems.length + "):");
    for (const pb of problems.slice(0, 20)) console.log("  " + pb);
    process.exit(1);
  }
}

main();
