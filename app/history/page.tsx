
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Bike,
  CalendarDays,
  Clock3,
  MapPin,
  Route,
} from "lucide-react";
import {
  getSession,
  getRides,
  getMotorcycles,
  type Ride,
  type Motorcycle,
} from "@/lib/storage";

type FilterType = "Minggu" | "Bulan" | "Tahun" | "Semua";

export default function HistoryPage() {
  const router = useRouter();

  const [rides, setRides] = useState<Ride[]>([]);
  const [motorcycles, setMotorcycles] = useState<Motorcycle[]>([]);
  const [filter, setFilter] = useState<FilterType>("Semua");
  const [selectedBike, setSelectedBike] = useState("Semua");
  const [currentDate, setCurrentDate] = useState<Date | null>(null);

  useEffect(() => {
    if (!getSession()) {
      router.replace("/login");
      return;
    }

    setRides(getRides());
    setMotorcycles(getMotorcycles());
    setCurrentDate(new Date());
  }, [router]);

  const filteredRides = useMemo(() => {
    if (!currentDate) return [];

    return rides.filter((ride) => {
      const rideDate = new Date(ride.date);

      const matchesBike =
        selectedBike === "Semua" ||
        ride.motorcycleId === selectedBike;

      let matchesDate = true;

      if (filter === "Minggu") {
        const startOfWeek = new Date(currentDate);
        const day = (currentDate.getDay() + 6) % 7;

        startOfWeek.setDate(currentDate.getDate() - day);
        startOfWeek.setHours(0, 0, 0, 0);

        matchesDate = rideDate >= startOfWeek && rideDate <= currentDate;
      }

      if (filter === "Bulan") {
        matchesDate =
          rideDate.getMonth() === currentDate.getMonth() &&
          rideDate.getFullYear() === currentDate.getFullYear();
      }

      if (filter === "Tahun") {
        matchesDate =
          rideDate.getFullYear() === currentDate.getFullYear();
      }

      return matchesBike && matchesDate;
    });
  }, [rides, filter, selectedBike, currentDate]);

  function formatDate(date: string) {
    return new Date(date).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  function formatDuration(seconds: number) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);

    if (hours > 0) {
      return `${hours} jam ${minutes} menit`;
    }

    return `${minutes} menit`;
  }

  const totalDistance = filteredRides.reduce(
    (total, ride) => total + ride.distance,
    0
  );

  return (
    <main className="min-h-screen px-5 pb-12 pt-7 sm:px-8">
      <div className="mx-auto max-w-5xl">
        <header className="mb-8 flex items-center gap-4">
          <button
            onClick={() => router.push("/home")}
            className="rounded-xl border border-[#222D3E] bg-[#101622] p-3 text-[#8995A8]"
          >
            <ArrowLeft size={20} />
          </button>

          <div>
            <h1 className="text-2xl font-bold">Ride History</h1>
            <p className="mt-1 text-sm text-[#8995A8]">
              Semua perjalanan yang tersimpan.
            </p>
          </div>
        </header>

        <div className="mb-6 grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-[#222D3E] bg-[#101622] p-4">
            <div className="flex items-center gap-2 text-[#8995A8]">
              <Route size={17} />
              <span className="text-xs">Total Perjalanan</span>
            </div>

            <p className="mt-3 text-2xl font-bold">
              {filteredRides.length}
            </p>
          </div>

          <div className="rounded-xl border border-[#222D3E] bg-[#101622] p-4">
            <div className="flex items-center gap-2 text-[#8995A8]">
              <MapPin size={17} />
              <span className="text-xs">Total Jarak</span>
            </div>

            <p className="mt-3 text-2xl font-bold">
              {totalDistance.toFixed(1)}
              <span className="ml-1 text-xs font-medium text-[#8995A8]">
                km
              </span>
            </p>
          </div>
        </div>

        <div className="mb-5">
          <p className="mb-3 text-sm font-semibold">Periode Perjalanan</p>

          <div className="grid grid-cols-4 gap-2">
            {(["Minggu", "Bulan", "Tahun", "Semua"] as FilterType[]).map(
              (item) => (
                <button
                  key={item}
                  onClick={() => setFilter(item)}
                  className={`rounded-xl border py-3 text-xs font-semibold transition ${
                    filter === item
                      ? "border-[#3185FF] bg-[#3185FF] text-white"
                      : "border-[#222D3E] bg-[#101622] text-[#8995A8]"
                  }`}
                >
                  {item}
                </button>
              )
            )}
          </div>
        </div>

        <div className="mb-6">
          <label className="mb-2 block text-sm font-semibold">
            Filter Motor
          </label>

          <select
            value={selectedBike}
            onChange={(event) => setSelectedBike(event.target.value)}
            className="h-12 w-full rounded-xl border border-[#222D3E] bg-[#101622] px-4 text-sm text-white outline-none focus:border-[#3185FF]"
          >
            <option value="Semua">Semua Motor</option>

            {motorcycles.map((motor) => (
              <option key={motor.id} value={motor.id}>
                {motor.name}
              </option>
            ))}
          </select>
        </div>

        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold">Daftar Perjalanan</h2>

          <span className="text-xs text-[#8995A8]">
            {filteredRides.length} perjalanan
          </span>
        </div>

        {filteredRides.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-[#334155] bg-[#101622] px-6 text-center">
            <div className="mb-4 rounded-2xl bg-[#161F2E] p-5">
              <Route size={32} className="text-[#3185FF]" />
            </div>

            <h3 className="font-semibold">Belum ada perjalanan</h3>

            <p className="mt-2 max-w-xs text-sm leading-6 text-[#8995A8]">
              Riwayat perjalanan yang sudah disimpan akan muncul di sini.
            </p>

            <button
              onClick={() => router.push("/tracking")}
              className="mt-5 rounded-xl bg-[#3185FF] px-5 py-3 text-sm font-semibold text-white"
            >
              Mulai Perjalanan
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredRides.map((ride) => (
              <button
                key={ride.id}
                onClick={() => router.push(`/ride/${ride.id}`)}
                className="w-full rounded-2xl border border-[#222D3E] bg-[#101622] p-5 text-left transition hover:border-[#3185FF]"
              >
                <div className="mb-4 flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-[#161F2E] p-3 text-[#3185FF]">
                      <Bike size={21} />
                    </div>

                    <div>
                      <h3 className="font-semibold">
                        {ride.motorcycleName}
                      </h3>

                      <p className="mt-1 text-xs text-[#8995A8]">
                        {formatDate(ride.date)}
                      </p>
                    </div>
                  </div>

                  <span className="text-xs text-[#3185FF]">
                    Detail →
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-3 border-t border-[#222D3E] pt-4">
                  <div>
                    <div className="flex items-center gap-1 text-[#8995A8]">
                      <MapPin size={13} />
                      <span className="text-xs">Jarak</span>
                    </div>

                    <p className="mt-2 text-sm font-bold">
                      {ride.distance.toFixed(2)} km
                    </p>
                  </div>

                  <div>
                    <div className="flex items-center gap-1 text-[#8995A8]">
                      <Clock3 size={13} />
                      <span className="text-xs">Durasi</span>
                    </div>

                    <p className="mt-2 text-sm font-bold">
                      {formatDuration(ride.duration)}
                    </p>
                  </div>

                  <div>
                    <div className="flex items-center gap-1 text-[#8995A8]">
                      <CalendarDays size={13} />
                      <span className="text-xs">Rata-rata</span>
                    </div>

                    <p className="mt-2 text-sm font-bold">
                      {ride.averageSpeed} km/h
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
