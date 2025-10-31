import { useNavigate } from "react-router-dom";
import type { EventItem } from "../../types/event-item";
import { formatEventDate } from "../../filters/useEventFilters";

type Props = {
  items?: EventItem[];
  loading?: boolean;
  error?: Error | null;
  disabled?: boolean;
  leagueId?: string | number;
  league?: { id: string | number; name: string };
  sportId?: string | number;
};

export default function EventList({
  items = [],
  loading = false,
  error = null,
  disabled = false,
  leagueId,
  sportId,
}: Props) {
  const navigate = useNavigate();

  console.log("📅 EventList visar matcher för:", {
    leagueId,
    sportId,
    antalMatcher: items?.length ?? 0,
  });

  if (disabled) return null;
  if (loading) return <p>Laddar matcher…</p>;
  if (error) return <p className="text-red-600">Fel: {error.message}</p>;
  if (!items.length)
    return (
      <p className="text-gray-500 dark:text-gray-400 italic">Inga matcher.</p>
    );

  return (
    <section
      className="
        p-5 rounded-2xl border
        bg-white/80 dark:bg-[#0f121a]/90 backdrop-blur-xl
        border-gray-200 dark:border-gray-700
        shadow-[0_8px_24px_rgba(0,0,0,0.05)] dark:shadow-[0_8px_24px_rgba(0,0,0,0.6)]
        transition-all duration-300
      "
    >
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100 tracking-tight">
          Senaste resultat
        </h3>

        <button
          type="button"
          onClick={() =>
            navigate(`/leagues/${leagueId}/schedule`, {
              state: {
                from: "sports",
                leagueId,
                leagueName: items[0]?.league?.name ?? "Okänd liga",
                sportId,
              },
            })
          }
          disabled={!leagueId}
          className="
            inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full
            text-sm font-medium transition-all duration-300
            bg-gradient-to-r from-sky-500 to-indigo-500 text-white
            hover:shadow-lg hover:brightness-110
            disabled:opacity-50 disabled:cursor-not-allowed
          "
        >
          <svg
            xmlns='http://www.w3.org/2000/svg'
            viewBox='0 0 24 24'
            fill='none'
            stroke='currentColor'
            strokeWidth='2'
            className='w-4 h-4'
          >
            <path strokeLinecap='round' strokeLinejoin='round' d='M9 5l7 7-7 7' />
          </svg>
          Visa hela schemat
        </button>
      </div>

      <ul className="flex flex-col gap-2">
        {items.map((ev) => (
          <li key={ev.id}>
            <button
              type="button"
              onClick={() => navigate(`/events/${ev.id}/matchfacts`)}
              className="
                group relative flex flex-col sm:flex-row sm:items-center justify-between w-full
                px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700
                bg-white/70 dark:bg-gray-800/70 backdrop-blur-md
                text-left cursor-pointer transition-all duration-300
                hover:border-indigo-400 hover:shadow-[0_0_15px_rgba(99,102,241,0.25)]
                dark:hover:border-indigo-500
                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2
              "
            >
              {/* Datum */}
              <div className="text-xs text-gray-500 dark:text-gray-400 mb-1 sm:mb-0 sm:w-28">
                {formatEventDate(ev.startDate)}
              </div>

              {/* Matchinfo */}
              <div className="flex-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-sm sm:text-base font-medium text-gray-800 dark:text-gray-100">
                  <span>{ev.homeTeam?.name ?? "—"}</span>
                  <span className="opacity-70">vs</span>
                  <span>{ev.visitingTeam?.name ?? "—"}</span>
                </div>

                {/* Resultat */}
                <div
                  className="
                    flex items-center justify-center
                    min-w-[70px] px-3 py-1 rounded-full text-sm font-semibold
                    bg-gradient-to-r from-indigo-500 to-sky-500 text-white
                    shadow-md group-hover:scale-[1.05] transition-transform duration-200
                  "
                >
                  {ev.homeTeamScore ?? "-"} – {ev.visitingTeamScore ?? "-"}
                </div>
              </div>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
