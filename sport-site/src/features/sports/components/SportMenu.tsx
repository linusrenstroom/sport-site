import React from "react";
import styles from "./SportMenu.module.css";

// Typ för en sport
type Sport = {
  id: string | number;
  name: string;
};

// Typ för komponentens props
type SportMenuProps = {
  items?: Sport[]; // lista med sporter
  loading?: boolean;
  error?: Error | null;
  selectedSportIdIn?: Sport["id"];
  onChangeOut?: (id: Sport["id"]) => void;
};

export default function SportMenu({
  items = [],
  loading = false,
  error = null,
  selectedSportIdIn,
  onChangeOut,
}: SportMenuProps) {
  if (loading) {
    return <p>Laddar sporter...</p>;
  }

  if (error) {
    return <p className={styles.error}>Fel: {error.message}</p>;
  }

  if (!items.length) {
    return null;
  }

  return (
    <nav className={styles.sportMenu} aria-label="Sportmeny">
      {items.map((sport) => {
        const active = sport.id === selectedSportIdIn;

        return (
          <button
            key={sport.id}
            type="button"
            className={`${styles.button} ${active ? styles.active : ""}`}
            aria-pressed={active}
            onClick={() => onChangeOut?.(sport.id)}
          >
            {sport.name}
          </button>
        );
      })}
    </nav>
  );
}
