import { Routes, Route, Navigate } from "react-router-dom";
import SportsPage from "../features/sports/pages/SportsPage";
import TeamPage from "../features/sports/pages/TeamPage";
import LeagueSchedulePage from "../features/sports/pages/LeagueSchedulePage";
import { Header } from "../features/sports/components/Header";
import GameEventPage from "../features/sports/pages/GameEventPage";
import { Footer } from "../features/sports/components/Footer";
import ContactPage from "../features/sports/pages/ContactPage";
import NonExistingPage from "../features/sports/pages/NonExistingPage";


export default function App() {
  return (
    <div className="min-h-screen transition-colors duration-300 bg-gray-50 dark:bg-gray-900">
      {/* 🔝 Header med logga & dark/light toggle */}
      <Header />

      {/* 📍 Routing */}
      <main className="pt-20 px-4 sm:px-6 lg:px-8">
        <Routes>
          <Route path="/" element={<SportsPage />} />
          <Route path="/teams/:teamId" element={<TeamPage />} />
          <Route
            path="/leagues/:leagueId/schedule"
            element={<LeagueSchedulePage />}
          />
          <Route path="/sports/:leagueId" element={<SportsPage/>}/>
          <Route path="events/:eventId/matchfacts"
          element={<GameEventPage />}
          />
          <Route path="sports"
          element={<SportsPage />}/>
          <Route path="*" element= {<NonExistingPage/>} />

          <Route path="Contact"
          element={<ContactPage/>}/>
          
        </Routes>
      </main>

      <Footer/>
    </div>
  );
}
