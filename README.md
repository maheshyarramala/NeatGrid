# Custom Digital Tools & Mini-Apps Website

A fast, 100% static, conversion-focused landing page built with **React, TypeScript, Vite, Tailwind CSS, and Lucide icons**. Designed for a productized digital tools service offering custom Google Sheets, Notion dashboards, financial trackers, and lightweight mini-apps.

---

## Key Features

- **Interactive Live Demos (Browser-Only):**
  - **Loan & EMI Prepayment Calculator:** Month-by-month reducing-balance amortization comparing regular vs. extra monthly payments, handling 0% rates, capping final payments, and showing duration comparison bars in Indian Rupee (`en-IN`) formatting.
  - **Small Business Cash-Flow Estimator:** Daily sales, expenses, pending customer dues, revenue breakdown bar, and negative-cash warning alerts.
- **Instant Pricing Currency Toggle (`INR ₹` | `USD $`):** Updates all four packages immediately with clear one-time vs. monthly billing labels.
- **Centralized Configuration:** All brand details, WhatsApp number, email, intake form URL, optional payment links, and pricing packages live in `src/config/`.
- **Safe Link Fallbacks:** Placeholder URLs or unconfigured WhatsApp numbers gracefully open an in-page inquiry dialog instead of broken links.
- **Zero Backend Required:** 100% static bundle compatible with Cloudflare Pages.

---

## Local Setup & Development

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Locally
```bash
npm run dev
```
Open `http://localhost:3000` in your browser.

### 3. Build for Production
```bash
npm run build
```
The production-ready static files are generated inside the `dist/` directory.

---

## How to Customize Business Settings

All business details are stored in **`src/config/siteConfig.ts`** and **`src/config/pricingConfig.ts`**.

### Replace Business Name & Tagline
Open `src/config/siteConfig.ts` and update:
```ts
businessName: "Your Business Name",
tagline: "Simple Tools. Smarter Business.",
```
Also update the `<title>` and `<meta>` tags in `index.html` and `metadata.json` to match your brand name.

### Replace WhatsApp Number
In `src/config/siteConfig.ts`, enter your WhatsApp number **with country code and without `+` or spaces**:
```ts
whatsappNumber: "919876543210",
```
All WhatsApp CTAs across the hero, demo, services, pricing, footer, and floating button automatically generate `https://wa.me/...` links with contextual prefilled messages.

### Replace Email Addresses
In `src/config/siteConfig.ts`, update both fields:
```ts
email: "you@yourdomain.com",
supportEmail: "you@yourdomain.com",
```

### Configure Intake Form URL
In `src/config/siteConfig.ts`, paste your Google Form, Tally, or Typeform URL:
```ts
intakeFormUrl: "https://forms.gle/your-actual-form-id",
```
When configured, **"Start Your Project"** and **"Get Started"** open your form in a new tab. If left as a placeholder, they automatically fall back to WhatsApp.

### Configure Optional Payment URLs
In `src/config/siteConfig.ts`:
```ts
paymentUrlIndia: "https://rzp.io/your-link",
paymentUrlInternational: "https://buy.stripe.com/your-link",
```
Leave empty (`""`) if you prefer confirming scope via WhatsApp before sending payment links.

### Change Pricing & Packages
Open `src/config/pricingConfig.ts` to edit package names, INR/USD ranges, billing cadence labels, features, or prefilled WhatsApp messages.

---

## Deploying to Cloudflare Pages via GitHub

1. **Push your code to a GitHub repository:**
   ```bash
   git init
   git add .
   git commit -m "Initial website build"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
   git push -u origin main
   ```

2. **Connect to Cloudflare Pages:**
   - Log in to the [Cloudflare Dashboard](https://dash.cloudflare.com/).
   - Go to **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
   - Select your GitHub repository.

3. **Configure Build Settings:**
   - **Framework preset:** `Vite` (or `None`)
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`

4. **Deploy:**
   - Click **Save and Deploy**. Cloudflare Pages will build the static site and publish it to your `*.pages.dev` URL (where you can also attach a custom domain).
