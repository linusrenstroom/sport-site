// src/features/sports/filters/useLeagueFilters.ts
import { useMemo, useState } from "react";
import type { League } from "../types/leagues";
import type { GenderFilter } from "../types/genderFilter";

export function useLeagueFilters(items: League[], showPlayoffs: boolean, gender: GenderFilter) {
  const [selectedMainLeague, setSelectedMainLeague] = useState<string>(""); 
  const [selectedSeason, setSelectedSeason] = useState<string>("");

  const cleanName = (name: string) => name.replace(/\s?\d{4}$/, "").trim();
  const playoffsRegex = /(Final|Kval)/i;

  const genderMatches = (l: League) => {
    if (gender === "all") return true;
    if (gender === "women") return l.teamClass === "WOMEN";
    if (gender === "men") return l.teamClass === "MEN";
    return true;
  };

  const baseFiltered = useMemo(
    () => items.filter(genderMatches).filter((l) => (showPlayoffs ? playoffsRegex.test(l.name) : !playoffsRegex.test(l.name))),
    [items, showPlayoffs, gender]
  );

  const extractYear = (text?: string): string | null => {
    if (!text) return null;
    const m = text.match(/\b(19|20)\d{2}\b/);
    return m ? m[0] : null;
  };

  const uniqueLeagues = useMemo(() => {
    const names = new Set<string>();
    baseFiltered.forEach((l) => names.add(cleanName(l.name)));
    return Array.from(names).sort();
  }, [baseFiltered]);

  const availableSeasons = useMemo(() => {
    const source = selectedMainLeague
      ? baseFiltered.filter((l) => cleanName(l.name) === selectedMainLeague)
      : baseFiltered;

    const years = new Set<string>();
    source.forEach((l) => {
      const y = extractYear(l.season || l.name);
      if (y) years.add(y);
    });
    return Array.from(years).sort((a, b) => b.localeCompare(a));
  }, [baseFiltered, selectedMainLeague]);

  const filteredItems = useMemo(() => {
    return baseFiltered.filter((l) => {
      const matchesLeague =
        !selectedMainLeague || cleanName(l.name) === selectedMainLeague;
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
