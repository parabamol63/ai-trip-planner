import { db } from '@/service/firebaseConfig';
import { doc, getDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom';
import { toast } from 'sonner';
import InfoSection from '../components/InfoSection';
import Hotels from '../components/Hotels';
import PlacesToVisit from '../components/PlacesToVisit';
import WeatherWidget from '@/components/custom/WeatherWidget';
import { parseGeoCoordinates } from '@/service/WeatherApi';

function Viewtrip() {

  const {tripId} = useParams();
  const [trip,setTrip] = useState();
  const [weatherTarget, setWeatherTarget] = useState(null);

  useEffect(()=>{
    tripId && GetTripData();
  },[tripId])
  // used to get trip info from firebase

  const GetTripData=async()=>{
    const docRef=doc(db,'AITrips',tripId);
    const docSnap=await getDoc(docRef);

    if(docSnap.exists()){
      console.log("Document:",docSnap.data());
      setTrip(docSnap.data());
     // toast('Trip Found!')
    }
    else{
      console.log("No such Document");
      toast('No trip Found!')
    }
  }

  const fallbackWeatherTarget = trip
    ? (() => {
        const destinationCoordinates =
          parseGeoCoordinates(trip?.userSelection?.location) ||
          parseGeoCoordinates(trip?.TripData?.itinerary?.[0]?.plan?.[0]?.geoCoordinates);

        if (!destinationCoordinates) {
          return null;
        }

        return {
          latitude: destinationCoordinates.latitude,
          longitude: destinationCoordinates.longitude,
          placeName: trip?.userSelection?.location?.label || 'Trip destination',
        };
      })()
    : null;

  const activeWeatherTarget = weatherTarget || fallbackWeatherTarget;

  return (
    <>
      <div className='p-12 md:px-25 lg:px-44 xl:px-56'>
        <InfoSection trip={trip}/>
        <Hotels trip={trip}/>
        <PlacesToVisit trip={trip} onWeatherPreview={setWeatherTarget} />
      </div>
      {activeWeatherTarget && (
        <WeatherWidget
          key={`${activeWeatherTarget.placeName}-${activeWeatherTarget.latitude}-${activeWeatherTarget.longitude}`}
          latitude={activeWeatherTarget.latitude}
          longitude={activeWeatherTarget.longitude}
          placeName={activeWeatherTarget.placeName}
          defaultOpen={Boolean(weatherTarget)}
        />
      )}
    </>
  )
}

export default Viewtrip
