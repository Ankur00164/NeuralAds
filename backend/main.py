"""
main.py — FastAPI entry point for the Ads Health Monitor API.

Endpoints:
  GET /               → Health check
  GET /campaigns      → Raw campaign data (fast, no AI)
  GET /campaigns/scored → Campaigns with Gemini AI health scores (slower)
  GET /summary        → Aggregate metrics for the dashboard cards
  POST /digest        → Manually trigger the Slack digest

CORS is wide-open for local development. Tighten in production.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from mock_data import MOCK_CAMPAIGNS
from ai_scorer import score_all_campaigns
from slack_notifier import send_slack_digest
from scheduler import start_scheduler
import uvicorn

app = FastAPI(
    title="Ads Health Monitor API",
    description="Internal API for Google Ads campaign health monitoring powered by Gemini AI.",
    version="1.0.0",
)

# Allow the React dev server (port 5173) and any other local origin
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Start the daily cron scheduler as a background thread
scheduler = start_scheduler()


@app.get("/")
def root():
    """Health-check endpoint."""
    return {"status": "running", "message": "Ads Health Monitor API"}


@app.get("/campaigns")
def get_campaigns():
    """Return raw campaign data without AI scoring (instant response)."""
    return {"campaigns": MOCK_CAMPAIGNS}


@app.get("/campaigns/scored")
def get_scored_campaigns():
    """Return campaigns with Gemini AI health scores.

    This endpoint is slower because it makes one Gemini API call per campaign.
    The frontend should show a loading state while waiting.
    """
    scored = score_all_campaigns(MOCK_CAMPAIGNS)
    return {"campaigns": scored}


@app.get("/summary")
def get_summary():
    """Return aggregate metrics for the dashboard's metric cards.

    Computes totals and averages from the raw campaign data.
    Score counts are derived from a full scoring run.
    """
    campaigns = MOCK_CAMPAIGNS
    total_spend = sum(c["spend"] for c in campaigns)
    avg_ctr = sum(c["ctr"] for c in campaigns) / len(campaigns)
    avg_cpc = sum(c["cpc"] for c in campaigns) / len(campaigns)
    avg_roas = sum(c["roas"] for c in campaigns) / len(campaigns)

    return {
        "total_spend": round(total_spend, 2),
        "avg_ctr": round(avg_ctr, 2),
        "avg_cpc": round(avg_cpc, 2),
        "avg_roas": round(avg_roas, 2),
        "total_campaigns": len(campaigns),
    }


@app.post("/digest")
def trigger_digest():
    """Manually trigger the Slack digest (for testing or ad-hoc runs)."""
    scored = score_all_campaigns(MOCK_CAMPAIGNS)
    send_slack_digest(scored)
    return {"status": "sent", "campaigns_scored": len(scored)}


if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
