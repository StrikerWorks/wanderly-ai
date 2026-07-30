import { create } from "zustand";
import { emptyTrip, type ChatMessage, type Trip } from "./wanderly-types";

type State = {
  trip: Trip;
  messages: ChatMessage[];
  streaming: boolean;
  streamingText: string;
  updatingTrip: boolean;
  activeDay: number | null;
  queuedPrompt: string | null;
  setTrip: (t: Trip) => void;
  addMessage: (m: ChatMessage) => void;
  setStreaming: (b: boolean) => void;
  appendStream: (s: string) => void;
  resetStream: () => void;
  setUpdatingTrip: (b: boolean) => void;
  setActiveDay: (d: number | null) => void;
  queuePrompt: (s: string | null) => void;
  reset: () => void;

};

export const useWanderly = create<State>((set) => ({
  trip: emptyTrip(),
  messages: [],
  streaming: false,
  streamingText: "",
  updatingTrip: false,
  activeDay: null,
  queuedPrompt: null,
  setTrip: (trip) => set({ trip }),
  addMessage: (m) => set((s) => ({ messages: [...s.messages, m] })),
  setStreaming: (streaming) => set({ streaming }),
  appendStream: (s2) => set((s) => ({ streamingText: s.streamingText + s2 })),
  resetStream: () => set({ streamingText: "" }),
  setUpdatingTrip: (updatingTrip) => set({ updatingTrip }),
  setActiveDay: (activeDay) => set({ activeDay }),
  queuePrompt: (queuedPrompt) => set({ queuedPrompt }),
  reset: () =>
    set({
      trip: emptyTrip(),
      messages: [],
      streamingText: "",
      activeDay: null,
      queuedPrompt: null,
    }),
}));

