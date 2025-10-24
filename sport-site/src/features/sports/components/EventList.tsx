// src/components/EventList.tsx
import { useNavigate } from "react-router-dom";
import styles from "./ListPanel.module.css";
import type { EventItem } from "../types/event-item";
import { formatEventDate, getLatestFinished } from "../filters/useEventFilters";

type Props = {
    items?: EventItem[];
    loading?: boolean;
    error?: Error | null;
    disabled?: boolean;
    leagueId?: string | number; // ⬅️ lägg till
    league?: { id: string | number; name: string }

};

export default function EventList({
    items = [],
    loading = false,
    error = null,
    disabled = false,
    leagueId
}: Props) {
    const navigate = useNavigate();

    if (disabled) return null;
    if (loading) return <p>Laddar matcher…</p>;
    if (error) return <p className="text-red-600">Fel: {error.message}</p>;
    if (!items.length) return <p>Inga matcher.</p>;

    const latest3 = getLatestFinished(items, 3);
    if (!latest3.length) return <p>Inga färdigspelade matcher.</p>;

    return (
        <section className={`${styles.panel} mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8`}>
            <div className="mb-2 flex items-center justify-between">
                <h3 className="text-lg font-semibold">Senaste resultat</h3>

                <button
                    type="button"
                    onClick={() =>
                        navigate(`/leagues/${leagueId}/schedule`, {
                            state: { leagueId, leagueName: items[0]?.league?.name } // 👈 Skicka med liganamnet
                        })
                    }
                    disabled={!leagueId}
                    className="inline-flex items-center rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    aria-disabled={!leagueId}
                    title={leagueId ? "Visa hela matchschemat" : "Välj en liga först"}
                >
                    Visa hela schemat
                </button>
            </div>

            <ul className={styles.list}>
                {latest3.map((ev) => (
                    <li key={ev.id}>
                        <button type="button" className={styles.row}>
                            <span className={styles.name}>
                                <span className="block text-sm text-gray-600">
                                    {formatEventDate(ev.startDate)}
                                </span>
                                <span className="block">
                                    {ev.homeTeam?.name ?? "—"} &nbsp;–&nbsp; {ev.visitingTeam?.name ?? "—"}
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
