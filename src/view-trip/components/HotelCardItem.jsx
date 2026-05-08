import * as GlobalApi from '@/service/GlobalApi';
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

function HotelCardItem({hotel}) {
    const { GetPlaceDetails, getPhotoUrlFromPlacesResponse } = GlobalApi;

    const [photoUrl,setPhotoUrl] = useState();
    useEffect(()=>{
      hotel&&GetPlacePhoto();
    },[hotel])
  
    const GetPlacePhoto = async () => {
      if (!hotel?.hotelName) {
        setPhotoUrl(undefined)
        return
      }

      try {
        const response = await GetPlaceDetails({ textQuery: hotel.hotelName })
        setPhotoUrl(getPhotoUrlFromPlacesResponse(response) || undefined)
      } catch (error) {
        console.error(`Failed to fetch hotel photo for ${hotel.hotelName}:`, error)
        setPhotoUrl(undefined)
      }
    }



// '/road-trip-vacation.jpg'



  return (
    <Link to={'https://www.google.com/maps/search/?api=1&query='+hotel?.hotelName+ "," +hotel?.hotelAddress} target='_blank'>                 
                          
                              <div className='hover:shadow-lg  hover:scale-105 transition-all  cursor-pointer'>
                            <img src={photoUrl ? photoUrl : '/road-trip-vacation.jpg'} alt={hotel?.hotelName || 'Recommended hotel'} className='rounded-xl h-[180px] w-full object-cover' />
                            <div className='my-3 py-1 flex flex-col gap-2'>
                                <h2 className='font-medium' > {hotel?.hotelName }</h2>
                                <h2 className='text-xs text-gray-500' > 📍 {hotel?.hotelAddress }</h2>
                                <h2 className='text-sm'>💰{hotel?.price}</h2>
                                <h2 className='text-sm'>⭐{hotel?.rating} </h2>
                            </div>
                          </div>

          </Link> 
  )
}

export default HotelCardItem
