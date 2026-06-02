# ForexAI — Deploy as Installable PWA

This guide deploys ForexAI to the internet as a **Progressive Web App (PWA)** — 
installable on any phone, tablet, or PC like a native app.

---

## Step 1 — Push to GitHub

1. Go to https://github.com and create a **new repository** called `forexai`
2. Open a terminal in `C:\Users\Caterpilla\OneDrive\Desktop\Desktop\trade forecast\`
3. Run these commands:

```bash
git init
git add .
git commit -m "Initial ForexAI commit"
git remote add origin https://github.com/YOUR_USERNAME/forexai.git
git push -u origin main
```

---

## Step 2 — Deploy Backend to Render (Free)

1. Go to https://render.com and sign up (free)
2. Click **New → Web Service**
3. Connect your GitHub repo `forexai`
4. Set these settings:
   - **Name**: `forexai-backend`
   - **Root Directory**: `backend`
   - **Runtime**: `Python 3`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
5. Add **Environment Variables**:
   - `ALPHA_VANTAGE_API_KEY` = `2MKI9WU5H2NPFNFU`
   - `SECRET_KEY` = (click "Generate")
   - `DATABASE_URL` = `sqlite+aiosqlite:///./forex.db`
6. Click **Create Web Service**
7. Wait ~3 minutes for deploy. Note your URL: `https://forexai-backend.onrender.com`

---

## Step 3 — Deploy Frontend to Vercel (Free)

1. Go to https://vercel.com and sign up (free, use GitHub login)
2. Click **New Project → Import** your `forexai` repo
3. Set **Root Directory** to `frontend`
4. Add **Environment Variable**:
   - `NEXT_PUBLIC_API_URL` = `https://forexai-backend.onrender.com`
5. Click **Deploy**
6. Your app will be live at: `https://forexai-YOUR_USERNAME.vercel.app`

---

## Step 4 — Install on Your Device

### Android / Windows / Mac
1. Open your Vercel URL in **Chrome**
2. A popup will appear: **"Install ForexAI"** — tap Install
3. The app appears on your home screen / desktop like a native app

### iPhone / iPad
1. Open your Vercel URL in **Safari**
2. Tap the **Share button** (square with arrow)
3. Tap **"Add to Home Screen"**
4. Tap **Add** — ForexAI appears on your home screen

---

## CORS Update (after deploy)

After getting your Vercel URL, update `backend/app/main.py`:

```python
allow_origins=[
    "http://localhost:3000",
    "https://YOUR-ACTUAL-VERCEL-URL.vercel.app",  # add this
],
```

Then redeploy the backend on Render (it auto-redeploys on git push).

---

## Free Tier Limits

| Service | Free Limit |
|---------|-----------|
| Render backend | 750 hrs/month (sleeps after 15min idle) |
| Vercel frontend | Unlimited |
| Alpha Vantage | 25 requests/day, 5/min |

> **Render tip**: The backend "sleeps" after 15 min of inactivity. 
> First request after sleep takes ~30 seconds to wake up. Upgrade to a paid plan ($7/mo) to keep it always-on.
