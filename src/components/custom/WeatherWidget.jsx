import { useEffect, useState } from "react";
import { getWeatherForecast, getWeatherDescription, getWeatherIcon } from "@/service/WeatherApi";
import { CloudSun, Droplets, Wind, X } from "lucide-react";

function WeatherWidget({ latitude, longitude, placeName = "Selected place", defaultOpen = false }) {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(defaultOpen);

  useEffect(() => {
    if (latitude && longitude) {
      fetchWeather();
    }
  }, [latitude, longitude]);

  useEffect(() => {
    setOpen(defaultOpen);
  }, [defaultOpen, latitude, longitude, placeName]);

  const fetchWeather = async () => {
    setLoading(true);
    try {
      const data = await getWeatherForecast(latitude, longitude);
      if (data) {
        setWeather(data);
      }
    } catch (error) {
      console.error("Error fetching weather:", error);
    }
    setLoading(false);
  };

  if (!latitude || !longitude) {
    return null;
  }

  if (!weather && loading) {
    return (
      <div className="fixed bottom-5 right-5 z-40 rounded-full bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-xl">
        Loading weather...
      </div>
    );
  }

  if (!weather || !weather.current) {
    return null;
  }

  const current = weather.current;
  const daily = weather.daily;

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {open ? (
        <div className="w-[320px] overflow-hidden rounded-3xl border border-sky-100 bg-white shadow-[0_18px_50px_rgba(15,23,42,0.18)]">
          <div className="flex items-center justify-between bg-gradient-to-r from-sky-500 to-blue-600 px-4 py-3 text-white">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-sky-100">Weather</p>
              <h3 className="mt-1 text-lg font-semibold">{placeName}</h3>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-full bg-white/15 p-2 transition hover:bg-white/25"
            >
              <X size={16} />
            </button>
          </div>

          <div className="space-y-4 p-4">
            <div className="rounded-2xl bg-sky-50 p-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm text-slate-500">Now</p>
                  <p className="mt-1 text-3xl font-bold text-slate-900">{current.temperature_2m}°C</p>
                  <p className="mt-2 text-sm font-medium text-sky-700">
                    {getWeatherIcon(current.weather_code)} {getWeatherDescription(current.weather_code)}
                  </p>
                </div>
                <div className="text-right text-sm text-slate-500">
                  <p>Feels like</p>
                  <p className="mt-1 text-xl font-semibold text-slate-900">
                    {current.apparent_temperature}°C
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl border bg-slate-50 p-3">
                <p className="flex items-center gap-1 text-xs text-slate-500">
                  <Wind size={12} /> Wind
                </p>
                <p className="mt-1 text-lg font-semibold text-slate-900">{current.wind_speed_10m} km/h</p>
              </div>
              <div className="rounded-2xl border bg-slate-50 p-3">
                <p className="flex items-center gap-1 text-xs text-slate-500">
                  <Droplets size={12} /> Humidity
                </p>
                <p className="mt-1 text-lg font-semibold text-slate-900">
                  {current.relative_humidity_2m}%
                </p>
              </div>
            </div>

            {daily && (
              <div>
                <p className="mb-3 text-sm font-semibold text-slate-900">Next 3 days</p>
                <div className="space-y-2">
                  {daily.time?.slice(0, 3).map((date, index) => (
                    <div
                      key={date}
                      className="flex items-center justify-between rounded-2xl border bg-white px-3 py-2"
                    >
                      <div>
                        <p className="text-sm font-medium text-slate-900">
                          {new Date(date).toLocaleDateString("en-US", { weekday: "short" })}
                        </p>
                        <p className="text-xs text-slate-500">
                          {getWeatherDescription(daily.weather_code[index])}
                        </p>
                      </div>
                      <div className="text-right text-sm">
                        <p className="text-lg">{getWeatherIcon(daily.weather_code[index])}</p>
                        <p className="font-semibold text-slate-900">
                          {daily.temperature_2m_max[index]}° / {daily.temperature_2m_min[index]}°
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex items-center gap-3 rounded-full bg-slate-900 px-4 py-3 text-left text-white shadow-[0_18px_40px_rgba(15,23,42,0.22)] transition hover:bg-slate-800"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15">
            <CloudSun size={18} />
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-300">Weather</p>
            <p className="text-sm font-semibold">{current.temperature_2m}°C</p>
          </div>
        </button>
      )}
    </div>
  );
}

export default WeatherWidget;
