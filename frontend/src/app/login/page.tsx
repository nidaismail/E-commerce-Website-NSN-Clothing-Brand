"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { apiFetch } from "@/lib/api";
import { useStore } from "@/context/StoreContext";
import type { AuthResponse } from "@/lib/types";

export default function LoginPage() {
  const router = useRouter();
  const { loginWithResponse, notify } = useStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiFetch<AuthResponse>("/auth/login", {
        method: "POST",
        auth: false,
        body: JSON.stringify({ email, password }),
      });
      await loginWithResponse(res);
      notify(`Welcome back, ${res.user.full_name}`);
      router.push(res.user.role === "admin" ? "/admin" : "/account");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Invalid credentials", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="nsn-container py-16 max-w-md">
      <div className="rounded-3xl border border-sandBorder bg-white p-8 sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-clay text-center">
          NSN Account
        </p>
        <h1 className="mt-2 font-serif text-4xl font-medium text-ink text-center">Sign In</h1>

        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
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
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-sandBorder bg-ivory px-4 py-3 text-sm focus:border-ink focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-ink py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-ivory hover:bg-clay disabled:opacity-50 transition"
          >
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-taupe">
          New to NSN?{" "}
          <Link href="/register" className="font-semibold text-clay underline underline-offset-4">
            Create an account
          </Link>
        </p>

        <div className="mt-6 rounded-2xl bg-stoneSoft/70 p-4 text-xs text-taupe space-y-1">
          <p className="font-semibold text-ink">Local Seed Accounts:</p>
          <p>Admin: admin@nsn.pk / Admin@123</p>
          <p>Customer: ayesha@example.com / Customer@123</p>
        </div>
      </div>
    </div>
  );
}
