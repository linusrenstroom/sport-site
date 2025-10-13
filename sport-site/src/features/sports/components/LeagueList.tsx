import styles from './ListPanel.module.css';
// Importerar CSS-modulen som innehåller styling för panelen, listor och knappar.

// === Typdefinition för en liga ===
// Beskriver hur varje ligaobjekt ser ut (hämtas från API eller mock-data).
type League = {
  id: string | number; // Unikt ID för ligan
  name: string;        // Namnet på ligan (t.ex. "Allsvenskan")
  season?: string;     // Valfritt fält – aktuell säsong (t.ex. "2024/2025")
};

// === Typdefinition för komponentens props ===
// Dessa värden skickas in från föräldrakomponenten (SportsPage).
type LeagueListProps = {
  items?: League[]; // Lista med ligor att visa
  loading?: boolean; // True om data håller på att hämtas
  error?: Error | null; // Eventuellt fel vid API-anrop
  disabled?: boolean; // True om listan ska vara inaktiv (t.ex. om ingen sport är vald)
  selectedLeagueIdIn?: League["id"]; // ID för den liga som är vald just nu
  onChangeOut?: (id: League["id"]) => void; // Callback när användaren klickar på en liga
};

// === Själva komponenten ===
export default function LeagueList({
  items = [],                 // Standard: tom lista om inget skickas in
  loading = false,            // Standard: inte laddande
  error = null,               // Standard: inget fel
  disabled = false,           // Standard: aktiv lista
  onChangeOut,                // Funktion som körs när användaren väljer liga
  selectedLeagueIdIn,         // ID för vald liga (används för visuell markering)
}: LeagueListProps) {

  console.log('LeagueList items:', items);
  // Debug-utskrift till konsolen för att se vilka ligor som laddats.

  return (
    <section className={styles.panel}>
      {/* Wrapper-sektion för ligalistan. 
          Klassen "panel" styr layout, bakgrund och kantlinjer. */}

      <h3>Ligor</h3>
      {/* Rubrik för sektionen */}

      {/* === Olika tillstånd beroende på props === */}

      {disabled && <p style={{ opacity: 0.7 }}>Välj en sport.</p>}
      {/* Visas om listan är inaktiv — användaren har inte valt någon sport ännu. */}

      {!disabled && loading && <p>Laddar…</p>}
      {/* Visas om listan är aktiv men ligorna håller på att hämtas. */}

      {!disabled && error && (
        <p style={{ color: 'crimson' }}>Fel: {error.message}</p>
      )}
      {/* Visas om ett fel inträffat vid hämtning av ligor. */}

      {!disabled && !loading && !error && (
        /* Visar själva ligalistan om allt har laddats korrekt. */
        <ul className={styles.list}>
          {/* En <ul> (unordered list) med varje liga som en <li>-post. */}

          {items.map((l) => (
            /* Loopar igenom alla ligor i listan och renderar en knapp per liga. */
            <li key={l.id}>
              {/* Varje <li> måste ha ett unikt key-värde (här ligans id). */}
              <button
                type="button" 
                /* Knapp som gör det möjligt att klicka och välja liga. */
                
                className={`${styles.row} ${
                  selectedLeagueIdIn === l.id ? styles.active : ''
                }`}
                /* CSS-klasser: "row" alltid aktiv, och "active" om ligan är vald. 
                   Det ger visuell markering (t.ex. annan bakgrundsfärg). */

                onClick={onChangeOut ? () => onChangeOut(l.id) : undefined}
                /* När användaren klickar, kör callback-funktionen (om den finns)
                   och skicka med ligans id till föräldrakomponenten. */
              >
                <span className={styles.name}>
                  {/* Visar ligans namn */}
                  {l.name}{' '}
                  {/* Om ligan har en säsong, visa den inom parentes. */}
                  {l.season && (
                    <span className={styles.season}>({l.season})</span>
                  )}
                </span>
              </button>
            </li>
          ))}

          {!items.length && (
            /* Om listan är tom visas ett meddelande istället. */
            <li>
              <em>Inga ligor.</em>
            </li>
          )}
        </ul>
      )}
    </section>
  );
}
