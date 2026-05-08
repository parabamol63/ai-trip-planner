import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CloudSun } from 'lucide-react';
import PlaceCardItem from './PlaceCardItem';
import { parseGeoCoordinates } from '@/service/WeatherApi';
import { getWeatherPlanChange } from '@/components/custom/AutoWeatherPlanChange';

const severityRank = {
  mild: 1,
  moderate: 2,
  severe: 3,
};

function PlacesToVisit({ trip, onWeatherPreview }) {
  const [dayWeatherPlans, setDayWeatherPlans] = useState({});
  const [openAdjustedDays, setOpenAdjustedDays] = useState({});

  const itinerary = trip?.TripData?.itinerary || [];

  useEffect(() => {
    let isMounted = true;

    const loadDayWeatherPlans = async () => {
      const nextPlans = {};

      for (const dayItem of itinerary) {
        const placeChanges = {};
        let strongestSeverity = null;
        let headlineMessage = '';
        let headlineDate = '';
        let headlineIcon = '';

        const planEntries = Array.isArray(dayItem?.plan) ? dayItem.plan : [];

        for (let placeIndex = 0; placeIndex < planEntries.length; placeIndex += 1) {
          const place = planEntries[placeIndex];
          const coordinates = parseGeoCoordinates(place?.geoCoordinates);

          if (!coordinates) {
            continue;
          }

          const planChange = await getWeatherPlanChange({
            place,
            day: Number(dayItem?.day),
            latitude: coordinates.latitude,
            longitude: coordinates.longitude,
            timeTravel: place?.timeTravel,
          });

          if (planChange?.shouldChange) {
            placeChanges[placeIndex] = planChange;

            if (
              !strongestSeverity ||
              severityRank[planChange.severity] > severityRank[strongestSeverity]
            ) {
              strongestSeverity = planChange.severity;
              headlineMessage = planChange.message;
              headlineDate = planChange.date;
              headlineIcon = planChange.weatherIcon;
            }
          }
        }

        if (Object.keys(placeChanges).length > 0) {
          nextPlans[dayItem.day] = {
            severity: strongestSeverity,
            message: headlineMessage,
            date: headlineDate,
            weatherIcon: headlineIcon,
            changes: placeChanges,
          };
        }
      }

      if (isMounted) {
        setDayWeatherPlans(nextPlans);
      }
    };

    if (itinerary.length > 0) {
      loadDayWeatherPlans();
    } else {
      setDayWeatherPlans({});
    }

    return () => {
      isMounted = false;
    };
  }, [itinerary]);

  const hasAdjustedDays = useMemo(
    () => Object.keys(dayWeatherPlans).length > 0,
    [dayWeatherPlans]
  );

  const setDayPlanView = (day, value) => {
    setOpenAdjustedDays((current) => ({
      ...current,
      [day]: value === 'weather-safe',
    }));
  };

  const buildAdjustedPlace = (place) => ({
    ...place,
    placeName: `${place.placeName} (Weather-safe option)`,
    placeDetails:
      'Outdoor stop paused for this forecast. Explore one of the indoor alternatives below for this time slot instead.',
    ticketPricing: 'Indoor alternatives suggested',
    rating: place?.rating || 'N/A',
  });

  return (
    <div>
      <h2 className='font-bold text-xl'>Places to Visit</h2>
      {hasAdjustedDays && (
        <div className='mt-4 rounded-2xl border border-sky-200 bg-sky-50 p-4 text-sm text-sky-900'>
          <div className='flex items-start gap-3'>
            <CloudSun className='mt-0.5 text-sky-600' size={18} />
            <div>
              <p className='font-semibold'>Weather-aware plan updates are available.</p>
              <p className='mt-1 text-sky-800'>
                Your saved trip is unchanged. You can open a weather-safe version for affected days only.
              </p>
            </div>
          </div>
        </div>
      )}
      <div className='mt-4'>
        {itinerary.map((item, dayIndex) => {
          const dayPlan = dayWeatherPlans[item?.day];
          const showAdjusted = Boolean(openAdjustedDays[item?.day]);

          return (
            <div key={`day-${item?.day ?? dayIndex}`} className='mt-8 first:mt-0'>
              <div className='mb-4 flex flex-col gap-3'>
                <h2 className='font-medium text-lg'>Day {item?.day}</h2>
                {dayPlan && (
                  <div className='max-w-[520px] rounded-2xl border border-orange-200 bg-orange-50 p-4'>
                    <div className='flex items-start gap-3'>
                      <AlertTriangle size={18} className='mt-0.5 text-orange-600' />
                      <div>
                        <p className='font-semibold text-orange-900'>
                          {dayPlan.weatherIcon} Weather-adjusted plan available
                        </p>
                        <p className='mt-1 text-sm text-orange-800'>{dayPlan.message}</p>
                      </div>
                    </div>
                    <div className='mt-3 flex flex-col gap-2 sm:flex-row sm:items-center'>
                      <label
                        htmlFor={`day-plan-mode-${item?.day}`}
                        className='text-sm font-medium text-orange-900'
                      >
                        Plan view
                      </label>
                      <select
                        id={`day-plan-mode-${item?.day}`}
                        value={showAdjusted ? 'weather-safe' : 'original'}
                        onChange={(event) => setDayPlanView(item?.day, event.target.value)}
                        className='w-full rounded-full border border-orange-200 bg-white px-4 py-2 text-sm text-orange-800 outline-none transition focus:border-orange-400 sm:w-[240px]'
                      >
                        <option value='original'>Original Plan</option>
                        <option value='weather-safe'>
                          Weather-Safe Plan{dayPlan.date ? ` (${dayPlan.date})` : ''}
                        </option>
                      </select>
                    </div>
                  </div>
                )}
              </div>

              <div className='grid gap-4 md:grid-cols-2'>
                {item.plan?.map((place, placeIndex) => {
                  const planChange = dayPlan?.changes?.[placeIndex];
                  const displayPlace =
                    showAdjusted && planChange ? buildAdjustedPlace(place) : place;

                  return (
                    <div
                      key={`day-${item?.day ?? dayIndex}-place-${place?.placeName ?? placeIndex}`}
                      className='my-3 h-full'
                    >
                      <h2 className='font-medium text-sm text-orange-600'>{place.timeTravel}</h2>
                      <PlaceCardItem
                        place={displayPlace}
                        replacementMeta={showAdjusted ? planChange : null}
                        onWeatherPreview={onWeatherPreview}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default PlacesToVisit;
