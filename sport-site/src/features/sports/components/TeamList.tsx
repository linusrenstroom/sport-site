import React, { useState } from "react";

export type Team = {
  id: string | number;
  name: string;
  position?: number;
  logos?: { small?: string };
  opponent?: string;
  homeScore?: number; // ⬅️ Nytt
  awayScore?: number; // ⬅️ Nytt
};

type TeamListProps = {
  items?: Team[];
  loading?: boolean;
  error?: Error | null;
  disabled?: boolean;
};

export default function TeamList({
  items = [],
  loading = false,
  error = null,
  disabled = false,
}: TeamListProps) {
  const [bgUrl, setBgUrl] = useState<string | null>(null);

  return (
    <section className="relative overflow-hidden p-4 border border-gray-200 rounded-lg bg-white">
      {bgUrl && (
        <img
          src={bgUrl}
          alt=""
          aria-hidden="true"
          className="pointer-events-none select-none
                     absolute inset-0 w-full h-full object-contain
                     opacity-20 transition-opacity duration-300"
        />
      )}

      <h3 className="relative z-10 text-lg font-semibold mb-3">Tabell</h3>

      {disabled && <p className="relative z-10 opacity-70">Välj en liga.</p>}
      {!disabled && loading && <p className="relative z-10">Laddar tabell…</p>}
      {!disabled && error && (
        <p className="relative z-10 text-red-600">Fel: {error.message}</p>
      )}

      {!disabled && !loading && !error && (
        <ul className="relative z-10 flex flex-col gap-2">
          {items.map((t) => (
            <li
              key={t.id + (t.opponent || "")}
              className="h-14 flex items-center rounded-md border border-gray-100 cursor-pointer bg-transparent"
              onMouseEnter={() => setBgUrl(t.logos?.small ?? null)}
              onMouseLeave={() => setBgUrl(null)}
            >
              <div className="w-full px-4 py-2">
                <span className="font-medium text-gray-800">
                  {t.position ? `#${t.position} — ` : ""}
                  {t.name}{" "}
                  {t.opponent ? `- ${t.opponent}` : ""}{" "}
                  {/* ⬅️ Lägg till resultat */}
                  {t.homeScore !== undefined && t.awayScore !== undefined
                    ? `(${t.homeScore}-${t.awayScore})`
                    : ""}
                </span>
              </div>
            </li>
          ))}

          {!items.length && (
            <li className="relative z-10">
              <em>Ingen tabell hittades.</em>
            </li>
          )}
        </ul>
      )}
    </section>
  );
}
