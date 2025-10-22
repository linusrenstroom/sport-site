import { Link, useParams, useLocation } from "react-router-dom";
import { useState } from "react";
import { usePlayers } from "../hooks";

type LocState = { teamName?: string; leagueId?: string | number };

export default function TeamPage() {
  const { teamId } = useParams();
  const loc = useLocation() as { state?: LocState };
  const leagueId = loc.state?.leagueId ?? null;

  // 👇 State för vald statistiktyp
  const [statType, setStatType] = useState<
    "point" | "assist" | "scoring" | "booking" | "send-off"
  >("point");

  // 👇 Hämta spelardata via hook
  const { data: players, loading, err } = usePlayers(
    teamId ?? null,
    leagueId,
    statType
  );

  // 👇 Flikar för statistiktyper
  const tabs = [
    { label: "Poäng", value: "point" },
    { label: "Assist", value: "assist" },
    { label: "Mål", value: "scoring" },
    { label: "Gula kort", value: "booking" },
    { label: "Röda kort", value: "send-off" },
  ];

  return (
    <div className="p-6">
      <p className="mb-4">
        <Link
          to="/"
          className="text-indigo-600 hover:text-indigo-800 transition-colors"
        >
          ← Tillbaka
        </Link>
      </p>

      <h2 className="text-2xl font-bold text-gray-800 mb-6">
        {loc.state?.teamName ?? "Lag"}
      </h2>

      {/* === Flikar för att växla statistiktyp === */}
      <div className="flex gap-3 mb-5">
        {tabs.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setStatType(tab.value as typeof statType)}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition ${
              statType === tab.value
                ? "bg-indigo-600 text-white shadow-md"
                : "bg-gray-100 hover:bg-gray-200 text-gray-700"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* === Data === */}
      {loading && (
        <p>
          Laddar {tabs.find((t) => t.value === statType)?.label.toLowerCase()}…
        </p>
      )}
      {err && <p className="text-red-600">Fel: {err.message}</p>}

      {!loading && !err && (
        <div className="overflow-x-auto">
          <table className="min-w-full border border-gray-300 rounded-lg">
            <thead className="bg-gray-100">
              <tr>
                <th className="text-left px-3 py-2">Spelare</th>
                <th className="text-left px-3 py-2">Matcher</th>
                <th className="text-left px-3 py-2">
                  {tabs.find((t) => t.value === statType)?.label}
                </th>
              </tr>
            </thead>
            <tbody>
              {players.map((p) => (
                <tr
                  key={`${p.id}-${p.name}`} // ✅ Unik key för att undvika varning
                  className="border-t border-gray-200 hover:bg-gray-50 transition"
                >
                  <td className="px-3 py-2">{p.name ?? "-"}</td>
                  <td className="px-3 py-2">{p.gamesPlayed ?? "-"}</td>
                  <td className="px-3 py-2 font-semibold text-gray-800">
                    {p.count ?? 0}
                  </td>
                </tr>
              ))}

              {!players.length && (
                <tr>
                  <td colSpan={3} className="px-3 py-4 italic text-gray-500">
                    Ingen data hittades för detta lag.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
