// src/features/sports/components/ScheduleList.tsx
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

  // Hämta ev. skickad liga-info
  const leagueName = (location.state as any)?.leagueName ?? null;

  if (disabled) return null;
  if (loading) return <p>Laddar schema…</p>;
  if (error) return <p className="text-red-600">Fel: {error.message}</p>;
  if (!items.length) return <p>Inga matcher att visa.</p>;

  return (
    <section className="mx-auto w-full max-w-5xl p-4 mt-4">
      <h3 className="text-lg font-semibold mb-3">
        Matchschema{" "}
        {leagueName ? (
          <span className="font-normal text-gray-600">· {leagueName}</span>
        ) : leagueId != null ? (
          <span className="font-normal text-gray-600">
            · liga {String(leagueId)}
          </span>
        ) : null}
      </h3>

      {date && (
        <p className="text-sm text-gray-500 mb-4">
          Datum: {date.toLocaleDateString("sv-SE")}
        </p>
      )}

      <p className="text-sm text-gray-500 mb-2">Antal matcher: {items.length}</p>

      <ul className="space-y-3">
        {items.map((ev) => {
          const isFinished = ev.status === "FINISHED";
          const isOngoing = ev.status === "ONGOING";
          const statusColor = isFinished
            ? "text-green-600"
            : isOngoing
            ? "text-amber-600"
            : "text-gray-500";

          return (
            <li
              key={ev.id}
              // 👇 Navigera till matchfakta-sidan med extra "from" info
              onClick={() =>
                navigate(`/events/${ev.id}/matchfacts`, {
                  state: {
                    eventId: ev.id,
                    leagueName: leagueName ?? ev.league?.name,
                    leagueId,
                    from: "schedule", // 👈 viktigt för tillbaka-knappen
                  },
                })
              }
              className="border rounded-xl p-4 shadow-sm hover:shadow-md transition bg-white cursor-pointer hover:bg-gray-50 active:scale-[0.99]"
            >
              {/* Datum och status */}
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-500">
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

              {/* Lag + resultat */}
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
                  <span className="font-medium truncate">
                    {ev.homeTeam?.name ?? "—"}
                  </span>
                </div>

                {/* Resultat */}
                <div className="w-1/3 text-center">
                  {isFinished ? (
                    <span className="font-bold text-lg">
                      {ev.homeTeamScore ?? "-"}–{ev.visitingTeamScore ?? "-"}
                    </span>
                  ) : (
                    <span className="text-gray-400">vs</span>
                  )}
                </div>

                {/* Bortalag */}
                <div className="flex items-center gap-2 w-1/3 justify-start text-left">
                  <span className="font-medium truncate">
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
