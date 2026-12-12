
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Bike, LockKeyhole, UserRound } from "lucide-react";
import { DEMO_ACCOUNT } from "@/data/data";
import { saveSession } from "@/lib/storage";

export default function LoginPage() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (
      username.trim() === DEMO_ACCOUNT.username &&
      password === DEMO_ACCOUNT.password
    ) {
      saveSession(DEMO_ACCOUNT.username);
      router.push("/home");
      return;
    }

    setError("Username atau password salah.");
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-10">
      <div className="w-full max-w-md">
        <div className="mb-10 text-center">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#3185FF]">
            <Bike size={30} className="text-white" />
          </div>

          <h1 className="text-3xl font-extrabold tracking-[0.2em]">
            REVORA
          </h1>

          <p className="mt-2 text-xs tracking-widest text-[#8995A8]">
            RIDE TRACKING EXPERIENCE
          </p>
        </div>

        <div className="rounded-2xl border border-[#222D3E] bg-[#101622] p-7 sm:p-9">
          <h2 className="text-2xl font-bold">Welcome Back</h2>

          <p className="mt-2 text-sm text-[#8995A8]">
            Masuk untuk melanjutkan perjalananmu.
          </p>

          <form onSubmit={handleLogin} className="mt-8 space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium">
                Username
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-[#222D3E] bg-[#080B12] px-4">
                <UserRound size={18} className="text-[#8995A8]" />

                <input
                  type="text"
                  value={username}
                  onChange={(event) => {
                    setUsername(event.target.value);
                    setError("");
                  }}
                  placeholder="Masukkan username"
                  autoComplete="username"
                  required
                  className="h-12 w-full bg-transparent text-sm outline-none placeholder:text-[#596579]"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Password
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-[#222D3E] bg-[#080B12] px-4">
                <LockKeyhole size={18} className="text-[#8995A8]" />

                <input
                  type="password"
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    setError("");
                  }}
                  placeholder="Masukkan password"
                  autoComplete="current-password"
                  required
                  className="h-12 w-full bg-transparent text-sm outline-none placeholder:text-[#596579]"
                />
              </div>
            </div>

            {error && (
              <p className="text-sm text-red-400">{error}</p>
            )}

            <button
              type="submit"
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#3185FF] font-semibold text-white transition hover:bg-blue-600"
            >
              Sign In
              <ArrowRight size={18} />
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-[#596579]">
            REVORA DEMO ACCESS
          </p>
        </div>

        <p className="mt-8 text-center text-xs text-[#596579]">
          Built for every motorcycle journey.
        </p>
      </div>
    </main>
  );
}
