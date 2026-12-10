-- ============================================================
-- blog-seed.sql — 7 published posts for the blog
-- Supabase SQL Editor me safe to re-run (on conflict by slug = update)
-- Run AFTER setup.sql (posts table must exist)
-- ============================================================
begin;

-- ------------------------------------------------------------
-- 1) how-i-built-a-website-for-a-local-cosmetic-shop
-- ------------------------------------------------------------
insert into public.posts
  (slug,title,excerpt,content,cover_url,image_alt,category,author_name,tags,meta_title,meta_description,faqs,status,published_at)
values (
  'how-i-built-a-website-for-a-local-cosmetic-shop',
  'How I Built a Website for a Local Cosmetic Shop',
  $$Dhull Cosmetic Shop in Kaithal needed a simple online home. Here is what I built, what I left out, and what every local shop can copy.$$
,
  $$<h2>Why a small shop needed a website</h2>
<p>Dhull Cosmetic Shop is a local cosmetic shop in Kaithal, Haryana. People already know the shop. It sits in a market where customers walk in, ask for a product, and leave with a bag. That works, and it has worked for years.</p>
<p>But a shop like this has a second problem that walking customers never reveal. When someone searches for the shop online, or asks a friend for the nearest cosmetic shop, there is often very little to find. The shop exists in the market, but not on the internet.</p>
<p>That is the reason I built a website for it. Not a fancy one. Not one with a hundred pages and an online payment gateway. A simple, fast website that answers three questions: what does this shop sell, where is it, and how do I reach it?</p>

<h2>What the website actually contains</h2>
<p>The site is small on purpose. It has a hero section with the shop name, a short about section, a list of product categories, contact details with a directions link, and a form to send a message. That is enough for a first version, and every section earns its place.</p>
<p>Product categories matter more than individual products. A local shop changes stock every week, and putting every product on a website would mean updating the website every week. Categories like skincare, haircare, makeup, and fragrance stay true for years. A customer scanning the page can tell in five seconds whether the shop carries what they need.</p>
<p>Contact details get the most attention. Phone number, WhatsApp, shop timing, and a map link are the four things a local customer actually wants. I made them visible on every screen instead of hiding them behind a contact form that nobody fills.</p>

<h2>How it was built</h2>
<p>I built it as a static website with plain HTML, CSS, and JavaScript. Static sites load fast, do not break when traffic jumps, and can be hosted for free. For a small shop, that combination beats a heavy framework that needs constant maintenance.</p>
<p>I used AI tools while building it, which is how I work now. Instead of writing every section from scratch, I drafted the structure with AI and then rewrote the copy in my own words so it sounded like a real shop and not a downloaded template. AI handled the repetition. I handled the judgement: what to keep, what to cut, and what a customer in Kaithal actually cares about.</p>
<p>Hosting went on Vercel, connected to a Git repository, so publishing a change is a push away. No control panel, no FTP client, no waiting for a hosting panel to load.</p>

<h2>What other local shops can copy from this</h2>
<p>A local shop does not need an online store to benefit from a website. It needs a presence that is findable, fast, and honest. Three lessons came out of this project:</p>
<ul>
<li><strong>Be findable before being fancy.</strong> A one-page site with correct details beats a ten-page site nobody can find.</li>
<li><strong>Write for the person searching.</strong> Use the words a customer would type: the shop name, the city, and the product category.</li>
<li><strong>Keep it easy to change.</strong> If updating a phone number needs a developer, the site will go stale within a year.</li>
</ul>
<p>The shop is still a shop. The website simply gives it a second door, one that stays open at midnight, when a customer searches for a cosmetic shop in Kaithal and finds nothing. That silence is what a small website fixes. It does not replace the counter or the customer who walks in every morning. It makes sure the shop can also be found by someone who has never visited the market before.</p>
$$,
  'https://live.staticflickr.com/52/139428878_6b17b1426a_b.jpg', null,
  'Case Study',
  'Naincy Dhull',
  array['cosmetic shop','local business','web development','kaithal','small shop','online presence'],
  'How I Built a Website for a Local Cosmetic Shop',
  $$Dhull Cosmetic Shop in Kaithal needed a simple website. See what I built, what I left out, and what other local shops can copy.$$
,
  $$[{"q":"Does a small shop really need a website?","a":"A website does not replace foot traffic, but it makes the shop findable when someone searches online for a shop like yours in your city. For most local shops that is the main benefit."},{"q":"Why not put every product on the website?","a":"Local stock changes weekly, so product pages go stale fast. Product categories stay accurate for years and are enough for a customer to decide whether to visit."},{"q":"How long does a simple shop website take?","a":"A small static site with a few sections can be built and published in a few days, provided the shop details, timings, and photos are ready."}]$$::jsonb,
  'published',
  '2026-11-05T09:00:00+00'
)
on conflict (slug) do update set
  title=excluded.title, excerpt=excluded.excerpt, content=excluded.content,
  cover_url=excluded.cover_url, image_alt=excluded.image_alt, category=excluded.category,
  author_name=excluded.author_name, tags=excluded.tags, meta_title=excluded.meta_title,
  meta_description=excluded.meta_description, faqs=excluded.faqs, status=excluded.status,
  published_at=excluded.published_at, updated_at=now();

-- ------------------------------------------------------------
-- 2) seo-basics-for-small-shop-owners
-- ------------------------------------------------------------
insert into public.posts
  (slug,title,excerpt,content,cover_url,image_alt,category,author_name,tags,meta_title,meta_description,faqs,status,published_at)
values (
  'seo-basics-for-small-shop-owners',
  'SEO Basics for Small Shop Owners',
  $$SEO is not magic. It is a short list of plain tasks that help your shop appear when someone in your city searches for what you sell.$$
,
  $$<h2>What SEO means when you run a shop</h2>
<p>SEO stands for search engine optimization. In practice it means doing a few plain tasks so that when someone searches for what you sell in your city, your shop appears in the results instead of a competitor two streets away.</p>
<p>Shop owners often hear SEO and picture complicated code and monthly fees. Most of the work is not that. It is writing your shop name, your city, and your category in the same words a customer would type, then making sure those details are consistent everywhere online.</p>

<h2>Start with Google Business Profile</h2>
<p>The fastest win for any local shop is a Google Business Profile. It is the box that appears on Google when someone searches your shop name. It shows your address, timings, phone number, photos, and reviews.</p>
<p>Fill every field. Shop name, correct category, exact address, opening hours, and a phone number you actually answer. Add a few real photos of the shop front and interior. A profile with photos and hours gets treated more seriously than an empty one.</p>
<p>Then ask for reviews. Every regular customer who is happy with your service can leave one. Reviews are not decoration; they are one of the signals Google uses to decide which shop to show first for a search like cosmetic shop near me.</p>

<h2>Your page title does the heavy lifting</h2>
<p>Every page on your website has a title tag, the line that appears in blue in search results. That single line decides whether someone clicks you or scrolls past. A good pattern for a local shop is simple:</p>
<ul>
<li><strong>Shop name</strong> followed by <strong>what you sell</strong> followed by <strong>your city</strong>.</li>
<li>Keep it under about sixty characters so it is not cut off in results.</li>
<li>Write a short description under it that says what a customer will actually find.</li>
</ul>
<p>Use the same words in your page headings. If your shop sells skincare in Kaithal, then the heading on that page should say skincare and Kaithal, not a clever slogan that means nothing to a searcher.</p>

<h2>Local keywords beat big keywords</h2>
<p>Trying to rank for cosmetics is pointless for a single shop; national brands own that word. Trying to rank for cosmetic shop in Kaithal is realistic, because the search is specific and the competition is only the shops in your city.</p>
<p>Think about how your customers search. They add a locality, a city, or a phrase like near me. Put those phrases naturally into your page titles, headings, and the first paragraph of each page. Write for a person, not for a robot, because that is what Google is trying to reward.</p>
<p>It also helps to answer the questions customers actually ask you. If people frequently ask whether you take appointments, which brands you carry, or whether you deliver, put those answers on your pages. Those sentences are the ones that get matched when someone searches a full question, and they save your staff from answering the same thing all day.</p>

<h2>Keep details consistent</h2>
<p>Your shop name, address, and phone number should read exactly the same on your website, your Google profile, and any directory listing. Small differences like a missing shop number or a changed mobile number make it harder for search engines to trust that it is the same shop.</p>
<p>Photos count as details too. Use real pictures of your shop rather than a stock image, and update them when the front changes. A customer who arrives expecting a different shop than the one in the photo stops trusting every other detail as well.</p>
<p>SEO is slow and unglamorous. A profile completed today, a title tag fixed this week, a review asked for tomorrow. Done for a few months, those small tasks are the difference between a shop that is easy to find and a shop that is invisible online.</p>
$$,
  'https://live.staticflickr.com/8364/8424446717_0a9cefa0e6_b.jpg', null,
  'SEO',
  'Naincy Dhull',
  array['seo','local seo','google','small business','search ranking','shop owners'],
  'SEO Basics for Small Shop Owners',
  $$Plain-language SEO for shop owners: Google Business Profile, title tags, local keywords and reviews that help customers find your shop.$$
,
  $$[{"q":"How long does SEO take to show results for a small shop?","a":"Local SEO usually moves slowly. Basic profile and title changes can be indexed within days, but steady ranking gains typically take a few months of consistent work."},{"q":"Do I need to pay someone monthly for SEO?","a":"Not at first. Completing your Google profile, fixing page titles, and asking for reviews are tasks an owner can do without a monthly fee."},{"q":"Are keywords still important?","a":"Yes, but naturally. Use the words a customer would type, including your city and category, in your titles, headings, and first paragraph."}]$$::jsonb,
  'published',
  '2026-11-10T09:00:00+00'
)
on conflict (slug) do update set
  title=excluded.title, excerpt=excluded.excerpt, content=excluded.content,
  cover_url=excluded.cover_url, image_alt=excluded.image_alt, category=excluded.category,
  author_name=excluded.author_name, tags=excluded.tags, meta_title=excluded.meta_title,
  meta_description=excluded.meta_description, faqs=excluded.faqs, status=excluded.status,
  published_at=excluded.published_at, updated_at=now();

-- ------------------------------------------------------------
-- 3) ai-tools-i-use-to-build-websites-faster
-- ------------------------------------------------------------
insert into public.posts
  (slug,title,excerpt,content,cover_url,image_alt,category,author_name,tags,meta_title,meta_description,faqs,status,published_at)
values (
  'ai-tools-i-use-to-build-websites-faster',
  'AI Tools I Use to Build Websites Faster',
  $$AI did not replace my judgement on website projects. It removed the repetitive parts, so the time I spend goes into design and decisions.$$
,
  $$<h2>How I actually use AI</h2>
<p>I build websites with AI in the loop, and it has changed my speed more than any framework has. But the way I use it is not what most people picture. I do not type one line, accept whatever comes back, and publish it. AI is an assistant in my workflow, not the architect of it.</p>
<p>The honest summary is this: AI handles repetition, I handle judgement. It is good at producing the first version of something tedious. It is bad at knowing whether that version is right for this particular project.</p>
<p>One habit made the biggest difference: I stopped asking for finished work. A prompt like build me a website produces something generic every time. A prompt with the audience, the sections, and the tone produces a draft I can actually use. The quality I get out is directly tied to the clarity I put in.</p>

<h2>Where AI saves me the most time</h2>
<p>Four parts of a project get faster with AI tools:</p>
<ul>
<li><strong>Structure and boilerplate.</strong> Scaffolding a page layout, setting up repeated sections, or writing the same card markup twelve times is exactly what a model does quickly.</li>
<li><strong>First drafts of copy.</strong> I ask for a draft of a section, then rewrite it until it sounds like a real person and fits the business. The draft is a starting point, never the final text.</li>
<li><strong>Explaining and fixing errors.</strong> When something breaks in the browser console, pasting the error and the relevant code gets me to an answer faster than searching forums.</li>
<li><strong>Turning notes into structure.</strong> A rough list of what a client wants becomes a clean section outline in one pass, which I then edit heavily.</li>
</ul>

<h2>Where I do not let AI decide</h2>
<p>There are parts of a project where I keep the final call, every time.</p>
<p>Design judgement is one. Whether a hero section should show a photo or a headline first, how much space a page needs, what a visitor should see before scrolling — these choices decide how a site feels, and they come from taste and from watching how people use the page, not from a generated suggestion.</p>
<p>Facts are another. AI will happily write a sentence with a number, a date, or a claim that sounds right and is not true. Every fact about a project has to come from the client or from something I verified myself. That rule has never changed.</p>
<p>Accessibility and honesty also stay with me: real alt text for images, readable contrast, links that say where they go. A model can produce the markup; only a person can promise it works for someone using a screen reader or a slow phone.</p>
<p>Client details stay with me as well: names, prices, dates, and anything I would be embarrassed to get wrong in public. I paste in what the client gave me and never let a model fill a gap with something that merely sounds plausible.</p>

<h2>My working loop</h2>
<p>A project moves in the same loop now. I plan the sections on paper first, because a clear plan gets far better output than a vague prompt. Then I let AI draft the repetitive parts. I read the result line by line, delete what does not fit, and rewrite the copy until it sounds like the business it belongs to. Then I open the page, click through it on a phone-sized screen, fix what looks wrong, and repeat.</p>
<p>The result is not that I do less thinking. It is that more of my thinking goes into the parts that were always worth the most: what the site should say, how it should feel, and whether it actually helps the person who opens it.</p>
<p>Tools change every few months, so I keep the loop itself. Whatever the newest model is, it still needs a clear plan, a person reading every line, and a final click-through on a real phone. That is the part that does not get automated.</p>
$$,
  'https://live.staticflickr.com/5487/31347695101_c1700b6e91_b.jpg', null,
  'AI Tools',
  'Naincy Dhull',
  array['ai tools','web development','productivity','workflow','automation','web design'],
  'AI Tools I Use to Build Websites Faster',
  $$How I use AI to build websites faster: what I automate, what I keep for myself, and the loop I follow on every project.$$
,
  $$[{"q":"Do AI tools make a website look generic?","a":"Only if you accept the first draft. I use AI for structure and repetition, then rewrite copy and make the design decisions myself, so the final site still has a specific voice."},{"q":"Which parts of a project should never be fully automated?","a":"Facts, design judgement, and accessibility. A model can write the code, but claims about a business and how a page feels still need a person checking them."},{"q":"Do I need paid AI tools to build websites?","a":"Free tiers cover most learning projects. Paid tools help with volume, but the workflow matters more than the subscription."}]$$::jsonb,
  'published',
  '2026-11-15T09:00:00+00'
)
on conflict (slug) do update set
  title=excluded.title, excerpt=excluded.excerpt, content=excluded.content,
  cover_url=excluded.cover_url, image_alt=excluded.image_alt, category=excluded.category,
  author_name=excluded.author_name, tags=excluded.tags, meta_title=excluded.meta_title,
  meta_description=excluded.meta_description, faqs=excluded.faqs, status=excluded.status,
  published_at=excluded.published_at, updated_at=now();

-- ------------------------------------------------------------
-- 4) why-every-professional-needs-a-portfolio-site
-- ------------------------------------------------------------
insert into public.posts
  (slug,title,excerpt,content,cover_url,image_alt,category,author_name,tags,meta_title,meta_description,faqs,status,published_at)
values (
  'why-every-professional-needs-a-portfolio-site',
  'Why Every Professional Needs a Portfolio Site',
  $$A resume claims what you did. A portfolio site shows it. Here is why one simple personal website helps in jobs, freelancing, and client trust.$$
,
  $$<h2>A resume makes claims. A site shows proof.</h2>
<p>A resume is a list of claims. It says you can build websites, run campaigns, or write content, but it cannot prove any of that on its own. A portfolio site closes that gap. It shows the actual work: a page you designed, a project you shipped, a result you can point at.</p>
<p>That difference matters more every year. Employers and clients search your name before they reply to you. If they find nothing, the conversation starts with doubt. If they find your site with real work on it, it starts with evidence.</p>

<h2>Who actually visits your site</h2>
<p>Three kinds of people open a portfolio, and each one looks for something different.</p>
<p>A recruiter wants a fast answer to one question: can this person do the job? They will spend less than a minute. Your site should say what you do, show two or three strong examples, and make your contact details impossible to miss.</p>
<p>A potential client wants to know whether you are reliable. They read your about section, look at how you describe past work, and check whether the site itself is well built. The site is part of the portfolio; a slow or broken page answers the wrong question.</p>
<p>A referral arrives because someone recommended you. They already trust the person who sent them, so your job is simply to confirm the recommendation with work that looks real.</p>
<p>All three groups share one behaviour: they are in a hurry and they are sceptical. That means your name and your offer should be readable without scrolling, and nothing on the page should make them wait. A portfolio that loads slowly or breaks on a phone answers their question for them, and not in your favour.</p>

<h2>What to put on it</h2>
<p>Keep it small and honest. Five sections are enough for a first version:</p>
<ul>
<li><strong>Hero:</strong> your name, what you do, and one line about who you help.</li>
<li><strong>About:</strong> a short paragraph in your own voice, plus your location if it matters.</li>
<li><strong>Work:</strong> three to five projects with a problem, what you did, and a screenshot or link.</li>
<li><strong>Skills or services:</strong> a plain list, not a wall of logos.</li>
<li><strong>Contact:</strong> email, phone or WhatsApp, and the links where you are active.</li>
</ul>
<p>For the work section, each project needs three lines: the problem you were given, what you actually did, and what changed after. Add one screenshot or a live link. That structure works whether the project was paid, a favour for a local shop, or your own practice build. Nobody expects every project to be famous; they expect the description to be honest about your role in it.</p>
<p>What to leave out: a fake testimonial, a number you cannot defend, a skill you would struggle to discuss in an interview. One invented detail can undo ten honest ones.</p>

<h2>It compounds over time</h2>
<p>The best part of a portfolio site is that it keeps working while you sleep. Every project you add makes the next conversation easier. A link you send in a message becomes the thing that gets you the next message.</p>
<h2>Update it as you grow</h2>
<p>A portfolio is never finished. After every project, spend twenty minutes adding it: the brief, two screenshots, and one sentence about the result. Remove anything that no longer represents your standard. An outdated site with old fonts and expired projects tells a visitor the opposite of what you want — that you stopped caring about your own work.</p>
<p>You do not need to be a developer to have one. A simple, fast page with correct details is worth more than a heavy site you are afraid to update. Build it small, publish it, then improve it after every project you finish.</p>
<p>Your career is a long series of people deciding whether to trust you. A portfolio site is the cheapest, clearest way to give them a reason.</p>
$$,
  'https://live.staticflickr.com/3609/3613927562_24dd65baa6_b.jpg', null,
  'Career',
  'Naincy Dhull',
  array['portfolio','career','personal brand','web development','job search','digital marketing'],
  'Why Every Professional Needs a Portfolio Site',
  $$A resume claims what you did; a portfolio site shows it. See what to include, who visits it, and why it compounds over time.$$
,
  $$[{"q":"Do I need a portfolio if I already have a LinkedIn profile?","a":"A LinkedIn profile helps, but you do not control its layout or what a visitor sees first. Your own site is a focused page that presents your work the way you choose."},{"q":"How many projects should I show?","a":"Three to five strong projects are enough. A short list of work you can explain beats a long list you cannot discuss."},{"q":"Can a beginner with no clients build a portfolio?","a":"Yes. Use personal projects, practice work, or improvements you made for a local business, and describe honestly what you did."}]$$::jsonb,
  'published',
  '2026-11-20T09:00:00+00'
)
on conflict (slug) do update set
  title=excluded.title, excerpt=excluded.excerpt, content=excluded.content,
  cover_url=excluded.cover_url, image_alt=excluded.image_alt, category=excluded.category,
  author_name=excluded.author_name, tags=excluded.tags, meta_title=excluded.meta_title,
  meta_description=excluded.meta_description, faqs=excluded.faqs, status=excluded.status,
  published_at=excluded.published_at, updated_at=now();

-- ------------------------------------------------------------
-- 5) 5-digital-marketing-steps-for-local-businesses
-- ------------------------------------------------------------
insert into public.posts
  (slug,title,excerpt,content,cover_url,image_alt,category,author_name,tags,meta_title,meta_description,faqs,status,published_at)
values (
  '5-digital-marketing-steps-for-local-businesses',
  '5 Digital Marketing Steps for Local Businesses',
  $$You do not need a big budget to market a local business online. Five practical steps get you findable, credible, and steady.$$
,
  $$<h2>Marketing without the panic</h2>
<p>Most local businesses do not have a marketing team, and they should not need one. Digital marketing for a shop, a clinic, or a service business comes down to a short list of steps done consistently. Not trends, not viral videos — just the basics, kept alive.</p>
<p>It also helps to decide what you are measuring before you spend anything. For a local business the useful numbers are plain: how many people called, messaged, or walked in because of something you posted. Everything else is decoration.</p>
<p>Here are the five steps I recommend to any local business that wants to be found online.</p>

<h2>Step 1: Fix your Google Business Profile</h2>
<p>Before anything else, claim and complete your Google Business Profile. Correct name, correct category, exact address, real opening hours, and a phone number someone actually answers. Add a few photos of the front counter and the inside of the space.</p>
<p>This is the single highest-return task in local marketing. When someone searches your business name or your category plus your city, this profile is what appears. An empty profile loses to a complete one every time.</p>

<h2>Step 2: Build one website that answers questions</h2>
<p>Your website does not need a hundred pages. It needs to answer what you sell, where you are, when you are open, and how to reach you — quickly, on a phone.</p>
<p>Put your services in plain language, add photos of real work, and keep your contact details visible on every page. Speed matters: a slow site loses visitors before they read a word.</p>

<h2>Step 3: Show up regularly</h2>
<p>Pick one channel you can actually maintain — Instagram, Facebook, WhatsApp broadcast, or a blog — and post on a rhythm you can keep for months. Two useful posts a week beat ten in one week followed by silence.</p>
<p>Share what customers already ask you: how to choose a product, what a service includes, before-and-after photos, timing and availability. Answering real questions is the most reliable content there is.</p>
<p>Choose formats you can produce without a studio. A clear photo of the counter, a short clip of a product being used, or a text post answering one question all work. Consistency beats production value, because the goal is to stay present in the feed of someone who already lives in your area.</p>

<h2>Step 4: Collect reviews and local citations</h2>
<p>Ask happy customers for a Google review while the experience is fresh. A short request with a direct link takes thirty seconds and compounds for years.</p>
<p>Then make sure your business name, address, and phone number read exactly the same on your website, your profile, and any directory where you are listed. Consistency is what makes search engines trust that it is the same business.</p>
<p>If you run offers, announce them in the same places every time — your profile, your site, and your main channel. A customer who missed the first announcement should be able to find the same offer in the same place a week later.</p>

<h2>Step 5: Spend a little, measure a lot</h2>
<p>When the basics are steady, a small paid budget can help — a local ad targeting your city, or a promotion for one service. Keep the budget small, send the traffic to one specific page, and check one number: how many people contacted you.</p>
<p>Write down what you spent and what came back, even roughly. After two or three months you will know which channel deserves more and which one you can drop. Most local businesses waste money by restarting every campaign instead of continuing the one that was already working.</p>
<p>Marketing for a local business is a marathon of small tasks. The profile stays complete, the hours stay updated, the reviews keep arriving, the posts keep coming. Do that for six months and you will be easier to find than nearly every competitor who started and stopped.</p>
$$,
  'https://live.staticflickr.com/8187/8107134068_3bda32920a_b.jpg', null,
  'Digital Marketing',
  'Naincy Dhull',
  array['digital marketing','local business','social media','seo','online presence','marketing plan'],
  '5 Digital Marketing Steps for Local Businesses',
  $$Five practical digital marketing steps for local businesses: fix your profile, one clear website, steady posts, reviews, and small measured ads.$$
,
  $$[{"q":"Which step should I do first?","a":"Complete your Google Business Profile. It is free, it is what people see when they search your name, and it needs no website to start."},{"q":"How often should a local business post?","a":"A rhythm you can keep for months matters more than volume. Two useful posts a week is enough for most small businesses."},{"q":"Do I need paid ads from day one?","a":"Not usually. Fix the free basics first. Ads work better once your profile, website, and reviews already make a good first impression."}]$$::jsonb,
  'published',
  '2026-11-25T09:00:00+00'
)
on conflict (slug) do update set
  title=excluded.title, excerpt=excluded.excerpt, content=excluded.content,
  cover_url=excluded.cover_url, image_alt=excluded.image_alt, category=excluded.category,
  author_name=excluded.author_name, tags=excluded.tags, meta_title=excluded.meta_title,
  meta_description=excluded.meta_description, faqs=excluded.faqs, status=excluded.status,
  published_at=excluded.published_at, updated_at=now();

-- ------------------------------------------------------------
-- 6) how-to-get-your-name-to-show-on-google
-- ------------------------------------------------------------
insert into public.posts
  (slug,title,excerpt,content,cover_url,image_alt,category,author_name,tags,meta_title,meta_description,faqs,status,published_at)
values (
  'how-to-get-your-name-to-show-on-google',
  'How to Get Your Name to Show on Google',
  $$Google does not invent results. It indexes what already exists. Here is how to put your own name on the internet in a way that actually gets found.$$
,
  $$<h2>Why your name does not appear</h2>
<p>Search your own name on Google and you will usually find one of three things: nothing, a social profile you forgot about, or someone else with the same name. None of those are useful if you want people to find you.</p>
<p>The reason is simple. Google does not create results. It reads pages that exist and decides which ones are worth showing. If no page clearly belongs to you, there is nothing to rank. Getting your name visible is mostly a task of putting a few clear pages online and linking them together.</p>
<p>There is a second reason: consistency. If one profile shows your full name, another shows initials, and a third uses an old spelling, search engines treat them as separate people. Pick one version of your name, use it everywhere, and do not change it casually.</p>

<h2>Start with one page that is unmistakably yours</h2>
<p>The strongest asset is a page with your full name in the title, the heading, and the address. Ideally that is your own website, because you control it completely: your name, your photo, your work, your contact details.</p>
<p>Use your full name consistently. If your name is common, add one qualifier that stays the same everywhere — your city, your profession, or your field. That is how you separate yourself from the other person who shares your name.</p>

<h2>Make your profiles agree with each other</h2>
<p>Create or fix the profiles people already trust: LinkedIn, any professional directory relevant to your field, and the platforms where your industry is active. Use the same name, the same photo, and the same short description on all of them.</p>
<p>Then link them back to your own page. Links are how search engines connect the dots. When five profiles point to one site with your name on it, that site becomes the obvious answer for a search of your name.</p>
<p>Fill the about sections with the same short paragraph wherever it fits. Repeating one accurate description across platforms is not lazy; it is how you make sure a visitor who lands on any one of them gets the same picture of what you do.</p>

<h2>Publish something worth indexing</h2>
<p>An empty about page is a start, but pages with real text are easier to rank. Write the things people would want to read if they searched for you:</p>
<ul>
<li>An about page that says what you do and where you are based.</li>
<li>A few project or work pages with photographs and plain descriptions.</li>
<li>Short articles about your field, especially questions clients ask you often.</li>
</ul>
<p>Write naturally and factually. Avoid inflating titles or claiming results you cannot show; Google and readers both reward accuracy over time.</p>

<h2>Add your name where people already look</h2>
<p>Local and professional directories still carry weight. If your field has a listing site, a chamber of commerce directory, or a community page, add your entry with the exact same name and a link back to your site. These directories are crawled often, and a listing gives your name another page to appear on. The same applies to event pages, published course certificates, and interviews or features — anything that already has traffic and mentions you by name.</p>
<h2>Give it a few months</h2>
<p>New pages are not indexed instantly, and a common name takes longer to win than a rare one. Check your results every few weeks rather than every day, keep adding one real page at a time, and fix any profile that still uses an old name or photo.</p>
<p>Getting your name on Google is not a trick. It is the slow, boring work of making a few good pages that clearly belong to you — and then letting the search engine do what it does.</p>
<p>Search your name once a month from a private browser window. Note what appears on the first page, fix the worst offenders, and add one new page when you can. Within a few months the results start to look deliberate rather than accidental.</p>
$$,
  'https://live.staticflickr.com/2783/4375773612_8da06e8a2e_b.jpg', null,
  'SEO',
  'Naincy Dhull',
  array['google','personal branding','seo','online presence','name search','digital footprint'],
  'How to Get Your Name to Show on Google',
  $$Want your name to appear on Google? Build one clear page with your name, keep profiles consistent, and link them back to your own site.$$
,
  $$[{"q":"How long does it take for my name to appear on Google?","a":"It depends on competition. A unique name with a new site can show up within days or weeks; a common name takes longer because you are competing with many existing pages."},{"q":"Do I need my own website to rank for my name?","a":"It is not strictly required, but it helps. A page you control with your full name in the title gives search engines one clear result to show instead of scattered profiles."},{"q":"Will social media profiles alone be enough?","a":"They help, but profiles live on someone else's platform and can change. A mix of profiles that all link back to one page you own is stronger."}]$$::jsonb,
  'published',
  '2026-11-30T09:00:00+00'
)
on conflict (slug) do update set
  title=excluded.title, excerpt=excluded.excerpt, content=excluded.content,
  cover_url=excluded.cover_url, image_alt=excluded.image_alt, category=excluded.category,
  author_name=excluded.author_name, tags=excluded.tags, meta_title=excluded.meta_title,
  meta_description=excluded.meta_description, faqs=excluded.faqs, status=excluded.status,
  published_at=excluded.published_at, updated_at=now();

-- ------------------------------------------------------------
-- 7) adding-a-database-to-a-static-website-with-supabase
-- ------------------------------------------------------------
insert into public.posts
  (slug,title,excerpt,content,cover_url,image_alt,category,author_name,tags,meta_title,meta_description,faqs,status,published_at)
values (
  'adding-a-database-to-a-static-website-with-supabase',
  'Adding a Database to a Static Website with Supabase',
  $$Static sites are fast and cheap, but they have no database. Here is how I add one with Supabase: a table, permissions, and a form that saves messages.$$
,
  $$<h2>The one thing a static site cannot do</h2>
<p>A static website is made of files. HTML, CSS, and JavaScript that a host serves as they are. That makes it fast, secure, and almost free to run, but it has one clear limit: it has no memory. Nothing is saved, nothing is stored, and every visitor sees the same fixed page.</p>
<p>The moment you want a contact form to actually keep a message, or a list of items you can change without editing code, you need a database. For projects like mine, the cleanest way to add one is Supabase.</p>

<h2>What Supabase gives you</h2>
<p>Supabase is a hosted service built around a Postgres database. Out of the box you get tables, an API that reads and writes those tables, authentication if you need it, and file storage. For a static site, the part that matters is the API: your JavaScript can send a row to a table with a single request, and Supabase stores it.</p>
<p>It also has a free tier that is enough for learning projects and small sites, which is why I reach for it when a client site needs simple data storage.</p>

<h2>Step 1: create the table</h2>
<p>In the Supabase dashboard you create a table with the columns your data needs. For a contact form, that is usually a name, an email, a message, and a timestamp the database adds for you. Give the table a clear name like messages and let the platform generate an id for every row.</p>
<p>You do not write SQL to use it day to day, but it helps to understand that a table is just rows and columns, exactly like a spreadsheet.</p>

<h2>Step 2: decide who can read and write</h2>
<p>This is the step people skip and then regret. Every Supabase table has row level security: rules that decide what a visitor is allowed to do.</p>
<p>For a contact form, visitors should be able to insert a row but never read other people's messages. An admin account can read and delete. Setting those policies before you connect the site means a stranger with your public key cannot browse your inbox.</p>
<p>Start with the strictest rule that still lets the feature work, then loosen it only if something breaks. For most forms that means anonymous visitors can insert but not select, which is enough to receive messages without exposing anyone else's submissions.</p>

<h2>Step 3: connect from your page</h2>
<p>You install the client library, point it at your project URL, and use the publishable key. That key is meant to be public; it is guarded by the security policies from step two, not by secrecy. The service role key is different — it bypasses every rule, so it never goes into website code.</p>
<p>Then your form handler does roughly this: read the values, skip anything that looks empty, send an insert request, and show the visitor a confirmation. If the request fails, fall back to a mail link so the message is not lost.</p>
<p>Keep the number of fields small at the start. A form with four inputs gets filled far more often than one with twelve, and every extra field is another thing that can be left empty or typed wrong. You can always ask for more details in your reply.</p>

<h2>Step 4: test like a stranger</h2>
<p>Open the site without logging in and submit the form. Check that the row appears in the dashboard, that a failed request shows a sensible message, and that an anonymous visitor cannot select rows they should not see.</p>
<p>That is the whole idea: static pages stay fast, and a small database quietly remembers what visitors send you. Once the pattern clicks, the same steps work for bookings, enquiries, or any simple list you want to manage without touching code again.</p>
$$,
  'https://live.staticflickr.com/47/187615118_8111cd03d4.jpg', null,
  'Web Development',
  'Naincy Dhull',
  array['supabase','database','static website','web development','javascript','forms'],
  'Adding a Database to a Static Website with Supabase',
  $$Static sites have no database. See how I add one with Supabase: table, row level security, client setup, and a form that saves messages.$$
,
  $$[{"q":"Why not just use a traditional hosting with PHP and MySQL?","a":"You can, but a static site plus a hosted database keeps hosting simple and cheap while the database handles storage. There is no server code to maintain on the site itself."},{"q":"Is the publishable key safe to put in website code?","a":"Yes, it is designed to be public. What protects your data is row level security. The service role key must never be included in any public page."},{"q":"Can visitors read the messages they submit?","a":"Not if you set the policies correctly. The usual setup lets anonymous visitors insert rows, while only an authenticated admin can select or delete them."}]$$::jsonb,
  'published',
  '2026-12-03T09:00:00+00'
)
on conflict (slug) do update set
  title=excluded.title, excerpt=excluded.excerpt, content=excluded.content,
  cover_url=excluded.cover_url, image_alt=excluded.image_alt, category=excluded.category,
  author_name=excluded.author_name, tags=excluded.tags, meta_title=excluded.meta_title,
  meta_description=excluded.meta_description, faqs=excluded.faqs, status=excluded.status,
  published_at=excluded.published_at, updated_at=now();

commit;
