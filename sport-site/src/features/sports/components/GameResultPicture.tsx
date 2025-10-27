import type { GameEvent } from "../types/game-event";

type Props = {
  gameId: number | string | null;
  gameEvent: GameEvent | GameEvent[] | null;
  loading?: boolean;
  disabled?: boolean;
  error?: Error | null;
};

export default function GameResultPicture({
  gameId,
  gameEvent,
  loading = false,
  disabled = false,
  error = null,
}: Props) {
  if (disabled) return null;
  if (loading) return <p className="text-gray-500">Laddar matchfakta...</p>;
  if (error) return <p className="text-red-600">Fel: {error.message}</p>;
  if (!gameEvent) return <p>Ingen matchinformation hittades.</p>;

  const match = Array.isArray(gameEvent) ? gameEvent[0] : gameEvent;

  const {
    homeTeam,
    visitingTeam,
    homeTeamScore,
    visitingTeamScore,
    startDate,
    status,
    gameEvents,
  } = match;

  /** Emoji-mappning */
  const getEmoji = (type: string) => {
    switch (type.toUpperCase()) {
      case "GOAL":
        return "⚽";
      case "WARNING":
        return "🟨";
      case "SECOND_WARNING":
      case "RED_CARD":
        return "🟥";
      case "SUBSTITUTION":
        return "🔁";
      default:
        return "•";
    }
  };

  const sortedEvents = [...(gameEvents ?? [])].sort(
    (a, b) => (a.minute ?? 0) - (b.minute ?? 0)
  );

  return (
    <section className="bg-white dark:bg-gray-900 rounded-2xl shadow border border-gray-200 dark:border-gray-700 p-6 mt-6 mx-4 sm:mx-6 lg:mx-8 max-w-5xl">
      <h2 className="text-2xl font-bold text-center mb-6 text-gray-900 dark:text-gray-100">
        Matchfakta
      </h2>

      {/* Matchhuvud */}
      <div className="flex items-center justify-between mb-8">
        {/* Hemmalag */}
        <div className="flex flex-col items-center w-1/3">
          {homeTeam.logo && (
            <img
              src={homeTeam.logo}
              alt={homeTeam.name}
              className="w-16 h-16 object-contain mb-2"
            />
          )}
          <p className="font-semibold text-center">{homeTeam.name}</p>
        </div>

        {/* Resultat */}
        <div className="flex flex-col items-center justify-center">
          <p className="text-4xl font-extrabold text-indigo-600 dark:text-indigo-400">
            {homeTeamScore ?? "-"} – {visitingTeamScore ?? "-"}
          </p>
          <p className="text-sm text-gray-500 uppercase mt-1">
            {status === "FINISHED"
              ? "Slut"
              : status === "ONGOING"
              ? "Pågår"
              : "Ej startad"}
          </p>
          <p className="text-xs text-gray-400 mt-1">
            {new Date(startDate).toLocaleString("sv-SE")}
          </p>
        </div>

        {/* Bortalag */}
        <div className="flex flex-col items-center w-1/3">
          {visitingTeam.logo && (
            <img
              src={visitingTeam.logo}
              alt={visitingTeam.name}
              className="w-16 h-16 object-contain mb-2"
            />
          )}
          <p className="font-semibold text-center">{visitingTeam.name}</p>
        </div>
      </div>

      {/* === Matchhändelser === */}
      {sortedEvents.length > 0 ? (
        <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
          <h3 className="text-lg font-semibold mb-4 text-center">
            Matchhändelser
          </h3>

          <ul className="space-y-3">
            {sortedEvents.map((e, idx) => {
              const isHome = e.team?.id === homeTeam.id;
              const emoji = getEmoji(e.type);
              const isSubstitution =
                e.type?.toUpperCase() === "SUBSTITUTION" &&
                (e.inPlayer || e.outPlayer);

              // 👇 Visa endast resultat i mitten om det är ett mål
              const showScore = e.type?.toUpperCase() === "GOAL";
              const score = showScore
                ? `${e.homeTeamScore ?? "-"}–${e.visitingTeamScore ?? "-"}`
                : "";

              return (
                <li
                  key={idx}
                  className="grid grid-cols-3 items-center text-sm text-gray-700 dark:text-gray-300"
                >
                  {/* === HEMMALAG === */}
                  <div className="flex justify-start items-center gap-2">
                    {isHome && (
                      <>
                        <span>{emoji}</span>
                        <span>{e.minute}'</span>

                        {isSubstitution ? (
                          <div className="flex flex-col text-xs">
                            <span className="text-green-600">
                              ➕ In: {e.inPlayer?.name ?? "Okänd"}
                            </span>
                            <span className="text-red-600">
                              ➖ Ut: {e.outPlayer?.name ?? "Okänd"}
                            </span>
                          </div>
                        ) : (
                          <>
                            <span className="font-medium">{e.player?.name}</span>
                            {e.assistingPlayers?.length ? (
                              <span className="text-gray-500 text-xs">
                                (assist:{" "}
                                {e.assistingPlayers.map((a) => a.name).join(", ")}
                                )
                              </span>
                            ) : null}
                          </>
                        )}
                      </>
                    )}
                  </div>

                  {/* === STÄLLNING (visas bara vid mål) === */}
                  <div className="text-center text-gray-500 text-xs font-medium">
                    {showScore ? score : ""}
                  </div>

                  {/* === BORTALAG === */}
                  <div className="flex justify-end items-center gap-2">
                    {!isHome && (
                      <>
                        <span>{e.minute}'</span>
                        {isSubstitution ? (
                          <div className="flex flex-col text-xs text-right">
                            <span className="text-green-600">
                              ➕ In: {e.inPlayer?.name ?? "Okänd"}
                            </span>
                            <span className="text-red-600">
                              ➖ Ut: {e.outPlayer?.name ?? "Okänd"}
                            </span>
                          </div>
                        ) : (
                          <>
                            <span className="font-medium">{e.player?.name}</span>
                            <span>{emoji}</span>
                            {e.assistingPlayers?.length ? (
                              <span className="text-gray-500 text-xs">
                                (assist:{" "}
                                {e.assistingPlayers.map((a) => a.name).join(", ")}
                                )
                              </span>
                            ) : null}
                          </>
                        )}
                      </>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      ) : (
        <p className="text-sm text-gray-500 text-center mt-4">
          Inga matchhändelser registrerade.
        </p>
      )}
    </section>
  );
}
