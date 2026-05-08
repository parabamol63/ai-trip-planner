import { useEffect, useState } from 'react';
import { getWeatherForecast, getWeatherIcon, getWeatherDescription } from '@/service/WeatherApi';
import { isBadWeatherForOutdoor, getWeatherSeverity } from '@/service/ActivityClassifier';
import { X, Minus, Plus } from 'lucide-react';

/**
 * Debug component to check weather for any location
 * Shows current and next 7 days weather
 * Can auto-load weather for trip destination if trip data is provided
 */
function WeatherDebugChecker({ trip = null }) {
    const [latitude, setLatitude] = useState('40.7128');
    const [longitude, setLongitude] = useState('-74.0060');
    const [weatherData, setWeatherData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [isMinimized, setIsMinimized] = useState(false);
    const [isClosed, setIsClosed] = useState(false);
    const [locationName, setLocationName] = useState('New York');

    // Auto-load weather for trip destination on component mount or when trip changes
    useEffect(() => {
        if (trip?.userSelection?.location) {
            const lat = trip.userSelection.location.lat || 40.7128;
            const lng = trip.userSelection.location.lng || -74.0060;
            const name = trip.userSelection.location.label || 'Trip Destination';
            
            setLatitude(lat.toString());
            setLongitude(lng.toString());
            setLocationName(name);
            
            // Auto-fetch weather for this location
            handleCheckWeatherAuto(lat, lng);
        }
    }, [trip]);

    const handleCheckWeather = async () => {
        setLoading(true);
        try {
            const lat = parseFloat(latitude);
            const lon = parseFloat(longitude);
            const data = await getWeatherForecast(lat, lon);
            setWeatherData(data);
        } catch (error) {
            console.error('Error checking weather:', error);
        }
        setLoading(false);
    };

    // Auto-fetch weather without showing loading state
    const handleCheckWeatherAuto = async (lat, lng) => {
        try {
            const data = await getWeatherForecast(lat, lng);
            setWeatherData(data);
        } catch (error) {
            console.error('Error checking weather:', error);
        }
    };

    // If closed, don't render anything
    if (isClosed) {
        return null;
    }

    // If minimized, show only the restore button
    if (isMinimized) {
        return (
            <div className='fixed bottom-4 right-4 z-50'>
                <button
                    onClick={() => setIsMinimized(false)}
                    className='bg-blue-500 text-white px-3 py-2 rounded-lg shadow-lg hover:bg-blue-600 flex items-center gap-2'
                >
                    <Plus size={16} />
                    <span className='text-sm font-semibold'>{locationName}</span>
                </button>
            </div>
        );
    }

    return (
        <div className='fixed bottom-4 right-4 bg-white rounded-lg shadow-xl border-2 border-blue-500 p-4 max-w-md max-h-96 overflow-y-auto z-50'>
            {/* Header with Controls */}
            <div className='flex items-center justify-between mb-3 pb-2 border-b border-gray-200'>
                <div className='flex-1'>
                    <h3 className='font-bold text-blue-600 text-sm'>🌤️ Weather for {locationName}</h3>
                    <p className='text-xs text-gray-500'>Auto-updated</p>
                </div>
                <div className='flex gap-2'>
                    <button
                        onClick={() => setIsMinimized(true)}
                        className='p-1 hover:bg-gray-100 rounded transition-colors'
                        title='Minimize'
                    >
                        <Minus size={16} className='text-gray-600' />
                    </button>
                    <button
                        onClick={() => setIsClosed(true)}
                        className='p-1 hover:bg-gray-100 rounded transition-colors'
                        title='Close'
                    >
                        <X size={16} className='text-gray-600' />
                    </button>
                </div>
            </div>
            
            <div className='space-y-2'>
                <input
                    type="text"
                    placeholder="Latitude"
                    value={latitude}
                    onChange={(e) => setLatitude(e.target.value)}
                    className='w-full px-2 py-1 border rounded text-sm'
                />
                <input
                    type="text"
                    placeholder="Longitude"
                    value={longitude}
                    onChange={(e) => setLongitude(e.target.value)}
                    className='w-full px-2 py-1 border rounded text-sm'
                />
                <button
                    onClick={handleCheckWeather}
                    disabled={loading}
                    className='w-full bg-blue-500 text-white px-3 py-1 rounded text-sm hover:bg-blue-600 disabled:opacity-50'
                >
                    {loading ? 'Checking...' : 'Check Weather'}
                </button>
            </div>

            {weatherData && (
                <div className='space-y-2 text-xs mb-3'>
                    <div className='bg-blue-50 p-2 rounded border border-blue-200'>
                        <h4 className='font-semibold text-blue-700 mb-1'>📍 Current Weather</h4>
                        <p className='text-gray-700'>
                            🌡️ Temp: {weatherData.current?.temperature_2m}°C
                        </p>
                        <p className='text-gray-700'>
                            Code: {weatherData.current?.weather_code} - {getWeatherDescription(weatherData.current?.weather_code)}
                        </p>
                        <p className='text-gray-700'>
                            💨 Wind: {weatherData.current?.wind_speed_10m} km/h
                        </p>
                        <p className='text-gray-700'>
                            💧 Humidity: {weatherData.current?.relative_humidity_2m}%
                        </p>
                        <p className={`font-semibold ${
                            isBadWeatherForOutdoor(weatherData.current?.weather_code) 
                                ? 'text-red-600' 
                                : 'text-green-600'
                        }`}>
                            {isBadWeatherForOutdoor(weatherData.current?.weather_code) 
                                ? '❌ BAD FOR OUTDOOR' 
                                : '✅ GOOD FOR OUTDOOR'}
                        </p>
                    </div>

                    <div className='bg-orange-50 p-2 rounded border border-orange-200'>
                        <h4 className='font-semibold text-orange-700 mb-2'>📅 Next 7 Days</h4>
                        <div className='space-y-1 max-h-48 overflow-y-auto'>
                            {weatherData.daily?.time?.slice(0, 7).map((date, idx) => {
                                const code = weatherData.daily.weather_code[idx];
                                const isBad = isBadWeatherForOutdoor(code);
                                const dateStr = new Date(date).toLocaleDateString('en-US', { 
                                    weekday: 'short', 
                                    month: 'short', 
                                    day: 'numeric' 
                                });
                                
                                return (
                                    <div key={idx} className={`p-1 rounded ${isBad ? 'bg-red-100 border-l-2 border-red-500' : 'bg-green-100 border-l-2 border-green-500'}`}>
                                        <p className='font-semibold'>
                                            Day {idx + 1}: {dateStr} {getWeatherIcon(code)}
                                        </p>
                                        <p className='text-gray-700'>
                                            Code: {code} - {getWeatherDescription(code)}
                                        </p>
                                        <p className='text-gray-700'>
                                            🌡️ {weatherData.daily.temperature_2m_min[idx]}°C - {weatherData.daily.temperature_2m_max[idx]}°C
                                        </p>
                                        {weatherData.daily.precipitation_sum[idx] > 0 && (
                                            <p className='text-gray-700'>💧 {weatherData.daily.precipitation_sum[idx]}mm</p>
                                        )}
                                        <p className={`font-semibold text-xs ${isBad ? 'text-red-600' : 'text-green-600'}`}>
                                            {isBad ? `❌ BAD (${getWeatherSeverity(code)})` : '✅ GOOD'}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default WeatherDebugChecker;
