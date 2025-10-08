import React from "react";
import styles from "./ListPanel.module.css"; 
// Importerar CSS-modulen som innehåller styling för panelen (t.ex. ram, spacing, textformat).

// === Typdefinition för ett lag ===
// Beskriver hur varje lagobjekt ser ut. 
// "id" används som unikt nyckelvärde, "name" är lagets namn.
export type Team = {
  id: string | number;
  name: string;
};

// === Typdefinition för komponentens props ===
// Dessa värden skickas in från föräldrakomponenten (SportsPage).
type TeamListProps = {
  items?: Team[];             // Lista med lag som ska visas.
  loading?: boolean;          // True om lagen håller på att hämtas.
  error?: Error | null;       // Eventuellt fel från API eller hook.
  disabled?: boolean;         // True om listan ska vara inaktiv (t.ex. om ingen liga är vald).
};

// === Själva komponenten ===
// Visar en panel med lag, eller meddelanden beroende på status.
export default function TeamList({
  items = [],                 // Standard: tom lista om inga lag skickas in.
  loading = false,            // Standard: inte laddande.
  error = null,               // Standard: inget fel.
  disabled = false,           // Standard: aktiv (inte gråad).
}: TeamListProps) {
  return (
    <section className={styles.panel}>
      {/* Wrapper-sektion med klass "panel" för layout och bakgrund. */}
      <h3>Lag</h3>
      {/* Rubrik över listan. */}

      {/* === Olika tillstånd beroende på props === */}

      {disabled && <p style={{ opacity: 0.7 }}>Välj en liga.</p>}
      {/* Visas om listan är inaktiv. Uppmanar användaren att välja en liga först. */}

      {!disabled && loading && <p>Laddar…</p>}
      {/* Visas om listan är aktiv men datan håller på att laddas. */}

      {!disabled && error && (
        <p style={{ color: "crimson" }}>Fel: {error.message}</p>
      )}
      {/* Visas om ett fel uppstod vid laddning. Färgen crimson gör texten tydlig. */}

      {!disabled && !loading && !error && (
        /* Visar själva laglistan bara om listan är aktiv, färdigladdad och felfri. */
        <ul className={styles.list}>
          {/* En <ul> (unordered list) som innehåller alla lagrader. */}

          {items.map((t) => (
            /* Loopar igenom alla lag i "items" och visar ett <li> för varje. */
            <li key={t.id}>
              {/* Varje lag får ett unikt "key" baserat på sitt id. */}
              <button type="button">
                {/* En knapp (kan senare användas för klickhändelser om man vill välja ett lag). */}
                <span className={styles.name}>{t.name}</span>
                {/* Visar lagets namn, stylat via CSS-klassen "name". */}
              </button>
            </li>
          ))}

          {!items.length && (
            /* Om listan är tom visas detta som fallback-meddelande. */
            <li>
              <em>Inga lag.</em>
            </li>
          )}
        </ul>
      )}
    </section>
  );
}
