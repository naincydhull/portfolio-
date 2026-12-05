# AGENTS.md — Naincy Dhull Portfolio

Guidance for AI coding agents working in this repository.

## Project overview

Personal portfolio website for Naincy Dhull (Digital Marketer & Web Developer, Kaithal, Haryana).
Static HTML/CSS/JS site with a Supabase backend for editable content, projects, and contact messages.

- No build step, no package.json, no framework. Open `index.html` directly or deploy the repo as-is.
- Primary live URL: `https://naincydhull-portfolio.vercel.app` (no trailing slash).
- Mirror on Render: `https://portfolio-22oc.onrender.com` (canonical URLs rewritten at deploy by `render-build.sh`).

## File map

| Path | Purpose |
|---|---|
| `index.html` | Public portfolio. Hero, About, Education + Skills, Projects, Contact, Footer. Loads content/projects from Supabase and falls back to hardcoded markup. |
| `blog.html` | Blog front-end. Serves both `/blog` (list) and `/blog/<slug>` (single post) via pathname routing; `#slug` hash still works. Search + category filter, per-post SEO/JSON-LD, FAQ accordion, sanitized HTML content. Footer syncs brand/contact/settings from `site_content`. |
| `vercel.json` | Vercel rewrites: `/blog` → `/blog.html`, `/blog/:slug` → `/blog.html`. Without it `/blog` is a 404 on Vercel. Render ignores it (Render serves `/blog` natively but 404s `/blog/<slug>`). |
| `admin.html` | Admin panel (`noindex`). Supabase email/password login. Tabs: Dashboard, Profile, About, Education, Skills, Projects, Blog (with **✨ Blog Agent**), Contact, Settings, Messages. Live previews are click-to-edit. |
| `setup.html` | One-time setup helper. Buttons open/copy the Supabase SQL (setup + 403 fix) prefilled. |
| `setup.sql` | Source of truth for Supabase setup. Creates `site_content` + `posts`, fixes `projects`/`messages` grants + RLS, adds realtime, creates `project-images` storage bucket + policies. Safe to re-run. |
| `blog-seed.sql` | 7 published demo posts (HTML content, categories, 6 tags, meta title/description, 3 FAQs each). Run after `setup.sql`; safe to re-run (`on conflict (slug) do update`). |
| `README.md` | Human-facing setup/usage docs. |
| `robots.txt`, `sitemap.xml` | SEO files, contain the Vercel primary URL. |
| `render-build.sh` | Render build command: `sed`-replaces Vercel URL with Render URL in `index.html`, `blog.html`, `robots.txt`, `sitemap.xml`. |
| `favicon.ico`, `og-image.jpg` | Generated from hero photo. |
| `google946bc6a5704fef20.html` | Google Search Console verification file (do not delete). |
| `images/` | `hero-photo.webp`, `about-photo.webp`, project screenshots `image-01..21.webp`, tool icons `icon-01..13.svg`. |
| `naincy-portfolio/` | OLD packaged snapshot (index/admin/README). Not updated; do not edit. |
| `index (8).html`, `naincy-portfolio.zip` | OLD snapshots with embedded images. Not updated; do not edit. |

## Architecture / data flow

### Supabase

- URL: `https://jgieoxivnciypxxlnzuj.supabase.co`
- Public key: `sb_publishable_BvfyK8tvgNv_iPEokPJJmA_Fmy3iyN7` (publishable/anon only — NEVER add service-role keys or secrets to any file)
- Library: `https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.106.1`

Tables:

- `site_content` — `key text primary key`, `value jsonb`, `updated_at timestamptz`. Keys: `profile`, `about`, `education`, `skills`, `projects`, `contact`, `settings`. Public read (anon), full access for authenticated admin.
- `projects` — `id`, `title`, `kind`, `description`, `points` (array), `tags` (array), `live_url`, `images` (array of URLs, captions stored as `url#cap=Caption`), `sort_order`, `created_at`. Public read, admin CRUD, realtime enabled.
- `posts` — `id` (uuid), `slug` (unique), `title`, `excerpt`, `content` (HTML), `cover_url`, `tags` (array), `status` (`draft`/`scheduled`/`published`), `published_at`, `created_at`, plus agent/SEO fields: `focus_keyword`, `experience_notes` (text[]), `target_reader`, `language` (default `English`), `noindex` (bool), `facts_checked` (bool), `facts_to_check` (jsonb array), `scheduled_at` (timestamptz), `updated_at`. Anon can read only `published`; authenticated admin has full access. Drafts are visible only in the admin panel; `scheduled` posts auto-flip to `published` via `loadPosts()` when `scheduled_at <= now()`.
- `messages` — contact form submissions (`name`, `email`, `message`, `created_at`). Anon insert only; authenticated read/delete.
- Storage bucket `project-images` — public read; authenticated manage. Uploads are compressed client-side (`compress()` in `admin.html`, canvas → JPEG 0.85, max width 1400).

### index.html behavior

- Three inline `<script>` blocks at the bottom:
  1. UI effects (scroll progress bar, back-to-top, nav active state, card tilt/glow, word-split animations, education timeline draw/count-up, screenshot galleries, project row reveal).
  2. Projects loader: fetches `projects` ordered by `sort_order`, `id`; de-dupes by lowercased title; builds `.pj-row` markup; falls back to hardcoded project rows on any error; subscribes to Supabase Realtime to reload.
  3. Content loader: fetches `site_content`, applies `profile/about/education/skills/projects/contact/settings` via `applyProfile()`, `applyAbout()`, etc. Empty/missing data keeps the hardcoded HTML (never blank the site).
- Contact form inserts into `messages`; on failure opens a `mailto:` fallback. Honeypot field `website`, 30s client-side rate limit via `localStorage.lastMsgAt`.
- Content IDs used by both import and live updates: `sc-name`, `sc-tag`, `sc-intro`, `sc-ctas`, `sc-hello`, `sc-badge`, `sc-brand`, `sc-brand-foot`, `sc-about-*`, `sc-edu-*`, `sc-skills-*`, `sc-toolkit-*`, `sc-proj-*`, `sc-contact-*`, `sc-foot-*`, `sc-copy`.

### blog.html behavior

- Loads `posts` where `status = 'published'`, newest first, and renders cards (cover, date, category, read time, title, excerpt, tags).
- Routes on pathname: `/blog` shows the list, `/blog/<slug>` shows the post (`route()` + `pushState`/`popstate`; `#slug` hash still handled for old links). Clicking a card on a path under `/blog` uses `pushState`. Unknown slug → friendly message; fetch error → message + `console.error`.
- Search box (`#blogSearch`) + category dropdown (`#blogCat`) filter the list client-side (title/slug/category/tags).
- `posts.content` is HTML: sanitized with `sanitizeHTML()` (allowlist tags/attrs, `style` limited to safe props, `http(s)`/`mailto`/`tel` links only) then rendered into `#postBody.is-html`. Old plain-text `## `/`- ` rendering kept as fallback when content has no HTML tags.
- Per-post SEO: title, meta description, canonical, OG/Twitter tags, `Article` + `FAQPage` JSON-LD (`#postJSONLD`/`#faqJSONLD`); list view restores list SEO. Author, category, date, min read (`words/200`) and FAQ `<details>` accordion on the post page. `noindex` posts get `<meta name="robots" content="noindex,nofollow">` (removed again on the list view). Author box (`#authorBox`) sits under the tags; a missing/broken cover falls back to `/og-image.jpg` via an `error` listener.
- Footer brand/contact/settings sync from `site_content`; hardcoded defaults stay if the fetch fails.

### admin.html behavior

- Two Supabase clients: `sb` (auth session, writes) and `sbRead` (anonymous reads for public content/projects).
- On every open it clears any existing local session and requires fresh login.
- `saveTab` buttons gather form fields → `saveContent(key, value)` → `upsert` into `site_content`.
- Generic list editors (`renderList`/`readList`/`wireList`/`fillList`) drive about cards, education items, skills, tools, contact items.
- Project CRUD uses the `#editor` `<dialog>`; screenshots are compressed + uploaded to `project-images`; captions encoded as `#cap=`.
- Blog CRUD uses the `#postEditor` `<dialog>`; reads `posts` with the authenticated `sb` client (so drafts are visible); covers uploaded to `project-images/blog/` (or pasted URL in `#b_coverUrlText`). Fields: title, slug (auto until touched, live `/blog/…` preview), category (+ datalist from existing posts), author, excerpt, rich text (`#rte` contenteditable + `#rteToolbar`: font/size/color, B/I/U, H2/H3/P/Quote, lists, align, Link/Img URL/Image/Clear), tags, status (`#b_status` drives the Save/Publish label; `#postDraftBtn` hidden when draft), date, meta title/desc (60/160 counters), image alt, FAQs editor (`#b_faqList`, add/up/down/remove, stored as `faqs` jsonb). Content is passed through `sanitizePostHTML()` (same allowlist as blog.html + `font`) before save; `#postPreviewBtn` opens a styled preview window. List has search (`#postSearch`), status badges, and Publish/Unpublish toggle per row. `loadPosts()` logs errors with `console.error`.
- **Blog Agent** (`#agentPanel`, a collapsible `<details>` at the top of `#postEditor`, shown expanded for **new** posts and hidden when editing; `#agentOpenBtn` "✨ Blog Agent" is a shortcut = Add post + expand panel): two-step AI flow — **1) Outline** (3 title options + H2/H3 outline from focus keyword, experience notes, target reader, language, category) → **2) Write full draft** (approved outline → full HTML content + SEO fields). Provider is **Groq** (`https://api.groq.com/openai/v1/chat/completions`, `response_format: json_object`); API key + model live only in `localStorage` (`naincyGroqKey`, `naincyGroqModel`), never in the repo — default model `openai/gpt-oss-120b` (reasoning model — `agentCall` sends `max_tokens:12000` so long drafts + reasoning finish). System rules (`AG_RULES`) enforce: no invented facts (they go to `facts_to_check`), Indian units, experience notes quoted ≥2 places, length limits (content 800–1500w, title 40–65, meta_title ≤60, meta_desc 140–160, excerpt ≤200, slug 3–6 words, 3–6 tags, 3–5 FAQs), focus-keyword placement, internal links only from given published slugs, HTML whitelist, no `<h1>`, single language, JSON only. Agent output always saves as **draft**; editor shows `#seoChecklist` (auto checks + manual ticks + score); Publish/Schedule are gated until `#b_factsChecked` is ticked (and `#b_scheduledAt` is a future time for `scheduled`). Per-field `↻` regen buttons (`data-regen`) call a "Regenerate ONLY this field" prompt; `#postSeoBtn` ("✨ AI SEO") fills title/slug/excerpt/meta/tags/alt/FAQs/facts on an existing draft. `mergeFacts()` appends new facts without dropping manual ones. `scheduled_at` is written for `scheduled` posts; `loadPosts()` flips them to `published` server-side via `.lte('scheduled_at', now)`.
- Duplicate cleanup by title: `Remove duplicate projects` button; site + admin both de-dupe on read.
- `maybeSeedProjects()` auto-imports projects from `index.html` once per browser (`localStorage.naincyProjectsSeeded`).
- Settings → `Load website content into the database` parses `index.html` with `DOMParser` and seeds all `site_content` keys.
- Auto-seeds defaults for `education`, `skills`, `projects` heading when missing.
- 403 banner (`#permWarn`) appears when projects permissions fail; points to `setup.html` fix SQL.

## Conventions

- Plain HTML with mostly inline styles in `index.html`; shared classes + `<style>` block in `admin.html`. No CSS/JS files, no bundler.
- Vanilla ES5-ish JS in IIFEs; `var`, `function`, no modules. Match existing style; do not introduce frameworks or dependencies.
- All user-provided strings rendered via `textContent`/`esc()` or `escape` helpers — keep XSS-safe. Only allow `http(s)`, `mailto:`, `tel:`, `#` in links; only `http(s)`, `data:image/`, and relative image paths in images.
- Keep hardcoded fallback content in `index.html` in sync with what the admin imports/seed defaults use.
- Mobile breakpoints: `700px` (site/admin), `860px` (project rows), `640px` (gallery).
- When changing the primary domain, update `index.html`, `blog.html`, `robots.txt`, `sitemap.xml`, and `render-build.sh`.

## Common tasks

- Edit public copy/layout: `index.html` (keep `sc-*` IDs intact so admin updates still apply).
- Blog content lives in `posts` (HTML content); public page is `blog.html` served at `/blog` and `/blog/<slug>`; admin UI is the Blog tab in `admin.html`. Seed demo posts with `blog-seed.sql`.
- Add/change admin fields: update the form HTML, `fillAll()`, the matching `saveTab` data object, and the corresponding `apply*()` in `index.html` (plus import logic if needed).
- Change Supabase schema/permissions: edit `setup.sql` and mirror the SQL in `setup.html` (`SETUP_SQL`/`FIX_SQL`) and the `SETUP_SQL`/`FIX_SQL` arrays in `admin.html`.
- Deploy: Vercel serves the repo root; Render uses Build Command `bash render-build.sh`.

## Verification

- No package.json, linter, or typechecker exists (do not add one — Vercel would run `npm run build` and could break the static deploy). Verify with `node --check` on each inline `<script>` extracted from a page, an HTML parse (duplicate IDs, tag balance), `curl` against live URLs, and jsdom harnesses (in a temp dir with `npm install jsdom --no-save`) that boot `blog.html` with a stubbed Supabase client and assert routing/search/sanitizer/SEO behaviour, exercise `admin.html`'s `sanitizePostHTML` + Blog Agent flow (stub `fetch` for Groq), and check every `blog-seed.sql` post sanitizes with zero loss. Finally, open the pages in a browser and check the console.
- Since Supabase is remote, avoid destructive SQL; setup scripts must stay idempotent (`if not exists`, `drop policy if exists`, `on conflict`).
- Never commit real credentials, secrets, or service-role keys.