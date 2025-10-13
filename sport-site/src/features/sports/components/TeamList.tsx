import React from "react";
import styles from "./ListPanel.module.css";
import { useNavigate } from "react-router-dom";

export type Team = {
  id: string | number;
  name: string;
  position?: number; // Lägg till position
};

type TeamListProps = {
  items?: Team[];
  loading?: boolean;
  error?: Error | null;
  disabled?: boolean;
  leagueId?: string | number; // 👈 nytt
};

export default function TeamList({
  items = [],
  loading = false,
  error = null,
  disabled = false,
  leagueId
}: TeamListProps) {
  const navigate = useNavigate();

  return (
    <section className={styles.panel}>
      <h3>Tabell</h3>

      {disabled && <p style={{ opacity: 0.7 }}>Välj en liga.</p>}
      {!disabled && loading && <p>Laddar tabell…</p>}
      {!disabled && error && <p style={{ color: "crimson" }}>Fel: {error.message}</p>}

      {!disabled && !loading && !error && (
        <ul className={styles.list}>
          {items.map((t) => (
            <li key={t.id}>
              <button type="button"
                className={styles.row}
                onClick={() => navigate(`/teams/${t.id}`, { state: { teamName: t.name, leagueId },
                 })}
              >
                <span className={styles.name}>
                  #{t.position} — {t.name} {/* Visa position */}
                </span>
              </button>
            </li>
          ))}

          {!items.length && (
            <li>
              <em>Ingen tabell hittades.</em>
            </li>
          )}
        </ul>
      )}
    </section>
  );
}
