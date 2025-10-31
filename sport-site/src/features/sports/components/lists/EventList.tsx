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
  if (!items.length) return <p>Inga matcher.</p>;

  return (
    <section className="p-3 border border-gray-200 rounded-xl bg-white dark:bg-gray-800 dark:border-gray-700 dark:text-gray-100 mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-lg font-semibold">Senaste resultat</h3>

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
          className="inline-flex items-center rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed dark:bg-gray-700 dark:border-gray-600 dark:hover:bg-gray-600"
        >
          Visa hela schemat
        </button>
      </div>

      <ul className="list-none m-0 p-0">
        {items.map((ev) => (
          <li key={ev.id}>
            <button
              type="button"
              className="flex items-center gap-2 w-full text-left px-3 py-2 rounded-md border border-transparent bg-transparent cursor-pointer transition-colors duration-300 hover:bg-gray-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500 focus-visible:outline-offset-2 dark:bg-transparent dark:text-gray-100 dark:border-transparent dark:hover:bg-gray-700"
           onClick={() => 
            navigate(`/events/${ev.id}/matchfacts`)
           }
           >
              <span className="font-semibold dark:text-gray-50">
                <span className="block text-sm text-gray-600 dark:text-gray-400">
                  {formatEventDate(ev.startDate)}
                </span>
                <span className="block">
                  {ev.homeTeam?.name ?? "—"} &nbsp;–&nbsp;{" "}
                  {ev.visitingTeam?.name ?? "—"}
                  <strong className="ml-2">
                    {ev.homeTeamScore ?? "-"}–{ev.visitingTeamScore ?? "-"}
                  </strong>
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
