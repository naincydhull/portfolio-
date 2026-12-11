var SUPABASE_URL = 'https://jgieoxivnciypxxlnzuj.supabase.co';
var SUPABASE_ANON_KEY = 'sb_publishable_BvfyK8tvgNv_iPEokPJJmA_Fmy3iyN7';
var BUCKET = 'blog-covers';

function respond(res, status, code, message, extra) {
  var payload = { error: { code: code, message: message } };
  if (extra) payload = Object.assign(payload, extra);
  res.status(status).json(payload);
}

function cleanKeyword(q) {
  return String(q || '')
    .replace(/[^a-zA-Z0-9\s,-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80);
}

function pixabayKey() {
  var k = String(process.env.PIXABAY_API_KEY || '').trim();
  return k || null;
}

function serviceKey() {
  var k = String(process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  return k || null;
}

async function searchPixabay(keyword, limit) {
  var key = pixabayKey();
  if (!key) {
    var err = new Error('Vercel Environment Variable PIXABAY_API_KEY is not set.');
    err.status = 503;
    err.code = 'missing_pixabay_key';
    throw err;
  }
  var q = cleanKeyword(keyword);
  if (!q) {
    var err2 = new Error('Keyword required for image search.');
    err2.status = 400;
    err2.code = 'missing_keyword';
    throw err2;
  }
  var n = Math.min(20, Math.max(1, Number(limit) || 10));
  var url = 'https://pixabay.com/api/?key=' + encodeURIComponent(key) +
    '&q=' + encodeURIComponent(q) +
    '&image_type=photo&orientation=horizontal&safesearch=true&per_page=' + n;
  var r = await fetch(url, { signal: AbortSignal.timeout(12000) });
  var data = null;
  try { data = await r.json(); } catch (e) {}
  if (!r.ok) {
    var msg = (data && (data.error || data.message)) || ('Pixabay HTTP ' + r.status);
    var err3 = new Error(msg);
    err3.status = r.status === 429 ? 429 : 502;
    err3.code = r.status === 429 ? 'pixabay_rate_limit' : 'pixabay_unavailable';
    throw err3;
  }
  var hits = Array.isArray(data && data.hits) ? data.hits : [];
  var out = [];
  for (var i = 0; i < hits.length; i++) {
    var h = hits[i];
    var w = Number(h.imageWidth) || 0;
    var ht = Number(h.imageHeight) || 0;
    if (w && ht && w < ht) continue;
    var large = String(h.largeImageURL || h.webformatURL || '');
    var thumb = String(h.webformatURL || h.previewURL || '');
    if (!large || !/^https?:\/\//i.test(large)) continue;
    out.push({
      id: h.id,
      thumb: thumb,
      large: large,
      tags: String(h.tags || '').slice(0, 120),
      width: w,
      height: ht,
      page_url: String(h.pageURL || '')
    });
    if (out.length >= limit) break;
  }
  if (!out.length) {
    var err4 = new Error('Pixabay par is keyword se landscape image nahi mili.');
    err4.status = 404;
    err4.code = 'no_images';
    throw err4;
  }
  return out;
}

async function downloadBinary(url) {
  var r = await fetch(url, { signal: AbortSignal.timeout(20000), redirect: 'follow' });
  if (!r.ok) {
    var err = new Error('Image download failed (HTTP ' + r.status + ').');
    err.status = 502;
    err.code = 'download_failed';
    throw err;
  }
  var ct = String(r.headers.get('content-type') || '').split(';')[0].trim();
  if (ct && ct.indexOf('image/') !== 0) {
    var err2 = new Error('Downloaded file is not an image.');
    err2.status = 502;
    err2.code = 'not_an_image';
    throw err2;
  }
  var buf = Buffer.from(await r.arrayBuffer());
  if (!buf.length) {
    var err3 = new Error('Downloaded image is empty.');
    err3.status = 502;
    err3.code = 'empty_image';
    throw err3;
  }
  if (!ct) ct = 'image/jpeg';
  return { buffer: buf, contentType: ct };
}

async function ensureBucket(svcKey) {
  var r = await fetch(SUPABASE_URL + '/storage/v1/bucket', {
    method: 'POST',
    headers: {
      apikey: svcKey,
      Authorization: 'Bearer ' + svcKey,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ id: BUCKET, name: BUCKET, public: true }),
    signal: AbortSignal.timeout(10000)
  });
  if (r.ok || r.status === 409) return;
  var text = '';
  try { text = await r.text(); } catch (e) {}
  if (text && /already exists|duplicate/i.test(text)) return;
}

async function uploadToStorage(svcKey, filename, buffer, contentType) {
  await ensureBucket(svcKey);
  var path = BUCKET + '/' + filename;
  var r = await fetch(SUPABASE_URL + '/storage/v1/object/' + path, {
    method: 'PUT',
    headers: {
      apikey: svcKey,
      Authorization: 'Bearer ' + svcKey,
      'Content-Type': contentType || 'image/jpeg',
      'x-upsert': 'true'
    },
    body: buffer,
    signal: AbortSignal.timeout(30000)
  });
  if (!r.ok) {
    var text = '';
    try { text = await r.text(); } catch (e) {}
    var err = new Error(text || ('Storage upload failed (HTTP ' + r.status + ').'));
    err.status = 502;
    err.code = 'storage_upload_failed';
    throw err;
  }
  return SUPABASE_URL + '/storage/v1/object/public/' + path;
}

function filenameFor(keyword, ext) {
  var base = cleanKeyword(keyword).toLowerCase().replace(/\s+/g, '-').replace(/-+/g, '-').slice(0, 40) || 'cover';
  var ext2 = ext === 'image/png' ? 'png' : ext === 'image/webp' ? 'webp' : 'jpg';
  return 'px-' + base + '-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.' + ext2;
}

async function searchCandidates(keyword, limit) {
  return searchPixabay(keyword, limit);
}

async function storePixabayImage(svcKey, imageUrl, keyword) {
  if (!svcKey) {
    var err = new Error('Vercel Environment Variable SUPABASE_SERVICE_ROLE_KEY is not set.');
    err.status = 503;
    err.code = 'missing_service_key';
    throw err;
  }
  if (!/^https?:\/\//i.test(String(imageUrl || ''))) {
    var err2 = new Error('Valid image URL required.');
    err2.status = 400;
    err2.code = 'invalid_image_url';
    throw err2;
  }
  var dl = await downloadBinary(imageUrl);
  var name = filenameFor(keyword || 'cover', dl.contentType);
  return uploadToStorage(svcKey, name, dl.buffer, dl.contentType);
}

async function findAndStoreCover(svcKey, keyword) {
  var list = await searchPixabay(keyword, 8);
  var best = list[0];
  var url = await storePixabayImage(svcKey, best.large, keyword);
  return { url: url, thumb: best.thumb, tags: best.tags, keyword: cleanKeyword(keyword) };
}

async function rest(method, path, svcKey, body) {
  var headers = {
    apikey: svcKey,
    Authorization: 'Bearer ' + svcKey,
    'Content-Type': 'application/json'
  };
  if (method === 'POST' || method === 'PATCH' || method === 'PUT') headers.Prefer = 'return=representation';
  var opts = { method: method, headers: headers };
  if (body) opts.body = JSON.stringify(body);
  var r = await fetch(SUPABASE_URL + '/rest/v1/' + path, opts);
  var data = null;
  try { data = await r.json(); } catch (e) {}
  if (!r.ok) {
    var err = new Error((data && (data.message || data.hint)) || ('Supabase HTTP ' + r.status));
    err.status = r.status >= 400 && r.status < 600 ? r.status : 502;
    err.code = 'supabase_error';
    throw err;
  }
  return data;
}

function backfillKeyword(p) {
  var fk = cleanKeyword(p.focus_keyword);
  if (fk && fk.split(' ').length <= 5) return fk;
  var stop = {
    a: 1, an: 1, the: 1, to: 1, for: 1, of: 1, on: 1, in: 1, with: 1, and: 1, or: 1,
    how: 1, i: 1, why: 1, every: 1, needs: 1, get: 1, your: 1, my: 1, me: 1,
    use: 1, does: 1, do: 1, can: 1, you: 1, we: 1, it: 1, is: 1, are: 1, be: 1,
    a: 1, by: 1, at: 1, as: 1, from: 1, into: 1, when: 1, what: 1, which: 1,
    practical: 1, guide: 1, basics: 1, steps: 1, faster: 1, show: 1, name: 1
  };
  var words = cleanKeyword(p.title || fk).toLowerCase().split(' ').filter(Boolean);
  var kept = [];
  for (var i = 0; i < words.length; i++) {
    var w = words[i].replace(/[^a-z0-9-]/g, '');
    if (!w || stop[w]) continue;
    if (kept.indexOf(w) >= 0) continue;
    kept.push(w);
    if (kept.length >= 4) break;
  }
  if (fk) {
    var fkw = fk.toLowerCase().split(' ').filter(Boolean);
    for (var j = 0; j < fkw.length && kept.length < 4; j++) {
      var fw = fkw[j].replace(/[^a-z0-9-]/g, '');
      if (fw && !stop[fw] && kept.indexOf(fw) < 0) kept.push(fw);
    }
  }
  return kept.join(' ') || fk || cleanKeyword(p.title).slice(0, 60);
}

async function backfillPlan(svcKey) {
  var rows = await rest(
    'GET',
    'posts?select=id,slug,title,focus_keyword,image_alt,cover_url&cover_url=is.null&order=created_at.asc&limit=50',
    svcKey
  );
  if (!Array.isArray(rows)) rows = [];
  var proposals = [];
  for (var i = 0; i < rows.length; i++) {
    var p = rows[i];
    var keyword = backfillKeyword(p);
    var line = {
      slug: p.slug,
      title: p.title,
      keyword: keyword,
      image_url: null,
      tags: '',
      error: null
    };
    if (!keyword) {
      line.error = 'no keyword';
      proposals.push(line);
      continue;
    }
    try {
      var hits = await searchPixabay(keyword, 8);
      if (hits[0]) {
        line.image_url = hits[0].large;
        line.tags = hits[0].tags;
      } else {
        line.error = 'no landscape results';
      }
    } catch (e) {
      line.error = e.message || 'search failed';
    }
    proposals.push(line);
    await new Promise(function (r) { setTimeout(r, 200); });
  }
  return proposals;
}

async function backfillApply(svcKey, proposals) {
  if (!Array.isArray(proposals)) {
    var err = new Error('proposals array required.');
    err.status = 400;
    err.code = 'invalid_proposals';
    throw err;
  }
  var saved = 0;
  var failed = [];
  for (var i = 0; i < proposals.length; i++) {
    var prop = proposals[i];
    if (!prop || !prop.slug || !prop.image_url) continue;
    try {
      var stored = await storePixabayImage(svcKey, prop.image_url, prop.keyword || prop.title || prop.slug);
      var alt = cleanKeyword(prop.tags) || String(prop.title || '').trim().slice(0, 100) || null;
      await rest(
        'PATCH',
        'posts?slug=eq.' + encodeURIComponent(prop.slug),
        svcKey,
        { cover_url: stored, image_alt: alt, updated_at: new Date().toISOString() }
      );
      saved++;
    } catch (e) {
      failed.push({ slug: prop.slug, error: e.message || 'failed' });
    }
  }
  return { saved: saved, failed: failed, total: proposals.length };
}

async function verifyAdmin(req) {
  var auth = String(req.headers.authorization || '');
  var token = auth.match(/^Bearer\s+(.+)$/i);
  if (!token) return { ok: false, status: 401, message: 'Admin login required.' };

  var expectedCron = String(process.env.CRON_SECRET || '').trim();
  if (expectedCron) {
    var a = Buffer.from(token[1].trim());
    var b = Buffer.from(expectedCron);
    if (a.length === b.length && a.length > 0) {
      try {
        var crypto = require('crypto');
        if (crypto.timingSafeEqual(a, b)) return { ok: true, via: 'cron' };
      } catch (e) {}
    }
  }

  try {
    var session = await fetch(SUPABASE_URL + '/auth/v1/user', {
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: 'Bearer ' + token[1]
      },
      signal: AbortSignal.timeout(10000)
    });
    if (!session.ok) return { ok: false, status: 401, message: 'Admin login expired. Please log in again.' };
    var user = await session.json();
    var adminEmail = String(process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    if (!adminEmail) return { ok: false, status: 503, message: 'Set ADMIN_EMAIL to the Supabase admin login email.' };
    if (!user || String(user.email || '').trim().toLowerCase() !== adminEmail) {
      return { ok: false, status: 403, message: 'This account is not allowed to use image search.' };
    }
    return { ok: true, via: 'admin' };
  } catch (e) {
    return { ok: false, status: 503, message: 'Could not verify admin login. Please try again.' };
  }
}

module.exports = async function (req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return respond(res, 405, 'method_not_allowed', 'Only POST requests are supported.');
  }

  var auth = await verifyAdmin(req);
  if (!auth.ok) return respond(res, auth.status, auth.status === 403 ? 'forbidden' : 'unauthorized', auth.message);

  var body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (e) { body = null; }
  }
  if (!body || typeof body !== 'object') {
    return respond(res, 400, 'invalid_request', 'Request body missing.');
  }

  var mode = String(body.mode || 'search');
  var keyword = String(body.keyword || body.title || '').trim();
  var svcKey = serviceKey();

  try {
    if (mode === 'search') {
      var limit = Math.min(6, Math.max(1, Number(body.limit) || 6));
      var results = await searchCandidates(keyword, limit);
      return res.status(200).json({
        ok: true,
        results: results.map(function (r) {
          return { id: r.id, thumb: r.thumb, large: r.large, tags: r.tags, width: r.width, height: r.height };
        })
      });
    }

    if (mode === 'store') {
      if (!svcKey) return respond(res, 503, 'missing_service_key', 'Vercel Environment Variable SUPABASE_SERVICE_ROLE_KEY is not set.');
      var stored = await storePixabayImage(svcKey, String(body.image_url || ''), keyword);
      return res.status(200).json({ ok: true, url: stored });
    }

    if (mode === 'find') {
      if (!svcKey) return respond(res, 503, 'missing_service_key', 'Vercel Environment Variable SUPABASE_SERVICE_ROLE_KEY is not set.');
      var found = await findAndStoreCover(svcKey, keyword);
      return res.status(200).json({ ok: true, url: found.url, keyword: found.keyword, tags: found.tags });
    }

    if (mode === 'backfill') {
      if (!svcKey) return respond(res, 503, 'missing_service_key', 'Vercel Environment Variable SUPABASE_SERVICE_ROLE_KEY is not set.');
      var plan = await backfillPlan(svcKey);
      return res.status(200).json({ ok: true, apply: false, count: plan.length, proposals: plan });
    }

    if (mode === 'backfill-apply') {
      if (!svcKey) return respond(res, 503, 'missing_service_key', 'Vercel Environment Variable SUPABASE_SERVICE_ROLE_KEY is not set.');
      if (body.confirm !== true && body.confirm !== 'yes') {
        return respond(res, 400, 'confirm_required', 'Send confirm:true only after reviewing the dry-run list.');
      }
      var result = await backfillApply(svcKey, body.proposals);
      return res.status(200).json({ ok: true, apply: true, saved: result.saved, failed: result.failed, total: result.total });
    }

    return respond(res, 400, 'invalid_mode', 'mode must be search, store, find, backfill, or backfill-apply.');
  } catch (error) {
    var status = error && error.status && error.status >= 400 && error.status < 600 ? error.status : 500;
    var code = (error && error.code) || 'pixabay_failed';
    return respond(res, status, code, (error && error.message) || 'Image search failed.');
  }
};

module.exports.searchCandidates = searchCandidates;
module.exports.storePixabayImage = storePixabayImage;
module.exports.findAndStoreCover = findAndStoreCover;
module.exports.cleanKeyword = cleanKeyword;
module.exports.backfillPlan = backfillPlan;
module.exports.backfillApply = backfillApply;

module.exports.config = {
  api: { bodyParser: { sizeLimit: '4mb' } },
  maxDuration: 60
};
