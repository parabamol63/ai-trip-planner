// Activity classification and indoor/outdoor detection
export const ACTIVITY_TYPES = {
  // Outdoor Activities
  HIKING: { name: 'Hiking', indoor: false, weatherSensitive: true },
  SIGHTSEEING: { name: 'Sightseeing', indoor: false, weatherSensitive: true },
  BEACH: { name: 'Beach', indoor: false, weatherSensitive: true },
  PARK: { name: 'Park', indoor: false, weatherSensitive: true },
  MOUNTAIN: { name: 'Mountain', indoor: false, weatherSensitive: true },
  TOUR: { name: 'Walking Tour', indoor: false, weatherSensitive: true },
  PHOTOGRAPHY: { name: 'Photography', indoor: false, weatherSensitive: true },
  OUTDOOR_MARKET: { name: 'Outdoor Market', indoor: false, weatherSensitive: true },
  
  // Indoor Activities
  MUSEUM: { name: 'Museum', indoor: true, weatherSensitive: false },
  GALLERY: { name: 'Art Gallery', indoor: true, weatherSensitive: false },
  RESTAURANT: { name: 'Restaurant', indoor: true, weatherSensitive: false },
  CAFE: { name: 'Cafe', indoor: true, weatherSensitive: false },
  SHOPPING: { name: 'Shopping Mall', indoor: true, weatherSensitive: false },
  TEMPLE: { name: 'Temple/Church', indoor: true, weatherSensitive: false },
  AQUARIUM: { name: 'Aquarium', indoor: true, weatherSensitive: false },
  CINEMA: { name: 'Cinema', indoor: true, weatherSensitive: false },
  SPA: { name: 'Spa/Hot Spring', indoor: true, weatherSensitive: false },
  LIBRARY: { name: 'Library', indoor: true, weatherSensitive: false },
  AMUSEMENT_PARK: { name: 'Indoor Theme Park', indoor: true, weatherSensitive: false },
};

/**
 * Classify a place/activity as indoor or outdoor based on keywords
 */
export const classifyActivity = (placeName, placeDetails) => {
  const text = `${placeName} ${placeDetails}`.toLowerCase();

  // Indoor keywords
  const indoorKeywords = [
    'museum', 'gallery', 'aquarium', 'mall', 'shopping', 'restaurant',
    'cafe', 'coffee', 'temple', 'church', 'cinema', 'theater', 'spa',
    'hotel', 'resort', 'library', 'university', 'school', 'market',
    'bazaar', 'souk', 'arcade', 'bowling', 'skating', 'indoor',
    'convention', 'expo', 'exhibition'
  ];

  // Outdoor keywords
  const outdoorKeywords = [
    'park', 'beach', 'mountain', 'hiking', 'trek', 'tour', 'viewpoint',
    'scenic', 'waterfall', 'lake', 'river', 'garden', 'hiking trail',
    'outdoor', 'camping', 'climbing', 'cycling', 'biking', 'street',
    'plaza', 'square', 'forest', 'nature', 'wildlife'
  ];

  let isIndoor = false;
  let isOutdoor = false;

  indoorKeywords.forEach(keyword => {
    if (text.includes(keyword)) isIndoor = true;
  });

  outdoorKeywords.forEach(keyword => {
    if (text.includes(keyword)) isOutdoor = true;
  });

  // If both matched, prefer the stronger match based on keyword specificity
  if (isIndoor && !isOutdoor) return { indoor: true, confidence: 'high' };
  if (isOutdoor && !isIndoor) return { indoor: false, confidence: 'high' };
  if (isIndoor && isOutdoor) return { indoor: Math.random() > 0.5, confidence: 'low' };
  
  // Default: assume outdoor for unknown places
  return { indoor: false, confidence: 'low' };
};

/**
 * Check if weather is bad for outdoor activities
 */
export const isBadWeatherForOutdoor = (weatherCode) => {
  // Weather codes from Open-Meteo:
  // 51-67: Drizzle and rain
  // 71-86: Snow
  // 80-82: Rain showers
  // 85-86: Snow showers
  // 95-99: Thunderstorms
  const badWeatherCodes = [
    45, 48,  // Fog
    51, 53, 55,  // Drizzle
    61, 63, 65,  // Rain
    71, 73, 75, 77,  // Snow
    80, 81, 82,  // Rain showers
    85, 86,  // Snow showers
    95, 96, 99  // Thunderstorms
  ];
  
  return badWeatherCodes.includes(weatherCode);
};

/**
 * Get severity level of bad weather
 */
export const getWeatherSeverity = (weatherCode) => {
  // Light drizzle and light rain
  if ([51, 61, 80].includes(weatherCode)) return 'mild';
  
  // Moderate rain/drizzle
  if ([53, 63, 81].includes(weatherCode)) return 'moderate';
  
  // Heavy rain/thunderstorm
  if ([65, 82, 95, 96, 99].includes(weatherCode)) return 'severe';
  
  // Snow
  if ([71, 73, 75, 77, 85, 86].includes(weatherCode)) return 'severe';
  
  // Fog
  if ([45, 48].includes(weatherCode)) return 'mild';
  
  return 'none';
};

/**
 * Suggest alternative indoor activities for outdoor plans
 */
export const suggestIndoorAlternatives = (outdoorPlace, severity) => {
  const alternatives = {
    mild: [
      'Visit a local museum or art gallery',
      'Explore a shopping mall or market',
      'Visit a cafe or restaurant for local cuisine',
      'Enjoy indoor spa or hot springs',
      'Visit a temple or historic building'
    ],
    moderate: [
      'Visit a museum',
      'Go shopping',
      'Visit an aquarium',
      'Enjoy indoor theme park or entertainment center',
      'Visit a cinema or theater'
    ],
    severe: [
      'Visit a major museum',
      'Go to a shopping mall or bazaar',
      'Visit an aquarium',
      'Spend time at an indoor amusement park',
      'Relax at a spa or hot spring resort'
    ]
  };

  return alternatives[severity] || alternatives.mild;
};
