#!/usr/bin/env node
/**
 * One-time backfill: posts with cover_url IS NULL -> Pixabay -> blog-covers Storage.
 * DRY-RUN by default: prints proposed images and WAITS for OK before any DB write.
 *
 * Usage:
 *   PIXABAY_API_KEY=... SUPABASE_SERVICE_ROLE_KEY=... node scripts/backfill-covers.js
 *   ... node scripts/backfill-covers.js --apply
 *
 * Never prints keys.
 */
'use strict';

var SUPABASE_URL = 'https://jgieoxivnciypxxlnzuj.supabase.co';
var readline = require('readline');

function env(name) {
  var v = String(process.env[name] || '').trim();
  return v || null;
}

function cleanKeyword(q) {
  return String(q || '')
    .replace(/[^a-zA-Z0-9\s,-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80);
}

async function searchPixabay(key, keyword, limit) {
  var url = 'https://pixabay.com/api/?key=' + encodeURIComponent(key) +
    '&q=' + encodeURIComponent(cleanKeyword(keyword)) +
    '&image_type=photo&orientation=horizontal&safesearch=true&per_page=' + (limit || 8);
  var r = await fetch(url, { signal: AbortSignal.timeout(12000) });
  var data = null;
  try { data = await r.json(); } catch (e) {}
  if (!r.ok) throw new Error('Pixabay HTTP ' + r.status + (data && data.error ? ': ' + data.error : ''));
  var hits = Array.isArray(data && data.hits) ? data.hits : [];
  var out = [];
  for (var i = 0; i < hits.length; i++) {
    var h = hits[i];
    var w = Number(h.imageWidth) || 0;
    var ht = Number(h.imageHeight) || 0;
    if (w && ht && w < ht) continue;
    var large = String(h.largeImageURL || h.webformatURL || '');
    if (!/^https?:\/\//i.test(large)) continue;
    out.push({ large: large, tags: String(h.tags || '') });
    if (out.length >= 6) break;
  }
  return out;
}

async function downloadBinary(url) {
  var r = await fetch(url, { signal: AbortSignal.timeout(20000), redirect: 'follow' });
  if (!r.ok) throw new Error('Download failed HTTP ' + r.status);
  var ct = String(r.headers.get('content-type') || '').split(';')[0].trim() || 'image/jpeg';
  if (ct.indexOf('image/') !== 0) throw new Error('Not an image: ' + ct);
  var buf = Buffer.from(await r.arrayBuffer());
  if (!buf.length) throw new Error('Empty image');
  return { buffer: buf, contentType: ct };
}

async function ensureBucket(svc) {
  var r = await fetch(SUPABASE_URL + '/storage/v1/bucket', {
    method: 'POST',
    headers: { apikey: svc, Authorization: 'Bearer ' + svc, 'Content-Type': 'application/json' },
    body: JSON.stringify({ id: 'blog-covers', name: 'blog-covers', public: true }),
    signal: AbortSignal.timeout(10000)
  });
  if (r.ok || r.status === 409) return;
}

async function uploadStorage(svc, filename, buffer, contentType) {
  await ensureBucket(svc);
  var path = 'blog-covers/' + filename;
  var r = await fetch(SUPABASE_URL + '/storage/v1/object/' + path, {
    method: 'PUT',
    headers: {
      apikey: svc,
      Authorization: 'Bearer ' + svc,
      'Content-Type': contentType,
      'x-upsert': 'true'
    },
    body: buffer,
    signal: AbortSignal.timeout(30000)
  });
  if (!r.ok) {
    var t = '';
    try { t = await r.text(); } catch (e) {}
    throw new Error('Storage upload failed: ' + (t || r.status));
  }
  return SUPABASE_URL + '/storage/v1/object/public/' + path;
}

async function rest(method, path, svc, body) {
  var headers = {
    apikey: svc,
    Authorization: 'Bearer ' + svc,
    'Content-Type': 'application/json'
  };
  if (method === 'POST' || method === 'PATCH' || method === 'PUT') headers.Prefer = 'return=representation';
  var opts = { method: method, headers: headers };
  if (body) opts.body = JSON.stringify(body);
  var r = await fetch(SUPABASE_URL + '/rest/v1/' + path, opts);
  var data = null;
  try { data = await r.json(); } catch (e) {}
  if (!r.ok) throw new Error((data && (data.message || data.hint)) || ('Supabase HTTP ' + r.status));
  return data;
}

function ask(question) {
  var rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise(function (resolve) {
    rl.question(question, function (ans) {
      rl.close();
      resolve(String(ans || '').trim().toLowerCase());
    });
  });
}

async function main() {
  var pixKey = env('PIXABAY_API_KEY');
  var svc = env('SUPABASE_SERVICE_ROLE_KEY');
  if (!pixKey) {
    console.error('PIXABAY_API_KEY env missing (never hardcode).');
    process.exit(1);
  }
  if (!svc) {
    console.error('SUPABASE_SERVICE_ROLE_KEY env missing (never hardcode).');
    process.exit(1);
  }

  var apply = process.argv.indexOf('--apply') >= 0;

  var rows = await rest(
    'GET',
    'posts?select=id,slug,title,focus_keyword,image_alt,cover_url&cover_url=is.null&order=created_at.asc&limit=50',
    svc
  );
  if (!Array.isArray(rows) || !rows.length) {
    console.log('No posts with cover_url NULL. Nothing to do.');
    return;
  }

  console.log('Posts with NULL cover_url: ' + rows.length);
  console.log('--- PROPOSED IMAGES (nothing saved yet) ---\n');

  var proposals = [];
  for (var i = 0; i < rows.length; i++) {
    var p = rows[i];
    var keyword = cleanKeyword(p.focus_keyword) || cleanKeyword(p.title);
    var chosen = null;
    var err = null;
    try {
      var hits = await searchPixabay(pixKey, keyword, 8);
      chosen = hits[0] || null;
      if (!chosen) err = 'no landscape results';
    } catch (e) {
      err = e.message;
    }
    var line = {
      slug: p.slug,
      title: p.title,
      keyword: keyword,
      image_url: chosen ? chosen.large : null,
      tags: chosen ? chosen.tags : '',
      error: err
    };
    proposals.push(line);
    var n = String(i + 1).padStart(2, '0');
    if (line.image_url) {
      console.log(n + '. ' + p.title);
      console.log('   keyword : ' + keyword);
      console.log('   image   : ' + line.image_url);
      console.log('   tags    : ' + line.tags);
    } else {
      console.log(n + '. ' + p.title);
      console.log('   keyword : ' + keyword);
      console.log('   SKIP    : ' + (err || 'no image'));
    }
    console.log('');
    await new Promise(function (r) { setTimeout(r, 250); });
  }

  if (!apply) {
    console.log('--- DRY RUN complete. No database changes. ---');
    console.log('To save these images run again with --apply after you OK this list.');
    return;
  }

  var ok = await ask('Save the images above to the database? (type yes): ');
  if (ok !== 'yes') {
    console.log('Aborted. No changes saved.');
    return;
  }

  var saved = 0;
  for (var j = 0; j < proposals.length; j++) {
    var prop = proposals[j];
    if (!prop.image_url) continue;
    try {
      var dl = await downloadBinary(prop.image_url);
      var ext = dl.contentType === 'image/png' ? 'png' : dl.contentType === 'image/webp' ? 'webp' : 'jpg';
      var name = 'backfill-' + prop.slug.replace(/[^a-z0-9-]+/g, '-').slice(0, 50) + '-' + Date.now() + '-' + j + '.' + ext;
      var publicUrl = await uploadStorage(svc, name, dl.buffer, dl.contentType);
      var alt = cleanKeyword(prop.tags) || prop.title.slice(0, 100);
      await rest(
        'PATCH',
        'posts?slug=eq.' + encodeURIComponent(prop.slug),
        svc,
        { cover_url: publicUrl, image_alt: alt, updated_at: new Date().toISOString() }
      );
      console.log('SAVED  ' + prop.slug + ' -> ' + publicUrl);
      saved++;
    } catch (e) {
      console.log('FAILED ' + prop.slug + ' : ' + e.message);
    }
  }
  console.log('\nDone. Updated ' + saved + ' / ' + proposals.length + ' posts.');
}

main().catch(function (e) {
  console.error(e && e.message ? e.message : e);
  process.exit(1);
});
