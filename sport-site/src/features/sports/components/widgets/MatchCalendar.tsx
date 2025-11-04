import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import { toLocalDateKey } from "../../filters/toLocalDateFilter";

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
      <div
        className="
          relative overflow-hidden p-5 rounded-2xl border
          bg-white/80 dark:bg-[#0f121a]/90 backdrop-blur-xl
          border-gray-200 dark:border-gray-700
          shadow-[0_8px_24px_rgba(0,0,0,0.05)] dark:shadow-[0_8px_24px_rgba(0,0,0,0.6)]
          transition-all duration-300
        "
      >
        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-3 text-center">
          Matcher per datum
        </h3>

        <Calendar
          locale="sv-SE"
          value={date ?? new Date()}
          onChange={(val) => onDateChange(val as Date)}
          showNeighboringMonth={false}
          next2Label={null}
          prev2Label={null}
          minDate={minDate}
          maxDate={maxDate}
          view="month"
          minDetail="month"
          maxDetail="month"
          className="react-calendar-custom"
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
