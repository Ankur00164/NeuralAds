/**
 * SpendChart.jsx — 7-day daily spend trend chart using Recharts.
 *
 * Transforms each campaign's `daily_spend` array into a Recharts-friendly
 * data structure and renders one line per campaign with a shared tooltip.
 */
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const COLORS = ["#3B82F6", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6"];

// Shorten campaign names for the legend (drop "Razorpay - " prefix)
const shortName = (name) =>
  name.replace(/^Razorpay\s*-\s*/, "").replace(/\s*-\s*\w+$/, "");

export default function SpendChart({ campaigns, loading }) {
  if (loading || campaigns.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="skeleton h-5 w-56 mb-4" />
        <div className="skeleton h-64 w-full rounded-lg" />
      </div>
    );
  }

  // Build chart data: one object per day
  const days = 7;
  const labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const data = Array.from({ length: days }, (_, i) => {
    const point = { day: labels[i] };
    campaigns.forEach((c) => {
      point[shortName(c.name)] = c.daily_spend?.[i] ?? 0;
    });
    return point;
  });

  // Custom tooltip for cleaner UX
  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload) return null;
    return (
      <div className="bg-white border border-gray-200 rounded-lg px-4 py-3 shadow-lg text-xs">
        <p className="font-semibold text-gray-700 mb-1">{label}</p>
        {payload.map((p) => (
          <p key={p.dataKey} style={{ color: p.color }}>
            {p.dataKey}: ₹{p.value.toLocaleString("en-IN")}
          </p>
        ))}
      </div>
    );
  };

  return (
    <div
      className="animate-fade-in bg-white rounded-xl border border-gray-200 p-6"
      style={{ animationDelay: "160ms" }}
    >
      <h2 className="text-base font-semibold text-gray-900 mb-4">
        7-Day Spend Trend by Campaign
      </h2>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
          <XAxis
            dataKey="day"
            tick={{ fontSize: 12, fill: "#9ca3af" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 12, fill: "#9ca3af" }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            wrapperStyle={{ fontSize: 11, paddingTop: 12 }}
            iconType="circle"
            iconSize={8}
          />
          {campaigns.map((c, i) => (
            <Line
              key={c.id}
              type="monotone"
              dataKey={shortName(c.name)}
              stroke={COLORS[i % COLORS.length]}
              strokeWidth={2}
              dot={{ r: 3, fill: COLORS[i % COLORS.length] }}
              activeDot={{ r: 5 }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
