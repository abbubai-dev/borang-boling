import React from 'react';
import { Trophy } from 'lucide-react';

export function HeaderBanner() {
  return (
    <header className="relative bg-slate-900 text-white overflow-hidden shadow-xl border-b-4 border-amber-400">
      {/* Background Banner Image */}
      <div className="absolute inset-0 z-0">
        <img
          src="/banner.png"
          alt="Bowling Pins and Ball Banner"
          className="w-full h-full object-cover object-center opacity-40 mix-blend-overlay scale-105 transition-transform duration-700 hover:scale-100"
        />
        {/* Dark Radial Overlay Gradient */}
        <div className="absolute inset-0 bg-linear-to-t from-slate-950 via-slate-900/80 to-blue-950/60" />
      </div>

      {/* Content Container */}
      <div className="relative z-10 max-w-2xl mx-auto px-4 py-8 text-center flex flex-col items-center">
        {/* Top Badge */}
        <div className="inline-flex items-center gap-2 bg-amber-400/20 border border-amber-400/40 text-amber-300 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-widest backdrop-blur-md mb-3 shadow-inner">
          <Trophy size={14} className="text-amber-400" />
          Edisi 2026
        </div>

        {/* Tournament Title */}
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-transparent bg-clip-text bg-linear-to-r from-white via-blue-100 to-amber-200 drop-shadow-md">
          KEJOHANAN BOLING
        </h1>
        <h2 className="text-xl md:text-2xl font-bold text-amber-400 tracking-wide mt-1 uppercase drop-shadow">
          PKPDKK 2026
        </h2>

        {/* Tagline */}
        <p className="text-xs md:text-sm text-slate-300 max-w-sm mt-2 font-medium">
          "Knock 'Em Down, Keep 'Em Smiling!" — Sertai cabaran dan tunjukkan kehebatan anda di lorong!
        </p>
      </div>
    </header>
  );
}