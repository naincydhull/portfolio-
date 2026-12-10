var crypto = require('crypto');
var SUPABASE_URL = 'https://jgieoxivnciypxxlnzuj.supabase.co';
var ALLOWED_MODELS = ['openai/gpt-oss-120b', 'llama-3.3-70b-versatile'];
var AI_TAG = 'ai-weekly';

function respond(res, status, code, message, extra) {
  var payload = { error: { code: code, message: message } };
  if (extra) payload = Object.assign(payload, extra);
  res.status(status).json(payload);
}

function timingSafeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  var bufA = Buffer.from(a);
  var bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function stripTags(html) {
  return String(html || '').replace(/<[^>]*>/g, ' ').replace(/&[a-z]+;/gi, ' ').replace(/\s+/g, ' ').trim();
}

function wordCount(html) {
  var t = stripTags(html);
  return t ? t.split(/\s+/).filter(Boolean).length : 0;
}

function sanitizeContent(html) {
  var allowed = /^(P|BR|H2|H3|H4|UL|OL|LI|STRONG|B|EM|I|U|S|DEL|INS|CODE|PRE|BLOCKQUOTE|HR|A|IMG|SPAN|DIV|SUB|SUP|MARK|SMALL|FONT|FIGURE|FIGCAPTION)$/i;
  var out = String(html || '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<\/?(iframe|object|embed|form|input|select|textarea|svg|noscript)[^>]*>/gi, '')
    .replace(/\son[a-z]+\s*=\s*"[^"]*"/gi, '')
    .replace(/\son[a-z]+\s*=\s*'[^']*'/gi, '')
    .replace(/\son[a-z]+\s*=\s*[^\s>]+/gi, '')
    .replace(/(href|src)\s*=\s*("|')\s*javascript:[^"']*\2/gi, '$1="#"')
    .replace(/(href|src)\s*=\s*("|')\s*data:(?!image\/)[^"']*\2/gi, '$1="#"');
  out = out.replace(/<\/?([a-zA-Z0-9]+)(\s[^>]*)?>/g, function (match, tag) {
    if (!allowed.test(tag)) return '';
    return match;
  });
  return out;
}

function normalizeStrList(v, min, max) {
  if (!Array.isArray(v)) return [];
  var out = v.map(function (x) { return String(x || '').trim(); }).filter(Boolean);
  if (max && out.length > max) out = out.slice(0, max);
  if (min && out.length < min) return [];
  return out;
}

function normalizeFaqs(v) {
  if (!Array.isArray(v)) return [];
  return v.map(function (f) {
    return { q: String((f && f.q) || '').trim(), a: String((f && f.a) || '').trim() };
  }).filter(function (f) { return f.q.length > 5 && f.a.length > 10; }).slice(0, 5);
}

function normalizeFacts(v) {
  if (!Array.isArray(v)) return [];
  return v.map(function (f) {
    var fact = typeof f === 'string' ? f : String((f && f.fact) || '');
    return { fact: fact.trim(), checked: false };
  }).filter(function (f) { return f.fact; }).slice(0, 20);
}

function postSlug(s) {
  return String(s || '').toLowerCase().trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80);
}

async function supabaseRest(method, path, serviceKey, body) {
  var headers = {
    apikey: serviceKey,
    Authorization: 'Bearer ' + serviceKey,
    'Content-Type': 'application/json'
  };
  if (method === 'POST') headers.Prefer = 'return=representation';
  var opts = { method: method, headers: headers };
  if (body) opts.body = JSON.stringify(body);
  var r = await fetch(SUPABASE_URL + '/rest/v1/' + path, opts);
  var data = null;
  try { data = await r.json(); } catch (e) {}
  if (!r.ok) {
    var msg = (data && (data.message || data.hint || data.error)) || ('Supabase HTTP ' + r.status);
    var err = new Error(msg);
    err.status = r.status;
    throw err;
  }
  return data;
}

async function callGroq(apiKey, messages, model) {
  var payload = {
    model: model,
    messages: messages,
    temperature: 0.7,
    max_tokens: 12000
  };
  var response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + apiKey
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(55000)
  });
  var result = null;
  try { result = await response.json(); } catch (e) {}
  if (!response.ok) {
    var err = new Error((result && result.error && result.error.message) || ('Groq HTTP ' + response.status));
    err.status = response.status;
    throw err;
  }
  var text = result && result.choices && result.choices[0] && result.choices[0].message && result.choices[0].message.content;
  if (!text) throw new Error('Groq se khaali response mila.');
  return text;
}

function aiJson(text) {
  var t = String(text || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
  var candidates = [t];
  var start = t.indexOf('{');
  var end = t.lastIndexOf('}');
  if (start >= 0 && end > start && t.slice(start, end + 1) !== t) candidates.push(t.slice(start, end + 1));
  for (var i = 0; i < candidates.length; i++) {
    try { return JSON.parse(candidates[i]); } catch (e) {}
  }
  throw new Error('AI ka JSON valid nahi tha.');
}

var RULES =
  'Rules (strict, follow every one):\n' +
  '1. Never invent facts: no fake numbers, studies, quotes, prices, dates or client results.\n' +
  '2. Put EVERY number, date, measurement or proper name you use into facts_to_check as separate short items.\n' +
  '3. Stay on topic; no unrelated examples or analogies.\n' +
  '4. Use Indian units: metres, kg, rupees (₹).\n' +
  '5. Do NOT invent personal experiences or write in first person about things the author "did". Write informative third-person guidance. experience_notes must be an empty array [].\n' +
  '6. Write for the reader. Never address the writer inside the blog.\n' +
  '7. Lengths: content 800-1500 words; title 40-65 chars; meta_title max 60 chars; meta_description 140-160 chars; excerpt max 200 chars; slug 3-6 lowercase words with hyphens (drop stopwords a/the/of/to/in); 3-6 tags each 1-3 lowercase words; faqs 3-5 with 2-4 line answers; image_alt one short sentence 5-15 words.\n' +
  '8. Focus keyword must appear in: title, slug, first 2-3 lines, at least one H2, and meta_description once. Do not stuff it elsewhere.\n' +
  '9. Internal links: ONLY from the list of existing posts given to you; 2-3 links using href="/blog/<slug>". Never invent links. If no posts given, use zero internal links.\n' +
  '10. No clickbait, no false promises (e.g. "become a pro in 2 days").\n' +
  '11. Structure: content HTML must contain NO h1 (the title is the only h1). Main sections are h2 (5-8 of them), h3 only inside an h2. Short paragraphs of 2-4 lines; use ul/li where helpful.\n' +
  '12. Content HTML allows only: p, h2, h3, ul, ol, li, strong, em, u, blockquote, a[href], br. No styles, scripts, images or classes inside content.\n' +
  '13. One language only — English for the ENTIRE blog.\n' +
  '14. Output strict JSON only, no markdown fences, no commentary.\n' +
  '15. Topic must be NEW and different from every existing post title/slug listed below. Choose a useful topic yourself within: digital marketing, SEO, web development, freelancing/career, portfolio/cv, social media, content marketing, google analytics, small-business online growth.';

async function generatePost(existing) {
  var groqKey = process.env.GROQ_API_KEY;
  if (!groqKey) throw Object.assign(new Error('GROQ_API_KEY missing'), { status: 503, code: 'missing_server_key' });

  var existingList = existing.map(function (p) {
    return { title: p.title, slug: p.slug };
  });

  var sys =
    'You are the Blog Agent for Naincy Dhull (Digital Marketer & Web Developer, Kaithal, Haryana). His portfolio blog.\n' +
    RULES +
    '\nFor THIS step return ONE complete JSON post as:\n' +
    '{"topic":"...","title":"...","slug":"...","excerpt":"...","content_html":"...","category":"...","focus_keyword":"...","target_reader":"...","language":"English","tags":["..."],"meta_title":"...","meta_description":"...","image_alt":"...","image_keyword":"2-4 word English photo phrase matching this topic","faqs":[{"q":"...","a":"..."}],"facts_to_check":["..."]}\n' +
    'Choose ONE new topic yourself. Do not reuse any existing title or slug. image_keyword must describe a real-world photo that fits the topic (e.g. "laptop analytics dashboard", "small shop storefront", "smartphone social media").';

  var user =
    'Existing posts (topic and slug must be DIFFERENT from these):\n' +
    JSON.stringify(existingList) +
    '\n\nPick a fresh useful topic and write a COMPLETE blog post of 800-1500 words now. ' +
    'Write FULL detailed paragraphs under every H2 section — do not stop early. ' +
    'Every section must have substantial content. Return strict JSON only.';

  var messages = [
    { role: 'system', content: sys },
    { role: 'user', content: user }
  ];

  var model = 'llama-3.3-70b-versatile';
  var text;
  try {
    text = await callGroq(groqKey, messages, model);
  } catch (e) {
    if (e && (e.status === 400 || e.status === 404) && model !== 'openai/gpt-oss-120b') {
      model = 'openai/gpt-oss-120b';
      text = await callGroq(groqKey, messages, model);
    } else {
      throw e;
    }
  }

  var data;
  try {
    data = aiJson(text);
  } catch (e) {
    text = await callGroq(groqKey, messages.concat([
      { role: 'assistant', content: String(text).slice(0, 12000) },
      { role: 'user', content: 'Your previous answer was invalid JSON. Return a corrected complete JSON object only, with no markdown fences.' }
    ]), model);
    data = aiJson(text);
  }

  var content = sanitizeContent(data.content_html || '');
  var words = wordCount(content);
  if (words < 500) throw Object.assign(new Error('AI draft ' + words + ' words ka hai (need 500+).'), { status: 502, code: 'content_too_short' });

  var tags = normalizeStrList(data.tags, 3, 6).map(function (t) {
    return t.toLowerCase();
  });
  if (tags.length < 3) tags = ['blog', 'guide', 'tips'];
  if (tags.indexOf(AI_TAG) < 0) tags.push(AI_TAG);

  var title = String(data.title || '').trim();
  if (title.length < 40 || title.length > 65) {
    if (title.length > 65) title = title.slice(0, 63).trim();
  }

  var slug = postSlug(data.slug || title);
  if (!slug) slug = 'ai-post-' + Date.now();

  var faqs = normalizeFaqs(data.faqs);
  if (faqs.length < 3) {
    faqs = [
      { q: 'What is ' + (data.focus_keyword || 'this topic') + '?', a: 'A short practical explanation covers the main idea and why it matters for beginners.' },
      { q: 'How do I get started with ' + (data.focus_keyword || 'this topic') + '?', a: 'Start with the basic steps in the article, apply them one at a time, and measure results as you go.' },
      { q: 'How long does it take to see results?', a: 'Timelines vary by situation, but consistent effort over a few weeks usually shows clear improvement.' }
    ];
  }

  var now = new Date().toISOString();
  var imageKeyword = String(data.image_keyword || data.topic || title)
    .toLowerCase()
    .replace(/[^a-z0-9\s,-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .slice(0, 5)
    .join(' ');
  var coverUrl = await resolveCoverImage(imageKeyword, slug);

  var payload = {
    slug: slug,
    title: title || 'Untitled',
    excerpt: String(data.excerpt || '').trim().slice(0, 200) || stripTags(content).slice(0, 180),
    content: content,
    cover_url: coverUrl,
    image_alt: String(data.image_alt || '').trim().slice(0, 140) || title,
    category: String(data.category || '').trim().slice(0, 60) || 'Guides',
    author_name: 'Naincy Dhull',
    tags: tags,
    meta_title: String(data.meta_title || title).trim().slice(0, 60),
    meta_description: String(data.meta_description || '').trim().slice(0, 160) || stripTags(content).slice(0, 155),
    faqs: faqs,
    status: 'draft',
    published_at: now,
    focus_keyword: String(data.focus_keyword || '').trim().slice(0, 80) || null,
    experience_notes: [],
    target_reader: String(data.target_reader || '').trim().slice(0, 200) || null,
    language: 'English',
    noindex: false,
    facts_checked: false,
    facts_to_check: normalizeFacts(data.facts_to_check),
    scheduled_at: null,
    updated_at: now
  };

  return { payload: payload, model: model, words: words, topic: String(data.topic || title), image_keyword: imageKeyword, cover_url: coverUrl };
}

function safeHttpUrl(u) {
  var s = String(u || '').trim();
  if (/^https?:\/\//i.test(s)) return s;
  return '';
}

async function resolveCoverImage(keyword, slug) {
  var kw = String(keyword || '').trim().replace(/\s+/g, '+').slice(0, 60);
  var localFallback = '/og-image.jpg';

  if (kw) {
    try {
      var r = await fetch(
        'https://api.openverse.org/v1/images/?q=' + encodeURIComponent(kw) +
        '&page_size=6&license_type=commercial&mature=false&extension=jpg,png,jpeg,webp',
        { signal: AbortSignal.timeout(8000), headers: { Accept: 'application/json' } }
      );
      if (r.ok) {
        var data = await r.json();
        var results = Array.isArray(data && data.results) ? data.results : [];
        for (var i = 0; i < results.length; i++) {
          var u = safeHttpUrl(results[i] && (results[i].url || results[i].thumbnail));
          if (u) return u;
        }
      }
    } catch (e) { /* fall through */ }

    try {
      var flickr = 'https://loremflickr.com/1200/630/' + encodeURIComponent(kw.replace(/\s+/g, ',')) + '?lock=' +
        Math.abs(hashStr(String(slug || kw))) % 100000;
      var head = await fetch(flickr, { method: 'HEAD', signal: AbortSignal.timeout(6000), redirect: 'follow' });
      if (head.ok) {
        var loc = head.headers.get('location') || flickr;
        var finalUrl = safeHttpUrl(loc) || safeHttpUrl(flickr);
        if (finalUrl) return finalUrl;
      }
    } catch (e) { /* fall through */ }
  }

  return localFallback;
}

function hashStr(s) {
  var h = 0;
  for (var i = 0; i < s.length; i++) h = ((h * 31) + s.charCodeAt(i)) >>> 0;
  return h | 0;
}

module.exports = async function (req, res) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return respond(res, 405, 'method_not_allowed', 'Only GET or POST requests are supported.');
  }

  var auth = String(req.headers.authorization || '');
  var token = auth.match(/^Bearer\s+(.+)$/i);
  var expected = process.env.CRON_SECRET;
  if (!expected) {
    return respond(res, 503, 'missing_cron_secret', 'Vercel Environment Variable CRON_SECRET is not set.');
  }
  if (!token || !timingSafeEqual(token[1].trim(), String(expected).trim())) {
    return respond(res, 401, 'unauthorized', 'Invalid CRON_SECRET.');
  }

  var serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  var envDebug = {
    CRON_SECRET: !!process.env.CRON_SECRET,
    SUPABASE_SERVICE_ROLE_KEY: !!process.env.SUPABASE_SERVICE_ROLE_KEY,
    GROQ_API_KEY: !!process.env.GROQ_API_KEY,
    GROQ_API_KEY_len: process.env.GROQ_API_KEY ? String(process.env.GROQ_API_KEY).length : 0,
    GROQ_API_KEY_prefix: process.env.GROQ_API_KEY ? String(process.env.GROQ_API_KEY).slice(0, 4) : ''
  };
  if (req.query && (req.query.debug === '1' || req.query.debug === 'true')) {
    return res.status(200).json({ ok: true, debug_env: envDebug });
  }
  if (!serviceKey) {
    return respond(res, 503, 'missing_service_key', 'Vercel Environment Variable SUPABASE_SERVICE_ROLE_KEY is not set.', { debug_env: envDebug });
  }
  if (!process.env.GROQ_API_KEY) {
    return respond(res, 503, 'missing_server_key', 'Vercel Environment Variable GROQ_API_KEY is not set.', { debug_env: envDebug });
  }

  try {
    var sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
    var recent = await supabaseRest(
      'GET',
      'posts?select=id,tags,created_at&created_at=gte.' + encodeURIComponent(sevenDaysAgo) + '&order=created_at.desc&limit=10',
      serviceKey
    );
    var already = Array.isArray(recent) && recent.some(function (p) {
      return Array.isArray(p.tags) && p.tags.indexOf(AI_TAG) >= 0;
    });
    if (already) {
      return res.status(200).json({ ok: true, skipped: true, reason: 'AI draft already exists in the last 7 days.' });
    }

    var existing = await supabaseRest(
      'GET',
      'posts?select=slug,title&order=created_at.desc&limit=30',
      serviceKey
    );
    if (!Array.isArray(existing)) existing = [];

    var generated = await generatePost(existing);

    var inserted = await supabaseRest('POST', 'posts', serviceKey, generated.payload);
    var row = Array.isArray(inserted) ? inserted[0] : inserted;

    return res.status(200).json({
      ok: true,
      skipped: false,
      id: row && row.id,
      slug: generated.payload.slug,
      title: generated.payload.title,
      topic: generated.topic,
      words: generated.words,
      model: generated.model,
      image_keyword: generated.image_keyword,
      cover_url: generated.cover_url,
      status: 'draft',
      message: 'Weekly AI draft created. Review it in Admin → Blog, then Publish.'
    });
  } catch (error) {
    var status = error && error.status && error.status >= 400 && error.status < 600 ? error.status : 500;
    if (status === 401 || status === 403) status = 502;
    var code = (error && error.code) || 'auto_post_failed';
    return respond(res, status, code, (error && error.message) || 'Auto post failed.');
  }
};

module.exports.config = {
  api: { bodyParser: { sizeLimit: '1mb' } },
  maxDuration: 60
};
