// ---------------------------------------------
// Weather Station - Script (Enhanced)
// ---------------------------------------------

const API_KEY = 'f8beebbde8mshd08483fa552e1e0p111a01jsn0c16ea518696';
const API_HOST = 'open-weather13.p.rapidapi.com';

const toCelsius = (f) => ((f - 32) * 5 / 9).toFixed(1);
const timeLabel = (unixSeconds) =>
    new Date(unixSeconds * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

const $ = (id) => document.getElementById(id);

async function fetchWeather(city) {
    const url = `https://open-weather13.p.rapidapi.com/city?city=${encodeURIComponent(city)}&lang=EN`;
    const res = await fetch(url, {
        headers: {
            'x-rapidapi-key': API_KEY,
            'x-rapidapi-host': API_HOST,
            'Content-Type': 'application/json',
        },
    });
    if (!res.ok) throw new Error(`Weather lookup failed for ${city} (${res.status})`);
    return res.json();
}

// ---------- Main City Data ----------
async function getWeather(city) {
    $('cityName').textContent = city;
    const hero = document.querySelector('.hero');
    hero?.classList.add('is-loading');

    try {
        const response = await fetchWeather(city);
        renderMain(response, city);
    } catch (err) {
        console.error(err);
        $('cityName').textContent = `${city} — unavailable`;
    } finally {
        hero?.classList.remove('is-loading');
    }
}

function renderMain(response, city) {
    const c = toCelsius;

    // Hero
    $('heroTemp').textContent = c(response.main.temp);
    $('heroFeelsLike').textContent = `${c(response.main.feels_like)}°C`;
    $('heroLow').textContent = `${c(response.main.temp_min)}°C`;
    $('heroHigh').textContent = `${c(response.main.temp_max)}°C`;

    // Panels
    $('temp').textContent = `${c(response.main.temp)}°C`;
    $('temp2').textContent = `${c(response.main.temp)}`;
    $('min_temp').textContent = `${c(response.main.temp_min)}°C`;
    $('max_temp').textContent = `${c(response.main.temp_max)}°C`;
    $('feels_like').textContent = `${c(response.main.feels_like)}°C`;
    $('humidity').textContent = `${response.main.humidity}%`;
    $('humidity2').textContent = `${response.main.humidity}`;
    $('cloud_pct').textContent = `${response.clouds.all}%`;
    $('wind_speed').textContent = `${(response.wind.speed * 3.6).toFixed(1)} km/h`;
    $('wind_speed2').textContent = `${(response.wind.speed * 3.6).toFixed(1)}`;
    $('wind_degrees').textContent = `${response.wind.deg}°`;
    $('sunrise').textContent = timeLabel(response.sys.sunrise);
    $('sunset').textContent = timeLabel(response.sys.sunset);

    // Dials
    $('windLabel').textContent = `${(response.wind.speed * 3.6).toFixed(1)} km/h · ${response.wind.deg}°`;
    $('sunLabel').innerHTML = `${timeLabel(response.sys.sunrise)} &rarr; ${timeLabel(response.sys.sunset)}`;

    updateCompass(response.wind.deg);
    updateSunArc(response.sys.sunrise * 1000, response.sys.sunset * 1000);

    document.title = `${Math.round(c(response.main.temp))}°C · ${city}`;
}

function updateCompass(deg) {
    const needle = $('windNeedle');
    if (needle) needle.style.transform = `rotate(${deg}deg)`;
}

function updateSunArc(sunriseMs, sunsetMs) {
    const dot = $('sunDot');
    if (!dot) return;
    let fraction = (Date.now() - sunriseMs) / (sunsetMs - sunriseMs);
    fraction = Math.max(0, Math.min(1, fraction));
    const angle = Math.PI * (1 - fraction);
    const cx = 60, cy = 60, r = 50;
    dot.setAttribute('cx', cx - r * Math.cos(angle));
    dot.setAttribute('cy', cy - r * Math.sin(angle));
}

// ---------- Station Table ----------
const STATIONS = ['Shanghai', 'Boston', 'Lucknow', 'Kolkata'];

async function loadStations() {
    const rows = document.querySelectorAll('#stationLog tbody tr');
    await Promise.all(
        Array.from(rows).map(async (row) => {
            const city = row.dataset.city;
            try {
                const response = await fetchWeather(city);
                const c = toCelsius;
                const fields = {
                    temp: `${c(response.main.temp)}°C`,
                    feels_like: `${c(response.main.feels_like)}°C`,
                    min_temp: `${c(response.main.temp_min)}°C`,
                    max_temp: `${c(response.main.temp_max)}°C`,
                    humidity: `${response.main.humidity}%`,
                    cloud_pct: `${response.clouds.all}%`,
                    wind_speed: `${(response.wind.speed * 3.6).toFixed(1)} km/h`,
                    wind_degrees: `${response.wind.deg}°`,
                    sunrise: timeLabel(response.sys.sunrise),
                    sunset: timeLabel(response.sys.sunset),
                };
                Object.entries(fields).forEach(([field, value]) => {
                    const cell = row.querySelector(`[data-field="${field}"]`);
                    if (cell) cell.textContent = value;
                });
            } catch (err) {
                console.error(err);
                row.querySelectorAll('td').forEach((td) => { td.textContent = '—'; });
            }
        })
    );
}

// ---------- Event Listeners ----------
$('searchForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const value = $('city').value.trim();
    if (value) getWeather(value);
});

document.querySelectorAll('[data-quick-city]').forEach((link) => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        getWeather(link.dataset.quickCity);
    });
});

// ---------- Initial Load ----------
getWeather('Delhi');
loadStations();