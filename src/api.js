// Open-Meteo: геокодинг + прогноз погоды. Ключи не нужны.
const GEO_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast';

// OpenTripMap: туристические места с категориями. Нужен бесплатный ключ.
const OTM_URL = 'https://api.opentripmap.com/0.1/en/places';
const OTM_KEY = '5ae2e3f221c38a28845f05b68e62d0ead374944245470601243439f9';

const cache = new Map();

// Чёрный список: отсекаем школы, рестораны, театры, «тестовые места» и т.п.
const JUNK = /test|тестов|school|школ|restaurant|ресторан|cafe|кафе|dispensary|cheese|body|village|mall|молл|airport|аэропорт|station|станц|college|колледж|university|университет|hospital|больниц|bank|банк|hotel|отель|hostel|хостел|parking|парковк|ballet|балет|theatre|театр|кукол/i;

export async function fetchWeather(city) {
  const key = city.trim().toLowerCase();
  if (cache.has(key)) return cache.get(key);

  const geoRes = await fetch(
    `${GEO_URL}?name=${encodeURIComponent(city)}&count=1&language=ru&format=json`
  );
  if (!geoRes.ok) throw new Error(`Ошибка геокодинга: ${geoRes.status}`);
  const geo = await geoRes.json();
  if (!geo.results || !geo.results.length) {
    throw new Error('Город не найден');
  }
  const { latitude, longitude, name, country } = geo.results[0];

  const wRes = await fetch(
    `${WEATHER_URL}?latitude=${latitude}&longitude=${longitude}` +
    `&current=temperature_2m,wind_speed_10m,weather_code&timezone=auto`
  );
  if (!wRes.ok) throw new Error(`Ошибка погоды: ${wRes.status}`);
  const w = await wRes.json();

  const result = {
    city: name,
    country,
    temperature: w.current?.temperature_2m,
    wind: w.current?.wind_speed_10m,
    code: w.current?.weather_code,
  };
  cache.set(key, result);
  return result;
}

export async function fetchPlaces(city) {
  const key = `places:${city.trim().toLowerCase()}`;
  if (cache.has(key)) return cache.get(key);

  // 1. Координаты города
  const geoRes = await fetch(
    `${GEO_URL}?name=${encodeURIComponent(city)}&count=1&language=ru&format=json`
  );
  if (!geoRes.ok) throw new Error(`Ошибка геокодинга: ${geoRes.status}`);
  const geo = await geoRes.json();
  if (!geo.results || !geo.results.length) {
    throw new Error('Город не найден');
  }
  const { latitude, longitude } = geo.results[0];

  // 2. Туристические места в радиусе 5 км, рейтинг >= 2, названия на русском
  const url =
    `${OTM_URL}/radius?lat=${latitude}&lon=${longitude}` +
    `&radius=5000&kinds=interesting_places&rate=2` +
    `&format=json&limit=50&lang=ru&apikey=${OTM_KEY}`;

  const res = await fetch(url);
  if (!res.ok) throw new Error(`Ошибка OpenTripMap: ${res.status}`);
  const data = await res.json();

  const items = (Array.isArray(data) ? data : [])
    .filter(p => p.name && p.name.trim())
    .map(p => ({
      title: p.name.trim(),
      dist: p.dist ? Math.round(p.dist) : 0,
      kinds: p.kinds || '',
      rate: p.rate || 0,
    }))
    // только туристические категории
    .filter(p =>
      /museum|monument|architecture|historic|natural|park|religion|cultural|artwork/i.test(p.kinds)
    )
    // отсекаем мусор по названию
    .filter(p => !JUNK.test(p.title))
    // длина названия 4–80 символов
    .filter(p => p.title.length >= 4 && p.title.length <= 80)
    // рейтинг не ниже 2
    .filter(p => p.rate >= 2)
    .map(({ title, dist }) => ({ title, dist }))
    .sort((a, b) => a.dist - b.dist)
    // убираем дубли по названию
    .filter((p, i, arr) => arr.findIndex(x => x.title === p.title) === i)
    .slice(0, 20);

  cache.set(key, items);
  return items;
}