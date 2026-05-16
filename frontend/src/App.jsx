/**
 * App.jsx — Root component for the Ads Health Monitor dashboard.
 *
 * Layout:
 *   Navbar → MetricCards → SpendChart + InsightPanel (2-col) → CampaignTable
 *
 * State:
 *   campaigns  – array of scored campaign objects
 *   summary    – aggregate metrics for the cards
 *   loading    – true while API calls are in-flight
 */
import { useState, useEffect } from "react";
import MetricCards from "./components/MetricCards.jsx";
import CampaignTable from "./components/CampaignTable.jsx";
import SpendChart from "./components/SpendChart.jsx";
import InsightPanel from "./components/InsightPanel.jsx";

const API = "https://neuralands-api.onrender.com";

export default function App() {
  const [campaigns, setCampaigns] = useState([]);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [campRes, summRes] = await Promise.all([
        fetch(`${API}/campaigns/scored`),
        fetch(`${API}/summary`),
      ]);
      const campData = await campRes.json();
      const summData = await summRes.json();

      // Compute score counts on the client from the scored response
      const scored = campData.campaigns;
      const counts = { RED: 0, YELLOW: 0, GREEN: 0 };
      scored.forEach((c) => {
        if (counts[c.score] !== undefined) counts[c.score]++;
      });

      setCampaigns(scored);
      setSummary({ ...summData, ...counts });
    } catch (e) {
      console.error("Failed to fetch data", e);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ── Navbar ──────────────────────────────────────── */}
      <nav className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center sticky top-0 z-30">
        <div>
          <h1 className="text-xl font-semibold text-gray-900 tracking-tight">
            Ads Health Monitor
          </h1>
          <p className="text-xs text-gray-400 mt-0.5">Powered by Gemini AI</p>
        </div>
        <button
          id="refresh-btn"
          onClick={fetchData}
          disabled={loading}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium
                     hover:bg-blue-700 active:scale-[0.97] transition-all duration-150
                     disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2"
        >
          {loading && (
            <svg
              className="animate-spin h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
              />
            </svg>
          )}
          {loading ? "Refreshing…" : "Refresh Scores"}
        </button>
      </nav>

      {/* ── Dashboard Body ─────────────────────────────── */}
      <main className="px-6 py-6 max-w-7xl mx-auto space-y-6">
        <MetricCards summary={summary} loading={loading} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SpendChart campaigns={campaigns} loading={loading} />
          <InsightPanel campaigns={campaigns} loading={loading} />
        </div>

        <CampaignTable campaigns={campaigns} loading={loading} />
      </main>

      {/* ── Footer ─────────────────────────────────────── */}
      <footer className="text-center text-xs text-gray-400 py-6">
        Built with FastAPI, React &amp; Gemini AI · Internal Tool
      </footer>
    </div>
  );
}
