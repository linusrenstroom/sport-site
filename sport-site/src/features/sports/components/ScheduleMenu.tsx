// src/features/schedule/components/ScheduleMenu.tsx
import { useNavigate } from "react-router-dom";

export default function ScheduleMenu() {
  const navigate = useNavigate();

  return (
    // Full-bleed wrapper (täcker hela viewportens bredd även om sidan har padding)
    <div className="relative left-1/2 right-1/2 -mx-[50vw] w-screen">
      {/* Själva menyraden */}
      <div className="border-b border-gray-200 bg-white/90 backdrop-blur">
        <div className="grid grid-cols-3 items-center py-3 px-4 sm:px-6 lg:px-8">
          {/* Vänster: Tillbaka-knapp */}
          <div className="justify-self-start">
            <button
              type="button"
              onClick={() => navigate(-1)} // eller "/" om du alltid vill hem
              className="inline-flex items-center gap-1 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 active:scale-[0.98] transition"
              aria-label="Tillbaka"
            >
              <span aria-hidden>←</span> Tillbaka
            </button>
          </div>

          {/* Mitten: Titel */}
          <h1 className="justify-self-center text-lg font-semibold text-gray-800">
            SpelSchema
          </h1>

          {/* Höger: tom plats för ev. framtida knappar/filters */}
          <div className="justify-self-end" />
        </div>
      </div>
    </div>
  );
}
