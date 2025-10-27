import React from "react";
import styles from "../SportMenu.module.css"; 
// Importerar CSS-modulen som innehåller styling för sportmenyn (t.ex. knappar, aktiv färg, layout).

// === Typdefinition för en sport ===
// Beskriver hur varje sportobjekt ser ut (kommer från API eller mock-data).
type Sport = {
  id: string | number; // Unikt ID för sporten
  name: string;        // Sportens namn (t.ex. "Fotboll")
};

// === Typdefinition för komponentens props ===
// Dessa värden skickas in från föräldrakomponenten (SportsPage).
type SportMenuProps = {
  items?: Sport[]; // Lista med sporter att visa
  loading?: boolean; // True medan sporterna laddas
  error?: Error | null; // Eventuellt fel vid hämtning av sporter
  selectedSportIdIn?: Sport["id"]; // ID för den sport som är vald just nu
  onChangeOut?: (id: Sport["id"]) => void; // Callback-funktion när en sport väljs
};

// === Själva komponenten ===
// Visar knappar för olika sporter, och markerar den som är vald.
export default function SportMenu({
  items = [],             // Standard: tom lista om inga sporter skickas in
  loading = false,        // Standard: inte laddande
  error = null,           // Standard: inget fel
  selectedSportIdIn,      // Sportens ID som markerats som vald
  onChangeOut,            // Funktion som ska köras vid klick
}: SportMenuProps) {

  // === Tillståndshantering innan vi visar menyn ===

  if (loading) {
    // Om sporterna håller på att hämtas, visa laddningsmeddelande.
    return <p>Laddar sporter...</p>;
  }

  if (error) {
    // Om något gick fel vid hämtning, visa felmeddelande.
    return <p className={styles.error}>Fel: {error.message}</p>;
  }

  if (!items.length) {
    // Om listan är tom (inga sporter), visa inget alls.
    return null;
  }

  // === Om vi har data, rendera sportmenyn ===
  return (
    <nav className={styles.sportMenu} aria-label="Sportmeny">
      {/* <nav> används för att markera att detta är en navigationsmeny. 
          "aria-label" förbättrar tillgänglighet (för skärmläsare). */}

      {items.map((sport) => {
        // Loopar igenom alla sporter i listan och skapar en knapp för varje.
        const active = sport.id === selectedSportIdIn;
        // True om den här sporten är vald (för att kunna markera den visuellt).

        return (
          <button
            key={sport.id} // Unikt ID krävs av React för varje knapp i listan.
            type="button"  // Viktigt: förhindrar att knappen beter sig som ett formulärsubmit.
            className={`${styles.button} ${active ? styles.active : ""}`}
            // Dynamisk CSS-klass: "button" alltid aktiv, och "active" om sporten är vald.

            aria-pressed={active}
            // Tillgänglighetsattribut: anger att knappen är "nedtryckt" (vald) om active=true.

            onClick={() => onChangeOut?.(sport.id)}
            // När användaren klickar: anropa callback-funktionen (om den finns)
            // och skicka med sportens id till föräldrakomponenten.
          >
            {sport.name}
            {/* Visar sportens namn, t.ex. "Fotboll" */}
          </button>
        );
      })}
    </nav>
  );
}
