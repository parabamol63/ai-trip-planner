# 🌤️ How to Check Weather Changes in Your Trip Planner

## Method 1: View Automatic Alerts on Trip Page
1. **Create or View a Trip**
   - Go to your trip itinerary
   - Look at the list of places for each day

2. **Check for Orange Alert Cards**
   - If weather is bad for that day, you'll see an orange alert card
   - It appears automatically below the place name
   - Shows: ⚠️ Weather Alert | Date | Bad Weather Type | Suggested Indoor Alternatives

3. **What the Alert Shows:**
   ```
   ⚠️ Weather Alert for Day [Date]
   - Light rain/drizzle detected
   - Consider rescheduling to an indoor activity
   
   Suggested Indoor Alternatives:
   • Visit a local museum
   • Explore a shopping mall
   • Visit a cafe or restaurant
   ```

---

## Method 2: Use the Weather Debug Checker (Bottom Right)
1. **Open Your Trip Page**
   - You'll see a blue box in the bottom-right corner: "🌤️ Weather Debug Checker"

2. **Enter Coordinates**
   - Paste latitude and longitude of your destination
   - Example for Tokyo: 35.6762, 139.6503
   - Example for New York: 40.7128, -74.0060

3. **Click "Check Weather"**
   - See current weather (temperature, wind, humidity)
   - See 7-day forecast
   - See which days are ❌ BAD FOR OUTDOOR vs ✅ GOOD FOR OUTDOOR
   - See severity levels (mild, moderate, severe)

4. **Read the Results:**
   - Green box = Good weather (outdoor activities recommended)
   - Red box = Bad weather (indoor alternatives suggested)
   - Code numbers show the WMO weather codes

---

## Method 3: Check Browser Console (F12)
1. **Open DevTools**: Press `F12` or Right-click → Inspect
2. **Go to Console Tab**
3. **You'll see logs like:**
   ```
   ✓ Weather fetched for [location]
   ✓ Weather code: 71 (Snow)
   ✓ Severity: severe
   ✓ Bad for outdoor: YES
   ```

---

## Weather Code Reference (WMO Codes)

| Code | Weather | Outdoor? |
|------|---------|----------|
| 0 | ☀️ Clear sky | ✅ Good |
| 1-3 | 🌤️ Cloudy | ✅ Good |
| 45-48 | 🌫️ Fog | ⚠️ Mild |
| 51-67 | 🌧️ Rain/Drizzle | ❌ Bad |
| 71-86 | ❄️ Snow | ❌ Bad |
| 95-99 | ⛈️ Thunderstorm | ❌ Bad |

---

## What Triggers an Alert?

### ✅ Alert Shows When:
- Place is classified as **OUTDOOR** (hiking, park, beach, tour, etc.)
- Weather code indicates **BAD weather** (rain, snow, fog, storm)
- Day matches the forecast date

### ❌ Alert DOES NOT Show When:
- Place is **INDOOR** (museum, restaurant, spa, shopping)
- Weather is **GOOD** (clear, cloudy, mild)
- No weather data available

---

## How Weather Impact is Classified

### Severity Levels:
- **🟡 Mild**: Light rain/drizzle → Consider backup plan
- **🟠 Moderate**: Moderate rain → Shift to indoor
- **🔴 Severe**: Heavy rain/snow/storm → Strongly recommend indoor

### Suggested Alternatives by Severity:
- **Mild**: Museum, Gallery, Cafe, Shopping
- **Moderate**: Museum, Aquarium, Shopping Mall, Cinema
- **Severe**: Major Museums, Indoor Theme Parks, Spa Resorts

---

## Example Scenario

**Your Trip:**
- Day 1: Hiking at Mt. Fuji (Tokyo, Japan)
- Day 2: Beach at Shinjuku

**Weather Forecast:**
- Day 1: ❄️ Heavy Snow (Code 75)
- Day 2: ☀️ Clear Sky (Code 0)

**What Happens:**
- ✅ Day 1: Red alert appears → "Severe weather! Replace hiking with museum visit"
- ✅ Day 2: No alert → Beach day is perfect!

---

## Debugging Tips

1. **If no alert shows but you expect one:**
   - Check if place is classified as outdoor
   - Use Weather Debug Checker to verify weather code
   - Ensure coordinates are correct

2. **If too many alerts:**
   - This is correct behavior! Check the actual weather forecast
   - All bad weather days should have alerts

3. **To Remove Debug Checker:**
   - Remove this line from `/src/view-trip/[tripId]/index.jsx`:
     ```jsx
     <WeatherDebugChecker />
     ```

---

## Summary

✅ **Automatic**: Alerts show on trip page without clicking anything
✅ **Smart**: Only alerts for outdoor activities, ignores indoor places
✅ **Helpful**: Suggests relevant indoor alternatives
✅ **Testable**: Use debug checker to verify any location's weather
