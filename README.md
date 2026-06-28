# TNSS Fraud Risk Assessment Tool

A professional AI-powered Fraud Risk Snapshot Report generator built for Top Notch Systems and Services (TNSS).

## What It Does

1. You fill in the client intake form (11 questions across 4 sections)
2. Click "Generate Fraud Risk Report"
3. The tool calls the Claude AI API via a secure Netlify Function
4. A fully formatted, CFE-certified Fraud Risk Snapshot Report is generated on screen
5. Download the report as PDF or Word (.docx) with one click

---

## Deployment: Step by Step

### Step 1: Set Up GitHub Repository

1. Create a new repository on GitHub (e.g. `tnss-fraud-risk-tool`)
2. Upload the contents of this ZIP to that repository
3. Do NOT include the `node_modules` or `dist` folders when uploading

### Step 2: Connect to Netlify

1. Log in to [netlify.com](https://netlify.com)
2. Click **Add new site** > **Import an existing project**
3. Choose **GitHub** and select your repository
4. Build settings are already configured in `netlify.toml`:
   - Build command: `npm run build`
   - Publish directory: `dist`
5. Click **Deploy site**

### Step 3: Set Your API Key (Critical)

1. In Netlify, go to **Site settings** > **Environment variables**
2. Click **Add a variable**
3. Key: `ANTHROPIC_API_KEY`
4. Value: Your Anthropic API key (get one at [console.anthropic.com](https://console.anthropic.com))
5. Click **Save**
6. Go to **Deploys** and click **Trigger deploy** > **Deploy site** to rebuild with the key

### Step 4: Done

Your tool is live at your Netlify URL. Open it, fill the form, generate reports.

---

## How the Tool Works

- **Frontend**: React + Vite, hosted as static files on Netlify CDN
- **API Proxy**: `netlify/functions/generate-report.js` handles the Claude API call server-side so your API key is never exposed to the browser
- **PDF**: Generated client-side using jsPDF with programmatic layout
- **Word**: Generated client-side using the `docx` npm package

---

## Local Development

```bash
npm install
npm run dev
```

For local Netlify function testing:
```bash
npm install -g netlify-cli
netlify dev
```

Set `ANTHROPIC_API_KEY` in a `.env` file at the project root for local testing.

---

## File Structure

```
fraud-risk-tool/
├── index.html                          # HTML entry point
├── package.json                        # Dependencies
├── vite.config.js                      # Vite build config
├── netlify.toml                        # Netlify deployment config
├── netlify/
│   └── functions/
│       └── generate-report.js          # Claude API proxy (runs server-side)
└── src/
    ├── main.jsx                        # React entry point
    ├── App.jsx                         # Intake form
    ├── App.module.css                  # Form styles
    ├── ReportDisplay.jsx               # Report view
    ├── Report.module.css               # Report styles
    ├── generatePDF.js                  # PDF download utility
    └── generateDOCX.js                 # Word download utility
```

---

Prepared by: Chetachukwu Victor Nwigbo, CFE
Top Notch Systems and Services (TNSS)
