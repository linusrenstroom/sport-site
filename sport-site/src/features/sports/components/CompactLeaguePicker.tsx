// src/features/sports/components/CompactLeaguePicker.tsx
import { useEffect, useMemo, useRef, useState } from "react";
import type { League } from "../types/leagues";
import { useLeagueFilters } from "../filters/useLeagueFilters";
import type { GenderFilter } from "../types/genderFilter";

type Props = {
  items: League[];
  loading?: boolean;
  error?: Error | null;
  onSelect?: (leagueId: League["id"]) => void;
  selectedLeagueIdIn?: League["id"] | null;
  showPlayoffs: boolean;
  onTogglePlayoffs: (value: boolean) => void;
  maxVisible?: number;
  gender: GenderFilter;
  onChangeGender: (value: GenderFilter) => void;
};

export default function CompactLeaguePicker({
  items = [],
  loading = false,
  error = null,
  onSelect,
  selectedLeagueIdIn = null,
  showPlayoffs,
  onTogglePlayoffs,
  maxVisible = 3,
  gender,
  onChangeGender,
}: Props) {
  const hasPlayoffLeagues = items?.some((l) => /(Final|Kval)/i.test(l.name));
  const [showAll, setShowAll] = useState(false);

  const {
    filteredItems,
    uniqueLeagues,
    availableSeasons,
    selectedMainLeague,
    selectedSeason,
    setSelectedMainLeague,
    setSelectedSeason,
  } = useLeagueFilters(items, showPlayoffs, gender);

  // 🔒 Säkert autoval – undvik loopar och dubbelval
  const lastAutoPickRef = useRef<League["id"] | null>(null);

  useEffect(() => {
    if (!filteredItems.length) return;

    // välj helst en som sannolikt har tabell
    const candidate =
      filteredItems.find((l) => l.standings !== false)?.id ??
      filteredItems[0].id;

    // redan valt? gör inget
    if (selectedLeagueIdIn != null && selectedLeagueIdIn === candidate) return;

    // nyss auto-valt samma? gör inget
    if (lastAutoPickRef.current === candidate) return;

    lastAutoPickRef.current = candidate;
    onSelect?.(candidate);
  }, [filteredItems, onSelect, selectedLeagueIdIn]);

  // Deriverad lista baserat på showAll
  const visibleList = useMemo(
    () => (showAll ? filteredItems : filteredItems.slice(0, maxVisible)),
    [showAll, filteredItems, maxVisible]
  );

  // Filterändringar
  const handleLeagueChange = (v: string) => {
    setSelectedMainLeague(v);
    if (v === "") setSelectedSeason("");
    setShowAll(false);
  };

  const handleSeasonChange = (v: string) => {
    setSelectedSeason(v);
    setShowAll(false);
  };

  const handleQuickPick = (leagueId: League["id"]) => {
    onSelect?.(leagueId);
  };

  if (loading) return <p>Laddar ligor…</p>;
  if (error) return <p className="text-red-600">Fel: {error.message}</p>;
  if (!items.length) return <p>Inga ligor.</p>;

  const showToggleButton = filteredItems.length > maxVisible;

  return (
    <section className="p-4 border border-gray-200 rounded-2xl bg-white shadow-sm dark:bg-gray-800 dark:border-gray-600">
      <div className="flex items-center justify-between gap-2 mb-3">
        <h3 className="text-lg font-semibold">Ligor och säsonger</h3>

        {/* 👇 Enkel “Dam/Herr”-växel */}
        <div className="gender-toggle inline-flex rounded-full border border-gray-300 overflow-hidden text-sm dark:border-gray-600">
          <button
            type="button"
            aria-pressed={gender === "women"}
            data-variant="women"
            onClick={() => onChangeGender("women")}
            className={`px-5 py-1.5 font-medium transition-all duration-200 ${
              gender === "women"
                ? "ring-2 ring-pink-300" // får färg via CSS ovan
                : "bg-gray-100 text-gray-700 hover:bg-pink-50 dark:bg-gray-700 dark:hover:bg-gray-600"
            }`}
          >
            Dam
          </button>

          <button
            type="button"
            aria-pressed={gender === "men"}
            data-variant="men"
            onClick={() => onChangeGender("men")}
            className={`px-5 py-1.5 font-medium border-l border-gray-300 dark:border-gray-600 transition-all duration-200 ${
              gender === "men"
                ? "ring-2 ring-blue-300" // får färg via CSS ovan
                : "bg-gray-100 text-gray-700 hover:bg-blue-50 dark:bg-gray-700 dark:hover:bg-gray-600"
            }`}
          >
            Herr
          </button>
        </div>
      </div>

      {/* Filterraden */}
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:flex-wrap">
        {/* Liga */}
        <div className="flex-1 min-w-[220px]">
          <label className="block text-sm font-medium mb-1">Liga</label>
          <select
            value={selectedMainLeague}
            onChange={(e) => handleLeagueChange(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-500"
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
            className="w-full p-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-500"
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

        {/* Slutspel/kval */}
        {hasPlayoffLeagues && (
          <div className="flex items-center gap-2 md:ml-auto md:mt-[2px]">
            <input
              id="slutspel"
              type="checkbox"
              checked={showPlayoffs}
              onChange={(e) => onTogglePlayoffs(e.target.checked)}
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
            {showAll
              ? "Alla tillgängliga serier:"
              : "Flera serier matchar – välj en:"}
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

/** Lokala snabbknappar för snabbval av serie */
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
          : "bg-white hover:bg-gray-50 border-gray-300 dark:bg-gray-700 dark:border-gray-500";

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
