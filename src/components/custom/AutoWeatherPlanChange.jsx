import { useEffect, useState } from 'react';
import { getWeatherForecast, getWeatherIcon } from '@/service/WeatherApi';
import {
  classifyActivity,
  isBadWeatherForOutdoor,
  getWeatherSeverity,
  suggestIndoorAlternatives,
} from '@/service/ActivityClassifier';
import { AlertTriangle, CheckCircle } from 'lucide-react';

const getChangeMessage = (severity, placeName, date) => {
  const messages = {
    mild: `Light rain/drizzle on ${date}. Consider rescheduling "${placeName}" to an indoor activity.`,
    moderate: `Moderate rain on ${date}. Plan suggests shifting "${placeName}" to an indoor alternative.`,
    severe: `Severe weather warning on ${date}. "${placeName}" should be replaced with an indoor plan.`,
  };

  return messages[severity] || '';
};

export const getWeatherPlanChange = async ({ place, day, latitude, longitude, timeTravel }) => {
  if (!latitude || !longitude || !day || !place?.placeName) {
    return null;
  }

  try {
    const dayOffset = Math.max(Number(day) - 1, 0);
    const weatherData = await getWeatherForecast(latitude, longitude, dayOffset);

    if (!weatherData?.daily?.weather_code?.length) {
      return null;
    }

    const weatherCode = weatherData.daily.weather_code[dayOffset];
    if (!isBadWeatherForOutdoor(weatherCode)) {
      return null;
    }

    const activityType = classifyActivity(place.placeName, place.placeDetails);
    if (activityType.indoor) {
      return null;
    }

    const severity = getWeatherSeverity(weatherCode);
    const alternatives = suggestIndoorAlternatives(place.placeName, severity);
    const date = new Date(weatherData.daily.time[dayOffset]);
    const dateStr = date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });

    return {
      shouldChange: true,
      severity,
      weatherCode,
      weatherIcon: getWeatherIcon(weatherCode),
      date: dateStr,
      message: getChangeMessage(severity, place.placeName, dateStr),
      alternatives,
      originalPlace: place.placeName,
      timeTravel,
    };
  } catch (error) {
    console.error('Error checking weather for plan change:', error);
    return null;
  }
};

function AutoWeatherPlanChange({ place, day, latitude, longitude, timeTravel }) {
  const [planChange, setPlanChange] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const loadPlanChange = async () => {
      setLoading(true);
      const nextPlanChange = await getWeatherPlanChange({
        place,
        day,
        latitude,
        longitude,
        timeTravel,
      });

      if (isMounted) {
        setPlanChange(nextPlanChange);
        setLoading(false);
      }
    };

    if (latitude && longitude && day) {
      loadPlanChange();
    } else {
      setLoading(false);
    }

    return () => {
      isMounted = false;
    };
  }, [latitude, longitude, day, place, timeTravel]);

  if (loading || !planChange) {
    return null;
  }

  return (
    <div className='mt-3 rounded-lg border-l-4 border-orange-500 bg-orange-50 p-3 shadow-sm'>
      <div className='flex items-start gap-3'>
        <AlertTriangle size={18} className='mt-0.5 flex-shrink-0 text-orange-600' />
        <div className='flex-1'>
          <h4 className='mb-2 flex items-center gap-2 text-sm font-semibold text-orange-900'>
            {planChange.weatherIcon} Weather Alert for {planChange.date}
          </h4>
          <p className='mb-3 text-xs text-orange-800'>{planChange.message}</p>

          <div className='rounded-md border border-orange-200 bg-white p-2'>
            <p className='mb-2 flex items-center gap-2 text-xs font-semibold text-gray-700'>
              <CheckCircle size={14} className='text-green-600' />
              Suggested Indoor Alternatives:
            </p>
            <ul className='space-y-1'>
              {planChange.alternatives.slice(0, 3).map((alt, idx) => (
                <li key={idx} className='ml-4 text-xs text-gray-700'>
                  • {alt}
                </li>
              ))}
            </ul>
          </div>

          <div className='mt-2 flex items-center gap-2'>
            <div
              className={`h-1.5 flex-1 rounded ${
                planChange.severity === 'mild'
                  ? 'bg-yellow-300'
                  : planChange.severity === 'moderate'
                    ? 'bg-orange-400'
                    : 'bg-red-500'
              }`}
            ></div>
            <span className='text-xs font-semibold capitalize text-gray-600'>
              {planChange.severity} weather impact
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AutoWeatherPlanChange;
