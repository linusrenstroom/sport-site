import { useState, useEffect } from "react";
import {
  useAllTeams,
  useLeagues,
  useSports,
  useTeams,
  useEvents,
} from "../hooks";
import SportMenu from "../components/menus/SportMenu";
import styles from "./SportsPage.module.css";
import CompactLeaguePicker from "../components/CompactLeaguePicker";
import TeamList from "../components/lists/TeamList";
import EventList from "../components/lists/EventList";
import PlayoffList from "../components/lists/PlayoffList";
import SearchBar from "../components/SearchBar";
import type { League } from "../types/leagues";
import type { Sport } from "../types/sports";
import type { Team } from "../types/teams";
import type { EventItem } from "../types/event-item";
import type { DataHook } from "../types/datahook";
import { getLatestFinished, groupPlayoffEvents } from "../filters/useEventFilters";
import { useLocation, useNavigate } from "react-router-dom";

// 🧮 Hjälpfunktion: för att välja senaste säsongen
function seasonWeight(s?: string) {
  if (!s) return -Infinity;
  const nums = s.match(/\d{4}/g)?.map(Number) ?? [];
  return nums.length ? Math.max(...nums) : -Infinity;
}

export default function SportsPage() {
  const loc = useLocation() as {
    state?: { leagueId?: string | number; sportId?: string | number };
  };

  const navigate = useNavigate();

  // === State ===
  const [selectedSportId, setSelectedSportId] = useState<string | number | null>(
    loc.state?.sportId ?? 1
  );
  const [selectedLeagueId, setSelectedLeagueId] = useState<string | number | null>(
    loc.state?.leagueId ?? null
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [showPlayoffs, setShowPlayoffs] = useState(false);

  // === Uppdatera state om man kommer tillbaka via Link ===
  useEffect(() => {
    if (loc.state?.sportId) setSelectedSportId(loc.state.sportId);
    if (loc.state?.leagueId) setSelectedLeagueId(loc.state.leagueId);
  }, [loc.state]);

  // === Hooks ===
  const sports: DataHook<Sport> = useSports();
  const leagues: DataHook<League> = useLeagues(selectedSportId);
  const teams: DataHook<Team> = useTeams(selectedLeagueId);
  const allTeams: DataHook<Team> = useAllTeams();
  const events: DataHook<EventItem> = useEvents(selectedLeagueId);

  // ✅ Förhindra att gamla data visas när ingen liga är vald
  const past3 = selectedLeagueId ? getLatestFinished(events.data ?? [], 3) : [];
  const groupedEvents = selectedLeagueId ? groupPlayoffEvents(events.data ?? []) : [];

  // === 🔍 Sökhantering ===
  const query = searchQuery.trim().toLowerCase();
  const filteredRaw = (allTeams.data ?? []).filter((team: any) => {
    if (!query) return false;
    const name = (team?.name ?? "").toLowerCase();
    return name.includes(query);
  });

  const dedupMap = new Map<string, any>();
  for (const t of filteredRaw) {
    const key = `${(t?.name ?? "").toLowerCase()}__${t?.sportName ?? ""}__${t?.gender ?? ""}`;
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

  // === 🧭 Navigering till TeamPage ===
  const handleSelectTeam = (team: any) => {
    navigate(`/teams/${team.id}`, {
      state: {
        teamId: team.id,
        teamName: team.name,
        leagueId: team.leagueId,
        leagueName: team.leagueName,
        sportName: team.sportName,
        gender: team.gender,
        logoUrl: team.logoUrl,
        sportId: selectedSportId,
      },
    });
  };

  // === Render ===
  return (
    <>
      {/* === 🔝 Toppsektion med sportval & sök === */}
      <header className={`${styles.topbar} flex items-center justify-between gap-4 relative`}>
        <SportMenu
          items={sports.data ?? []}
          loading={sports.loading}
          error={sports.err}
          selectedSportIdIn={selectedSportId ?? ""}
          onChangeOut={(id) => {
            setSelectedSportId(id);
            setSelectedLeagueId(null); // Nollställ liga vid sportbyte
            setShowPlayoffs(false); // Nollställ slutspel
          }}
        />

        {/* 🔍 Sökfält */}
        <div className="w-full max-w-xs relative">
          <SearchBar
            placeholder="Sök lag..."
            onSearch={setSearchQuery}
            results={filteredTeams.map((t: any) => ({
              id: t.id,
              name: `${t.name}${
                t.gender
                  ? ` (${
                      t.gender === "men"
                        ? "Herr"
                        : t.gender === "women"
                        ? "Dam"
                        : t.gender === "boys"
                        ? "Pojkar"
                        : t.gender === "girls"
                        ? "Flickor"
                        : "Mix"
                    })`
                  : ""
              }`,
              sportName: t.sportName,
              leagueName: t.leagueName,
              logoUrl: t.logoUrl ?? t.logos?.small ?? null,
              gender: t.gender,
              leagueId: t.leagueId,
            }))}
            onSelectResult={handleSelectTeam}
          />
        </div>
      </header>

      {/* === 🏟️ Huvudinnehåll === */}
      <main
        className={styles.layout}
        key={`layout-${selectedSportId}-${selectedLeagueId ?? "none"}`} // 🔑 Nyckel för att tvinga omrendering
      >
        {/* --- Vänster kolumn: ligor + senaste matcher --- */}
        <div
          className={styles.stack}
          key={`left-${selectedSportId}-${selectedLeagueId ?? "none"}`}
        >
          <CompactLeaguePicker
            items={leagues.data ?? []}
            loading={leagues.loading}
            error={leagues.err}
            selectedLeagueIdIn={selectedLeagueId ?? null}
            onSelect={(id) => setSelectedLeagueId(id)}
            showPlayoffs={showPlayoffs}
            onTogglePlayoffs={(val) => {
              setShowPlayoffs(val);
              setSelectedLeagueId(null);
            }}
          />

          <EventList
            items={selectedLeagueId ? past3 : []} // ❗ Visa inget om ingen liga vald
            loading={events.loading}
            error={events.err}
            disabled={!selectedLeagueId}
            leagueId={selectedLeagueId ?? undefined}
          />
        </div>

        {/* --- Höger kolumn: tabell eller slutspel --- */}
        {showPlayoffs ? (
          <PlayoffList
            key={`playoffs-${selectedSportId}-${selectedLeagueId ?? "none"}`}
            groupedItems={selectedLeagueId ? groupedEvents : []}
            loading={events.loading}
            error={events.err}
            leagueId={selectedLeagueId ?? undefined}
            disabled={events.loading || (!selectedLeagueId)}
          />
        ) : (
          <TeamList
            key={`teams-${selectedSportId}-${selectedLeagueId ?? "none"}`}
            items={selectedLeagueId ? teams.data ?? [] : []} // ❗ Visa inget om ingen liga vald
            loading={teams.loading}
            error={teams.err}
            disabled={!selectedLeagueId}
            leagueId={selectedLeagueId ?? undefined}
            sportId={selectedSportId ?? undefined}
          />
        )}
      </main>
    </>
  );
}
