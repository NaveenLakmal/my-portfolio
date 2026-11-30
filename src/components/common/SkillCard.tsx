import { Database, Layout, Server, Terminal } from 'lucide-react';

interface SkillCategoryProps {
  title: string;
  description: string;
  icon: string;
  items: string[];
}

const ICON_MAP = {
  Layout,
  Server,
  Database,
  Terminal,
};

export default function SkillCard({
  title,
  description,
  icon,
  items,
}: SkillCategoryProps) {
  const IconComponent =
    ICON_MAP[icon as keyof typeof ICON_MAP] ?? Terminal;

  return (
    <article className="group rounded-2xl border border-white/10 bg-[#111310] p-6 sm:p-7 hover:border-[#C8FF24]/45 transition-[border-color,transform] duration-200 hover:-translate-y-0.5">
      <div className="flex flex-col sm:flex-row sm:items-start gap-5 sm:gap-6">
        <div className="w-16 h-16 rounded-2xl bg-[#C8FF24] text-[#050505] flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-[1.04]">
          <IconComponent className="w-7 h-7 stroke-[1.9]" aria-hidden="true" />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-baseline justify-between gap-3 mb-2">
            <h3 className="font-display text-xl sm:text-2xl font-semibold text-white tracking-[-0.02em]">
              {title}
            </h3>
            <span className="font-mono tabular-nums text-xs text-[#C8FF24]">
              {items.length} tools
            </span>
          </div>

          <p className="text-sm leading-relaxed text-[#9BA096] mb-5">
            {description}
          </p>

          <div className="pt-4 border-t border-white/8 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-[#E4E7E0]">
            {items.map((skill, idx) => (
              <span key={skill} className="inline-flex items-center gap-3">
                <span className="font-medium group-hover:text-white transition-colors">
                  {skill}
                </span>
                {idx < items.length - 1 && (
                  <span className="text-[#C8FF24]/50 text-xs" aria-hidden="true">
                    /
                  </span>
                )}
              </span>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}
