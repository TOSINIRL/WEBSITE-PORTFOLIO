import { motion } from 'framer-motion';
import { FaJs, FaReact } from 'react-icons/fa';
import { SiTypescript, SiTailwindcss } from 'react-icons/si';
import { Cpu, Activity, Clock, ShieldCheck, Zap } from 'lucide-react';
import { useWorldClocks } from '@/hooks/use-world-clocks';
import { HudTag } from '@/components/hud-frame';
import { projects } from '@/data/projects';

// Every number here is counted from the site itself, so it can be checked.
const SECTION_COUNT = 6;
const PAGE_COUNT = 1;

const STACK = [
  { icon: FaReact, label: 'React' },
  { icon: SiTypescript, label: 'TypeScript' },
  { icon: SiTailwindcss, label: 'Tailwind' },
  { icon: FaJs, label: 'JavaScript' },
  { icon: Zap, label: 'Vite' },
];

export function SystemInfra() {
  const { toronto, london, tokyo } = useWorldClocks();

  const nodes = [
    { loc: 'TORONTO (YYZ)', zone: 'America/Toronto', time: toronto, local: true },
    { loc: 'LONDON (LDN)', zone: 'Europe/London', time: london, local: false },
    { loc: 'TOKYO (TKY)', zone: 'Asia/Tokyo', time: tokyo, local: false },
  ];

  return (
    <section className="py-24 border-t border-white/10 bg-steel-950/60 relative" id="infra">
      <HudTag code="06" name="Infra" />
      <div className="container mx-auto px-6">
        <div className="mb-12">
          <div className="font-mono text-xs font-bold tracking-[0.25em] text-gold-400 mb-2 uppercase flex items-center gap-2">
            <Zap className="w-4 h-4 text-gold-400" />
            WHAT THIS SITE RUNS ON
          </div>
          <h2 className="text-3xl md:text-4xl font-display text-white tracking-wider">
            SYSTEM SPECS
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Facts counted from the site */}
          <motion.div
            className="rounded-2xl bg-steel-950 border border-white/10 p-6 flex flex-col justify-between scanline hover:border-gold-400/40 transition-colors"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="flex justify-between items-start mb-6">
              <span className="font-mono text-[11px] tracking-widest text-steel-400 uppercase flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-gold-400" />
                PAGE_FACTS
              </span>
              <div className="flex items-center gap-2 bg-gold-400/10 px-3 py-1 rounded-full border border-gold-400/30">
                <span className="font-mono text-[10px] font-bold tracking-widest text-gold-300">
                  COUNTED
                </span>
              </div>
            </div>

            <div className="space-y-4 my-4 font-mono text-xs">
              {[
                { label: 'Pages', value: String(PAGE_COUNT) },
                { label: 'Sections', value: String(SECTION_COUNT) },
                { label: 'Projects shown', value: String(projects.length) },
              ].map((fact) => (
                <div key={fact.label} className="flex items-center justify-between border-b border-white/5 pb-3">
                  <span className="uppercase tracking-widest text-steel-400">{fact.label}</span>
                  <span className="font-display text-lg text-gold-300">{fact.value}</span>
                </div>
              ))}
            </div>

            <div className="pt-2 flex justify-between items-center font-mono text-xs">
              <span className="text-steel-400">SOURCE OF TRUTH</span>
              <span className="text-gold-400 font-bold">THIS SITE</span>
            </div>
          </motion.div>

          {/* Real clocks, no invented ping */}
          <motion.div
            className="rounded-2xl bg-steel-950 border border-white/10 p-6 flex flex-col justify-between scanline hover:border-gold-400/40 transition-colors"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="mb-4">
              <span className="font-mono text-[11px] tracking-widest text-steel-400 uppercase flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-gold-400" />
                LOCAL_TIME_BY_ZONE
              </span>
            </div>

            <div className="space-y-3">
              {nodes.map((node) => (
                <div
                  key={node.loc}
                  className={`flex justify-between items-center px-4 py-2.5 rounded-xl font-mono text-xs border ${
                    node.local
                      ? 'bg-gold-400/10 border-gold-400/40 text-gold-300'
                      : 'bg-steel-900/60 border-white/5 text-steel-400'
                  }`}
                >
                  <div className="flex flex-col gap-0.5">
                    <span className="font-bold tracking-wider">{node.loc}</span>
                    <span className="text-[9px] tracking-widest text-steel-500">{node.zone}</span>
                  </div>
                  <span className="text-white tabular-nums">{node.time}</span>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-white/10 flex justify-between items-center font-mono text-xs">
              <span className="text-steel-400">CLOCK SOURCE</span>
              <span className="text-gold-400 font-bold">DEVICE</span>
            </div>
          </motion.div>

          {/* The real stack */}
          <motion.div
            className="rounded-2xl bg-steel-950 border border-white/10 p-6 flex flex-col justify-between scanline hover:border-gold-400/40 transition-colors"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.7, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="mb-4">
              <span className="font-mono text-[11px] tracking-widest text-steel-400 uppercase flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 text-gold-400" />
                CORE_TECHNOLOGY_MANIFEST
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2.5 mb-4">
              {STACK.map((Tech) => (
                <div
                  key={Tech.label}
                  className="p-3 rounded-xl bg-steel-900/80 border border-white/10 flex flex-col items-center justify-center gap-1 text-steel-300 hover:text-gold-400 hover:border-gold-400/40 transition-all duration-300 group"
                  title={Tech.label}
                >
                  <Tech.icon className="w-5 h-5 group-hover:scale-110 transition-transform" />
                  <span className="text-[9px] font-mono text-steel-400 truncate w-full text-center">
                    {Tech.label}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-white/10 flex justify-between items-center font-mono text-xs">
              <span className="text-steel-400 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-gold-400" /> THIS SITE IS
              </span>
              <span className="text-gold-400 font-bold">STATIC</span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
