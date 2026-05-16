/**
 * MetricCards.jsx — Top-level KPI cards for the dashboard.
 *
 * Displays 4 cards: Total Spend, Avg CTR, Avg CPC, Avg ROAS.
 * Each card has a label, large value, trend indicator, and a
 * color-coded left border (green = good, red = needs attention).
 * Shows skeleton placeholders while loading.
 */

export default function MetricCards({ summary, loading }) {
  const cards = [
    {
      id: "total-spend",
      label: "Total Spend",
      value: `₹${(summary.total_spend ?? 0).toLocaleString("en-IN")}`,
      trend: "+12%",
      trendUp: true,
      good: true,
      icon: "💰",
    },
    {
      id: "avg-ctr",
      label: "Avg CTR",
      value: `${summary.avg_ctr ?? 0}%`,
      trend: "-0.3%",
      trendUp: false,
      good: false,
      icon: "🎯",
    },
    {
      id: "avg-cpc",
      label: "Avg CPC",
      value: `₹${summary.avg_cpc ?? 0}`,
      trend: "-5%",
      trendUp: false,
      good: true, // lower CPC is better
      icon: "💸",
    },
    {
      id: "avg-roas",
      label: "Avg ROAS",
      value: `${summary.avg_roas ?? 0}x`,
      trend: "+0.4x",
      trendUp: true,
      good: true,
      icon: "📈",
    },
  ];

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="bg-white rounded-xl border border-gray-200 p-6"
          >
            <div className="skeleton h-3 w-20 mb-3" />
            <div className="skeleton h-8 w-28 mb-2" />
            <div className="skeleton h-3 w-16" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card, idx) => (
        <div
          key={card.id}
          id={card.id}
          className={`animate-fade-in bg-white rounded-xl border border-gray-200 p-6
                      border-l-4 ${card.good ? "border-l-emerald-500" : "border-l-red-400"}
                      hover:shadow-sm transition-shadow duration-200`}
          style={{ animationDelay: `${idx * 80}ms` }}
        >
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">
              {card.label}
            </span>
            <span className="text-lg">{card.icon}</span>
          </div>
          <div className="text-2xl font-bold text-gray-900 mb-1">
            {card.value}
          </div>
          <span
            className={`inline-flex items-center text-xs font-medium ${
              card.good ? "text-emerald-600" : "text-red-500"
            }`}
          >
            {card.trendUp ? "↑" : "↓"} {card.trend}
            <span className="text-gray-400 ml-1 font-normal">vs last week</span>
          </span>
        </div>
      ))}
    </div>
  );
}
