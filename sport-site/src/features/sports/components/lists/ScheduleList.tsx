import { useLocation, useNavigate } from "react-router-dom";
import type { EventItem } from "../../types/event-item";
import { formatEventDate } from "../../filters/useEventFilters";

type Props = {
  items?: EventItem[];
  loading?: boolean;
  error?: Error | null;
  disabled?: boolean;
  leagueId?: string | number | null;
  date: Date | null;
};

export default function ScheduleList({
  items = [],
  loading = false,
  error = null,
  disabled = false,
  leagueId,
  date,
}: Props) {
  const location = useLocation();
  const navigate = useNavigate();

  const leagueName = (location.state as any)?.leagueName ?? null;

  if (disabled) return null;
  if (loading) return <p>Laddar schema…</p>;
  if (error) return <p className="text-red-600">Fel: {error.message}</p>;
  if (!items.length) return <p>Inga matcher att visa.</p>;

  return (
    <section
      className="
      relative overflow-hidden p-5 rounded-2xl border
      bg-white/80 dark:bg-[#0f121a]/90 backdrop-blur-xl
      border-gray-200 dark:border-gray-700
      shadow-[0_8px_24px_rgba(0,0,0,0.05)] dark:shadow-[0_8px_24px_rgba(0,0,0,0.6)]
      transition-all duration-300
      mx-auto w-full max-w-5xl mt-4
    "
    >
      <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
        Matchschema{" "}
        {leagueName ? (
          <span className="font-normal text-gray-600 dark:text-gray-400">
            · {leagueName}
          </span>
        ) : leagueId != null ? (
          <span className="font-normal text-gray-600 dark:text-gray-400">
            · liga {String(leagueId)}
          </span>
        ) : null}
      </h3>

      {date && (
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
          Datum: {date.toLocaleDateString("sv-SE")}
        </p>
      )}

      <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
        Antal matcher: {items.length}
      </p>

      <ul className="flex flex-col gap-3">
        {items.map((ev) => {
          const isFinished = ev.status === "FINISHED";
          const isOngoing = ev.status === "ONGOING";
          const statusColor = isFinished
            ? "text-green-600 dark:text-green-400"
            : isOngoing
              ? "text-amber-600 dark:text-amber-400"
              : "text-gray-500 dark:text-gray-400";

          return (
            <li
              key={ev.id}
              onClick={() =>
                navigate(`/events/${ev.id}/matchfacts`, {
                  state: {
                    eventId: ev.id,
                    leagueName: leagueName ?? ev.league?.name,
                    leagueId,
                    from: "schedule",
                  },
                })
              }
              className="
              group border rounded-xl p-4
              bg-white/70 dark:bg-gray-800/70 backdrop-blur-md
              border-gray-200 dark:border-gray-700
              shadow-sm hover:shadow-md
              hover:border-indigo-400 dark:hover:border-indigo-500
              transition-all duration-300
              cursor-pointer active:scale-[0.99]
            "
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  {formatEventDate(ev.startDate)}
                </span>
                <span className={`text-xs font-medium ${statusColor}`}>
                  {isFinished
                    ? "Slut"
                    : isOngoing
                      ? "Pågår"
                      : "Kommande"}
                </span>
              </div>

              <div className="flex items-center justify-between">
                {/* Hemmalag */}
                <div className="flex items-center gap-2 w-1/3 justify-end text-right">
                  {ev.homeTeam?.logos?.small && (
                    <img
                      src={ev.homeTeam.logos.small}
                      alt={ev.homeTeam.name ?? ""}
                      className="h-6 w-6 object-contain"
                    />
                  )}
                  <span className="font-medium truncate text-gray-800 dark:text-gray-100">
                    {ev.homeTeam?.name ?? "—"}
                  </span>
                </div>

                {/* Resultat */}
                <div className="w-1/3 text-center">
                  {isFinished ? (
                    <span
                      className="
                      font-bold text-lg text-gray-900 dark:text-white
                    "
                    >
                      {ev.homeTeamScore ?? "-"}–{ev.visitingTeamScore ?? "-"}
                    </span>
                  ) : (
                    <span className="text-gray-400 dark:text-gray-500">vs</span>
                  )}
                </div>

                {/* Bortalag */}
                <div className="flex items-center gap-2 w-1/3 justify-start text-left">
                  <span className="font-medium truncate text-gray-800 dark:text-gray-100">
                    {ev.visitingTeam?.name ?? "—"}
                  </span>
                  {ev.visitingTeam?.logos?.small && (
                    <img
                      src={ev.visitingTeam.logos.small}
                      alt={ev.visitingTeam.name ?? ""}
                      className="h-6 w-6 object-contain"
                    />
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );

}
