import { useState } from "react";
import { useLeagues, useSports, useTeams } from "../hooks";
import SportMenu from "../components/SportMenu";
import styles from "./SportsPage.module.css";

// Typdefinitioner (du kan flytta dessa till en gemensam `types.ts` senare)
type Sport = {
  id: string | number;
  name: string;
};

type League = {
  id: string | number;
  name: string;
  season?: string;
};

type Team = {
  id: string | number;
  name: string;
};

// Förväntad form på data från hooks
type DataHook<T> = {
  data: T[] | null;
  loading: boolean;
  err: Error | null;
};

export default function SportsPage() {
  // Sport och liga states
  const [selectedSportId, setSelectedSportId] = useState<string | number | null>(null);
  const [selectedLeagueId, setSelectedLeagueId] = useState<string | number | null>(null);

  // Hooks för hämtning av data
  const sports: DataHook<Sport> = useSports();
  const leagues: DataHook<League> = useLeagues(selectedSportId);
  const teams: DataHook<Team> = useTeams(selectedLeagueId);

  return (
    <>
      <header className={styles.topbar}>
        <h1>SportStats (React)</h1>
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
      </main>
    </>
  );
}
