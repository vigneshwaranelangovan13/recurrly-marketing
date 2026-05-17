# Recurrly Marketing Site — Vercel + Git Edition

A standalone landing page with a working subscription scanner, waitlist capture, and the biriyani coupon flow. Deploys to Vercel via GitHub.

## Structure

```
recurrly-vercel/
├── public/
│   └── index.html              ← Marketing page (Vercel auto-serves this)
├── api/
│   ├── scan.js                 ← OpenAI scan endpoint
│   └── waitlist.js             ← Forwards to Google Sheets
├── package.json                ← Node dependencies
├── .env.example                ← Template for secrets
├── .gitignore                  ← Don't commit secrets or node_modules
├── google-apps-script.gs       ← Paste into Google Apps Script
└── README.md
```

See the main deployment guide in the chat for the full step-by-step.
