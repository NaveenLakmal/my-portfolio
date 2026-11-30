import { ArrowUp, Github, Linkedin, Mail } from 'lucide-react';
import profileData from '../../data/profile.json';
import socialLinksData from '../../data/socialLinks.json';
import { isConfiguredUrl } from '../../utils/portfolioLogic';

const SOCIAL_ICONS = {
  Github,
  Linkedin,
  Mail,
};

export default function Footer() {
  const currentYear = new Date().getFullYear();

  const handleBackToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="px-4 sm:px-6 lg:px-8 pb-8 pt-6">
      <div className="relative max-w-[1280px] mx-auto rounded-3xl overflow-hidden footer-lime-canvas border border-[#C8FF24]/20 px-6 sm:px-12 pt-16 sm:pt-20 pb-10">
        {/* Decorative oversized lime arcs inspired by the reference footer */}
        <svg
          aria-hidden="true"
          viewBox="0 0 360 360"
          className="pointer-events-none hidden md:block absolute -left-24 top-8 w-[340px] h-[340px] text-[#C8FF24]/28"
          fill="none"
        >
          <circle
            cx="140"
            cy="180"
            r="138"
            stroke="currentColor"
            strokeWidth="22"
          />
        </svg>
        <svg
          aria-hidden="true"
          viewBox="0 0 360 360"
          className="pointer-events-none hidden md:block absolute -right-24 top-8 w-[340px] h-[340px] text-[#C8FF24]/28"
          fill="none"
        >
          <circle
            cx="220"
            cy="180"
            r="138"
            stroke="currentColor"
            strokeWidth="22"
          />
        </svg>

        <div className="relative z-10 flex flex-col items-center text-center">
          <a
            href="#home"
            className="inline-flex items-center gap-3 font-display text-2xl sm:text-3xl font-bold text-white tracking-[-0.03em] mb-3"
          >
            <span
              className="w-10 h-10 rounded-xl border border-[#C8FF24]/60 bg-[#0b1006]/80 text-[#C8FF24] flex items-center justify-center text-sm font-extrabold"
              aria-hidden="true"
            >
              {profileData.shortName}
            </span>
            <span>{profileData.name}</span>
          </a>

          <p className="text-sm sm:text-base text-[#D4DEC6] max-w-md mb-8">
            {profileData.title} · {profileData.currentRole} at{' '}
            {profileData.company}, {profileData.location}
          </p>

          <div className="flex items-center justify-center gap-3 mb-10">
            {socialLinksData.links.map((item) => {
              const Icon =
                SOCIAL_ICONS[item.icon as keyof typeof SOCIAL_ICONS] ?? Mail;
              const configured = isConfiguredUrl(item.url);

              if (configured) {
                return (
                  <a
                    key={item.id}
                    href={item.url}
                    target={item.url.startsWith('mailto:') ? undefined : '_blank'}
                    rel={item.url.startsWith('mailto:') ? undefined : 'noreferrer'}
                    aria-label={item.label}
                    className="w-11 h-11 rounded-md border border-white/25 bg-black/25 text-white hover:border-[#C8FF24] hover:text-[#C8FF24] flex items-center justify-center transition-colors"
                  >
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </a>
                );
              }

              return (
                <a
                  key={item.id}
                  href="#contact"
                  aria-label={`${item.label} (configure in socialLinks.json)`}
                  title={`${item.label} link can be set in src/data/socialLinks.json`}
                  className="w-11 h-11 rounded-md border border-white/20 bg-black/25 text-white/80 hover:border-[#C8FF24] hover:text-[#C8FF24] flex items-center justify-center transition-colors"
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </a>
              );
            })}
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 mb-12"
          >
            {profileData.navigation.map((nav) => (
              <a
                key={nav.id}
                href={nav.href}
                className="px-4 py-2 rounded-md border border-white/15 bg-black/25 text-xs sm:text-sm text-[#E4E7E0] hover:border-[#C8FF24]/60 hover:text-[#C8FF24] transition-colors whitespace-nowrap"
              >
                {nav.label}
              </a>
            ))}
          </nav>

          <div className="w-full pt-7 border-t border-white/12 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm text-[#B8C2AA]">
            <p>
              © {currentYear} {profileData.name}. All rights reserved.
            </p>

            <button
              type="button"
              onClick={handleBackToTop}
              aria-label="Back to top"
              className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-md border border-white/20 bg-black/30 text-white hover:border-[#C8FF24] hover:text-[#C8FF24] transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Back to top</span>
              <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
