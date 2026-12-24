import { escapeHtml } from './utils.js';
import {
  state,
  togglePackItem,
  removePackItem,
} from './state.js';

const WEATHER_CODES = {
  0: 'Ясно',
  1: 'Малооблачно',
  2: 'Облачно',
  3: 'Пасмурно',
  45: 'Туман',
  48: 'Иней',
  51: 'Морось',
  61: 'Дождь',
  63: 'Дождь',
  65: 'Сильный дождь',
  71: 'Снег',
  73: 'Снег',
  75: 'Сильный снег',
  95: 'Гроза',
};

export function renderWeather(container) {
  const w = state.weather;
  if (!w) {
    container.innerHTML = '<span class="status">Введите город и нажмите «Показать погоду»</span>';
    return;
  }
  const desc = WEATHER_CODES[w.code] || '—';
  container.innerHTML = `
    <div><strong>${escapeHtml(w.city)}</strong>, ${escapeHtml(w.country || '')}</div>
    <div>Температура: <strong>${w.temperature}°C</strong></div>
    <div>Ветер: ${w.wind} км/ч</div>
    <div>${escapeHtml(desc)}</div>
  `;
}

export function renderPlaces(listEl, statusEl, places, loading, error) {
  if (loading) {
    statusEl.textContent = 'Загрузка достопримечательностей...';
    listEl.innerHTML = '';
    return;
  }
  if (error) {
    statusEl.textContent = `Ошибка: ${error}`;
    statusEl.classList.add('error');
    listEl.innerHTML = '';
    return;
  }
  statusEl.classList.remove('error');
  if (!places || !places.length) {
    statusEl.textContent = 'Ничего не найдено';
    listEl.innerHTML = '';
    return;
  }
  statusEl.textContent = `Найдено: ${places.length}`;
  listEl.innerHTML = places
    .map(p => `
      <li>
        <span>${escapeHtml(p.title)}</span>
        <span class="status">${p.dist} м</span>
      </li>
    `)
    .join('');
}

export function renderPack(listEl) {
  if (!state.pack.length) {
    listEl.innerHTML = '<li class="status">Список пуст. Добавьте вещи.</li>';
    return;
  }
  listEl.innerHTML = state.pack
    .map(item => `
      <li class="${item.done ? 'done' : ''}" data-id="${escapeHtml(item.id)}">
        <label>
          <input type="checkbox" ${item.done ? 'checked' : ''} data-action="toggle" />
          <span>${escapeHtml(item.text)}</span>
        </label>
        <button class="btn small danger" data-action="delete">✕</button>
      </li>
    `)
    .join('');
}

export function bindPackActions(listEl, onChange) {
  listEl.addEventListener('change', (e) => {
    if (e.target.dataset.action === 'toggle') {
      const id = e.target.closest('li')?.dataset.id;
      if (id) {
        togglePackItem(id);
        onChange();
      }
    }
  });
  listEl.addEventListener('click', (e) => {
    if (e.target.dataset.action === 'delete') {
      const id = e.target.closest('li')?.dataset.id;
      if (id) {
        removePackItem(id);
        onChange();
      }
    }
  });
}