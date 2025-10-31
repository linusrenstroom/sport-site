import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import type { Team } from "../../types/teams";

type TeamListProps = {
  items?: Team[];
  loading?: boolean;
  error?: Error | null;
  disabled?: boolean;
  leagueId?: string | number;
  searchQuery?: string;
  sportId?: string | number;
};

export default function TeamList({
  items = [],
  loading = false,
  error = null,
  disabled = false,
  leagueId,
  searchQuery = "",
  sportId,
}: TeamListProps) {
  const navigate = useNavigate();
  const [bgUrl, setBgUrl] = useState<string | null>(null);
  const isPlayoff = items.some((t) => t.opponent);

  useEffect(() => {
    console.log("leagueId:", leagueId ?? "(saknas)");
    console.log("sportId:", sportId ?? "(saknas)");
    console.log("antal lag:", items.length);
  }, [leagueId, sportId, items.length]);

  useEffect(() => {
    if (searchQuery) setBgUrl(null);
  }, [searchQuery]);

  const handleNavigate = (t: any) => {
    navigate(`/teams/${t.id}`, {
      state: {
        teamId: t.id,
        teamName: t.name,
        leagueId,
        sportId,
        logoUrl: t.logos?.small ?? null,
        gender: t.gender ?? null,
        leagueName: t.leagueName ?? null,
        sportName: t.sportName ?? null,
      },
    });
  };

  return (
    <section
      className="
        relative overflow-hidden p-5 rounded-2xl border
        bg-white/80 dark:bg-[#0f121a]/90 backdrop-blur-xl
        border-gray-200 dark:border-gray-700
        shadow-[0_8px_24px_rgba(0,0,0,0.05)] dark:shadow-[0_8px_24px_rgba(0,0,0,0.6)]
        transition-all duration-300
      "
    >
      {bgUrl && (
        <img
          src={bgUrl}
          alt=""
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0 w-full h-full object-contain opacity-10 blur-sm transition-opacity duration-300"
        />
      )}

      <h3
        className="
          text-xl font-bold mb-4 bg-gradient-to-r from-sky-500 to-indigo-500
          bg-clip-text text-transparent tracking-tight
        "
      >
        {isPlayoff ? "Slutspel" : "Tabell"}
      </h3>

      {disabled && <p className="opacity-70">Välj en liga.</p>}
      {!disabled && loading && <p>Laddar…</p>}
      {!disabled && error && <p className="text-red-600">Fel: {error.message}</p>}

      {!disabled && !loading && !error && items.length === 0 && searchQuery && (
        <p className="text-sm text-gray-500 italic">
          Inga lag matchade sökningen “{searchQuery}”.
        </p>
      )}

      {/* === TABELL === */}
      {!disabled && !loading && !error && !isPlayoff && items.length > 0 && (
        <div className="w-full overflow-x-auto">
          <div
            className="
              hidden sm:grid sm:grid-cols-12 text-gray-400 text-sm font-semibold
              border-b border-gray-200 dark:border-gray-700 pb-2 mb-2
            "
          >
            <div className="col-span-6 pl-2">Lag</div>
            <div className="col-span-1 text-center">M</div>
            <div className="col-span-1 text-center">+/−</div>
            <div className="col-span-1 text-center">W</div>
            <div className="col-span-1 text-center">D</div>
            <div className="col-span-1 text-center">L</div>
            <div className="col-span-1 text-center">P</div>
          </div>

          <ul className="flex flex-col divide-y divide-gray-100 dark:divide-gray-800">
            {items.map((t) => (
              <li key={t.id}>
                <button
                  type="button"
                  onClick={() => handleNavigate(t)}
                  onMouseEnter={() => setBgUrl(t.logos?.small ?? null)}
                  onMouseLeave={() => setBgUrl(null)}
                  className="
                    w-full flex flex-col sm:grid sm:grid-cols-12 items-center gap-2 sm:gap-0
                    text-left px-3 py-2.5 rounded-lg
                    transition-all duration-200 ease-out
                    bg-transparent dark:bg-transparent
                    hover:bg-gray-100/60 dark:hover:bg-gray-800/60
                    focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-1
                    group
                  "
                >
                  <div className="flex items-center col-span-6 gap-3 min-w-0">
                    {t.position && (
                      <span
                        className="
                          text-sm font-semibold w-6 text-center text-gray-400
                          group-hover:text-indigo-500 transition-colors
                        "
                      >
                        {t.position}
                      </span>
                    )}
                    {t.logos?.small && (
                      <img
                        src={t.logos.small}
                        alt=""
                        className="h-7 w-7 object-contain rounded-md"
                      />
                    )}
                    <span
                      className="
                        truncate font-medium text-gray-800 dark:text-gray-100
                        group-hover:text-indigo-600 dark:group-hover:text-indigo-400
                        transition-colors
                      "
                    >
                      {t.name}
                    </span>
                  </div>

                  <div className="flex justify-between w-full sm:hidden text-sm text-gray-600 dark:text-gray-400">
                    <span>M: {t.gamesPlayed ?? "-"}</span>
                    <span>+/−: {t.goalDifference ?? "-"}</span>
                    <span>P: {t.points ?? "-"}</span>
                  </div>

                  <div className="hidden sm:flex col-span-6 justify-around text-gray-700 dark:text-gray-200 font-medium">
                    <span className="w-8 text-center">{t.gamesPlayed ?? "-"}</span>
                    <span className="w-8 text-center">{t.goalDifference ?? "-"}</span>
                    <span className="w-8 text-center">{t.won ?? "-"}</span>
                    <span className="w-8 text-center">{t.draw ?? "-"}</span>
                    <span className="w-8 text-center">{t.loss ?? "-"}</span>
                    <span
                      className="
                        w-8 text-center font-semibold text-gray-900 dark:text-white
                        group-hover:text-indigo-600 dark:group-hover:text-indigo-400
                        transition-colors
                      "
                    >
                      {t.points ?? "-"}
                    </span>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* === SLUTSPEL === */}
      {!disabled && !loading && !error && isPlayoff && (
        <ul className="flex flex-col gap-2">
          {items.map((t) => (
            <li key={t.id + (t.opponent || "")}>
              <button
                type="button"
                onClick={() => handleNavigate(t)}
                onMouseEnter={() => setBgUrl(t.logos?.small ?? null)}
                onMouseLeave={() => setBgUrl(null)}
                className="
                  flex items-center justify-between w-full px-4 py-3 rounded-lg border
                  bg-white/70 dark:bg-gray-800/70 backdrop-blur-md
                  border-gray-200 dark:border-gray-700
                  hover:bg-gray-100/60 dark:hover:bg-gray-800/60
                  transition-all duration-200
                "
              >
                <div className="flex items-center gap-3">
                  {t.logos?.small && (
                    <img
                      src={t.logos.small}
                      alt=""
                      className="h-6 w-6 object-contain rounded-md"
                    />
                  )}
                  <span className="font-medium text-gray-800 dark:text-gray-100">
                    {t.name}
                    {t.opponent && ` - ${t.opponent}`}
                  </span>
                </div>
                {t.homeScore !== undefined && t.awayScore !== undefined && (
                  <span className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                    {t.homeScore} – {t.awayScore}
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
