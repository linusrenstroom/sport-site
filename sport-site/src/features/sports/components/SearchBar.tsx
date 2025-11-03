import { useState, useEffect } from "react";
import { useFilteredTeams } from "../hooks";
import { useNavigate } from "react-router-dom";

export default function SearchBar() {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const { filteredTeams } = useFilteredTeams(query);

  // Navigera till lag-sida vid val
  const handleSelectTeam = (team: any) => {
    navigate(`/teams/${team.id}`, {
      state: {
        teamId: team.id,
        teamName: team.name.replace(/\s*\([^)]*\)\s*/g, "").trim(),
        leagueId: team.leagueId,
        leagueName: team.leagueName,
        sportName: team.sportName,
        gender: team.gender,
        logoUrl: team.logoUrl,
      },
    });
    setQuery("");
  };

  const handleClear = () => setQuery("");

  return (
    <div className="relative w-full max-w-md">
      {/* === Inputfält === */}
      <div
        className={`
          flex items-center gap-2 rounded-full px-4 py-2.5 w-full
          bg-white/90 dark:bg-[#0e1117]/80 backdrop-blur-md
          border border-gray-300 dark:border-gray-700
          shadow-[0_0_10px_rgba(0,0,0,0.05)] dark:shadow-[0_0_15px_rgba(0,0,0,0.6)]
          focus-within:ring-2 focus-within:ring-indigo-400 focus-within:ring-offset-0
          transition-all duration-300 ease-in-out
        `}
      >
        {/* 🔍 Ikon */}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-5 w-5 text-gray-500 dark:text-gray-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 104.5 4.5a7.5 7.5 0 0012.15 12.15z"
          />
        </svg>

        {/* ✏️ Input */}
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Sök lag..."
          className="
            flex-1 bg-transparent outline-none 
            text-gray-900 dark:text-gray-100 
            placeholder-gray-400 dark:placeholder-gray-500 
            text-sm sm:text-base
          "
        />

        {/* ❌ Rensa */}
        {query && (
          <button
            onClick={handleClear}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition"
            aria-label="Rensa sökfält"
          >
            ✕
          </button>
        )}
      </div>

      {/* === Dropdown === */}
      {filteredTeams?.length > 0 && query && (
        <div
          className="
            absolute top-full left-0 mt-2 w-full z-50
            bg-white dark:bg-[#11141c]/95
            border border-gray-200 dark:border-gray-700
            rounded-2xl overflow-hidden
            shadow-[0_8px_20px_rgba(0,0,0,0.1)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.7)]
            backdrop-blur-md
            max-h-64 overflow-y-auto
          "
          role="listbox"
        >
          {filteredTeams.map((t: any) => (
            <button
              key={t.id}
              type="button"
              onClick={() => handleSelectTeam(t)}
              role="option"
              className="
                flex items-center gap-3 w-full text-left px-4 py-2.5
                border-b border-gray-100/70 dark:border-gray-800/70
                transition-all duration-200
                hover:bg-gradient-to-r hover:from-sky-500/10 hover:to-indigo-500/10
                dark:hover:from-sky-500/20 dark:hover:to-indigo-500/20
              "
            >
              {t.logoUrl && (
                <img
                  src={t.logoUrl}
                  alt=""
                  className="w-7 h-7 rounded-md object-contain border border-gray-200 dark:border-gray-700"
                />
              )}

              <div className="flex flex-col min-w-0">
                <span className="font-semibold text-gray-900 dark:text-gray-100 truncate">
                  {t.name}
                </span>
                {(t.sportName || t.leagueName) && (
                  <span className="text-xs text-gray-600 dark:text-gray-400 truncate">
                    {t.sportName} {t.leagueName ? `• ${t.leagueName}` : ""}
                  </span>
                )}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
