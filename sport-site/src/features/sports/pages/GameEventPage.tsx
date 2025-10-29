// src/features/sports/pages/GameEventPage.tsx
import { useParams, useLocation } from "react-router-dom";
import GameEventMenu from "../components/menus/GameEventMenu";
import GameResultPicture from "../components/GameResultPicture";
import { useGameEventById } from "../hooks/index";

import type {GameEvent} from "../types/game-event"
import type { DataHook } from "../types/datahook";

export default function GameEventPage() {
  const { eventId } = useParams();
  const location = useLocation();
  const state = location.state as { leagueId?: number | string; leagueName?: string } | null;

  function parseEventId(value?: string | number | null) {
    if (value == null) return null;
    return isNaN(Number(value)) ? String(value) : Number(value);
  }

  const selectedEventId = parseEventId(eventId);
  const matchFacts: DataHook<GameEvent> = useGameEventById(selectedEventId)
  console.log("Info från events", matchFacts);


  return (
    <section className="mx-auto max-w-5xl p-4">
      <GameEventMenu />

      <GameResultPicture
        gameId={selectedEventId}
        gameEvent={matchFacts.data}
        loading={matchFacts.loading}
        error={matchFacts.err}
      />
    </section>


  );
}
