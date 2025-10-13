import React, { useState } from "react";
import React from "react";
import styles from "./ListPanel.module.css";
import { useNavigate } from "react-router-dom";

export type Team = {
  id: string | number;
  name: string;
  position?: number;
  logos?: { small?: string };
};

type TeamListProps = {
  items?: Team[];
  loading?: boolean;
  error?: Error | null;
  disabled?: boolean;
  leagueId?: string | number; // 👈 nytt
};

export default function TeamList({
  items = [],
  loading = false,
  error = null,
  disabled = false,
  leagueId
}: TeamListProps) {
  // ⬇️ Bilden som ska visas i sektionens bakgrund
  const [bgUrl, setBgUrl] = useState<string | null>(null);

  const navigate = useNavigate();

  return (
    <section className="relative overflow-hidden p-4 border border-gray-200 rounded-lg bg-white">
      {/* 🔹 Bakgrundsbild för hela blocket */}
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
              key={t.id}
              className="h-14 flex items-center rounded-md border border-gray-100 cursor-pointer bg-transparent"
              onMouseEnter={() => setBgUrl(t.logos?.small ?? null)}
              onMouseLeave={() => setBgUrl(null)}
            >
              <div className="w-full px-4 py-2">
                <span className="font-medium text-gray-800">
                  #{t.position} — {t.name}
            <li key={t.id}>
              <button type="button"
                className={styles.row}
                onClick={() => navigate(`/teams/${t.id}`, { state: { teamName: t.name, leagueId },
                 })}
              >
                <span className={styles.name}>
                  #{t.position} — {t.name} {/* Visa position */}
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
