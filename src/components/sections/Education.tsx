import { useRef, useState } from 'react';
import { BookOpen, Calendar, GraduationCap, Wrench } from 'lucide-react';
import educationData from '../../data/education.json';
import { useEducationTimeline } from '../../hooks/useEducationTimeline';
import SectionHeading from '../common/SectionHeading';
import StatusDot from '../common/StatusDot';
import { Reveal } from '../common/MotionPrimitives';

interface InstitutionLogoBadgeProps {
  src: string;
  institution: string;
  fit: 'contain' | 'cover';
  decorative?: boolean;
  className: string;
}

function InstitutionLogoBadge({
  src,
  institution,
  fit,
  decorative = false,
  className,
}: InstitutionLogoBadgeProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div className={className} aria-hidden={decorative || undefined}>
        <GraduationCap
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
        alt={decorative ? '' : `${institution} logo`}
        onError={() => setFailed(true)}
        referrerPolicy="no-referrer"
        className={`w-full h-full select-none ${
          fit === 'cover' ? 'object-cover object-center' : 'object-contain'
        }`}
      />
    </div>
  );
}

export default function Education() {
  const sectionRef = useRef<HTMLElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const lineFillRef = useRef<HTMLDivElement>(null);

  useEducationTimeline({ sectionRef, timelineRef, lineFillRef });

  return (
    <section
      ref={sectionRef}
      id="education"
      className="py-20 sm:py-28 scroll-mt-[72px] border-t border-white/8 overflow-x-clip"
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
        <Reveal>
          <SectionHeading
            kicker={educationData.kicker}
            headlinePrefix={educationData.headlinePrefix}
            headlineHighlight={educationData.headlineHighlight}
            description={educationData.subtitle}
            align="split"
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
            {educationData.items.map((item, index) => {
              const isLeftCard = index % 2 === 0;
              const logoFit: 'contain' | 'cover' =
                item.logoFit === 'cover' ? 'cover' : 'contain';
              const isCoverLogo = logoFit === 'cover';

              return (
                <li
                  key={item.id}
                  data-edu-item
                  className="relative grid grid-cols-1 lg:grid-cols-2 lg:gap-16 items-start pl-16 sm:pl-[4.5rem] lg:pl-0"
                >
                  {/* Synchronized institution logo marker positioned directly on the spine */}
                  <div
                    data-edu-marker
                    aria-hidden="true"
                    className={`absolute left-5 sm:left-6 lg:left-1/2 top-6 -translate-x-1/2 z-20 w-11 h-11 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center overflow-hidden transition-shadow duration-300 ${
                      isCoverLogo ? 'bg-[#60000d] p-0' : 'bg-white p-1.5'
                    } ${
                      item.isCurrent
                        ? 'ring-2 ring-[#C8FF24] shadow-[0_0_24px_rgba(200,255,36,0.45)]'
                        : 'border border-[#C8FF24]/55 shadow-[0_0_18px_rgba(200,255,36,0.18)]'
                    }`}
                  >
                    <InstitutionLogoBadge
                      src={item.logo}
                      institution={item.institution}
                      fit={logoFit}
                      decorative
                      className="w-full h-full flex items-center justify-center"
                    />
                  </div>

                  {/* Opposite-side milestone date & status anchor on desktop */}
                  <div
                    data-edu-meta
                    className={`hidden lg:flex flex-col pt-7 ${
                      isLeftCard
                        ? 'lg:col-start-2 lg:row-start-1 lg:items-start lg:text-left lg:pl-4'
                        : 'lg:col-start-1 lg:row-start-1 lg:items-end lg:text-right lg:pr-4'
                    }`}
                  >
                    <span className="font-mono tabular-nums text-xs text-[#C8FF24] mb-2">
                      Milestone {item.step}
                    </span>
                    <p className="font-display text-2xl font-semibold tracking-[-0.025em] text-white tabular-nums">
                      {item.duration}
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
                      <span>{item.statusLabel}</span>
                    </div>
                  </div>

                  {/* Main Qualification Card */}
                  <article
                    data-edu-card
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
                    {/* Top meta row (shows duration cleanly on mobile/tablet and status everywhere) */}
                    <div
                      data-edu-stagger
                      className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-white/8"
                    >
                      <div className="inline-flex items-center gap-2 text-xs font-mono tabular-nums text-[#C8FF24]">
                        <Calendar
                          className="w-3.5 h-3.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{item.duration}</span>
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

                    {/* Institution Logo + Institution Name & Qualification Title (matching Work Experience cards) */}
                    <div data-edu-stagger className="flex items-start gap-4">
                      <InstitutionLogoBadge
                        src={item.logo}
                        institution={item.institution}
                        fit={logoFit}
                        className={`w-14 h-14 sm:w-16 sm:h-16 rounded-xl shrink-0 flex items-center justify-center overflow-hidden border border-white/15 shadow-[0_6px_18px_rgba(0,0,0,0.35)] ${
                          isCoverLogo ? 'bg-[#60000d] p-0' : 'bg-white p-1.5'
                        }`}
                      />

                      <div className="min-w-0 flex-1">
                        <h3 className="font-display text-xl sm:text-2xl font-semibold tracking-[-0.02em] leading-snug text-white group-hover:text-[#C8FF24] transition-colors duration-200">
                          {item.institution}
                        </h3>
                        <p className="mt-1.5 text-sm sm:text-base font-medium text-[#E2E8DA] leading-relaxed">
                          {item.qualification}
                        </p>
                      </div>
                    </div>

                    {/* Verbatim summary when present */}
                    {item.description && (
                      <p
                        data-edu-stagger
                        className="mt-4 text-sm leading-relaxed text-[#A6ABA1]"
                      >
                        {item.description}
                      </p>
                    )}

                    {/* Activities and societies */}
                    {item.activities.length > 0 && (
                      <div
                        data-edu-stagger
                        className="mt-5 pt-4 border-t border-white/8"
                      >
                        <div className="flex items-center gap-2 text-xs font-medium text-[#9BA096] mb-2">
                          <BookOpen
                            className="w-3.5 h-3.5 text-[#C8FF24] shrink-0"
                            aria-hidden="true"
                          />
                          <span>Activities and societies</span>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-[#E4E7E0]">
                          {item.activities.map((activity, actIdx) => (
                            <span
                              key={activity}
                              className="inline-flex items-center gap-2.5"
                            >
                              <span className="font-medium">{activity}</span>
                              {actIdx < item.activities.length - 1 && (
                                <span
                                  className="text-[#C8FF24]/55 text-xs"
                                  aria-hidden="true"
                                >
                                  ·
                                </span>
                              )}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Skills (when listed on the qualification) */}
                    {item.skills.length > 0 && (
                      <div
                        data-edu-stagger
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
