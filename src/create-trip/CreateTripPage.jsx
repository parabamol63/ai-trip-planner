import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AI_PROMPT,
  SelectBudgetOptions,
  SelectTravelesList,
} from "@/constants/options";
import { chatSession } from "@/service/AIModal";
// import { channel } from "process";
import { useEffect, useState } from "react";
import GooglePlacesAutocomplete from "react-google-places-autocomplete";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FcGoogle } from "react-icons/fc";
import { useGoogleLogin } from "@react-oauth/google";
import { getBestDestinationPhoto } from "@/service/GlobalApi";
import axios from "axios";
import { doc, setDoc, updateDoc } from "firebase/firestore";
import { db } from "@/service/firebaseConfig";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { useNavigate } from "react-router-dom"

const MAX_TRIP_DAYS = 15;

function CreateTrip() {
  const [place, setPlace] = useState(null);
  const [formData, setFormData] = useState({});
  const [openDailog, setOpenDailog] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googlePlacesError, setGooglePlacesError] = useState(false);
  const [dialogLogoError, setDialogLogoError] = useState(false);
  const navigate = useNavigate();

  const googlePlacesApiKey =
    import.meta.env.VITE_GOOGLE_PLACE_API_KEY ||
    import.meta.env.VITE_GOOGLE_MAP_API_KEY ||
    "";

  const handleInputChange = (name, value) => {
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  useEffect(() => {
    console.log(formData);
  }, [formData]);

  const login = useGoogleLogin({
    onSuccess: (codeResp) => GetUserProfile(codeResp),
    onError: (error) => console.log(error),
  });

  const OnGenerateTrip = async () => {
    const user = localStorage.getItem("user");
    if (!user) {
      setOpenDailog(true);
      return;
    }

    // if(formData?.noOfDays>MAX_TRIP_DAYS){
    //   toast(`Please select days properly, up to ${MAX_TRIP_DAYS}`)
    // }
    // if(!formData?.noOfDays || !formData?.location || !formData?.budget || !formData?.traveler){
    //   toast("Please Fill All Details.")
    //   return;
    // }
    const totalDays = Number(formData?.noOfDays);
    if (
      !totalDays ||
      totalDays > MAX_TRIP_DAYS ||
      !formData?.location ||
      !formData?.budget ||
      !formData?.traveler
    ) {
      toast(`Please fill all details and keep the trip within ${MAX_TRIP_DAYS} days.`);
      return;
    }

    setLoading(true);
    const FINAL_PROMPT = AI_PROMPT.replace("{location}", formData?.location?.label)
      .replace("{totalDays}", String(totalDays))
      .replace("{traveler}", formData?.traveler)
      .replace("{budget}", formData?.budget)
      .replace("{totalDays}", String(totalDays));

    try {
      const result = await chatSession.sendMessage(FINAL_PROMPT);
      const tripData = result?.response?.text();
      await SaveAiTrip(tripData);
    } catch (error) {
      console.error("Trip generation failed:", error);
      toast.error("Trip generation failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const parseTripData = (tripData) => {
    const sanitizedTripData = tripData
      ?.replace(/```json\s*/i, "")
      ?.replace(/```/g, "")
      ?.trim();

    if (!sanitizedTripData) {
      throw new Error("AI response was empty.");
    }

    return JSON.parse(sanitizedTripData);
  };

  const SaveAiTrip = async (TripData) => {
    const user = JSON.parse(localStorage.getItem("user"));
    const docId = Date.now().toString();
    const locationLabel = formData?.location?.label;
    const parsedTripData = parseTripData(TripData);

    await setDoc(doc(db, "AITrips", docId), {
      userSelection: formData,
      TripData: parsedTripData,
      userEmail: user?.email,
      id: docId,
      coverImageUrl: null,
    });

    navigate('/view-trip/'+docId);

    if (locationLabel) {
      getBestDestinationPhoto(locationLabel)
        .then((coverImageUrl) => {
          if (!coverImageUrl) {
            return;
          }

          return updateDoc(doc(db, "AITrips", docId), { coverImageUrl });
        })
        .catch((error) => {
          console.error("Failed to fetch cover image for trip:", error);
        });
    }
  };

  const GetUserProfile = (tokenInfo) => {
    axios
      .get(
        `https://www.googleapis.com/oauth2/v1/userinfo?access_token=${tokenInfo?.access_token}`,
        {
          headers: {
            Authorization: `Bearer ${tokenInfo?.access_token}`,
            Accept: "Application/json",
          },
        }
      )
      .then((resp) => {
        console.log(resp);
        localStorage.setItem("user", JSON.stringify(resp.data));
        setOpenDailog(false);
        OnGenerateTrip();
      });
  };

  return (
    <div className="mx-auto mt-10 w-full max-w-6xl px-4 pb-12 sm:px-6 lg:px-8">
      <h2 className="text-2xl font-bold sm:text-3xl">
        Tell us your travel preferences 🌄🏖️🌴
      </h2>
      <p className="mt-3 text-base text-gray-500 sm:text-xl">
        Just provide some basic information, and our trip planner will generate
        a customized itinerary based on your preferences.
      </p>

      <div className="mt-20 flex flex-col gap-10">
        <div>
          <h2 className="my-3 text-lg font-medium sm:text-xl">
            {" "}
            What is destination of Choice?
          </h2>
          {googlePlacesError || !googlePlacesApiKey ? (
            <div className="rounded-2xl border border-red-300 bg-red-500/10 p-4 text-sm text-red-900">
              Google Places is unavailable.
              <div className="mt-2 text-xs text-red-700">
                Confirm your API key is set in <span className="font-semibold">VITE_GOOGLE_PLACE_API_KEY</span> or <span className="font-semibold">VITE_GOOGLE_MAP_API_KEY</span> and restart the dev server.
              </div>
            </div>
          ) : (
            <GooglePlacesAutocomplete
              apiKey={googlePlacesApiKey}
              onLoadFailed={(error) => {
                console.error("Google Places load failed:", error);
                toast.error("Google Places failed to load. Check the API key and network.");
                setGooglePlacesError(true);
              }}
              selectProps={{
                place,
                onChange: (v) => {
                  setPlace(v);
                  handleInputChange("location", v);
                },
              }}
            />
          )}
        </div>

        <div>
          <h2 className="my-3 text-lg font-medium sm:text-xl">
            {" "}
            How many days are you planning your trip?
          </h2>
          <Input
            placeholder={`Example: ${Math.min(7, MAX_TRIP_DAYS)}`}
            type="number"
            min="1"
            max={String(MAX_TRIP_DAYS)}
            onChange={(e) => handleInputChange("noOfDays", e.target.value)}
          />
          <p className="mt-2 text-sm text-gray-500">
            You can plan trips up to {MAX_TRIP_DAYS} days.
          </p>
        </div>
      </div>
      <div>
        <label className="taxt-xl my-3 block text-lg font-medium sm:text-xl">What is your Budget?</label>
        <p>
          The budget is exclusively allocated for activities and dining
          purposes.{" "}
        </p>
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SelectBudgetOptions.map((item, index) => (
            <div
              key={index}
              onClick={() => handleInputChange("budget", item.title)}
              className={`rounded-lg border p-4 cursor cursor-pointer hover:shadow-2xl
              ${formData?.budget == item.title && "shadow-lg border-black"}
              `}
            >
              <h2 className="text-4xl">{item.icon}</h2>
              <h2 className="font-bold text-lg">{item.title}</h2>
              <h2 className="text-sm text-gray-500">{item.desc}</h2>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h2 className="taxt-xl my-3 text-lg font-medium sm:text-xl">
          Who do you plan on traveling with on your next adventure?
        </h2>
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SelectTravelesList.map((item, index) => (
            <div
              key={index}
              onClick={() => handleInputChange("traveler", item.people)}
              className={`rounded-lg border p-4 cursor cursor-pointer
               hover:shadow-2xl
               ${formData?.traveler == item.people && "shadow-lg border-black"}
               `}
            >
              <h2 className="text-4xl">{item.icon}</h2>
              <h2 className="font-bold text-lg">{item.title}</h2>
              <h2 className="text-sm text-gray-500">{item.desc}</h2>
            </div>
          ))}
        </div>
      </div>

      <div className="my-10 flex justify-center">
        <Button disabled={loading} onClick={OnGenerateTrip} className="w-full sm:w-auto">
          {loading ? (
            <AiOutlineLoading3Quarters className="h-7 w-7 animate-spin" />
          ) : (
            "Generate Trip"
          )}
        </Button>
      </div>

      <Dialog open={openDailog} onOpenChange={setOpenDailog}>
        <DialogContent className="overflow-hidden rounded-3xl border-orange-100 p-0 sm:max-w-md">
          <div className="bg-gradient-to-br from-orange-100 via-amber-50 to-sky-100 p-6">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-md shadow-orange-200/70">
              {dialogLogoError ? (
                <span className="text-xs font-semibold text-slate-900">Orbit Odyssey</span>
              ) : (
                <img
                  src="/logo22.svg"
                  alt="Orbit Odyssey logo"
                  className="h-12 w-12"
                  onError={() => setDialogLogoError(true)}
                />
              )}
            </div>
          </div>
          <div className="px-6 pb-6 pt-2">
            <DialogHeader className="space-y-3 text-left">
              <DialogTitle className="text-2xl font-bold text-slate-900">
                Sign in With Google
              </DialogTitle>
              <DialogDescription className="text-sm leading-6 text-slate-600">
                Sign in to save your itinerary, continue creating your trip, and access your plans anytime.
              </DialogDescription>
            </DialogHeader>
            <Button
              onClick={login}
              className="mt-6 flex w-full items-center justify-center gap-3 rounded-2xl bg-slate-900 py-6 text-base text-white hover:bg-slate-800"
            >
              <FcGoogle className="h-6 w-6" />
              Continue with Google
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default CreateTrip;
