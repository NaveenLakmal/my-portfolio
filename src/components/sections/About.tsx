import { Compass, Layers, MapPin, Server, Database, Cpu } from 'lucide-react';
import aboutData from '../../data/about.json';
import SectionHeading from '../common/SectionHeading';
import FallbackImage from '../common/FallbackImage';
import { Reveal, StaggerContainer, StaggerItem } from '../common/MotionPrimitives';

const INTEREST_ICONS = {
  fullstack: Layers,
  backend: Server,
  databases: Database,
  architecture: Cpu,
};

export default function About() {
  return (
    <section
      id="about"
      className="py-20 sm:py-28 border-t border-white/8"
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
        <Reveal>
          <SectionHeading
            kicker={aboutData.kicker}
            headlinePrefix={aboutData.headlinePrefix}
            headlineHighlight={aboutData.headlineHighlight}
            description={aboutData.introduction}
            align="split"
          />
        </Reveal>

        {/* Reference-inspired 4-column asymmetric mosaic strip */}
        <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5 mb-14 lg:mb-16">
          {/* Card 1: Developer workspace photo + crisp light stat overlay */}
          <StaggerItem className="lg:col-span-4">
            <div className="group relative rounded-2xl overflow-hidden border border-white/10 bg-[#111310] h-full min-h-[320px] flex flex-col justify-end">
              <FallbackImage
                src={aboutData.workspaceImage}
                alt={aboutData.workspaceAlt}
                fallbackTitle="Developer Workspace"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/15"
              />
              <div className="relative z-10 m-4 rounded-xl bg-[#F5F7F2] text-[#090B07] p-5 shadow-lg">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] tabular-nums text-[#050505]">
                    {aboutData.experienceHighlight.value}
                  </span>
                  <span className="text-xs font-semibold text-[#3C4437] text-right">
                    {aboutData.experienceHighlight.label}
                  </span>
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-[#464D42]">
                  {aboutData.experienceHighlight.detail}
                </p>
              </div>
            </div>
          </StaggerItem>

          {/* Card 2: Location & company dot-grid card (matching Avynor's "Our place" card) */}
          <StaggerItem className="lg:col-span-3">
            <div className="relative rounded-2xl border border-white/10 bg-[#111310] dot-grid-pattern p-6 h-full min-h-[320px] flex flex-col justify-between overflow-hidden">
              <div className="flex items-start justify-between gap-3">
                <div className="inline-flex items-center gap-2 text-xs text-[#D4D7D0]">
                  <span className="w-1.5 h-1.5 bg-[#C8FF24]" aria-hidden="true" />
                  <span>{aboutData.locationCard.kicker}</span>
                </div>
                <div className="w-10 h-10 rounded-xl bg-[#C8FF24]/14 border border-[#C8FF24]/35 text-[#C8FF24] flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" aria-hidden="true" />
                </div>
              </div>

              <div className="my-6">
                <p className="font-display text-3xl font-bold tracking-[-0.03em] text-white">
                  {aboutData.locationCard.city}
                </p>
                <p className="mt-2 text-sm text-[#C8FF24] font-medium">
                  {aboutData.locationCard.role}
                </p>
                <p className="mt-1 text-xs text-[#9BA096]">
                  {aboutData.locationCard.organization}
                </p>
              </div>

              <div className="pt-4 border-t border-white/8 text-xs text-[#8A8F85]">
                Building real-world clinical & web applications
              </div>
            </div>
          </StaggerItem>

          {/* Card 3 & 4 stacked / side-by-side: Philosophy & Career Direction */}
          <StaggerItem className="md:col-span-2 lg:col-span-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-5 h-full">
              <div className="rounded-2xl border border-white/10 bg-[#111310] p-6 sm:p-7 flex flex-col justify-between">
                <div className="flex items-center justify-between gap-3 mb-4">
                  <h3 className="font-display text-lg font-semibold text-white">
                    {aboutData.philosophy.title}
                  </h3>
                  <Compass
                    className="w-4 h-4 text-[#C8FF24] shrink-0"
                    aria-hidden="true"
                  />
                </div>
                <p className="text-sm leading-relaxed text-[#A6ABA1]">
                  {aboutData.philosophy.body}
                </p>
              </div>

              <div className="rounded-2xl border border-[#C8FF24]/25 section-olive-card p-6 sm:p-7 flex flex-col justify-between">
                <h3 className="font-display text-lg font-semibold text-white mb-3">
                  {aboutData.careerGoals.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#D4DEC6]">
                  {aboutData.careerGoals.body}
                </p>
              </div>
            </div>
          </StaggerItem>
        </StaggerContainer>

        {/* Development Interests — clean 4-card architectural row inspired by frames 00:07–00:09 */}
        <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {aboutData.interests.map((interest) => {
            const Icon =
              INTEREST_ICONS[interest.id as keyof typeof INTEREST_ICONS] ??
              Layers;
            return (
              <StaggerItem key={interest.id}>
                <article className="group h-full rounded-2xl border border-white/8 bg-[#0c0e0b] p-6 hover:border-[#C8FF24]/40 transition-colors duration-200">
                  <div className="w-11 h-11 rounded-xl border border-[#C8FF24]/35 bg-[#C8FF24]/8 text-[#C8FF24] flex items-center justify-center mb-5 transition-transform duration-200 group-hover:scale-105">
                    <Icon className="w-5 h-5 stroke-[1.7]" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-base font-semibold text-white mb-2">
                    {interest.title}
                  </h3>
                  <p className="text-xs sm:text-sm leading-relaxed text-[#9BA096]">
                    {interest.description}
                  </p>
                </article>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      </div>
    </section>
  );
}
