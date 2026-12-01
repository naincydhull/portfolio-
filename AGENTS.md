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
| `blog.html` | Separate blog page (linked from the site nav/footer). Loads published posts from Supabase `posts`, renders the list, and opens the full post inline on the same page via `#slug`. Footer syncs brand/contact/settings from `site_content`. |
| `admin.html` | Admin panel (`noindex`). Supabase email/password login. Tabs: Dashboard, Profile, About, Education, Skills, Projects, Blog, Contact, Settings, Messages. Live previews are click-to-edit. |
| `setup.html` | One-time setup helper. Buttons open/copy the Supabase SQL (setup + 403 fix) prefilled. |
| `setup.sql` | Source of truth for Supabase setup. Creates `site_content` + `posts`, fixes `projects`/`messages` grants + RLS, adds realtime, creates `project-images` storage bucket + policies. Safe to re-run. |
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
- `posts` — `id` (uuid), `slug` (unique), `title`, `excerpt`, `content` (plain text), `cover_url`, `tags` (array), `status` (`published`/`draft`), `published_at`, `created_at`. Anon can read only `published`; authenticated admin has full access. Drafts are visible only in the admin panel.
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

- Loads `posts` where `status = 'published'`, newest first, and renders cards (cover, date, title, excerpt, tags).
- Clicking a card opens the full post inline on the same page; the URL becomes `blog.html#<slug>`. `hashchange` + direct `#slug` loads are handled by `route()`. Unknown/empty hashes show the list.
- Content formatting: blank line = paragraph, `## ` = heading, `- ` = list item. All rendered via `textContent` (XSS-safe).
- Footer brand/contact/settings sync from `site_content`; hardcoded defaults stay if the fetch fails.

### admin.html behavior

- Two Supabase clients: `sb` (auth session, writes) and `sbRead` (anonymous reads for public content/projects).
- On every open it clears any existing local session and requires fresh login.
- `saveTab` buttons gather form fields → `saveContent(key, value)` → `upsert` into `site_content`.
- Generic list editors (`renderList`/`readList`/`wireList`/`fillList`) drive about cards, education items, skills, tools, contact items.
- Project CRUD uses the `#editor` `<dialog>`; screenshots are compressed + uploaded to `project-images`; captions encoded as `#cap=`.
- Blog CRUD uses the `#postEditor` `<dialog>`; reads `posts` with the authenticated `sb` client (so drafts are visible); covers uploaded to `project-images/blog/`. Slug auto-generated from the title and de-duplicated client-side.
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
- Blog content lives in `posts`; public page is `blog.html` (list + inline full post via `#slug`), admin UI is the Blog tab in `admin.html`. Simple content formatting: blank line = paragraph, `## ` = heading, `- ` = list.
- Add/change admin fields: update the form HTML, `fillAll()`, the matching `saveTab` data object, and the corresponding `apply*()` in `index.html` (plus import logic if needed).
- Change Supabase schema/permissions: edit `setup.sql` and mirror the SQL in `setup.html` (`SETUP_SQL`/`FIX_SQL`) and the `SETUP_SQL`/`FIX_SQL` arrays in `admin.html`.
- Deploy: Vercel serves the repo root; Render uses Build Command `bash render-build.sh`.

## Verification

- No test suite, linter, or typechecker exists. Verify by opening `index.html`, `blog.html`, and `admin.html` in a browser, checking the console for errors, and testing admin save → site refresh.
- Since Supabase is remote, avoid destructive SQL; setup scripts must stay idempotent (`if not exists`, `drop policy if exists`, `on conflict`).
- Never commit real credentials, secrets, or service-role keys.
