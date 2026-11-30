import { useRef } from 'react';
import skillsData from '../../data/skills.json';
import { useSkillsSlideIn } from '../../hooks/useSkillsSlideIn';
import FallbackImage from '../common/FallbackImage';
import SkillCard from '../common/SkillCard';
import { Reveal } from '../common/MotionPrimitives';

export default function Skills() {
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  const { canPin } = useSkillsSlideIn({ sectionRef, contentRef, glowRef });

  return (
    <section
      ref={sectionRef}
      id="skills"
      className={`relative overflow-hidden scroll-mt-[72px] border-t border-white/8 py-20 sm:py-28 ${
        canPin ? 'motion-safe:lg:py-0' : ''
      }`}
    >
      {/* Lime glow that rises from the bottom as the skills arrive */}
      <div
        ref={glowRef}
        aria-hidden="true"
        className="skills-glow pointer-events-none absolute inset-x-0 bottom-0 z-0 h-3/5"
      />

      <div
        className={`relative z-10 ${
          canPin
            ? 'motion-safe:lg:min-h-[calc(100svh-72px)] motion-safe:lg:flex motion-safe:lg:items-center motion-safe:lg:py-6'
            : ''
        }`}
      >
        <div className="w-full max-w-[1280px] mx-auto px-5 sm:px-8">
          <div
            ref={contentRef}
            className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch"
          >
            {/* Left editorial anchor: stays fixed while the cards slide in */}
            <Reveal className="lg:col-span-5 lg:flex lg:flex-col">
              <div className="shrink-0">
                <div className="inline-flex items-center gap-2.5 text-sm text-[#D4D7D0] mb-4">
                  <span className="w-1.5 h-1.5 bg-[#C8FF24]" aria-hidden="true" />
                  <span>{skillsData.kicker}</span>
                </div>

                <h2 className="font-display text-3xl sm:text-4xl lg:text-[3rem] font-semibold tracking-[-0.03em] leading-[1.08] text-white">
                  {skillsData.headlinePrefix}{' '}
                  <span className="text-[#C8FF24]">
                    {skillsData.headlineHighlight}
                  </span>
                </h2>

                <p className="mt-4 text-sm sm:text-[15px] leading-relaxed text-[#9BA096] mb-8 lg:mb-6">
                  {skillsData.subtitle}
                </p>
              </div>

              <div className="rounded-2xl overflow-hidden border border-white/10 bg-[#111310] aspect-[4/3] lg:aspect-auto lg:flex-1 lg:min-h-0">
                <FallbackImage
                  src={skillsData.sideImage}
                  alt={skillsData.sideImageAlt}
                  fallbackTitle="Technical Stack"
                  className="w-full h-full object-cover"
                />
              </div>
            </Reveal>

            {/* Right column: cards slide in horizontally, clipped at the column edge */}
            <div className="lg:col-span-7 space-y-5 lg:space-y-3 overflow-x-clip">
              {skillsData.categories.map((category) => (
                <div key={category.id} data-slide-card>
                  <SkillCard
                    title={category.title}
                    description={category.description}
                    icon={category.icon}
                    items={category.items}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
