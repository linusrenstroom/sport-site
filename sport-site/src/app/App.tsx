import { Routes, Route, Navigate } from "react-router-dom";

import SportsPage from "../features/sports/pages/SportsPage";
import TeamPage from "../features/sports/pages/TeamPage";
import LeagueSchedulePage from "../features/sports/pages/LeagueSchedulePage";


export default function App() {
  return (
    <Routes>
      <Route path="/" element={<SportsPage />} />
      <Route path="/teams/:teamId" element={<TeamPage />} />
      <Route path="/leagues/:leagueId/schedule" element={<LeagueSchedulePage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
