import { Routes, Route, Navigate } from "react-router-dom";
import SportsPage from "../features/sports/pages/SportsPage";
import TeamPage from "../features/sports/pages/TeamPage";
import { useTheme } from "../context/ThemeContext";
import LeagueSchedulePage from "../features/sports/pages/LeagueSchedulePage";

export default function App() {
  const { theme, toggleTheme } = useTheme();

  return (
    // 👇 Ta bort bg/text här — de kommer från globals.css
    <div className="min-h-screen transition-colors duration-300">
      {/* 🌙 Växlingsknapp i hörnet */}
      <div className="absolute top-4 right-4 flex items-center gap-2">
        <span className="text-sm select-none">
          {theme === "light" ? "☀️ Light" : "🌙 Dark"}
        </span>

        <button
          onClick={toggleTheme}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-300 focus:outline-none ${
            theme === "dark" ? "bg-blue-500" : "bg-gray-300"
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-300 ${
              theme === "dark" ? "translate-x-6" : "translate-x-1"
            }`}
          />
        </button>
      </div>

      {/* 🧭 Routing */}
      <Routes>
        <Route path="/" element={<SportsPage />} />
        <Route path="/teams/:teamId" element={<TeamPage />} />
        <Route path="/leagues/:leagueId/schedule" element={<LeagueSchedulePage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}
