import { useState } from 'react';
import styles from './ListPanel.module.css';

type League = {
  id: string | number;
  name: string;
  season?: string;
  standings: boolean;
};

type LeagueListProps = {
  items?: League[];
  loading?: boolean;
  error?: Error | null;
  disabled?: boolean;
  selectedLeagueIdIn?: League['id'];
  onChangeOut?: (id: League['id']) => void;
};

export default function LeagueList({
  items = [],
  loading = false,
  error = null,
  disabled = false,
  onChangeOut,
  selectedLeagueIdIn,
}: LeagueListProps) {
  const [showPlayoffs, setShowPlayoffs] = useState(false);

  if (!items || items.length === 0) {
    return (
      <section className={styles.panel}>
        <h3>Ligor</h3>
        <p><em>Inga ligor.</em></p>
      </section>
    );
  }

  // Regex för att hitta slutspel/kval osv
  const playoffsRegex = /(Final|Kval)/i;

  // Filtrera ligor eller slutspel beroende på toggle
  const filteredItems = items.filter(l =>
    showPlayoffs ? playoffsRegex.test(l.name) : !playoffsRegex.test(l.name)
  );

  return (
    <section className={styles.panel}>
      <h3>Ligor</h3>

      {disabled && <p style={{ opacity: 0.7 }}>Välj en sport.</p>}
      {!disabled && loading && <p>Laddar…</p>}
      {!disabled && error && <p style={{ color: 'crimson' }}>Fel: {error.message}</p>}

      {!disabled && !loading && !error && (
        <>
          {/* Toggle-knapp */}
          <div className="mb-2">
            <button
              type="button"
              onClick={() => setShowPlayoffs(!showPlayoffs)}

              className="px-3 py-1 rounded-lg border border-gray-300 bg-gray-100 hover:bg-gray-200 transition"
            >
              {showPlayoffs ? 'Visa ligor' : 'Visa slutspel'}
            </button>
          </div>

          <ul className={styles.list}>
            {filteredItems.map(l => (
              <li key={l.id}>
                <button
                  type="button"
                  className={`${styles.row} ${selectedLeagueIdIn === l.id ? styles.active : ''
                    }`}
                  onClick={() => {
                    console.log("Klickad liga ID:", l.id); // <-- Lägg till här
                    if (onChangeOut) onChangeOut(l.id);   // Befintlig callback
                  }}
                >
                  <span className={styles.name}>
                    {l.name}{' '}
                    {l.season && <span className={styles.season}>({l.season})</span>}
                  </span>
                </button>
              </li>
            ))}

            {!filteredItems.length && (
              <li>
                <em>Inga {showPlayoffs ? 'slutspel' : 'ligor'} hittades.</em>
              </li>
            )}
          </ul>
        </>
      )}
    </section>
  );
}
