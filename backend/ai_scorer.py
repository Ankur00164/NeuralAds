"""
ai_scorer.py — AI-powered campaign health scoring via Google Gemini API.

Each campaign is sent to Gemini with structured scoring rules.
Gemini returns a JSON object with a health score (RED/YELLOW/GREEN),
a summary, a recommended action, and the key issue.

Falls back to YELLOW with an error message if the API call fails,
ensuring the dashboard never crashes due to an AI outage.

Uses Google Gemini's free tier — no billing required.
Get your API key at: https://aistudio.google.com/apikey
"""

from google import genai
import json
import os
from dotenv import load_dotenv

load_dotenv()

# Lazy client — initialised on first API call so the app can start
# even if the API key is not yet configured.
_client = None


def _get_client():
    global _client
    if _client is None:
        api_key = os.getenv("GEMINI_API_KEY")
        if not api_key:
            raise ValueError(
                "GEMINI_API_KEY is not set. "
                "Get a free key at https://aistudio.google.com/apikey "
                "and add it to backend/.env"
            )
        _client = genai.Client(api_key=api_key)
    return _client


def score_campaign(campaign: dict) -> dict:
    """Score a single campaign using Gemini and return structured JSON."""
    prompt = f"""
You are a senior Google Ads performance analyst at a fintech company.

Analyze this campaign and return a health score.

Campaign Data:
{json.dumps(campaign, indent=2)}

Scoring rules:
- RED: ROAS < 1.5 OR CTR < 0.5% OR CPC > 3x industry average OR spend > 90% of budget
- YELLOW: ROAS 1.5–2.5 OR CTR 0.5–1% OR quality score < 6
- GREEN: ROAS > 2.5 AND CTR > 1% AND quality score >= 7

Respond ONLY with a valid JSON object, no markdown, no explanation:
{{
  "score": "RED" | "YELLOW" | "GREEN",
  "summary": "One sentence describing the campaign's current performance",
  "action": "One specific action the team should take today",
  "key_issue": "The single biggest problem or strength"
}}
"""

    client = _get_client()
    response = client.models.generate_content(
        model="gemini-2.0-flash",
        contents=prompt,
        config={
            "temperature": 0.3,
            "max_output_tokens": 400,
            "response_mime_type": "application/json",
        },
    )

    raw_text = response.text.strip()
    return json.loads(raw_text)


def score_all_campaigns(campaigns: list) -> list:
    """Score every campaign, falling back gracefully on errors."""
    scored = []
    for campaign in campaigns:
        try:
            ai_result = score_campaign(campaign)
            scored.append({**campaign, **ai_result})
        except Exception as e:
            # Graceful fallback — never let a single API failure crash the dashboard
            scored.append(
                {
                    **campaign,
                    "score": "YELLOW",
                    "summary": "Could not fetch AI analysis.",
                    "action": "Review manually.",
                    "key_issue": f"Scoring error: {str(e)}",
                }
            )
    return scored
