//typ som behövs för att få ut ett game event.

export type singleDataHook<T> = {
  data: T | null ;
  loading: boolean;
  err: Error | null;
};
