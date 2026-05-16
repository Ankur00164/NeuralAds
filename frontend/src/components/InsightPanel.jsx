/**
 * InsightPanel.jsx — AI-generated insights summary card.
 *
 * Sections:
 *   1. Score distribution (count of RED / YELLOW / GREEN with dots)
 *   2. Critical Alerts — any RED campaign gets called out first
 *   3. Recommended Actions — top actions from YELLOW / RED campaigns
 *   4. Strengths — positive note about GREEN campaigns
 */

const DOT_COLORS = {
  RED: "bg-red-500",
  YELLOW: "bg-yellow-400",
  GREEN: "bg-emerald-500",
};

export default function InsightPanel({ campaigns, loading }) {
  if (loading || campaigns.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="skeleton h-5 w-40 mb-4" />
        <div className="skeleton h-4 w-full mb-2" />
        <div className="skeleton h-4 w-3/4 mb-2" />
        <div className="skeleton h-4 w-5/6 mb-2" />
        <div className="skeleton h-4 w-2/3 mb-2" />
        <div className="skeleton h-4 w-full" />
      </div>
    );
  }

  const red = campaigns.filter((c) => c.score === "RED");
  const yellow = campaigns.filter((c) => c.score === "YELLOW");
  const green = campaigns.filter((c) => c.score === "GREEN");

  return (
    <div
      className="animate-fade-in bg-white rounded-xl border border-gray-200 p-6 flex flex-col gap-5"
      style={{ animationDelay: "240ms" }}
    >
      <h2 className="text-base font-semibold text-gray-900">
        AI Insights Summary
      </h2>

      {/* Score distribution */}
      <div className="flex gap-6 text-sm">
        {[
          { label: "Critical", count: red.length, color: DOT_COLORS.RED },
          { label: "Warning", count: yellow.length, color: DOT_COLORS.YELLOW },
          { label: "Healthy", count: green.length, color: DOT_COLORS.GREEN },
        ].map((s) => (
          <div key={s.label} className="flex items-center gap-2">
            <span className={`w-2.5 h-2.5 rounded-full ${s.color}`} />
            <span className="text-gray-600">
              {s.count} {s.label}
            </span>
          </div>
        ))}
      </div>

      {/* Critical alerts */}
      {red.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3">
          <p className="text-xs font-semibold text-red-700 uppercase tracking-wider mb-2">
            🚨 Critical Alerts
          </p>
          <ul className="space-y-1.5">
            {red.map((c) => (
              <li key={c.id} className="text-sm text-red-800">
                <span className="font-medium">{c.name}</span> — {c.key_issue ?? "Needs review"}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Actions for attention-needed campaigns */}
      {(red.length > 0 || yellow.length > 0) && (
        <div>
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
            📋 Recommended Actions
          </p>
          <ul className="space-y-2">
            {[...red, ...yellow].slice(0, 3).map((c) => (
              <li
                key={c.id}
                className="flex items-start gap-2 text-sm text-gray-700"
              >
                <span
                  className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${
                    c.score === "RED" ? "bg-red-500" : "bg-yellow-400"
                  }`}
                />
                <div>
                  <span className="font-medium text-gray-900">{c.name}:</span>{" "}
                  {c.action ?? "Review manually."}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Green campaigns — strengths */}
      {green.length > 0 && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-3">
          <p className="text-xs font-semibold text-emerald-700 uppercase tracking-wider mb-2">
            ✅ Top Performers
          </p>
          <ul className="space-y-1.5">
            {green.map((c) => (
              <li key={c.id} className="text-sm text-emerald-800">
                <span className="font-medium">{c.name}</span> — {c.summary ?? "Performing well."}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* No campaigns edge case */}
      {campaigns.length === 0 && (
        <p className="text-sm text-gray-400">
          No campaign data available yet.
        </p>
      )}
    </div>
  );
}
