import axios from "axios";

const GOOGLE_PLACES_API_KEY =
  import.meta.env.VITE_GOOGLE_PLACE_API_KEY ||
  import.meta.env.VITE_GOOGLE_MAP_API_KEY;

const BASE_URL = "https://places.googleapis.com/v1/places:searchText";

const config = {
  headers: {
    "Content-Type": "application/json",
    "X-Goog-Api-Key": GOOGLE_PLACES_API_KEY,
    "X-Goog-FieldMask":
      "places.displayName,places.id,places.photos,places.formattedAddress,places.rating,places.userRatingCount,places.types",
  },
};

export const GetPlaceDetails = (data) => axios.post(BASE_URL, data, config);

export const PHOTO_REF_URL = `https://places.googleapis.com/v1/{NAME}/media?maxHeightPx=1000&maxWidthPx=1600&key=${GOOGLE_PLACES_API_KEY}`;

const getPhotoNameFromPlace = (place) => {
  const photoName = place?.photos?.[0]?.name;
  return photoName || null;
};

export const getPhotoUrlFromPlacesResponse = (response) => {
  const places = response?.data?.places;
  const photoName = getPhotoNameFromPlace(places?.[0]);
  return photoName ? PHOTO_REF_URL.replace("{NAME}", photoName) : null;
};

export const getBestDestinationPhoto = async (location) => {
  try {
    const scenicQueries = [
      `${location} tourist attractions`,
      `${location} best view`,
      `${location} landmark`,
      location,
    ];

    for (const textQuery of scenicQueries) {
      const result = await GetPlaceDetails({ textQuery });
      const places = result?.data?.places || [];
      const placeWithPhoto = places.find((place) => getPhotoNameFromPlace(place));

      if (placeWithPhoto) {
        return PHOTO_REF_URL.replace("{NAME}", getPhotoNameFromPlace(placeWithPhoto));
      }
    }
  } catch (error) {
    console.error("Error fetching destination photo:", error);
  }

  return null;
};
