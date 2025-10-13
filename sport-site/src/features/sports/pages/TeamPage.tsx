// src/features/sports/pages/TeamPage.tsx
import { Link, useParams, useLocation } from "react-router-dom";
import { usePlayers } from "../hooks";

type LocState = { teamName?: string; leagueId?: string | number };

export default function TeamPage() {
  const { teamId } = useParams();
  const loc = useLocation() as { state?: LocState };

  // 👇 Lägg till denna rad – hämta leagueId från state:
  const leagueId = loc.state?.leagueId ?? null;

  // 👇 Skicka vidare leagueId till hooken (om din hook tar två argument)
  const { data: players, loading, err } = usePlayers(teamId ?? null, leagueId);

  return (
    <div style={{ padding: 16 }}>
      <p><Link to="/">← Tillbaka</Link></p>
      <h2>{loc.state?.teamName ?? "Lag"}</h2>

      {loading && <p>Laddar spelare…</p>}
      {err && <p style={{ color: "crimson" }}>Fel: {String(err.message ?? err)}</p>}

      {!loading && !err && (
        <table style={{ borderCollapse: "collapse", width: "100%" }}>
          <thead>
            <tr>
              <th style={{ textAlign: "left", padding: ".5rem" }}>#</th>
              <th style={{ textAlign: "left", padding: ".5rem" }}>Namn</th>
              <th style={{ textAlign: "left", padding: ".5rem" }}>Position</th>
              <th style={{ textAlign: "left", padding: ".5rem" }}>Nationalitet</th>
            </tr>
          </thead>
          <tbody>
            {players.map((p) => (
              <tr key={p.id}>
                <td style={{ padding: ".5rem" }}>{p.number ?? "–"}</td>
                <td style={{ padding: ".5rem" }}>{p.name}</td>
                <td style={{ padding: ".5rem" }}>{p.position ?? "–"}</td>
                <td style={{ padding: ".5rem" }}>{p.nationality ?? "–"}</td>
              </tr>
            ))}
            {!players.length && (
              <tr><td colSpan={4} style={{ padding: ".75rem" }}>
                <em>Inga spelare hittades.</em>
              </td></tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}
