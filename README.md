# Setup Guide

This is an investment platform website (built with **Next.js**, **MongoDB**, and **NextAuth**).
This guide walks you through setting it up **from scratch**, even if you have very little coding experience.

Just follow the steps **in order**. Each step tells you exactly what to type or click.

---

## What you'll end up with

- A live website with a public marketing site, a user dashboard, and an admin panel.
- A database filled with starter data (investment plans, membership tiers, projects, and shop products).
- An admin login you create yourself.
- The site deployed online with Vercel (free).

---

## Table of contents

1. [Before you start (install the tools)](#1-before-you-start)
2. [Download the project & install it](#2-download-the-project--install-it)
3. [Create your `.env` file (the settings file)](#3-create-your-env-file)
4. [Where to get each `.env` value](#4-where-to-get-each-env-value)
5. [Run the project on your computer](#5-run-the-project-on-your-computer)
6. [Seed the database (add starter data)](#6-seed-the-database)
7. [Create your admin account](#7-create-your-admin-account)
8. [Deploy to Vercel (put it online)](#8-deploy-to-vercel)
9. [Troubleshooting](#9-troubleshooting)

---

## 1. Before you start

Install these two free programs first:

| Tool | What it's for | Download link |
|------|---------------|---------------|
| **Node.js** (version 20 or newer) | Runs the project | https://nodejs.org (choose the "LTS" version) |
| **Git** | Downloads the code & uploads it later | https://git-scm.com/downloads |

> **How to check it worked:** Open a terminal (on Windows, search for **PowerShell**) and type `node -v`. You should see a version number like `v20.x.x`.

You'll also create **free accounts** on these services during setup (don't worry, we'll explain each one):

- **MongoDB Atlas** — your database
- **Cloudinary** — stores uploaded images
- **A mail service** (e.g. Mailtrap, SendGrid, or Gmail) — sends emails
- **Smartsupp** — live chat widget (optional)
- **Vercel** — hosts your website online (free)

---

## 2. Download the project & install it

1. Open **PowerShell** (or any terminal).
2. Go to the folder where the project lives. For example:
   ```powershell
   cd "C:\Users\YOU\Documents\teslatemplate"
   ```
3. Install all the project's building blocks (this can take a few minutes):
   ```powershell
   npm install
   ```

---

## 3. Create your `.env` file

The `.env` file holds all your secret settings (passwords, keys, etc.).

1. In the main project folder, create a new file named exactly **`.env`** (nothing before the dot).
2. Copy the template below into it.
3. Replace every `REPLACE_ME...` value with your own (the next section explains where to get each one).

```ini
# ─── BRANDING (your site's name & marketing text) ───
NEXT_PUBLIC_SITE_NAME="Your Company Name"
NEXT_PUBLIC_BRAND_PRIMARY="Your"
NEXT_PUBLIC_BRAND_ACCENT="Company"
NEXT_PUBLIC_SITE_TAGLINE="Invest in the Future"
NEXT_PUBLIC_SITE_DESCRIPTION="A short sentence describing your platform."

# ─── DATABASE & LOGIN SECURITY ───
MONGODB_URI="REPLACE_ME_WITH_YOUR_MONGODB_CONNECTION_STRING"
NEXTAUTH_SECRET="REPLACE_ME_WITH_A_LONG_RANDOM_STRING"

# ─── IMAGE UPLOADS (Cloudinary) ───
CLOUDINARY_CLOUD_NAME="REPLACE_ME"
CLOUDINARY_API_KEY="REPLACE_ME"
CLOUDINARY_API_SECRET="REPLACE_ME"
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME="REPLACE_ME"
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET="REPLACE_ME"

# ─── YOUR WEBSITE ADDRESS ───
# While testing on your computer, use http://localhost:3000 for both.
# After deploying, change these to your real address (e.g. https://yoursite.com).
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
NEXTAUTH_URL="http://localhost:3000"

# ─── LIVE CHAT (optional — leave blank to disable) ───
NEXT_PUBLIC_SMARTSUPP_KEY=""

# ─── EMAIL (so the site can send sign-up & reset emails) ───
SMTP_HOST="REPLACE_ME"
SMTP_PORT=587
SMTP_USER="REPLACE_ME"
SMTP_PASS="REPLACE_ME"
SMTP_FROM_EMAIL="noreply@yoursite.com"
SMTP_FROM_NAME="Your Company Name"
```

> **Important:** Never share your `.env` file or upload it to the internet. It contains secrets. (This project is already set up to keep it private.)

---

## 4. Where to get each `.env` value

### `MONGODB_URI` — your database (MongoDB Atlas, free)

1. Go to https://www.mongodb.com/cloud/atlas/register and create a free account.
2. Create a **free cluster** (choose the **M0 / Free** option).
3. On the left menu, click **Database Access** → **Add New Database User**.
   - Create a username and password. **Write these down.**
4. Click **Network Access** → **Add IP Address** → **Allow Access From Anywhere** (`0.0.0.0/0`).
   *(This lets your website connect from anywhere, including Vercel.)*
5. Click **Database** → **Connect** → **Drivers**. Copy the connection string. It looks like:
   ```
   mongodb+srv://USERNAME:PASSWORD@cluster0.xxxxx.mongodb.net/
   ```
6. Replace `USERNAME` and `PASSWORD` with the ones you created, and add a database name at the end after the last `/`. For example:
   ```
   mongodb+srv://myuser:mypassword@cluster0.xxxxx.mongodb.net/myappdb
   ```
7. Paste the result as your `MONGODB_URI`.

### `NEXTAUTH_SECRET` — keeps logins secure

This is just a long random string. Generate one by running this in your terminal:
```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```
Copy the output and paste it as your `NEXTAUTH_SECRET`.

### Cloudinary values — for image uploads (free)

1. Sign up at https://cloudinary.com.
2. On your **Dashboard**, you'll see **Cloud Name**, **API Key**, and **API Secret**. Copy them into:
   - `CLOUDINARY_CLOUD_NAME` **and** `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` (same value in both)
   - `CLOUDINARY_API_KEY`
   - `CLOUDINARY_API_SECRET`
3. Create an **upload preset**: go to **Settings → Upload → Upload presets → Add upload preset**.
   - Set **Signing Mode** to **Unsigned**.
   - Give it a name (e.g. `deposit_proofs`).
   - Save, then put that name in `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET`.

### Email (SMTP) values — so the site can send emails

You need an email-sending service. Any of these work:

- **Mailtrap** (https://mailtrap.io) — easy for testing.
- **SendGrid**, **Brevo**, **Mailgun** — good for real emails.
- **Gmail** — use an [App Password](https://support.google.com/accounts/answer/185833) (host `smtp.gmail.com`, port `587`).

Whichever you pick, copy the values they give you into:
- `SMTP_HOST` (e.g. `smtp.gmail.com`)
- `SMTP_PORT` (usually `587`)
- `SMTP_USER` (your username/login)
- `SMTP_PASS` (your password/key)
- `SMTP_FROM_EMAIL` (the "from" address shown to users)
- `SMTP_FROM_NAME` (the sender name shown to users)

### `NEXT_PUBLIC_SMARTSUPP_KEY` — live chat (optional)

If you want a chat widget, sign up at https://www.smartsupp.com, find your **key** in the dashboard, and paste it. To skip chat, just leave it as `""`.

### Branding values

These are just text — change them to your own company name, tagline, and description. No account needed.

---

## 5. Run the project on your computer

In your terminal, run:
```powershell
npm run dev
```
Then open your browser to **http://localhost:3000**.

> Press `Ctrl + C` in the terminal to stop the site when you're done.

---

## 6. Seed the database

"Seeding" means filling your empty database with starter data: **investment plans, membership tiers, projects, and shop products**.

Run:
```powershell
npm run seed:db
```

> ⚠️ **Warning:** This **erases** any existing data in those four collections first, then loads fresh data from the `seed-data` folder. Run it once when setting up. Running it again will reset that data back to the starter version.

You should see messages like `wiped ... document(s)` and `inserted ... document(s)`, ending with **"Database seeding complete."**

---

## 7. Create your admin account

This creates the login you'll use for the admin panel. Run:
```powershell
npm run setup:admin
```

It will ask you for:
- **Admin email** — the email you'll log in with.
- **Admin password** — typed hidden (you'll see `*` characters).
- **Confirm password** — type it again.

It then **removes any old admin account** and creates your new one.

You can now log in at **http://localhost:3000/admin/login**.

> You can re-run this command any time you want to reset the admin email/password.

---

## 8. Deploy to Vercel

Vercel puts your website online for free. Here's the simple path:

### Step 1 — Put your code on GitHub
1. Create a free account at https://github.com.
2. Create a new **empty** repository (no README).
3. In your terminal, run these commands (replace the URL with your repo's URL):
   ```powershell
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
   git push -u origin main
   ```
   *(Your `.env` file is automatically **not** uploaded — that's intentional and safe.)*

### Step 2 — Import into Vercel
1. Sign up at https://vercel.com using your GitHub account.
2. Click **Add New → Project**, then select your repository.
3. Vercel will detect it's a **Next.js** project automatically. Don't change the build settings.

### Step 3 — Add your environment variables
This is the most important step. Vercel needs the same settings as your `.env` file.

1. On the import screen (or later under **Settings → Environment Variables**), add **every** variable from your `.env` file, one by one (name + value).
2. **Change these two** to your live web address instead of `localhost`:
   - `NEXT_PUBLIC_SITE_URL` → e.g. `https://your-project.vercel.app`
   - `NEXTAUTH_URL` → the same address
   - *(After you connect a custom domain, update both again to that domain.)*

### Step 4 — Deploy
Click **Deploy** and wait a minute or two. Vercel gives you a live link when it's done.

### Step 5 — Database for the live site
Your live site uses the **same MongoDB Atlas database** you set up earlier, so the data you seeded is already there. Just make sure:
- In MongoDB Atlas → **Network Access**, you allowed access from anywhere (`0.0.0.0/0`) so Vercel can connect.

> **Tip:** The `seed:db` and `setup:admin` commands are run **from your computer** (they talk directly to your cloud database). You don't run them on Vercel.

---

## 9. Troubleshooting

| Problem | Fix |
|---------|-----|
| `MONGODB_URI is not set` | Make sure your `.env` file exists in the main folder and has `MONGODB_URI=...`. |
| Database commands hang or fail to connect | In MongoDB Atlas → **Network Access**, allow access from anywhere (`0.0.0.0/0`). Double-check the username/password in your connection string. |
| `'node' is not recognized` | Node.js isn't installed correctly. Reinstall from https://nodejs.org and restart your terminal. |
| Login doesn't work after deploying | Make sure `NEXTAUTH_URL` and `NEXT_PUBLIC_SITE_URL` on Vercel match your live web address exactly. |
| Images won't upload | Re-check your Cloudinary values and that your upload preset is set to **Unsigned**. |
| Emails aren't sending | Re-check the `SMTP_*` values. Try a service like Mailtrap to confirm. |

---

## Quick command reference

| Command | What it does |
|---------|--------------|
| `npm install` | Installs the project (run once) |
| `npm run dev` | Runs the site on your computer at http://localhost:3000 |
| `npm run seed:db` | Fills the database with starter data (wipes those collections first) |
| `npm run setup:admin` | Creates/resets your admin login |
| `npm run build` | Prepares the site for production (Vercel does this automatically) |

---

That's it! If you followed every step, you now have a working, deployed website. 🎉
