"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ShieldCheck, KeyRound, Mail } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"email" | "otp">("email");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [infoMsg, setInfoMsg] = useState("");
  const [success, setSuccess] = useState(false);

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");
    setInfoMsg("");

    try {
      const res = await fetch("/api/auth/otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "send", email }),
      });
      const data = await res.json();

      if (res.ok) {
        setStep("otp");
        if (data.devHint) setInfoMsg(data.devHint);
      } else {
        setErrorMsg(data.error || "Failed to request verification code.");
      }
    } catch {
      setErrorMsg("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/auth/otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "verify", email, otp }),
      });
      const data = await res.json();

      if (res.ok) {
        setSuccess(true);
        setTimeout(() => {
          router.push("/admin/dashboard");
        }, 900);
      } else {
        setErrorMsg(data.error || "Invalid verification code.");
      }
    } catch {
      setErrorMsg("Verification failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full min-h-screen bg-[#F8F1E8] flex items-center justify-center py-16 px-5 font-montserrat">
      <div className="w-full max-w-md bg-[#FAF6F0] border border-black/15 p-8 sm:p-12 shadow-2xl relative text-center rounded-[4px]">
        <Link
          href="/"
          className="absolute top-5 left-5 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-[#221E1B]/60 hover:text-[#452702] transition-colors font-semibold"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Site</span>
        </Link>

        {/* Brand Logo */}
        <div className="flex justify-center mb-6 mt-2">
          <div className="relative h-16 w-36">
            <Image
              src="/images/kairose-logo.png"
              alt="KaiRose Studio Admin"
              fill
              priority
              sizes="160px"
              className="object-contain"
            />
          </div>
        </div>

        {/* Heading */}
        <div className="space-y-2 mb-8">
          <span className="text-[10px] font-bold tracking-[0.26em] uppercase text-[#7E4E15] flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5" />
            Studio System Access
          </span>
          <h1 className="font-cradley text-3xl text-[#452702] uppercase tracking-wide">
            Admin Portal
          </h1>
          <div className="w-12 h-[1px] bg-[#7E4E15]/40 mx-auto" />
        </div>

        {errorMsg && (
          <div className="mb-6 p-3 bg-red-50 border border-red-200 text-red-800 text-xs font-medium rounded-[2px]">
            {errorMsg}
          </div>
        )}

        {infoMsg && !errorMsg && (
          <div className="mb-6 p-3 bg-amber-50 border border-amber-200 text-[#452702] text-xs font-medium rounded-[2px]">
            {infoMsg}
          </div>
        )}

        {success ? (
          <div className="py-8 space-y-3 text-center">
            <div className="text-emerald-700 font-semibold text-xs tracking-widest animate-pulse uppercase">
              Access Approved. Entering KaiRose Workspace...
            </div>
          </div>
        ) : step === "email" ? (
          <form onSubmit={handleRequestOtp} className="space-y-5 text-left">
            <div className="space-y-2">
              <label className="text-[11px] font-bold tracking-widest text-[#452702] uppercase flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-[#7E4E15]" />
                Administrator Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@kairosegroup.com"
                className="w-full border border-black/15 text-sm px-4 py-3 text-[#221E1B] placeholder:text-[#221E1B]/35 focus:outline-none focus:border-[#452702] rounded-[2px] bg-white"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#452702] hover:bg-[#5D3503] text-white text-xs font-semibold tracking-[0.18em] uppercase py-3.5 transition-colors disabled:opacity-50 cursor-pointer rounded-[2px]"
            >
              {loading ? "Requesting Code..." : "Request Login OTP"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-5 text-left">
            <div className="space-y-2">
              <label className="text-[11px] font-bold tracking-widest text-[#452702] uppercase flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-[#7E4E15]" />
                Verification OTP
              </label>
              <input
                type="text"
                maxLength={6}
                required
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="123456"
                className="w-full border border-black/15 px-4 py-3 tracking-[0.3em] text-[#452702] placeholder:text-[#221E1B]/25 focus:outline-none focus:border-[#452702] rounded-[2px] bg-white font-mono text-center text-lg font-bold"
              />
              <p className="text-[11px] text-[#221E1B]/65 text-center pt-1">
                Code requested for <span className="font-semibold text-[#452702]">{email}</span>
              </p>
            </div>

            <div className="flex flex-col gap-2.5">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#452702] hover:bg-[#5D3503] text-white text-xs font-semibold tracking-[0.18em] uppercase py-3.5 transition-colors disabled:opacity-50 cursor-pointer rounded-[2px]"
              >
                {loading ? "Verifying..." : "Verify & Enter Dashboard"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setStep("email");
                  setOtp("");
                  setErrorMsg("");
                }}
                className="w-full text-[11px] uppercase tracking-wider text-[#7E4E15] hover:text-[#452702] py-2 font-semibold cursor-pointer"
              >
                Change Email
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
