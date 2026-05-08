import { Button } from "../ui/button";
import { Link } from "react-router-dom";

function Hero() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-8 px-4 py-12 text-center sm:px-6 lg:px-8 lg:py-16">
      <h1 className="max-w-5xl text-4xl font-extrabold leading-tight text-slate-900 sm:text-5xl lg:text-6xl">
        <span className="text-[#f56551]">Discover Your Next Adventure with AI:</span>{" "}
        Personalized Itineraries at Your Fingertips
      </h1>

      <p className="max-w-3xl text-base text-slate-600 sm:text-xl">
        Your personal trip planner and travel curator, creating custom itineraries
        tailored to your interests, travel style, and budget.
      </p>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Link to="/create-trip">
          <Button className="rounded-full px-7">Get Started, It&apos;s Free</Button>
        </Link>
        <Link to="/my-trips">
          <Button variant="outline" className="rounded-full px-7">
            View My Trips
          </Button>
        </Link>
      </div>

      <div className="mt-4 w-full overflow-hidden rounded-3xl border bg-white p-3 shadow-lg shadow-slate-200/60">
        <img
          src="/landingPage2.png"
          alt="Travel inspiration"
          className="h-[240px] w-full rounded-2xl object-cover sm:h-[320px] lg:h-[420px]"
        />
      </div>
    </div>
  );
}

export default Hero;
