import { useNavigate, useLocation } from "react-router-dom";

export default function NonExistingMenu() {
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from ?? null;

  const handleBack = () => {
    if (from) {
      navigate(-1);
    } else {
      navigate("/", { replace: true });
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-[70vh] text-center px-4">
      <div className="text-6xl mb-4">😢</div>
      <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
        Oj då! Sidan kunde inte hittas.
      </h2>
      <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md">
        Den sida du försökte nå finns inte eller är tillfälligt otillgänglig.
      </p>
      <button
        onClick={handleBack}
        className="
          px-5 py-2.5 text-sm font-medium rounded-lg
          text-white bg-indigo-600 hover:bg-indigo-700
          transition-all duration-200
          dark:bg-indigo-500 dark:hover:bg-indigo-600
        "
      >
        Tillbaka till startsidan
      </button>
    </div>
  );
}
