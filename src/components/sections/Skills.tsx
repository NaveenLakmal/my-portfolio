import skillsData from '../../data/skills.json';
import FallbackImage from '../common/FallbackImage';
import SkillCard from '../common/SkillCard';
import { Reveal, StaggerContainer, StaggerItem } from '../common/MotionPrimitives';

export default function Skills() {
  return (
    <section
      id="skills"
      className="py-20 sm:py-28 border-t border-white/8"
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
        {/* Directly inspired by frames 00:15–00:20 ("Discover the range of our services") */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Sticky Editorial Anchor */}
          <Reveal className="lg:col-span-5 lg:sticky lg:top-24">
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

            <p className="mt-4 text-sm sm:text-[15px] leading-relaxed text-[#9BA096] mb-8">
              {skillsData.subtitle}
            </p>

            <div className="rounded-2xl overflow-hidden border border-white/10 bg-[#111310] aspect-[4/3]">
              <FallbackImage
                src={skillsData.sideImage}
                alt={skillsData.sideImageAlt}
                fallbackTitle="Technical Stack"
                className="w-full h-full object-cover"
              />
            </div>
          </Reveal>

          {/* Right Stacked Categorized Cards with Solid Neon-Lime Icon Blocks */}
          <StaggerContainer className="lg:col-span-7 space-y-5">
            {skillsData.categories.map((category) => (
              <StaggerItem key={category.id}>
                <SkillCard
                  title={category.title}
                  description={category.description}
                  icon={category.icon}
                  items={category.items}
                />
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </div>
    </section>
  );
}
