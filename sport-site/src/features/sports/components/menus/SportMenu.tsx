import React from "react";

type Sport = {
  id: string | number;
  name: string;
};

type SportMenuProps = {
  items?: Sport[];
  loading?: boolean;
  error?: Error | null;
  selectedSportIdIn?: Sport["id"];
  onChangeOut?: (id: Sport["id"]) => void;
};

export default function SportMenu({
  items = [],
  loading = false,
  error = null,
  selectedSportIdIn,
  onChangeOut,
}: SportMenuProps) {
  if (loading) {
    return <p className="text-gray-500 dark:text-gray-400 animate-pulse">Laddar sporter...</p>;
  }

  if (error) {
    return <p className="text-red-500 font-medium">Fel: {error.message}</p>;
  }

  if (!items.length) {
    return null;
  }

  return (
    <nav
      className="flex flex-wrap gap-3 justify-center md:justify-start"
      aria-label="Sportmeny"
    >
      {items.map((sport) => {
        const active = sport.id === selectedSportIdIn;

        return (
          <button
            key={sport.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChangeOut?.(sport.id)}
            className={`
              relative px-4 py-2.5 rounded-xl font-semibold text-sm sm:text-base
              transition-all duration-300 ease-out cursor-pointer select-none
              border border-transparent
              ${
                active
                  ? // 🔵 Aktiv sport (renare, utan underline)
                    "text-white bg-gradient-to-r from-sky-500 via-indigo-500 to-purple-500 shadow-[0_0_10px_rgba(99,102,241,0.45)] dark:shadow-[0_0_12px_rgba(99,102,241,0.5)] scale-[1.04]"
                  : // ⚪ Inaktiv sport
                    "bg-white/70 text-gray-800 dark:bg-gray-800/70 dark:text-gray-200 hover:bg-gradient-to-r hover:from-gray-100 hover:to-gray-200 dark:hover:from-gray-700 dark:hover:to-gray-800 hover:shadow-md"
              }
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2
              dark:focus-visible:ring-indigo-400 dark:focus-visible:ring-offset-gray-900
            `}
          >
            {sport.name}
          </button>
        );
      })}
    </nav>
  );
}
