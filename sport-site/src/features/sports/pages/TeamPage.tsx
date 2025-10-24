import { Link, useParams, useLocation } from "react-router-dom";
import { useState } from "react";
import { useEvents, usePlayers } from "../hooks";
import PlayerList from "../components/PlayerList";
import { getEventsForTeam, getLatestFinished, getUpcomingEvents } from "../filters/useEventFilters";
import EventList from "../components/EventList";

type LocState = { teamName?: string; leagueId?: string | number };

export default function TeamPage() {
  const { teamId } = useParams();
  const loc = useLocation() as { state?: LocState };
  const leagueId = loc.state?.leagueId ?? null;
  console.log(teamId);

  const [statType, setStatType] = useState<
    "point" | "assist" | "scoring" | "booking" | "send-off"
  >("point");

  const { data: players, loading, err } = usePlayers(
    teamId ?? null,
    leagueId,
    statType
  );

  //Hämtar här alla matcher i ligan för att sedan visa för specifikt lag
  const {data: events, loading: eventsLoading, err: eventsErr} = useEvents(leagueId);


  //Filtrering för att visa lagets matcher
  const teamEvents = getEventsForTeam(events ?? [], teamId ?? "");
console.log("Matcher spelade för laget",teamEvents)
  const past5 = getLatestFinished(teamEvents, 5);
  console.log("Senaste 5", past5);

  const upcoming5 = getUpcomingEvents(teamEvents, 5);
  console.log("Kommande 5", upcoming5);
  console.log("Alla events:", events.map(ev => ev.id));



  const tabs = [
    { label: "Poäng", value: "point" },
    { label: "Assist", value: "assist" },
    { label: "Mål", value: "scoring" },
    { label: "Gula kort", value: "booking" },
    { label: "Röda kort", value: "send-off" },
  ];

  return (
    <div className="p-6">
      <p className="mb-4">
        <Link to="/" className="text-indigo-600 hover:text-indigo-800 transition-colors">
          ← Tillbaka
        </Link>
      </p>

      <h2 className="text-2xl font-bold text-gray-800 mb-6">
        {loc.state?.teamName ?? "Lag"}
      </h2>

      {/* Flikar */}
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

      <PlayerList
        players={players}
        statLabel={tabs.find((t) => t.value === statType)?.label ?? ""}
        loading={loading}
        error={err}
      />

      <section className= "mt-10">
        <h3 className = "text-xl font-bold mb-3">Senaste 5 matcher</h3>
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
