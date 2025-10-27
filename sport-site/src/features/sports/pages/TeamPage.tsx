import { Link, useParams, useLocation } from "react-router-dom";
import { useState } from "react";
import { useEvents, useLatestLineup, usePlayers } from "../hooks";
import PlayerList from "../components/PlayerList";
import Lineup from "../components/Lineup";
import {
  getEventsForTeam,
  getLatestFinished,
  getUpcomingEvents,
  groupLineupByFormation,
} from "../filters/useEventFilters";
import EventList from "../components/EventList";

type LocState = {
  teamId?: string | number;
  teamName?: string;
  leagueId?: string | number;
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

  console.log("✅ teamId:", teamId);

  // 🔹 Hämta lineup (inkl formation)
  const {
    data: lineup = [],
    formation,
    loading: lineupLoading,
    err: lineupErr,
  } = useLatestLineup(teamId ?? null, leagueId);

  console.log("🎯 Senaste lineup:", lineup);
  console.log("📐 Formation:", formation);

  // 🔹 Statistiktyp för spelare
  const [statType, setStatType] = useState<
    "point" | "assist" | "scoring" | "booking" | "send-off"
  >("point");

  // 🔹 Spelarstatistik
  const { data: players, loading, err } = usePlayers(
    teamId ?? null,
    leagueId,
    statType
  );

  // 🔹 Matcher i ligan
  const {
    data: events,
    loading: eventsLoading,
    err: eventsErr,
  } = useEvents(leagueId);

  // 🔹 Filtrera matcher för detta lag
  const teamEvents = getEventsForTeam(events ?? [], teamId ?? "");
  const past5 = getLatestFinished(teamEvents, 5);
  const upcoming5 = getUpcomingEvents(teamEvents, 5);

  // 🔹 Om formation finns, gruppera lineup
  let groupedLineup: {
    formation: string;
    grouped: { label: string; players: any[] }[];
  } | null = null;

  if (formation) {
    groupedLineup = groupLineupByFormation(lineup, formation);
    console.log("📊 Grupperad formation:", groupedLineup);
  }

  const tabs = [
    { label: "Poäng", value: "point" },
    { label: "Assist", value: "assist" },
    { label: "Mål", value: "scoring" },
    { label: "Gula kort", value: "booking" },
    { label: "Röda kort", value: "send-off" },
  ];

  return (
    <div className="p-6">
      {/* 🔙 Tillbaka */}
      <p className="mb-4">
        <Link
         
          to="/"
         
          className="text-indigo-600 hover:text-indigo-800 transition-colors"
        
        >
          ← Tillbaka
        </Link>
      </p>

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
          <button
            key={tab.value}
            onClick={() => setStatType(tab.value as typeof statType)}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition ${
              statType === tab.value
                ? "bg-indigo-600 text-white shadow-md"
                : "bg-gray-100 hover:bg-gray-200 text-gray-700"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Spelare med statistik */}
      <PlayerList
        players={players}
        statLabel={tabs.find((t) => t.value === statType)?.label ?? ""}
        loading={loading}
        error={err}
      />

      {/*Senaste startelva för ett lag */}
      <h3 className="text-lg font-semibold mt-8 mb-3">Senaste startelva</h3>
      <Lineup
        loading={lineupLoading}
        error={lineupErr}
        lineup={lineup}
        groupedLineup={groupedLineup}
      />

      {/* Här visas de 5 senaste matcherna för ett lag och 5 kommande i sectionen under */}
      <section className="mt-10">
        <h3 className="text-xl font-bold mb-3">Senaste 5 matcher</h3>
        <EventList
          items={past5}
          loading={eventsLoading}
          error={eventsErr}
          leagueId={leagueId ?? undefined}
        />
      </section>

      <section className="mt-10">
        <h3 className="text-xl font-bold mb-3">Kommande 5 matcher</h3>
        <EventList
          items={upcoming5}
          loading={eventsLoading}
          error={eventsErr}
          leagueId={leagueId ?? undefined}
        />
      </section>
    </div>
  );
}
