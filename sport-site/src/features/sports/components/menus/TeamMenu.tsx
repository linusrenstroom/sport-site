import React from "react";
import { useNavigate } from "react-router-dom";

type SubTab =
  | "point"
  | "assist"
  | "scoring"
  | "booking"
  | "send-off"
  | "upcoming"
  | "team-stats"
  | "lineup"
  | "past5"
  | "points-over-time";

type Props = {
  mainTab: "playerStats" | "team";
  subTab: string;
  onMainTabChange: (tab: "playerStats" | "team") => void;
  onSubTabChange: (tab: SubTab) => void;
  teamInfo?: {
    logoUrl?: string | null;
    teamName?: string;
    sportName?: string;
    leagueName?: string;
    gender?: string;
  };
};

export default function TeamMenu({
  mainTab,
  subTab,
  onMainTabChange,
  onSubTabChange,
  teamInfo,
}: Props) {
  const navigate = useNavigate();

  const statTabs = [
    { label: "Poäng", value: "point" },
    { label: "Assist", value: "assist" },
    { label: "Mål", value: "scoring" },
    { label: "Gula kort", value: "booking" },
    { label: "Röda kort", value: "send-off" },
  ] as const;

  const teamTabs = [
    { label: "Kommande matcher", value: "upcoming" },
    { label: "Senast spelade", value: "past5" },
    { label: "Startelva", value: "lineup" },
    { label: "Poängutveckling", value: "points-over-time" },
  ] as const;

  return (
    <div
      className="
        mb-8 p-4 sm:p-6 rounded-2xl
        bg-white/70 dark:bg-[#0B0F1A]/80 backdrop-blur-lg
        border border-gray-200 dark:border-[#1E2533]
        shadow-[0_8px_24px_rgba(0,0,0,0.05)] dark:shadow-[0_8px_24px_rgba(0,0,0,0.7)]
        transition-all duration-300
      "
    >
      {/* 🔙 Tillbaka-knapp */}
      <div className="mb-5">
        <button
          type="button"
          onClick={() => navigate(`/`)}
          className="
            inline-flex items-center gap-1.5
            rounded-full px-4 py-1.5 text-sm font-medium
            bg-gradient-to-r from-indigo-500 to-sky-500 text-white
            hover:opacity-90 active:scale-[0.97]
            transition-all duration-300 shadow-md
          "
        >
          ← Tillbaka
        </button>
      </div>

      {/* 🧠 Laginfo */}
      <div className="flex items-center gap-4 mb-6">
        {teamInfo?.logoUrl && (
          <img
            src={teamInfo.logoUrl}
            alt=""
            className="w-14 h-14 object-contain rounded-full ring-2 ring-indigo-400/40 dark:ring-sky-400/40"
          />
        )}
        <div>
          <h2
            className="
              text-2xl sm:text-3xl font-extrabold
              bg-gradient-to-r from-indigo-400 via-sky-400 to-emerald-400
              bg-clip-text text-transparent
            "
          >
            {teamInfo?.teamName ?? "Lag"}
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {teamInfo?.sportName} • {teamInfo?.leagueName}
            {teamInfo?.gender
              ? ` • ${
                  teamInfo.gender === "men"
                    ? "Herr"
                    : teamInfo.gender === "women"
                    ? "Dam"
                    : teamInfo.gender === "mixed"
                    ? "Mix"
                    : teamInfo.gender
                }`
              : ""}
          </p>
        </div>
      </div>

      {/* ⚽ Huvudflikar */}
      <div
        className="
          flex gap-2 mb-5 p-1 rounded-full
          bg-gray-100/80 dark:bg-[#1E2533]/80 border border-gray-200 dark:border-[#2C3445]
        "
      >
        {[
          { label: "Spelarstatistik", value: "playerStats" },
          { label: "Truppinformation", value: "team" },
        ].map((tab) => {
          const active = mainTab === tab.value;
          return (
            <button
              key={tab.value}
              onClick={() => {
                onMainTabChange(tab.value as "playerStats" | "team");
                onSubTabChange(
                  tab.value === "playerStats" ? "point" : "upcoming"
                );
              }}
              className={`
                flex-1 px-4 py-2 rounded-full text-sm font-semibold transition-all duration-300
                ${
                  active
                    ? "bg-gradient-to-r from-indigo-500 via-sky-500 to-emerald-500 text-white shadow-md scale-[1.02]"
                    : "text-gray-600 dark:text-gray-300 hover:text-indigo-400 hover:bg-gray-200/40 dark:hover:bg-[#2B3242]"
                }
              `}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* 🧩 Underflikar */}
      <div className="flex flex-wrap gap-2">
        {(mainTab === "playerStats" ? statTabs : teamTabs).map((tab) => {
          const active = subTab === tab.value;
          return (
            <button
              key={tab.value}
              onClick={() => onSubTabChange(tab.value)}
              className={`
                relative px-4 py-1.5 rounded-lg text-sm font-medium
                transition-all duration-200
                ${
                  active
                    ? "bg-gradient-to-r from-indigo-500 to-sky-500 text-white shadow-md"
                    : "bg-gray-100/80 dark:bg-[#1E2533]/70 text-gray-700 dark:text-gray-300 hover:bg-gray-200/80 dark:hover:bg-[#2B3242]"
                }
              `}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
