import { useState } from "react";
import { useLeagueFilters } from "../../filters/useLeagueFilters";
import type { League } from "../../types/leagues";
import type { GenderFilter } from "../../types/genderFilter";

type Props = {
  items: League[] | null;
  loading?: boolean;
  error?: Error | null;
  disabled?: boolean;
  onChangeOut?: (id: League["id"]) => void;
  selectedLeagueIdIn?: number | string | null;
  gender?: GenderFilter;
};

export default function LeagueList({
  items = [],
  loading = false,
  error = null,
  disabled = false,
  onChangeOut,
  selectedLeagueIdIn,
  gender = "all",
}: Props) {
  const [showPlayoffs, setShowPlayoffs] = useState(false);
  const {
    filteredItems,
    uniqueLeagues,
    availableSeasons,
    selectedMainLeague,
    selectedSeason,
    setSelectedMainLeague,
    setSelectedSeason,
  } = useLeagueFilters(items ?? [], showPlayoffs, gender);

  if (disabled) return null;
  if (loading) return <p>Laddar matcher…</p>;
  if (error) return <p className="text-red-600">Fel: {error.message}</p>;

  if (!items?.length) return <p>Inga ligor.</p>;

  return (
    <section className="p-3 border border-gray-200 rounded-xl bg-white dark:bg-gray-800 dark:border-gray-700 dark:text-gray-100">
      <h3 className="text-lg font-semibold mb-2">Ligor</h3>

      {/* Filtersektion */}
      <div className="mb-3 flex flex-col gap-3">
        <button
          onClick={() => setShowPlayoffs(!showPlayoffs)}
          className="px-3 py-1 rounded-lg border border-gray-300 bg-gray-100 hover:bg-gray-200 transition dark:bg-gray-700 dark:border-gray-600 dark:hover:bg-gray-600"
        >
          {showPlayoffs ? "Visa ligor" : "Visa slutspel"}
        </button>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Välj liga
          </label>
          <select
            value={selectedMainLeague}
            onChange={(e) => {
              setSelectedMainLeague(e.target.value);
              setSelectedSeason("");
            }}
            className="w-full p-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100"
          >
            <option value="">Alla ligor</option>
            {uniqueLeagues.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </div>

        {availableSeasons.length > 0 && (
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Välj säsong
            </label>
            <select
              value={selectedSeason}
              onChange={(e) => setSelectedSeason(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100"
            >
              <option value="">Alla säsonger</option>
              {availableSeasons.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Lista */}
      <ul className="list-none m-0 p-0">
        {filteredItems.map((l) => {
          const active = selectedLeagueIdIn === l.id;
          return (
            <li key={l.id}>
              <button
                type="button"
                onClick={() => onChangeOut?.(l.id)}
                className={`flex items-center gap-2 w-full text-left px-3 py-2 rounded-md border border-transparent bg-transparent cursor-pointer transition-colors duration-300 hover:bg-gray-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500 focus-visible:outline-offset-2 dark:bg-transparent dark:text-gray-100 dark:border-transparent dark:hover:bg-gray-700 ${
                  active
                    ? "border-blue-500 bg-blue-50 dark:bg-blue-600 dark:border-blue-500 dark:text-white"
                    : ""
                }`}
              >
                <span className="font-semibold dark:text-gray-50">
                  {l.name}{" "}
                  {l.season && (
                    <span className="font-light dark:text-gray-300">
                      ({l.season})
                    </span>
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
