// src/features/sports/pages/SportsPage.tsx
import { useState, useEffect } from "react";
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
import TeamList from "../components/lists/TeamList";
import EventList from "../components/lists/EventList";
import PlayoffList from "../components/lists/PlayoffList";
import type { League } from "../types/leagues";
import type { Sport } from "../types/sports";
import type { Team } from "../types/teams";
import type { EventItem } from "../types/event-item";
import type { DataHook } from "../types/datahook";
import { getLatestFinished } from "../filters/useEventFilters";
import { useLocation } from "react-router-dom";
import { groupPlayoffEvents } from "../filters/useEventFilters";


// === Huvudkomponenten för sidan ===
import SearchBar from "../components/SearchBar";
import { useNavigate } from "react-router-dom";

function seasonWeight(s?: string) {
  if (!s) return -Infinity;
  const nums = s.match(/\d{4}/g)?.map(Number) ?? [];
  return nums.length ? Math.max(...nums) : -Infinity;
}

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
  const [selectedSportId, setSelectedSportId] = useState<string | number | null>(1);
  const [selectedLeagueId, setSelectedLeagueId] = useState<string | number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const navigate = useNavigate();

  const sports = useSports();
  const leagues = useLeagues(selectedSportId);
  const teams = useTeams(selectedLeagueId);
  const allTeams = useAllTeams();
  const events = useEvents(selectedLeagueId);

  const query = searchQuery.trim().toLowerCase();

  // 🔍 Filtrering av lag i alla sporter
  const filteredRaw = (allTeams.data ?? []).filter((team: any) => {
    if (!query) return false;
    const name = (team?.name ?? "").toLowerCase();
    return name.includes(query);
  });

  // 🧠 Deduplicera på namn + sport + kön, ta senaste säsong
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

  // 🧭 Navigering till lagets sida (ny förbättrad version)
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
      },
    });
  };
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

        {/* 🔍 Search */}
        <div className="w-full max-w-xs relative">
          <SearchBar
            placeholder="Sök lag..."
            onSearch={setSearchQuery}
            results={filteredTeams.map((t: any) => ({
              id: t.id,
              name: `${t.name}${
                t.gender
                  ? ` (${t.gender === "men"
                      ? "Herr"
                      : t.gender === "women"
                      ? "Dam"
                      : t.gender === "boys"
                      ? "Pojkar"
                      : t.gender === "girls"
                      ? "Flickor"
                      : "Mix"})`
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
