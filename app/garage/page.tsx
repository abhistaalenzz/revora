
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Bike,
  Plus,
  Trash2,
  Check,
  Camera,
  X,
} from "lucide-react";
import {
  getMotorcycles,
  saveMotorcycles,
  getActiveMotorcycle,
  setActiveMotorcycle,
  getSession,
  type Motorcycle,
} from "@/lib/storage";

export default function GaragePage() {
  const router = useRouter();

  const [motorcycles, setMotorcycles] = useState<Motorcycle[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [name, setName] = useState("");
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const [cc, setCc] = useState("");
  const [photo, setPhoto] = useState("");

  useEffect(() => {
    if (!getSession()) {
      router.replace("/login");
      return;
    }

    setMotorcycles(getMotorcycles());
    setActiveId(getActiveMotorcycle());
  }, [router]);

  function handlePhoto(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("File harus berupa gambar.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert("Ukuran foto maksimal 2 MB.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setPhoto(reader.result as string);
    };

    reader.readAsDataURL(file);
  }

  function handleAddMotorcycle(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const newMotorcycle: Motorcycle = {
      id: crypto.randomUUID(),
      name: name.trim(),
      brand: brand.trim(),
      model: model.trim(),
      year: Number(year),
      cc: Number(cc),
      photo,
    };

    const updated = [...motorcycles, newMotorcycle];

    saveMotorcycles(updated);
    setMotorcycles(updated);

    if (!activeId) {
      setActiveMotorcycle(newMotorcycle.id);
      setActiveId(newMotorcycle.id);
    }

    setName("");
    setBrand("");
    setModel("");
    setYear("");
    setCc("");
    setPhoto("");
    setShowForm(false);
  }

  function handleSelectMotorcycle(id: string) {
    setActiveMotorcycle(id);
    setActiveId(id);
  }

  function handleDeleteMotorcycle(id: string) {
    const confirmed = window.confirm(
      "Yakin ingin menghapus motor ini?"
    );

    if (!confirmed) return;

    const updated = motorcycles.filter((motor) => motor.id !== id);

    saveMotorcycles(updated);
    setMotorcycles(updated);

    if (activeId === id) {
      const nextActive = updated[0]?.id ?? null;

      if (nextActive) {
        setActiveMotorcycle(nextActive);
      } else {
        localStorage.removeItem("revora_active_motorcycle");
      }

      setActiveId(nextActive);
    }
  }

  return (
    <main className="min-h-screen px-5 pb-28 pt-7 sm:px-8">
      <div className="mx-auto max-w-5xl">
        <header className="mb-9 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push("/home")}
              className="rounded-xl border border-[#222D3E] bg-[#101622] p-3 text-[#8995A8] transition hover:text-white"
            >
              <ArrowLeft size={20} />
            </button>

            <div>
              <h1 className="text-2xl font-bold">My Garage</h1>
              <p className="mt-1 text-sm text-[#8995A8]">
                Kelola koleksi motor kamu.
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 rounded-xl bg-[#3185FF] px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-600"
          >
            <Plus size={18} />
            <span className="hidden sm:inline">Tambah Motor</span>
          </button>
        </header>

        <div className="mb-6 flex items-center justify-between">
          <div>
            <p className="text-sm text-[#8995A8]">Total Kendaraan</p>
            <p className="mt-1 text-2xl font-bold">
              {motorcycles.length} <span className="text-sm font-medium text-[#8995A8]">Motor</span>
            </p>
          </div>
        </div>

        {motorcycles.length === 0 ? (
          <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed border-[#334155] bg-[#101622] px-6 text-center">
            <div className="mb-4 rounded-2xl bg-[#161F2E] p-5">
              <Bike size={34} className="text-[#3185FF]" />
            </div>

            <h2 className="text-lg font-semibold">Garasi masih kosong</h2>

            <p className="mt-2 max-w-xs text-sm leading-6 text-[#8995A8]">
              Tambahkan motor pertamamu untuk mulai menggunakan fitur tracking.
            </p>

            <button
              onClick={() => setShowForm(true)}
              className="mt-6 rounded-xl bg-[#3185FF] px-5 py-3 text-sm font-semibold text-white"
            >
              Tambah Motor
            </button>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2">
            {motorcycles.map((motor) => {
              const isActive = activeId === motor.id;

              return (
                <div
                  key={motor.id}
                  className={`overflow-hidden rounded-2xl border bg-[#101622] ${
                    isActive ? "border-[#3185FF]" : "border-[#222D3E]"
                  }`}
                >
                  <div className="flex h-44 items-center justify-center bg-[#161F2E]">
                    {motor.photo ? (
                      <img
                        src={motor.photo}
                        alt={motor.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Bike size={58} className="text-[#596579]" />
                    )}
                  </div>

                  <div className="p-5">
                    <div className="mb-4 flex items-start justify-between gap-3">
                      <div>
                        <h2 className="text-lg font-bold">{motor.name}</h2>
                        <p className="mt-1 text-sm text-[#8995A8]">
                          {motor.brand} {motor.model}
                        </p>
                      </div>

                      {isActive && (
                        <span className="rounded-full bg-[#3185FF]/15 px-3 py-1 text-xs font-semibold text-[#3185FF]">
                          Aktif
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-3 border-y border-[#222D3E] py-4 text-sm">
                      <div>
                        <p className="text-xs text-[#8995A8]">Tahun</p>
                        <p className="mt-1 font-semibold">{motor.year}</p>
                      </div>

                      <div>
                        <p className="text-xs text-[#8995A8]">Kapasitas</p>
                        <p className="mt-1 font-semibold">{motor.cc} CC</p>
                      </div>
                    </div>

                    <div className="mt-4 flex gap-3">
                      <button
                        onClick={() => handleSelectMotorcycle(motor.id)}
                        disabled={isActive}
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#3185FF] py-3 text-sm font-semibold text-white transition hover:bg-blue-600 disabled:cursor-default disabled:bg-[#161F2E] disabled:text-[#8995A8]"
                      >
                        <Check size={16} />
                        {isActive ? "Motor Aktif" : "Pilih Motor"}
                      </button>

                      <button
                        onClick={() => handleDeleteMotorcycle(motor.id)}
                        className="rounded-xl border border-[#222D3E] px-4 text-red-400 transition hover:bg-red-400/10"
                        aria-label="Hapus motor"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4">
          <div className="my-auto w-full max-w-lg rounded-2xl border border-[#222D3E] bg-[#101622] p-6">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold">Tambah Motor</h2>
                <p className="mt-1 text-sm text-[#8995A8]">
                  Masukkan informasi kendaraan.
                </p>
              </div>

              <button
                onClick={() => setShowForm(false)}
                className="rounded-lg p-2 text-[#8995A8] hover:text-white"
                aria-label="Tutup formulir"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddMotorcycle} className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Foto Motor
                </label>

                <label className="flex h-36 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border border-dashed border-[#334155] bg-[#080B12]">
                  {photo ? (
                    <img
                      src={photo}
                      alt="Preview motor"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <>
                      <Camera size={25} className="text-[#8995A8]" />
                      <span className="mt-2 text-xs text-[#8995A8]">
                        Pilih foto, maksimal 2 MB
                      </span>
                    </>
                  )}

                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhoto}
                    className="hidden"
                  />
                </label>
              </div>

              {[
                { label: "Nama Motor", value: name, setter: setName, placeholder: "Contoh: Vario Harian" },
                { label: "Merek", value: brand, setter: setBrand, placeholder: "Contoh: Honda" },
                { label: "Model", value: model, setter: setModel, placeholder: "Contoh: Vario 125" },
                { label: "Tahun", value: year, setter: setYear, placeholder: "Contoh: 2023", type: "number" },
                { label: "Kapasitas CC", value: cc, setter: setCc, placeholder: "Contoh: 125", type: "number" },
              ].map((field) => (
                <div key={field.label}>
                  <label className="mb-2 block text-sm font-medium">
                    {field.label}
                  </label>

                  <input
                    type={field.type || "text"}
                    value={field.value}
                    onChange={(event) => field.setter(event.target.value)}
                    placeholder={field.placeholder}
                    required
                    min={field.type === "number" ? 1 : undefined}
                    className="h-12 w-full rounded-xl border border-[#222D3E] bg-[#080B12] px-4 text-sm outline-none transition focus:border-[#3185FF]"
                  />
                </div>
              ))}

              <button
                type="submit"
                className="flex h-12 w-full items-center justify-center rounded-xl bg-[#3185FF] font-semibold text-white transition hover:bg-blue-600"
              >
                Simpan Motor
              </button>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
