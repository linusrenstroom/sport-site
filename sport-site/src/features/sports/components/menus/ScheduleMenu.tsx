// src/features/schedule/components/ScheduleMenu.tsx
import { useNavigate, useLocation } from "react-router-dom";

export default function ScheduleMenu() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as { sportId?: string | number; leagueId?: string | number } | null;
  const leagueId = state?.leagueId;
  const sportId = state?.sportId;

  const handleBack = () => {
    if (leagueId) {
      navigate(`/sports`, { state: { sportId, leagueId } });
    } else {
      navigate(-1);
    }
  };

  return (
    <header
      className="
        relative w-full border-b border-gray-200 dark:border-gray-700
        pb-4 mb-6 flex items-center justify-between
      "
    >
      {/* 🔙 Tillbaka-knapp — alltid uppe till vänster */}
      <button
        onClick={handleBack}
        className="
          inline-flex items-center gap-2 px-5 py-2 rounded-full
          bg-gradient-to-r from-indigo-500 via-sky-500 to-emerald-500
          text-white font-medium shadow-md hover:shadow-lg
          transition-all duration-300 active:scale-[0.97]
          focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-400
        "
      >
        ← Tillbaka
      </button>

      {/* 🏟️ Titel — centreras automatiskt */}
      <h1
        className="
          absolute left-1/2 -translate-x-1/2 text-3xl font-extrabold
          text-gray-900 dark:text-white tracking-tight
        "
      >
        Spelschema
      </h1>

      {/* Högersida — reserverad för ev. filter / inställningar */}
      <div className="w-[100px]" />
    </header>
  );
}
