
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bike,
  Clock3,
  Gauge,
  Home,
  Navigation,
  Route,
  UserRound,
  ArrowUpRight,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  Tooltip,
} from "recharts";

import { APP_CONFIG } from "@/data/data";
import {
  getRides,
  getMotorcycles,
  getActiveMotorcycle,
  type Ride,
  type Motorcycle,
} from "@/lib/storage";

interface MonthlyData {
  month: string;
  distance: number;
}
const CURRENT_YEAR = new Date().getFullYear();
export default function HomePage() {
  const router = useRouter();

  const [rides, setRides] = useState<Ride[]>([]);
  const [motorcycle, setMotorcycle] = useState<Motorcycle | null>(null);
  const [monthlyData, setMonthlyData] = useState<MonthlyData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedRides = getRides();
    const motorcycles = getMotorcycles();
    const activeMotorcycleId = getActiveMotorcycle();

    const activeMotorcycle =
      motorcycles.find((item) => item.id === activeMotorcycleId) ??
      motorcycles[0] ??
      null;

    setRides(storedRides);
    setMotorcycle(activeMotorcycle);

    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];

    const monthlyDistance = months.map((month, index) => {
      const distance = storedRides
        .filter((ride) => {
          const rideDate = new Date(ride.date);

          return (
            rideDate.getFullYear() === CURRENT_YEAR &&
            rideDate.getMonth() === index
          );
        })
        .reduce((total, ride) => total + ride.distance, 0);

      return {
        month,
        distance: Number(distance.toFixed(2)),
      };
    });

    setMonthlyData(monthlyDistance);
    setLoading(false);
  }, []);

  const totalDistance = rides.reduce(
    (total, ride) => total + ride.distance,
    0
  );

  const totalDuration = rides.reduce(
    (total, ride) => total + ride.duration,
    0
  );

  const averageSpeed =
    totalDuration > 0
      ? totalDistance / (totalDuration / 3600)
      : 0;

  function formatRideTime(seconds: number) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);

    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }

    return `${minutes}m`;
  }

  const dashboardStats = [
    {
      label: "Total Distance",
      value: totalDistance.toFixed(2),
      unit: "km",
      icon: Route,
    },
    {
      label: "Total Rides",
      value: String(rides.length),
      unit: "rides",
      icon: Bike,
    },
    {
      label: "Avg. Speed",
      value: averageSpeed.toFixed(1),
      unit: "km/h",
      icon: Gauge,
    },
    {
      label: "Ride Time",
      value: formatRideTime(totalDuration),
      unit: "",
      icon: Clock3,
    },
  ];

  return (
    <main className="min-h-screen bg-[#080B12] pb-28 text-white">
      <div className="mx-auto max-w-7xl px-5 py-7 sm:px-8">
        <header className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#3185FF]">
            <Bike size={23} />
          </div>

          <div>
            <h1 className="font-extrabold tracking-[0.18em]">
              {APP_CONFIG.name}
            </h1>
            <p className="text-[9px] tracking-widest text-[#8995A8]">
              RIDE TRACKING
            </p>
          </div>
        </header>

        <section className="mt-12 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm text-[#8995A8]">
              Welcome,
            </p>

            <h2 className="mt-2 text-3xl font-bold sm:text-4xl">
              Rider <span className="text-[#3185FF]">Ultimate.</span>
            </h2>

            <p className="mt-2 text-sm text-[#8995A8]">
              Ready for your next journey?
            </p>
          </div>

          <button
            onClick={() => router.push("/tracking")}
            className="flex items-center justify-center gap-3 rounded-xl bg-[#3185FF] px-6 py-4 font-semibold transition hover:bg-blue-600"
          >
            <Navigation size={19} />
            Start Ride
            <ArrowUpRight size={17} />
          </button>
        </section>

        {/* DASHBOARD STATISTICS */}
        <section className="mt-10 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {dashboardStats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="rounded-2xl border border-[#222D3E] bg-[#101622] p-5"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#3185FF]/10 text-[#3185FF]">
                  <Icon size={19} />
                </div>

                <p className="mt-5 text-xs text-[#8995A8]">
                  {stat.label}
                </p>

                <div className="mt-2 flex items-baseline gap-1">
                  <span className="text-2xl font-bold">
                    {loading ? "..." : stat.value}
                  </span>

                  <span className="text-[10px] text-[#8995A8]">
                    {stat.unit}
                  </span>
                </div>
              </div>
            );
          })}
        </section>

        {/* MONTHLY DISTANCE + MOTORCYCLE */}
        <section className="mt-6 grid gap-6 lg:grid-cols-3">
          <div className="rounded-2xl border border-[#222D3E] bg-[#101622] p-5 lg:col-span-2">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold">
                  Monthly Distance
                </h3>

                <p className="mt-1 text-xs text-[#8995A8]">
                  Your riding activity
                </p>
              </div>

              <span className="rounded-lg bg-[#3185FF]/10 px-3 py-2 text-xs text-[#3185FF]">
                {CURRENT_YEAR}
              </span>
            </div>

            <div className="mt-8 h-56 w-full">
              {!loading && rides.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <Route size={32} className="text-[#3185FF]" />

                  <p className="mt-3 text-sm font-semibold">
                    No riding activity yet
                  </p>

                  <p className="mt-1 text-xs text-[#8995A8]">
                    Start your first ride to see your statistics.
                  </p>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={monthlyData}>
                    <defs>
                      <linearGradient
                        id="distanceGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="#3185FF"
                          stopOpacity={0.35}
                        />

                        <stop
                          offset="100%"
                          stopColor="#3185FF"
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>

                    <XAxis
                      dataKey="month"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#8995A8", fontSize: 12 }}
                    />

                    <Tooltip
                      contentStyle={{
                        background: "#161F2E",
                        border: "1px solid #222D3E",
                        borderRadius: "10px",
                        color: "#FFFFFF",
                      }}
                      formatter={(value) => [
                        `${value} km`,
                        "Distance",
                      ]}
                    />

                    <Area
                      type="monotone"
                      dataKey="distance"
                      stroke="#3185FF"
                      strokeWidth={3}
                      fill="url(#distanceGradient)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* SELECTED MOTORCYCLE */}
          <div className="rounded-2xl border border-[#222D3E] bg-[#101622] p-5">
            <div className="flex items-center gap-2">
              <Bike size={19} className="text-[#3185FF]" />

              <h3 className="font-semibold">
                Selected Motorcycle
              </h3>
            </div>

            <div className="mt-8 flex h-32 items-center justify-center overflow-hidden rounded-xl bg-[#161F2E]">
              {motorcycle?.photo ? (
                <img
                  src={motorcycle.photo}
                  alt={motorcycle.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <Bike
                  size={75}
                  strokeWidth={1.2}
                  className="text-[#3185FF]"
                />
              )}
            </div>

            {motorcycle ? (
              <>
                <h4 className="mt-5 text-lg font-bold">
                  {motorcycle.name}
                </h4>

                <p className="mt-1 text-xs text-[#8995A8]">
                  {motorcycle.brand} · {motorcycle.year}
                </p>

                <div className="mt-5 flex justify-between border-t border-[#222D3E] pt-4 text-xs">
                  <span className="text-[#8995A8]">
                    Engine Capacity
                  </span>

                  <span className="font-semibold">
                    {motorcycle.cc} CC
                  </span>
                </div>
              </>
            ) : (
              <div className="mt-5">
                <h4 className="font-semibold">
                  No motorcycle selected
                </h4>

                <p className="mt-1 text-xs text-[#8995A8]">
                  Add a motorcycle to your garage first.
                </p>
              </div>
            )}

            <button
              onClick={() => router.push("/garage")}
              className="mt-5 w-full rounded-lg border border-[#222D3E] py-3 text-xs font-semibold transition hover:border-[#3185FF] hover:text-[#3185FF]"
            >
              Manage Garage
            </button>
          </div>
        </section>
      </div>

      {/* BOTTOM NAVIGATION */}
      <nav className="fixed bottom-0 left-0 z-50 w-full border-t border-[#222D3E] bg-[#101622]/95 px-8 py-3 backdrop-blur-xl">
        <div className="mx-auto flex max-w-md items-center justify-around">
          <button className="flex flex-col items-center gap-1 text-[#3185FF]">
            <Home size={21} />
            <span className="text-[10px] font-semibold">
              Home
            </span>
          </button>

          <button
            onClick={() => router.push("/profile")}
            className="flex flex-col items-center gap-1 text-[#8995A8] transition hover:text-white"
          >
            <UserRound size={21} />
            <span className="text-[10px]">
              Profile
            </span>
          </button>
        </div>
      </nav>
    </main>
  );
}
