import { Button } from '@/components/ui/button';
import * as GlobalApi from '@/service/GlobalApi';
import { useEffect, useState } from 'react';
import { FaLocationDot } from 'react-icons/fa6';
import { CloudSun } from 'lucide-react';
import { Link } from 'react-router-dom';
import { parseGeoCoordinates } from '@/service/WeatherApi';

function PlaceCardItem({
  place,
  replacementMeta = null,
  onWeatherPreview = null,
}) {
  const { GetPlaceDetails, getPhotoUrlFromPlacesResponse } = GlobalApi;
  const [photoUrl, setPhotoUrl] = useState();
  const coordinates = parseGeoCoordinates(place?.geoCoordinates);

  useEffect(() => {
    place && GetPlacePhoto();
  }, [place]);

  const GetPlacePhoto = async () => {
    if (replacementMeta) {
      setPhotoUrl(undefined);
      return;
    }

    if (!place?.placeName) {
      setPhotoUrl(undefined);
      return;
    }

    try {
      const response = await GetPlaceDetails({ textQuery: place.placeName });
      setPhotoUrl(getPhotoUrlFromPlacesResponse(response) || undefined);
    } catch (error) {
      console.error(`Failed to fetch place photo for ${place.placeName}:`, error);
      setPhotoUrl(undefined);
    }
  };

  const cardContent = (
    <div
      className={`my-4 h-full gap-3 rounded-lg border p-2 transition-all hover:shadow-md ${
        replacementMeta
          ? 'cursor-default border-orange-200 bg-orange-50/60'
          : 'cursor-pointer bg-gray-50 hover:scale-105'
      } md:flex ${replacementMeta ? 'md:min-h-[250px]' : 'md:min-h-[205px] md:max-h-[205px]'}`}
    >
      <div className='w-full md:max-w-[220px] md:min-w-[220px]'>
        <img
          src={photoUrl ? photoUrl : '/road-trip-vacation.jpg'}
          alt={place?.placeName || 'Trip destination'}
          className='h-[200px] w-full rounded-xl object-cover'
        />
      </div>
      <div className={`flex min-w-0 flex-1 flex-col gap-2 ${replacementMeta ? '' : 'overflow-hidden'}`}>
        {replacementMeta && (
          <div className='inline-flex w-fit rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold text-orange-700'>
            Weather-safe suggestion
          </div>
        )}
        <h2 className={`${replacementMeta ? '' : 'line-clamp-2'} font-bold`}>{place.placeName}</h2>
        <p className={`text-sm text-gray-500 ${replacementMeta ? 'line-clamp-3' : ''}`}>
          {place.placeDetails}
        </p>
        {replacementMeta ? (
          <>
            <div className='mt-auto rounded-lg border border-orange-200 bg-white px-3 py-2'>
              <p className='text-[11px] font-semibold uppercase tracking-wide text-gray-500'>
                Indoor alternatives
              </p>
              <p className='mt-1 line-clamp-2 text-sm text-gray-700'>
                {replacementMeta.alternatives.slice(0, 2).join(' • ')}
              </p>
            </div>
          </>
        ) : (
          <>
            <h2 className='text-sm text-blue-700'>{place.ticketPricing}</h2>
            <h2 className='text-sm text-yellow-500'>⭐{place.rating}</h2>
          </>
        )}
      </div>
      <div className='mt-auto flex self-end md:self-center'>
        {coordinates && onWeatherPreview && (
          <Button
            type='button'
            variant='outline'
            className='mr-2 rounded-full'
            onClick={() =>
              onWeatherPreview({
                latitude: coordinates.latitude,
                longitude: coordinates.longitude,
                placeName: place?.placeName,
              })
            }
          >
            <CloudSun size={16} />
          </Button>
        )}
        {!replacementMeta && coordinates && (
          <Link
            to={`https://www.google.com/maps/search/?api=1&query=${place?.placeName},${place?.geoCoordinates}`}
            target='_blank'
          >
            <Button className='rounded-full'>
              <FaLocationDot />
            </Button>
          </Link>
        )}
        {replacementMeta && (
          <Button type='button' variant='outline' className='rounded-full' disabled>
            <FaLocationDot />
          </Button>
        )}
      </div>
    </div>
  );

  if (replacementMeta || !coordinates) {
    return <div>{cardContent}</div>;
  }

  return <div>{cardContent}</div>;
}

export default PlaceCardItem;
