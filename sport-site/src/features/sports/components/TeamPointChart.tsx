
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
          <Tooltip />
          <Line
            type="monotone"
            dataKey="points"
            stroke="#6366f1"
            strokeWidth={2}
            dot={{ r: 1 } }
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
