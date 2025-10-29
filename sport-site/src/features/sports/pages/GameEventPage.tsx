// src/features/sports/pages/GameEventPage.tsx
import { useState } from "react";
import { useParams, useLocation } from "react-router-dom";

import GameEventMenu from "../components/menus/GameEventMenu";
import GameResultPicture from "../components/GameResultPicture";
import GameStatistics from "../components/GameStatistics";

import { useGameEventById } from "../hooks/index";

import type { GameEvent } from "../types/game-event"
import type { singleDataHook } from "../types/single-data-hook";

export default function GameEventPage() {
  const { eventId } = useParams();
  const [activeTab, setActiveTab] = useState<"events" | "stats">("events");

  function parseEventId(value?: string | number | null) {
    if (value == null) return null;
    return isNaN(Number(value)) ? String(value) : Number(value);
  }

  const selectedEventId = parseEventId(eventId);
  const matchFacts: singleDataHook<GameEvent> = useGameEventById(selectedEventId)
  console.log("Info från events", matchFacts);


  return (
    <section className="mx-auto max-w-5xl p-4">
      <GameEventMenu activeTab={activeTab}
        onTabChange={setActiveTab} />

      {activeTab === "events" && (
        <GameResultPicture
          gameEvent={matchFacts.data}
          loading={matchFacts.loading}
          error={matchFacts.err}
        />
      )}

      {activeTab === "stats" && (
        <GameStatistics
          gameEvent={matchFacts.data}
          loading={matchFacts.loading}
          error={matchFacts.err}
        />
      )}
    </section>

  );
}
