import { useRef, useState } from 'react';
import { Building2, Calendar, Download, MapPin, Wrench } from 'lucide-react';
import experienceData from '../../data/experience.json';
import profileData from '../../data/profile.json';
import { useVerticalTimeline } from '../../hooks/useVerticalTimeline';
import { isConfiguredUrl } from '../../utils/portfolioLogic';
import Button from '../common/Button';
import SectionHeading from '../common/SectionHeading';
import StatusDot from '../common/StatusDot';
import { Reveal } from '../common/MotionPrimitives';

interface ExperienceProps {
  onCvAction: () => void;
}

interface CompanyLogoBadgeProps {
  src: string;
  company: string;
  decorative?: boolean;
  className: string;
}

function CompanyLogoBadge({
  src,
  company,
  decorative = false,
  className,
}: CompanyLogoBadgeProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div className={className} aria-hidden={decorative || undefined}>
        <Building2
          className="w-5 h-5 text-[#111310]"
          aria-hidden="true"
        />
      </div>
    );
  }

  return (
    <div className={className} aria-hidden={decorative || undefined}>
      <img
        src={src}
        alt={decorative ? '' : `${company} logo`}
        onError={() => setFailed(true)}
        referrerPolicy="no-referrer"
        className="w-full h-full object-contain select-none"
      />
    </div>
  );
}

export default function Experience({ onCvAction }: ExperienceProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const lineFillRef = useRef<HTMLDivElement>(null);
  const hasCvUrl = isConfiguredUrl(profileData.cvUrl);

  useVerticalTimeline({
    sectionRef,
    timelineRef,
    lineFillRef,
    prefix: 'exp',
  });

  const cvActionButton = hasCvUrl ? (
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
  );

  return (
    <section
      ref={sectionRef}
      id="experience"
      className="py-20 sm:py-28 scroll-mt-[72px] border-t border-white/8 overflow-x-clip"
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
        <Reveal>
          <SectionHeading
            kicker={experienceData.kicker}
            headlinePrefix={experienceData.headlinePrefix}
            headlineHighlight={experienceData.headlineHighlight}
            description={experienceData.subtitle}
            align="split"
            action={cvActionButton}
          />
        </Reveal>

        <div ref={timelineRef} className="relative mt-10 lg:mt-14">
          {/* Static background timeline rail (left on mobile/tablet, centered on desktop) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-3 bottom-3 left-5 sm:left-6 lg:left-1/2 lg:-translate-x-1/2 w-[2px] bg-white/10 rounded-full"
          />

          {/* GSAP scroll-scrubbed neon-lime connecting line */}
          <div
            ref={lineFillRef}
            aria-hidden="true"
            className="pointer-events-none absolute top-3 bottom-3 left-5 sm:left-6 lg:left-1/2 lg:-translate-x-1/2 w-[2px] origin-top rounded-full bg-gradient-to-b from-[#C8FF24] via-[#C8FF24] to-[#C8FF24]/45 shadow-[0_0_16px_rgba(200,255,36,0.45)]"
          />

          <ol className="relative space-y-10 lg:space-y-14">
            {experienceData.items.map((item, index) => {
              const isLeftCard = index % 2 === 0;

              const companyMetaParts = [
                item.employmentType,
                item.companyTenure,
                item.workMode,
              ].filter(Boolean);

              return (
                <li
                  key={item.id}
                  data-exp-item
                  className="relative grid grid-cols-1 lg:grid-cols-2 lg:gap-16 items-start pl-16 sm:pl-[4.5rem] lg:pl-0"
                >
                  {/* Synchronized company logo milestone marker positioned directly on the spine */}
                  <div
                    data-exp-marker
                    aria-hidden="true"
                    className={`absolute left-5 sm:left-6 lg:left-1/2 top-6 -translate-x-1/2 z-20 w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-white p-1.5 flex items-center justify-center overflow-hidden transition-shadow duration-300 ${
                      item.isCurrent
                        ? 'ring-2 ring-[#C8FF24] shadow-[0_0_24px_rgba(200,255,36,0.45)]'
                        : 'border border-[#C8FF24]/55 shadow-[0_0_18px_rgba(200,255,36,0.18)]'
                    }`}
                  >
                    <CompanyLogoBadge
                      src={item.logo}
                      company={item.company}
                      decorative
                      className="w-full h-full flex items-center justify-center"
                    />
                  </div>

                  {/* Opposite-side milestone period & tenure anchor on desktop */}
                  <div
                    data-exp-meta
                    className={`hidden lg:flex flex-col pt-7 ${
                      isLeftCard
                        ? 'lg:col-start-2 lg:row-start-1 lg:items-start lg:text-left lg:pl-4'
                        : 'lg:col-start-1 lg:row-start-1 lg:items-end lg:text-right lg:pr-4'
                    }`}
                  >
                    <span className="font-mono tabular-nums text-xs text-[#C8FF24] mb-2">
                      Role {item.step}
                    </span>
                    <p className="font-display text-2xl font-semibold tracking-[-0.025em] text-white tabular-nums">
                      {item.period}
                    </p>
                    <div
                      className={`mt-2.5 inline-flex items-center gap-2 text-xs text-[#9BA096] ${
                        isLeftCard ? '' : 'flex-row-reverse'
                      }`}
                    >
                      {item.isCurrent ? (
                        <StatusDot />
                      ) : (
                        <span
                          className="w-1.5 h-1.5 bg-[#C8FF24]/70 shrink-0"
                          aria-hidden="true"
                        />
                      )}
                      <span className="tabular-nums">{item.duration}</span>
                      <span className="text-white/25" aria-hidden="true">
                        ·
                      </span>
                      <span>
                        {item.isCurrent ? item.statusLabel : item.company}
                      </span>
                    </div>
                  </div>

                  {/* Main Work Experience Card */}
                  <article
                    data-exp-card
                    className={`group relative rounded-2xl border p-6 sm:p-8 transition-colors duration-200 ${
                      isLeftCard
                        ? 'lg:col-start-1 lg:row-start-1'
                        : 'lg:col-start-2 lg:row-start-1'
                    } ${
                      item.isCurrent
                        ? 'section-olive-card border-[#C8FF24]/30 hover:border-[#C8FF24]/55'
                        : 'bg-[#111310] border-white/10 hover:border-[#C8FF24]/40'
                    }`}
                  >
                    {/* Top meta row (period + duration + Present/status) */}
                    <div
                      data-exp-stagger
                      className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-white/8"
                    >
                      <div className="inline-flex items-center gap-2 text-xs font-mono tabular-nums text-[#C8FF24]">
                        <Calendar
                          className="w-3.5 h-3.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{item.periodDisplay}</span>
                      </div>

                      <div className="inline-flex items-center gap-2 text-xs text-[#D4D7D0]">
                        {item.isCurrent && <StatusDot />}
                        <span
                          className={
                            item.isCurrent
                              ? 'font-medium text-[#C8FF24]'
                              : undefined
                          }
                        >
                          {item.statusLabel}
                        </span>
                      </div>
                    </div>

                    {/* Company Logo + Role Title & Company Header (matching reference screenshot) */}
                    <div
                      data-exp-stagger
                      className="flex items-start gap-4"
                    >
                      <CompanyLogoBadge
                        src={item.logo}
                        company={item.company}
                        className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-white p-2 shrink-0 flex items-center justify-center overflow-hidden border border-white/15 shadow-[0_6px_18px_rgba(0,0,0,0.35)]"
                      />

                      <div className="min-w-0 flex-1">
                        <h3 className="font-display text-xl sm:text-2xl font-semibold tracking-[-0.02em] leading-snug text-white group-hover:text-[#C8FF24] transition-colors duration-200">
                          {item.role}
                        </h3>

                        <p className="mt-1 text-sm sm:text-base font-medium text-[#E2E8DA] leading-snug">
                          {item.company}
                        </p>

                        {companyMetaParts.length > 0 && (
                          <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-mono tabular-nums text-[#9BA096]">
                            {companyMetaParts.map((part, partIdx) => (
                              <span
                                key={part}
                                className="inline-flex items-center gap-2.5"
                              >
                                <span>{part}</span>
                                {partIdx < companyMetaParts.length - 1 && (
                                  <span
                                    className="text-white/25"
                                    aria-hidden="true"
                                  >
                                    ·
                                  </span>
                                )}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Location when present in source record */}
                    {item.location && (
                      <div
                        data-exp-stagger
                        className="mt-4 flex items-center gap-2 text-sm text-[#A6ABA1]"
                      >
                        <MapPin
                          className="w-3.5 h-3.5 text-[#C8FF24]/80 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{item.location}</span>
                      </div>
                    )}

                    {/* Skills (when listed on the role) */}
                    {item.skills.length > 0 && (
                      <div
                        data-exp-stagger
                        className="mt-5 pt-4 border-t border-white/8"
                      >
                        <div className="flex items-center gap-2 text-xs font-medium text-[#9BA096] mb-2">
                          <Wrench
                            className="w-3.5 h-3.5 text-[#C8FF24] shrink-0"
                            aria-hidden="true"
                          />
                          <span>Skills</span>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-[#E4E7E0]">
                          {item.skills.map((skill, skillIdx) => (
                            <span
                              key={skill}
                              className="inline-flex items-center gap-2.5"
                            >
                              <span
                                className={
                                  skill.startsWith('+')
                                    ? 'font-mono text-xs text-[#C8FF24]'
                                    : 'font-medium'
                                }
                              >
                                {skill}
                              </span>
                              {skillIdx < item.skills.length - 1 && (
                                <span
                                  className="text-[#C8FF24]/55 text-xs"
                                  aria-hidden="true"
                                >
                                  /
                                </span>
                              )}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </article>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
