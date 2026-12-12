
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import {
  ArrowLeft,
  Bike,
  Clock3,
  Gauge,
  MapPin,
  Pause,
  Play,
  Square,
  Navigation,
  AlertTriangle,
} from "lucide-react";

import {
  getSession,
  getMotorcycles,
  getActiveMotorcycle,
  getRides,
  saveRides,
  type Motorcycle,
  type Ride,
} from "@/lib/storage";

const RideMap = dynamic(() => import("@/components/RideMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-72 items-center justify-center rounded-2xl bg-[#101622] text-sm text-[#8995A8]">
      Memuat peta...
    </div>
  ),
});

interface Location {
  lat: number;
  lng: number;
}

type TrackingStatus = "idle" | "tracking" | "paused" | "finished";

function calculateDistance(a: Location, b: Location) {
  const earthRadius = 6371;
  const toRadians = (value: number) => (value * Math.PI) / 180;

  const latDifference = toRadians(b.lat - a.lat);
  const lngDifference = toRadians(b.lng - a.lng);

  const value =
    Math.sin(latDifference / 2) ** 2 +
    Math.cos(toRadians(a.lat)) *
      Math.cos(toRadians(b.lat)) *
      Math.sin(lngDifference / 2) ** 2;

  return earthRadius * 2 * Math.atan2(Math.sqrt(value), Math.sqrt(1 - value));
}

export default function TrackingPage() {
  const router = useRouter();

  const [motorcycle, setMotorcycle] = useState<Motorcycle | null>(null);
  const [status, setStatus] = useState<TrackingStatus>("idle");
  const [position, setPosition] = useState<Location | null>(null);
  const [route, setRoute] = useState<Location[]>([]);
  const [distance, setDistance] = useState(0);
  const [duration, setDuration] = useState(0);
  const [speed, setSpeed] = useState(0);
  const [maxSpeed, setMaxSpeed] = useState(0);
  const [accuracy, setAccuracy] = useState(0);
  const [gpsError, setGpsError] = useState("");
  const [gpsStatus, setGpsStatus] = useState<"waiting" | "good" | "medium" | "weak">("waiting");
  const [showFinishDialog, setShowFinishDialog] = useState(false);

  const watchId = useRef<number | null>(null);
  const timerId = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastPosition = useRef<Location | null>(null);
  const distanceRef = useRef(0);
  const startDate = useRef<Date | null>(null);
  const startedAt = useRef<string>("");
  const durationRef = useRef(0);
  const maxSpeedRef = useRef(0);
  const routeRef = useRef<Location[]>([]);
  const savingRef = useRef(false);

  useEffect(() => {
    if (!getSession()) {
      router.replace("/login");
      return;
    }

    const motorcycles = getMotorcycles();
    const activeId = getActiveMotorcycle();

    const selected = motorcycles.find((motor) => motor.id === activeId);

    if (!selected) {
      router.replace("/garage");
      return;
    }

    setMotorcycle(selected);
  }, [router]);

  useEffect(() => {
    return () => {
      if (watchId.current !== null) {
        navigator.geolocation.clearWatch(watchId.current);
      }

      if (timerId.current) {
        clearInterval(timerId.current);
      }
    };
  }, []);

  function startTimer() {
    if (timerId.current) {
      clearInterval(timerId.current);
    }

    timerId.current = setInterval(() => {
      durationRef.current += 1;
      setDuration(durationRef.current);
    }, 1000);
  }

  function stopTimer() {
    if (timerId.current) {
      clearInterval(timerId.current);
      timerId.current = null;
    }
  }

  function stopGPS() {
    if (watchId.current !== null) {
      navigator.geolocation.clearWatch(watchId.current);
      watchId.current = null;
    }
  }

  function handleGPSPosition(positionData: GeolocationPosition) {
    const current: Location = {
      lat: positionData.coords.latitude,
      lng: positionData.coords.longitude,
    };

    const currentAccuracy = positionData.coords.accuracy;
    const reportedSpeed = positionData.coords.speed;

    setPosition(current);
    setAccuracy(currentAccuracy);

    if (currentAccuracy <= 20) {
      setGpsStatus("good");
    } else if (currentAccuracy <= 50) {
      setGpsStatus("medium");
    } else {
      setGpsStatus("weak");
    }

    const safeSpeed =
      reportedSpeed !== null && reportedSpeed >= 0
        ? reportedSpeed * 3.6
        : 0;

    const currentSpeed = Math.round(safeSpeed);

    setSpeed(currentSpeed);

    if (currentSpeed > maxSpeedRef.current) {
      maxSpeedRef.current = currentSpeed;
      setMaxSpeed(currentSpeed);
    }

    // Simpan koordinat pertama sebagai titik awal rute.
    if (routeRef.current.length === 0) {
      routeRef.current = [current];
      setRoute([current]);
      lastPosition.current = current;
    }

    // Abaikan titik berikutnya jika akurasi GPS terlalu lemah.
    if (currentAccuracy > 50) {
      setGpsError("Akurasi GPS lemah. Menunggu sinyal lebih baik.");
      return;
    }

    setGpsError("");

    if (lastPosition.current) {
      const segment = calculateDistance(lastPosition.current, current);

      // Filter perpindahan yang terlalu jauh dalam satu pembacaan GPS.
      if (segment < 0.3) {
        distanceRef.current += segment;
        setDistance(distanceRef.current);
      }
    }

    lastPosition.current = current;

    const lastPoint = routeRef.current[routeRef.current.length - 1];

    if (
      !lastPoint ||
      calculateDistance(lastPoint, current) > 0.001
    ) {
      routeRef.current = [...routeRef.current, current];
      setRoute(routeRef.current);
    }
  }

  function handleGPSError(error: GeolocationPositionError) {
    setGpsStatus("weak");

    if (error.code === error.PERMISSION_DENIED) {
      setGpsError("Izin lokasi ditolak. Aktifkan izin lokasi browser.");
    } else if (error.code === error.POSITION_UNAVAILABLE) {
      setGpsError("Lokasi tidak tersedia. Periksa GPS perangkat.");
    } else {
      setGpsError("GPS terlalu lama merespons. Coba lagi.");
    }
  }

  function startGPS() {
    if (!navigator.geolocation) {
      setGpsError("Browser tidak mendukung GPS.");
      return;
    }

    setGpsError("");
    setGpsStatus("waiting");

    watchId.current = navigator.geolocation.watchPosition(
      handleGPSPosition,
      handleGPSError,
      {
        enableHighAccuracy: true,
        maximumAge: 0,
        timeout: 15000,
      }
    );
  }

  function handleStart() {
    if (!motorcycle) return;

    if (!navigator.geolocation) {
      setGpsError("Browser tidak mendukung GPS.");
      return;
    }

    if (!window.isSecureContext) {
      setGpsError("GPS membutuhkan HTTPS atau localhost.");
      return;
    }

    setRoute([]);
    routeRef.current = [];
    setPosition(null);
    setDistance(0);
    distanceRef.current = 0;
    setDuration(0);
    durationRef.current = 0;
    setSpeed(0);
    setMaxSpeed(0);
    maxSpeedRef.current = 0;
    lastPosition.current = null;
    savingRef.current = false;

    startedAt.current = new Date().toISOString();
    startDate.current = new Date();

    setStatus("tracking");
    startGPS();
    startTimer();
  }

  function handlePause() {
    stopGPS();
    stopTimer();
    setStatus("paused");
    setSpeed(0);
  }

  function handleResume() {
    if (savingRef.current) return;

    lastPosition.current = null;
    setStatus("tracking");
    startGPS();
    startTimer();
  }

  function handleFinish() {
    stopGPS();
    stopTimer();
    setSpeed(0);
    setStatus("finished");
    setShowFinishDialog(true);
  }

  function saveRide() {
    if (!motorcycle || savingRef.current) return;

    savingRef.current = true;

    const currentDate = startDate.current ?? new Date();
    const hours = durationRef.current / 3600;
    const averageSpeed = hours > 0 ? distanceRef.current / hours : 0;

    const ride: Ride = {
      id: crypto.randomUUID(),
      motorcycleId: motorcycle.id,
      motorcycleName: motorcycle.name,
      date: currentDate.toISOString(),
      startTime: startedAt.current,
      distance: Number(distanceRef.current.toFixed(2)),
      duration: durationRef.current,
      averageSpeed: Number(averageSpeed.toFixed(1)),
      maxSpeed: maxSpeedRef.current,
      route: routeRef.current,
    };

    const updatedRides = [ride, ...getRides()];

    saveRides(updatedRides);

    setShowFinishDialog(false);
    router.push("/history");
  }

  function discardRide() {
    setShowFinishDialog(false);
    setStatus("idle");
    setRoute([]);
    routeRef.current = [];
    setPosition(null);
    setDistance(0);
    distanceRef.current = 0;
    setDuration(0);
    durationRef.current = 0;
    setSpeed(0);
    setMaxSpeed(0);
    maxSpeedRef.current = 0;
    lastPosition.current = null;
    savingRef.current = false;
  }

  function formatDuration(seconds: number) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;

    return [
      String(hours).padStart(2, "0"),
      String(minutes).padStart(2, "0"),
      String(remainingSeconds).padStart(2, "0"),
    ].join(":");
  }

  const gpsLabel = {
    waiting: "Menunggu GPS",
    good: "GPS Bagus",
    medium: "GPS Sedang",
    weak: "GPS Lemah",
  }[gpsStatus];

  const gpsColor = {
    waiting: "#8995A8",
    good: "#22C55E",
    medium: "#EAB308",
    weak: "#EF4444",
  }[gpsStatus];

  return (
    <main className="min-h-screen px-4 pb-10 pt-6 sm:px-8">
      <div className="mx-auto max-w-5xl">
        <header className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push("/home")}
              className="rounded-xl border border-[#222D3E] bg-[#101622] p-3 text-[#8995A8]"
            >
              <ArrowLeft size={20} />
            </button>

            <div>
              <h1 className="text-xl font-bold">Ride Tracking</h1>
              <p className="text-xs text-[#8995A8]">REVORA GPS SYSTEM</p>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-[#222D3E] bg-[#101622] px-3 py-2">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: gpsColor }}
            />
            <span className="text-xs font-medium" style={{ color: gpsColor }}>
              {gpsLabel}
            </span>
          </div>
        </header>

        <div className="mb-5 flex items-center gap-3 rounded-xl border border-[#222D3E] bg-[#101622] p-4">
          <div className="rounded-xl bg-[#161F2E] p-3 text-[#3185FF]">
            <Bike size={22} />
          </div>

          <div>
            <p className="text-xs text-[#8995A8]">Motor Terpilih</p>
            <p className="mt-1 font-semibold">
              {motorcycle?.name ?? "Memuat motor..."}
            </p>
          </div>
        </div>

        <div className="mb-5 overflow-hidden rounded-2xl border border-[#222D3E]">
          <RideMap
            position={position}
            route={route}
            accuracy={accuracy}
          />
        </div>

        {gpsError && (
          <div className="mb-5 flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            <AlertTriangle size={19} className="mt-0.5 shrink-0" />
            <p>{gpsError}</p>
          </div>
        )}

        <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-[#222D3E] bg-[#101622] p-4">
            <MapPin size={19} className="text-[#3185FF]" />
            <p className="mt-3 text-xs text-[#8995A8]">Jarak</p>
            <p className="mt-1 text-xl font-bold">
              {distance.toFixed(2)}
              <span className="ml-1 text-xs font-medium text-[#8995A8]">km</span>
            </p>
          </div>

          <div className="rounded-xl border border-[#222D3E] bg-[#101622] p-4">
            <Clock3 size={19} className="text-[#3185FF]" />
            <p className="mt-3 text-xs text-[#8995A8]">Durasi</p>
            <p className="mt-1 text-xl font-bold">
              {formatDuration(duration)}
            </p>
          </div>

          <div className="rounded-xl border border-[#222D3E] bg-[#101622] p-4">
            <Gauge size={19} className="text-[#3185FF]" />
            <p className="mt-3 text-xs text-[#8995A8]">Kecepatan</p>
            <p className="mt-1 text-xl font-bold">
              {speed}
              <span className="ml-1 text-xs font-medium text-[#8995A8]">km/h</span>
            </p>
          </div>

          <div className="rounded-xl border border-[#222D3E] bg-[#101622] p-4">
            <Navigation size={19} className="text-[#3185FF]" />
            <p className="mt-3 text-xs text-[#8995A8]">Kecepatan Maks.</p>
            <p className="mt-1 text-xl font-bold">
              {maxSpeed}
              <span className="ml-1 text-xs font-medium text-[#8995A8]">km/h</span>
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-[#222D3E] bg-[#101622] p-5">
          <p className="mb-4 text-sm font-semibold">Kontrol Perjalanan</p>

          {status === "idle" && (
            <button
              onClick={handleStart}
              disabled={!motorcycle}
              className="flex h-14 w-full items-center justify-center gap-3 rounded-xl bg-[#3185FF] font-bold text-white transition hover:bg-blue-600 disabled:opacity-50"
            >
              <Play size={20} fill="currentColor" />
              Start Ride
            </button>
          )}

          {status === "tracking" && (
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={handlePause}
                className="flex h-14 items-center justify-center gap-2 rounded-xl border border-[#222D3E] bg-[#161F2E] font-semibold text-white"
              >
                <Pause size={19} />
                Pause
              </button>

              <button
                onClick={handleFinish}
                className="flex h-14 items-center justify-center gap-2 rounded-xl bg-red-500 font-semibold text-white"
              >
                <Square size={17} fill="currentColor" />
                Finish
              </button>
            </div>
          )}

          {status === "paused" && (
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={handleResume}
                className="flex h-14 items-center justify-center gap-2 rounded-xl bg-[#3185FF] font-semibold text-white"
              >
                <Play size={19} fill="currentColor" />
                Resume
              </button>

              <button
                onClick={handleFinish}
                className="flex h-14 items-center justify-center gap-2 rounded-xl bg-red-500 font-semibold text-white"
              >
                <Square size={17} fill="currentColor" />
                Finish
              </button>
            </div>
          )}
        </div>

        <p className="mt-5 text-center text-xs leading-6 text-[#596579]">
          GPS membutuhkan izin lokasi dan koneksi perangkat yang memadai.
          Gunakan kontrol aplikasi hanya saat kendaraan berhenti.
        </p>
      </div>

      {showFinishDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-5">
          <div className="w-full max-w-sm rounded-2xl border border-[#222D3E] bg-[#101622] p-6">
            <h2 className="text-xl font-bold">Selesaikan Perjalanan?</h2>

            <p className="mt-2 text-sm leading-6 text-[#8995A8]">
              Perjalanan akan disimpan ke riwayat REVORA.
            </p>

            <div className="mt-5 space-y-2 rounded-xl bg-[#080B12] p-4 text-sm">
              <div className="flex justify-between">
                <span className="text-[#8995A8]">Jarak</span>
                <span className="font-semibold">{distance.toFixed(2)} km</span>
              </div>

              <div className="flex justify-between">
                <span className="text-[#8995A8]">Durasi</span>
                <span className="font-semibold">{formatDuration(duration)}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-[#8995A8]">Titik GPS</span>
                <span className="font-semibold">{routeRef.current.length}</span>
              </div>
            </div>

            <button
              onClick={saveRide}
              className="mt-5 h-12 w-full rounded-xl bg-[#3185FF] font-semibold text-white"
            >
              Simpan Perjalanan
            </button>

            <button
              onClick={discardRide}
              className="mt-3 h-11 w-full rounded-xl border border-[#222D3E] text-sm text-[#8995A8]"
            >
              Buang Perjalanan
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
