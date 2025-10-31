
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
  if (loading) return <p>Laddar poängdata...</p>;
  if (error) return <p className="text-red-500">Fel: {error.message}</p>;
  if (!data.length)
    return <p className="text-gray-500 italic">Ingen data tillgänglig</p>;

  console.log("chart data", data);

  return (
    <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow border border-gray-200 dark:border-gray-700">
      <h3 className="text-xl font-semibold mb-4 text-gray-900 dark:text-gray-100">
        Poängutveckling per omgång
      </h3>

      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            dataKey="round"
            label={{
              value: "Omgång",
              position: "insideBottom",
              offset: -5,
            }}
          />
          <YAxis
            label={{
              value: "Poäng",
              angle: -90,
              position: "insideLeft",
            }}
          />
          <Tooltip
            content={({ label, payload }) => {
              if (!payload || payload.length === 0) return null;
              const points = payload[0].value;
              return (
                <div className="bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 p-2 rounded shadow text-sm">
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
            strokeWidth={2}
            dot={{ r: 1 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
