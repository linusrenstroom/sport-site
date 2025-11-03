export type singleDataHook<T> = {
  data: T | null ;
  loading: boolean;
  err: Error | null;
};
