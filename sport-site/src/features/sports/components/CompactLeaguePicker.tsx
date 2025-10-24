// src/features/sports/components/CompactLeaguePicker.tsx
import { useEffect, useMemo, useState } from "react";
import type { League } from "../types/leagues";
import { useLeagueFilters } from "../filters/useLeagueFilters";

type Props = {
  items: League[];
  loading?: boolean;
  error?: Error | null;
  onSelect?: (leagueId: League["id"]) => void;
  selectedLeagueIdIn?: League["id"] | null;
  showPlayoffsToggle?: boolean;
  /** Hur många snabbval visas innan "Visa alla" */
  maxVisible?: number; // default 3 (som du hade)
};

export default function CompactLeaguePicker({
  items = [],
  loading = false,
  error = null,
  onSelect,
  selectedLeagueIdIn = null,
  showPlayoffsToggle = false,
  maxVisible = 3,
}: Props) {
  const [showPlayoffs, setShowPlayoffs] = useState(false);
  const [showAll, setShowAll] = useState(false);

  const {
    filteredItems,
    uniqueLeagues,
    availableSeasons,
    selectedMainLeague,
    selectedSeason,
    setSelectedMainLeague,
    setSelectedSeason,
  } = useLeagueFilters(items, showPlayoffs);

  // Autovälj när endast en matchande liga finns
  useEffect(() => {
    if (filteredItems.length === 1) onSelect?.(filteredItems[0].id);
  }, [filteredItems, onSelect]);

  // Deriverad lista baserat på showAll
  const visibleList = useMemo(
    () => (showAll ? filteredItems : filteredItems.slice(0, maxVisible)),
    [showAll, filteredItems, maxVisible]
  );

  // Handlers för filterändringar
  const handleLeagueChange = (v: string) => {
    setSelectedMainLeague(v);
    // Om "Alla" (tomt) → nollställ säsong så att alla säsonger/slutspel visas
    if (v === "") setSelectedSeason("");
    // Rimligt UX: när liga byts, börja med kompakt lista
    setShowAll(false);
  };

  const handleSeasonChange = (v: string) => {
    setSelectedSeason(v);
    // Byter säsong → visa kompakt lista igen
    setShowAll(false);
  };

  const handleTogglePlayoffs = () => {
    setShowPlayoffs((p) => !p);
    // Slå på/av slutspel → visa alla säsonger initialt
    setSelectedSeason("");
    setShowAll(false);
  };

  const handleQuickPick = (leagueId: League["id"]) => {
    onSelect?.(leagueId);
  };

  // UI states
  if (loading) return <p>Laddar ligor…</p>;
  if (error) return <p className="text-red-600">Fel: {error.message}</p>;
  if (!items.length) return <p>Inga ligor.</p>;

  const showToggleButton = filteredItems.length > maxVisible;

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
            onChange={(e) => handleLeagueChange(e.target.value)}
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
            onChange={(e) => handleSeasonChange(e.target.value)}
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

        {/* Slutspel/kval – längst till höger */}
        {showPlayoffsToggle && (
          <div className="flex items-center gap-2 md:ml-auto md:mt-[2px]">
            <input
              id="slutspel"
              type="checkbox"
              checked={showPlayoffs}
              onChange={handleTogglePlayoffs}
              className="h-4 w-4"
            />
            <label htmlFor="slutspel" className="text-sm whitespace-nowrap">
              Visa slutspel/kval
            </label>
          </div>
        )}
      </div>

      {/* Snabbval */}
      {filteredItems.length > 1 && (
        <div className="mt-3">
          <p className="text-sm text-gray-600 mb-2">
            {showAll ? "Alla tillgängliga serier:" : "Flera serier matchar – välj en:"}
          </p>

          <QuickLeagueButtons
            list={visibleList}
            selectedLeagueIdIn={selectedLeagueIdIn}
            onPick={handleQuickPick}
          />

          {showToggleButton && (
            <button
              type="button"
              className="mt-3 text-sm text-indigo-600 hover:text-indigo-800"
              onClick={() => setShowAll((v) => !v)}
            >
              {showAll ? "Visa färre" : `Visa alla (${filteredItems.length})`}
            </button>
          )}
        </div>
      )}
    </section>
  );
}

/** Liten, testbar subkomponent för snabbvalsknapparna */
function QuickLeagueButtons({
  list,
  selectedLeagueIdIn,
  onPick,
}: {
  list: League[];
  selectedLeagueIdIn: League["id"] | null | undefined;
  onPick: (id: League["id"]) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {list.map((l) => {
        const active = l.id === selectedLeagueIdIn;
        const cls = active
          ? "bg-indigo-600 text-white border-indigo-600"
          : "bg-white hover:bg-gray-50 border-gray-300";
        return (
          <button
            key={l.id}
            type="button"
            onClick={() => onPick(l.id)}
            className={`px-3 py-1.5 rounded-lg border text-sm ${cls}`}
            title={l.season ? `${l.name} (${l.season})` : l.name}
          >
            {l.name}
            {l.season ? ` (${l.season})` : ""}
          </button>
        );
      })}
    </div>
  );
}
