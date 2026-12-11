import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, LayoutGrid, Search, Sparkles } from 'lucide-react';
import { ProjectModal } from './project-modal';
import { soundEngine } from '@/lib/audio';

export interface Project {
  id: string;
  title: string;
  subtitle?: string;
  category: string;
  description: string;
  detailedOverview?: string;
  image: string;
  tags: string[];
  link?: string;
  github?: string;
  featured?: boolean;
  stats?: Record<string, string>;
}

const FALLBACK_PROJECTS: Project[] = [
  {
    id: "beautyybyykiki",
    title: "BeautyybyyKiKi",
    subtitle: "Luxury Hair Studio Website",
    category: "Brand & UI",
    description: "High-fashion website for a professional hair styling brand, with a matte gold and deep black design system, service showcase and booking-ready layout.",
    detailedOverview: "A premium brand site for a Black-owned hair studio featuring glassmorphism buttons and cards, scroll-triggered reveal animations, a high-resolution braids, twists and locs service gallery, and an email confirmation template. Built with vanilla HTML, CSS and JavaScript and fully responsive.",
    image: "/projects/beautyybyykiki-cover.jpg",
    tags: ["Responsive"],
    link: "https://beautyybyykiki.com",
    github: "https://github.com/TOSINIRL/BEAUTYBYKIKI",
    stats: {
      "Stack": "Vanilla JS",
      "Hosting": "Netlify"
    }
  },
  {
    id: "pure-heart-studios",
    title: "Pure Heart Studios",
    subtitle: "Premium Hair Care & Styling",
    category: "Brand & UI",
    description: "Clean, conversion-focused website for a braiding and locs studio, with a service menu, stylist profile and image gallery.",
    detailedOverview: "A responsive studio website presenting braids, twists and starter locs services with a stylist profile, photo gallery and a streamlined booking flow. Built with HTML, CSS and JavaScript and deployed on Netlify.",
    image: "/projects/pure-heart-studios-cover.jpg",
    tags: ["Responsive"],
    link: "https://pureheartedstudios.netlify.app",
    github: "https://github.com/TOSINIRL/PUREHEARTSTUDIOS",
    stats: {
      "Stack": "Vanilla JS",
      "Hosting": "Netlify"
    }
  }
];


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

  const projects: Project[] = FALLBACK_PROJECTS;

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
            <div className="font-mono text-xs font-bold tracking-[0.25em] text-cyan-400 mb-3 uppercase flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              PORTFOLIO MATRIX
            </div>
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-display text-white tracking-wider mb-4">
              DEPLOYED ECOSYSTEMS
            </h2>
            <p className="text-slate-400 text-base md:text-lg font-light leading-relaxed">
              Curated selection of high-fidelity digital platforms, autonomous AI agent pipelines, and interactive cybernetic web systems.
            </p>
          </div>

        </motion.div>

        {/* Filter Bar & Search */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 mb-10 pb-6 border-b border-white/10">
          {/* Search Input */}
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search matrix..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-900/80 border border-white/10 focus:border-cyan-500/50 rounded-xl pl-10 pr-4 py-2 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-cyan-500/50 transition-all"
            />
          </div>
          <div className="flex items-center gap-2 text-[10px] font-mono font-bold tracking-[0.2em] text-slate-500 uppercase">
            <LayoutGrid className="h-4 w-4 text-primary" aria-hidden="true" />
            Click a card for full details
          </div>
        </div>

        {/* Project grid */}
        {filteredProjects.length === 0 ? (
          <div className="text-center py-16 text-slate-500 font-mono text-sm">
            NO_PROJECTS_FOUND_MATCHING_FILTER
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {filteredProjects.map((project, index) => (
              <TiltCard key={project.id}>
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.5, delay: index * 0.08, ease: [0.16, 1, 0.3, 1] }}
                role="button"
                tabIndex={0}
                aria-label={`Open details for ${project.title}`}
                onClick={() => handleCardClick(project)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    handleCardClick(project);
                  }
                }}
                onMouseEnter={() => soundEngine.playHover()}
                className="group relative aspect-[4/5] cursor-pointer overflow-hidden rounded-2xl border border-white/10 bg-slate-950/90 shadow-[0_20px_70px_rgba(0,0,0,0.5)] outline-none focus-visible:ring-2 focus-visible:ring-primary scanline"
              >
                {/* Moving glare, moved with transform only */}
                <div
                  aria-hidden="true"
                  className="tilt-glare pointer-events-none absolute inset-[-35%] z-20"
                />
                {/* Portrait project cover */}
                <div className="absolute inset-0 overflow-hidden bg-slate-900">
                  <img
                    src={project.image}
                    alt={project.title}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
                </div>

                <div className="absolute left-3 right-3 top-3 flex items-center justify-between">
                  <span className="rounded border border-cyan-500/40 bg-slate-900/80 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-cyan-300 backdrop-blur">
                    {project.category}
                  </span>
                  {project.featured && (
                    <span className="rounded bg-red-500/80 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-white shadow-[0_0_10px_rgba(239,68,68,0.5)]">
                      FEATURED
                    </span>
                  )}
                </div>

                {/* Project details overlaid to preserve the portrait card shape */}
                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                  <div>
                    <h3 className="text-2xl font-display text-white group-hover:text-cyan-300 transition-colors uppercase mb-2">
                      {project.title}
                    </h3>
                    <p className="text-slate-400 text-sm font-sans line-clamp-2 leading-relaxed mb-6">
                      {project.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                    <div className="flex flex-wrap gap-1.5">
                      {project.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="font-mono text-[10px] tracking-wider px-2 py-0.5 bg-slate-900 border border-white/10 text-slate-400 rounded"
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
                          className="group/btn relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-md border border-primary/60 bg-primary/10 px-6 py-3 font-mono text-xs font-bold uppercase tracking-[0.2em] text-primary transition-all duration-300 hover:border-primary hover:bg-primary hover:text-white hover:shadow-[0_0_25px_rgba(255,62,62,0.55)] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                        >
                          <span className="relative z-10">Visit Site</span>
                          <ExternalLink
                            size={15}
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
