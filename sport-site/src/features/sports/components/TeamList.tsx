import React from "react";
import { useNavigate } from "react-router-dom";
import styles from "./TeamList.module.css"; // ⬅️ importera CSS-modulen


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
  leagueId?: string | number;
};

export default function TeamList({
  items = [],
  loading = false,
  error = null,
  disabled = false,
  leagueId,
}: TeamListProps) {
  const navigate = useNavigate();

  return (
    <section className="relative overflow-hidden p-4 border border-gray-200 rounded-lg bg-white">
      <h3 className="text-xl font-bold tracking-tight bg-gradient-to-r from-indigo-600 to-emerald-600 bg-clip-text text-transparent">
        Tabell
      </h3>


      {disabled && <p className="opacity-70">Välj en liga.</p>}
      {!disabled && loading && <p>Laddar tabell…</p>}
      {!disabled && error && <p className="text-red-600">Fel: {error.message}</p>}

      {!disabled && !loading && !error && (
        <ul className="list-none flex flex-col gap-2">
          {items.map((t) => (
            <li key={t.id}>
              <button
                type="button"
                onClick={() =>
                  navigate(`/teams/${t.id}`, { state: { teamName: t.name, leagueId } })
                }
                className="relative flex h-14 w-full items-center justify-between gap-3
             rounded-lg border border-gray-200 bg-white px-3 text-left
             shadow-sm hover:bg-gray-50 overflow-hidden"
              >
                {/* Bakgrundslogo (vattenstämpel) */}
                {t.logos?.small && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 flex items-center justify-end pr-2 opacity-70"
                  >
                    <img
                      src={t.logos.small}
                      alt=""
                      loading="lazy"
                      className="h-10 w-10 object-contain"
                    />
                  </span>
                )}

                {/* Innehåll överst */}
                <span className="relative z-10 flex min-w-0 items-center gap-2">
                  <span className="shrink-0 inline-flex min-w-[2.5rem] justify-center rounded-md bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-700">
                    #{t.position}
                  </span>
                  <span className="truncate font-medium text-gray-800 align-middle">
                    {t.name}
                  </span>
                </span>
              </button>
            </li>
          ))}

          {!items.length && (
            <li>
              <em>Ingen tabell hittades.</em>
            </li>
          )}
        </ul>
      )}
    </section>
  );
}
