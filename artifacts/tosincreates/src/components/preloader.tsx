import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface Props {
  onComplete: () => void;
}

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
  const [pct, setPct] = useState(0);
  const [visible, setVisible] = useState(shouldShowSplash);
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

  // One short rise from 0 to 100. No canvas, no particles.
  useEffect(() => {
    if (!visible) return;
    const DURATION = 950;
    const START_DELAY = 60;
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
      setPct(100);
      if (fallbackTimer) clearTimeout(fallbackTimer);
      exitTimer = setTimeout(() => {
        setVisible(false);
        doneTimer = setTimeout(() => onCompleteRef.current(), 340);
      }, 240);
    };

    const frame = (now: number) => {
      if (!startTs) startTs = now + START_DELAY;
      const t = Math.min(Math.max((now - startTs) / DURATION, 0), 1);
      const shown = Math.round(t * 100);
      if (shown !== lastShown) {
        lastShown = shown;
        setPct(shown);
      }
      if (t < 1) {
        rafId = requestAnimationFrame(frame);
        return;
      }
      finish();
    };

    // A hidden tab does not run animation frames, so skip the intro there.
    if (document.hidden) {
      finish();
      return;
    }

    rafId = requestAnimationFrame(frame);
    fallbackTimer = setTimeout(finish, 4600);

    return () => {
      cancelAnimationFrame(rafId);
      if (fallbackTimer) clearTimeout(fallbackTimer);
      if (exitTimer) clearTimeout(exitTimer);
      if (doneTimer) clearTimeout(doneTimer);
    };
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          id="preloader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.34, ease: "easeOut" }}
          className="loader select-none"
        >
          <div className="loader__mark">
            Tosin<span> Creates</span>
          </div>

          <div className="loader__track">
            <div className="loader__bar" style={{ width: `${pct}%` }} />
          </div>

          <div className="loader__meta">
            <span className="loader__dot" aria-hidden="true" />
            <span>Loading {pct < 100 ? "portfolio" : "complete"}</span>
            <span className="loader__pct">{String(pct).padStart(2, "0")}%</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
