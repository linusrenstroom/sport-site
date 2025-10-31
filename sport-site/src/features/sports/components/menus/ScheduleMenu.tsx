import { useNavigate, useLocation } from "react-router-dom";

export default function ScheduleMenu() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as { sportId?: string | number; leagueId?: string | number } | null;
  const leagueId = state?.leagueId;
  const sportId = state?.sportId;

  const handleBack = () => {
    if (leagueId) {
      navigate(`/sports`, { state: {sportId, leagueId}});
    } else {
      navigate(-1);
    }
  };

  return (
    <div className="relative left-1/2 right-1/2 -mx-[50vw] w-screen">
      <div className="border-b border-gray-200 bg-white/90 backdrop-blur">
        <div className="grid grid-cols-3 items-center py-3 px-4 sm:px-6 lg:px-8">
          <div className="justify-self-start">
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex items-center gap-1 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 active:scale-[0.98] transition"
              aria-label="Tillbaka"
            >
              <span aria-hidden>←</span> Tillbaka
            </button>
          </div>

          <h1 className="justify-self-center text-lg font-semibold text-gray-800">
            Spelschema
          </h1>

          <div className="justify-self-end" />
        </div>
      </div>
    </div>
  );
}
