import { useEffect } from 'react';
import { ExternalLink, Github, X } from 'lucide-react';
import type { ProjectItem } from '../../utils/portfolioLogic';
import { isConfiguredUrl } from '../../utils/portfolioLogic';
import FallbackImage from './FallbackImage';
import { BusSeatMapGraphic } from './ProjectVisuals';
import Button from './Button';

interface ProjectDetailModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export default function ProjectDetailModal({
  project,
  onClose,
}: ProjectDetailModalProps) {
  useEffect(() => {
    if (!project) return undefined;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  const hasGithub = isConfiguredUrl(project.githubUrl);
  const hasLive = isConfiguredUrl(project.liveUrl);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/82 backdrop-blur-sm overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl rounded-3xl border border-white/12 bg-[#111310] overflow-hidden shadow-2xl my-auto"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={`Close ${project.title} details`}
          className="absolute top-4 right-4 z-20 w-10 h-10 rounded-lg bg-black/75 border border-white/15 text-white hover:border-[#C8FF24] hover:text-[#C8FF24] flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>

        <div className="relative h-56 sm:h-72 overflow-hidden bg-[#0b0d09]">
          {project.visualType === 'seat-map-graphic' ? (
            <BusSeatMapGraphic />
          ) : (
            <>
              <FallbackImage
                src={project.image}
                alt={project.imageAlt}
                fallbackTitle={project.title}
                className="w-full h-full object-cover"
              />
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111310] via-[#111310]/20 to-transparent"
                aria-hidden="true"
              />
            </>
          )}

          <div className="absolute bottom-4 left-6 z-10 flex items-center gap-3">
            <span className="w-9 h-9 rounded-full bg-[#C8FF24] text-[#050505] font-display font-bold text-xs tabular-nums flex items-center justify-center">
              {project.index}
            </span>
            <span className="text-xs font-medium text-white bg-black/65 px-3 py-1 rounded">
              {project.category}
            </span>
          </div>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div>
            <p className="text-xs font-medium text-[#C8FF24] mb-1.5">
              {project.subtitle}
            </p>
            <h3
              id="project-modal-title"
              className="font-display text-2xl sm:text-3xl font-semibold text-white tracking-[-0.025em]"
            >
              {project.title}
            </h3>
            <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-[#A6ABA1]">
              {project.description}
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-white mb-3">
              Key Engineering Highlights
            </h4>
            <ul className="space-y-2.5">
              {project.highlights.map((highlight) => (
                <li
                  key={highlight}
                  className="flex items-start gap-2.5 text-sm text-[#D4D7D0] leading-relaxed"
                >
                  <span
                    className="mt-2 w-1.5 h-1.5 bg-[#C8FF24] shrink-0"
                    aria-hidden="true"
                  />
                  <span>{highlight}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-5 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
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

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              {hasGithub && (
                <Button
                  href={project.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  variant="outline"
                  size="sm"
                  icon={<Github className="w-3.5 h-3.5" aria-hidden="true" />}
                >
                  GitHub Repo
                </Button>
              )}
              {hasLive && (
                <Button
                  href={project.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  variant="primary"
                  size="sm"
                  icon={<ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />}
                >
                  Live Demo
                </Button>
              )}
              {!hasGithub && !hasLive && (
                <span className="text-xs text-[#8A8F85]">
                  Add githubUrl or liveUrl in src/data/projects.json
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
