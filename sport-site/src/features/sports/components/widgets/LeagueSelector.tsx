import { useEffect, useMemo, useRef, useState } from "react";
import type { League } from "../../types/leagues";
import { useLeagueFilters } from "../../filters/useLeagueFilters";
import type { GenderFilter } from "../../types/genderFilter";

type Props = {
  items: League[];
  loading?: boolean;
  error?: Error | null;
  onSelect?: (leagueId: League["id"] | null) => void;
  selectedLeagueIdIn?: League["id"] | null;
  showPlayoffs: boolean;
  onTogglePlayoffs: (value: boolean) => void;
  maxVisible?: number;
  gender: GenderFilter;
  onChangeGender: (value: GenderFilter) => void;
  autoPick?: boolean;
  persistenceKey?: string;
};

const DEFAULT_PERSISTENCE_KEY = "sports/compactLeaguePicker";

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
  autoPick = true,
  persistenceKey = DEFAULT_PERSISTENCE_KEY,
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

  const lastAutoPickRef = useRef<League["id"] | null>(null);
  const lastSelectedIdRef = useRef<League["id"] | null>(null);
  const selectionOriginRef = useRef<"auto" | "quick" | "external" | null>(null);
  const hasHydratedRef = useRef(false);

  const filtersAreNeutral =
    (selectedMainLeague ?? "") === "" && (selectedSeason ?? "") === "";

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = sessionStorage.getItem(persistenceKey);
      if (!raw) {
        hasHydratedRef.current = true;
        return;
      }
      const parsed = JSON.parse(raw) as {
        selectedMainLeague?: string;
        selectedSeason?: string;
        gender?: GenderFilter;
        showPlayoffs?: boolean;
        selectedLeagueId?: string | null;
        showAll?: boolean;
      };

      if (typeof parsed.selectedMainLeague === "string") {
        setSelectedMainLeague(parsed.selectedMainLeague);
      }
      if (typeof parsed.selectedSeason === "string") {
        setSelectedSeason(parsed.selectedSeason);
      }
      if (typeof parsed.gender === "string" && parsed.gender !== gender) {
        onChangeGender(parsed.gender as GenderFilter);
      }
      if (typeof parsed.showPlayoffs === "boolean" && parsed.showPlayoffs !== showPlayoffs) {
        onTogglePlayoffs(parsed.showPlayoffs);
      }
      if (typeof parsed.showAll === "boolean") {
        setShowAll(parsed.showAll);
      }

      if (parsed.hasOwnProperty("selectedLeagueId")) {
        selectionOriginRef.current = "external";
        onSelect?.((parsed.selectedLeagueId as League["id"] | null) ?? null);
      }
    } catch {
    } finally {
      hasHydratedRef.current = true;
    }
  }, []);

  useEffect(() => {
    if (!selectedLeagueIdIn) return;
    if (!hasHydratedRef.current) return;

    if (lastSelectedIdRef.current === selectedLeagueIdIn) return;
    lastSelectedIdRef.current = selectedLeagueIdIn;

    if (selectionOriginRef.current === "quick") {
      selectionOriginRef.current = null;
      return;
    }
    if (selectionOriginRef.current !== "auto" && selectionOriginRef.current !== "external") {
      return;
    }
    if (!filtersAreNeutral) {
      selectionOriginRef.current = null;
      return;
    }

    const hit = items.find((x) => x.id === selectedLeagueIdIn);
    if (!hit) {
      selectionOriginRef.current = null;
      return;
    }

    if (hit.name && hit.name !== selectedMainLeague) {
      setSelectedMainLeague(hit.name);
    }
    const seasonVal = hit.season ?? "";
    if (seasonVal !== selectedSeason) {
      setSelectedSeason(seasonVal);
    }

    setShowAll(false);
    selectionOriginRef.current = null;
  }, [
    selectedLeagueIdIn,
    items,
    selectedMainLeague,
    selectedSeason,
    setSelectedMainLeague,
    setSelectedSeason,
    filtersAreNeutral,
  ]);

  useEffect(() => {
    if (!autoPick) return;
    if (!hasHydratedRef.current) return;
    if (!filteredItems.length) return;
    if ((selectedMainLeague ?? "") === "") return;

    const candidate =
      filteredItems.find((l) => l.standings !== false)?.id ?? filteredItems[0].id;

    if (selectedLeagueIdIn != null && selectedLeagueIdIn === candidate) return;
    if (lastAutoPickRef.current === candidate) return;

    lastAutoPickRef.current = candidate;
    selectionOriginRef.current = "auto";
    onSelect?.(candidate);
  }, [filteredItems, onSelect, selectedLeagueIdIn, autoPick, selectedMainLeague]);

  const visibleList = useMemo(
    () => (showAll ? filteredItems : filteredItems.slice(0, maxVisible)),
    [showAll, filteredItems, maxVisible]
  );

  const handleLeagueChange = (v: string) => {
    setSelectedMainLeague(v);
    if (v === "") {
      setSelectedSeason("");
      lastAutoPickRef.current = null;
      selectionOriginRef.current = null;
      onSelect?.(null);
    }
    setShowAll(false);
  };

  const handleSeasonChange = (v: string) => {
    setSelectedSeason(v);
    setShowAll(false);
  };

  const handleQuickPick = (leagueId: League["id"]) => {
    selectionOriginRef.current = "quick";
    setShowAll(false);
    onSelect?.(leagueId);
  };

  if (loading) return <p>Laddar ligor…</p>;
  if (error) return <p className="text-red-600">Fel: {error.message}</p>;
  if (!items.length) {
    return (
      <section
        className="
      relative overflow-hidden p-5 rounded-2xl border
      bg-white/80 dark:bg-[#0f121a]/90 backdrop-blur-xl
      border-gray-200 dark:border-gray-700
      shadow-lg dark:shadow-2xl
      transition-all duration-300
    "
      >
        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Ligor och säsonger
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Välj först en sport för att se ligor.
        </p>
      </section>
    );

  }


  const showToggleButton = filteredItems.length > maxVisible;

  return (
    <section className="relative overflow-hidden p-5 rounded-2xl border
        bg-white/80 dark:bg-[#0f121a]/90 backdrop-blur-xl
        border-gray-200 dark:border-gray-700
        shadow-[0_8px_24px_rgba(0,0,0,0.05)] dark:shadow-[0_8px_24px_rgba(0,0,0,0.6)]
        transition-all duration-300">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
          Ligor & säsonger
        </h3>

        <div
          className="inline-flex overflow-hidden rounded-full border border-gray-300 dark:border-gray-600 shadow-sm"
          role="group"
          aria-label="Könsfilter"
        >
          <button
            type="button"
            onClick={() => onChangeGender("women")}
            className={`px-5 py-1.5 font-semibold text-sm transition-all duration-200
              ${gender === "women"
                ? "bg-gradient-to-r from-pink-500 to-rose-500 text-white"
                : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-pink-50 dark:hover:bg-gray-700"
              }`}
          >
            Dam
          </button>

          <button
            type="button"
            onClick={() => onChangeGender("men")}
            className={`px-5 py-1.5 font-semibold text-sm border-l border-gray-300 dark:border-gray-600 transition-all duration-200
              ${gender === "men"
                ? "bg-gradient-to-r from-sky-500 to-indigo-500 text-white"
                : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-blue-50 dark:hover:bg-gray-700"
              }`}
          >
            Herr
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-4 md:flex-row md:flex-wrap">
        <div className="flex-1 min-w-[220px]">
          <label htmlFor="liga" className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
            Liga
          </label>
          <select
            id="liga"
            value={selectedMainLeague ?? ""}
            onChange={(e) => handleLeagueChange(e.target.value)}
            className="w-full p-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-800 dark:text-gray-200 focus:ring-2 focus:ring-indigo-400 focus:outline-none"
          >
            <option value="">Alla</option>
            {uniqueLeagues.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex-1 min-w-[220px]">
          <label htmlFor="sasong" className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
            Säsong
          </label>
          <select
            id="sasong"
            value={selectedSeason ?? ""}
            onChange={(e) => handleSeasonChange(e.target.value)}
            className="w-full p-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-800 dark:text-gray-200 focus:ring-2 focus:ring-indigo-400 focus:outline-none"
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

        {hasPlayoffLeagues && (
          <div className="flex items-center gap-2 mt-1">
            <input
              id="slutspel"
              type="checkbox"
              checked={showPlayoffs}
              onChange={(e) => {
                onTogglePlayoffs(e.target.checked);
                onSelect?.(null);
              }}
              className="h-4 w-4 accent-indigo-500"
            />
            <label htmlFor="slutspel" className="text-sm text-gray-700 dark:text-gray-300">
              Visa slutspel/kval
            </label>
          </div>
        )}
      </div>

      {filteredItems.length > 1 && (
        <div className="mt-5">
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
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
              className="mt-3 text-sm font-medium text-indigo-500 hover:text-indigo-400 transition"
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
          ? "bg-gradient-to-r from-indigo-500 to-sky-500 text-white shadow-md"
          : "bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-300 border border-gray-300 dark:border-gray-600 hover:bg-gray-200 dark:hover:bg-gray-700";

        return (
          <button
            key={l.id}
            type="button"
            onClick={() => onPick(l.id)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${cls}`}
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
