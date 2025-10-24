import React from "react";

type Player = {
  id?: string | number;
  name?: string;
  number?: string | number;
  position?: string;
};

type GroupedLine = {
  label: string;
  players: Player[];
};

type Props = {
  loading: boolean;
  error: Error | null;
  lineup: Player[];
  groupedLineup?: { formation: string; grouped: GroupedLine[] } | null;
};

export default function Lineup({ loading, error, lineup, groupedLineup }: Props) {
  if (loading) return <p>Laddar startelva…</p>;
  if (error) return <p className="text-red-600">Fel: {error.message}</p>;
  if (!lineup || lineup.length === 0)
    return <p>Ingen startelva tillgänglig.</p>;

  // Om formation finns så grupperas laguppställningen
  if (groupedLineup) {
    return (
      <div className="flex flex-col items-center gap-6 bg-green-700 text-white rounded-2xl p-6">
        <h4 className="text-lg font-semibold mb-2">
          Formation: {groupedLineup.formation}
        </h4>
        {groupedLineup.grouped.map((line, idx) => (
          <div key={idx} className="flex justify-center gap-3">
            {line.players.map((p) => (
              <div
                key={p.id ?? `${p.name}-${idx}`}
                className="bg-green-900 rounded-full px-3 py-2 text-center text-sm min-w-[80px]"
              >
                <p className="font-semibold">{p.name}</p>
                {p.number && (
                  <p className="text-xs text-gray-300">#{p.number}</p>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
    );
  }

  //Om det inte finns formation i api så listas endast de som startade
  return (
    <ul className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
      {lineup.map((p, i) => (
        <li
          key={p.id ?? i}
          className="bg-gray-50 border rounded-lg p-2 text-sm text-center"
        >
          <p className="font-medium">{p.name ?? "Okänd spelare"}</p>
          {p.position && <p className="text-gray-500 text-xs">{p.position}</p>}
          {p.number && <p className="text-gray-500 text-xs">#{p.number}</p>}
        </li>
      ))}
    </ul>
  );
}
