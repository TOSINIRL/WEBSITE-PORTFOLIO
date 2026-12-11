// A thin gold frame that sits over the whole page, plus a small code label
// for each section. It is decoration only, so it never takes a click.

export function HudFrame() {
  return (
    <div className="hud-frame" aria-hidden="true">
      <span className="hud-corner hud-corner--tl" />
      <span className="hud-corner hud-corner--tr" />
      <span className="hud-corner hud-corner--bl" />
      <span className="hud-corner hud-corner--br" />
      <span className="hud-ticks hud-ticks--left" />
      <span className="hud-ticks hud-ticks--right" />
    </div>
  );
}

export function HudTag({ code, name }: { code: string; name: string }) {
  return (
    <div className="hud-tag" aria-hidden="true">
      <span className="hud-tag__code">SEC {code}</span>
      <span className="hud-tag__rule" />
      <span className="hud-tag__name">{name}</span>
    </div>
  );
}
