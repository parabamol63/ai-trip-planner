import axios from "axios";

// Using Open-Meteo API - Free weather API (no API key required)
const WEATHER_BASE_URL = 'https://api.open-meteo.com/v1/forecast';

// Simple cache to prevent repeated requests
const weatherCache = new Map();
const CACHE_DURATION = 10 * 60 * 1000; // 10 minutes

export const parseGeoCoordinates = (coordinates) => {
    if (!coordinates) {
        return null;
    }

    if (typeof coordinates === 'object') {
        const latitude = Number(coordinates.lat ?? coordinates.latitude);
        const longitude = Number(coordinates.lng ?? coordinates.longitude);

        if (Number.isFinite(latitude) && Number.isFinite(longitude)) {
            return { latitude, longitude };
        }

        return null;
    }

    if (typeof coordinates === 'string') {
        const [latitudeText, longitudeText] = coordinates.split(',').map((value) => value.trim());
        const latitude = Number(latitudeText);
        const longitude = Number(longitudeText);

        if (Number.isFinite(latitude) && Number.isFinite(longitude)) {
            return { latitude, longitude };
        }
    }

    return null;
};

/**
 * Get weather forecast for a location with caching
 * @param {number} latitude - Latitude of the location
 * @param {number} longitude - Longitude of the location
 * @param {number} dayOffset - Days offset from today (0 = today, 1 = tomorrow, etc)
 * @returns {Promise} - Weather forecast data
 */
export const getWeatherForecast = async (latitude, longitude, dayOffset = 0) => {
    try {
        const cacheKey = `${latitude},${longitude},${dayOffset}`;
        
        // Check cache first
        if (weatherCache.has(cacheKey)) {
            const cached = weatherCache.get(cacheKey);
            if (Date.now() - cached.timestamp < CACHE_DURATION) {
                return cached.data;
            }
        }

        const response = await axios.get(WEATHER_BASE_URL, {
            params: {
                latitude: latitude,
                longitude: longitude,
                current: dayOffset === 0 ? 'temperature_2m,weather_code,wind_speed_10m,relative_humidity_2m,apparent_temperature' : '',
                daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum',
                temperature_unit: 'celsius',
                timezone: 'auto',
                forecast_days: Math.max(7, dayOffset + 1)
            },
            timeout: 8000 // 8 second timeout
        });
        
        // If checking a future day, extract that day's data
        if (dayOffset > 0 && response.data.daily) {
            response.data.futureDay = {
                weather_code: response.data.daily.weather_code[dayOffset],
                temperature_max: response.data.daily.temperature_2m_max[dayOffset],
                temperature_min: response.data.daily.temperature_2m_min[dayOffset],
                precipitation: response.data.daily.precipitation_sum[dayOffset],
                date: response.data.daily.time[dayOffset]
            };
        }
        
        // Cache the result
        weatherCache.set(cacheKey, {
            data: response.data,
            timestamp: Date.now()
        });
        
        return response.data;
    } catch (error) {
        if (error.response?.status === 429) {
            console.warn('Rate limit hit on weather API, returning cached or null data');
        }
        console.error('Error fetching weather:', error.message);
        return null;
    }
};

/**
 * Convert WMO weather code to human-readable description
 * @param {number} code - WMO weather code
 * @returns {string} - Weather description
 */
export const getWeatherDescription = (code) => {
    const weatherCodes = {
        0: '☀️ Clear sky',
        1: '🌤️ Mainly clear',
        2: '⛅ Partly cloudy',
        3: '☁️ Overcast',
        45: '🌫️ Foggy',
        48: '🌫️ Depositing rime fog',
        51: '🌧️ Light drizzle',
        53: '🌧️ Moderate drizzle',
        55: '🌧️ Dense drizzle',
        61: '🌧️ Slight rain',
        63: '🌧️ Moderate rain',
        65: '⛈️ Heavy rain',
        71: '❄️ Slight snow',
        73: '❄️ Moderate snow',
        75: '❄️ Heavy snow',
        77: '❄️ Snow grains',
        80: '🌧️ Slight rain showers',
        81: '🌧️ Moderate rain showers',
        82: '⛈️ Violent rain showers',
        85: '❄️ Slight snow showers',
        86: '❄️ Heavy snow showers',
        95: '⛈️ Thunderstorm',
        96: '⛈️ Thunderstorm with slight hail',
        99: '⛈️ Thunderstorm with heavy hail'
    };
    return weatherCodes[code] || '🌤️ Unknown';
};

/**
 * Get weather icon based on weather code
 * @param {number} code - WMO weather code
 * @returns {string} - Emoji icon
 */
export const getWeatherIcon = (code) => {
    if (code === 0) return '☀️';
    if (code === 1 || code === 2) return '🌤️';
    if (code === 3) return '☁️';
    if (code === 45 || code === 48) return '🌫️';
    if (code >= 51 && code <= 67) return '🌧️';
    if (code >= 71 && code <= 86) return '❄️';
    if (code >= 80 && code <= 82) return '🌧️';
    if (code >= 85 && code <= 86) return '❄️';
    if (code >= 95 && code <= 99) return '⛈️';
    return '🌤️';
};
