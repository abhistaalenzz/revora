
"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Bike,
  CalendarDays,
  Clock3,
  Gauge,
  MapPin,
  Route,
  Navigation,
  ImageDown,
  FileDown,
} from "lucide-react";
import dynamic from "next/dynamic";
import { toJpeg } from "html-to-image";
import jsPDF from "jspdf";

import {
  getSession,
  getRides,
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

function RideDetailContent() {
  const router = useRouter();
  const params = useParams();
  const exportRef = useRef<HTMLDivElement>(null);

  const [ride, setRide] = useState<Ride | null>(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState("");

  useEffect(() => {
    if (!getSession()) {
      router.replace("/login");
      return;
    }

    const rides = getRides();
    const selectedRide = rides.find(
      (item) => item.id === String(params.id)
    );

    setRide(selectedRide ?? null);
    setLoading(false);
  }, [params.id, router]);

  function formatDuration(seconds: number) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;

    if (hours > 0) {
      return `${hours} jam ${minutes} menit`;
    }

    if (minutes > 0) {
      return `${minutes} menit ${remainingSeconds} detik`;
    }

    return `${remainingSeconds} detik`;
  }

  function formatDate(date: string) {
    return new Date(date).toLocaleDateString("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  function formatTime(date: string) {
    return new Date(date).toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  async function createExportImage() {
    if (!exportRef.current) {
      throw new Error("Konten perjalanan tidak ditemukan.");
    }

    const mapElement = exportRef.current.querySelector(
      ".leaflet-container"
    );

    if (mapElement) {
      window.dispatchEvent(new Event("resize"));

      await new Promise((resolve) => {
        setTimeout(resolve, 1500);
      });
    }

    return await toJpeg(exportRef.current, {
      quality: 0.95,
      backgroundColor: "#080B12",
      pixelRatio: 2,
      cacheBust: true,
    });
  }

  async function exportJPG() {
    if (!ride || exporting) return;

    try {
      setExporting(true);
      setExportError("");

      const image = await createExportImage();

      const link = document.createElement("a");
      link.download = `REVORA-${ride.id}.jpg`;
      link.href = image;
      link.click();
    } catch (error) {
      console.error(error);
      setExportError("Gagal membuat JPG. Silakan coba lagi.");
    } finally {
      setExporting(false);
    }
  }

  async function exportPDF() {
    if (!ride || exporting) return;

    try {
      setExporting(true);
      setExportError("");

      const image = await createExportImage();
      const pdf = new jsPDF("p", "mm", "a4");

      const pageWidth = 190;
      const pageHeight = 277;
      const imageWidth = exportRef.current!.offsetWidth;
      const imageHeight = exportRef.current!.offsetHeight;

      const ratio = Math.min(
        pageWidth / imageWidth,
        pageHeight / imageHeight
      );

      const finalWidth = imageWidth * ratio;
      const finalHeight = imageHeight * ratio;

      pdf.addImage(
        image,
        "JPEG",
        (210 - finalWidth) / 2,
        10,
        finalWidth,
        finalHeight
      );

      pdf.save(`REVORA-${ride.id}.pdf`);
    } catch (error) {
      console.error(error);
      setExportError("Gagal membuat PDF. Silakan coba lagi.");
    } finally {
      setExporting(false);
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center text-sm text-[#8995A8]">
        Memuat detail perjalanan...
      </main>
    );
  }

  if (!ride) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center px-5 text-center">
        <Route size={42} className="mb-4 text-[#3185FF]" />

        <h1 className="text-xl font-bold">
          Perjalanan tidak ditemukan
        </h1>

        <p className="mt-2 text-sm text-[#8995A8]">
          Data perjalanan mungkin sudah tidak tersedia.
        </p>

        <button
          onClick={() => router.push("/history")}
          className="mt-6 rounded-xl bg-[#3185FF] px-5 py-3 text-sm font-semibold text-white"
        >
          Kembali ke Riwayat
        </button>
      </main>
    );
  }

  const stats = [
    {
      label: "Jarak",
      value: ride.distance.toFixed(2),
      unit: "km",
      icon: MapPin,
    },
    {
      label: "Durasi",
      value: formatDuration(ride.duration),
      unit: "",
      icon: Clock3,
    },
    {
      label: "Rata-rata",
      value: String(ride.averageSpeed),
      unit: "km/h",
      icon: Gauge,
    },
    {
      label: "Kecepatan Maks.",
      value: String(ride.maxSpeed),
      unit: "km/h",
      icon: Navigation,
    },
  ];

  const routePosition =
    ride.route.length > 0
      ? {
          lat: ride.route[ride.route.length - 1].lat,
          lng: ride.route[ride.route.length - 1].lng,
        }
      : null;

  return (
    <main className="min-h-screen px-5 pb-12 pt-7 sm:px-8">
      <div className="mx-auto max-w-5xl">
        <header className="mb-8 flex items-center gap-4">
          <button
            onClick={() => router.push("/history")}
            className="rounded-xl border border-[#222D3E] bg-[#101622] p-3 text-[#8995A8]"
          >
            <ArrowLeft size={20} />
          </button>

          <div>
            <h1 className="text-2xl font-bold">Ride Details</h1>
            <p className="mt-1 text-sm text-[#8995A8]">
              Informasi lengkap perjalanan.
            </p>
          </div>
        </header>

        <div
          ref={exportRef}
          className="rounded-2xl bg-[#080B12] p-2"
        >
          <div className="mb-6 rounded-2xl border border-[#222D3E] bg-[#101622] p-5">
            <div className="mb-5">
              <p className="text-xs font-bold tracking-[0.2em] text-[#3185FF]">
                REVORA
              </p>
              <p className="mt-1 text-[10px] tracking-widest text-[#8995A8]">
                RIDE TRACKING EXPERIENCE
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-[#161F2E] p-3 text-[#3185FF]">
                <Bike size={24} />
              </div>

              <div>
                <h2 className="font-bold">{ride.motorcycleName}</h2>
                <p className="mt-1 text-xs text-[#8995A8]">
                  Kendaraan yang digunakan
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-3 border-t border-[#222D3E] pt-5">
              <div className="flex items-center gap-3 text-sm">
                <CalendarDays size={17} className="text-[#3185FF]" />
                <span>{formatDate(ride.date)}</span>
              </div>

              <div className="flex items-center gap-3 text-sm">
                <Clock3 size={17} className="text-[#3185FF]" />
                <span>
                  Mulai pukul {formatTime(ride.startTime)}
                </span>
              </div>
            </div>
          </div>

          <h2 className="mb-4 font-semibold">
            Ringkasan Perjalanan
          </h2>

          <div className="mb-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.label}
                  className="rounded-xl border border-[#222D3E] bg-[#101622] p-4"
                >
                  <Icon size={20} className="text-[#3185FF]" />

                  <p className="mt-3 text-xs text-[#8995A8]">
                    {stat.label}
                  </p>

                  <p className="mt-1 text-lg font-bold">
                    {stat.value}
                    {stat.unit && (
                      <span className="ml-1 text-xs font-medium text-[#8995A8]">
                        {stat.unit}
                      </span>
                    )}
                  </p>
                </div>
              );
            })}
          </div>

          <h2 className="mb-4 font-semibold">
            Rute Perjalanan
          </h2>

          <div className="mb-5 overflow-hidden rounded-2xl border border-[#222D3E]">
            <RideMap
              position={routePosition}
              route={ride.route}
              accuracy={0}
            />
          </div>

          {ride.route.length === 0 && (
            <p className="mb-5 text-center text-xs text-[#8995A8]">
              Data koordinat rute tidak tersedia untuk perjalanan ini.
            </p>
          )}
        </div>

        <div className="mt-6">
          <h2 className="mb-3 font-semibold">Export Perjalanan</h2>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={exportJPG}
              disabled={exporting}
              className="flex items-center justify-center gap-2 rounded-xl border border-[#222D3E] bg-[#101622] py-3 text-sm font-semibold text-white disabled:opacity-50"
            >
              <ImageDown size={18} />
              Export JPG
            </button>

            <button
              onClick={exportPDF}
              disabled={exporting}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#3185FF] py-3 text-sm font-semibold text-white disabled:opacity-50"
            >
              <FileDown size={18} />
              Export PDF
            </button>
          </div>

          {exporting && (
            <p className="mt-3 text-center text-xs text-[#8995A8]">
              Sedang membuat file...
            </p>
          )}

          {exportError && (
            <p className="mt-3 text-center text-xs text-red-400">
              {exportError}
            </p>
          )}
        </div>
      </div>
    </main>
  );
}

export default function RideDetailPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center text-sm text-[#8995A8]">
          Memuat detail perjalanan...
        </main>
      }
    >
      <RideDetailContent />
    </Suspense>
  );
}
