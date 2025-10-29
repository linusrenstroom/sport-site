import { Link } from "react-router-dom";
import { useTheme } from "../../../context/ThemeContext";
import logo from "../../../assets/LogoSportSite.png";

export const Header = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <header
      className="
        fixed top-0 left-0 w-full 
        bg-gradient-to-r from-gray-50 via-white to-gray-50 
        dark:from-gray-900 dark:via-gray-800 dark:to-gray-900
        shadow-lg backdrop-blur-sm
        border-b border-gray-200 dark:border-gray-700
        z-50
      "
    >
      <div
        className="
          w-full max-w-[1600px] mx-auto 
          flex items-center justify-between 
          px-6 py-3 sm:px-10
        "
      >
        {/* 🏠 Logga (tar dig till sportssidan) */}
        <Link to="/" className="flex items-center space-x-3 group">
          <img
            src={logo}
            alt="GigaSport logo"
            className="h-10 w-auto transition-transform duration-300 group-hover:scale-110"
          />
          <span
            className="
              text-2xl sm:text-3xl font-extrabold tracking-tight
              bg-gradient-to-r from-indigo-400 via-sky-400 to-emerald-400
              bg-clip-text text-transparent
              drop-shadow-[0_0_6px_rgba(56,189,248,0.35)]
              transition-transform duration-300 group-hover:scale-[1.08]
            "
          >
            GigaSport
          </span>
        </Link>

        {/* 🌙 Växla mellan Dark/Light theme */}
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium select-none text-gray-700 dark:text-gray-300">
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
