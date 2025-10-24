import { useState } from "react";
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

// === Huvudkomponenten för sidan ===
export default function SportsPage() {
  // === Lokala statevariabler ===
  // Här sparas ID:t för den valda sporten och den valda ligan.
  // När användaren väljer något i menyerna uppdateras dessa.
  const [selectedSportId, setSelectedSportId] = useState<string | number | null>(1);
  const [selectedLeagueId, setSelectedLeagueId] = useState<string | number | null>(null);

  // === Hooks för att hämta data ===
  // Varje hook hämtar data från API:t (eller mock-data) baserat på vald sport/ liga.
  const sports: DataHook<Sport> = useSports();                 // Hämtar alla sporter
  const leagues: DataHook<League> = useLeagues(selectedSportId); // Hämtar ligor för vald sport
  const teams: DataHook<Team> = useTeams(selectedLeagueId);      // Hämtar lag för vald liga
  const events: DataHook<EventItem> = useEvents(selectedLeagueId)

  return (
    <>
      {/* === Sidhuvudet === */}
      <header className={styles.topbar}>
        {/* Sidtitel */}
        <h1>SportStats (React)</h1>

        {/* Komponent som visar sportmenyn */}
        <SportMenu
          items={sports.data ?? []}               // Listan med sporter. Om null används tom lista.
          loading={sports.loading}                // True medan sporterna laddas.
          error={sports.err}                      // Eventuellt fel från API.
          selectedSportIdIn={selectedSportId ?? ""} // Vilken sport som är vald just nu.
          onChangeOut={(id) => {                  // Callback när användaren väljer ny sport.
            setSelectedSportId(id);               // Uppdatera vald sport.
            setSelectedLeagueId(null);            // Nollställ vald liga (eftersom sporten ändrats).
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
      showPlayoffsToggle={true}
    />

    <EventList
      items={events.data ?? []}
      loading={events.loading}
      error={events.err}
      disabled={!selectedLeagueId}
      leagueId={selectedLeagueId ?? undefined}
    />
  </div>

  {/* Höger kolumn: lag/tabell */}
  <TeamList
    items={teams.data ?? []}
    loading={teams.loading}
    error={teams.err}
    disabled={!selectedLeagueId}
    leagueId={selectedLeagueId ?? undefined}
  />
</main>
    </>
  );
}
