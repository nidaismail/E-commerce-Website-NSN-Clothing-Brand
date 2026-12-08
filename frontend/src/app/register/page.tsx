"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { apiFetch } from "@/lib/api";
import { useStore } from "@/context/StoreContext";
import type { AuthResponse } from "@/lib/types";

export default function RegisterPage() {
  const router = useRouter();
  const { loginWithResponse, notify } = useStore();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiFetch<AuthResponse>("/auth/register", {
        method: "POST",
        auth: false,
        body: JSON.stringify({
          full_name: fullName,
          email,
          phone: phone.trim() || null,
          password,
        }),
      });
      await loginWithResponse(res);
      notify("Welcome to NSN!");
      router.push("/account");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Registration failed", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="nsn-container py-16 max-w-md">
      <div className="rounded-3xl border border-sandBorder bg-white p-8 sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-clay text-center">
          Join NSN Studio
        </p>
        <h1 className="mt-2 font-serif text-4xl font-medium text-ink text-center">
          Create Account
        </h1>

        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-taupe mb-1.5">
              Full Name
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Ayesha Khan"
              className="w-full rounded-xl border border-sandBorder bg-ivory px-4 py-3 text-sm focus:border-ink focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-taupe mb-1.5">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-sandBorder bg-ivory px-4 py-3 text-sm focus:border-ink focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-taupe mb-1.5">
              Phone (Optional)
            </label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+92 300 1234567"
              className="w-full rounded-xl border border-sandBorder bg-ivory px-4 py-3 text-sm focus:border-ink focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-taupe mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="w-full rounded-xl border border-sandBorder bg-ivory px-4 py-3 text-sm focus:border-ink focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-ink py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-ivory hover:bg-clay disabled:opacity-50 transition"
          >
            {loading ? "Creating..." : "Create Account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-taupe">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-clay underline underline-offset-4">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
