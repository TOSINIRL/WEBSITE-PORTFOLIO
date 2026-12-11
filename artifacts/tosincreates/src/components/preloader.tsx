import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface Props {
  onComplete: () => void;
}

// Coarse levels drive React renders. The live number and status text are
// written straight to the DOM, so the counter does not re-render 100 times.
const levelFor = (p: number) =>
  p >= 100 ? 100 : p >= 85 ? 85 : p >= 65 ? 65 : p >= 40 ? 40 : 0;

const statusFor = (p: number) =>
  p >= 100
    ? "SYSTEM ONLINE"
    : p >= 85
      ? "FINALIZING EXPERIENCE"
      : p >= 50
        ? "LOADING ASSETS"
        : "INITIALIZING PORTFOLIO";

const SPLASH_KEY = 'tos-splash-shown';

// The splash is a first impression, not a toll gate. Returning visitors in the
// same tab skip it.
const shouldShowSplash = () => {
  try {
    return sessionStorage.getItem(SPLASH_KEY) !== '1';
  } catch {
    return true;
  }
};

export function Preloader({ onComplete }: Props) {
  const [level, setLevel] = useState(0);
  const [visible, setVisible] = useState(shouldShowSplash);
  const [isExploding, setIsExploding] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const statusRef = useRef<HTMLSpanElement>(null);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  // Remember the splash for this tab, and finish at once when it is skipped.
  useEffect(() => {
    if (!visible) {
      onCompleteRef.current();
      return;
    }
    try {
      sessionStorage.setItem(SPLASH_KEY, '1');
    } catch {
      // Private mode can block storage; the splash then shows every time.
    }
  }, [visible]);

  const progressRef = useRef(0);
  const auraRef = useRef<HTMLDivElement>(null);

  // Particle canvas: runs once, reads progress from a ref, and uses pre-rendered glow sprites
  useEffect(() => {
    if (!visible) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = 1;
    let width = 0;
    let height = 0;
    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const makeSprite = (color: string) => {
      const size = 48;
      const c = document.createElement("canvas");
      c.width = c.height = size;
      const g = c.getContext("2d")!;
      const grad = g.createRadialGradient(
        size / 2,
        size / 2,
        0,
        size / 2,
        size / 2,
        size / 2,
      );
      grad.addColorStop(0, color);
      grad.addColorStop(0.25, color);
      grad.addColorStop(0.45, "rgba(255,62,62,0.35)");
      grad.addColorStop(1, "rgba(255,62,62,0)");
      g.fillStyle = grad;
      g.fillRect(0, 0, size, size);
      return c;
    };
    const sprites = {
      red: makeSprite("#ff3e3e"),
      white: makeSprite("#ffffff"),
    };

    const particles = Array.from({ length: 24 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height + height,
      size: Math.random() * 2.5 + 1,
      speedY: (Math.random() * 2.5 + 1.2) * 60,
      speedX: (Math.random() - 0.5) * 1.5 * 60,
      opacity: Math.random() * 0.7 + 0.3,
      sprite: Math.random() > 0.3 ? sprites.red : sprites.white,
    }));

    let rafId = 0;
    let last = performance.now();

    const render = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const progress = progressRef.current;
      const boost = 1 + progress * 1.5;
      const alpha = Math.min(1, progress + 0.3);

      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.y -= p.speedY * boost * dt;
        p.x += p.speedX * dt;
        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        const d = p.size * 6;
        ctx.globalAlpha = p.opacity * alpha;
        ctx.drawImage(p.sprite, p.x - d / 2, p.y - d / 2, d, d);
      }
      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(rafId);
    };
  }, []);

  // Time-based counter: smooth at any frame rate, steady at first and surging toward 100%
  useEffect(() => {
    if (!visible) return;
    const DURATION = 1000;
    const START_DELAY = 100;
    let rafId = 0;
    let startTs = 0;
    let lastShown = -1;
    let exitTimer: ReturnType<typeof setTimeout> | undefined;
    let doneTimer: ReturnType<typeof setTimeout> | undefined;
    let fallbackTimer: ReturnType<typeof setTimeout> | undefined;
    let finished = false;

    const finish = () => {
      if (finished) return;
      finished = true;
      progressRef.current = 1;
      if (counterRef.current) counterRef.current.textContent = "100";
      if (statusRef.current) statusRef.current.textContent = statusFor(100);
      setLevel(100);
      setIsExploding(true);
      if (fallbackTimer) clearTimeout(fallbackTimer);
      exitTimer = setTimeout(() => {
        setVisible(false);
        doneTimer = setTimeout(() => onCompleteRef.current(), 300);
      }, 250);
    };

    const frame = (now: number) => {
      if (!startTs) startTs = now + START_DELAY;
      const t = Math.min(Math.max((now - startTs) / DURATION, 0), 1);
      const eased = Math.pow(t, 1.35);
      progressRef.current = eased;

      const shown = Math.round(eased * 100);
      if (shown !== lastShown) {
        lastShown = shown;
        // Write the live number and status straight to the DOM.
        if (counterRef.current) {
          counterRef.current.textContent = String(shown).padStart(2, "0");
        }
        if (statusRef.current) {
          statusRef.current.textContent = statusFor(shown);
        }
        // Update the aura only when the number changes, not on every frame.
        const aura = auraRef.current;
        if (aura) {
          aura.style.opacity = String(Math.min(1, 0.2 + eased * 0.8));
          aura.style.transform = `translate3d(0,0,0) scale(${0.85 + eased * 0.35})`;
        }
        // React only re-renders when the coarse level changes (4 times).
        setLevel(levelFor(shown));
      }

      if (t < 1) {
        rafId = requestAnimationFrame(frame);
        return;
      }
      finish();
    };
    // A hidden tab does not run animation frames, so the counter would sit at
    // 00% and then jump. Skip the intro instead.
    if (document.hidden) {
      finish();
      return;
    }

    rafId = requestAnimationFrame(frame);
    fallbackTimer = setTimeout(finish, 4000);

    return () => {
      cancelAnimationFrame(rafId);
      if (fallbackTimer) clearTimeout(fallbackTimer);
      if (exitTimer) clearTimeout(exitTimer);
      if (doneTimer) clearTimeout(doneTimer);
    };
  }, []);

  // Determine shake intensity class based on the coarse level
  const getIntensityClass = () => {
    if (level >= 85) return "mob-intensity-critical";
    if (level >= 65) return "mob-intensity-high";
    if (level >= 40) return "mob-intensity-mid";
    return "";
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          id="preloader"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            scale: 1.1,
          }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className={`fixed inset-0 bg-[#0c0202] z-[9999] flex flex-col items-center justify-center overflow-hidden select-none ${getIntensityClass()}`}
        >
          <div
            aria-hidden="true"
            className="absolute inset-0 z-[1] pointer-events-none"
            style={{
              background:
                "linear-gradient(180deg, rgba(5, 6, 10, 0.46) 0%, rgba(5, 6, 10, 0.72) 100%)",
            }}
          />

          {/* Canvas for psychic energy particles */}
          <canvas
            ref={canvasRef}
            className="absolute inset-0 z-[1] pointer-events-none"
          />

          {/* Dynamic Shigeo Psychic Aura */}
          <div ref={auraRef} className="shigeo-aura" style={{ opacity: 0.2 }} />

          {/* Electric energy flash when > 80% */}
          {level >= 85 && (
            <motion.div
              animate={{ opacity: [0.1, 0.4, 0.1, 0.5, 0.1] }}
              transition={{ repeat: Infinity, duration: 0.24, ease: "linear" }}
              className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.25)_0%,transparent_60%)] pointer-events-none z-[2] will-change-[opacity]"
            />
          )}

          {/* Shockwave Burst on 100% */}
          {isExploding && (
            <motion.div
              initial={{ scale: 0.2, opacity: 1 }}
              animate={{ scale: 3.5, opacity: 0 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="absolute z-[10] w-[500px] h-[500px] rounded-full border-4 border-[#ff3e3e] shadow-[0_0_100px_#ff3e3e] pointer-events-none"
            />
          )}

          {/* Portfolio loading interface */}
          <div className="mob-container relative z-10 flex flex-col items-center justify-center">
            {/* Percentage Counter */}
            <div className="mob-counter flex items-baseline justify-center">
              <span
                ref={counterRef}
                className={`font-display ${
                  level === 100
                    ? "text-white drop-shadow-[0_0_80px_#ff3e3e]"
                    : "text-[#ff3e3e]"
                }`}
              >
                00
              </span>
              <span className="mob-percent text-[#ff3e3e] font-display ml-2">
                %
              </span>
            </div>

            {/* Status Line with Pulsing Red Indicator */}
            <div className="mob-status font-mono text-xs font-extrabold tracking-[0.45em] text-[#ff3e3e] flex items-center gap-3">
              <div className="status-pulse" />
              <span ref={statusRef}>{statusFor(0)}</span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
