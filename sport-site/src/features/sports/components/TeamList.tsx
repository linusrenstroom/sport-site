import React, { useState, useEffect } from "react"; // 🧩 lade till useEffect
import { useNavigate } from "react-router-dom";

export type Team = {
  loss: string | number;
  draw: string | number;
  won: string | number;
  goalDifference: string | number;
  points: string | number;
  gamesPlayed: string | number;
  id: string | number;
  name: string;
  position?: number;
  logos?: { small?: string };
  opponent?: string;
  homeScore?: number;
  awayScore?: number;
};

type TeamListProps = {
  items?: Team[];
  loading?: boolean;
  error?: Error | null;
  disabled?: boolean;
  leagueId?: string | number;
  searchQuery?: string; // 🧩 nytt — används för att visa feedback när man söker
};

export default function TeamList({
  items = [],
  loading = false,
  error = null,
  disabled = false,
  leagueId,
  searchQuery = "", // 🧩 nytt defaultvärde
}: TeamListProps) {
  const navigate = useNavigate();
  const [bgUrl, setBgUrl] = useState<string | null>(null);
  const isPlayoff = items.some((t) => t.opponent);

  // 🧩 liten effekt för att animera bakgrundsloggan vid sökning (valfritt)
  useEffect(() => {
    if (searchQuery) {
      setBgUrl(null);
    }
  }, [searchQuery]);

  return (
    <section className="relative overflow-hidden p-4 border border-gray-200 rounded-2xl bg-white shadow-sm">
      {/* Bakgrundslogo */}
      {bgUrl && (
        <img
          src={bgUrl}
          alt=""
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0 w-full h-full object-contain opacity-10 blur-sm transition-opacity duration-300"
        />
      )}

      <h3 className="text-xl font-bold mb-4 bg-gradient-to-r from-indigo-600 to-emerald-600 bg-clip-text text-transparent">
        {isPlayoff ? "Slutspel" : "Tabell"}
      </h3>

      {/* Status */}
      {disabled && <p className="opacity-70">Välj en liga.</p>}
      {!disabled && loading && <p>Laddar…</p>}
      {!disabled && error && <p className="text-red-600">Fel: {error.message}</p>}

      {/* 🧩 Feedback vid sökning */}
      {!disabled && !loading && !error && items.length === 0 && searchQuery && (
        <p className="text-sm text-gray-500 italic">
          Inga lag matchade sökningen “{searchQuery}”.
        </p>
      )}

      {/* === TABELL (ej slutspel) === */}
      {!disabled && !loading && !error && !isPlayoff && items.length > 0 && (
        <div className="w-full overflow-x-auto">
          {/* Rubriker */}
          <div className="hidden sm:grid sm:grid-cols-12 text-gray-500 text-sm font-semibold border-b border-gray-300 pb-2 mb-2">
            <div className="col-span-6 pl-2">Lag</div>
            <div className="col-span-1 text-center">M</div>
            <div className="col-span-1 text-center">+/−</div>
            <div className="col-span-1 text-center">W</div>
            <div className="col-span-1 text-center">D</div>
            <div className="col-span-1 text-center">L</div>
            <div className="col-span-1 text-center">P</div>
          </div>

          <ul className="flex flex-col divide-y divide-gray-100">
            {items.map((t) => (
              <li key={t.id}>
                <button
                  type="button"
                  onClick={() =>
                    navigate(`/teams/${t.id}`, {
                      state: { teamName: t.name, leagueId },
                    })
                  }
                  onMouseEnter={() => setBgUrl(t.logos?.small ?? null)}
                  onMouseLeave={() => setBgUrl(null)}
                  className="w-full flex flex-col sm:grid sm:grid-cols-12 items-center gap-2 sm:gap-0 text-left px-2 py-2 rounded-lg hover:bg-gray-50 transition-all duration-150 active:scale-[0.99]"
                >
                  {/* Laginfo */}
                  <div className="flex items-center col-span-6 gap-2 min-w-0">
                    {t.position && (
                      <span className="text-sm text-gray-500 font-medium w-6 text-center">
                        {t.position}
                      </span>
                    )}
                    {t.logos?.small && (
                      <img
                        src={t.logos.small}
                        alt=""
                        className="h-6 w-6 object-contain"
                      />
                    )}
                    <span className="truncate font-medium text-gray-800">
                      {t.name}
                    </span>
                  </div>

                  {/* Statistikkolumner */}
                  <div className="flex justify-between w-full sm:hidden text-sm text-gray-600">
                    <span>M: {t.gamesPlayed ?? "-"}</span>
                    <span>+/−: {t.goalDifference ?? "-"}</span>
                    <span>P: {t.points ?? "-"}</span>
                  </div>

                  <div className="hidden sm:flex col-span-6 justify-around text-gray-700 font-medium">
                    <span className="w-8 text-center">{t.gamesPlayed ?? "-"}</span>
                    <span className="w-8 text-center">{t.goalDifference ?? "-"}</span>
                    <span className="w-8 text-center">{t.won ?? "-"}</span>
                    <span className="w-8 text-center">{t.draw ?? "-"}</span>
                    <span className="w-8 text-center">{t.loss ?? "-"}</span>
                    <span className="w-8 text-center font-semibold text-gray-900">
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
                onClick={() =>
                  navigate(`/teams/${t.id}`, {
                    state: { teamName: t.name, leagueId },
                  })
                }
                onMouseEnter={() => setBgUrl(t.logos?.small ?? null)}
                onMouseLeave={() => setBgUrl(null)}
                className="flex items-center justify-between w-full px-4 py-3 rounded-lg border border-gray-100 bg-white shadow-sm hover:shadow-md transition-all duration-150 hover:bg-gray-50"
              >
                <div className="flex items-center gap-2">
                  {t.logos?.small && (
                    <img
                      src={t.logos.small}
                      alt=""
                      className="h-6 w-6 object-contain"
                    />
                  )}
                  <span className="font-medium text-gray-800">
                    {t.name}
                    {t.opponent && ` - ${t.opponent}`}
                  </span>
                </div>
                {t.homeScore !== undefined && t.awayScore !== undefined && (
                  <span className="text-sm font-semibold text-gray-700">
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
