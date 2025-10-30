import type { GroupedMatchData } from "../../types/grouped-match-data";
import { formatEventDate } from "../../filters/useEventFilters";

type Props = {
  groupedItems?: GroupedMatchData[];
  loading?: boolean;
  error?: Error | null;
  disabled?: boolean;
  leagueId?: number | string | null;
  league?: { id: string | number; name: string };
};

export default function PlayoffList({
  groupedItems = [],
  loading = false,
  error = null,
  disabled = false,
  league,
}: Props) {
  if (disabled) return null;

  return (
    <section className="mx-auto w-full max-w-5xl p-6 bg-white dark:bg-gray-900 rounded-xl shadow border border-gray-200 dark:border-gray-700">
      {/* 🏆 Rubrik visas alltid */}
      <h3 className="text-2xl font-bold mb-6 text-gray-900 dark:text-gray-100">
        Slutspel / Kval{" "}
        {league && (
          <span className="ml-2 text-base font-normal text-gray-500 dark:text-gray-400">
            ({league.name})
          </span>
        )}
      </h3>

      {/* === Laddning / fel / tomt === */}
      {loading && (
        <p className="text-gray-500 italic animate-pulse">
          Laddar slutspel...
        </p>
      )}

      {error && (
        <p className="text-red-600">Fel: {error.message}</p>
      )}

      {!loading && !error && groupedItems.length === 0 && (
        <div className="text-gray-600 dark:text-gray-400">
          <p className="italic animate-pulse">Välj ett slutspel/kval</p>
        </div>
      )}

      {/* === Matchdata visas om vi har grupper === */}
      {!loading && !error && groupedItems.length > 0 && (
        <div className="space-y-8">
          {groupedItems.map(({ key, matches, winner }) => {
            const first = matches[0];
            return (
              <div key={key}>
                {/* Grupp-rubrik */}
                <div className="flex items-center justify-center gap-3 mb-3">
                  {first.homeTeam?.logos?.small && (
                    <img
                      src={first.homeTeam.logos.small}
                      alt={first.homeTeam.name ?? ""}
                      className="w-8 h-8 rounded-full border border-gray-300 dark:border-gray-700 object-contain"
                    />
                  )}
                  <h4 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                    {first.homeTeam?.name ?? "—"}{" "}
                    <span className="text-indigo-500">vs</span>{" "}
                    {first.visitingTeam?.name ?? "—"}
                  </h4>
                  {first.visitingTeam?.logos?.small && (
                    <img
                      src={first.visitingTeam.logos.small}
                      alt={first.visitingTeam.name ?? ""}
                      className="w-8 h-8 rounded-full border border-gray-300 dark:border-gray-700 object-contain"
                    />
                  )}
                </div>

                {/* Matcher inom gruppen */}
                <div className="bg-gray-50 dark:bg-gray-800 rounded-lg divide-y divide-gray-200 dark:divide-gray-700">
                  {matches.map((ev) => (
                    <div
                      key={ev.id}
                      className="flex justify-between items-center px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
                    >
                      <div className="text-sm text-gray-500 dark:text-gray-400 w-1/3">
                        {formatEventDate(ev.startDate)}
                      </div>
                      <div className="text-right font-semibold text-indigo-600 dark:text-indigo-400 w-1/3">
                        {ev.homeTeamScore != null && ev.visitingTeamScore != null
                          ? `${ev.homeTeamScore} – ${ev.visitingTeamScore}`
                          : ev.status === "SCHEDULED"
                          ? "Ej spelad"
                          : ev.status ?? ""}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Vinnare */}
                {winner && (
                  <div className="text-right mt-2 text-sm font-semibold text-green-600 dark:text-green-400">
                    🏆 Vidare: {winner}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
