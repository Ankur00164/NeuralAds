"""
scheduler.py — Daily cron job that scores all campaigns and sends a Slack digest.

Uses APScheduler's BackgroundScheduler so the job runs in a background
thread without blocking the FastAPI event loop. Fires at 09:00 every day.
Scoring powered by Google Gemini AI.
"""

from apscheduler.schedulers.background import BackgroundScheduler
from mock_data import MOCK_CAMPAIGNS
from ai_scorer import score_all_campaigns
from slack_notifier import send_slack_digest


def daily_digest_job():
    """Score all campaigns via Gemini, then push the results to Slack."""
    print("[SCHEDULER] Running daily digest job...")
    scored = score_all_campaigns(MOCK_CAMPAIGNS)
    send_slack_digest(scored)
    print("[SCHEDULER] Daily digest complete.")


def start_scheduler():
    """Start the APScheduler background scheduler with a daily 9 AM job."""
    scheduler = BackgroundScheduler()
    scheduler.add_job(daily_digest_job, "cron", hour=9, minute=0, id="daily_digest")
    scheduler.start()
    print("[SCHEDULER] Started -- daily digest at 09:00.")
    return scheduler
