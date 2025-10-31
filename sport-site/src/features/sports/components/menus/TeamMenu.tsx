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
        { label: "Senast spelade matcher", value: "past5" },
        { label: "Senaste startelva", value: "lineup" },
        { label: "Poängutveckling", value: "points-over-time" },
    ] as const;

    return (
        <div className="mb-8">

            <div className="justify-self-start">
                <button
                    type="button"
                    onClick={() =>
                        navigate(`/`)}
                    className="inline-flex items-center gap-1 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 active:scale-[0.98] transition"
                    aria-label="Tillbaka"
                >
                    <span aria-hidden>←</span> Tillbaka
                </button>
            </div>

            <div className="flex items-center gap-3 mb-6">
                {teamInfo?.logoUrl && (
                    <img
                        src={teamInfo.logoUrl}
                        alt=""
                        className="w-10 h-10 object-contain rounded"
                    />
                )}
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">
                        {teamInfo?.teamName ?? "Lag"}
                    </h2>
                    <p className="text-sm text-gray-500">
                        {teamInfo?.sportName} • {teamInfo?.leagueName}
                        {teamInfo?.gender
                            ? ` • ${teamInfo.gender === "men"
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


            <div className="sticky top-0 z-20 bg-white pb-2 border-b border-gray-200 mb-4">
                <div className="flex gap-3">
                    {[
                        { label: "Spelarstatistik", value: "playerStats" },
                        { label: "Truppinformation", value: "team" },
                    ].map((tab) => (
                        <button
                            key={tab.value}
                            onClick={() => {
                                onMainTabChange(tab.value as "playerStats" | "team");
                                onSubTabChange(tab.value === "playerStats" ? "point" : "upcoming");
                            }}
                            className={`relative px-5 py-2 rounded-md text-sm font-semibold transition-colors duration-200
                ${mainTab === tab.value
                                    ? "text-indigo-600"
                                    : "text-gray-500 hover:text-indigo-500"
                                }`}
                        >
                            {tab.label}
                            {mainTab === tab.value && (
                                <span className="absolute bottom-0 left-0 w-full h-[2px] bg-indigo-600 rounded-t-md transition-all duration-300" />
                            )}
                        </button>
                    ))}
                </div>
            </div>

            {/* 🔹 UNDERFLIKAR */}
            <div className="flex gap-2 mb-3">
                {(mainTab === "playerStats" ? statTabs : teamTabs).map((tab) => (
                    <button
                        key={tab.value}
                        onClick={() => onSubTabChange(tab.value)}
                        className={`relative px-4 py-1.5 rounded-md text-sm font-medium transition-all duration-200
              ${subTab === tab.value
                                ? "text-indigo-600 bg-indigo-50 shadow-sm"
                                : "text-gray-600 hover:text-indigo-500 hover:bg-gray-50"
                            }`}
                    >
                        {tab.label}
                        {subTab === tab.value && (
                            <span className="absolute bottom-0 left-0 w-full h-[2px] bg-indigo-600 rounded-t-md" />
                        )}
                    </button>
                ))}
            </div>
        </div>
    );
}
