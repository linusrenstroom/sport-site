import React from "react";
import type { Player } from "../../types/players";

type Props = {
  players: Player[];
  statLabel: string;
  loading: boolean;
  error: Error | null;
};

export default function PlayerList({ players, statLabel, loading, error }: Props) {
  if (loading) return <p>Laddar {statLabel.toLowerCase()}…</p>;
  if (error) return <p className="text-red-600">Fel: {error.message}</p>;

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full border border-gray-300 rounded-lg">
        <thead className="sticky top-0 z-10 ">
          <tr className="bg-grey-100 [data-theme=dark]:bg-slate-800">
            <th className="text-left px-3 py-2 [data-theme-dark]:text-slate-100">Spelare</th>
            <th className="text-left px-3 py-2 [data-theme-dark]:text-slate-100">Matcher</th>
            <th className="text-left px-3 py-2 [data-theme-dark]:text-slate-100">{statLabel}</th>
          </tr>
        </thead>
        <tbody>
          {players.map((p) => (
            <tr
              key={`${p.id}-${p.name}`}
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
  );
}
