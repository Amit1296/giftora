#!/usr/bin/env node
/**
 * seo/gsc-verify.js - one-command check that Search Console API access works,
 * and read Google's real index status for the site's key URLs.
 *
 *   node seo/gsc-verify.js
 *   node seo/gsc-verify.js --site sc-domain:gift-ora.online
 *   node seo/gsc-verify.js --url https://gift-ora.online/about.html
 *
 * Credentials, in order of precedence:
 *   1. GSC_CLIENT_EMAIL + GSC_PRIVATE_KEY environment variables
 *   2. seo/gsc-service-account.json (gitignored - see seo/.gitignore)
 *
 * With no credentials it prints the 4 setup steps and exits 1. With them it
 * prints the service-account email (the address that must be added as a Full
 * user on the Search Console property), then asks the URL Inspection API about
 * the homepage, /index.html and any --url values.
 *
 * Exit codes: 0 = API works, 1 = setup/config problem, 2 = API call failed.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const https = require('https');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const KEYFILE = path.join(__dirname, 'gsc-service-account.json');
const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const SCOPES = 'https://www.googleapis.com/auth/webmasters.readonly';
const INSPECT_URL = 'https://searchconsole.googleapis.com/v1/urlInspection/index:inspect';

const args = process.argv.slice(2);
const val = (f, d) => { const i = args.indexOf(f); return i !== -1 && args[i + 1] ? args[i + 1] : d; };
const SITE = val('--site', null);
const EXTRA_URLS = args.reduce((acc, a, i) => {
  if (a === '--url' && args[i + 1]) acc.push(args[i + 1]);
  return acc;
}, []);
const DEFAULT_URLS = [
  'https://gift-ora.online/',
  'https://gift-ora.online/index.html',
];
const URLS = [...new Set([...DEFAULT_URLS, ...EXTRA_URLS])];

function fail(code, message) {
  console.error('\n  ✗ ' + message + '\n');
  process.exit(code);
}

function loadKey() {
  if (process.env.GSC_CLIENT_EMAIL && process.env.GSC_PRIVATE_KEY) {
    console.log('Creds: environment variables (GSC_CLIENT_EMAIL / GSC_PRIVATE_KEY)');
    return {
      client_email: process.env.GSC_CLIENT_EMAIL,
      private_key: process.env.GSC_PRIVATE_KEY.replace(/\\n/g, '\n'),
    };
  }
  if (fs.existsSync(KEYFILE)) {
    console.log('Creds: ' + path.relative(ROOT, KEYFILE));
    let key;
    try { key = JSON.parse(fs.readFileSync(KEYFILE, 'utf8')); }
    catch (e) { fail(1, 'seo/gsc-service-account.json is not valid JSON: ' + e.message); }
    if (!key.client_email || !key.private_key) {
      fail(1, 'seo/gsc-service-account.json lacks client_email/private_key - download the key again from Google Cloud.');
    }
    return key;
  }
  console.log('Creds: NOT SET UP\n');
  console.log('Do these four steps once (about 5 minutes):');
  console.log('  1. Google Cloud Console -> APIs & Services -> enable "Google Search Console API".');
  console.log('  2. IAM & Admin -> Service Accounts -> Create service account.');
  console.log('     Open it -> Keys -> Add key -> Create new key -> JSON.');
  console.log('  3. Save the downloaded file as exactly:');
  console.log('     ' + KEYFILE);
  console.log('  4. Search Console -> gift-ora.online -> Settings -> Users and permissions');
  console.log('     -> Add user -> paste the JSON\'s client_email -> permission "Full".\n');
  console.log('Then re-run: node seo/gsc-verify.js\n');
  process.exit(1);
}

function b64url(input) {
  return Buffer.from(input).toString('base64')
    .replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
}

function getToken(key) {
  const now = Math.floor(Date.now() / 1000);
  const header = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = b64url(JSON.stringify({
    iss: key.client_email,
    scope: SCOPES,
    aud: TOKEN_URL,
    iat: now,
    exp: now + 3600,
  }));
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(header + '.' + claim);
  const jwt = header + '.' + claim + '.' + b64url(signer.sign(key.private_key));

  return new Promise((resolve, reject) => {
    const body = 'grant_type=' + encodeURIComponent('urn:ietf:params:oauth:grant-type:jwt-bearer') + '&assertion=' + jwt;
    const req = https.request(TOKEN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'Content-Length': Buffer.byteLength(body) },
    }, (res) => {
      let data = '';
      res.on('data', (c) => (data += c));
      res.on('end', () => {
        try {
          const j = JSON.parse(data);
          if (j.access_token) return resolve(j.access_token);
          reject(new Error('token endpoint said: ' + (j.error_description || data.slice(0, 300))));
        } catch (e) { reject(new Error('token endpoint returned: ' + data.slice(0, 300))); }
      });
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

function inspect(token, url, site) {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify({ inspectionUrl: url, siteUrl: site, languageCode: 'en-US' });
    const req = https.request(INSPECT_URL, {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + token,
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(body),
      },
    }, (res) => {
      let data = '';
      res.on('data', (c) => (data += c));
      res.on('end', () => {
        let j = {};
        try { j = JSON.parse(data); } catch {}
        if (res.statusCode !== 200) {
          const msg = (j.error && (j.error.message || j.error.status)) || data.slice(0, 300);
          const err = new Error('HTTP ' + res.statusCode + ' - ' + msg);
          err.statusCode = res.statusCode;
          return reject(err);
        }
        resolve((j.inspectionResult && j.inspectionResult.indexStatusResult) || {});
      });
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

async function main() {
  const key = loadKey();
  console.log('service account: ' + key.client_email + '\n');

  let token;
  try {
    token = await getToken(key);
    console.log('Token: OK (Search Console readonly scope granted)\n');
  } catch (e) {
    fail(2, 'Could not get an access token: ' + e.message +
      '\n    Check that the key has not been revoked and the system clock is correct.');
  }

  const sites = SITE ? [SITE] : [
    'sc-domain:gift-ora.online',
    'https://gift-ora.online/',
  ];

  let site = sites[0];
  let permissionError = null;
  try {
    await inspect(token, URLS[0], site);
  } catch (e) {
    if (e.statusCode !== 403 && e.statusCode !== 404) {
      fail(2, 'URL Inspection call failed for ' + site + ': ' + e.message);
    }
    permissionError = e;
    let found = null;
    for (const candidate of sites.slice(1)) {
      try {
        await inspect(token, URLS[0], candidate);
        found = candidate;
        break;
      } catch (err) {
        if (err.statusCode !== 403 && err.statusCode !== 404) {
          fail(2, 'URL Inspection call failed for ' + candidate + ': ' + err.message);
        }
        permissionError = err;
      }
    }
    if (!found) {
      console.error('  ✗ The API answered, but this service account has no access to the property.');
      console.error('    Last error: ' + permissionError.message);
      console.error('\n    Fix: Search Console -> property -> Settings -> Users and permissions');
      console.error('         -> Add user -> ' + key.client_email + ' -> permission "Full"');
      console.error('    Then re-run: node seo/gsc-verify.js\n');
      process.exit(1);
    }
    site = found;
  }

  console.log('Property: ' + site + '\n');
  console.log('URL'.padEnd(46) + 'VERDICT'.padEnd(10) + 'COVERAGE');
  console.log('-'.repeat(110));

  let failed = 0;
  for (const url of URLS) {
    try {
      const r = await inspect(token, url, site);
      const verdict = r.verdict || '?';
      const coverage = r.coverageState || '?';
      console.log(url.padEnd(46) + String(verdict).padEnd(10) + coverage);
      if (r.googleCanonical && r.googleCanonical.replace(/\/$/, '') !== url.replace(/\/$/, '')) {
        console.log('  google canonical: ' + r.googleCanonical);
      }
      if (r.pageFetchState && r.pageFetchState !== 'SUCCESSFUL') {
        console.log('  page fetch: ' + r.pageFetchState);
      }
      if (r.robotsTxtState && r.robotsTxtState !== 'ALLOWED') {
        console.log('  robots.txt: ' + r.robotsTxtState);
      }
      if (/redirect/i.test(coverage)) {
        console.log('  note: URL redirects by design - not an indexing error (see server.js).');
      }
    } catch (e) {
      failed++;
      console.log(url.padEnd(46) + 'ERROR     ' + e.message);
    }
  }
  console.log('');
  if (failed) fail(2, failed + ' URL(s) could not be inspected.');
  console.log('Search Console API setup is working.\n');
}

main().catch((e) => fail(2, e.message));
