import {useNavigate, useLocation} from "react-router-dom"


export default function ContactMenu() {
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
    <nav className="
        w-full flex justify-center sm:justify-start items-center
        py-2 border-b border-gray-200 dark:border-gray-700 mb-8
     " >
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
