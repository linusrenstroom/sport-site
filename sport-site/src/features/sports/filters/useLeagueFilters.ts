// src/features/sports/filters/useLeagueFilters.ts
import { useEffect, useMemo, useState } from "react";
import type { League } from "../types/leagues";

/**
 * useLeagueFilters
 * - Filtrerar ligor (grundserie/slutspel)
 * - Bygger listor för liga + säsong
 * - Autoväljer senaste säsongen som default
 */
export function useLeagueFilters(items: League[], showPlayoffs: boolean) {
  const [selectedMainLeague, setSelectedMainLeague] = useState<string>(""); // vald liga
  const [selectedSeason, setSelectedSeason] = useState<string>(""); // valt år

  // Endast "Final|Kval" i din nuvarande kod – behåller denna (kan utökas vid behov)
  const playoffsRegex = /(Final|Kval)/i;

  // 1) Grundfilter (beroende på slutspel/ej)
  const baseFiltered = useMemo(
    () =>
      items.filter((l) =>
        showPlayoffs ? playoffsRegex.test(l.name) : !playoffsRegex.test(l.name)
      ),
    [items, showPlayoffs]
  );

  // Hjälpare: extrahera årtal ur sträng
  const extractYear = (text?: string): string | null => {
    if (!text) return null;
    const match = text.match(/\b(19|20)\d{2}\b/);
    return match ? match[0] : null;
  };

  // 2) Unika liganamn (rensar ev. årtal som suffix)
  const uniqueLeagues = useMemo(() => {
    const names = new Set<string>();
    baseFiltered.forEach((l) => {
      const cleanName = l.name.replace(/\s?\d{4}$/, "");
      names.add(cleanName.trim());
    });
    return Array.from(names).sort();
  }, [baseFiltered]);

  // 3) Tillgängliga säsonger
  // - Om en liga är vald: säsonger för den ligan
  // - Om ingen liga är vald: säsonger från alla ligor (→ så vi kan autovälja senaste)
  const availableSeasons = useMemo(() => {
    const source = selectedMainLeague
      ? baseFiltered.filter((l) => l.name.startsWith(selectedMainLeague))
      : baseFiltered;

    const years = new Set<string>();
    source.forEach((l) => {
      const year = extractYear(l.season || l.name);
      if (year) years.add(year);
    });

    return Array.from(years).sort((a, b) => b.localeCompare(a));
  }, [baseFiltered, selectedMainLeague]);

  // ✅ 4) Autovälj senaste säsongen om ingen vald
  useEffect(() => {
    if (!selectedMainLeague && !selectedSeason && availableSeasons.length > 0) {
      setSelectedSeason(availableSeasons[0]); // nyaste först
    }
  }, [availableSeasons, selectedMainLeague, selectedSeason]);

  // ✅ 5) Om vald liga byts och nuvarande säsong inte finns → välj närmast senaste
  useEffect(() => {
    if (
      !selectedMainLeague &&
      !selectedSeason &&
      !showPlayoffs &&
      availableSeasons.length > 0 &&
      !availableSeasons.includes(selectedSeason)
    ) {
      setSelectedSeason(availableSeasons[0] ?? "");
    }
  }, [selectedMainLeague, availableSeasons, selectedSeason]);

  // 6) Slutlig filtrering
  const filteredItems = useMemo(() => {
    return baseFiltered.filter((l) => {
      const matchesLeague =
        !selectedMainLeague || l.name.startsWith(selectedMainLeague);
      const matchesSeason =
        !selectedSeason || extractYear(l.season || l.name) === selectedSeason;
      return matchesLeague && matchesSeason;
    });
  }, [baseFiltered, selectedMainLeague, selectedSeason]);

  return {
    filteredItems,
    uniqueLeagues,
    availableSeasons,
    selectedMainLeague,
    selectedSeason,
    setSelectedMainLeague,
    setSelectedSeason,
  };
}
