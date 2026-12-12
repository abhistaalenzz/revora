
"use client";
import { toJpeg } from "html-to-image";
import jsPDF from "jspdf";
import { useRef } from "react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Bike,
  CalendarDays,
  Clock3,
  Gauge,
  History,
  LogOut,
  Route,
  Settings,
  UserRound,
} from "lucide-react";

import {
  clearSession,
  getSession,
  getRides,
  getMotorcycles,
  type Ride,
  type Motorcycle,
} from "@/lib/storage";

export default function ProfilePage() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [rides, setRides] = useState<Ride[]>([]);
  const [motorcycles, setMotorcycles] = useState<Motorcycle[]>([]);

  useEffect(() => {
    const session = getSession();

    if (!session) {
      router.replace("/login");
      return;
    }

    setUsername(session);
    setRides(getRides());
    setMotorcycles(getMotorcycles());
  }, [router]);

  const totalDistance = rides.reduce(
    (total, ride) => total + ride.distance,
    0
  );

  const totalDuration = rides.reduce(
    (total, ride) => total + ride.duration,
    0
  );

  function formatDuration(seconds: number) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);

    if (hours > 0) {
      return `${hours} jam ${minutes} menit`;
    }

    return `${minutes} menit`;
  }

  function handleLogout() {
    clearSession();
    router.replace("/login");
  }

  return (
    <main className="min-h-screen px-5 pb-28 pt-7 sm:px-8">
      <div className="mx-auto max-w-4xl">
        <header className="mb-8 flex items-center gap-4">
          <button
            onClick={() => router.push("/home")}
            className="rounded-xl border border-[#222D3E] bg-[#101622] p-3 text-[#8995A8]"
          >
            <ArrowLeft size={20} />
          </button>

          <div>
            <h1 className="text-2xl font-bold">My Profile</h1>
            <p className="mt-1 text-sm text-[#8995A8]">
              Informasi akun dan aktivitas berkendara.
            </p>
          </div>
        </header>

        <section className="mb-6 rounded-2xl border border-[#222D3E] bg-[#101622] p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#161F2E] text-[#3185FF]">
              <UserRound size={32} />
            </div>

            <div>
              <h2 className="text-xl font-bold">{username}</h2>
              <p className="mt-1 text-xs text-[#8995A8]">
                REVORA Demo Account
              </p>
              <span className="mt-2 inline-block rounded-full bg-blue-500/10 px-3 py-1 text-[10px] font-semibold text-[#3185FF]">
                ACTIVE RIDER
              </span>
            </div>
          </div>
        </section>

        <h2 className="mb-4 font-semibold">Overall Statistics</h2>

        <section className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-[#222D3E] bg-[#101622] p-4">
            <Route size={20} className="text-[#3185FF]" />
            <p className="mt-3 text-xs text-[#8995A8]">Total Rides</p>
            <p className="mt-1 text-xl font-bold">{rides.length}</p>
          </div>

          <div className="rounded-xl border border-[#222D3E] bg-[#101622] p-4">
            <Gauge size={20} className="text-[#3185FF]" />
            <p className="mt-3 text-xs text-[#8995A8]">Total Distance</p>
            <p className="mt-1 text-xl font-bold">
              {totalDistance.toFixed(2)}
              <span className="ml-1 text-xs text-[#8995A8]">km</span>
            </p>
          </div>

          <div className="rounded-xl border border-[#222D3E] bg-[#101622] p-4">
            <Clock3 size={20} className="text-[#3185FF]" />
            <p className="mt-3 text-xs text-[#8995A8]">Ride Time</p>
            <p className="mt-1 text-lg font-bold">
              {formatDuration(totalDuration)}
            </p>
          </div>
        </section>

        <section className="mb-8">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold">My Garage</h2>

            <button
              onClick={() => router.push("/garage")}
              className="text-xs font-semibold text-[#3185FF]"
            >
              Manage Garage
            </button>
          </div>

          {motorcycles.length === 0 ? (
            <div className="rounded-xl border border-[#222D3E] bg-[#101622] p-6 text-center">
              <Bike size={28} className="mx-auto text-[#8995A8]" />
              <p className="mt-3 text-sm text-[#8995A8]">
                Belum ada motor di garasi.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {motorcycles.map((motorcycle) => (
                <div
                  key={motorcycle.id}
                  className="flex items-center gap-4 rounded-xl border border-[#222D3E] bg-[#101622] p-4"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#161F2E] text-[#3185FF]">
                    <Bike size={24} />
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold">
                      {motorcycle.name}
                    </h3>
                    <p className="mt-1 text-xs text-[#8995A8]">
                      {motorcycle.brand} {motorcycle.model} · {motorcycle.cc} cc
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="mb-8 space-y-3">
          <h2 className="mb-4 font-semibold">Account</h2>

          <button
            onClick={() => router.push("/history")}
            className="flex w-full items-center justify-between rounded-xl border border-[#222D3E] bg-[#101622] p-4 text-left"
          >
            <span className="flex items-center gap-3 text-sm">
              <History size={19} className="text-[#3185FF]" />
              Ride History
            </span>
            <span className="text-xs text-[#8995A8]">
              {rides.length} rides
            </span>
          </button>

          <div className="flex items-center gap-3 rounded-xl border border-[#222D3E] bg-[#101622] p-4 text-sm">
            <CalendarDays size={19} className="text-[#3185FF]" />
            Demo Account
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-[#222D3E] bg-[#101622] p-4 text-sm">
            <Settings size={19} className="text-[#3185FF]" />
            Settings
            <span className="ml-auto text-xs text-[#8995A8]">
              Coming Soon
            </span>
          </div>
        </section>

        <button
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 py-4 text-sm font-semibold text-red-400 transition hover:bg-red-500/20"
        >
          <LogOut size={18} />
          Sign Out
        </button>
      </div>

      <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-[#222D3E] bg-[#080B12]/95 px-8 py-3 backdrop-blur">
        <div className="mx-auto flex max-w-md items-center justify-around">
          <button
            onClick={() => router.push("/home")}
            className="flex flex-col items-center gap-1 text-[#8995A8]"
          >
            <Route size={21} />
            <span className="text-[10px]">Home</span>
          </button>

          <button className="flex flex-col items-center gap-1 text-[#3185FF]">
            <UserRound size={21} />
            <span className="text-[10px]">Profile</span>
          </button>
        </div>
      </nav>
    </main>
  );
}
