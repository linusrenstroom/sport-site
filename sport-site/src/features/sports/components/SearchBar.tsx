import { useState, useEffect } from "react";

type SearchResult = {
  id: string | number;
  name: string;
  sportName?: string;
  leagueName?: string;
  logoUrl?: string | null;
};

type SearchBarProps = {
  placeholder?: string;
  onSearch: (query: string) => void;
  results?: SearchResult[];
  onSelectResult?: (team: SearchResult) => void;
};

export default function SearchBar({
  placeholder = "Sök lag...",
  onSearch,
  results = [],
  onSelectResult,
}: SearchBarProps) {
  const [query, setQuery] = useState("");

  // 🧠 Debounce — vänta 300 ms innan vi skickar upp söksträngen
  useEffect(() => {
    const handler = setTimeout(() => {
      onSearch(query);
    }, 300);
    return () => clearTimeout(handler);
  }, [query, onSearch]);

  const handleClear = () => {
    setQuery("");
    onSearch("");
  };

  return (
    <div className="relative w-full max-w-md">
      {/* === Sökfält === */}
      <div className="flex items-center gap-2 bg-gray-100 rounded-full px-4 py-2 shadow-sm w-full">
        {/* 🔍 Ikon */}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-5 w-5 text-gray-500"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          aria-hidden="true"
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
          placeholder={placeholder}
          className="flex-1 bg-transparent outline-none text-gray-700 placeholder-gray-400"
        />

        {/* ❌ Rensa */}
        {query && (
          <button
            onClick={handleClear}
            className="text-gray-400 hover:text-gray-600 transition"
            aria-label="Rensa sökfält"
          >
            ✕
          </button>
        )}
      </div>

      {/* === Dropdown med resultat === */}
      {results.length > 0 && query && (
        <div
          className="absolute top-full left-0 mt-2 w-full bg-white rounded-xl shadow-lg max-h-60 overflow-y-auto z-50 border border-gray-100"
          role="listbox"
        >
          {results.map((r) => (
            <button
              key={r.id}
              type="button"
              className="flex items-center gap-3 text-left w-full px-4 py-2 hover:bg-gray-50 transition"
              onClick={() => onSelectResult?.(r)}
              role="option"
            >
              {/* 🧩 Logga */}
              {r.logoUrl && (
                <img
                  src={r.logoUrl}
                  alt=""
                  className="w-6 h-6 object-contain flex-shrink-0 rounded"
                />
              )}

              {/* 🧠 Laginfo */}
              <div className="flex flex-col min-w-0">
                <span className="font-medium text-gray-800 truncate">
                  {r.name}
                </span>

                {(r.sportName || r.leagueName) && (
                  <span className="text-xs text-gray-500 truncate">
                    {r.sportName}{" "}
                    {r.leagueName ? `• ${r.leagueName}` : ""}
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
