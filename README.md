# Gireesh Ram Sepuri — Dark Cinema Portfolio

A zero-build, 100% free-to-host static portfolio (`HTML / CSS / JS`) showcasing **126 real video edits** directly from Google Drive across 8 categories, alongside Gireesh's **Certified Graphic Design**, **AI Video Production**, and **Social Media Marketing / Meta Ads** expertise.

## Files Included

- `index.html` — Semantic, accessible Dark Cinema layout
- `styles.css` — Studio Noir OLED dark theme, cinema gold accents, responsive breakpoints & reduced-motion support
- `data.js` — **Single-file config** for profile info, social links, all 126 Google Drive video IDs, capabilities, experience & education
- `app.js` — Interactive showreel monitor, category filters, instant search, pagination, Cinema Screening Room modal & WhatsApp/Email brief builder
- `favicon.svg` — Custom Studio Noir camera-frame icon

## How to Host 100% Free (Pick Any Option)

### Option 1: Netlify Drop (Fastest — 30 Seconds, No Git Needed)
1. Go to [https://app.netlify.com/drop](https://app.netlify.com/drop)
2. Drag and drop this entire `gireesh-portfolio` folder onto the page.
3. Netlify instantly gives you a live HTTPS URL (and you can claim a custom free name like `gireeshram.netlify.app`).

### Option 2: GitHub Pages (Free Forever + Custom Domain Support)
1. Create a public GitHub repository (e.g., `portfolio` or `ram-pgrm.github.io`).
2. Upload all files from `gireesh-portfolio/` to the root of the repository.
3. Open **Settings → Pages**, set **Source** to `Deploy from a branch`, select `main` / `/ (root)`, and click **Save**.
4. Your site goes live at `https://<your-username>.github.io/<repo-name>/`.

### Option 3: Cloudflare Pages (Unlimited Free Bandwidth)
1. Sign in to [https://dash.cloudflare.com](https://dash.cloudflare.com) → **Workers & Pages** → **Create** → **Pages** → **Direct Upload**.
2. Upload the `gireesh-portfolio` folder and deploy.

## Important Google Drive Tip for Public Visitors
Make sure your Google Drive portfolio folder (`1Rtn9lSjIQxs9jwlpoETJzmdOlOnPtiYQ`) has sharing set to **"Anyone with the link → Viewer"**. That allows both thumbnails and the embedded video player to stream seamlessly for any recruiter or client — with zero hosting cost!

## How to Update Anytime
Open `data.js` in any text editor:
- **Add Social Links:** Uncomment and paste your Instagram, LinkedIn, YouTube, or Behance URLs inside `profile.socials`.
- **Add a New Video:** Copy a Google Drive file's ID from `https://drive.google.com/file/d/<FILE_ID>/view` and add an entry to `projects`.
- **Change Featured / Hero Reels:** Toggle `"featured": true` on any project, or swap IDs in `heroReelIds`.
