// src/features/sports/pages/GameEventPage.tsx
import { useState } from "react";
import { useParams } from "react-router-dom";

import GameEventMenu from "../components/menus/GameEventMenu";
import GameResultPicture from "../components/GameEventList";
import GameStatistics from "../components/GameStatistics";

import { useGameEventById } from "../hooks/index";

import type { GameEvent } from "../types/game-event";
import type { singleDataHook } from "../types/single-data-hook";
import { useNavigate } from "react-router-dom";

export default function GameEventPage() {
  const navigate = useNavigate();

  const { eventId } = useParams();
  const [activeTab, setActiveTab] = useState<"events" | "stats">("events");

  function parseEventId(value?: string | number | null) {
    if (value == null) return null;
    return isNaN(Number(value)) ? String(value) : Number(value);
  }

  const selectedEventId = parseEventId(eventId);
  const matchFacts: singleDataHook<GameEvent> = useGameEventById(selectedEventId);
  console.log("📊 Info från events:", matchFacts);

  return (

    <section

      className="
        mx-auto max-w-6xl px-6 py-10
        bg-white/70 dark:bg-[#0F172A]/70
        backdrop-blur-xl border border-gray-200 dark:border-gray-800
        shadow-lg rounded-3xl transition-all duration-300
      "
    >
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
      {/* === Header / Tabs === */}
      <div
        className="
          mb-8 pb-4 border-b border-gray-200 dark:border-gray-700
          flex flex-col sm:flex-row sm:items-center sm:justify-between
        "
      >
        <h1
          className="
            text-3xl sm:text-4xl font-extrabold tracking-tight
            bg-gradient-to-r from-indigo-500 via-sky-500 to-emerald-500
            bg-clip-text text-transparent
            mb-4 sm:mb-0
          "
        >
          Matchfakta
        </h1>

        <GameEventMenu activeTab={activeTab} onTabChange={setActiveTab} />
      </div>

      {/* === Main Content === */}
      <div
        className="
          rounded-2xl p-6 sm:p-8
          bg-gray-50/70 dark:bg-gray-900/60
          border border-gray-200 dark:border-gray-800
          shadow-inner transition-all duration-300
        "
      >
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
      </div>
    </section>
  );
}
