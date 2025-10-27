import { useState } from "react";
import { useLeagueFilters } from "../../filters/useLeagueFilters";
import styles from "../ListPanel.module.css";
import type { League } from "../../types/leagues";

type Props = {
  items: League[];
  loading?: boolean;
  error?: Error | null;
  disabled?: boolean;
  onChangeOut?: (id: League["id"]) => void;
  selectedLeagueIdIn?: League["id"];
};

export default function LeagueList({
  items = [],
  loading = false,
  error = null,
  disabled = false,
  onChangeOut,
  selectedLeagueIdIn,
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
  } = useLeagueFilters(items, showPlayoffs);

  if (!items.length) return <p>Inga ligor.</p>;

  return (
    <section className={styles.panel}>
      <h3 className="text-lg font-semibold mb-2">Ligor</h3>

      {/* Filtersektion */}
      <div className="mb-3 flex flex-col gap-3">
        <button
          onClick={() => setShowPlayoffs(!showPlayoffs)}
          className="px-3 py-1 rounded-lg border border-gray-300 bg-gray-100 hover:bg-gray-200 transition"
        >
          {showPlayoffs ? "Visa ligor" : "Visa slutspel"}
        </button>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Välj liga</label>
          <select
            value={selectedMainLeague}
            onChange={(e) => {
              setSelectedMainLeague(e.target.value);
              setSelectedSeason('');
            }}
            className="w-full p-2 border border-gray-300 rounded-lg"
          >
            <option value="">Alla ligor</option>
            {uniqueLeagues.map(name => <option key={name}>{name}</option>)}
          </select>
        </div>

        {availableSeasons.length > 0 && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Välj säsong</label>
            <select
              value={selectedSeason}
              onChange={(e) => setSelectedSeason(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-lg"
            >
              <option value="">Alla säsonger</option>
              {availableSeasons.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
        )}
      </div>

      {/* Lista */}
      <ul className={styles.list}>
        {filteredItems.map(l => (
          <li key={l.id}>
            <button
              type="button"
              className={`${styles.row} ${selectedLeagueIdIn === l.id ? styles.active : ''}`}
              onClick={() => onChangeOut?.(l.id)}
            >
              <span className={styles.name}>
                {l.name} {l.season && <span className={styles.season}>({l.season})</span>}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
