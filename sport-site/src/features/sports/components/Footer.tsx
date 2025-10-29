export const Footer = () => {
  return (
    <footer
      className="
        w-full mt-10 border-t border-gray-700
        bg-gray-900 text-gray-300
        dark:bg-gray-800 dark:text-gray-400
      "
    >
      <div
        className="
          max-w-7xl mx-auto px-6 py-10
          grid grid-cols-1 sm:grid-cols-3 gap-8
        "
      >
        {/* === Kolumn 1: About === */}
        <div>
          <h3 className="text-lg font-semibold text-white mb-3">Om GigaSport</h3>
          <ul className="space-y-2 text-sm">
            <li><a href="#" className="hover:text-sky-400 transition">Integritetspolicy</a></li>
            <li><a href="#" className="hover:text-sky-400 transition">Användarvillkor</a></li>
            <li><a href="#" className="hover:text-sky-400 transition">Cookiepolicy</a></li>
          </ul>
        </div>

        {/* === Kolumn 2: Följ oss === */}
        <div>
          <h3 className="text-lg font-semibold text-white mb-3">Följ oss</h3>
          <ul className="space-y-2 text-sm">
            <li><a href="#" className="hover:text-sky-400 transition">Facebook</a></li>
            <li><a href="#" className="hover:text-sky-400 transition">Instagram</a></li>
            <li><a href="#" className="hover:text-sky-400 transition">Twitter</a></li>
            <li><a href="#" className="hover:text-sky-400 transition">YouTube</a></li>
          </ul>
        </div>

        {/* === Kolumn 3: Appar === */}
        <div>
          <h3 className="text-lg font-semibold text-white mb-3">Ladda ner appen</h3>
          <div className="flex flex-col sm:flex-row gap-3">
            <img
              src="https://upload.wikimedia.org/wikipedia/commons/5/5f/Available_on_the_App_Store_%28black%29_SVG.svg"
              alt="App Store"
              className="h-10 w-auto opacity-90 hover:opacity-100 transition"
            />
            <img
              src="https://upload.wikimedia.org/wikipedia/commons/c/cd/Get_it_on_Google_play.svg"
              alt="Google Play"
              className="h-10 w-auto opacity-90 hover:opacity-100 transition"
            />
          </div>
        </div>
      </div>

      {/* === Copyrighthänvisning === */}
      <div className="border-t border-gray-700 text-center py-4 text-sm text-gray-500">
        © {new Date().getFullYear()} GigaSport. Alla rättigheter reserverade.
      </div>
    </footer>
  );
};
