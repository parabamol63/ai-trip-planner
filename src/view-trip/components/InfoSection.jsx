import { Button } from '@/components/ui/button';
import { useEffect, useState } from 'react'
import { IoMdSend } from "react-icons/io";
import { getBestDestinationPhoto } from '@/service/GlobalApi';
import { toast } from 'sonner';

function InfoSection({trip}) {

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
      const bestPhotoUrl = await getBestDestinationPhoto(locationLabel)
      setPhotoUrl(bestPhotoUrl || undefined)
    } catch (error) {
      console.error('Failed to fetch destination photo:', error)
      setPhotoUrl(undefined)
    }
  }

  const handleShareTrip = async () => {
    if (!trip?.id) {
      toast.error('Trip link is not ready yet.');
      return;
    }

    const tripUrl = `${window.location.origin}/view-trip/${trip.id}`;
    const shareData = {
      title: `${trip?.userSelection?.location?.label || 'My Trip'} - Orbit Odyssey`,
      text: `Check out this trip plan for ${trip?.userSelection?.location?.label || 'my destination'}.`,
      url: tripUrl,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
        return;
      }

      await navigator.clipboard.writeText(tripUrl);
      toast.success('Trip link copied to clipboard.');
    } catch (error) {
      if (error?.name === 'AbortError') {
        return;
      }

      try {
        await navigator.clipboard.writeText(tripUrl);
        toast.success('Trip link copied to clipboard.');
      } catch (clipboardError) {
        console.error('Failed to share trip:', clipboardError);
        toast.error('Unable to share this trip right now.');
      }
    }
  };

  return (
    <div className='space-y-5'>   
        <div className='overflow-hidden rounded-2xl border bg-white shadow-sm'>
          <img src={photoUrl ? photoUrl : '/road-trip-vacation.jpg'} alt={trip?.userSelection?.location?.label || 'Trip destination'} className= 'h-[280px] w-full object-cover sm:h-[340px] lg:h-[380px]' />
        </div>
        <div className='flex flex-col gap-5 rounded-2xl border bg-white p-5 shadow-sm lg:flex-row lg:items-start lg:justify-between'>
          <div className='flex flex-col gap-4'>
            <div>
              <h2 className='text-3xl font-bold text-slate-900'>{trip?.userSelection?.location?.label}</h2>
            </div>
            <div className='flex flex-wrap gap-3'>
                    <div className='rounded-full bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700'>🗓️ {trip?.userSelection?.noOfDays} Day</div>
                    <div className='rounded-full bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700'>👩‍👧‍👦 Number of Traveler : {trip?.userSelection?.traveler}</div>
                    <div className='rounded-full bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700'>💵 {trip?.userSelection?.budget} Budget</div>
            </div>
          </div>
          <Button
            type='button'
            className="self-start rounded-full"
            onClick={handleShareTrip}
            title='Share trip'
          >
            <IoMdSend/>
          </Button> 
        </div>
    </div>

  )
}

export default InfoSection
