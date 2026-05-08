import { useState } from "react";
import { Button } from "../ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { googleLogout, useGoogleLogin } from "@react-oauth/google";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FcGoogle } from "react-icons/fc";
import axios from "axios";

function Header() {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const [openDialog, setOpenDialog] = useState(false);
  const [logoError, setLogoError] = useState(false);

  const login = useGoogleLogin({
    onSuccess: (codeResp) => GetUserProfile(codeResp),
    onError: (error) => console.log(error),
  });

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
        localStorage.setItem("user", JSON.stringify(resp.data));
        setOpenDialog(false);
        window.location.reload();
      });
  };

  return (
    <>
      <header className="border-b bg-white/95">
        <div className="flex w-full items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <a href="/" className="flex items-center gap-3">
            {logoError ? (
              <span className="text-2xl font-bold tracking-tight text-slate-900">Orbit Odyssey</span>
            ) : (
              <img
                src="/logo22.svg"
                alt="Orbit Odyssey logo"
                className="h-16 w-auto sm:h-20"
                onError={() => setLogoError(true)}
              />
            )}
          </a>

          <div className="flex items-center gap-2 sm:gap-3">
            {user ? (
              <>
                <a href="/create-trip">
                  <Button variant="outline" className="rounded-full">
                    Create Trip
                  </Button>
                </a>
                <a href="/my-trips">
                  <Button variant="outline" className="rounded-full">
                    My Trips
                  </Button>
                </a>
                <Popover>
                  <PopoverTrigger asChild>
                    <button type="button" className="overflow-hidden rounded-full">
                      <img
                        src={user?.picture}
                        alt={user?.name || "User profile"}
                        className="h-10 w-10 rounded-full object-cover"
                      />
                    </button>
                  </PopoverTrigger>
                  <PopoverContent className="w-52">
                    <div className="mb-3 border-b pb-3">
                      <p className="font-semibold text-slate-900">{user?.name}</p>
                      <p className="text-sm text-slate-500">{user?.email}</p>
                    </div>
                    <button
                      type="button"
                      className="w-full rounded-md px-2 py-2 text-left text-sm hover:bg-slate-50"
                      onClick={() => {
                        googleLogout();
                        localStorage.clear();
                        window.location.reload();
                      }}
                    >
                      Logout
                    </button>
                  </PopoverContent>
                </Popover>
              </>
            ) : (
              <Button onClick={() => setOpenDialog(true)}>Sign In</Button>
            )}
          </div>
        </div>
      </header>

      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader className="space-y-3 text-center flex flex-col items-center">
            <img src="/logo22.svg" alt="Orbit Odyssey logo" className="h-16 w-auto" />
            <DialogTitle className="text-xl">Sign In with Google</DialogTitle>
            <DialogDescription className="text-sm text-gray-600">
              Sign in to save your trips and generate itineraries securely.
            </DialogDescription>
          </DialogHeader>
          <Button onClick={login} className="mt-2 flex w-full items-center justify-center gap-2">
            <FcGoogle className="h-5 w-5" />
            Sign In With Google
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default Header;
