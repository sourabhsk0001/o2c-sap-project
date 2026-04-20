# SAP SD – Order-to-Cash (O2C) Simulator

A complete, interactive web-based simulator for the **Order-to-Cash (O2C)** cycle in the SAP Sales & Distribution (SD) module. Built as an academic project to demonstrate every step of the O2C process with real SAP T-codes, FI accounting entries, and document flow tracking.

---

## Live Demo

Open `index.html` in any modern browser — no server or dependencies required.

---

## Project Structure

```
o2c-sap-project/
├── index.html              # Main simulator application
├── assets/
│   └── style.css           # Full CSS design system
├── src/
│   └── app.js              # All application logic (vanilla JS)
├── docs/
│   └── project-report.html # Full printable project report
├── tests/
│   └── test-scenarios.md   # Manual test cases
├── config/
│   └── org-structure.json  # SAP org structure reference data
└── README.md
```

---

## Features

- **8-step O2C walkthrough** — from Master Data setup to Payment posting
- **Editable fields** — change customer, material, quantity, and price
- **Live FI postings** — accounting entries shown at Goods Issue, Billing, and Payment
- **Real SAP T-codes** — every step shows the correct transaction code
- **Document flow trail** — sidebar tracks all generated document numbers
- **Stock visualization** — live bar chart showing inventory reduction after PGI
- **SAP tables reference** — VBAK, VBAP, LIKP, VBRK, VBFA and more in the sidebar
- **Summary screen** — metric cards and full document table on completion
- **Printable project report** — full academic-style HTML report with TOC

---

## O2C Steps Covered

| Step | Description | T-Code | FI Impact |
|------|-------------|--------|-----------|
| 0 | Master Data (Customer + Material + Pricing) | XD01, MM01, VK11 | None |
| 1 | Inquiry (optional) | VA11 | None |
| 2 | Quotation (optional) | VA21 | None |
| 3 | Sales Order | VA01 | None |
| 4 | Outbound Delivery | VL01N | None |
| 5 | Post Goods Issue (PGI) | VL02N | DR COGS / CR Stock |
| 6 | Billing / Invoice | VF01 | DR AR / CR Revenue + Tax |
| 7 | Payment Receipt | F-28 | DR Bank / CR AR |

---

## SAP Tables Referenced

| Table | Description |
|-------|-------------|
| VBAK | Sales order header |
| VBAP | Sales order item |
| LIKP | Delivery header |
| LIPS | Delivery item |
| VBRK | Billing document header |
| VBRP | Billing document item |
| VBFA | Document flow |
| KNA1 | Customer master |
| MARA | Material master |
| BKPF | FI accounting document header |

---

## Organizational Structure

| Org Unit | Code | Description |
|----------|------|-------------|
| Company Code | ABC1 | ABC Pvt Ltd |
| Sales Organization | SO01 | India Sales |
| Distribution Channel | DC01 | Wholesale |
| Division | DV01 | Electronics |
| Plant | PL01 | Mumbai |
| Storage Location | SL01 | Main Warehouse |

---

## How to Run

```bash
# Clone the repo
git clone https://github.com/YOUR_USERNAME/o2c-sap-project.git

# Open in browser
open index.html
# or on Windows:
start index.html
```

No npm, no build step, no dependencies. Pure HTML + CSS + Vanilla JS.

---

## How to Push to GitHub

```bash
cd o2c-sap-project
git init
git add .
git commit -m "Initial commit: SAP SD O2C Simulator"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/o2c-sap-project.git
git push -u origin main
```

### Enable GitHub Pages (free hosting)

1. Go to your repo → **Settings** → **Pages**
2. Source: **Deploy from a branch**
3. Branch: `main` / `/ (root)`
4. Click **Save**
5. Your site will be live at: `https://YOUR_USERNAME.github.io/o2c-sap-project/`

---

## Academic Context

- **Module:** SAP SD (Sales & Distribution)  
- **Topic:** Order-to-Cash Cycle  
- **Company:** ABC Pvt Ltd (Training scenario)  
- **SAP Version:** S/4HANA 2023  
- **Report:** See `docs/project-report.html` for the full printable academic report

---

## License

MIT — free to use, modify, and submit as academic project work.
