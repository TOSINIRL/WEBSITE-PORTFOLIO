import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, LayoutGrid, Search, Sparkles } from 'lucide-react';
import { ProjectModal } from './project-modal';
import { soundEngine } from '@/lib/audio';
import { projects, type Project } from '@/data/projects';
import { HudTag } from '@/components/hud-frame';

export type { Project } from '@/data/projects';


const TILT_DEGREES = 9;

// 3D tilt that only writes transforms, so the browser can keep it on the GPU.
// It stays off on touch screens and when the visitor asks for less motion.
function TiltCard({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const frame = useRef(0);
  const enabled = useRef(false);

  useEffect(() => {
    enabled.current = window.matchMedia(
      '(hover: hover) and (prefers-reduced-motion: no-preference)',
    ).matches;
    return () => {
      if (frame.current) cancelAnimationFrame(frame.current);
    };
  }, []);

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el || !enabled.current || frame.current) return;
    const rect = el.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      el.dataset.tilting = 'true';
      el.style.setProperty('--tilt-x', `${((0.5 - py) * TILT_DEGREES).toFixed(2)}deg`);
      el.style.setProperty('--tilt-y', `${((px - 0.5) * TILT_DEGREES).toFixed(2)}deg`);
      el.style.setProperty('--glare-x', `${((px - 0.5) * 70).toFixed(2)}%`);
      el.style.setProperty('--glare-y', `${((py - 0.5) * 70).toFixed(2)}%`);
    });
  };

  const onPointerLeave = () => {
    const el = ref.current;
    if (!el) return;
    if (frame.current) {
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    }
    el.dataset.tilting = 'false';
    el.style.setProperty('--tilt-x', '0deg');
    el.style.setProperty('--tilt-y', '0deg');
  };

  return (
    <div
      ref={ref}
      className="tilt-3d"
      data-tilting="false"
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      onPointerCancel={onPointerLeave}
    >
      <div className="tilt-face">{children}</div>
    </div>
  );
}

export function Work() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeProjectModal, setActiveProjectModal] = useState<Project | null>(null);

  const filteredProjects = projects.filter((project) => {
    const query = searchQuery.toLowerCase().trim();
    return (
      !query ||
      project.title.toLowerCase().includes(query) ||
      project.description.toLowerCase().includes(query) ||
      project.tags.some((tag) => tag.toLowerCase().includes(query))
    );
  });

  const handleCardClick = (project: Project) => {
    soundEngine.playClick();
    setActiveProjectModal(project);
  };

  return (
    <section className="py-28 relative" id="work">
      <HudTag code="03" name="Work" />
      <div className="container mx-auto px-6">
        {/* Header */}
        <motion.div
          className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-8 mb-12"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="max-w-2xl">
            <div className="font-mono text-xs font-bold tracking-[0.25em] text-gold-400 mb-3 uppercase flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-gold-400" />
              PORTFOLIO MATRIX
            </div>
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-display text-white tracking-wider mb-4">
              DEPLOYED ECOSYSTEMS
            </h2>
            <p className="text-steel-400 text-base md:text-lg font-light leading-relaxed">
              A short list of websites I designed and built. Each card opens the full story, and a live link is on the card where one exists.
            </p>
          </div>

        </motion.div>

        {/* Filter Bar & Search */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 mb-10 pb-6 border-b border-white/10">
          {/* Search Input */}
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-steel-400" />
            <input
              type="text"
              placeholder="Search matrix..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-steel-900/80 border border-white/10 focus:border-gold-400/50 rounded-xl pl-10 pr-4 py-2 text-xs font-mono text-white placeholder-steel-500 focus:outline-none focus:ring-1 focus:ring-gold-400/40 transition-all"
            />
          </div>
          <div className="flex items-center gap-2 text-[10px] font-mono font-bold tracking-[0.2em] text-steel-500 uppercase">
            <LayoutGrid className="h-4 w-4 text-primary" aria-hidden="true" />
            Click a card for full details
          </div>
        </div>

        {/* Project grid */}
        {filteredProjects.length === 0 ? (
          <div className="text-center py-16 text-steel-500 font-mono text-sm">
            NO_PROJECTS_FOUND_MATCHING_FILTER
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3">
            {filteredProjects.map((project, index) => (
              <TiltCard key={project.id}>
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.5, delay: index * 0.08, ease: [0.16, 1, 0.3, 1] }}
                data-card
                onMouseEnter={() => soundEngine.playHover()}
                className="group relative mx-auto w-full max-w-[320px] aspect-[4/5] overflow-hidden rounded-xl border border-white/10 bg-steel-950/90 shadow-[0_20px_70px_rgba(0,0,0,0.5)] scanline"
              >
                {/* Full-card button so the card opens on click and on Enter */}
                <button
                  type="button"
                  aria-label={`Open details for ${project.title}`}
                  onClick={() => handleCardClick(project)}
                  className="absolute inset-0 z-10 cursor-pointer rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-primary"
                />
                {/* Moving glare, moved with transform only */}
                <div
                  aria-hidden="true"
                  className="tilt-glare pointer-events-none absolute inset-[-35%] z-20"
                />
                {/* Project cover fills the card */}
                <div className="absolute inset-0 overflow-hidden bg-steel-900">
                  <img
                    src={project.image}
                    alt={project.title}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-steel-950 via-steel-950/20 to-transparent" />
                </div>

                <div className="pointer-events-none absolute left-3 right-3 top-3 z-10 flex items-center justify-between">
                  <span className="rounded border border-gold-400/40 bg-steel-900/80 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-gold-300 backdrop-blur">
                    {project.category}
                  </span>
                  {project.featured && (
                    <span className="rounded bg-red-500/80 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-white shadow-[0_0_10px_rgba(239,68,68,0.5)]">
                      FEATURED
                    </span>
                  )}
                </div>

                {/* Project details overlaid to preserve the portrait card shape */}
                <div className="absolute inset-x-0 bottom-0 p-4">
                  <div>
                    <h3 className="text-lg font-display text-white group-hover:text-gold-300 transition-colors uppercase mb-1.5">
                      {project.title}
                    </h3>
                    <p className="text-steel-400 text-xs font-sans line-clamp-2 leading-relaxed mb-4">
                      {project.description}
                    </p>
                  </div>

                  {/* Same layout on every card: tags in one row, the button on its own row below */}
                  <div className="flex flex-col items-stretch gap-2.5 border-t border-white/10 pt-3">
                    <div className="flex flex-wrap gap-1.5">
                      {project.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="font-mono text-[10px] tracking-wider px-2 py-0.5 bg-steel-900 border border-white/10 text-steel-400 rounded"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                      {project.link && (
                        <a
                          href={project.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          onMouseEnter={() => soundEngine.playHover()}
                          className="group/btn relative z-30 inline-flex w-full items-center justify-center gap-1.5 overflow-hidden rounded-md border border-primary/60 bg-primary/10 px-3.5 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-primary transition-all duration-300 hover:border-primary hover:bg-primary hover:text-white hover:shadow-[0_0_25px_rgba(255,62,62,0.55)] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                        >
                          <span className="relative z-10">Visit Site</span>
                          <ExternalLink
                            size={13}
                            className="relative z-10 transition-transform duration-300 group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5"
                          />
                          {/* Shine sweep on hover */}
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-500 group-hover/btn:translate-x-full"
                          />
                        </a>
                      )}
                  </div>
                </div>
              </motion.div>
              </TiltCard>
            ))}
          </div>
        )}
      </div>

      {/* Project Modal Deep Dive */}
      <ProjectModal
        project={activeProjectModal}
        onClose={() => setActiveProjectModal(null)}
      />
    </section>
  );
}
