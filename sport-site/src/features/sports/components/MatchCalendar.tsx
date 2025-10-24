import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import { toLocalDateKey } from "../filters/toLocalDateFilter";



type Props = {
  date: Date | null;
  onDateChange: (date: Date) => void;
  matchDates?: Set<string>;
  minDate?: Date;
  maxDate?: Date;
};

export default function MatchCalendar({
  date,
  onDateChange,
  matchDates,
  minDate,
  maxDate,
}: Props) {
  return (
    <div className="flex justify-center mt-6 mb-4">
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-700 shadow-sm p-4">
        <Calendar
          locale="sv-SE"
          value={date ?? new Date()}
          onChange={(val) => onDateChange(val as Date)}
          showNeighboringMonth={false}
          next2Label={null}
          prev2Label={null}
          minDate={minDate}  // 👈 används här
          maxDate={maxDate}  // 👈 används här
          view="month"
          minDetail="month"
          maxDetail="month"
          tileClassName={({ date }) => {
            const key = toLocalDateKey(date);
            return matchDates?.has(key) ? "has-match" : "no-match";
          }}
          tileDisabled={({ date }) => {
            const key = toLocalDateKey(date);
            return !matchDates?.has(key);
          }}
        />
      </div>
    </div>
  );
}
