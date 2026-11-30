import { Download } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import experienceData from '../../data/experience.json';
import profileData from '../../data/profile.json';
import projectsData from '../../data/projects.json';
import { isConfiguredUrl } from '../../utils/portfolioLogic';
import Button from '../common/Button';
import FallbackImage from '../common/FallbackImage';
import { HealthcareArchitectureGraphic } from '../common/ProjectVisuals';
import {
  EDITORIAL_EASE,
  Reveal,
  StaggerContainer,
  StaggerItem,
} from '../common/MotionPrimitives';

interface ExperienceProps {
  onCvAction: () => void;
}

export default function Experience({ onCvAction }: ExperienceProps) {
  const shouldReduceMotion = useReducedMotion();
  const hasCvUrl = isConfiguredUrl(profileData.cvUrl);
  const healthcareVisual = projectsData.items[0]?.image ?? '';

  return (
    <section
      id="experience"
      className="py-20 sm:py-28 border-t border-white/8"
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
        {/* Top split: headline + CTA on left, layered engineering media on right (frames 00:10–00:13) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center mb-14 lg:mb-16">
          <Reveal className="lg:col-span-5">
            <div className="inline-flex items-center gap-2.5 text-sm text-[#D4D7D0] mb-4">
              <span className="w-1.5 h-1.5 bg-[#C8FF24]" aria-hidden="true" />
              <span>{experienceData.kicker}</span>
            </div>

            <h2 className="font-display text-3xl sm:text-4xl lg:text-[3rem] font-semibold tracking-[-0.03em] leading-[1.08] text-white">
              {experienceData.headlinePrefix}{' '}
              <span className="text-[#C8FF24]">
                {experienceData.headlineHighlight}
              </span>
            </h2>

            <p className="mt-5 text-sm sm:text-[15px] leading-relaxed text-[#9BA096]">
              {experienceData.summary}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono text-[#D4D7D0]">
              <span className="text-[#C8FF24]">{experienceData.company}</span>
              <span className="text-white/25" aria-hidden="true">
                ·
              </span>
              <span>{experienceData.currentPosition}</span>
              <span className="text-white/25" aria-hidden="true">
                ·
              </span>
              <span>{experienceData.totalExperience}</span>
            </div>

            <div className="mt-7">
              {hasCvUrl ? (
                <Button
                  href={profileData.cvUrl}
                  download
                  variant="outline"
                  size="md"
                  showArrow
                  icon={<Download className="w-4 h-4" aria-hidden="true" />}
                >
                  Download CV
                </Button>
              ) : (
                <Button
                  onClick={onCvAction}
                  variant="outline"
                  size="md"
                  showArrow
                  icon={<Download className="w-4 h-4" aria-hidden="true" />}
                >
                  Download CV
                </Button>
              )}
            </div>
          </Reveal>

          <Reveal delay={0.1} className="lg:col-span-7">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-stretch">
              <div className="sm:col-span-6 rounded-2xl overflow-hidden border border-white/10 bg-[#111310] min-h-[240px]">
                <FallbackImage
                  src={healthcareVisual}
                  alt="Healthcare management software clinical interface developed at MobiOs"
                  fallbackTitle={experienceData.company}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="sm:col-span-6 flex">
                <HealthcareArchitectureGraphic />
              </div>
            </div>
          </Reveal>
        </div>

        {/* Animated lime timeline progression rail */}
        <div className="relative mb-6">
          <div
            aria-hidden="true"
            className="h-px w-full bg-white/10 overflow-hidden"
          >
            {shouldReduceMotion ? (
              <div className="h-full w-full bg-gradient-to-r from-[#C8FF24] via-[#C8FF24]/70 to-[#C8FF24]/25" />
            ) : (
              <motion.div
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.95, ease: EDITORIAL_EASE }}
                className="h-full w-full origin-left bg-gradient-to-r from-[#C8FF24] via-[#C8FF24]/80 to-[#C8FF24]/30"
              />
            )}
          </div>
        </div>

        {/* 3-stage connected timeline cards with Roman numerals (matching frames 00:10–00:14) */}
        <StaggerContainer className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {experienceData.stages.map((stage) => (
            <StaggerItem key={stage.id}>
              <article className="group h-full rounded-2xl border border-white/10 bg-[#111310] p-6 sm:p-7 hover:border-[#C8FF24]/45 transition-colors duration-200 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-4 pb-5 mb-5 border-b border-white/8">
                    <div>
                      <p className="font-display text-2xl sm:text-[1.7rem] font-semibold tracking-[-0.025em] text-white tabular-nums">
                        {stage.duration}
                      </p>
                      <p className="mt-1 text-xs text-[#9BA096]">
                        {stage.company}
                      </p>
                    </div>
                    <span className="font-display text-xl font-semibold text-[#C8FF24] tracking-wider">
                      {stage.roman}
                    </span>
                  </div>

                  <h3 className="font-display text-lg sm:text-xl font-semibold text-white mb-2.5">
                    {stage.role}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#9BA096] mb-5">
                    {stage.summary}
                  </p>
                </div>

                <ul className="space-y-2 pt-4 border-t border-white/8">
                  {stage.responsibilities.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-xs sm:text-sm text-[#D4D7D0] leading-relaxed"
                    >
                      <span
                        className="mt-2 w-1.5 h-1.5 bg-[#C8FF24] shrink-0"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </article>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </section>
  );
}
