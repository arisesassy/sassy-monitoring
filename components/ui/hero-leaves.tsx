const leaves = [
  { left: "4%", size: 52, tilt: -24, y: 18, delay: "-1s", duration: "21s", opacity: 0.14, mobile: true },
  { left: "16%", size: 30, tilt: 13, y: 62, delay: "-11s", duration: "17s", opacity: 0.09, mobile: false },
  { left: "31%", size: 38, tilt: -7, y: 34, delay: "-5s", duration: "19s", opacity: 0.07, mobile: true },
  { left: "52%", size: 26, tilt: 31, y: 74, delay: "-15s", duration: "23s", opacity: 0.08, mobile: false },
  { left: "68%", size: 64, tilt: -15, y: 12, delay: "-8s", duration: "24s", opacity: 0.13, mobile: true },
  { left: "82%", size: 34, tilt: 22, y: 56, delay: "-19s", duration: "18s", opacity: 0.1, mobile: false },
  { left: "93%", size: 44, tilt: -31, y: 28, delay: "-3s", duration: "22s", opacity: 0.12, mobile: false },
] as const;

// Leaf 24x40 placed in a padded 56x72 frame so a rotated copy never touches the edge.
const FRAME_W = 56;
const FRAME_H = 72;
const SCALE = FRAME_W / 24;

export function HeroLeaves() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      <svg width="0" height="0" className="absolute">
        <symbol id="sassy-leaf" viewBox="0 0 24 40">
          <path
            fill="currentColor"
            d="M12.5 2C17.8 7.5 19.6 13.5 18.8 20.2c-.6 5-3.4 9-6.6 11.8-.3 2.3-.2 4.6.4 6.8l-1.5.4c-.6-2.3-.7-4.7-.4-7.1C7.4 29.3 5 25.1 4.8 19.8 4.6 13.2 7.2 7.2 12.5 2Z"
          />
        </symbol>
      </svg>
      {leaves.map((leaf) => (
        <span
          key={`${leaf.left}-${leaf.size}`}
          className={`hero-leaf ${leaf.mobile ? "" : "hidden md:block"}`}
          style={{
            left: leaf.left,
            width: leaf.size * SCALE,
            height: leaf.size * SCALE * (FRAME_H / FRAME_W),
            opacity: leaf.opacity,
            animationDelay: leaf.delay,
            animationDuration: leaf.duration,
            transform: `translate3d(0, ${leaf.y}vh, 0)`,
          }}
        >
          <svg viewBox={`0 0 ${FRAME_W} ${FRAME_H}`} className="size-full">
            <g transform={`rotate(${leaf.tilt} ${FRAME_W / 2} ${FRAME_H / 2})`}>
              <use href="#sassy-leaf" x="16" y="16" width="24" height="40" />
            </g>
          </svg>
        </span>
      ))}
    </div>
  );
}
