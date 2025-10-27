// src/features/sports/components/GameEventMenu.tsx
import { useNavigate, useLocation } from "react-router-dom";

export default function GameEventMenu() {
  const navigate = useNavigate();
  const location = useLocation();

  // Om vi skickade med state från ScheduleList (leagueId, leagueName osv)
  const state = location.state as { leagueId?: number | string; leagueName?: string } | null;
  const leagueId = state?.leagueId;

  const handleBack = () => {
    // Om vi vet vilken liga det gällde, gå till schema för den
    if (leagueId) {
      navigate(`/leagues/${leagueId}/schedule`, { state });
    } else {
      // Annars bara gå tillbaka i historiken
      navigate(-1);
    }
  };

  return (
    <nav className="flex items-center justify-between mb-4 border-b border-gray-200 pb-2">
      {/* Tillbaka-knapp */}
      <button
        onClick={handleBack}
        className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-indigo-600 transition"
      >
        <span className="text-lg">←</span> Tillbaka till schema
      </button>

      {/* Meny / knappar */}
      <div className="flex gap-3">
        <button className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-sm hover:bg-indigo-700 transition">
          Händelser
        </button>
        <button className="px-3 py-1.5 rounded-lg bg-gray-100 text-gray-700 text-sm hover:bg-gray-200 transition">
          Statistik
        </button>
        <button className="px-3 py-1.5 rounded-lg bg-gray-100 text-gray-700 text-sm hover:bg-gray-200 transition">
          Kommentarer
        </button>
      </div>
    </nav>
  );
}
