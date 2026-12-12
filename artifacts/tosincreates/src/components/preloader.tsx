import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface Props {
  onComplete: () => void;
}

export function Preloader({ onComplete }: Props) {
  const [pct, setPct] = useState(0);
  const [visible, setVisible] = useState(true);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  // Finish at once when the screen is not shown.
  useEffect(() => {
    if (!visible) onCompleteRef.current();
  }, [visible]);

  // One rise from 0 to 100. It shows on every page load, refresh included.
  useEffect(() => {
    if (!visible) return;
    const DURATION = 2400;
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
