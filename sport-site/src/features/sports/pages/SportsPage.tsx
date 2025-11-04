import { useState, useEffect, useMemo } from "react";
import {
  useLeagues,
  useSports,
  useTeams,
  useEvents,
} from "../hooks/index";

import SportMenu from "../components/menus/SportMenu";
import LeagueSelector from "../components/widgets/LeagueSelector";
import TeamList from "../components/lists/TeamList";
import EventList from "../components/lists/EventList";
import PlayoffList from "../components/lists/PlayoffList";

import type { League } from "../types/leagues";
import type { Sport } from "../types/sports";
import type { Team } from "../types/teams";
import type { EventItem } from "../types/event-item";
import type { DataHook } from "../types/datahook";
import type { GenderFilter } from "../types/genderFilter";

import { getLatestFinished, groupPlayoffEvents } from "../filters/useEventFilters";
import { useLocation } from "react-router-dom";

const PAGE_STATE_KEY = "sports/SportsPageState";

type PersistedState = {
  selectedSportId: string | number | null;
  selectedLeagueId: string | number | null;
  gender: GenderFilter;
  showPlayoffs: boolean;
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
        };
      }
    } catch { }

    return {
      selectedSportId: loc.state?.sportId ?? null,
      selectedLeagueId: loc.state?.leagueId ?? null,
      gender: "all",
      showPlayoffs: false,
    };
  }, []);

  const [selectedSportId, setSelectedSportId] = useState<string | number | null>(
    initial.selectedSportId
  );
  const [selectedLeagueId, setSelectedLeagueId] = useState<string | number | null>(
    initial.selectedLeagueId
  );
  const [showPlayoffs, setShowPlayoffs] = useState(initial.showPlayoffs);
  const [gender, setGender] = useState<GenderFilter>(initial.gender);

  const sports: DataHook<Sport> = useSports();
  const leagues: DataHook<League> = useLeagues(selectedSportId);
  const teams: DataHook<Team> = useTeams(selectedLeagueId);
  const events: DataHook<EventItem> = useEvents(selectedLeagueId);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const toSave: PersistedState = {
      selectedSportId,
      selectedLeagueId,
      gender,
      showPlayoffs,
    };
    try {
      sessionStorage.setItem(PAGE_STATE_KEY, JSON.stringify(toSave));
    } catch { }
  }, [selectedSportId, selectedLeagueId, gender, showPlayoffs]);

  const past3 = useMemo(
    () => (selectedLeagueId ? getLatestFinished(events.data ?? [], 3) : []),
    [events.data, selectedLeagueId]
  );

  const groupedEvents = useMemo(
    () => (selectedLeagueId ? groupPlayoffEvents(events.data ?? []) : []),
    [events.data, selectedLeagueId]
  );
  return (
    <main className="pt-24 p-4 flex flex-col gap-6">
      {/* SportMenu – täcker hela bredden */}
      <div className="w-full">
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
      </div>

      {/* Resten i en flexrad */}
      <div className="flex flex-col md:flex-row gap-4 items-start w-full">
        {/* Vänstra sidan */}
        <div className="flex-1 flex flex-col gap-4">
          <LeagueSelector
            items={leagues.data ?? []}
            loading={leagues.loading}
            error={leagues.err}
            selectedLeagueIdIn={selectedLeagueId ?? null}
            onSelect={(id) => setSelectedLeagueId(id)}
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

        {/* Högra sidan */}
        <div className="flex-1 flex flex-col gap-4">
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
      </div>
    </main>
  );

}
