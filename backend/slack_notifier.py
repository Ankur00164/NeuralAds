"""
slack_notifier.py — Sends a formatted Slack digest using Incoming Webhooks.

Builds a Block Kit message with per-campaign health summaries,
color-coded emoji, spend/ROAS/CTR at-a-glance metrics, and
recommended actions. Skips silently when no webhook is configured.
"""

import requests
import os
from dotenv import load_dotenv

load_dotenv()


def send_slack_digest(scored_campaigns: list):
    """Post a campaign health digest to the configured Slack channel."""
    webhook_url = os.getenv("SLACK_WEBHOOK_URL")
    if not webhook_url:
        print("[SLACK] No webhook configured -- skipping digest.")
        return

    score_emoji = {
        "RED": ":red_circle:",
        "YELLOW": ":large_yellow_circle:",
        "GREEN": ":large_green_circle:",
    }

    blocks = [
        {
            "type": "header",
            "text": {
                "type": "plain_text",
                "text": "📊 Google Ads Daily Health Report",
            },
        },
        {"type": "divider"},
    ]

    for c in scored_campaigns:
        emoji = score_emoji.get(c.get("score", ""), ":white_circle:")
        blocks.append(
            {
                "type": "section",
                "text": {
                    "type": "mrkdwn",
                    "text": (
                        f"{emoji} *{c['name']}*\n"
                        f"*Summary:* {c.get('summary', 'N/A')}\n"
                        f"*Action:* {c.get('action', 'N/A')}\n"
                        f"Spend: ₹{c['spend']:,.0f} | ROAS: {c['roas']}x | CTR: {c['ctr']}%"
                    ),
                },
            }
        )
        blocks.append({"type": "divider"})

    try:
        resp = requests.post(webhook_url, json={"blocks": blocks}, timeout=10)
        resp.raise_for_status()
        print("[SLACK] Digest sent successfully.")
    except requests.RequestException as e:
        print(f"[SLACK] Failed to send digest: {e}")
