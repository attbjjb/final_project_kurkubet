import { loadState, saveState } from './storage.js';

const defaults = {
  city: '',
  weather: null,
  pack: [],
  notes: '',
};

const saved = loadState();

export const state = {
  ...defaults,
  ...(saved || {}),
};

export function persist() {
  saveState({
    city: state.city,
    weather: state.weather,
    pack: state.pack,
    notes: state.notes,
  });
}

export function setCity(city) {
  state.city = city;
  persist();
}

export function setWeather(weather) {
  state.weather = weather;
  persist();
}

export function addPackItem(text) {
  state.pack = [
    ...state.pack,
    { id: crypto.randomUUID?.() || String(Date.now()), text, done: false },
  ];
  persist();
}

export function togglePackItem(id) {
  state.pack = state.pack.map(i => (i.id === id ? { ...i, done: !i.done } : i));
  persist();
}

export function removePackItem(id) {
  state.pack = state.pack.filter(i => i.id !== id);
  persist();
}

export function setNotes(text) {
  state.notes = text;
  persist();
}