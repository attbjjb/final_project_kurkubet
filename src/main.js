import { state, setCity, setWeather, setNotes, addPackItem } from './state.js';
import { fetchWeather, fetchPlaces } from './api.js';
import {
  renderWeather,
  renderPlaces,
  renderPack,
  bindPackActions,
} from './ui.js';
import { debounce } from './utils.js';

// --- Погода ---
const cityForm = document.getElementById('city-form');
const cityInput = document.getElementById('city-input');
const cityError = document.getElementById('city-error');
const weatherEl = document.getElementById('weather');

cityForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const city = cityInput.value.trim();
  cityError.textContent = '';
  if (!city) {
    cityError.textContent = 'Введите город';
    return;
  }

  weatherEl.innerHTML = '<span class="status">Загрузка погоды...</span>';
  try {
    const w = await fetchWeather(city);
    setCity(city);
    setWeather(w);
    renderWeather(weatherEl);

    // заодно подгрузим достопримечательности
    loadPlaces(city);
  } catch (err) {
    weatherEl.innerHTML = `<span class="status error">${err.message}</span>`;
  }
});

// --- Достопримечательности ---
const placesList = document.getElementById('places-list');
const placesStatus = document.getElementById('places-status');

async function loadPlaces(city) {
  renderPlaces(placesList, placesStatus, [], true, null);
  try {
    const places = await fetchPlaces(city);
    renderPlaces(placesList, placesStatus, places, false, null);
  } catch (err) {
    renderPlaces(placesList, placesStatus, [], false, err.message);
  }
}

// --- Чек-лист ---
const packForm = document.getElementById('pack-form');
const packInput = document.getElementById('pack-input');
const packError = document.getElementById('pack-error');
const packList = document.getElementById('pack-list');

packForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = packInput.value.trim();
  packError.textContent = '';
  if (!text) {
    packError.textContent = 'Введите название вещи';
    return;
  }
  if (text.length < 2) {
    packError.textContent = 'Слишком коротко';
    return;
  }
  addPackItem(text);
  packInput.value = '';
  renderPack(packList);
});

bindPackActions(packList, () => renderPack(packList));

// --- Заметки ---
const notesEl = document.getElementById('notes');
const notesSaved = document.getElementById('notes-saved');

notesEl.value = state.notes || '';
const saveNotes = debounce((value) => {
  setNotes(value);
  notesSaved.textContent = 'Сохранено';
  setTimeout(() => {
    notesSaved.textContent = '';
  }, 1500);
}, 400);

notesEl.addEventListener('input', (e) => saveNotes(e.target.value));

// --- Первичный рендер из localStorage ---
renderWeather(weatherEl);
renderPack(packList);
if (state.city) {
  cityInput.value = state.city;
  loadPlaces(state.city);
}