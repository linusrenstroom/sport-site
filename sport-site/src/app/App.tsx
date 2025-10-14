import DebugLeague from "../features/sports/components/DebugLeague.tsx";
import SportsPage from "../features/sports/pages/SportsPage.tsx";

export default function App() {
  return (
    <>
      {/* Debug-komponent som loggar allt från ligan med id 137510 */}
      <DebugLeague leagueId={137510} />
      <DebugLeague leagueId={87302} />
      <DebugLeague leagueId={ 137756} />

     
      {/* Din vanliga sida */}
      <SportsPage />
    </>
  );
}
