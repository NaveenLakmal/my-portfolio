import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import profileData from '../data/profile.json';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col items-center justify-center px-6 py-16 relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hero-radial-glow opacity-75"
      />

      <div className="relative z-10 max-w-lg w-full text-center rounded-3xl border border-white/10 bg-[#111310]/90 p-8 sm:p-12">
        <p className="font-mono tabular-nums text-sm font-medium text-[#C8FF24] mb-3">
          Error 404
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-[-0.03em] text-white mb-4">
          Page not <span className="text-[#C8FF24]">found.</span>
        </h1>
        <p className="text-sm sm:text-base leading-relaxed text-[#9BA096] mb-8">
          The route you tried to visit does not exist on {profileData.name}
          &apos;s portfolio. Return to the main page to explore projects,
          experience, and technical skills.
        </p>

        <Link
          to="/"
          className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[48px] rounded-md bg-[#C8FF24] text-[#050505] text-sm font-semibold hover:bg-[#d8ff5e] transition-colors whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Return to Portfolio</span>
        </Link>
      </div>
    </div>
  );
}
