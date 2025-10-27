import type {EventItem} from "./event-item"

export type GroupedMatchData = {
  key: string;
  matches: EventItem[];
  winner?: string | null;
};