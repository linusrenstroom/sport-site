import { Link } from "react-router-dom";

export const Footer = () => {
  const handleScrollTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="w-full border-t border-gray-300 bg-gray-100 dark:bg-gray-900 dark:border-gray-700 mt-10">
      <div className="max-w-7xl mx-auto py-10 flex flex-col items-center text-center text-gray-700 dark:text-gray-300">
        <h3 className="text-2xl font-semibold mb-4 text-gray-900 dark:text-gray-100">
          GigaSport
        </h3>

        <ul className="flex flex-col sm:flex-row items-center gap-6 text-lg">
          <li>
            <a href="#" className="hover:text-sky-600 transition-colors duration-200">
              Om GigaSport
            </a>
          </li>
          <li>
            <Link
              to="/Contact"
              onClick={handleScrollTop} // 👈 Lägg till scroll här
              className="hover:text-sky-600 transition-colors duration-200"
            >
              Kontakta oss
            </Link>
          </li>
        </ul>

        <p className="text-sm text-gray-500 dark:text-gray-400 mt-6">
          © {new Date().getFullYear()} GigaSport. Alla rättigheter reserverade.
        </p>
      </div>
    </footer>
  );
};
