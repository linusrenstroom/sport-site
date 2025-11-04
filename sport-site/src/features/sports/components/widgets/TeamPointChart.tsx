import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

type Props = {
  data: { round: number; points: number }[];
  loading?: boolean;
  error?: Error | null;
};

export default function TeamPointsChart({ data, loading, error }: Props) {
  if (loading) return <p className="text-gray-500 dark:text-gray-400">Laddar poängdata...</p>;
  if (error) return <p className="text-red-500">Fel: {error.message}</p>;
  if (!data.length)
    return <p className="text-gray-500 dark:text-gray-400 italic">Ingen data tillgänglig</p>;

  return (
    <section
      className="
        relative overflow-hidden p-5 rounded-2xl border
        bg-white/80 dark:bg-[#0f121a]/90 backdrop-blur-xl
        border-gray-200 dark:border-gray-700
        shadow-lg dark:shadow-2xl
        transition-all duration-300
      "
    >
      <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
        Poängutveckling per omgång
      </h3>

      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="rgba(148,163,184,0.3)" 
          />
          <XAxis
            dataKey="round"
            tick={{ fill: "#6b7280" }}
            label={{
              value: "Omgång",
              position: "insideBottom",
              offset: 5,
              fill: "#6b7280",
            }}
          />
          <YAxis
            tick={{ fill: "#6b7280" }}
            label={{
              value: "Poäng",
              angle: -90,
              position: "insideLeft",
              fill: "#6b7280",
            }}
          />
          <Tooltip
            content={({ label, payload }) => {
              if (!payload || payload.length === 0) return null;
              const points = payload[0].value;
              return (
                <div className="bg-white/90 dark:bg-gray-800/90 border border-gray-200 dark:border-gray-700 p-2 rounded-lg shadow-md text-sm">
                  <div className="font-semibold text-gray-900 dark:text-gray-100">
                    Omgång {label}
                  </div>
                  <div className="text-indigo-600 dark:text-indigo-400">
                    {points} poäng
                  </div>
                </div>
              );
            }}
          />
          <Line
            type="monotone"
            dataKey="points"
            stroke="#6366f1" 
            strokeWidth={3}
            dot={{ r: 2, fill: "#6366f1" }}
            activeDot={{ r: 5, fill: "#0ea5e9" }} 
          />
        </LineChart>
      </ResponsiveContainer>
    </section>
  );
}
