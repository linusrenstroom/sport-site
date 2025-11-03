import { Link } from "react-router-dom";
import { useTheme } from "../../../context/ThemeContext";
import logo from "../../../assets/LogoSportSite.png";
import SearchBar from "./SearchBar";

export const Header = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <header
      className="
        fixed top-0 left-0 w-full z-50 
        bg-white/70 dark:bg-gray-900/60 
        backdrop-blur-md border-b border-gray-200/60 dark:border-gray-700/50
        shadow-[0_4px_20px_rgba(0,0,0,0.05)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.4)]
        transition-all duration-300
      "
    >
      <div className="max-w-[1600px] mx-auto flex items-center justify-between px-4 sm:px-8 py-3 gap-4">
        {/* 🔷 Logga */}
        <Link to="/" className="flex items-center space-x-3 group shrink-0">
          <div className="relative">
            <img
              src={logo}
              alt="GigaSport logo"
              className="h-10 w-auto transition-transform duration-300 group-hover:scale-110 drop-shadow-md"
            />
            <div className="absolute -bottom-1 left-0 w-full h-[2px] bg-gradient-to-r from-sky-400 via-indigo-500 to-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-full"></div>
          </div>

          <span
            className="
              text-2xl sm:text-3xl font-extrabold tracking-tight
              bg-gradient-to-r from-sky-400 via-indigo-400 to-purple-400
              bg-clip-text text-transparent
              drop-shadow-[0_0_8px_rgba(56,189,248,0.35)]
              transition-all duration-300 group-hover:scale-[1.08]
            "
          >
            GigaSport
          </span>
        </Link>

        {/* 🔍 Sökfält */}
        <div className="flex-1 max-w-lg mx-4 hidden sm:block">
          <SearchBar />
        </div>

        {/* 🌗 Theme-toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <span className="text-sm font-medium select-none text-gray-700 dark:text-gray-300">
            {theme === "light" ? "☀️ Light" : "🌙 Dark"}
          </span>

          <button
            onClick={toggleTheme}
            className={`relative inline-flex h-7 w-12 items-center rounded-full transition-all duration-300 focus:outline-none ring-2 ring-transparent hover:ring-indigo-400/60 ${
              theme === "dark"
                ? "bg-gradient-to-r from-sky-500 to-indigo-600 shadow-inner shadow-sky-700/30"
                : "bg-gradient-to-r from-gray-300 to-gray-200 shadow-inner"
            }`}
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition-transform duration-300 ${
                theme === "dark" ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
        </div>
      </div>
    </header>
  );
};
