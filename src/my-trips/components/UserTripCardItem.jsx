import { getBestDestinationPhoto } from '@/service/GlobalApi';
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom';

function UserTripCardItem({trip}) {
  const [photoUrl,setPhotoUrl] = useState();

  useEffect(()=>{
    trip&&GetPlacePhoto();
  },[trip])

  const GetPlacePhoto = async () => {
    if (trip?.coverImageUrl) {
      setPhotoUrl(trip.coverImageUrl)
      return
    }

    const locationLabel = trip?.userSelection?.location?.label
    if (!locationLabel) {
      setPhotoUrl(undefined)
      return
    }

    try {
      const coverImageUrl = await getBestDestinationPhoto(locationLabel)
      setPhotoUrl(coverImageUrl || undefined)
    } catch (error) {
      console.error('Failed to fetch trip card image:', error)
      setPhotoUrl(undefined)
    }
  }
  return (
   <Link to={'/view-trip/'+trip?.id}>
    <div className='hover:scale-105 transition-all hover:shadow-sm'>
     <img src={photoUrl ? photoUrl : '/road-trip-vacation.jpg'} alt={trip?.userSelection?.location?.label || 'Trip destination'} className='rounded-xl h-[200px] w-full object-cover'/>
      <div>
      <h2 className='font-medium text-lg'>{trip?.userSelection?.location?.label}</h2>
      <h2 className="text-sm text-gray-600" >{trip?.userSelection?.noOfDays} Days trip with {trip?.userSelection?.budget} </h2>
      </div>
    </div>
   </Link>
  )
}

export default UserTripCardItem
