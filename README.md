# 📊 Google Ads Health Monitor Dashboard

An AI-powered internal marketing dashboard that monitors Google Ads campaign health in real-time, scores each campaign using Google Gemini AI, and sends a daily Slack digest.

---

## 🖼️ Screenshots

*Coming soon — run the dashboard locally to see it in action.*

---

## 🛠️ Tech Stack

| Layer       | Technology                                         |
| ----------- | -------------------------------------------------- |
| Frontend    | React + Tailwind CSS v4 + Recharts                 |
| Backend     | FastAPI (Python)                                   |
| AI Engine   | Google Gemini API (`gemini-2.0-flash`, free tier)     |
| Scheduler   | APScheduler (daily cron)                           |
| Alerts      | Slack Incoming Webhooks                            |
| Config      | python-dotenv                                      |

---

## ✨ Features

### 🤖 Autonomous AI Agent (24/7)
- **Daily cron job** scores all campaigns at 9 AM via Gemini and posts a health digest to Slack — no human intervention required.

### 🩺 Campaign Health Checks
- Each campaign receives a **RED / YELLOW / GREEN** health score powered by Gemini's analysis of CTR, CPC, ROAS, quality score, and budget utilisation.

### 📈 Marketing Workflow Dashboard
- **Metric Cards** — Total Spend, Avg CTR, Avg CPC, Avg ROAS with trend indicators.
- **7-Day Spend Chart** — Multi-line Recharts visualisation of daily spend across all campaigns.
- **AI Insight Panel** — Critical alerts, recommended actions, and top performers at a glance.
- **Campaign Table** — Sortable by Spend/CTR/CPC/ROAS, filterable by health score, expandable rows with full AI analysis.

### 🔌 AI-Integrated MarTech Stack
- Gemini API integrated into the scoring pipeline for intelligent, context-aware campaign analysis.
- Structured for easy swap from mock data to the Google Ads API.

---

## 🚀 Getting Started

### Prerequisites
- Python 3.10+
- Node.js 18+
- A Google Gemini API key ([aistudio.google.com/apikey](https://aistudio.google.com/apikey)) — **free, no billing required**
- *(Optional)* A Slack Incoming Webhook URL

### 1. Clone & Configure

```bash
git clone <repo-url>
cd google-ads-dashboard
```

Copy the env template and fill in your keys:

```bash
cp backend/.env.example backend/.env
```

Edit `backend/.env`:
```
GEMINI_API_KEY=AIza...
SLACK_WEBHOOK_URL=https://hooks.slack.com/services/...
```

### 2. Start the Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

The API is now live at `http://localhost:8000`. Try:
- `GET /campaigns` — raw data (instant)
- `GET /campaigns/scored` — AI-scored data (takes a few seconds)
- `POST /digest` — manually trigger the Slack digest

### 3. Start the Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## 📂 Project Structure

```
google-ads-dashboard/
├── backend/
│   ├── main.py              ← FastAPI endpoints + scheduler boot
│   ├── mock_data.py          ← Realistic fake Google Ads data
│   ├── ai_scorer.py          ← Gemini API health scoring logic
│   ├── slack_notifier.py     ← Slack Block Kit digest sender
│   ├── scheduler.py          ← APScheduler daily cron setup
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── App.jsx           ← Root dashboard layout
│   │   ├── main.jsx          ← React entry point
│   │   ├── index.css         ← Tailwind imports + animations
│   │   └── components/
│   │       ├── MetricCards.jsx
│   │       ├── CampaignTable.jsx
│   │       ├── SpendChart.jsx
│   │       └── InsightPanel.jsx
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
└── README.md
```

---

## 🔧 Swapping to Real Google Ads Data

Replace `mock_data.py` with a module that calls the Google Ads API:

1. Install `google-ads` Python client
2. Authenticate with OAuth2 / service account
3. Query campaigns via GAQL
4. Return data in the same dict shape as `MOCK_CAMPAIGNS`

Everything downstream (scoring, Slack, frontend) works unchanged.

---

## 📝 License

Internal project — not for public distribution.
