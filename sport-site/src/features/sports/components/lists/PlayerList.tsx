import React from "react";
import type { Player } from "../../types/players";

type Props = {
  players: Player[];
  statLabel: string;
  loading: boolean;
  error: Error | null;
};

export default function PlayerList({ players, statLabel, loading, error }: Props) {
  if (loading)
    return (
      <p className="text-gray-600 dark:text-gray-300 italic animate-pulse">
        Laddar {statLabel.toLowerCase()}…
      </p>
    );
  if (error)
    return <p className="text-red-600 dark:text-red-400">Fel: {error.message}</p>;

  return (
    <div
      className="
        relative overflow-x-auto mt-4
        bg-white/70 dark:bg-[#0B0F1A]/80 backdrop-blur-lg
        border border-gray-200 dark:border-[#1E2533]
        rounded-2xl shadow-[0_8px_24px_rgba(0,0,0,0.05)] dark:shadow-[0_8px_24px_rgba(0,0,0,0.7)]
        transition-all duration-300
      "
    >
      <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700 text-sm sm:text-base">
        <thead>
          <tr
            className="
              bg-gradient-to-r from-indigo-500 via-sky-500 to-emerald-500
              text-white text-left uppercase text-xs sm:text-sm tracking-wide
            "
          >
            <th className="px-4 py-3 font-semibold">Spelare</th>
            <th className="px-4 py-3 font-semibold">Matcher</th>
            <th className="px-4 py-3 font-semibold">{statLabel}</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
          {players.map((p, i) => (
            <tr
              key={`${p.id}-${p.name}-${i}`}
              className="
                group hover:bg-indigo-50/60 dark:hover:bg-[#1A2233]
                transition-all duration-200 cursor-pointer
              "
            >
              <td className="px-4 py-3 font-medium text-gray-900 dark:text-gray-100 whitespace-nowrap">
                {p.name ?? "-"}
              </td>
              <td className="px-4 py-3 text-gray-700 dark:text-gray-300 text-center">
                {p.gamesPlayed ?? "-"}
              </td>
              <td
                className="
                  px-4 py-3 font-bold text-indigo-600 dark:text-sky-400
                  text-center group-hover:scale-110 transition-transform duration-200
                "
              >
                {p.count ?? 0}
              </td>
            </tr>
          ))}

          {!players.length && (
            <tr>
              <td
                colSpan={3}
                className="px-4 py-6 italic text-gray-500 dark:text-gray-400 text-center"
              >
                Ingen data hittades för detta lag.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
