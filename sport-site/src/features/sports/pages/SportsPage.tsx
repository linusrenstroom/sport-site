import { useState, useEffect } from "react";
import { useLeagues, useSports, useTeams, useEvents } from "../hooks";
import SportMenu from "../components/SportMenu";
import styles from "./SportsPage.module.css";
import CompactLeaguePicker from "../components/CompactLeaguePicker";
import TeamList from "../components/TeamList";
import EventList from "../components/EventList";
import type { League } from "../types/leagues"
import type { Sport } from "../types/sports"
import type { Team } from "../types/teams"
import type { EventItem } from "../types/event-item"
import type { DataHook } from "../types/datahook";
import { getLatestFinished } from "../filters/useEventFilters";
import { useLocation } from "react-router-dom";

export default function SportsPage() {
  const loc = useLocation() as { state?: { leagueId?: string | number; sportId?: string | number } };

  const [selectedSportId, setSelectedSportId] = useState<string | number | null>(
    loc.state?.sportId ?? 1
  );
  const [selectedLeagueId, setSelectedLeagueId] = useState<string | number | null>(
    loc.state?.leagueId ?? null
  );

  
  useEffect(() => {
    if (loc.state?.sportId) {
      setSelectedSportId(loc.state.sportId);
    }
    if (loc.state?.leagueId) {
      setSelectedLeagueId(loc.state.leagueId);
    }
  }, [loc.state]);

  const sports: DataHook<Sport> = useSports();
  const leagues: DataHook<League> = useLeagues(selectedSportId);
  const teams: DataHook<Team> = useTeams(selectedLeagueId);
  const events: DataHook<EventItem> = useEvents(selectedLeagueId);

  const past3 = getLatestFinished(events.data ?? [], 3);

  return (
    <>
      <header className={styles.topbar}>
        <SportMenu
          items={sports.data ?? []}
          loading={sports.loading}
          error={sports.err}
          selectedSportIdIn={selectedSportId ?? ""}
          onChangeOut={(id) => {
            setSelectedSportId(id);
            setSelectedLeagueId(null);
          }}
        />
      </header>

      <main className={styles.layout}>
        <div className={styles.stack}>
          <CompactLeaguePicker
            items={leagues.data ?? []}
            loading={leagues.loading}
            error={leagues.err}
            selectedLeagueIdIn={selectedLeagueId ?? null}
            onSelect={(id) => setSelectedLeagueId(id)}
            showPlayoffsToggle={true}
          />
          <EventList
            items={past3}
            loading={events.loading}
            error={events.err}
            disabled={!selectedLeagueId}
            leagueId={selectedLeagueId ?? undefined}
          />
        </div>

        <TeamList
          items={teams.data ?? []}
          loading={teams.loading}
          error={teams.err}
          disabled={!selectedLeagueId}
          leagueId={selectedLeagueId ?? undefined}
          sportId={selectedSportId ?? undefined}
        />
      </main>
    </>
  );
}
