'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useTurf } from '@/context/TurfContext';
import { ShieldCheck, Lock, KeyRound, AlertCircle, ArrowRight, ArrowLeft } from 'lucide-react';

export const OwnerSecurityGate: React.FC = () => {
  const { ownerLogin, turfs } = useTurf();
  const [partnerId, setPartnerId] = useState('turf-1');
  const [pin, setPin] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pin.trim()) {
      setErrorMsg('Please enter your 4-digit Manager PIN');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg('');

    setTimeout(() => {
      const success = ownerLogin(pin);
      if (!success) {
        setIsSubmitting(false);
        setErrorMsg('Access Denied: Invalid Manager PIN. (Use demo PIN: 8492)');
      }
    }, 600);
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
              Authorized access for turf owners, ground managers, and gate check-in operators.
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
              <label className="text-[11px] font-semibold text-champagne/70 uppercase tracking-wider block mb-1.5">
                Select Your Managed Venue
              </label>
              <select
                value={partnerId}
                onChange={(e) => setPartnerId(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl bg-brunswick-950/90 border border-champagne/20 text-sm font-semibold text-champagne focus:outline-none focus:ring-2 focus:ring-moss cursor-pointer"
              >
                {turfs.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} — {t.locality}
                  </option>
                ))}
              </select>
            </div>

            {/* Manager PIN */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[11px] font-semibold text-champagne/70 uppercase tracking-wider block">
                  Manager Security PIN
                </label>
                <span className="text-[10px] text-moss font-mono font-bold">
                  Demo PIN: 8492
                </span>
              </div>
              <div className="relative">
                <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-champagne/50" />
                <input
                  type="password"
                  maxLength={6}
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="Enter 4-digit PIN (e.g. 8492)"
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

          {/* Demo Testing Helper */}
          <div className="pt-2 border-t border-champagne/15 text-center">
            <p className="text-[11px] text-champagne/60">
              For testing, click to auto-fill:
            </p>
            <div className="flex items-center justify-center gap-2 mt-2">
              <button
                type="button"
                onClick={() => setPin('8492')}
                className="px-3 py-1 rounded-full bg-brunswick-950 hover:bg-brunswick-800 text-xs font-mono text-moss transition border border-champagne/15"
              >
                PIN: 8492
              </button>
              <button
                type="button"
                onClick={() => setPin('1234')}
                className="px-3 py-1 rounded-full bg-slate-800 hover:bg-slate-700 text-xs font-mono text-slate-300 transition"
              >
                PIN: 1234
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* Footer */}
      <div className="p-6 text-center text-xs text-slate-600 relative z-10">
        Horizon TurfOS • Private Infrastructure for Sports Court Operators • End-to-End Encrypted
      </div>
    </div>
  );
};
