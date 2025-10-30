import { useNavigate, useLocation } from "react-router-dom";

export default function ContactMenu() {
  const navigate = useNavigate();
  const location = useLocation();

  // Hämta ev. skickad state (t.ex. { from: "sports" })
  const from = location.state?.from ?? null;

const handleBack = () => {
  if (from) {
    // 🔙 Gå tillbaka om användaren kom någonstans ifrån
    navigate(-1);
  } else {
    // 🏠 Annars, gå till startsidan (eller valfri fallback)
    navigate("/", { replace: true });
  }
};

  return (
    <nav className="flex items-center justify-between mb-8">
      <button
        onClick={handleBack}
        className="
          inline-flex items-center gap-2 px-4 py-2
          text-sm font-medium text-gray-700
          bg-gray-100 hover:bg-gray-200
          border border-gray-300 rounded-lg
          transition-all duration-200
          dark:bg-gray-800 dark:text-gray-200 dark:border-gray-600 dark:hover:bg-gray-700
        "
      >
        Tillbaka
      </button>

      <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
        Kontaktmeny
      </h2>
    </nav>
  );
}
