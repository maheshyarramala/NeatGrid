# NeatGrid — Owner Master Sheets & Customer Fulfillment Guide

All 4 ready-to-sell **Pro Master Spreadsheets** are stored in this `master-sheets/` folder (kept outside `public/` so visitors cannot download paid templates without ordering).

---

## What Is Included

| Pro Product on Website | Master File in `master-sheets/` | Included Tabs & Charts |
| :--- | :--- | :--- |
| **Pro Daily Sales & Stock Control Sheet** (`₹599` / `$11`) | `pro-daily-sales-stock-tracker.xlsx` | `Dashboard` (4 charts), `Inventory & Stock`, `Daily Sales`, `Purchases & Expenses`, `Instructions` |
| **Pro Customer Credit & Aging Ledger** (`₹499` / `$9`) | `pro-customer-credit-aging-ledger.xlsx` | `AR Dashboard` (3 charts), `Customer Directory`, `Credit Ledger`, `Collection History` ("How Paid"), `Instructions` |
| **Pro Multi-Loan & Prepayment Planner** (`₹499` / `$9`) | `pro-multi-loan-emi-planner.xlsx` | `Executive Dashboard` (4 charts + How-Paid summary), `Payment History`, `Monthly EMI Tracker`, `Loan 1 Schedule`, `Loan 2 Schedule`, `Instructions` |
| **Pro Business Expense & Tax Category Tracker** (`₹699` / `$13`) | `pro-business-expense-gst-tracker.xlsx` | `Dashboard` (3 charts), `Expense Log`, `Instructions` |
| **All-in-One Small Business Pro Bundle** (`₹999` / `$19`) | Send all **4** files above together | Complete 4-workbook suite |

*(Light-blue cells across every sheet indicate editable user/customer inputs; white/gray cells contain automatic formulas.)*

---

## How to Deliver When a Customer Enquires on WhatsApp (`918247797778`)

### Step 1 — Confirm Order & Collect Payment
1. Customer clicks **Complete Order on WhatsApp** or submits the **Custom Enquiry Form**.
2. Confirm the package (`₹499–₹999` for Ready Pro, or `+₹1,500` / custom quote for Done-For-You branding).
3. Collect payment via your UPI ID or payment link (Razorpay / PhonePe / Stripe / PayPal).

### Step 2 — Customize in 2 Minutes (If They Paid for Branding/Categories)
1. Upload the matching `.xlsx` file to Google Drive → Open with **Google Sheets** (or open in Microsoft Excel).
2. Update the light-blue cells on the **Settings** / **Dashboard** tab (Shop Name, Phone, Budget Targets, Categories, or Loan Details).
3. Rename the copy cleanly (for example: `Sharma-Traders-Sales-Stock-Tracker.xlsx`).

### Step 3 — Send the Spreadsheet to the Customer
Pick whichever format the customer requested in their WhatsApp order message:

- **Option A — Microsoft Excel (`.xlsx`):** Export/save the file as `.xlsx` and attach it directly in the WhatsApp chat or email.
- **Option B — Google Sheets (Fastest & Best Experience):**
  1. In Google Sheets, click **Share → Anyone with the link → Viewer**.
  2. Copy the link and replace `/edit...` at the end with **`/copy`**.
  3. Send that `/copy` link on WhatsApp—Google automatically opens a **"Make a copy"** prompt so the customer saves their own private copy to their Google Drive without altering your master sheet.

---

## Free Starters vs. Paid Pro Masters
- Your **4 Free Starter Templates** are already live inside `public/downloads/` and download automatically when visitors click **Free Templates** on your website.
- Your **4 Pro Master Files** stay private in `master-sheets/` for fulfillment after payment/enquiry—or upload them to Razorpay Payment Pages / Gumroad and paste those checkout URLs into `src/config/siteConfig.ts` for automatic instant delivery.


---

## Premium Workbook Experience

All four Pro master workbooks now include a **Start Here** sheet with a product-specific setup sequence, worksheet navigation links, and the input/formula cell color key. The dashboard remains the opening sheet. Dashboard zoom, print layout, worksheet tab colors, workbook metadata, and automatic recalculation settings are standardized by the workbook polish step.

### Regenerate and validate the Pro workbooks

Run:

```bash
bun run sheets:generate
bun run sheets:validate
```

The generation command rebuilds all four ExcelJS workbooks, injects native Excel charts, then applies the shared Start Here and usability layer. Structural validation checks workbook ZIP integrity, required dashboard/Start Here sheets, native chart XML and formula presence. It does not replace calculation testing in Microsoft Excel or Google Sheets.
