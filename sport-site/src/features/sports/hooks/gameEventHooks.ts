import { useEffect, useState } from "react";
import { SportsApi } from "../api";
import type { EventItem } from "../types/event-item"
import type { GameEvent } from "../types/game-event";


export function useEvents(leagueId: string | number | null) {
  const [data, setData] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<Error | null>(null);

  useEffect(() => {
    let live = true;
    if (!leagueId) {
      setData([]);
      setErr(null);
      setLoading(false);
      return;
    }

    (async () => {
      try {
        setLoading(true);
        const arr = await SportsApi.events(leagueId);
        if (!live) return;
        setData(Array.isArray(arr) ? arr : []);
      } catch (e) {
        if (live) setErr(e as Error);
      } finally {
        if (live) setLoading(false);
      }
    })();
    return () => {
      live = false;
    };
  }, [leagueId]);

  return { data, loading, err };
}


export function useEventById(eventId: string | number | null) {
  const [data, setData] = useState<EventItem | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<Error | null>(null);

  useEffect(() => {
    let live = true;

    if (!eventId) {
      setData(null);
      setErr(null);
      setLoading(false);
      return;
    }

    (async () => {
      try {
        setLoading(true);
        const res = await SportsApi.eventById(eventId);
        if (!live) return;
        setData(res);
      } catch (e) {
        if (live) setErr(e as Error);
      } finally {
        if (live) setLoading(false);
      }
    })();

    return () => { live = false };
  }, [eventId]);

  return { data, loading, err };
}


export function useLatestLineup(
  teamId: string | number | null,
  leagueId: string | number | null
) {
  const [data, setData] = useState<any[]>([]);
  const [formation, setFormation] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<Error | null>(null);

  useEffect(() => {
    let live = true;
    if (!teamId || !leagueId) return;

    (async () => {
      try {
        setLoading(true);

        const events = await SportsApi.events(leagueId, 300);
        if (!Array.isArray(events) || events.length === 0) return;

        
        const sorted = [...events].sort(
          (a, b) =>
            new Date(b.startDate).getTime() - new Date(a.startDate).getTime()
        );

        
        const latest = sorted.find(
          (ev) =>
            (String(ev.homeTeam?.id) === String(teamId) ||
              String(ev.visitingTeam?.id) === String(teamId)) &&
            ev.status === "FINISHED"
        );

        if (!latest) {
          console.warn(" Ingen färdigspelad match hittades för laget:", teamId);
          return;
        }

        
        const eventData = await SportsApi.eventById(latest.id);
        if (!eventData) return;

        const isHome = String(eventData.homeTeam?.id) === String(teamId);
        const lineup = isHome
          ? eventData.homeTeamLineup ?? []
          : eventData.visitingTeamLineup ?? [];

        
        const detectedFormation = isHome
          ? eventData.homeTeamFormation ?? null
          : eventData.visitingTeamFormation ?? null;

        console.log("Hittad formation:", detectedFormation);
        console.log("Lineup från event:", lineup);

        const starters = Array.isArray(lineup)
          ? lineup.filter((p) => p.substitute === false)
          : [];

        const normalized = starters.map((p) => ({
          id: p.id,
          name: p.name,
          number: p.number,
          position: p.playerPosition?.name ?? p.playerPosition?.type ?? "",
          substitute: p.substitute,
        }));

        if (live) {
          setData(normalized);
          setFormation(detectedFormation);
        }
      } catch (e) {
        if (live) {
          setErr(e as Error);
          setData([]);
          setFormation(null);
        }
      } finally {
        if (live) setLoading(false);
      }
    })();

    return () => {
      live = false;
    };
  }, [teamId, leagueId]);

  return { data, formation, loading, err };
}// ============

//Returnerar matchfakta och returnerar typen GameEvent
export function useGameEventById(eventId: string | number | null) {
  const [data, setData] = useState<GameEvent | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<Error | null>(null);

  useEffect(() => {
    let live = true;

    if (!eventId) {
      setData(null);
      setErr(null);
      setLoading(false);
      return;
    }

    (async () => {
      try {
        setLoading(true);
        const res = await SportsApi.eventById(eventId); // 👈 samma API-anrop som i din gamla hook

        if (!live) return;

        // Ibland ligger data inuti "data" beroende på API: t.ex. { data: {...} }
        const payload: GameEvent =
          (res?.data as GameEvent) ?? (res as GameEvent);

        setData(payload);
      } catch (e) {
        if (live) setErr(e as Error);
      } finally {
        if (live) setLoading(false);
      }
    })();

    return () => {
      live = false;
    };
  }, [eventId]);

  return { data, loading, err };
}
