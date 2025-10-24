import { useState } from "react";
import { useLeagues, useSports, useTeams, useEvents } from "../hooks";
import SportMenu from "../components/SportMenu";
import styles from "./SportsPage.module.css";
import LeagueList from "../components/LeagueList";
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
  const [selectedSportId, setSelectedSportId] = useState<string | number | null>(10);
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
        {/* === Kolumn 1: Ligalistan === */}
        <LeagueList
          items={leagues.data ?? []}              // Listan med ligor (tom lista om null)
          loading={leagues.loading}               // True medan ligor laddas
          error={leagues.err}                     // Eventuellt fel vid hämtning
          selectedLeagueIdIn={selectedLeagueId ?? ""} // Vilken liga som är vald
          onChangeOut={(id) => {                  // När användaren klickar på en liga
            setSelectedLeagueId(id);              // Uppdatera vald liga
          }}
          disabled={!selectedSportId}             // Inaktiv tills en sport är vald
        />

        {/* === Kolumn 2: Laglistan === */}
        <TeamList
          items={teams.data ?? []}                // Listan med lag (tom lista om null)
          loading={teams.loading}                 // True medan lagen laddas
          error={teams.err}                       // Eventuellt fel vid hämtning
          disabled={!selectedLeagueId}
          leagueId={selectedLeagueId ?? undefined}            // Inaktiv tills en liga är vald
        />

        <EventList
          items={events.data ?? []}
          loading={events.loading}
          error={events.err}
          disabled={!selectedLeagueId}
          leagueId={selectedLeagueId ?? undefined}
        />

      </main>
    </>
  );
}
