// Typen för hur hooks (useSports, useLeagues, useTeams) returnerar data.
// De innehåller själva datan, samt status för laddning och eventuella fel.
export type DataHook<T> = {
  data: T[] | T | null;
  loading: boolean;
  err: Error | null;
};
