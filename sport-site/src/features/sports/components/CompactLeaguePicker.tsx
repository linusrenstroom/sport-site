import { useEffect, useMemo, useRef, useState } from "react";
import type { League } from "../types/leagues";
import { useLeagueFilters } from "../filters/useLeagueFilters";
import type { GenderFilter } from "../types/genderFilter";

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
  autoPick?: boolean; // default true
  persistenceKey?: string; // default "sports/compactLeaguePicker"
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

  // 🔧 NYTT: Rensa vald liga om den inte finns i listan (t.ex. när man växlar slutspel/ligor)
  useEffect(() => {
    if (!hasHydratedRef.current) return;
    if (!selectedLeagueIdIn) return;
    const exists = filteredItems.some((l) => l.id === selectedLeagueIdIn);
    if (!exists) {
      lastAutoPickRef.current = null;
      selectionOriginRef.current = null;
      onSelect?.(null);
    }
  }, [filteredItems, selectedLeagueIdIn, onSelect]);

  // --- HYDRERING VID MOUNT ---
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
      // ignore
    } finally {
      hasHydratedRef.current = true;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // --- SPARA VID ÄNDRING ---
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const toSave = {
        selectedMainLeague: selectedMainLeague ?? "",
        selectedSeason: selectedSeason ?? "",
        gender,
        showPlayoffs,
        selectedLeagueId: selectedLeagueIdIn ?? null,
        showAll,
      };
      sessionStorage.setItem(persistenceKey, JSON.stringify(toSave));
    } catch {
      // ignore
    }
  }, [
    selectedMainLeague,
    selectedSeason,
    gender,
    showPlayoffs,
    selectedLeagueIdIn,
    showAll,
    persistenceKey,
  ]);

  // Synka dropdowns endast för auto/external och om filtren är neutrala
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

  // Autopick (av när Liga = Alla)
  useEffect(() => {
    if (!autoPick) return;
    if (!hasHydratedRef.current) return;
    if (!filteredItems.length) return;
    if ((selectedMainLeague ?? "") === "") return;

    const candidate =
      filteredItems.find((l) => l.standings !== false)?.id ??
      filteredItems[0].id;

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
  if (!items.length) return null;

  const showToggleButton = filteredItems.length > maxVisible;

  return (
    <section className="p-4 border border-gray-200 rounded-2xl bg-white shadow-sm dark:bg-gray-800 dark:border-gray-600">
      <div className="flex items-center justify-between gap-2 mb-3">
        <h3 className="text-lg font-semibold">Ligor och säsonger</h3>

        {/* 👇 Enkel “Dam/Herr”-växel */}
        <div
          className="gender-toggle inline-flex rounded-full border border-gray-300 overflow-hidden text-sm dark:border-gray-600"
          role="group"
          aria-label="Könsfilter"
        >
          <button
            type="button"
            aria-pressed={gender === "women"}
            onClick={() => onChangeGender("women")}
            className={[
              "px-4 py-1.5 font-medium transition-all duration-200",
              gender === "women"
                ? "bg-pink-600 text-white ring-2 ring-pink-300 dark:bg-pink-700"
                : "bg-gray-100 text-gray-700 hover:bg-pink-50 dark:bg-gray-700 dark:text-gray-100 dark:hover:bg-gray-600",
            ].join(" ")}
          >
            Dam
          </button>

          <button
            type="button"
            aria-pressed={gender === "men"}
            onClick={() => onChangeGender("men")}
            className={[
              "px-5 py-1.5 font-medium border-l border-gray-300 dark:border-gray-600 transition-all duration-200",
              gender === "men"
                ? "bg-blue-600 text-white ring-2 ring-blue-300 dark:bg-blue-700"
                : "bg-gray-100 text-gray-700 hover:bg-blue-50 dark:bg-gray-700 dark:text-gray-100 dark:hover:bg-gray-600",
            ].join(" ")}
          >
            Herr
          </button>
        </div>
      </div>

      {/* Filterraden */}
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:flex-wrap">
        {/* Liga */}
        <div className="flex-1 min-w-[220px]">
          <label htmlFor="liga" className="block text-sm font-medium mb-1">
            Liga
          </label>
          <select
            id="liga"
            value={selectedMainLeague ?? ""}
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
          <label htmlFor="sasong" className="block text-sm font-medium mb-1">
            Säsong
          </label>
          <select
            id="sasong"
            value={selectedSeason ?? ""}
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
