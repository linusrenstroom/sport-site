// src/features/sports/filters/useLeagueFilters.ts

import { useMemo, useState } from "react";
import type { League } from "../types/leagues";

/**
 * useLeagueFilters – en specialanpassad React-hook (”custom hook”)
 * ---------------------------------------------------------------
 * Denna hook ansvarar för att:
 *  - Filtrera ligor baserat på om det är grundserie eller slutspel
 *  - Skapa listor över unika liganamn
 *  - Extrahera endast årtal ur säsongsnamn (t.ex. "Fotbollsserier 2018" → "2018")
 *  - Filtrera resultatet beroende på vald liga och säsong
 * 
 * Returnerar värden som komponenter (t.ex. dropdowns) kan använda
 * för att visa rätt data och uppdatera filter.
 */

export function useLeagueFilters(items: League[], showPlayoffs: boolean) {
  // === Lokala statevariabler ===
  // Här sparas användarens val i dropdown-menyerna
  const [selectedMainLeague, setSelectedMainLeague] = useState<string>(''); // vilken liga är vald
  const [selectedSeason, setSelectedSeason] = useState<string>('');         // vilket år är valt

  // Regex (mönstersökning) för att hitta text som innehåller "Final" eller "Kval"
  // används för att skilja mellan slutspel och grundserier.
  const playoffsRegex = /(Final|Kval)/i;

  // === Grundfilter ===
  // Filtrerar bort eller inkluderar slutspel beroende på toggle (showPlayoffs)
  // Används som utgångspunkt för alla andra filter.
  const baseFiltered = useMemo(
    () =>
      items.filter(l =>
        showPlayoffs
          ? playoffsRegex.test(l.name)    // Om vi visar slutspel → ta med alla som innehåller "Final" eller "Kval"
          : !playoffsRegex.test(l.name)   // Annars → ta bort dessa
      ),
    [items, showPlayoffs] // uppdatera bara när dessa ändras
  );

  // === Hjälpfunktion för att extrahera årtal ===
  // Söker i en text (ex. "Fotbollsserier 2018") och plockar ut "2018"
  // Regexen \b(19|20)\d{2}\b betyder:
  // - \b = ordgräns
  // - (19|20) = börjar med 19 eller 20
  // - \d{2} = följt av två siffror
  // Totalt: hittar alla år mellan 1900–2099
  const extractYear = (text?: string): string | null => {
    if (!text) return null;
    const match = text.match(/\b(19|20)\d{2}\b/);
    return match ? match[0] : null;
  };

  // === Lista över unika liganamn ===
  // Tar bort årtal som eventuellt ligger i slutet av namnet.
  // Exempel: "Allsvenskan 2023" → "Allsvenskan"
  const uniqueLeagues = useMemo(() => {
    const names = new Set<string>();
    baseFiltered.forEach(l => {
      // Tar bort ett årtal om det står sist i namnet
      const cleanName = l.name.replace(/\s?\d{4}$/, '');
      names.add(cleanName.trim());
    });
    // Gör om set till array och sortera alfabetiskt
    return Array.from(names).sort();
  }, [baseFiltered]);

  // === Lista över tillgängliga säsonger (årtal) för vald liga ===
  const availableSeasons = useMemo(() => {
    if (!selectedMainLeague) return []; // om ingen liga vald → tom lista

    const years = new Set<string>();

    baseFiltered.forEach(l => {
      // Tar endast med säsonger som hör till den valda ligan
      if (l.name.startsWith(selectedMainLeague)) {
        // Försök hitta ett årtal i säsongsnamn eller liganamn
        const year = extractYear(l.season || l.name);
        if (year) years.add(year);
      }
    });

    // Sortera i fallande ordning (nyaste först)
    return Array.from(years).sort((a, b) => b.localeCompare(a));
  }, [selectedMainLeague, baseFiltered]);

  // === Slutlig filtrering av listan ===
  // Tar hänsyn till båda valen: vald liga + valt år
  const filteredItems = useMemo(() => {
    return baseFiltered.filter(l => {
      // Jämför om liganamn matchar det användaren valt
      const matchesLeague = !selectedMainLeague || l.name.startsWith(selectedMainLeague);

      // Jämför årtal (hämtas ur säsong eller namn)
      const matchesSeason =
        !selectedSeason || extractYear(l.season || l.name) === selectedSeason;

      // Endast de som matchar båda villkoren visas
      return matchesLeague && matchesSeason;
    });
  }, [baseFiltered, selectedMainLeague, selectedSeason]);

  // === Returnerar data och funktioner ===
  // Dessa används i komponenten (t.ex. dropdown-menyerna)
  return {
    filteredItems,          // den slutliga listan att visa
    uniqueLeagues,          // alla unika liganamn (för första dropdownen)
    availableSeasons,       // alla tillgängliga år (för andra dropdownen)
    selectedMainLeague,     // aktuell liga
    selectedSeason,         // aktuellt år
    setSelectedMainLeague,  // funktion för att byta liga
    setSelectedSeason,      // funktion för att byta år
  };
}
