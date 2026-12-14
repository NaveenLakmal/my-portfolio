import { Suspense, lazy } from 'react';
import { Code2, Github, Linkedin, Mail } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import profileData from '../../data/profile.json';
import socialLinksData from '../../data/socialLinks.json';
import { isConfiguredUrl } from '../../utils/portfolioLogic';
import { EDITORIAL_EASE } from '../common/MotionPrimitives';
import Button from '../common/Button';
import FallbackImage from '../common/FallbackImage';
import StatusDot from '../common/StatusDot';

const StitchCharacter = lazy(() => import('../common/StitchCharacter'));

export default function Hero() {
  const shouldReduceMotion = useReducedMotion();
  const githubLink = socialLinksData.links.find((l) => l.id === 'github');
  const linkedinLink = socialLinksData.links.find((l) => l.id === 'linkedin');
  const emailLink = socialLinksData.links.find((l) => l.id === 'email');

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
      className="relative overflow-hidden min-h-[calc(100svh-72px)] flex flex-col pt-5 sm:pt-7 pb-14 sm:pb-16"
    >
      {/* Full-screen atmospheric lime radial glow + masked dot-grid backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hero-radial-glow"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 dot-grid-pattern stitch-dot-vignette opacity-55"
      />

      {/* Decorative curved architectural arc lines on the left edge + subtle center-stage ring behind Stitch */}
      <svg
        aria-hidden="true"
        viewBox="0 0 260 520"
        fill="none"
        className="pointer-events-none hidden xl:block absolute -left-24 top-8 w-[260px] h-[520px] text-white/[0.06]"
      >
        <circle cx="0" cy="260" r="240" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="0" cy="260" r="185" stroke="currentColor" strokeWidth="1" />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 640 640"
        fill="none"
        className="pointer-events-none hidden md:block absolute left-1/2 top-1/2 -translate-x-[52%] -translate-y-1/2 w-[560px] lg:w-[660px] h-[560px] lg:h-[660px] text-white/[0.04]"
      >
        <circle cx="320" cy="320" r="300" stroke="currentColor" strokeWidth="1" />
        <circle cx="320" cy="320" r="228" stroke="#C8FF24" strokeOpacity="0.075" strokeWidth="1" />
      </svg>

      {/* Full-screen interactive 3D Stitch occupying the entire Hero background stage */}
      <div className="absolute inset-0 z-0">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 stitch-hero-aura"
        />
        <Suspense
          fallback={
            <div className="pointer-events-none w-full h-full flex items-center justify-center">
              <div className="w-8 h-8 rounded-full border-2 border-[#C8FF24]/25 border-t-[#C8FF24] animate-spin" />
            </div>
          }
        >
          <StitchCharacter />
        </Suspense>
      </div>

      {/* Subtle left-side readability vignette so foreground typography stays crisp over the full-screen 3D backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[5] bg-[radial-gradient(ellipse_55%_75%_at_18%_48%,rgba(5,5,5,0.72)_0%,rgba(5,5,5,0.28)_55%,rgba(5,5,5,0)_85%)]"
      />

      <div className="pointer-events-none relative z-10 flex-1 w-full max-w-[1280px] mx-auto px-5 sm:px-8 flex flex-col justify-between">
        {/* Top editorial utility strip above main composition */}
        <motion.div
          {...entrance(0.02)}
          className="flex items-center pb-5 border-b border-white/8 mb-6 sm:mb-8"
        >
          <div className="pointer-events-auto flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm sm:text-base text-[#D4D7D0]">
            <StatusDot />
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
        </motion.div>

        {/* Main asymmetrical full-screen editorial composition leaving center stage open for Stitch */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-stretch">
          {/* Left Typographic Anchor */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-8">
            <div className="lg:pt-2">
              <motion.h1
                {...entrance(0.08)}
                className="font-display font-bold tracking-[-0.04em] leading-[1.01] text-white text-[clamp(2.65rem,4.7vw,4.45rem)]"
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
                className="mt-5 sm:mt-6 text-base sm:text-[1.1rem] leading-[1.55] text-[#D4D7D0] max-w-lg font-normal"
              >
                {profileData.heroIntro}
              </motion.p>

              <motion.div
                {...entrance(0.24)}
                className="pointer-events-auto mt-7 flex flex-wrap items-center gap-3.5"
              >
                <Button href="#projects" variant="primary" size="lg" showArrow>
                  View My Work
                </Button>
                <Button href="#contact" variant="outline" size="lg" showArrow>
                  Let&apos;s Connect
                </Button>
              </motion.div>
            </div>

            {/* Bottom social links */}
            <motion.div
              {...entrance(0.32)}
              className="pointer-events-auto flex flex-wrap items-center gap-2.5 pt-6 border-t border-white/8"
            >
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
                  className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-md border border-white/12 bg-[#111310]/85 backdrop-blur-sm text-xs font-medium text-[#D4D7D0] hover:border-[#C8FF24]/60 hover:text-[#C8FF24] transition-colors"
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
                    isConfiguredUrl(linkedinLink.url) ? '_blank' : undefined
                  }
                  rel={
                    isConfiguredUrl(linkedinLink.url)
                      ? 'noreferrer'
                      : undefined
                  }
                  aria-label="LinkedIn profile"
                  className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-md border border-white/12 bg-[#111310]/85 backdrop-blur-sm text-xs font-medium text-[#D4D7D0] hover:border-[#C8FF24]/60 hover:text-[#C8FF24] transition-colors"
                >
                  <Linkedin className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>LinkedIn</span>
                </a>
              )}
              {emailLink && (
                <a
                  href={
                    isConfiguredUrl(emailLink.url)
                      ? emailLink.url
                      : '#contact'
                  }
                  aria-label="Send email via Gmail"
                  className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-md border border-white/12 bg-[#111310]/85 backdrop-blur-sm text-xs font-medium text-[#D4D7D0] hover:border-[#C8FF24]/60 hover:text-[#C8FF24] transition-colors"
                >
                  <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Gmail</span>
                </a>
              )}
            </motion.div>
          </div>

          {/* Right Editorial Studio Portrait + Quote Card */}
          <motion.div
            {...entrance(0.18)}
            className="lg:col-span-4 lg:col-start-9 flex flex-col justify-start lg:pt-2"
          >
            <div className="pointer-events-auto rounded-3xl overflow-hidden border border-white/12 bg-[#111310]/90 backdrop-blur-md flex flex-col shadow-[0_24px_70px_rgba(0,0,0,0.65)]">
              <div className="relative h-[280px] sm:h-[310px] lg:h-[320px] overflow-hidden bg-[#141712]">
                <FallbackImage
                  src={profileData.portraitImage}
                  alt={profileData.portraitAlt}
                  fallbackTitle={profileData.name}
                  className="w-full h-full object-cover object-top transition-transform duration-700 hover:scale-[1.03]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#111310]/75 to-transparent"
                />
              </div>

              <div className="section-olive-card border-t border-[#C8FF24]/20 p-5">
                <p className="font-display text-[14px] sm:text-[15px] font-medium leading-[1.48] tracking-[-0.015em] text-[#EFF2EB]">
                  &ldquo;{profileData.heroQuote}&rdquo;
                </p>
                <div className="mt-4 pt-3.5 border-t border-white/10 flex items-center justify-between gap-3">
                  <div className="min-w-0 flex flex-col gap-1.5">
                    <span className="font-display text-sm sm:text-[15px] font-semibold tracking-[-0.01em] text-white">
                      {profileData.name}
                    </span>
                    <div className="inline-flex items-center gap-2 min-w-0">
                      <span className="w-6 h-6 rounded-md bg-white p-0.5 shrink-0 flex items-center justify-center overflow-hidden border border-white/15 shadow-sm">
                        <img
                          src={profileData.companyLogo}
                          alt={`${profileData.company} logo`}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-contain select-none"
                        />
                      </span>
                      <span className="text-xs font-medium text-[#D8DDD3] leading-tight truncate">
                        {profileData.company}
                      </span>
                    </div>
                  </div>

                  {/* Signature circular neon-lime seal aligned with name inside profile card */}
                  <a
                    href="#skills"
                    aria-label="Scroll to Skills"
                    className="group relative w-[74px] h-[74px] sm:w-[78px] sm:h-[78px] rounded-full bg-[#C8FF24] text-[#050505] flex items-center justify-center shrink-0 shadow-[0_10px_28px_rgba(200,255,36,0.22)] hover:scale-[1.04] transition-transform duration-200"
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
                    <span className="absolute inset-0 m-auto w-8 h-8 rounded-full bg-[#050505] text-[#C8FF24] flex items-center justify-center transition-transform duration-200 group-hover:scale-105">
                      <Code2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
