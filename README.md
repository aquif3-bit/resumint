# ResuMint — Freshly Minted. ATS Ready.

Mobile-first, data-first Resume Maker & ATS Compatibility Optimizer built with React, Vite, and Tailwind CSS.

## Key Features
- **3-Path Welcome Flow:** Guided Fresher Builder (8 conversational steps), Existing Resume Redesign (`.pdf`, `.docx`, `.txt` + pasted text with Before/After ATS score), and Pro Manual Form.
- **20 Live-Data Templates Across 4 Tiers:** Free (6), Mint Pro (5), Designer Suite (5, with 2-column & QR header + Cover Letter), and ATS Ultimate (4 Fortune-500 single-column layouts).
- **Live Client-Side ATS Engine (`src/utils/atsEngine.js`):** 0–100 score gauge, linear plain-text parser preview, date uniformity & heading audits, and Job Description Keyword Matcher.
- **True-Text Exports:** Vector PDF via `@media print` A4/Letter CSS, native `.docx` export via `docx`, and `.txt` plain-text export.
- **Local-First Persistence & Payment Hooks:** Auto-save in `localStorage` + multi-version snapshots in `IndexedDB`, plus Razorpay (INR/UPI) & Stripe (Global) abstraction with sandbox test mode.

## Local Development
```bash
npm install
npm run dev
```

## Production Build
```bash
npm run build
```

## Deploy to Vercel via GitHub
1. Push this repository to GitHub:
   ```bash
   git init
   git add .
   git commit -m "Initial ResuMint release"
   git branch -M main
   git remote add origin https://github.com/<your-username>/resumint.git
   git push -u origin main
   ```
2. Go to [vercel.com/new](https://vercel.com/new), import your GitHub repository, and click **Deploy** (`vercel.json` automatically configures Vite + SPA routing).
