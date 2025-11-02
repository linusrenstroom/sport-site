
export default function ScheduleMenu() {
  


  return (
    <header
      className="
        relative w-full border-b border-gray-200 dark:border-gray-700
        pb-4 mb-6 flex items-center justify-between
      "
    >
    
      {/* 🏟️ Titel — centreras automatiskt */}
      <h1
        className="
          absolute left-1/2 -translate-x-1/2 text-3xl font-extrabold
          text-gray-900 dark:text-white tracking-tight
        "
      >
        Spelschema
      </h1>

      {/* Högersida — reserverad för ev. filter / inställningar */}
      <div className="w-[100px]" />
    </header>
  );
}
