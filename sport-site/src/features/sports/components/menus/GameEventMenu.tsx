// src/features/sports/components/GameEventMenu.tsx
import { useNavigate, useLocation } from "react-router-dom";

type Props = {
  activeTab: "events" | "stats";
  onTabChange: (tab: "events" | "stats") => void;
};

export default function GameEventMenu({ activeTab, onTabChange }: Props) {
  const navigate = useNavigate();
  const location = useLocation();

  const state = location.state as { leagueId?: number | string; leagueName?: string } | null;
  const leagueId = state?.leagueId;

  const handleBack = () => {
    if (leagueId) {
      navigate(`/leagues/${leagueId}/schedule`, { state });
    } else {
      navigate(-1);
    }
  };

  return (
    <nav
      className="
        flex flex-col sm:flex-row sm:items-center sm:justify-between
        gap-4 sm:gap-6
        border-b border-gray-200 dark:border-gray-700 pb-3
        transition-all duration-300
      "
    >
      {/* 🔙 Tillbaka-knapp */}
      <button
        onClick={handleBack}
        className="
          inline-flex items-center gap-2 px-4 py-2 rounded-full
          bg-gradient-to-r from-indigo-500 via-sky-500 to-emerald-500
          text-white font-medium shadow-md hover:shadow-lg
          transition-all duration-300 active:scale-[0.97]
          focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-400
        "
      >
        ← Tillbaka
      </button>

      {/* 🔹 Tabbar */}
      <div className="flex gap-3">
        {[
          { value: "events", label: "Händelser" },
          { value: "stats", label: "Statistik" },
        ].map((tab) => {
          const active = activeTab === tab.value;
          return (
            <button
              key={tab.value}
              onClick={() => onTabChange(tab.value as "events" | "stats")}
              className={`
                px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300
                ${
                  active
                    ? "bg-gradient-to-r from-indigo-500 via-sky-500 to-emerald-500 text-white shadow-md"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                }
              `}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
