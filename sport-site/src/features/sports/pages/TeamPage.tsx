import { Link, useParams, useLocation } from "react-router-dom";
import { useState } from "react";
import { useEvents, useLatestLineup, usePlayers } from "../hooks/index";
import PlayerList from "../components/lists/PlayerList";
import Lineup from "../components/Lineup";
import EventList from "../components/lists/EventList";
import TeamPointsChart from "../components/TeamPointChart";
import TeamMenu from "../components/menus/TeamMenu";
import {
  getEventsForTeam,
  getLatestFinished,
  getUpcomingEvents,
  groupLineupByFormation,
} from "../filters/useEventFilters";
import type { LocState } from "../types/LocState";
import { useTeamPointsOverRounds } from "../hooks/useTeamsHooks";
import { useNavigate } from "react-router-dom";

export default function TeamPage() {
  const navigate = useNavigate();
  const { teamId: paramTeamId } = useParams();
  const loc = useLocation() as { state?: LocState };

  const teamId = loc.state?.teamId ?? paramTeamId ?? null;
  const leagueId = loc.state?.leagueId ?? null;

  const [mainTab, setMainTab] = useState<"playerStats" | "team">("playerStats");
  const [subTab, setSubTab] = useState<
    | "point"
    | "assist"
    | "scoring"
    | "booking"
    | "send-off"
    | "upcoming"
    | "team-stats"
    | "lineup"
    | "past5"
    | "points-over-time"
  >("point");

  const {
    data: lineup = [],
    formation,
    loading: lineupLoading,
    err: lineupErr,
  } = useLatestLineup(teamId ?? null, leagueId);

  const {
    data: events,
    loading: eventsLoading,
    err: eventsErr,
  } = useEvents(leagueId);

  const isStatsTab =
    mainTab === "playerStats" &&
    ["point", "assist", "scoring", "booking", "send-off"].includes(subTab);

  const playersHook = usePlayers(
    teamId ?? null,
    leagueId,
    isStatsTab ? (subTab as any) : "point"
  );

  const { data: players, loading, err } = isStatsTab
    ? playersHook
    : { data: [], loading: false, err: null };

  const { data: pointsData, loading: pointsLoading, error: pointsError } =
    useTeamPointsOverRounds(leagueId ?? "", teamId ?? "");

  const teamEvents = getEventsForTeam(events ?? [], teamId ?? "");
  const past5 = getLatestFinished(teamEvents, 5);
  const upcoming5 = getUpcomingEvents(teamEvents, 5);

  const groupedLineup = formation
    ? groupLineupByFormation(lineup, formation)
    : null;



  return (
    <div className="p-6">

      {/* 🔙 Tillbaka-knapp */}
      <div className="flex justify-start mb-8">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="
            inline-flex items-center gap-1.5
            rounded-full px-4 py-1.5 text-sm font-medium
            bg-gradient-to-r from-indigo-500 to-sky-500 text-white
            hover:opacity-90 active:scale-[0.97]
            transition-all duration-300 shadow-md
          "
        >
          ← Tillbaka
        </button>
      </div>

      <TeamMenu
        mainTab={mainTab}
        subTab={subTab}
        onMainTabChange={(tab) => {
          setMainTab(tab);
          setSubTab(tab === "playerStats" ? "point" : "upcoming");
        }}
        onSubTabChange={setSubTab}
        teamInfo={{
          logoUrl: loc.state?.logoUrl,
          teamName: loc.state?.teamName,
          sportName: loc.state?.sportName,
          leagueName: loc.state?.leagueName,
          gender: loc.state?.gender,
        }}
      />

      {mainTab === "playerStats" && (
        <PlayerList
          players={players}
          statLabel={
            ({
              point: "Poäng",
              assist: "Assist",
              scoring: "Mål",
              booking: "Gula kort",
              "send-off": "Röda kort",
            } as Record<string, string>)[subTab] ?? ""
          }
          loading={loading}
          error={err}
        />
      )}

      <>
        {subTab === "upcoming" && (
          <>
            <h3 className="text-xl font-semibold mb-3">Kommande matcher</h3>
            <EventList
              items={upcoming5}
              loading={eventsLoading}
              error={eventsErr}
              leagueId={leagueId ?? undefined}
            />
          </>
        )}

        {subTab === "past5" && (
          <>
            <h3 className="text-xl font-semibold mb-3">
              Senast 5 spelade matcher
            </h3>
            <EventList
              items={past5}
              loading={eventsLoading}
              error={eventsErr}
              leagueId={leagueId ?? undefined}
            />
          </>
        )}

        {subTab === "points-over-time" && (
          <>
            <h3 className="text-xl font-semibold mb-3">Poängutveckling</h3>
            <TeamPointsChart
              data={pointsData}
              loading={pointsLoading}
              error={pointsError}
            />
          </>
        )}

        {subTab === "lineup" && (
          <>
            <h3 className="text-xl font-semibold mb-3">Senaste startelva</h3>
            <Lineup
              loading={lineupLoading}
              error={lineupErr}
              lineup={lineup}
              groupedLineup={groupedLineup}
            />
          </>
        )}
      </>

    </div>
  );
}
