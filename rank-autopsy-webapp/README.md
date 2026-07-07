# Rank Autopsy — deploy guide for total beginners

This folder is a complete, ready-to-deploy webapp. You will **not** need to install
git or type any terminal commands. Everything below happens by clicking around on
websites.

There are two things you need to create accounts on, both free:
1. **GitHub** — where your code lives.
2. **Vercel** — the hosting service that runs your code and keeps your API key secret.

---

## Part 1 — Put the code on GitHub

1. Go to [github.com](https://github.com/join) and create a free account (if you don't have one).
2. Once logged in, click the **+** icon top-right → **New repository**.
3. Give it a name, e.g. `rank-autopsy`. Leave everything else default. Click **Create repository**.
4. On the new (empty) repo page, click **uploading an existing file** (it's a link in the middle of the page).
5. Drag in every file and folder from this `rank-autopsy-webapp` folder — `index.html`, the `api` folder, `package.json`, `.gitignore`. GitHub's uploader supports dragging whole folders in most browsers; if the `api` folder doesn't drag in as a folder, upload `api/analyze.js` and when GitHub asks for a file path, type `api/analyze.js` so it lands in the right place.
6. Scroll down, click **Commit changes**.

Your code is now on GitHub. Nothing secret is in it — there's no API key anywhere in these files.

---

## Part 2 — Deploy it on Vercel

1. Go to [vercel.com](https://vercel.com) and click **Sign Up**. Choose **Continue with GitHub** so the two accounts are linked.
2. On your Vercel dashboard, click **Add New...** → **Project**.
3. Find your `rank-autopsy` repo in the list and click **Import**.
4. Before clicking Deploy, open **Environment Variables** on that same screen and add one:
   - Name: `ANTHROPIC_API_KEY`
   - Value: paste your actual Anthropic API key here (starts with `sk-ant-`)
   
   This is the one place your key lives. It's encrypted, only readable by your deployed code, and never shows up in GitHub or in the site itself.
5. (Optional) Add a second variable `ACCESS_CODE` with any word you make up, e.g. `letmein42`, if you want to require people to type that word before they can run a search. Skip this if you don't care who uses it.
6. Click **Deploy**. Wait about a minute.
7. Vercel gives you a live URL like `rank-autopsy-yourname.vercel.app`. Open it — that's your live webapp.

---

## Getting an Anthropic API key (if you don't have one yet)

1. Go to [platform.claude.com](https://platform.claude.com) and sign up.
2. Add a payment method under **Settings → Billing** (the API is pay-as-you-go — there's no free tier for the developer API, unlike the Claude apps).
3. Go to **Settings → API Keys → Create Key**. Copy it right away; it's only shown once. Paste it into the Vercel environment variable above.

---

## Important: this costs real money per use

Every time someone clicks "Run autopsy" on your live site, it spends a small amount
of your Anthropic balance (a few cents to ~15 cents per run, mostly from web search
usage, which is $10 per 1,000 searches). This app caps each run at 8 searches, but if
your link gets shared widely or scraped by a bot, that adds up.

Two easy safety nets, both in the Anthropic console under **Settings → Billing**:
- Set a **monthly spend limit** so it's capped no matter what.
- Turn on **spend alerts** so you get an email if usage spikes.

Setting the optional `ACCESS_CODE` above (Part 2, step 5) is the simplest way to keep
random strangers off it — only share the code with people you actually want using it.

---

## Making changes later

Any time you want to edit the site, edit the files in your GitHub repo (GitHub lets
you edit files directly in the browser — click a file, click the pencil icon).
Every time you save a change on GitHub, Vercel automatically redeploys the live site
within a minute or two. No extra steps needed.
