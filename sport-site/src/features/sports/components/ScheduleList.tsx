// src/features/schedule/components/ScheduleList.tsx
import { useLocation } from "react-router-dom";
import type { EventItem } from "../types/event-item";
import { formatEventDate } from "../filters/useEventFilters";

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
  // Hämta liganamnet som skickades via navigate() i EventList
  const location = useLocation();
  const leagueName = (location.state as any)?.leagueName ?? null;

  return (
    <section className="mx-auto w-full max-w-5xl p-4 mt-4">
      <h3 className="text-lg font-semibold mb-3">
        Matchschema{" "}
        {leagueName ? (
          <span className="font-normal">· {leagueName}</span>
        ) : leagueId != null ? (
          <span className="font-normal">· liga {String(leagueId)}</span>
        ) : null}
        
      </h3>
        <span className="font-normal">
        {date && date.toLocaleDateString("sv-SE")}
        </span>

      {disabled && <p className="text-amber-700">[debug] disabled = true</p>}
      {loading && <p>Laddar schema…</p>}
      {error && <p className="text-red-600">Fel: {error.message}</p>}
      <p className="text-sm text-gray-500 mb-2">Antal matcher: {items.length}</p>

      <ul className="space-y-2">
        {items.map((ev) => (
          <li key={ev.id} className="border rounded-lg p-3">
            <div className="text-sm text-gray-600">
              {formatEventDate(ev.startDate)}
            </div>
            <div className="font-medium">
              {ev.homeTeam?.name ?? "—"} – {ev.visitingTeam?.name ?? "—"}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
