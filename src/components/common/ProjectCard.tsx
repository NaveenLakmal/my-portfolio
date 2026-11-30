import { ArrowUpRight, ExternalLink, Github } from 'lucide-react';
import type { ProjectItem } from '../../utils/portfolioLogic';
import { isConfiguredUrl } from '../../utils/portfolioLogic';
import FallbackImage from './FallbackImage';
import { BusSeatMapGraphic } from './ProjectVisuals';

interface ProjectCardProps {
  project: ProjectItem;
  variant?: 'featured' | 'wide' | 'compact';
  onSelect: (project: ProjectItem) => void;
}

export default function ProjectCard({
  project,
  variant = 'wide',
  onSelect,
}: ProjectCardProps) {
  const hasGithub = isConfiguredUrl(project.githubUrl);
  const hasLive = isConfiguredUrl(project.liveUrl);

  const renderVisual = (heightClass: string) => {
    if (project.visualType === 'seat-map-graphic') {
      return (
        <div className={`relative w-full overflow-hidden ${heightClass}`}>
          <BusSeatMapGraphic />
        </div>
      );
    }

    return (
      <div className={`relative w-full overflow-hidden bg-[#0e100c] ${heightClass}`}>
        <FallbackImage
          src={project.image}
          alt={project.imageAlt}
          fallbackTitle={project.title}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0b0d09]/85 via-[#0b0d09]/20 to-transparent"
          aria-hidden="true"
        />
      </div>
    );
  };

  if (variant === 'featured') {
    return (
      <article className="group relative rounded-3xl overflow-hidden border border-white/10 bg-[#111310] hover:border-[#C8FF24]/40 transition-colors duration-300">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 relative overflow-hidden">
            {renderVisual('h-72 sm:h-88 lg:h-full lg:min-h-[420px]')}
            <div className="absolute top-5 left-5 z-10 flex items-center gap-3">
              <span className="w-10 h-10 rounded-full bg-[#C8FF24] text-[#050505] font-display font-bold text-sm tabular-nums flex items-center justify-center shadow-[0_6px_20px_rgba(200,255,36,0.28)]">
                {project.index}
              </span>
              <span className="text-xs font-medium text-white bg-black/65 backdrop-blur-sm px-3 py-1.5 rounded-md border border-white/12">
                Featured Project
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-center gap-2.5 text-xs text-[#C8FF24] font-medium mb-3">
                <span className="w-1.5 h-1.5 bg-[#C8FF24]" aria-hidden="true" />
                <span>{project.subtitle}</span>
              </div>
              <h3 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.025em] leading-tight text-white mb-4 group-hover:text-[#C8FF24] transition-colors duration-200">
                {project.title}
              </h3>
              <p className="text-sm sm:text-[15px] leading-relaxed text-[#A6ABA1] mb-6">
                {project.description}
              </p>

              <ul className="space-y-2.5 mb-6">
                {project.highlights.map((item) => (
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
            </div>

            <div className="pt-5 border-t border-white/8 space-y-5">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-mono text-[#9BA096]">
                {project.technologies.map((tech, idx) => (
                  <span key={tech} className="inline-flex items-center gap-2">
                    <span className="text-[#D4D7D0]">{tech}</span>
                    {idx < project.technologies.length - 1 && (
                      <span className="text-[#C8FF24]/60" aria-hidden="true">
                        ·
                      </span>
                    )}
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onSelect(project)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-md bg-[#C8FF24] text-[#050505] text-xs font-semibold hover:bg-[#d8ff5e] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>Inspect Project</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>

                {hasGithub ? (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[42px] rounded-md border border-white/15 text-xs text-white hover:border-[#C8FF24] hover:text-[#C8FF24] transition-colors whitespace-nowrap"
                  >
                    <Github className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>GitHub</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => onSelect(project)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[42px] rounded-md border border-white/12 text-xs text-[#9BA096] hover:border-white/25 hover:text-white transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Github className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Code Overview</span>
                  </button>
                )}

                {hasLive && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[42px] rounded-md border border-white/15 text-xs text-white hover:border-[#C8FF24] hover:text-[#C8FF24] transition-colors whitespace-nowrap"
                  >
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Live Demo</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group relative flex flex-col rounded-2xl overflow-hidden border border-white/10 bg-[#111310] hover:border-[#C8FF24]/40 transition-colors duration-300 h-full">
      <div className="relative overflow-hidden">
        {renderVisual(variant === 'wide' ? 'h-64 sm:h-72' : 'h-60 sm:h-64')}
        <div className="absolute bottom-4 left-5 z-10 flex items-center gap-3">
          <span className="w-9 h-9 rounded-full bg-[#C8FF24] text-[#050505] font-display font-bold text-xs tabular-nums flex items-center justify-center shadow-[0_6px_18px_rgba(200,255,36,0.26)]">
            {project.index}
          </span>
          <span className="text-xs font-medium text-white/90 bg-black/60 backdrop-blur-sm px-2.5 py-1 rounded">
            {project.category}
          </span>
        </div>
      </div>

      <div className="flex-1 p-6 sm:p-7 flex flex-col justify-between gap-5">
        <div>
          <p className="text-xs text-[#C8FF24] font-medium mb-2">
            {project.subtitle}
          </p>
          <h3 className="font-display text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-white mb-2.5 group-hover:text-[#C8FF24] transition-colors duration-200">
            {project.title}
          </h3>
          <p className="text-sm leading-relaxed text-[#9BA096]">
            {project.description}
          </p>
        </div>

        <div className="pt-4 border-t border-white/8 space-y-4">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-mono text-[#9BA096]">
            {project.technologies.map((tech, idx) => (
              <span key={tech} className="inline-flex items-center gap-2">
                <span className="text-[#D4D7D0]">{tech}</span>
                {idx < project.technologies.length - 1 && (
                  <span className="text-[#C8FF24]/55" aria-hidden="true">
                    ·
                  </span>
                )}
              </span>
            ))}
          </div>

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onSelect(project)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-white hover:text-[#C8FF24] transition-colors py-1.5 whitespace-nowrap cursor-pointer"
            >
              <span>View Details</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>

            <div className="flex items-center gap-3 text-xs">
              {hasGithub ? (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Open ${project.title} GitHub repository`}
                  className="inline-flex items-center gap-1 text-[#9BA096] hover:text-[#C8FF24] transition-colors"
                >
                  <Github className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>GitHub</span>
                </a>
              ) : (
                <span className="text-[11px] text-[#6E7469]">
                  Links configurable in JSON
                </span>
              )}

              {hasLive && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Open ${project.title} live demo`}
                  className="inline-flex items-center gap-1 text-[#9BA096] hover:text-[#C8FF24] transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Live</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
