import { useEffect, useState } from "react";
import type { League } from "../types/leagues";
import { useLeagueFilters } from "../filters/useLeagueFilters";

type Props = {
  items: League[];
  loading?: boolean;
  error?: Error | null;
  onSelect?: (leagueId: League["id"]) => void;
  selectedLeagueIdIn?: League["id"] | null;
  showPlayoffsToggle?: boolean;
};

export default function CompactLeaguePicker({
  items = [],
  loading = false,
  error = null,
  onSelect,
  selectedLeagueIdIn = null,
  showPlayoffsToggle = false,
}: Props) {
  const [showPlayoffs, setShowPlayoffs] = useState(false);
  const [showAll, setShowAll] = useState(false); // 👈 toggle för "visa alla"

  const {
    filteredItems,
    uniqueLeagues,
    availableSeasons,
    selectedMainLeague,
    selectedSeason,
    setSelectedMainLeague,
    setSelectedSeason,
  } = useLeagueFilters(items, showPlayoffs);

  // Auto-välj när endast en matchande liga finns
  useEffect(() => {
    if (filteredItems.length === 1) {
      onSelect?.(filteredItems[0].id);
    }
  }, [filteredItems, onSelect]);

  if (loading) return <p>Laddar ligor…</p>;
  if (error) return <p className="text-red-600">Fel: {error.message}</p>;
  if (!items.length) return <p>Inga ligor.</p>;

  const MAX = 8; // hur många ligor som visas initialt
  const list = showAll ? filteredItems : filteredItems.slice(0, MAX);

  return (
    <section className="p-4 border border-gray-200 rounded-2xl bg-white shadow-sm">
      <h3 className="text-lg font-semibold mb-3">Ligor och säsonger</h3>

      {/* Filterraden */}
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:flex-wrap">
        {/* Liga */}
        <div className="flex-1 min-w-[220px]">
          <label className="block text-sm font-medium mb-1">Liga</label>
          <select
            value={selectedMainLeague}
            onChange={(e) => {
              setSelectedMainLeague(e.target.value);
              setSelectedSeason("");
              setSelectedMainLeague(e.target.value);
              
            }}
            className="w-full p-2 border border-gray-300 rounded-lg"
          >
            <option value="">Alla</option>
            {uniqueLeagues.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </div>

        {/* Säsong */}
        <div className="flex-1 min-w-[220px]">
          <label className="block text-sm font-medium mb-1">Säsong</label>
          <select
            value={selectedSeason}
            onChange={(e) => {
              setSelectedSeason(e.target.value);
              setShowAll(false); // återställ
            }}
            className="w-full p-2 border border-gray-300 rounded-lg"
            disabled={availableSeasons.length === 0}
          >
            <option value="">Alla</option>
            {availableSeasons.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        {/* Checkbox – längst till höger */}
        {showPlayoffsToggle && (
          <div className="flex items-center gap-2 md:ml-auto md:mt-[2px]">
            <input
              id="slutspel"
              type="checkbox"
              checked={showPlayoffs}
              onChange={() => {
                setShowPlayoffs(!showPlayoffs);
                setSelectedSeason("");
                setShowAll(false);
              }}
              className="h-4 w-4"
            />
            <label htmlFor="slutspel" className="text-sm whitespace-nowrap">
              Visa slutspel/kval
            </label>
          </div>
        )}
      </div>

      {/* Lista med ligor */}
      {filteredItems.length > 1 && (
        <div className="mt-3">
          <p className="text-sm text-gray-600 mb-2">
            {showAll
              ? "Alla tillgängliga serier:"
              : "Flera serier matchar – välj en:"}
          </p>

          <div className="flex flex-wrap gap-2">
            {list.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => onSelect?.(l.id)}
                className={`px-3 py-1.5 rounded-lg border text-sm ${
                  l.id === selectedLeagueIdIn
                    ? "bg-indigo-600 text-white border-indigo-600"
                    : "bg-white hover:bg-gray-50 border-gray-300"
                }`}
                title={l.season ? `${l.name} (${l.season})` : l.name}
              >
                {l.name}
                {l.season ? ` (${l.season})` : ""}
              </button>
            ))}
          </div>

          {/* 👇 Visa alla / Visa färre-knapp */}
          {filteredItems.length > MAX && (
            <button
              type="button"
              className="mt-3 text-sm text-indigo-600 hover:text-indigo-800"
              onClick={() => setShowAll((v) => !v)}
            >
              {showAll
                ? "Visa färre"
                : `Visa alla (${filteredItems.length})`}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
