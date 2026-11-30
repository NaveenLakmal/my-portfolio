import { useState, useEffect } from 'react';
import { Download, Menu, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import profileData from '../../data/profile.json';
import { isConfiguredUrl } from '../../utils/portfolioLogic';
import { EDITORIAL_EASE } from '../common/MotionPrimitives';
import Button from '../common/Button';

interface NavbarProps {
  activeSection: string;
  onCvAction: () => void;
}

export default function Navbar({ activeSection, onCvAction }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const hasCvUrl = isConfiguredUrl(profileData.cvUrl);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  return (
    <header
      className={`sticky top-0 z-40 transition-colors duration-200 ${
        scrolled
          ? 'bg-[#050505]/92 backdrop-blur-md border-b border-white/8'
          : 'bg-[#050505]/70 backdrop-blur-sm border-b border-transparent'
      }`}
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 h-[72px] flex items-center justify-between gap-8">
        <a
          href="#home"
          className="inline-flex items-center gap-2.5 text-white font-display font-bold text-lg tracking-[-0.02em] whitespace-nowrap shrink-0"
        >
          <span
            className="w-8 h-8 rounded-lg border border-[#C8FF24]/50 bg-[#11150c] text-[#C8FF24] flex items-center justify-center text-xs font-extrabold tracking-tight"
            aria-hidden="true"
          >
            {profileData.shortName}
          </span>
          <span>{profileData.name}</span>
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-7"
        >
          {profileData.navigation.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-200 ${
                  isActive
                    ? 'text-[#C8FF24]'
                    : 'text-[#C8CCC4] hover:text-white'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#C8FF24] transition-transform duration-200 origin-left ${
                    isActive ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden sm:block">
            {hasCvUrl ? (
              <Button
                href={profileData.cvUrl}
                download
                variant="primary"
                size="sm"
                icon={<Download className="w-3.5 h-3.5" aria-hidden="true" />}
              >
                Download CV
              </Button>
            ) : (
              <Button
                onClick={onCvAction}
                variant="primary"
                size="sm"
                icon={<Download className="w-3.5 h-3.5" aria-hidden="true" />}
              >
                Download CV
              </Button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden w-11 h-11 rounded-md bg-[#C8FF24] text-[#050505] hover:bg-[#d8ff5e] flex items-center justify-center transition-colors cursor-pointer"
          >
            {mobileOpen ? (
              <X className="w-5 h-5 stroke-[2.2]" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5 stroke-[2.2]" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            id="mobile-navigation-drawer"
            aria-label="Mobile navigation"
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
            transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
            className="lg:hidden border-t border-white/10 bg-[#0a0c09]/98 backdrop-blur-lg"
          >
            <div className="max-w-[1280px] mx-auto px-5 py-5 flex flex-col gap-1">
              {profileData.navigation.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <a
                    key={item.id}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`px-3 py-3 rounded-lg text-base font-medium transition-colors ${
                      isActive
                        ? 'text-[#C8FF24] bg-[#C8FF24]/8'
                        : 'text-[#D4D7D0] hover:text-white hover:bg-white/5'
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}

              <div className="pt-4 mt-2 border-t border-white/10">
                {hasCvUrl ? (
                  <Button
                    href={profileData.cvUrl}
                    download
                    variant="primary"
                    size="md"
                    icon={<Download className="w-4 h-4" aria-hidden="true" />}
                    className="w-full"
                    onClick={() => setMobileOpen(false)}
                  >
                    Download CV
                  </Button>
                ) : (
                  <Button
                    onClick={() => {
                      setMobileOpen(false);
                      onCvAction();
                    }}
                    variant="primary"
                    size="md"
                    icon={<Download className="w-4 h-4" aria-hidden="true" />}
                    className="w-full"
                  >
                    Download CV
                  </Button>
                )}
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
