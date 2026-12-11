# portfolio-

Aspiring Digital Marketer | Building with AI tools |

## Files

| File | What it is |
|---|---|
| `index.html` | The portfolio website |
| `blog.html` | The blog page. Live at `/blog` (list) and `/blog/<slug>` (single post) |
| `admin.html` | The admin panel (open it as `your-site/admin.html`) |
| `setup.sql` | One-time Supabase setup — **run this first** |
| `blog-seed.sql` | 7 ready-made blog posts — **run after `setup.sql`** (safe to re-run) |
| `vercel.json` | Makes `/blog` and `/blog/<slug>` work on Vercel + weekly AI draft cron |
| `api/auto-post.js` | Weekly cron: AI picks a topic and writes a full blog post → **published** automatically (zero click) |
| `naincy-portfolio/` + `.zip` | Old packaged snapshot (not updated) |

## Admin panel

Open `admin.html`, log in with your Supabase admin email, and you get:

- **Dashboard** – total projects, messages, how many website sections are saved
- **Profile** – hero line, name, tagline, intro, both buttons, "Say Hello" button, photo badge, hero photo
- **About** – heading, both paragraphs, about photo, bullet cards
- **Education** – timeline items (year, title, percent, description)
- **Skills** – skill cards + the "Tools I Use" toolkit list
- **Projects** – section heading + full project CRUD (title, type, description, key points, tags, order, live link, screenshots with captions)
- **Blog** – write/edit/delete posts with a rich text editor: title, slug, category, author, excerpt, formatting (headings, lists, bold/italic, links, images), tags, published/draft/scheduled, date, meta title/description, image alt, and FAQs. Add a cover by uploading or pasting a URL. Posts appear on `/blog`; clicking one opens `/blog/<slug>`.
  - **✨ Blog Agent** (inside **+ Add post** — panel sabse upar dikhta hai): focus keyword, 3–5 experience notes, target reader and language enter karein → **5 titles + editable outline/FAQs** → approve → full draft. On Vercel, the Groq request goes through `/api/generate`; set `GROQ_API_KEY` and `ADMIN_EMAIL` in Vercel Environment Variables. The server verifies the signed-in Supabase admin and keeps the Groq key server-side. Optional ⚙ AI Settings browser key fallback is saved in localStorage and is readable by scripts/extensions in that browser. AI drafts always save as **Draft**. Publish requires all **20 SEO checks**; **Save draft** stays available. Per-field **↻** buttons only change their own field; **✨ AI SEO** previews changes before applying and supports undo.
- **Contact** – heading + contact list (Email, LinkedIn, GitHub, Location, …) which also drives the footer "Get in touch" links
- **Settings** – browser title, meta description, logo/brand name, footer line, copyright, and a **one-click import** of everything already written in `index.html`
- **Messages** – contact form messages, reply/delete

Every **Save** on profile/about/education/skills/projects/contact/settings writes to the Supabase table `site_content` and the website picks it up on the next refresh. Blog posts save to the `posts` table and show up on `/blog`. If a table is missing, the website keeps showing the content already written in `index.html` (nothing breaks).

## First-time setup (important)

1. Open **Supabase Dashboard → SQL Editor → New query**
2. Paste the whole contents of `setup.sql`
3. Press **Run** (safe to run again, it deletes nothing)
4. Paste the whole contents of `blog-seed.sql` and press **Run** (adds 7 demo posts; skip it if you prefer an empty blog)
5. Reload `admin.html`

> Already set up before? Run `setup.sql` once more — it now also adds the **Blog Agent columns** (`focus_keyword`, `experience_notes`, `target_reader`, `language`, `noindex`, `facts_checked`, `facts_to_check`, `scheduled_at`) and allows the `scheduled` status. Nothing existing is deleted.

This creates the `site_content` table and the `posts` table for the blog, and also fixes two things that were broken before:

- the website could not **read** `projects` (`permission denied for table projects`)
- visitors could not **send** messages (`insert` was not allowed)
- the logged-in admin could not **add/edit/delete** projects (HTTP 403) because the `authenticated` role had no grant on `projects`

**If you see 403 errors in `admin.html` while adding a project:** open `setup.html`, press **Copy SQL**, paste it into the Supabase SQL Editor and press **Run** again, then reload `admin.html`. It is safe to re-run; nothing is deleted.

## Everyday use

1. Go to `your-site/admin.html` → log in
2. Open a section, change what you want, press **Save changes**
3. Refresh the website — the new content is there

First time only: **Settings → Load website content into the database** copies everything currently written in `index.html` into the database, so you can start editing instead of typing it all again.

Saving a project updates the admin list and preview immediately (no page reload). Open website tabs also refresh automatically via Supabase Realtime; for that, run the SQL in `setup.sql` once so `public.projects` is added to the `supabase_realtime` publication.

## Blog

- Public list: `https://naincydhull-portfolio.vercel.app/blog`
- Single post: `https://naincydhull-portfolio.vercel.app/blog/<slug>`
- `vercel.json` points those URLs at `blog.html` — without it Vercel returns 404 for `/blog`.
- Render serves `/blog` on its own but cannot serve `/blog/<slug>` (it ignores `vercel.json`); use the Vercel link for single posts.
- Posts can be edited in **admin → Blog**: rich text, categories, SEO title/description, FAQs, draft/schedule/publish toggle.
- New posts can be drafted with the **✨ Blog Agent** (Groq AI) — outline first, full draft second; you always review and tick **Facts Checked** before publishing.
- **Weekly AI autopilot (zero click):** every Monday ~11:30 AM IST, Vercel cron hits `/api/auto-post` → AI chooses a **new topic itself** and writes a complete post → **published automatically** (tag `ai-weekly`) on `/blog`. Skips automatically if an AI post already exists in the last 7 days. Admin se chahein to post edit/unpublish kar sakte hain.
  - Required Vercel env vars: `GROQ_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (Supabase → Settings → API → **service_role**), `CRON_SECRET` (any strong random string you create — never commit it), `PIXABAY_API_KEY` (free key from pixabay.com/api/docs — used only server-side for cover images).
  - Manual test: `curl -X POST https://naincydhull-portfolio.vercel.app/api/auto-post -H "Authorization: Bearer YOUR_CRON_SECRET"`
  - Cover images: `/api/pixabay` searches Pixabay, downloads the image, uploads it to the public Supabase bucket **`blog-covers`**, and stores only that Storage URL in `posts.cover_url` (never a Pixabay hotlink). If Pixabay fails, `cover_url` stays NULL and the blog shows a **generated CSS cover** (category + title) — never a personal photo. Admin Blog editor has a **Find image** button (6 thumbnails). One-time backfill for old posts: `PIXABAY_API_KEY=… SUPABASE_SERVICE_ROLE_KEY=… node scripts/backfill-covers.js` (dry-run first; add `--apply` only after you OK the list).
- Vercel → Project → **Settings → Environment Variables**: set `GROQ_API_KEY` to your Groq API key and `ADMIN_EMAIL` to the exact email used for the Supabase admin login, then redeploy. Do not paste the Groq key into source files. The optional local browser key works as a fallback but is less private.
- `noindex` posts get `<meta name="robots" content="noindex,nofollow">`; every post shows a small author box, and a missing cover falls back to `og-image.jpg`.

## SEO / live URL

`index.html`, `blog.html`, `robots.txt` and `sitemap.xml` use the primary live URL `https://naincydhull-portfolio.vercel.app` (no trailing slash). The same site also runs on Render at `https://portfolio-22oc.onrender.com`. To give Render its own canonical/OG/sitemap URLs, set Render's **Build Command** to `bash render-build.sh` — it rewrites those files at deploy time only. If the primary domain changes, update all of them plus `render-build.sh`. Images live in `images/`; `og-image.jpg` and `favicon.ico` are generated from the hero photo. `admin.html` stays `noindex`.

Never put your Supabase secret key or any password inside these files.
