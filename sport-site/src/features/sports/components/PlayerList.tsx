// src/features/sports/components/PlayerList.tsx
import React from "react";

type Player = {
  id: string | number;
  name: string;
};

type PlayerListProps = {
  players?: Player[];
  loading?: boolean;
  error?: Error | null;
};

/**
 * Komponent för att visa lista över spelare
 */
export default function PlayerList({
  players = [],
  loading = false,
  error = null,
}: PlayerListProps) {
  if (loading) {
    return <p>Laddar spelare…</p>;
  }

  if (error) {
    return <p style={{ color: "crimson" }}>Fel: {error.message}</p>;
  }

  if (!players.length) {
    return <p><em>Inga spelare hittades.</em></p>;
  }

  return (
    <ul>
      {players.map((p) => (
        <li key={p.id}>{p.name}</li>
      ))}
    </ul>
  );
}
