// src/features/sports/pages/SportsPage.tsx
import { useState } from "react";
import { useLeagues, useSports, useTeams, useEvents } from "../hooks";
import SportMenu from "../components/menus/SportMenu";
import styles from "./SportsPage.module.css";
import CompactLeaguePicker from "../components/CompactLeaguePicker";
import TeamList from "../components/lists/TeamList";
import EventList from "../components/lists/EventList";
import PlayoffList from "../components/lists/PlayoffList";
import type { League } from "../types/leagues";
import type { Sport } from "../types/sports";
import type { Team } from "../types/teams";
import type { EventItem } from "../types/event-item";
import type { DataHook } from "../types/datahook";
import { groupPlayoffEvents } from "../filters/useEventFilters";


// === Huvudkomponenten för sidan ===
export default function SportsPage() {
  // === Lokala statevariabler ===
  const [selectedSportId, setSelectedSportId] = useState<string | number | null>(1);
  const [selectedLeagueId, setSelectedLeagueId] = useState<string | number | null>(null);
  const [showPlayoffs, setShowPlayoffs] = useState(false); // 👈 Flyttad hit

  // === Hooks för att hämta data ===
  const sports: DataHook<Sport> = useSports();
  const leagues: DataHook<League> = useLeagues(selectedSportId);
  const teams: DataHook<Team> = useTeams(selectedLeagueId);
  const events: DataHook<EventItem> = useEvents(selectedLeagueId);

  const groupedEvents = groupPlayoffEvents(events.data ?? []);
  console.log("GROUPED EVENTS:", groupedEvents);




  return (
    <>
      {/* === Sidhuvudet === */}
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

      {/* === Huvudinnehållet === */}
      <main className={styles.layout}>
        {/* Vänster kolumn: filter + senaste resultat */}
        <div className={styles.stack}>
          <CompactLeaguePicker
            items={leagues.data ?? []}
            loading={leagues.loading}
            error={leagues.err}
            selectedLeagueIdIn={selectedLeagueId ?? null}
            onSelect={(id) => setSelectedLeagueId(id)}
            showPlayoffs={showPlayoffs}              // 👈 skickas in
            onTogglePlayoffs={(val) => {
              setShowPlayoffs(val);
              setSelectedLeagueId(null); // 👈 Nollställ alltid ligavalet vid växling
            }}


          />

          <EventList
            items={events.data ?? []}
            loading={events.loading}
            error={events.err}
            disabled={!selectedLeagueId}
            leagueId={selectedLeagueId ?? undefined}
          />
        </div>

        {/* Höger kolumn: visa olika vyer beroende på slutspel */}
        {showPlayoffs ? (
          <PlayoffList
            groupedItems={groupedEvents}
            loading={events.loading}
            error={events.err}
            leagueId={selectedLeagueId ?? undefined}
            disabled={events.loading || (!events.data?.length && !selectedLeagueId)}
          />
        ) : (
          <TeamList
            items={teams.data ?? []}
            loading={teams.loading}
            error={teams.err}
            disabled={!selectedLeagueId}
            leagueId={selectedLeagueId ?? undefined}
          />
        )}
      </main>
    </>
  );
}
