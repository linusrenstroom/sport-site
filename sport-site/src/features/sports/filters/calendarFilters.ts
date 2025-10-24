// src/features/sports/filters/calendarFilters.ts

/** Returnerar antalet dagar i en given månad */
export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

/** Returnerar veckodagen (måndag = 1, söndag = 7) för månadens första dag */
export function getStartDayOfMonth(date: Date): number {
  const day = date.getDay();
  return day === 0 ? 7 : day; // gör söndag till 7 i stället för 0
}

/** Genererar en lista med datum (inklusive null för tomma rutor i början av månaden) */
export function generateCalendarDays(currentMonth: Date): (Date | null)[] {
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const daysInMonth = getDaysInMonth(year, month);
  const startDay = getStartDayOfMonth(new Date(year, month, 1));

  const days: (Date | null)[] = [];

  // Lägg till tomma celler innan första dagen
  for (let i = 1; i < startDay; i++) days.push(null);

  // Lägg till riktiga datum
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(new Date(year, month, i));
  }

  return days;
}

/** Returnerar en ny Date för föregående månad */
export function getPrevMonth(current: Date): Date {
  return new Date(current.getFullYear(), current.getMonth() - 1, 1);
}

/** Returnerar en ny Date för nästa månad */
export function getNextMonth(current: Date): Date {
  return new Date(current.getFullYear(), current.getMonth() + 1, 1);
}
