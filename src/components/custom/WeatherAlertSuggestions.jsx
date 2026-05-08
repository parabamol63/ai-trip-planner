import { useEffect, useState } from 'react';
import { getWeatherForecast, getWeatherIcon } from '@/service/WeatherApi';
import { classifyActivity, isBadWeatherForOutdoor, getWeatherSeverity, suggestIndoorAlternatives } from '@/service/ActivityClassifier';
import { AlertCircle, Lightbulb } from 'lucide-react';

function WeatherAlertSuggestions({ place, latitude, longitude }) {
    const [weatherAlert, setWeatherAlert] = useState(null);
    const [suggestions, setSuggestions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isExpanded] = useState(false);

    const checkWeatherAlerts = async () => {
        setLoading(true);
        try {
            const weatherData = await getWeatherForecast(latitude, longitude);
            
            if (!weatherData || !weatherData.current) {
                setLoading(false);
                return;
            }
            
            const currentWeather = weatherData.current.weather_code;
            
            // Check if it's bad weather
            if (isBadWeatherForOutdoor(currentWeather)) {
                // Classify the activity
                const activityType = classifyActivity(place.placeName, place.placeDetails);
                
                // If it's an outdoor activity, show alert
                if (!activityType.indoor) {
                    const severity = getWeatherSeverity(currentWeather);
                    const alternatives = suggestIndoorAlternatives(place.placeName, severity);
                    
                    setWeatherAlert({
                        severity,
                        weatherCode: currentWeather,
                        message: getSeverityMessage(severity),
                        icon: getWeatherIcon(currentWeather)
                    });
                    
                    setSuggestions(alternatives);
                }
            }
        } catch (error) {
            console.error('Error checking weather alerts:', error);
        }
        setLoading(false);
    };

    // Only fetch when expanded
    useEffect(() => {
        if (isExpanded && !weatherAlert) {
            checkWeatherAlerts();
        }
    }, [isExpanded]);

    const getSeverityMessage = (severity) => {
        const messages = {
            mild: '⚠️ Light rain/drizzle detected. Consider having a backup indoor plan.',
            moderate: '🌧️ Moderate rain detected. Consider shifting to indoor activities.',
            severe: '⛈️ Severe weather alert! Heavy rain/snow/storm. Strongly recommend indoor activities.'
        };
        return messages[severity] || '';
    };

    if (!weatherAlert && !isExpanded) {
        return null;
    }

    if (loading) {
        return (
            <div className='mt-4 rounded-lg border-2 border-orange-300 bg-orange-50 p-3'>
                <p className='text-sm text-orange-700'>Checking weather alerts...</p>
            </div>
        );
    }

    if (!weatherAlert) {
        return null;
    }

    return (
        <div className='mt-4 rounded-lg border-2 border-orange-300 bg-gradient-to-br from-orange-50 to-red-50 p-4'>
            {/* Alert Section */}
            <div className='flex items-start gap-3 mb-4'>
                <AlertCircle className='text-orange-600 flex-shrink-0 mt-1' size={20} />
                <div className='flex-1'>
                    <h3 className='font-bold text-orange-900 text-sm mb-1'>
                        Weather Alert for {place.placeName}
                    </h3>
                    <p className='text-orange-800 text-sm'>{weatherAlert.message}</p>
                </div>
            </div>

            {/* Suggestions Section */}
            <div className='bg-white rounded-lg p-3 border border-orange-200'>
                <div className='flex items-center gap-2 mb-2'>
                    <Lightbulb size={16} className='text-amber-600' />
                    <h4 className='font-semibold text-gray-800 text-sm'>Suggested Indoor Alternatives:</h4>
                </div>
                <ul className='space-y-1'>
                    {suggestions.map((suggestion, idx) => (
                        <li key={idx} className='text-sm text-gray-700 flex items-start gap-2'>
                            <span className='text-amber-600 font-bold'>•</span>
                            <span>{suggestion}</span>
                        </li>
                    ))}
                </ul>
            </div>

            {/* Severity Indicator */}
            <div className='mt-3 flex items-center gap-2'>
                <div className={`h-2 flex-1 rounded ${
                    weatherAlert.severity === 'mild' ? 'bg-yellow-300' :
                    weatherAlert.severity === 'moderate' ? 'bg-orange-400' :
                    'bg-red-500'
                }`}></div>
                <span className='text-xs font-semibold text-gray-600 capitalize'>
                    {weatherAlert.severity} weather
                </span>
            </div>
        </div>
    );
}

export default WeatherAlertSuggestions;
