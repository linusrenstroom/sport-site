import { Link } from "react-router-dom";
import { useTheme } from "../../../context/ThemeContext";
import logo from "../../../assets/LogoSportSite.png";

export const Header = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="fixed top-0 left-0 w-full bg-white dark:bg-gray-800 shadow-md z-50">
      <div className="max-w-7xl mx-auto flex items-center justify-between p-4">
        {/* 🏠 Logga (tar dig till sportssidan) */}
        <Link to="/" className="flex items-center space-x-2">
          <img
            src={logo}
            alt="GigaSport logo"
            className="h-12 w-auto transition-transform duration-200 hover:scale-105"
          />
          <span className="text-xl font-bold text-gray-800 dark:text-gray-100 hidden sm:inline">
            GigaSport
          </span>
        </Link>

        {/* 🌙 Växla mellan Dark/Light theme */}
        <div className="flex items-center gap-2">
          <span className="text-sm select-none text-gray-700 dark:text-gray-300">
            {theme === "light" ? "☀️ Light" : "🌙 Dark"}
          </span>

          <button
            onClick={toggleTheme}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-300 focus:outline-none ${
              theme === "dark" ? "bg-blue-500" : "bg-gray-300"
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-300 ${
                theme === "dark" ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
        </div>
      </div>
    </header>
  );
};
