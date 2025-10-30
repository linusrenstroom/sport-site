// src/utils/events.ts
import type { EventItem } from "../types/event-item";
import type { GroupedMatchData } from "../types/grouped-match-data";

/** Gör "+0200" -> "+02:00" så Date kan parsa säkert */
export function toDateMs(raw: string): number {
  const iso = raw?.replace?.(/([+-]\d{2})(\d{2})$/, "$1:$2") ?? raw;
  const ms = new Date(iso).getTime();
  return Number.isNaN(ms) ? 0 : ms;
}

/** Snyggt datum i sv-SE */
export function formatEventDate(raw: string): string {
  const ms = toDateMs(raw);
  if (!ms) return raw;
  return new Date(ms).toLocaleString("sv-SE", {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Bedöm om en match är färdigspelad */
export function isFinished(ev: EventItem): boolean {
  if (ev.status === "FINISHED") return true;
  const hasScores =
    ev.homeTeamScore !== undefined &&
    ev.homeTeamScore !== null &&
    ev.visitingTeamScore !== undefined &&
    ev.visitingTeamScore !== null;
  return hasScores;
}

/** Sortera på startDate, nyast först */
export function sortByStartDateDesc(a: EventItem, b: EventItem): number {
  return toDateMs(b.startDate) - toDateMs(a.startDate);
}

/** Plocka ut de N senaste avklarade matcherna (default 3) */
export function getLatestFinished(
  items: EventItem[],
  n = 3
): EventItem[] {
  return items.filter(isFinished).sort(sortByStartDateDesc).slice(0, n);
}

export function getUpcomingEvents(items: EventItem[], n = 3): EventItem[] {
  const now = Date.now();
  return items
    .filter((ev) => toDateMs(ev.startDate) > now)
    .sort((a, b) => toDateMs(a.startDate) - toDateMs(b.startDate))
    .slice(0, n);
}

export function getEventsForTeam(items: EventItem[], teamId: string | number): EventItem[] {
  return items.filter(
    (ev) =>
      String(ev.homeTeam?.id) === String(teamId) ||
      String(ev.visitingTeam?.id) === String(teamId)
  );
}

export function filterEventsByDate(items: EventItem[], date: Date | null): EventItem[] {
  if (!date) return items;

  // Få YYYY-MM-DD i lokal tid (inte UTC)
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const localDateStr = `${year}-${month}-${day}`; // t.ex. "2025-10-27"

  return items.filter(ev => ev.startDate.startsWith(localDateStr));
}

export function getLeagueDateRange(events: { startDate: string }[]) {
  if (!events.length) return { first: null, last: null };

  const sorted = [...events].sort(
    (a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
  );

  const first = new Date(sorted[0].startDate);
  const last = new Date(sorted[sorted.length - 1].startDate);

  return { first, last };
}


//Funktion som formaterar en uppställning för ett lag
export function groupLineupByFormation(
  players: any[],
  formation: string
): { formation: string; grouped: { label: string; players: any[] }[] } {
  if (!Array.isArray(players) || players.length === 0) {
    return { formation, grouped: [] };
  }


  const parts = formation
    .split("-")
    .map((n) => parseInt(n.trim(), 10))
    .filter((n) => !isNaN(n));


  const goalkeeper = players.find(
    (p) =>
      p.position?.toLowerCase()?.includes("målvakt") ||
      p.position?.toLowerCase()?.includes("goalkeeper") ||
      p.position?.toLowerCase()?.includes("keeper")
  );
  const outfield = goalkeeper
    ? players.filter((p) => p !== goalkeeper)
    : players;


  const grouped: { label: string; players: any[] }[] = [];
  if (goalkeeper) grouped.push({ label: "Målvakt", players: [goalkeeper] });

  let idx = 0;
  const lineLabels = ["Backar", "Mittfältare", "Anfallare"];

  for (let i = 0; i < parts.length; i++) {
    const count = parts[i];
    const label = lineLabels[i] ?? `Lagdel ${i + 1}`;
    const linePlayers = outfield.slice(idx, idx + count);
    idx += count;
    grouped.push({ label, players: linePlayers });
  }


  if (idx < outfield.length) {
    grouped.push({
      label: "Övriga",
      players: outfield.slice(idx),
    });
  }

  return { formation, grouped };
}


export function groupPlayoffEvents(items: EventItem[]): GroupedMatchData[] {
  const groups = new Map<string, EventItem[]>();


  for (const ev of items) {
    const home = ev.homeTeam?.name ?? "(okänt lag)";
    const away = ev.visitingTeam?.name ?? "(okänt lag)";
    const key = [home, away].sort().join(" vs ");
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(ev);
  }

  const results: GroupedMatchData[] = [];

  for (const [key, matches] of groups.entries()) {

    matches.sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());


    const hasUpcoming = matches.some(
      (m) => m.status === "SCHEDULED" || m.status === "UPCOMING"
    );

    const finished = matches.filter((m) => m.status === "FINISHED");

    if (finished.length === 0) {
      results.push({ key, matches, winner: null });
      continue;
    }

    const lastMatch = finished[finished.length - 1];

    let winner: string | null = null;
    if (
      !hasUpcoming &&
      lastMatch.homeTeamScore != null &&
      lastMatch.visitingTeamScore != null
    ) {
      if (lastMatch.homeTeamScore > lastMatch.visitingTeamScore) {
        winner = lastMatch.homeTeam?.name ?? null;
      } else if (lastMatch.visitingTeamScore > lastMatch.homeTeamScore) {
        winner = lastMatch.visitingTeam?.name ?? null;
      }
    }

    results.push({ key, matches, winner });
  }

  return results;
}
