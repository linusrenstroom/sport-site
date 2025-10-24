import React, { useState, useRef, useEffect } from "react";
import {
  generateCalendarDays,
  getPrevMonth,
  getNextMonth,
} from "../filters/calendarFilters";

type Props = {
  date: Date | null;
  onDateChange: (date: Date) => void;
};

export default function DateFilter({ date, onDateChange }: Props) {
  const [showCalendar, setShowCalendar] = useState(false);
  const [currentMonth, setCurrentMonth] = useState<Date>(
    date ? new Date(date) : new Date()
  );
  const ref = useRef<HTMLDivElement>(null);

  // Stäng popupen när man klickar utanför
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setShowCalendar(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Formatera datumet i knappen
  const formattedDate = date
    ? date.toLocaleDateString("sv-SE", { dateStyle: "medium" })
    : "Välj datum";

  // Skapa kalenderdagarna med vår helper
  const days = generateCalendarDays(currentMonth);

  const handlePrevMonth = () => setCurrentMonth(getPrevMonth(currentMonth));
  const handleNextMonth = () => setCurrentMonth(getNextMonth(currentMonth));

  const handleSelectDate = (selected: Date) => {
    onDateChange(selected);
    setShowCalendar(false);
  };

  return (
    <div className="flex justify-center mt-6 mb-4 relative" ref={ref}>
      <button
        type="button"
        onClick={() => setShowCalendar((prev) => !prev)}
        className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium shadow-sm hover:bg-gray-50"
      >
        {formattedDate}
      </button>

      {showCalendar && (
        <div className="absolute top-12 bg-white border rounded-lg shadow-lg p-3 z-50">
          <div className="flex items-center justify-between mb-2">
            <button
              onClick={handlePrevMonth}
              className="px-2 text-gray-600 hover:text-black"
            >
              ←
            </button>
            <span className="font-medium capitalize">
              {currentMonth.toLocaleDateString("sv-SE", {
                month: "long",
                year: "numeric",
              })}
            </span>
            <button
              onClick={handleNextMonth}
              className="px-2 text-gray-600 hover:text-black"
            >
              →
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-sm">
            {["M", "T", "O", "T", "F", "L", "S"].map((d) => (
              <div key={d} className="font-semibold text-gray-600">
                {d}
              </div>
            ))}
            {days.map((day, idx) =>
              day ? (
                <button
                  key={idx}
                  onClick={() => handleSelectDate(day)}
                  className={`p-1 rounded-md ${
                    date && day.toDateString() === date.toDateString()
                      ? "bg-blue-500 text-white"
                      : "hover:bg-gray-100"
                  }`}
                >
                  {day.getDate()}
                </button>
              ) : (
                <div key={idx} />
              )
            )}
          </div>
        </div>
      )}
    </div>
  );
}
