export type DataHook<T> = {
  data: T[] | null ;
  loading: boolean;
  err: Error | null;
};
