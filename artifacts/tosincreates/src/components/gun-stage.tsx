import { useCallback, useEffect, useRef, useState } from 'react';
import { projects } from '@/data/projects';
import { site } from '@/data/site';
import { HudTag } from '@/components/hud-frame';

type SlipSize = 'big' | 'tag';

interface SlipDef {
  kind: string;
  size: SlipSize;
  word: string;
  sub?: string;
  kicker?: string;
  detail?: string;
  href?: string;
}

// The project slips read straight from the same data the work section uses.
const PROJECTS: SlipDef[] = projects.map((project, index) => ({
  kind: project.id,
  size: 'big',
  word: project.title,
  sub: project.category,
  kicker: `PROJECT ${String(index + 1).padStart(2, '0')}`,
  detail: project.description,
  href: project.link,
}));

// Numbers here are counted from the project data, so none of them are guesses.
const LIVE_LINKS = projects.filter((project) => project.link).length;

const ABOUT: SlipDef[] = [
  { kind: 'tosin', size: 'big', word: 'Tosin', sub: 'Software developer', kicker: 'ABOUT', detail: 'A software developer with a curious mind.' },
  { kind: 'projects', size: 'big', word: `${projects.length} projects`, sub: 'In the work grid', kicker: 'NUMBERS', detail: `${projects.length} projects are listed in the work section on this page.` },
  { kind: 'live', size: 'big', word: `${LIVE_LINKS} live sites`, sub: 'Open from a card', kicker: 'NUMBERS', detail: `${LIVE_LINKS} of the project cards open a live site. The others give the source code.` },
];

const PROCESS: SlipDef[] = [
  { kind: 'talk', size: 'big', word: 'Talk', sub: 'Step 01', kicker: 'PROCESS', detail: 'We talk about the idea, the audience and the feeling.' },
  { kind: 'sketch', size: 'big', word: 'Sketch', sub: 'Step 02', kicker: 'PROCESS', detail: 'I sketch the shape before any code is written.' },
  { kind: 'build', size: 'big', word: 'Build', sub: 'Step 03', kicker: 'PROCESS', detail: 'Then I build it, test it and hand it over.' },
];

const CONTACT: SlipDef[] = [
  {
    kind: 'hello',
    size: 'big',
    word: 'Hello@',
    sub: site.contactEmail ? 'Email me' : 'Contact form',
    kicker: 'CONTACT',
    detail: 'Say hello and tell me what you want to build.',
    href: site.contactEmail ? `mailto:${site.contactEmail}` : '#contact',
  },
];

// Skill slips name the languages, the tools and the design work this site is made with.
const TAGS: SlipDef[] = [
  { word: 'UI', detail: 'The layout, the colour and the type on this site.' },
  { word: 'UX', detail: 'The click path from the hero to a live project.' },
  { word: 'React', detail: 'This page is built with React.' },
  { word: 'TypeScript', detail: 'Every component on this site is typed with TypeScript.' },
  { word: 'Tailwind', detail: 'The spacing, colour and type scale come from Tailwind CSS.' },
  { word: 'Motion', detail: 'The gun kick and the slip drop use Framer Motion and plain CSS.' },
].map(({ word, detail }) => ({
  kind: `tag-${word.toLowerCase()}`,
  size: 'tag' as SlipSize,
  word,
  kicker: 'SKILL',
  detail,
}));

const ALL = [...PROJECTS, ...ABOUT, ...PROCESS, ...CONTACT, ...TAGS];

// Paper colours follow the site palette: red, gold, ink, sand and white.
const PAPER = ['#ff3e3e', '#f0c04a', '#111118', '#ffffff', '#a50a10', '#f5e6c8', '#1c1c22'];
const LIGHT_PAPER = new Set(['#f0c04a', '#ffffff', '#f5e6c8']);

const FLY_W = { big: 220, tag: 88 };
const FLY_H = { big: 84, tag: 64 };
const TRAY_H = 58;
const TRAY_GAP = 10;
const TRAY_TOP = 36;

interface Engine {
  burst: (pool: SlipDef[], count?: number, gap?: number) => void;
  hold: (pool: SlipDef[]) => void;
  release: () => void;
  cleanup: () => void;
}

export function GunStage() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const trayRef = useRef<HTMLDivElement | null>(null);
  const gunRef = useRef<HTMLDivElement | null>(null);
  const layerRef = useRef<HTMLDivElement | null>(null);
  const flashRef = useRef<HTMLDivElement | null>(null);
  const counterRef = useRef<HTMLSpanElement | null>(null);

  const [detail, setDetail] = useState<SlipDef | null>(null);
  const [holding, setHolding] = useState(false);
  const engineRef = useRef<Engine | null>(null);
  const detailRef = useRef(setDetail);
  detailRef.current = setDetail;

  useEffect(() => {
    const section = sectionRef.current;
    const tray = trayRef.current;
    const layer = layerRef.current;
    const gun = gunRef.current;
    const flash = flashRef.current;
    if (!section || !tray || !layer || !gun || !flash) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const FIRE_MS = reduce ? 240 : 85;
    const LIFE_MIN = reduce ? 0.3 : 0.7;
    const LIFE_MAX = reduce ? 0.45 : 1.1;
    const GLIDE_MS = reduce ? 320 : 700;

    const colorOf = new Map<string, string>();
    let colorCursor = 0;
    const colorFor = (kind: string) => {
      if (!colorOf.has(kind)) {
        colorOf.set(kind, PAPER[colorCursor % PAPER.length]);
        colorCursor += 1;
      }
      return colorOf.get(kind)!;
    };

    interface Placed {
      x: number;
      y: number;
      w: number;
      h: number;
      el: HTMLDivElement | null;
    }
    const placed = new Map<string, Placed>();
    const order: string[] = [];

    interface Slip {
      def: SlipDef;
      el: HTMLDivElement;
      dup: boolean;
      x: number;
      y: number;
      vx: number;
      vy: number;
      rot: number;
      spin: number;
      phase: number;
      born: number;
      life: number;
      mode: 'fly' | 'glide';
      t0: number;
      from: { x: number; y: number; rot: number; scale: number };
      to: { x: number; y: number; rot: number; scale: number };
    }
    const slips: Slip[] = [];

    let shots = 0;
    let raf = 0;
    const timers = new Set<ReturnType<typeof setTimeout>>();
    let holdTimer: ReturnType<typeof setInterval> | null = null;
    let holdIndex = 0;

    const sectionBox = () => section.getBoundingClientRect();

    const slotSize = (def: SlipDef) =>
      def.size === 'big'
        ? { w: Math.round((TRAY_H * FLY_W.big) / FLY_H.big), h: TRAY_H }
        : { w: Math.round((TRAY_H * FLY_W.tag) / FLY_H.tag), h: TRAY_H };

    const layout = () => {
      const width = tray.clientWidth - 2;
      let x = 0;
      let y = TRAY_TOP;
      for (const kind of order) {
        const spot = placed.get(kind);
        if (!spot) continue;
        if (x > 0 && x + spot.w > width) {
          x = 0;
          y += TRAY_H + TRAY_GAP;
        }
        spot.x = x;
        spot.y = y;
        x += spot.w + TRAY_GAP;
      }
      const needed = order.length ? y + TRAY_H + TRAY_GAP + 6 : 0;
      tray.style.minHeight = `${Math.max(190, needed)}px`;
    };

    const placeTrayElement = (spot: Placed) => {
      if (!spot.el) return;
      const tr = tray.getBoundingClientRect();
      const sr = sectionBox();
      spot.el.style.left = `${tr.left - sr.left + spot.x}px`;
      spot.el.style.top = `${tr.top - sr.top + spot.y}px`;
      spot.el.style.width = `${spot.w}px`;
      spot.el.style.height = `${spot.h}px`;
      spot.el.style.transform = '';
    };

    const muzzle = () => {
      const gr = gun.getBoundingClientRect();
      const sr = sectionBox();
      return { x: gr.left - sr.left + gr.width * 0.05, y: gr.top - sr.top + gr.height * 0.45 };
    };

    const kick = () => {
      gun.classList.remove('is-firing');
      void gun.offsetWidth;
      gun.classList.add('is-firing');
      const timer = setTimeout(() => {
        gun.classList.remove('is-firing');
        timers.delete(timer);
      }, reduce ? 60 : 150);
      timers.add(timer);

      const at = muzzle();
      flash.style.left = `${at.x}px`;
      flash.style.top = `${at.y}px`;
      flash.classList.remove('is-flash');
      void flash.offsetWidth;
      flash.classList.add('is-flash');
    };

    const buildSlip = (def: SlipDef) => {
      const color = colorFor(def.kind);
      const el = document.createElement('div');
      el.className = `gun-slip gun-slip--${def.size}`;
      const compact = def.word.replace(/\s/g, '').length;
      if (compact > 9) el.classList.add('is-long');
      if (compact > 14) el.classList.add('is-xlong');
      el.style.background = color;
      el.style.color = LIGHT_PAPER.has(color) ? '#111118' : '#ffffff';
      el.style.width = `${FLY_W[def.size]}px`;
      el.style.height = `${FLY_H[def.size]}px`;

      const word = document.createElement('span');
      word.className = 'gun-slip__word';
      word.textContent = def.word;
      el.appendChild(word);

      if (def.sub) {
        const sub = document.createElement('span');
        sub.className = 'gun-slip__sub';
        sub.textContent = def.sub;
        el.appendChild(sub);
      }
      layer.appendChild(el);
      return el;
    };

    const startGlide = (slip: Slip, target: { x: number; y: number; rot: number; scale: number }) => {
      slip.mode = 'glide';
      slip.t0 = performance.now();
      slip.from = { x: slip.x, y: slip.y, rot: slip.rot, scale: 1 };
      slip.to = target;
    };

    const fire = (def: SlipDef) => {
      const dup = placed.has(def.kind);
      if (!dup) {
        const size = slotSize(def);
        placed.set(def.kind, { x: 0, y: TRAY_TOP, w: size.w, h: size.h, el: null });
        order.push(def.kind);
        layout();
      }

      const el = buildSlip(def);
      const start = muzzle();
      const angle = (150 + Math.random() * 40) * (Math.PI / 180);
      const speed = 8 + Math.random() * 8;
      const slip: Slip = {
        def,
        el,
        dup,
        x: start.x,
        y: start.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        rot: Math.random() * 360,
        spin: (Math.random() > 0.5 ? 1 : -1) * (2 + Math.random() * 5),
        phase: Math.random() * Math.PI * 2,
        born: performance.now(),
        life: LIFE_MIN + Math.random() * (LIFE_MAX - LIFE_MIN),
        mode: 'fly',
        t0: 0,
        from: { x: start.x, y: start.y, rot: 0, scale: 1 },
        to: { x: start.x, y: start.y, rot: 0, scale: 1 },
      };
      slips.push(slip);

      shots += 1;
      if (counterRef.current) counterRef.current.textContent = String(shots);
      kick();
    };

    const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

    const finishGlide = (slip: Slip) => {
      const target = placed.get(slip.def.kind);
      if (!target) {
        slip.el.remove();
        return;
      }
      const tr = tray.getBoundingClientRect();
      const sr = sectionBox();
      const left = tr.left - sr.left + target.x;
      const top = tr.top - sr.top + target.y;

      if (slip.dup) {
        slip.el.style.left = `${left}px`;
        slip.el.style.top = `${top}px`;
        slip.el.style.width = `${target.w}px`;
        slip.el.style.height = `${target.h}px`;
        slip.el.style.transform = '';
        slip.el.classList.add('is-merged');
        const timer = setTimeout(() => {
          slip.el.remove();
          timers.delete(timer);
        }, 260);
        timers.add(timer);
        const twin = target.el;
        if (twin) {
          twin.classList.remove('is-hop');
          void twin.offsetWidth;
          twin.classList.add('is-hop');
        }
      } else {
        target.el = slip.el;
        slip.el.classList.add('is-placed');
        slip.el.style.left = `${left}px`;
        slip.el.style.top = `${top}px`;
        slip.el.style.width = `${target.w}px`;
        slip.el.style.height = `${target.h}px`;
        slip.el.style.transform = '';
        slip.el.tabIndex = 0;
        slip.el.setAttribute('role', 'button');
        slip.el.setAttribute('aria-label', `${slip.def.kicker ?? 'Slip'}: ${slip.def.word}`);
        slip.el.addEventListener('click', () => detailRef.current(slip.def));
        slip.el.addEventListener('keydown', (event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            detailRef.current(slip.def);
          }
        });
      }
      const index = slips.indexOf(slip);
      if (index >= 0) slips.splice(index, 1);
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      for (let i = slips.length - 1; i >= 0; i -= 1) {
        const slip = slips[i];
        if (slip.mode === 'fly') {
          slip.vy = Math.min(slip.vy + 0.28, 5);
          slip.vx *= 0.975;
          slip.x += slip.vx + Math.sin(slip.phase) * 0.45;
          slip.y += slip.vy;
          slip.phase += 0.12;
          slip.rot += slip.spin;
          const flip = Math.sin(slip.phase * 1.7) * 55;
          slip.el.style.transform = `translate3d(${slip.x - FLY_W[slip.def.size] / 2}px, ${slip.y - FLY_H[slip.def.size] / 2}px, 0) rotate(${slip.rot}deg) rotateX(${flip}deg)`;

          if (now - slip.born > slip.life * 1000) {
            const spot = placed.get(slip.def.kind);
            if (!spot) continue;
            const tr = tray.getBoundingClientRect();
            const sr = sectionBox();
            const cx = tr.left - sr.left + spot.x + spot.w / 2;
            const cy = tr.top - sr.top + spot.y + spot.h / 2;
            const scale = spot.w / FLY_W[slip.def.size];
            startGlide(slip, { x: cx, y: cy, rot: 0, scale });
          }
        } else {
          const t = Math.min((now - slip.t0) / GLIDE_MS, 1);
          const e = easeOut(t);
          const x = slip.from.x + (slip.to.x - slip.from.x) * e;
          const y = slip.from.y + (slip.to.y - slip.from.y) * e;
          const rot = slip.from.rot + (slip.to.rot - slip.from.rot) * e;
          const scale = slip.from.scale + (slip.to.scale - slip.from.scale) * e;
          const flip = 55 * (1 - e);
          slip.el.style.transform = `translate3d(${x - FLY_W[slip.def.size] / 2}px, ${y - FLY_H[slip.def.size] / 2}px, 0) rotate(${rot}deg) rotateX(${flip}deg) scale(${scale})`;
          if (t >= 1) finishGlide(slip);
        }
      }
    };
    raf = requestAnimationFrame(tick);

    const clearTimers = () => {
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };

    const stopHold = () => {
      if (holdTimer) {
        clearInterval(holdTimer);
        holdTimer = null;
      }
    };

    const engine: Engine = {
      burst: (pool, count = 12, gap = 95) => {
        for (let i = 0; i < count; i += 1) {
          const timer = setTimeout(() => {
            fire(pool[i % pool.length]);
            timers.delete(timer);
          }, i * gap);
          timers.add(timer);
        }
      },
      hold: (pool) => {
        stopHold();
        holdIndex = 0;
        fire(pool[0]);
        holdTimer = setInterval(() => {
          holdIndex += 1;
          fire(pool[holdIndex % pool.length]);
        }, FIRE_MS);
      },
      release: stopHold,
      cleanup: () => {
        stopHold();
        clearTimers();
        slips.forEach((slip) => {
          slip.el.classList.add('is-leaving');
          const timer = setTimeout(() => {
            slip.el.remove();
            timers.delete(timer);
          }, 260);
          timers.add(timer);
        });
        slips.length = 0;
        placed.forEach((spot) => {
          if (spot.el) {
            spot.el.classList.add('is-leaving');
            const el = spot.el;
            const timer = setTimeout(() => {
              el.remove();
              timers.delete(timer);
            }, 260);
            timers.add(timer);
          }
        });
        placed.clear();
        order.length = 0;
        tray.style.minHeight = '';
        shots = 0;
        if (counterRef.current) counterRef.current.textContent = '0';
        detailRef.current(null);
      },
    };
    engineRef.current = engine;

    const groups: Record<string, SlipDef[]> = {
      all: ALL,
      work: PROJECTS,
      about: ABOUT,
      process: PROCESS,
      contact: CONTACT,
    };

    const onBurst = (event: Event) => {
      const group = (event as CustomEvent<{ group?: string }>).detail?.group ?? 'all';
      const pool = groups[group] ?? ALL;
      engine.burst(pool, pool.length, 90);
      detailRef.current(pool[0]);
    };
    window.addEventListener('gun:burst', onBurst);

    const intro = setTimeout(() => {
      engine.burst(ALL, 20, 95);
      timers.delete(intro);
    }, 700);
    timers.add(intro);

    const onResize = () => {
      layout();
      placed.forEach(placeTrayElement);
    };
    window.addEventListener('resize', onResize);

    const onKeyDown = (event: KeyboardEvent) => {
      const tag = (event.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (event.code === 'Space' && !event.repeat) {
        event.preventDefault();
        engine.hold(ALL);
      }
    };
    const onKeyUp = (event: KeyboardEvent) => {
      if (event.code === 'Space') engine.release();
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    return () => {
      cancelAnimationFrame(raf);
      stopHold();
      clearTimers();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('gun:burst', onBurst);
      engineRef.current = null;
    };
  }, []);

  const spray = useCallback(() => {
    engineRef.current?.hold(ALL);
    setHolding(true);
  }, []);

  const stop = useCallback(() => {
    engineRef.current?.release();
    setHolding(false);
  }, []);

  const clean = useCallback(() => {
    engineRef.current?.cleanup();
    setHolding(false);
  }, []);

  return (
    <section id="hero" ref={sectionRef} className="gun-stage">
      <HudTag code="01" name="Stage" />
      <div className="gun-inner">
        <div className="gun-left">
          <div className="gun-label">
            <span className="gun-dot" aria-hidden="true" />
            PORTFOLIO · 2026
          </div>

          <h1 className="gun-h1">
            Hi, I'm <em>Tosin,</em> a software developer with a curious mind.
          </h1>

          <p className="gun-sub">My work comes out of this gun. Pull the trigger and catch a slip.</p>

          <div className="gun-actions">
            <button
              type="button"
              className="gun-key gun-key--spray"
              onPointerDown={spray}
              onPointerUp={stop}
              onPointerLeave={stop}
              onBlur={stop}
              aria-label="Spray my work, hold to keep spraying"
            >
              <span className="gun-key__legend" aria-hidden="true">⏎</span>
              Spray my work
            </button>

            <button type="button" className="gun-key gun-key--clean" onClick={clean}>
              <span className="gun-key__legend" aria-hidden="true">↺</span>
              Clean up
            </button>

            <span className="gun-counter">
              <b ref={counterRef}>0</b> slips sprayed
            </span>
          </div>

          <div className="gun-tray" ref={trayRef}>
            <span className="gun-tray__label">WHAT CAME OUT · CLICK A SLIP</span>
          </div>

          <div className="gun-readout" aria-hidden="true">
            <span>SYS_UPLINK // WEAPON_READY</span>
            <span>PAYLOAD: PAPER SLIPS</span>
          </div>
        </div>

        <div className="gun-right">
          <div className="arc-reactor" aria-hidden="true">
            <span className="arc-reactor__core" />
          </div>

          <div
            className={`gun-rot${holding ? ' is-holding' : ''}`}
            ref={gunRef}
            onPointerDown={spray}
            onPointerUp={stop}
            onPointerLeave={stop}
            role="presentation"
          >
            <div className="gun-body">
              <svg viewBox="0 0 900 540" role="img" aria-label="Red paper gun with PORTFOLIO printed on the side">
                <defs>
                  <linearGradient id="gSide" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ff3e3e" />
                    <stop offset="55%" stopColor="#e0141c" />
                    <stop offset="100%" stopColor="#a50a10" />
                  </linearGradient>
                  <linearGradient id="gTop" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#ff6a6a" />
                    <stop offset="100%" stopColor="#ff3e3e" />
                  </linearGradient>
                  <linearGradient id="gBack" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#a50a10" />
                    <stop offset="100%" stopColor="#7d050a" />
                  </linearGradient>
                  <linearGradient id="gGrip" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#1c1c22" />
                    <stop offset="100%" stopColor="#0b0b0f" />
                  </linearGradient>
                  <filter id="gShadow" x="-20%" y="-20%" width="140%" height="160%">
                    <feGaussianBlur stdDeviation="14" />
                  </filter>
                </defs>

                <ellipse cx="470" cy="500" rx="330" ry="34" fill="#000" opacity="0.5" filter="url(#gShadow)" />

                {/* back face */}
                <path d="M820 130 L868 96 L868 300 L820 320 Z" fill="url(#gBack)" />
                {/* top face */}
                <path d="M150 130 L820 130 L868 96 L198 96 Z" fill="url(#gTop)" />
                {/* side face */}
                <path d="M150 130 L820 130 L820 320 L150 320 Z" fill="url(#gSide)" />

                {/* gold rim along the top edge */}
                <rect x="152" y="132" width="668" height="5" fill="#f0c04a" opacity="0.9" />

                {/* armour panel lines */}
                <rect x="330" y="146" width="2" height="168" fill="#ffffff" opacity="0.14" />
                <rect x="586" y="146" width="2" height="168" fill="#ffffff" opacity="0.14" />
                <path d="M330 230 L586 230" stroke="#ffffff" strokeOpacity="0.1" strokeWidth="2" />

                {/* gold rivets */}
                <g fill="#f0c04a">
                  <circle cx="182" cy="300" r="6" />
                  <circle cx="300" cy="300" r="6" />
                  <circle cx="670" cy="300" r="6" />
                  <circle cx="792" cy="300" r="6" />
                </g>

                {/* printed word */}
                <text
                  x="352"
                  y="252"
                  fill="#ffffff"
                  fontFamily="Anton, Impact, sans-serif"
                  fontSize="64"
                  letterSpacing="3"
                >
                  PORTFOLIO
                </text>

                {/* muzzle slot */}
                <path d="M104 168 L150 168 L150 292 L104 292 Z" fill="#111118" />
                <path d="M104 176 L122 176 L122 284 L104 284 Z" fill="#000" opacity="0.6" />
                <path d="M92 158 L106 168 L106 292 L92 302 Z" fill="#7d050a" />
                <rect x="92" y="158" width="4" height="144" fill="#f0c04a" opacity="0.5" />

                {/* grip */}
                <path d="M470 320 L610 320 L700 512 L520 512 Z" fill="url(#gGrip)" />
                <path d="M610 320 L700 512 L660 512 L578 320 Z" fill="#000" opacity="0.45" />
                <rect x="492" y="330" width="88" height="4" fill="#ff3e3e" opacity="0.7" transform="rotate(12 492 330)" />

                {/* trigger guard and trigger */}
                <path
                  d="M392 320 C392 384 466 384 466 320"
                  fill="none"
                  stroke="#f0c04a"
                  strokeWidth="14"
                  strokeLinecap="round"
                />
                <g className="gun-trigger">
                  <path d="M414 328 C420 352 430 366 440 374 L424 322 Z" fill="#f0c04a" />
                </g>
              </svg>
            </div>
          </div>

          <div className="gun-flash" ref={flashRef} aria-hidden="true" />
        </div>
      </div>

      <div className="gun-layer" ref={layerRef} aria-hidden="true" />

      <div className={`gun-detail${detail ? ' is-open' : ''}`} aria-live="polite">
        {detail && (
          <>
            <div className="gun-detail__kicker">{detail.kicker ?? 'SLIP'}</div>
            <h3 className="gun-detail__title">{detail.word}</h3>
            {detail.sub && <p className="gun-detail__text">{detail.sub}</p>}
            {detail.detail && <p className="gun-detail__text gun-detail__text--muted">{detail.detail}</p>}
            {detail.href && (
              <a className="gun-detail__link" href={detail.href}>
                Write to me ↗
              </a>
            )}
          </>
        )}
      </div>
    </section>
  );
}
