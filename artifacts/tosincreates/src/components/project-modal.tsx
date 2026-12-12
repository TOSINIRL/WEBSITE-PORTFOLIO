import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ExternalLink, Sparkles } from 'lucide-react';
import type { Project } from './work';

interface ProjectModalProps {
  project: Project | null;
  onClose: () => void;
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (project) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 md:p-10">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-xl"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-steel-950 border border-gold-400/30 rounded-2xl shadow-2xl shadow-gold-400/10 z-10 text-steel-100 scanline"
          >
            {/* Close Button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 z-20 p-2.5 rounded-full bg-steel-900/80 border border-white/10 text-steel-400 hover:text-white hover:border-gold-400 transition-colors"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header Image */}
            <div className="relative h-36 sm:h-44 w-full overflow-hidden rounded-t-2xl bg-steel-950">
              <img
                src={project.image}
                alt={project.title}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-steel-950 via-steel-950/50 to-transparent" />
              
              <div className="absolute bottom-6 left-6 right-6 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="px-3 py-1 text-xs font-mono font-bold tracking-widest text-gold-400 bg-gold-400/10 border border-gold-400/30 rounded-md uppercase mb-2 inline-block">
                    {project.category}
                  </span>
                  <h2 className="text-3xl sm:text-4xl font-display uppercase tracking-wider text-white">
                    {project.title}
                  </h2>
                </div>
              </div>
            </div>

            {/* Body */}
            <div className="p-5 sm:p-7 space-y-5">
              {/* Subtitle */}
              <p className="text-base font-sans font-medium text-gold-300">
                {project.subtitle || project.description}
              </p>

              {/* Detailed Overview */}
              <div className="space-y-2">
                <h3 className="text-xs font-mono uppercase tracking-widest text-steel-400 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-gold-400" />
                  System Overview
                </h3>
                <p className="text-steel-300 leading-relaxed font-sans text-sm sm:text-base">
                  {project.detailedOverview || project.description}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-4 pt-4 border-t border-white/10">
                {project.link && (
                  <a
                    href={project.link}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gold-400 hover:bg-gold-300 text-steel-950 font-bold font-mono text-sm uppercase tracking-wider transition-colors shadow-lg shadow-gold-400/20"
                  >
                    <span>Launch Live System</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
