import { BookOpen, GraduationCap, MapPin } from 'lucide-react';
import educationData from '../../data/education.json';
import SectionHeading from '../common/SectionHeading';
import { Reveal } from '../common/MotionPrimitives';

export default function Education() {
  return (
    <section
      id="education"
      className="py-20 sm:py-28 border-t border-white/8"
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

        <Reveal delay={0.08}>
          <article className="rounded-3xl border border-[#C8FF24]/25 section-olive-card p-7 sm:p-10 lg:p-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
              <div className="lg:col-span-7 space-y-5">
                <div className="inline-flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-[#C8FF24] text-[#050505] flex items-center justify-center shrink-0">
                    <GraduationCap className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-[#C8FF24]">
                      Undergraduate Degree
                    </p>
                    <p className="text-xs text-[#C4CEB8] inline-flex items-center gap-1.5 mt-0.5">
                      <MapPin className="w-3 h-3" aria-hidden="true" />
                      <span>{educationData.location}</span>
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-[-0.025em] text-white">
                    {educationData.institution}
                  </h3>
                  <p className="mt-2.5 text-base sm:text-lg text-[#E2E8DA] font-medium">
                    {educationData.program}
                  </p>
                </div>

                <div className="pt-4 border-t border-white/12 flex flex-wrap items-center gap-6 text-sm">
                  <div>
                    <p className="text-xs text-[#9BA68F] mb-1">Current Standing</p>
                    <p className="font-display font-semibold text-[#C8FF24] text-base">
                      {educationData.status}
                    </p>
                  </div>
                  <div className="h-8 w-px bg-white/12 hidden sm:block" aria-hidden="true" />
                  <div>
                    <p className="text-xs text-[#9BA68F] mb-1">Study Format</p>
                    <p className="font-medium text-white text-sm">
                      External Degree alongside Industry Practice
                    </p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 rounded-2xl border border-white/10 bg-[#0b0d09]/80 p-6 sm:p-7">
                <div className="flex items-center gap-2.5 mb-5">
                  <BookOpen
                    className="w-4 h-4 text-[#C8FF24]"
                    aria-hidden="true"
                  />
                  <h4 className="font-display text-sm font-semibold text-white">
                    Core Focus Areas
                  </h4>
                </div>
                <ul className="divide-y divide-white/8">
                  {educationData.focusAreas.map((area, index) => (
                    <li
                      key={area}
                      className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4 text-sm text-[#D4D7D0]"
                    >
                      <span>{area}</span>
                      <span className="font-mono tabular-nums text-xs text-[#C8FF24]">
                        0{index + 1}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </article>
        </Reveal>
      </div>
    </section>
  );
}
