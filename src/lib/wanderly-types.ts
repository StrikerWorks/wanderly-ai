export type PinType =
  | "hotel"
  | "restaurant"
  | "landmark"
  | "activity"
  | "airport"
  | "transport";

export type Pin = {
  name: string;
  lat: number;
  lng: number;
  type: PinType;
  day?: number;
  note?: string;
};

export type DayPlan = {
  day: number;
  title?: string;
  date?: string;
  morning?: string;
  afternoon?: string;
  evening?: string;
  pins?: string[];
};

export type Budget = {
  currency?: string;
  total?: number;
  flights?: number;
  hotels?: number;
  food?: number;
  transport?: number;
  activities?: number;
  shopping?: number;
  misc?: number;
};

export type Trip = {
  destination?: string;
  country?: string;
  center?: { lat: number; lng: number };
  duration_days?: number;
  travelers?: number;
  season?: string;
  weather?: string;
  visa?: string;
  language?: string;
  timezone?: string;
  currency?: string;
  budget?: Budget;
  days: DayPlan[];
  pins: Pin[];
  packing: string[];
  tips: string[];
  headline?: string;
};

export const emptyTrip = (): Trip => ({
  days: [],
  pins: [],
  packing: [],
  tips: [],
});

export type ChatMessage = { role: "user" | "assistant"; content: string };
