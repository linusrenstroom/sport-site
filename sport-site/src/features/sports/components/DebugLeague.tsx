import { useEffect } from "react";
import { api } from "../../../lib/fetcher";

  
import { inspectLeague } from "../api"; // justera vägen om din api-fil ligger på annan plats

export default function DebugLeague({ leagueId }: { leagueId: number }) {
  useEffect(() => {
    if (!leagueId) return; // om ingen liga är vald, gör inget
    inspectLeague(leagueId); // 👉 anropa din funktion här
  }, [leagueId]);

  return (
    <section>
      <h3>Debug League</h3>
      <p>Konsollen visar detaljer för liga {leagueId}</p>
    </section>
  );
}
