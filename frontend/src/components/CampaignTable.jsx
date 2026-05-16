/**
 * CampaignTable.jsx — Full-width sortable + filterable campaign table.
 *
 * Features:
 *   • Filter buttons: All | RED | YELLOW | GREEN
 *   • Click column headers to sort by Spend, CTR, CPC, ROAS
 *   • Click a row to expand and see AI insights (summary, action, key_issue)
 *   • Color-coded health badges
 */
import { useState, useMemo } from "react";

const BADGE = {
  RED: "bg-red-100 text-red-700 border border-red-200",
  YELLOW: "bg-yellow-100 text-yellow-700 border border-yellow-200",
  GREEN: "bg-emerald-100 text-emerald-700 border border-emerald-200",
};

const FILTER_COLORS = {
  ALL: "bg-gray-100 text-gray-700",
  RED: "bg-red-50 text-red-700 border border-red-200",
  YELLOW: "bg-yellow-50 text-yellow-700 border border-yellow-200",
  GREEN: "bg-emerald-50 text-emerald-700 border border-emerald-200",
};

export default function CampaignTable({ campaigns, loading }) {
  const [filter, setFilter] = useState("ALL");
  const [sortKey, setSortKey] = useState(null);
  const [sortDir, setSortDir] = useState("desc");
  const [expandedId, setExpandedId] = useState(null);

  // Filter → Sort
  const rows = useMemo(() => {
    let data =
      filter === "ALL"
        ? [...campaigns]
        : campaigns.filter((c) => c.score === filter);

    if (sortKey) {
      data.sort((a, b) => {
        const av = a[sortKey] ?? 0;
        const bv = b[sortKey] ?? 0;
        return sortDir === "asc" ? av - bv : bv - av;
      });
    }
    return data;
  }, [campaigns, filter, sortKey, sortDir]);

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
  };

  const SortIcon = ({ col }) => {
    if (sortKey !== col) return <span className="text-gray-300 ml-1">↕</span>;
    return (
      <span className="ml-1">{sortDir === "asc" ? "↑" : "↓"}</span>
    );
  };

  // Skeleton
  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="skeleton h-5 w-44 mb-4" />
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="skeleton h-10 w-full mb-2 rounded" />
        ))}
      </div>
    );
  }

  return (
    <div className="animate-fade-in bg-white rounded-xl border border-gray-200 overflow-hidden" style={{ animationDelay: "300ms" }}>
      {/* Header + Filters */}
      <div className="px-6 py-4 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <h2 className="text-base font-semibold text-gray-900">
          Campaign Performance
        </h2>
        <div className="flex gap-2">
          {["ALL", "RED", "YELLOW", "GREEN"].map((f) => (
            <button
              key={f}
              id={`filter-${f.toLowerCase()}`}
              onClick={() => setFilter(f)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-all duration-150
                ${filter === f ? FILTER_COLORS[f] + " ring-1 ring-offset-1 ring-gray-300" : "bg-gray-50 text-gray-500 hover:bg-gray-100"}`}
            >
              {f === "ALL" ? "All" : f}
              {f !== "ALL" && (
                <span className="ml-1 opacity-60">
                  ({campaigns.filter((c) => c.score === f).length})
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              <th className="px-6 py-3">Campaign</th>
              <th className="px-4 py-3">Status</th>
              <th
                className="px-4 py-3 cursor-pointer hover:text-gray-900 select-none"
                onClick={() => handleSort("spend")}
              >
                Spend <SortIcon col="spend" />
              </th>
              <th
                className="px-4 py-3 cursor-pointer hover:text-gray-900 select-none"
                onClick={() => handleSort("ctr")}
              >
                CTR <SortIcon col="ctr" />
              </th>
              <th
                className="px-4 py-3 cursor-pointer hover:text-gray-900 select-none"
                onClick={() => handleSort("cpc")}
              >
                CPC <SortIcon col="cpc" />
              </th>
              <th
                className="px-4 py-3 cursor-pointer hover:text-gray-900 select-none"
                onClick={() => handleSort("roas")}
              >
                ROAS <SortIcon col="roas" />
              </th>
              <th className="px-4 py-3">Health</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {rows.map((c) => (
              <>
                <tr
                  key={c.id}
                  id={`row-${c.id}`}
                  onClick={() =>
                    setExpandedId(expandedId === c.id ? null : c.id)
                  }
                  className="cursor-pointer hover:bg-gray-50/70 transition-colors duration-100"
                >
                  <td className="px-6 py-3.5 font-medium text-gray-900 whitespace-nowrap">
                    {c.name}
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="text-xs bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded-full border border-emerald-200">
                      {c.status}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 tabular-nums">
                    ₹{c.spend.toLocaleString("en-IN")}
                  </td>
                  <td className="px-4 py-3.5 tabular-nums">{c.ctr}%</td>
                  <td className="px-4 py-3.5 tabular-nums">₹{c.cpc}</td>
                  <td className="px-4 py-3.5 tabular-nums">{c.roas}x</td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-block text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                        BADGE[c.score] ?? "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {c.score ?? "—"}
                    </span>
                  </td>
                </tr>
                {/* Expanded row */}
                {expandedId === c.id && (
                  <tr key={`${c.id}-detail`} className="bg-gray-50/50">
                    <td colSpan="7" className="px-6 py-4">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        <div>
                          <span className="text-xs font-medium text-gray-500 uppercase">
                            Summary
                          </span>
                          <p className="text-gray-800 mt-1">
                            {c.summary ?? "N/A"}
                          </p>
                        </div>
                        <div>
                          <span className="text-xs font-medium text-gray-500 uppercase">
                            Recommended Action
                          </span>
                          <p className="text-gray-800 mt-1">
                            {c.action ?? "N/A"}
                          </p>
                        </div>
                        <div>
                          <span className="text-xs font-medium text-gray-500 uppercase">
                            Key Issue
                          </span>
                          <p className="text-gray-800 mt-1">
                            {c.key_issue ?? "N/A"}
                          </p>
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan="7" className="px-6 py-8 text-center text-gray-400">
                  No campaigns match the selected filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
