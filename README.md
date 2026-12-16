# The Common Bench Vijayawada — Event Website & Automation

Single-page event website for **Tambola Evening (26 Dec 2026)** and **Cassette X Spotify: Gen Z vs 90s (27 Dec 2026)** at **Nicoli Pasticceria, Vijayawada**, paired with a Google Form + Google Sheets + Apps Script automation and optional Vercel SMTP endpoint.

## 1. Run Locally
```bash
npm install
npm run dev
```

## 2. Push to GitHub & Deploy on Vercel
1. Initialize git and push to GitHub:
   ```bash
   git init
   git add .
   git commit -m "Initial event website and automation"
   git branch -M main
   git remote add origin <your-github-repo-url>
   git push -u origin main
   ```
2. Import the repository in **Vercel** (Framework Preset: **Vite**).
3. If using `EMAIL_MODE = "SMTP_VERCEL"`, add these Environment Variables in **Vercel -> Settings -> Environment Variables**:
   - `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `FROM_NAME`, `FROM_EMAIL`, `API_SECRET`
4. Deploy.

## 3. Google Form, Sheet & Apps Script Setup
1. Open your Google Form in **Edit mode**.
2. In Form **Settings -> Responses**, ensure **"Publish and show public link to results"** is **OFF**.
3. Click the three-dots menu (`⋮`) -> **Script editor** (Apps Script).
4. Paste the entire contents of `google-apps-script/Code.gs` into `Code.gs`.
5. Update `CONFIG.ADMINS` with your admin Gmail address(es), plus venue/phone/Maps link.
6. Select `setup` from the function dropdown and click **Run**. Authorize the permissions when prompted.
7. Check **Execution log** for the generated Google Sheet URL, or find `<Form name> - Registrations` in your Google Drive.

## 4. Switching Between Email Modes
- **Mode A (`GMAIL_APPS_SCRIPT`, default)**: Free, uses `MailApp` from your Google account (~100/day on free Gmail, ~1500/day on Google Workspace). No SMTP credentials needed.
- **Mode B (`SMTP_VERCEL`)**: Set `EMAIL_MODE: 'SMTP_VERCEL'`, `VERCEL_API_URL`, and `VERCEL_API_SECRET` in `Code.gs`. If the Vercel call fails, Apps Script automatically falls back to Mode A.

### Creating a Gmail App Password (for Mode B)
1. Enable **2-Step Verification** on your Google Account.
2. Go to **Google Account -> Security -> App passwords**.
3. Create an app password for "Mail" and copy the 16-character password into `SMTP_PASS` on Vercel (`SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=587`).

## 5. Testing Checklist
- [ ] Submit a test registration using a second Gmail account.
- [ ] Confirm the confirmation email arrives (check Spam/Promotions if needed) with the right Ticket ID (`TCB-T-0001`, `TCB-C-0001`, or `TCB-B-0001`).
- [ ] In the `Responses` tab, change `Payment Status` to `Verified` and confirm the "Payment verified, your ticket is ready" email arrives once.
- [ ] Confirm the `Dashboard` tab totals update for `Verified` vs `Pending`.
- [ ] Open the Sheet URL and a Payment Slip link in an incognito window with a non-admin account and confirm access is denied.
