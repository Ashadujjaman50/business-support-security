"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock, Mail, ArrowRight, ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed");
        setLoading(false);
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-140px)] bg-[#F6F8FB] flex items-center justify-center px-4 py-14">
      <div className="w-full max-w-md rounded-2xl border border-[#E3E8F2] bg-white p-8 shadow-sm space-y-6">
        <div className="flex flex-col items-center text-center space-y-3">
          <BrandLogo variant="light" />
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FDF2F4] px-3 py-1 text-xs font-semibold text-[#C81E3A]">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Admin CMS Portal</span>
          </div>
          <h1 className="text-2xl font-extrabold text-[#0B1F4D]">
            Sign in to Manage Website
          </h1>
          <p className="text-xs text-slate-500">
            Manage Services, Pages, Blogs, FAQs, Leads, Appointments &amp; Marketing Tags.
          </p>
        </div>

        {error && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#0D1B36] mb-1.5">
              Admin Email
            </label>
            <div className="relative">
              <Mail className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="email"
                required
                dir="ltr"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@businesssupport.sa"
                className="w-full rounded-lg border border-[#D8E0EE] bg-[#F9FBFE] pl-10 pr-3.5 py-2.5 text-sm text-[#0D1B36] focus:border-[#0B1F4D] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0D1B36] mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="password"
                required
                dir="ltr"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full rounded-lg border border-[#D8E0EE] bg-[#F9FBFE] pl-10 pr-3.5 py-2.5 text-sm text-[#0D1B36] focus:border-[#0B1F4D] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0B1F4D] px-5 py-3 text-sm font-semibold text-white hover:bg-[#071535] disabled:opacity-60 transition-colors cursor-pointer"
          >
            <span>{loading ? "Signing in..." : "Sign In"}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="border-t border-[#E3E8F2] pt-4 text-center">
          <Link
            href="/"
            className="text-xs font-semibold text-slate-500 hover:text-[#0B1F4D]"
          >
            ← Back to Public Website
          </Link>
        </div>
      </div>
    </div>
  );
}
