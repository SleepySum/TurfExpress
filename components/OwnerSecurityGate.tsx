'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useTurf } from '@/context/TurfContext';
import { ShieldCheck, Lock, KeyRound, BadgeCheck, AlertCircle, ArrowRight, ArrowLeft } from 'lucide-react';

export const OwnerSecurityGate: React.FC = () => {
  const { ownerLogin, turfs } = useTurf();
  const [partnerId, setPartnerId] = useState(turfs[0]?.id || 'big-bounce-govind-nagar');
  const [authCode, setAuthCode] = useState('');
  const [pin, setPin] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!authCode.trim()) {
      setErrorMsg('Please enter your Owner Auth Code');
      return;
    }
    if (!pin.trim()) {
      setErrorMsg('Please enter your Manager Security PIN');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg('');

    const res = await ownerLogin({
      turfId: partnerId,
      authCode,
      pin,
    });
    setIsSubmitting(false);
    if (!res.success) {
      setErrorMsg(res.error || 'Access Denied: Invalid Owner Auth Code or Security PIN.');
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-brunswick-950 text-champagne relative overflow-hidden">
      {/* Background Subtle Pitch Grid Lines */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.05]">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800">
          <circle cx="600" cy="400" r="200" fill="none" stroke="#F9E4C5" strokeWidth="2" />
          <line x1="600" y1="0" x2="600" y2="800" stroke="#F9E4C5" strokeWidth="2" />
          <rect x="50" y="200" width="250" height="400" fill="none" stroke="#F9E4C5" strokeWidth="2" />
          <rect x="900" y="200" width="250" height="400" fill="none" stroke="#F9E4C5" strokeWidth="2" />
        </svg>
      </div>

      {/* Top Header */}
      <div className="p-6 max-w-7xl mx-auto w-full flex items-center justify-between relative z-10">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-champagne text-brunswick flex items-center justify-center font-black text-base shadow-sm">
            T
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-champagne block">
              <span className="text-buff font-black">T</span>
              <span className="text-paynes">urf</span>
              <span className="text-champagne font-extrabold">Sync</span> <span className="text-moss font-bold">PartnerOS</span>
            </span>
            <span className="text-[10px] tracking-widest uppercase font-semibold text-champagne/60 block -mt-0.5">
              Restricted Partner Portal
            </span>
          </div>
        </div>

        <Link
          href="/"
          className="text-xs text-champagne/70 hover:text-white flex items-center gap-1.5 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Player Platform</span>
        </Link>
      </div>

      {/* Main Login Card */}
      <div className="flex-1 flex items-center justify-center p-4 relative z-10">
        <div className="w-full max-w-md p-8 sm:p-10 rounded-[36px] bg-brunswick-900/90 backdrop-blur-2xl border border-champagne/20 shadow-modal space-y-6">
          
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-champagne/15 text-champagne border border-champagne/25 flex items-center justify-center mx-auto shadow-inner">
              <Lock className="w-7 h-7 text-champagne" />
            </div>
            <h1 className="text-2xl font-black text-champagne tracking-tight">
              Turf Manager Sign In
            </h1>
            <p className="text-xs text-champagne/70 max-w-xs mx-auto leading-relaxed">
              Sign in with your venue&apos;s assigned Owner Auth Code and 6-digit Security PIN.
            </p>
          </div>

          {errorMsg && (
            <div className="p-3.5 rounded-2xl bg-rose-950/70 border border-rose-800 text-xs text-rose-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Venue Selector */}
            <div>
              <label htmlFor="owner-gate-venue" className="text-[11px] font-semibold text-champagne/70 uppercase tracking-wider block mb-1.5">
                Select Your Managed Venue
              </label>
              <select
                id="owner-gate-venue"
                value={partnerId}
                onChange={(e) => setPartnerId(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl bg-brunswick-950/90 border border-champagne/20 text-sm font-semibold text-champagne focus:outline-none focus:ring-2 focus:ring-moss cursor-pointer"
              >
                {turfs.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} — {t.locality}
                  </option>
                ))}
                <option value="all">All 8 Managed City Turfs (Master Access)</option>
              </select>
            </div>

            {/* Owner Auth Code */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="owner-gate-auth-code" className="text-[11px] font-semibold text-champagne/70 uppercase tracking-wider block">
                  Owner Auth Code
                </label>
                <span className="text-[10px] text-moss font-mono font-bold">
                  Venue-Scoped
                </span>
              </div>
              <div className="relative">
                <BadgeCheck className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-champagne/50" />
                <input
                  id="owner-gate-auth-code"
                  type="text"
                  maxLength={24}
                  autoComplete="username"
                  value={authCode}
                  onChange={(e) => setAuthCode(e.target.value.toUpperCase())}
                  placeholder="Enter Owner Auth Code (e.g. BBT-XXXX)"
                  className="w-full pl-11 pr-4 py-3 rounded-2xl bg-brunswick-950/90 border border-champagne/20 font-mono text-sm sm:text-base font-bold text-champagne placeholder-champagne/30 uppercase tracking-widest focus:outline-none focus:border-moss"
                />
              </div>
            </div>

            {/* Manager PIN */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="owner-gate-pin" className="text-[11px] font-semibold text-champagne/70 uppercase tracking-wider block">
                  Manager Security PIN
                </label>
                <span className="text-[10px] text-moss font-mono font-bold">
                  Server-Verified
                </span>
              </div>
              <div className="relative">
                <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-champagne/50" />
                <input
                  id="owner-gate-pin"
                  type="password"
                  maxLength={16}
                  inputMode="numeric"
                  autoComplete="current-password"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="Enter 6-digit Security PIN"
                  className="w-full pl-11 pr-4 py-3 rounded-2xl bg-brunswick-950/90 border border-champagne/20 font-mono text-base font-bold text-champagne placeholder-champagne/30 tracking-widest focus:outline-none focus:border-moss"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 px-6 rounded-full bg-champagne hover:bg-white text-brunswick font-bold text-sm transition-all duration-200 shadow-lg flex items-center justify-center gap-2 group active:scale-95 disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-brunswick/30 border-t-brunswick rounded-full animate-spin" />
                  <span>Verifying Credentials...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>Unlock TurfOS Dashboard</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </>
              )}
            </button>
          </form>

          {/* Security Notice */}
          <div className="pt-2 border-t border-champagne/15 text-center">
            <p className="text-[11px] text-champagne/60">
              Protected by HttpOnly signed session cookies and brute-force rate limiting.
            </p>
          </div>

        </div>
      </div>

      {/* Footer */}
      <div className="p-6 text-center text-xs text-champagne/50 relative z-10">
        TurfSync PartnerOS • Private Infrastructure for Sports Court Operators • Signed Session Security
      </div>
    </div>
  );
};
