import { useMemo, useState } from 'react';
import projectsData from '../../data/projects.json';
import {
  filterProjectsByCategory,
  getProjectCategories,
  type ProjectItem,
} from '../../utils/portfolioLogic';
import SectionHeading from '../common/SectionHeading';
import ProjectCard from '../common/ProjectCard';
import ProjectDetailModal from '../common/ProjectDetailModal';
import { Reveal } from '../common/MotionPrimitives';

export default function Projects() {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);

  const categories = useMemo(
    () => getProjectCategories(projectsData.items),
    [],
  );

  const filteredProjects = useMemo(
    () => filterProjectsByCategory(projectsData.items, selectedCategory),
    [selectedCategory],
  );

  const isEditorialFullView =
    selectedCategory === 'All' && filteredProjects.length === 5;

  const featuredProject = isEditorialFullView ? filteredProjects[0] : null;
  const secondaryProjects = isEditorialFullView
    ? filteredProjects.slice(1)
    : filteredProjects;

  return (
    <section
      id="projects"
      className="py-20 sm:py-28 border-t border-white/8"
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
        <Reveal>
          <SectionHeading
            kicker={projectsData.kicker}
            headlinePrefix={projectsData.headlinePrefix}
            headlineHighlight={projectsData.headlineHighlight}
            description={projectsData.subtitle}
            align="split"
            action={
              <div
                role="tablist"
                aria-label="Filter projects by category"
                className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-lg bg-[#111310] border border-white/10"
              >
                {categories.map((category) => {
                  const active = selectedCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedCategory(category)}
                      className={`px-3.5 py-2 min-h-[38px] rounded-md text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#C8FF24] text-[#050505] font-semibold'
                          : 'text-[#B5BAB0] hover:text-white hover:bg-white/5'
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>
            }
          />
        </Reveal>

        {isEditorialFullView && featuredProject ? (
          <div className="space-y-6">
            {/* Project 01: Full-width Featured Spotlight */}
            <Reveal>
              <ProjectCard
                project={featuredProject}
                variant="featured"
                onSelect={setActiveProject}
              />
            </Reveal>

            {/* Row 2: Asymmetrical 7/5 Split (Projects 02 & 03) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <Reveal delay={0.05} className="lg:col-span-7">
                <ProjectCard
                  project={secondaryProjects[0]}
                  variant="wide"
                  onSelect={setActiveProject}
                />
              </Reveal>
              <Reveal delay={0.12} className="lg:col-span-5">
                <ProjectCard
                  project={secondaryProjects[1]}
                  variant="compact"
                  onSelect={setActiveProject}
                />
              </Reveal>
            </div>

            {/* Row 3: Asymmetrical 5/7 Split (Projects 04 & 05) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <Reveal delay={0.05} className="lg:col-span-5">
                <ProjectCard
                  project={secondaryProjects[2]}
                  variant="compact"
                  onSelect={setActiveProject}
                />
              </Reveal>
              <Reveal delay={0.12} className="lg:col-span-7">
                <ProjectCard
                  project={secondaryProjects[3]}
                  variant="wide"
                  onSelect={setActiveProject}
                />
              </Reveal>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            {secondaryProjects.map((project, idx) => (
              <Reveal key={project.id} delay={idx * 0.06}>
                <ProjectCard
                  project={project}
                  variant="wide"
                  onSelect={setActiveProject}
                />
              </Reveal>
            ))}
          </div>
        )}
      </div>

      <ProjectDetailModal
        project={activeProject}
        onClose={() => setActiveProject(null)}
      />
    </section>
  );
}
