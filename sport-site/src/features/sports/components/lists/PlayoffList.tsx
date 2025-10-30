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
    
      <h3 className="text-2xl font-bold mb-6 text-gray-900 dark:text-gray-100">
        Slutspel / Kval{" "}
        {league && (
          <span className="ml-2 text-base font-normal text-gray-500 dark:text-gray-400">
            ({league.name})
          </span>
        )}
      </h3>

      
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


      {/*  Matchdata visas om vi har matcher i playoff att visa */}
      {!loading && !error && groupedItems.length > 0 && (
        <div className="space-y-8">
          {groupedItems.map(({ key, matches, winner }) => {
            const first = matches[0];
            return (
              <div key={key}>
                {/* Rubrik för en match serie */}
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

                {/* Matcher i en matchserie */}
                <div className="bg-gray-50 dark:bg-gray-800 rounded-lg divide-y divide-gray-200 dark:divide-gray-700">
                  {matches.map((ev) => (
                    <div
                      key={ev.id}
                      className="flex items-center justify-between px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
                    >
                     
                      <div className="flex items-center gap-2 w-1/3">
                        {ev.homeTeam?.logos?.small && (
                          <img
                            src={ev.homeTeam.logos.small}
                            alt={ev.homeTeam.name}
                            className="w-6 h-6 rounded-full object-contain"
                          />
                        )}
                        <span className="font-medium text-gray-900 dark:text-gray-100 truncate">
                          {ev.homeTeam?.name ?? "Hemmalag"}
                        </span>
                      </div>

                      

                      <div className="flex flex-col items-center justify-center text-center w-1/3">
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {formatEventDate(ev.startDate)}
                        </span>
                        {ev.homeTeamScore != null && ev.visitingTeamScore != null ? (
                          <span className="text-base font-semibold text-indigo-600 dark:text-indigo-400">
                            {ev.homeTeamScore} – {ev.visitingTeamScore}
                          </span>
                        ) : (
                          <span className="text-sm text-gray-500 dark:text-gray-400">
                            {ev.status === "SCHEDULED" ? "Ej spelad" : ev.status ?? ""}
                          </span>
                        )}
                      </div>

                      

                      <div className="flex items-center justify-end gap-2 w-1/3">
                        <span className="font-medium text-gray-900 dark:text-gray-100 truncate text-right">
                          {ev.visitingTeam?.name ?? "Bortalag"}
                        </span>
                        {ev.visitingTeam?.logos?.small && (
                          <img
                            src={ev.visitingTeam.logos.small}
                            alt={ev.visitingTeam.name}
                            className="w-6 h-6 rounded-full object-contain"
                          />
                        )}
                      </div>
                    </div>
                  ))}
                </div>


                {/* Vinnare visas om matchserien är klar */}
                {winner ?  (
                  <div className="text-right mt-2 text-sm font-semibold text-green-600 dark:text-green-400">
                    🏆 Vidare: {winner}
                  </div>
                ) :(
                <div className="text-right mt-2 text-sm text-gray-500 dark:text-gray-400">
                  Ej avgjord
                </div>)}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
