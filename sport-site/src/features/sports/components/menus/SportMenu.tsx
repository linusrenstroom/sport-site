import React from "react";

// === Typdefinition för en sport ===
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
    return <p>Laddar sporter...</p>;
  }

  if (error) {
    return <p className="text-red-600">Fel: {error.message}</p>;
  }

  if (!items.length) {
    return null;
  }

  return (
    <nav className="flex flex-wrap gap-2" aria-label="Sportmeny">
      {items.map((sport) => {
        const active = sport.id === selectedSportIdIn;

        return (
          <button
            key={sport.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChangeOut?.(sport.id)}
            className={`px-3 py-2 rounded-md border border-gray-200 bg-white text-gray-900 cursor-pointer transition-colors duration-300 hover:bg-gray-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500 focus-visible:outline-offset-2 
              dark:bg-black dark:border-gray-800 dark:text-white dark:hover:bg-[#111]
              ${active ? "bg-blue-50 border-blue-500 text-blue-800 shadow-inner dark:bg-white dark:text-black dark:border-blue-500" : ""}`}
          >
            {sport.name}
          </button>
        );
      })}
    </nav>
  );
}
