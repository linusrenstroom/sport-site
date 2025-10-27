import { Link, useParams, useLocation } from "react-router-dom";
import { useState } from "react";
import { useEvents, useLatestLineup, usePlayers } from "../hooks";
import PlayerList from "../components/lists/PlayerList";
import Lineup from "../components/Lineup";
import {
  getEventsForTeam,
  getLatestFinished,
  getUpcomingEvents,
  groupLineupByFormation,
} from "../filters/useEventFilters";
import EventList from "../components/lists/EventList";

type LocState = {
  teamId?: string | number;
  teamName?: string;
  
  leagueId?: string | number
   sportId?: string | number;
  ;
  leagueName?: string;
  sportName?: string;
  gender?: string;
  logoUrl?: string | null;
};

export default function TeamPage() {
  const { teamId: paramTeamId } = useParams();
  const loc = useLocation() as { state?: LocState };

  // 👇 Prioritera state från navigation, fallback till URL-param
  const teamId = loc.state?.teamId ?? paramTeamId ?? null;
  const leagueId = loc.state?.leagueId ?? null;

  
  const [mainTab, setMainTab] = useState<"playerStats" | "team">("playerStats");

  
  const [subTab, setSubTab] = useState<
    "point" | "assist" | "scoring" | "booking" | "send-off" |
    "upcoming" | "team-stats" | "lineup" |"past5"
  >("point");

  // 🔹 Hooks
  const { data: lineup = [], formation, loading: lineupLoading, err: lineupErr } =
    useLatestLineup(teamId ?? null, leagueId);
  const { data: events, loading: eventsLoading, err: eventsErr } = useEvents(leagueId);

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

  // 🔹 Eventlogik
  const teamEvents = getEventsForTeam(events ?? [], teamId ?? "");
  const past5 = getLatestFinished(teamEvents, 5);
  const upcoming5 = getUpcomingEvents(teamEvents, 5);
console.log("kommande matcher",upcoming5);
  // 🔹 Formation
  const groupedLineup = formation
    ? groupLineupByFormation(lineup, formation)
    : null;

  const statTabs = [
    { label: "Poäng", value: "point" },
    { label: "Assist", value: "assist" },
    { label: "Mål", value: "scoring" },
    { label: "Gula kort", value: "booking" },
    { label: "Röda kort", value: "send-off" },
  ];

  const teamTabs = [
    { label: "Kommande matcher", value: "upcoming" },
    { label: "Senast spelade matcher", value: "past5" },
    { label: "Truppstatistik", value: "team-stats" },
    { label: "Senaste startelva", value: "lineup" },
  ];

  return (
    <div className="p-6">
      {/* 🔙 Tillbaka */}
      <div className="mb-6">
        <Link
         to="/"
  state={{ leagueId: loc.state?.leagueId,
    sportId: loc.state?.sportId,
   }}  
  className="text-indigo-600 hover:text-indigo-800 font-medium transition-colors"
>
  ← Tillbaka
        </Link>
      </div>

      {/* === Titel + logga === */}
      <div className="flex items-center gap-3 mb-6">
        {loc.state?.logoUrl && (
          <img
            src={loc.state.logoUrl}
            alt=""
            className="w-10 h-10 object-contain rounded"
          />
        )}
        <div>
          {/* 🏷 Lagets namn */}
      <h2 className="text-2xl font-bold text-gray-800">
            {loc.state?.teamName ?? "Lag"}
          </h2>
          <p className="text-sm text-gray-500">
            {loc.state?.sportName} • {loc.state?.leagueName}
            {loc.state?.gender
              ? ` • ${
                  loc.state.gender === "men"
                    ? "Herr"
                    : loc.state.gender === "women"
                    ? "Dam"
                    : loc.state.gender === "mixed"
                    ? "Mix"
                    : loc.state.gender
                }`
              : ""}
          </p>
        </div>
      </div>

      {/* === 🧭 Flikar === för statistiktyp */}
      <div className="flex gap-3 mb-5">
        {tabs.map((tab) => (
      {/* 🏷 Lagnamn */}
      <h2 className="text-2xl font-bold text-gray-800 mb-4">
        {loc.state?.teamName ?? "Lag"}
      </h2>

      {/* 🧭 HUVUDFLIKAR */}
      <div className="sticky top-0 z-20 bg-white pb-2 border-b border-gray-200 mb-6">
        <div className="flex gap-3">
          {[
            { label: "Spelarstatistik", value: "playerStats" },
            { label: "Truppinformation", value: "team" },
          ].map((tab) => (
            <button
              key={tab.value}
              onClick={() => {
                setMainTab(tab.value as typeof mainTab);
                setSubTab(tab.value === "playertats" ? "point" : "upcoming");
              }}
              className={`relative px-5 py-2 rounded-md text-sm font-semibold transition-colors duration-200
                ${
                  mainTab === tab.value
                    ? "text-indigo-600"
                    : "text-gray-500 hover:text-indigo-500"
                }`}
            >
              {tab.label}
              {mainTab === tab.value && (
                <span className="absolute bottom-0 left-0 w-full h-[2px] bg-indigo-600 rounded-t-md transition-all duration-300" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* 🔹 UNDERFLIKAR */}
      <div className="flex gap-2 mb-5">
        {(mainTab === "playerStats" ? statTabs : teamTabs).map((tab) => (
          <button
            key={tab.value}
            onClick={() => setSubTab(tab.value as typeof subTab)}
            className={`relative px-4 py-1.5 rounded-md text-sm font-medium transition-all duration-200
              ${
                subTab === tab.value
                  ? "text-indigo-600 bg-indigo-50 shadow-sm"
                  : "text-gray-600 hover:text-indigo-500 hover:bg-gray-50"
              }`}
          >
            {tab.label}
            {subTab === tab.value && (
              <span className="absolute bottom-0 left-0 w-full h-[2px] bg-indigo-600 rounded-t-md" />
            )}
          </button>
        ))}
      </div>

      {/* === INNEHÅLL === */}
      {mainTab === "playerStats" && (
        <PlayerList
          players={players}
          statLabel={statTabs.find((t) => t.value === subTab)?.label ?? ""}
          loading={loading}
          error={err}
        />
      )}

      {mainTab === "team" && (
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
              <h3 className="text-xl font-semibold mb-3">Senast 5 spelade matcher</h3>
              <EventList
                items={past5}
                loading={eventsLoading}
                error={eventsErr}
                leagueId={leagueId ?? undefined}
              />
            </>
          )}

          {subTab === "team-stats" && (
            <>
              <h3 className="text-xl font-semibold mb-3">Truppstatistik</h3>
              <EventList
              
                items={upcoming5}
                loading={eventsLoading}
                error={eventsErr}
                leagueId={leagueId ?? undefined}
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
      )}
    </div>
  );
}
