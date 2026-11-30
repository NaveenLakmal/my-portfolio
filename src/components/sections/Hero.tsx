import { Code2, Download, Github, Linkedin, MapPin } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import profileData from '../../data/profile.json';
import socialLinksData from '../../data/socialLinks.json';
import { isConfiguredUrl } from '../../utils/portfolioLogic';
import { EDITORIAL_EASE } from '../common/MotionPrimitives';
import Button from '../common/Button';
import FallbackImage from '../common/FallbackImage';

interface HeroProps {
  onCvAction: () => void;
}

export default function Hero({ onCvAction }: HeroProps) {
  const shouldReduceMotion = useReducedMotion();
  const hasCvUrl = isConfiguredUrl(profileData.cvUrl);
  const githubLink = socialLinksData.links.find((l) => l.id === 'github');
  const linkedinLink = socialLinksData.links.find((l) => l.id === 'linkedin');

  const entrance = (delay: number) =>
    shouldReduceMotion
      ? {}
      : {
          initial: { opacity: 0, y: 22 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.7, delay, ease: EDITORIAL_EASE },
        };

  return (
    <section
      id="home"
      className="relative overflow-hidden pt-6 sm:pt-8 pb-16 sm:pb-24"
    >
      {/* Subtle atmospheric lime radial glow matching the reference hero */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hero-radial-glow"
      />

      {/* Decorative curved architectural arc lines on the left edge */}
      <svg
        aria-hidden="true"
        viewBox="0 0 260 520"
        fill="none"
        className="pointer-events-none hidden xl:block absolute -left-24 top-8 w-[260px] h-[520px] text-white/[0.06]"
      >
        <circle cx="0" cy="260" r="240" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="0" cy="260" r="185" stroke="currentColor" strokeWidth="1" />
      </svg>

      <div className="relative z-10 max-w-[1280px] mx-auto px-5 sm:px-8">
        {/* Top editorial utility strip above main split */}
        <motion.div
          {...entrance(0.02)}
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4 pb-5 border-b border-white/8 mb-8 sm:mb-9"
        >
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-[#D4D7D0]">
            <span className="w-1.5 h-1.5 bg-[#C8FF24] shrink-0" aria-hidden="true" />
            <span className="font-medium text-white whitespace-nowrap">
              {profileData.title}
            </span>
            <span className="text-white/25 hidden sm:inline" aria-hidden="true">
              /
            </span>
            <span className="text-[#9BA096]">
              {profileData.currentRole} at {profileData.company}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm text-[#D4D7D0]">
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <MapPin
                className="w-3.5 h-3.5 text-[#C8FF24] shrink-0"
                aria-hidden="true"
              />
              <span>{profileData.location}</span>
            </span>
            <span className="text-white/25" aria-hidden="true">
              ·
            </span>
            <span className="text-[#C8FF24] font-medium">
              {profileData.availabilityText}
            </span>
          </div>
        </motion.div>

        {/* Main asymmetrical editorial composition */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-10 items-stretch">
          {/* Left Typographic Anchor */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-8">
            <div className="lg:pt-2">
              <motion.h1
                {...entrance(0.08)}
                className="font-display font-bold tracking-[-0.04em] leading-[1.01] text-white text-[clamp(2.85rem,5.9vw,5.1rem)]"
              >
                <span className="block">{profileData.heroHeadline.lineOne}</span>
                <span className="block">
                  {profileData.heroHeadline.lineTwoPrefix}{' '}
                  <span className="text-[#C8FF24]">
                    {profileData.heroHeadline.lineTwoHighlight}
                  </span>
                </span>
              </motion.h1>

              <motion.p
                {...entrance(0.16)}
                className="mt-5 sm:mt-6 text-base sm:text-[1.18rem] leading-[1.55] text-[#D4D7D0] max-w-2xl font-normal"
              >
                {profileData.heroIntro}
              </motion.p>

              <motion.div
                {...entrance(0.24)}
                className="mt-7 flex flex-wrap items-center gap-3.5"
              >
                <Button href="#projects" variant="primary" size="lg" showArrow>
                  View My Work
                </Button>
                <Button href="#contact" variant="outline" size="lg" showArrow>
                  Let&apos;s Connect
                </Button>
                {hasCvUrl ? (
                  <Button
                    href={profileData.cvUrl}
                    download
                    variant="subtle"
                    size="lg"
                    icon={<Download className="w-4 h-4" aria-hidden="true" />}
                  >
                    Download CV
                  </Button>
                ) : (
                  <Button
                    onClick={onCvAction}
                    variant="subtle"
                    size="lg"
                    icon={<Download className="w-4 h-4" aria-hidden="true" />}
                  >
                    Download CV
                  </Button>
                )}
              </motion.div>
            </div>

            {/* Bottom social links + rotating circular neon-lime seal */}
            <motion.div
              {...entrance(0.32)}
              className="flex flex-wrap items-end justify-between gap-6 pt-6 border-t border-white/8"
            >
              <div className="flex flex-wrap items-center gap-4">
                <span className="text-xs text-[#8A8F85]">Connect</span>
                <div className="flex items-center gap-2.5">
                  {githubLink && (
                    <a
                      href={
                        isConfiguredUrl(githubLink.url)
                          ? githubLink.url
                          : '#contact'
                      }
                      target={
                        isConfiguredUrl(githubLink.url) ? '_blank' : undefined
                      }
                      rel={
                        isConfiguredUrl(githubLink.url)
                          ? 'noreferrer'
                          : undefined
                      }
                      aria-label="GitHub profile"
                      className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-md border border-white/12 bg-[#111310] text-xs font-medium text-[#D4D7D0] hover:border-[#C8FF24]/60 hover:text-[#C8FF24] transition-colors"
                    >
                      <Github className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>GitHub</span>
                    </a>
                  )}
                  {linkedinLink && (
                    <a
                      href={
                        isConfiguredUrl(linkedinLink.url)
                          ? linkedinLink.url
                          : '#contact'
                      }
                      target={
                        isConfiguredUrl(linkedinLink.url)
                          ? '_blank'
                          : undefined
                      }
                      rel={
                        isConfiguredUrl(linkedinLink.url)
                          ? 'noreferrer'
                          : undefined
                      }
                      aria-label="LinkedIn profile"
                      className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-md border border-white/12 bg-[#111310] text-xs font-medium text-[#D4D7D0] hover:border-[#C8FF24]/60 hover:text-[#C8FF24] transition-colors"
                    >
                      <Linkedin className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>LinkedIn</span>
                    </a>
                  )}
                </div>
              </div>

              {/* Signature circular neon-lime seal inspired by the reference hero */}
              <a
                href="#about"
                aria-label="Scroll to About Naveen Lakmal"
                className="group relative w-[88px] h-[88px] rounded-full bg-[#C8FF24] text-[#050505] flex items-center justify-center shrink-0 shadow-[0_12px_36px_rgba(200,255,36,0.22)] hover:scale-[1.04] transition-transform duration-200"
              >
                <svg
                  viewBox="0 0 100 100"
                  aria-hidden="true"
                  className="w-full h-full animate-slow-spin p-1"
                >
                  <defs>
                    <path
                      id="hero-seal-circle"
                      d="M 50, 50 m -36, 0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0"
                    />
                  </defs>
                  <text className="fill-[#050505] text-[7.7px] font-bold tracking-[0.17em]">
                    <textPath href="#hero-seal-circle" startOffset="0%">
                      {profileData.sealLabel}
                    </textPath>
                  </text>
                </svg>
                <span className="absolute inset-0 m-auto w-10 h-10 rounded-full bg-[#050505] text-[#C8FF24] flex items-center justify-center transition-transform duration-200 group-hover:scale-105">
                  <Code2 className="w-4 h-4" aria-hidden="true" />
                </span>
              </a>
            </motion.div>
          </div>

          {/* Right Editorial Portrait + High-Contrast Quote Card (matching reference frames 00:00–00:04) */}
          <motion.div
            {...entrance(0.18)}
            className="lg:col-span-5 flex flex-col justify-between"
          >
            <div className="rounded-3xl overflow-hidden border border-white/12 bg-[#111310] flex flex-col shadow-[0_24px_70px_rgba(0,0,0,0.65)]">
              <div className="relative h-[340px] sm:h-[390px] lg:h-[385px] overflow-hidden bg-[#141712]">
                <FallbackImage
                  src={profileData.portraitImage}
                  alt={profileData.portraitAlt}
                  fallbackTitle={profileData.name}
                  className="w-full h-full object-cover object-top transition-transform duration-700 hover:scale-[1.03]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/45 to-transparent"
                />
              </div>

              <div className="bg-[#F5F7F2] text-[#0A0C08] p-5 sm:p-6">
                <p className="font-display text-[15px] sm:text-base font-medium leading-[1.45] tracking-[-0.015em] text-[#0D100B]">
                  &ldquo;{profileData.heroQuote}&rdquo;
                </p>
                <div className="mt-3.5 pt-3 border-t border-black/10 flex items-center justify-between gap-3 text-xs">
                  <span className="font-semibold text-[#050505]">
                    {profileData.name}
                  </span>
                  <span className="text-[#4B5247]">{profileData.company}</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
