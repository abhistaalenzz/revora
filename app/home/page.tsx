
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Bike,
  Clock3,
  Gauge,
  Home,
  MapPin,
  Navigation,
  Route,
  UserRound,
  LogOut,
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
  DASHBOARD_STATS,
  MONTHLY_RIDES,
  RECENT_RIDES,
  SELECTED_MOTORCYCLE,
} from "@/data/mock-data";
import { clearSession, getSession } from "@/lib/storage";

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    if (!getSession()) {
      router.replace("/login");
    }
  }, [router]);

  function handleLogout() {
    clearSession();
    router.replace("/login");
  }

  return (
    <main className="min-h-screen bg-[#080B12] pb-28 text-white">
      <div className="mx-auto max-w-7xl px-5 py-7 sm:px-8">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-3">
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
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-lg border border-[#222D3E] px-3 py-2 text-xs text-[#8995A8] transition hover:border-red-500 hover:text-red-400"
          >
            <LogOut size={15} />
            Logout
          </button>
        </header>

        <section className="mt-12 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm text-[#8995A8]">
              Welcome back,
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

        <section className="mt-10 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {DASHBOARD_STATS.map((stat, index) => {
            const icons = [
              Route,
              Bike,
              Gauge,
              Clock3,
            ];

            const Icon = icons[index];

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
                    {stat.value}
                  </span>

                  <span className="text-[10px] text-[#8995A8]">
                    {stat.unit}
                  </span>
                </div>
              </div>
            );
          })}
        </section>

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
                2026
              </span>
            </div>

            <div className="mt-8 h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={MONTHLY_RIDES}>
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
                    formatter={(value) => [`${value} km`, "Distance"]}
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
            </div>
          </div>

          <div className="rounded-2xl border border-[#222D3E] bg-[#101622] p-5">
            <div className="flex items-center gap-2">
              <Bike size={19} className="text-[#3185FF]" />
              <h3 className="font-semibold">
                Selected Motorcycle
              </h3>
            </div>

            <div className="mt-8 flex h-32 items-center justify-center rounded-xl bg-[#161F2E]">
              <Bike size={75} strokeWidth={1.2} className="text-[#3185FF]" />
            </div>

            <h4 className="mt-5 text-lg font-bold">
              {SELECTED_MOTORCYCLE.name}
            </h4>

            <p className="mt-1 text-xs text-[#8995A8]">
              {SELECTED_MOTORCYCLE.brand} · {SELECTED_MOTORCYCLE.year}
            </p>

            <div className="mt-5 flex justify-between border-t border-[#222D3E] pt-4 text-xs">
              <span className="text-[#8995A8]">Engine Capacity</span>
              <span className="font-semibold">
                {SELECTED_MOTORCYCLE.cc} CC
              </span>
            </div>

            <button
              onClick={() => router.push("/garage")}
              className="mt-5 w-full rounded-lg border border-[#222D3E] py-3 text-xs font-semibold transition hover:border-[#3185FF] hover:text-[#3185FF]"
            >
              Manage Garage
            </button>
          </div>
        </section>

        <section className="mt-6 rounded-2xl border border-[#222D3E] bg-[#101622] p-5">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h3 className="font-semibold">
                Recent Activities
              </h3>
              <p className="mt-1 text-xs text-[#8995A8]">
                Your latest 5 rides
              </p>
            </div>

            <button
              onClick={() => router.push("/history")}
              className="text-xs font-semibold text-[#3185FF] hover:text-blue-400"
            >
              View All
            </button>
          </div>

          <div className="space-y-3">
            {RECENT_RIDES.map((ride) => (
              <div
                key={ride.id}
                onClick={() => router.push(`/ride/${ride.id}`)}
                className="flex cursor-pointer flex-col justify-between gap-3 rounded-xl border border-[#222D3E] bg-[#080B12] p-4 transition hover:border-[#3185FF] sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#3185FF]/10 text-[#3185FF]">
                    <MapPin size={19} />
                  </div>

                  <div>
                    <p className="text-sm font-semibold">
                      {ride.motorcycle}
                    </p>
                    <p className="mt-1 text-[11px] text-[#8995A8]">
                      {ride.date} · {ride.time}
                    </p>
                  </div>
                </div>

                <div className="flex gap-6 pl-13 sm:pl-0">
                  <div>
                    <p className="text-sm font-bold">
                      {ride.distance}
                    </p>
                    <p className="mt-1 text-[10px] text-[#8995A8]">
                      Distance
                    </p>
                  </div>

                  <div>
                    <p className="text-sm font-bold">
                      {ride.duration}
                    </p>
                    <p className="mt-1 text-[10px] text-[#8995A8]">
                      Duration
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <nav className="fixed bottom-0 left-0 z-50 w-full border-t border-[#222D3E] bg-[#101622]/95 px-8 py-3 backdrop-blur-xl">
        <div className="mx-auto flex max-w-md items-center justify-around">
          <button className="flex flex-col items-center gap-1 text-[#3185FF]">
            <Home size={21} />
            <span className="text-[10px] font-semibold">Home</span>
          </button>

          <button
            onClick={() => router.push("/profile")}
            className="flex flex-col items-center gap-1 text-[#8995A8] transition hover:text-white"
          >
            <UserRound size={21} />
            <span className="text-[10px]">Profile</span>
          </button>
        </div>
      </nav>
    </main>
  );
}
