import { Routes, Route, Navigate } from "react-router-dom";

import SportsPage from "../features/sports/pages/SportsPage";
import TeamPage from "../features/sports/pages/TeamPage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<SportsPage />} />
      <Route path="/teams/:teamId" element={<TeamPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
