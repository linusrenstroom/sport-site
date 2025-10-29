// src/features/sports/components/GameStatistics.tsx
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import type { GameEvent } from "../types/game-event";

type Props = {
    gameEvent: GameEvent | GameEvent[] | null;
    loading?: boolean;
    error?: Error | null;
};

export default function GameStatistics({
    gameEvent,
    loading = false,
    error = null,
}: Props) {
    if (loading) return <p className="text-gray-500">Laddar statistik...</p>;
    if (error) return <p className="text-red-600">Fel: {error.message}</p>;
    if (!gameEvent) return <p>Ingen statistik tillgänglig.</p>;

    const match = Array.isArray(gameEvent) ? gameEvent[0] : gameEvent;
    const stats = match.statistics;
    if (!stats) return <p>Ingen statistik rapporterad för denna match.</p>;

    const homeTeam = match.homeTeam;
    const awayTeam = match.visitingTeam;

    // Bollinnehav för PieChart
    const possession = stats.ballPossession || stats.ballPossession; // fallback
    const possessionData = possession
        ? [
            { name: homeTeam.name, value: possession.homeTeam ?? 0 },
            { name: awayTeam.name, value: possession.visitingTeam ?? 0 },
        ]
        : [];

    const COLORS = ["#4F46E5", "#EC4899"];

    const rows = [
        { label: "Skott på mål", key: "shotsOnGoal" },
        { label: "Frisparkar", key: "freeKicks" },
        { label: "Hörnor", key: "cornerKicks" },
        { label: "Offside", key: "offsides" },
        { label: "Målvaktsräddningar", key: "goalkeeperSaves" },
        { label: "Fouls", key: "fouls" },
    ];

    return (
        <section className="bg-white dark:bg-gray-900 rounded-2xl shadow border border-gray-200 dark:border-gray-700 p-6 mt-6 mx-4 sm:mx-6 lg:mx-8 max-w-5xl">
            <h2 className="text-2xl font-bold text-center mb-2 text-gray-900 dark:text-gray-100">
                Matchstatistik
            </h2>

            {/* === Bollinnehav === */}
            {possessionData.length > 0 && (
                <div className="flex flex-col items-center mb-8">
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4">
                        Bollinnehav
                    </h3>
                    <div className="w-48 h-48">
                        <ResponsiveContainer>
                            <PieChart>
                                <Pie
                                    data={possessionData}
                                    innerRadius={50}
                                    outerRadius={80}
                                    paddingAngle={2}
                                    dataKey="value"
                                >
                                    {possessionData.map((_, i) => (
                                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                                    ))}
                                </Pie>
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="flex justify-between w-56 text-sm font-medium mt-2">
                        <span className="text-indigo-600 dark:text-indigo-400">
                            {homeTeam.name}: {possession?.homeTeam ?? 0}%
                        </span>
                        <span className="text-pink-500 dark:text-pink-400">
                            {awayTeam.name}: {possession?.visitingTeam ?? 0}%
                        </span>
                    </div>
                </div>
            )}

            {/* === Statistikjämförelse === */}
            <div className="overflow-x-auto">
                <table className="w-full text-sm text-gray-700 dark:text-gray-300">
                    <thead>
                        <tr className="border-b border-gray-200 dark:border-gray-700 text-center">
                            <th className="py-2 w-1/3">{homeTeam.name}</th>
                            <th className="py-2 w-1/3 text-gray-500 font-medium">Statistik</th>
                            <th className="py-2 w-1/3">{awayTeam.name}</th>
                        </tr>
                    </thead>

                    <tbody>
                        {rows.map((row) => {
                            const key =
                                row.key === "ballPossession" ? "ballPossession" : row.key;
                            const value =
                                (stats as any)[key] || (stats as any)[row.key as keyof typeof stats];
                            if (!value) return null;

                            const home = value.homeTeam ?? 0;
                            const away =
                                value.visitingTeam ??
                                value.awayTeam ??
                                value.awayteam ??
                                0;

                            const total = home + away || 1;
                            const homePct = Math.round((home / total) * 100);
                            const awayPct = Math.round((away / total) * 100);

                            return (
                                <tr
                                    key={row.key}
                                    className="border-b border-gray-100 dark:border-gray-800 text-center"
                                >
                                    {/* Hemmalag */}
                                    <td className="py-3 w-1/3">
                                        <div className="flex flex-col items-end pr-4">
                                            <span className="font-semibold">{home}</span>
                                            <div className="relative w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden mt-1">
                                                <div
                                                    className="absolute left-0 top-0 h-full bg-indigo-500"
                                                    style={{ width: `${homePct}%` }}
                                                />
                                            </div>
                                        </div>
                                    </td>

                                    <td className="py-3 w-1/3 text-gray-600 dark:text-gray-400 font-medium">
                                        {row.label}
                                    </td>

                                    {/* Bortalag */}
                                    <td className="py-3 w-1/3">
                                        <div className="flex flex-col items-start pl-4">
                                            <span className="font-semibold">{away}</span>
                                            <div className="relative w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden mt-1">
                                                <div
                                                    className="absolute right-0 top-0 h-full bg-pink-500"
                                                    style={{ width: `${awayPct}%` }}
                                                />
                                            </div>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>


            <div className="mt-8 text-sm text-gray-600 dark:text-gray-400 text-center">
                {match.facts?.arena?.name && (
                    <p>
                        🏟️ <span className="font-medium">{match.facts.arena.name}</span>
                        {match.facts.arena.city && `, ${match.facts.arena.city}`}
                    </p>
                )}
                {match.facts?.spectators && (
                    <p>👥 Publik: {match.facts.spectators.toLocaleString("sv-SE")}</p>
                )}
                {match.status === "FINISHED" && (
                    <p className="mt-1 text-green-600 dark:text-green-400 font-medium">
                        Matchen är avslutad
                    </p>
                )}
                {match.status === "ONGOING" && (
                    <p className="mt-1 text-yellow-600 dark:text-yellow-400 font-medium">
                        Matchen pågår
                    </p>
                )}
            </div>
        </section>
    );
}
