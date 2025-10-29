import { useState, useEffect } from "react";
import {
  useFilteredTeams,
  useLeagues,
  useSports,
  useTeams,
  useEvents,
} from "../hooks/index";
import SportMenu from "../components/menus/SportMenu";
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
import type { GenderFilter } from "../types/genderFilter";
import { getLatestFinished, groupPlayoffEvents } from "../filters/useEventFilters";
import { useLocation, useNavigate } from "react-router-dom";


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

  const [gender, setGender] = useState<GenderFilter>("all");
  // === Uppdatera state om man kommer tillbaka via Link ===
  useEffect(() => {
    if (loc.state?.sportId) setSelectedSportId(loc.state.sportId);
    if (loc.state?.leagueId) setSelectedLeagueId(loc.state.leagueId);
  }, [loc.state]);

  // === Hooks ===
  const sports: DataHook<Sport> = useSports();
  const leagues: DataHook<League> = useLeagues(selectedSportId);
  const teams: DataHook<Team> = useTeams(selectedLeagueId);
  const events: DataHook<EventItem> = useEvents(selectedLeagueId);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { filteredTeams, loading: searchLoading, err: searchErr } =
    useFilteredTeams(searchQuery);

  // ✅ Förhindra att gamla data visas när ingen liga är vald
  const past3 = selectedLeagueId ? getLatestFinished(events.data ?? [], 3) : [];
  const groupedEvents = selectedLeagueId ? groupPlayoffEvents(events.data ?? []) : [];

  // === 🧭 Navigering till TeamPage ===
  const handleSelectTeam = (team: any) => {
    const cleanName = (team.name ?? "").replace(
    /\s*\((Herr|Dam|Pojkar|Flickor|Mix)\)\s*$/i,
    ""
  );
    navigate(`/teams/${team.id}`, {
      state: {
        teamId: team.id,
        teamName: cleanName,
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
      <header className="flex items-center justify-between gap-4 p-3 md:p-4 bg-gray-100 dark:bg-gray-800 relative">
        <SportMenu
          items={sports.data ?? []}
          loading={sports.loading}
          error={sports.err}
          selectedSportIdIn={selectedSportId ?? ""}
          onChangeOut={(id) => {
            setSelectedSportId(id);
            setSelectedLeagueId(null);
            setShowPlayoffs(false);
          }}
        />

        {/* 🔍 Sökfält */}
        <div className="w-full max-w-xs relative">
          <SearchBar
  placeholder="Sök lag..."
  onSearch={setSearchQuery}
  results={(filteredTeams ?? []).map((t: any) => ({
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
        className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 items-start"
        key={`layout-${selectedSportId}-${selectedLeagueId ?? "none"}`}
      >
        {/* --- Vänster kolumn: ligor + senaste matcher --- */}
        <div
          className="flex flex-col gap-4"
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

             // 👇 NYTT: koppla könsknappen
            gender={gender}
            onChangeGender={(g) => {
              setGender(g);
              // rensa nuvarande ligaval så dropdowns uppdateras snyggt
              setSelectedLeagueId(null);
            }}
          />

          <EventList
            items={selectedLeagueId ? past3 : []}
            loading={events.loading}
            error={events.err}
            disabled={!selectedLeagueId}
            leagueId={selectedLeagueId ?? undefined}
          />
        </div>

        {/* --- Höger kolumn: tabell eller slutspel --- */}
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-4">
          {showPlayoffs ? (
            <PlayoffList
              key={`playoffs-${selectedSportId}-${selectedLeagueId ?? "none"}`}
              groupedItems={selectedLeagueId ? groupedEvents : []}
              loading={events.loading}
              error={events.err}
              leagueId={selectedLeagueId ?? undefined}
              disabled={events.loading || !selectedLeagueId}
            />
          ) : (
            <TeamList
              key={`teams-${selectedSportId}-${selectedLeagueId ?? "none"}`}
              items={selectedLeagueId ? teams.data ?? [] : []}
              loading={teams.loading}
              error={teams.err}
              disabled={!selectedLeagueId}
              leagueId={selectedLeagueId ?? undefined}
              sportId={selectedSportId ?? undefined}
            />
          )}
        </div>
      </main>
    </>
  );
}
