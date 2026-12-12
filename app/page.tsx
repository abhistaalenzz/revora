"use client";

import { useRouter } from "next/navigation";
import { APP_CONFIG } from "@/data/data";
import { ArrowRight, Bike, MapPin } from "lucide-react";
import Link from "next/link";

export default function LandingPage() {
  const router = useRouter();
  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-12">
      <div className="w-full max-w-xl">
        <div className="mb-16 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#3185FF]">
            <Bike size={25} className="text-white" />
          </div>

          <div>
            <h1 className="text-xl font-extrabold tracking-[0.2em]">
              {APP_CONFIG.name}
            </h1>
            <p className="text-[10px] tracking-[0.2em] text-[#8995A8]">
              {APP_CONFIG.tagline}
            </p>
          </div>
        </div>

        <div className="mb-8">
          <div className="mb-5 flex w-fit items-center gap-2 rounded-full border border-[#222D3E] bg-[#101622] px-4 py-2">
            <span className="h-2 w-2 rounded-full bg-[#3185FF]" />
            <span className="text-xs text-[#8995A8]">
              MOTORCYCLE GPS TRACKING
            </span>
          </div>

          <h2 className="text-5xl font-extrabold leading-tight tracking-tight sm:text-7xl">
            Track every
            <br />
            <span className="text-[#3185FF]">journey.</span>
          </h2>

          <p className="mt-6 max-w-md text-sm leading-7 text-[#8995A8]">
            Monitor your motorcycle journeys, record every route,
            and keep all your riding statistics in one place.
          </p>
        </div>

        <Link
  href="/login"
  className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#3185FF] px-6 py-4 font-semibold text-white transition hover:bg-blue-600 sm:w-fit"
>
  Get Started
  <ArrowRight size={19} />
</Link>

        <div className="mt-16 flex items-center gap-3 border-t border-[#222D3E] pt-6 text-xs text-[#8995A8]">
          <MapPin size={15} className="text-[#3185FF]" />
          Built for every motorcycle journey.
        </div>
      </div>
    </main>
  );
}
