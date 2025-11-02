import { useState, useEffect, useMemo } from "react";

//hooks
import {
  useFilteredTeams,
  useLeagues,
  useSports,
  useTeams,
  useEvents,
} from "../hooks/index";

//Barn komponenter
import SportMenu from "../components/menus/SportMenu";
import CompactLeaguePicker from "../components/CompactLeaguePicker";
import TeamList from "../components/lists/TeamList";
import EventList from "../components/lists/EventList";
import PlayoffList from "../components/lists/PlayoffList";
import SearchBar from "../components/SearchBar";

//typer
import type { League } from "../types/leagues";
import type { Sport } from "../types/sports";
import type { Team } from "../types/teams";
import type { EventItem } from "../types/event-item";
import type { DataHook } from "../types/datahook";

//filter
import type { GenderFilter } from "../types/genderFilter";
import { getLatestFinished, groupPlayoffEvents } from "../filters/useEventFilters";

//navigation
import { useLocation, useNavigate } from "react-router-dom";

const PAGE_STATE_KEY = "sports/SportsPageState";

type PersistedState = {
  selectedSportId: string | number | null;
  selectedLeagueId: string | number | null;
  gender: GenderFilter;
  showPlayoffs: boolean;
  searchQuery: string;
};



export default function SportsPage() {
  const loc = useLocation() as {
    state?: { leagueId?: string | number; sportId?: string | number };
  };
  const initial = useMemo<PersistedState>(() => {
    if (typeof window === "undefined") {
      return {
        selectedSportId: loc.state?.sportId ?? null,
        selectedLeagueId: loc.state?.leagueId ?? null,
        gender: "all",
        showPlayoffs: false,
        searchQuery: "",
      };
    }
    
    
    try {
      const raw = sessionStorage.getItem(PAGE_STATE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as PersistedState;
        return {
          selectedSportId: loc.state?.sportId ?? parsed.selectedSportId ?? null,
          selectedLeagueId: loc.state?.leagueId ?? parsed.selectedLeagueId ?? null,
          gender: parsed.gender ?? "all",
          showPlayoffs: parsed.showPlayoffs ?? false,
          searchQuery: parsed.searchQuery ?? "",
        };
      }
    } catch {
      // ignore
    }
    return {
      selectedSportId: loc.state?.sportId ?? null,
      selectedLeagueId: loc.state?.leagueId ?? null,
      gender: "all",
      showPlayoffs: false,
      searchQuery: "",
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // bara vid första rendern

  //Navigation
  const navigate = useNavigate();

  //State
  const [selectedSportId, setSelectedSportId] = useState<string | number | null>(
    initial.selectedSportId
  );
  const [selectedLeagueId, setSelectedLeagueId] = useState<string | number | null>(
    initial.selectedLeagueId
  );
  const [searchQuery, setSearchQuery] = useState(initial.searchQuery);
  const [showPlayoffs, setShowPlayoffs] = useState(initial.showPlayoffs);
  const [gender, setGender] = useState<GenderFilter>(initial.gender);

  //Hooks
  const sports: DataHook<Sport> = useSports();
  const leagues: DataHook<League> = useLeagues(selectedSportId);
  const teams: DataHook<Team> = useTeams(selectedLeagueId);
  const events: DataHook<EventItem> = useEvents(selectedLeagueId);

  const { filteredTeams} =
    useFilteredTeams(searchQuery);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const toSave: PersistedState = {
      selectedSportId,
      selectedLeagueId,
      gender,
      showPlayoffs,
      searchQuery,
    };
    try {
      sessionStorage.setItem(PAGE_STATE_KEY, JSON.stringify(toSave));
    } catch {
    }
  }, [selectedSportId, selectedLeagueId, gender, showPlayoffs, searchQuery]);

  //Visa 3 senaste
  const past3 = useMemo(
    () => (selectedLeagueId ? getLatestFinished(events.data ?? [], 3) : []),
    [events.data, selectedLeagueId]
  );
  const groupedEvents = useMemo(
    () => (selectedLeagueId ? groupPlayoffEvents(events.data ?? []) : []),
    [events.data, selectedLeagueId]
  );

  //Navigering till TeamPage
  const handleSelectTeam = (team: any) => {
  navigate(`/teams/${team.id}`, { 
    state: {
      teamId: team.id,
      teamName: team.name.replace(/\s*\([^)]*\)\s*/g, "").trim(),
      leagueId: team.leagueId,
      leagueName: team.leagueName,
      sportName: team.sportName,
      gender: team.gender,
      logoUrl: team.logoUrl,
    },
  });
};

  return (
    <>
      <header className="flex items-center justify-between gap-4 p-3 md:p-4 bg-gray-100 dark:bg-gray-800 relative">
        <SportMenu
          items={sports.data ?? []}
          loading={sports.loading}
          error={sports.err}
          selectedSportIdIn={selectedSportId ?? ""}
          onChangeOut={(id) => {
            console.log("Sport vald:", id);
            setSelectedSportId(id);
            setSelectedLeagueId(null)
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
              name: `${t.name}${t.gender
                ? ` (${t.gender === "men"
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

      <main className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 items-start">
        <div className="flex flex-col gap-4">
          <CompactLeaguePicker
            items={leagues.data ?? []}
            loading={leagues.loading}
            error={leagues.err}
            selectedLeagueIdIn={selectedLeagueId ?? null}
            onSelect={(id) => {
              console.log("Liga vald:", id);
              setSelectedLeagueId(id)
            }}
            showPlayoffs={showPlayoffs}
            onTogglePlayoffs={(val) => {
              setShowPlayoffs(val);
              const validLeagueIds = (leagues.data ?? []).map((l) => l.id);
              setSelectedLeagueId((prev) =>
                prev && validLeagueIds.includes(prev) ? prev : null
              );
            }}
            gender={gender}
            onChangeGender={(g) => {
              setGender(g);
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

        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-4">
          {showPlayoffs ? (
            <PlayoffList
              groupedItems={selectedLeagueId ? groupedEvents : []}
              loading={events.loading}
              error={events.err}
              leagueId={selectedLeagueId ?? undefined}
              disabled={events.loading}
            />
          ) : (
            <TeamList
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
