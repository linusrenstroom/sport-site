import { useState, useMemo } from "react";
import { useParams, useLocation } from "react-router-dom";
import { useEvents } from "../hooks/index";


// komponenter
import ScheduleMenu from "../components/menus/ScheduleMenu";
import ScheduleList from "../components/lists/ScheduleList";
import MatchCalendar from "../components/MatchCalendar";

// typer
import type { EventItem } from "../types/event-item";
import type { DataHook } from "../types/datahook";

// filter
import { isoToLocalDateKey, toLocalDateKey } from "../filters/toLocalDateFilter";
import { getLeagueDateRange } from "../filters/useEventFilters"
import { useNavigate } from "react-router-dom";

type NavState = { leagueId?: string | number; leagueName?: string };

export default function LeagueSchedulePage() {
    const navigate = useNavigate();
    const { leagueId: leagueIdParam } = useParams<{ leagueId: string }>();
    const { state } = useLocation();
    const navState = (state as NavState) ?? {};

    const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());

    //Gör om liga id från url
    function parseLeagueId(value?: string | number | null) {
        if (value == null) return null;
        return isNaN(Number(value)) ? String(value) : Number(value);
    }
    const selectedLeagueId = parseLeagueId(leagueIdParam ?? navState.leagueId);

    //Hämta matcher via hook
    const events: DataHook<EventItem> = useEvents(selectedLeagueId);

    const matchDates = useMemo(() => {
        const set = new Set<string>();
        for (const ev of events.data ?? []) set.add(isoToLocalDateKey(ev.startDate));
        return set;
    }, [events.data]);

    const filteredMatches = useMemo(() => {
        if (!selectedDate) return events.data ?? [];
        const key = toLocalDateKey(selectedDate);
        return (events.data ?? []).filter(ev => isoToLocalDateKey(ev.startDate) === key);
    }, [events.data, selectedDate]);


    const { first: firstMatchDate, last: lastMatchDate } = useMemo(
        () => getLeagueDateRange(events.data ?? []),
        [events.data]
    );






    return (

        <>
            {/* 🔙 Tillbaka-knapp */}
            <div className="flex justify-start mb-8">
                <button
                    type="button"
                    onClick={() => navigate(-1)}
                    className="
            inline-flex items-center gap-1.5
            rounded-full px-4 py-1.5 text-sm font-medium
            bg-gradient-to-r from-indigo-500 to-sky-500 text-white
            hover:opacity-90 active:scale-[0.97]
            transition-all duration-300 shadow-md
          "
                >
                    ← Tillbaka
                </button>
            </div>
            <ScheduleMenu />

            <MatchCalendar
                date={selectedDate}
                onDateChange={setSelectedDate}
                matchDates={matchDates}
                minDate={firstMatchDate ?? undefined}
                maxDate={lastMatchDate ?? undefined}
            />

            <ScheduleList
                items={filteredMatches}
                loading={events.loading}
                error={events.err}
                disabled={!selectedLeagueId}
                leagueId={selectedLeagueId ?? undefined}
                date={selectedDate}
            />
        </>
    );
}
