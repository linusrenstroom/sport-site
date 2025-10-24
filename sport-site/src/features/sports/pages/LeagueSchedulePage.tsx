import React, { useState, useMemo } from "react";
import { useParams, useLocation } from "react-router-dom";
import { useEvents } from "../hooks";

//renderings komponenter
import ScheduleMenu from "../components/ScheduleMenu";
import ScheduleList from "../components/ScheduleList";

//typer
import type { EventItem } from "../types/event-item";
import type { DataHook } from "../types/datahook";

//Filteringar
import DateFilter from "../components/DateFilter";
import { filterEventsByDate } from "../filters/useEventFilters";

type NavState = { leagueId?: string | number; leagueName?: string };

export default function LeagueSchedulePage() {
    const { leagueId: leagueIdParam } = useParams<{ leagueId: string }>();
    const { state } = useLocation();
    const navState = (state as NavState) ?? {};


    const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());

    // Hämta liga-ID från URL eller state
    function parseLeagueId(value?: string | number | null) {
        if (value == null) return null;
        return isNaN(Number(value)) ? String(value) : Number(value);
    }
    const selectedLeagueId = parseLeagueId(leagueIdParam ?? navState.leagueId);



    // Hämta matcher via hook
    const events: DataHook<EventItem> = useEvents(selectedLeagueId);

    // Filtrera matcherna beroende på valt datum
    const filteredMatches = useMemo(
        () => filterEventsByDate(events.data ?? [], selectedDate),
        [events.data, selectedDate]
    );

    return (
        <>
            <ScheduleMenu />

            <DateFilter date={selectedDate} onDateChange={setSelectedDate} />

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
