import { useState } from "react";
import {
  useAllTeams,
  useLeagues,
  useSports,
  useTeams,
  useEvents,
} from "../hooks";
import SportMenu from "../components/SportMenu";
import styles from "./SportsPage.module.css";
import CompactLeaguePicker from "../components/CompactLeaguePicker";
import TeamList from "../components/TeamList";
import EventList from "../components/EventList";
import SearchBar from "../components/SearchBar";
import { useNavigate } from "react-router-dom";

// Hjälpfunktion: vikta säsong ("2025/2026" -> 2026)
function seasonWeight(s?: string) {
  if (!s) return -Infinity;
  const nums = s.match(/\d{4}/g)?.map(Number) ?? [];
  return nums.length ? Math.max(...nums) : -Infinity;
}

export default function SportsPage() {
  // === State ===
  const [selectedSportId, setSelectedSportId] = useState<string | number | null>(1);
  const [selectedLeagueId, setSelectedLeagueId] = useState<string | number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const navigate = useNavigate();

  // === Hooks ===
  const sports = useSports();
  const leagues = useLeagues(selectedSportId);
  const teams = useTeams(selectedLeagueId);
  const allTeams = useAllTeams(); // global lista av alla lag
  const events = useEvents(selectedLeagueId);

  // === Söklogik (påverkar bara dropdownen, inte tabellen) ===
  const query = searchQuery.trim().toLowerCase();

  // 1) filtrera globalt på namn
  const filteredRaw = (allTeams.data ?? []).filter((team: any) => {
    if (!query) return false;
    const name = (team?.name ?? "").toLowerCase();
    return name.includes(query);
  });

  // 2) deduplicera per (namn + sport), behåll posten med senaste säsong
  const dedupMap = new Map<string, any>();
  for (const t of filteredRaw) {
    const key = `${(t?.name ?? "").toLowerCase()}__${t?.sportName ?? ""}`;
    const prev = dedupMap.get(key);
    if (!prev) {
      dedupMap.set(key, t);
    } else {
      const wPrev = seasonWeight(prev?.seasonName);
      const wCurr = seasonWeight(t?.seasonName);
      if (wCurr > wPrev) dedupMap.set(key, t);
    }
  }
  const filteredTeams = Array.from(dedupMap.values());

  // Klick på lag i dropdownen
  const handleSelectTeam = (team: any) => {
    navigate(`/teams/${team.id}`, {
      state: {
        teamName: team.name,
        leagueName: team.leagueName,
        sportName: team.sportName,
        leagueId: team.leagueId,
      },
    });
  };

  return (
    <>
      {/* === Sidhuvudet === */}
      <header className={`${styles.topbar} flex items-center justify-between gap-4 relative`}>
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

        {/* Sökfält med dropdown-resultat (tabellen påverkas ej) */}
        <div className="w-full max-w-xs relative">
          <SearchBar
            placeholder="Sök lag..."
            onSearch={setSearchQuery}
            results={filteredTeams.map((t: any) => ({
              id: t.id,
              name: t.name,
              sportName: t.sportName,
              leagueName: t.leagueName,
              logoUrl: t.logoUrl ?? t.logos?.small ?? null, // ⬅️ logga till dropdownen
            }))}
            onSelectResult={handleSelectTeam}
          />
        </div>
      </header>

      {/* === Huvudinnehållet === */}
      <main className={styles.layout}>
        {/* Vänster kolumn: alltid synlig */}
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

        {/* Höger kolumn: tabellen – alltid visar vald ligas lag (opåverkad av sök) */}
        <div className={styles.stack}>
          <TeamList
            items={teams.data ?? []}
            loading={teams.loading}
            error={teams.err}
            disabled={!selectedLeagueId}
            leagueId={selectedLeagueId ?? undefined}
          />
        </div>
      </main>
    </>
  );
}
