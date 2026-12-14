function diamond(x, y, r) {
  const inner = r * 0.22;
  return `M ${x} ${y - r} L ${x + inner} ${y - inner} L ${x + r} ${y} L ${x + inner} ${y + inner} L ${x} ${y + r} L ${x - inner} ${y + inner} L ${x - r} ${y} L ${x - inner} ${y - inner} Z`;
}

function plus(x, y, r) {
  const t = Math.max(0.35, r * 0.12);
  return `M ${x - t} ${y - r} H ${x + t} V ${y - t} H ${x + r} V ${y + t} H ${x + t} V ${y + r} H ${x - t} V ${y + t} H ${x - r} V ${y - t} H ${x - t} Z`;
}

const marks = [
  { kind: "dot", x: 18, y: 16, r: 1.05 },
  { kind: "plus", x: 42, y: 28, r: 5.5, rotate: -8 },
  { kind: "dot", x: 70, y: 14, r: 0.8 },
  { kind: "diamond", x: 96, y: 34, r: 7, rotate: 12 },
  { kind: "dot", x: 124, y: 18, r: 1.15 },
  { kind: "plus", x: 150, y: 26, r: 4.2, rotate: 6 },
  { kind: "dot", x: 176, y: 12, r: 0.7 },
  { kind: "diamond", x: 198, y: 38, r: 3.4, rotate: -14 },
  { kind: "dot", x: 58, y: 52, r: 0.9 },
  { kind: "dot", x: 132, y: 56, r: 0.75 },
  { kind: "plus", x: 28, y: 58, r: 3.2, rotate: 18 },
  { kind: "dot", x: 168, y: 48, r: 1 },
  { kind: "diamond", x: 108, y: 64, r: 2.4, rotate: -6 },
];

export function StarField({ className }) {
  return (
    <svg className={className} viewBox="0 0 220 150" aria-hidden="true">
      {marks.map((mark) => {
        if (mark.kind === "dot") {
          return <circle key={`${mark.x}-${mark.y}`} cx={mark.x} cy={mark.y} r={mark.r} fill="#1a0a0a" />;
        }
        const d = mark.kind === "plus" ? plus(mark.x, mark.y, mark.r) : diamond(mark.x, mark.y, mark.r);
        return (
          <path
            key={`${mark.kind}-${mark.x}-${mark.y}`}
            d={d}
            fill="#1a0a0a"
            transform={`rotate(${mark.rotate} ${mark.x} ${mark.y})`}
          />
        );
      })}
    </svg>
  );
}

export function Stars() {
  return (
    <>
      <div className="stars-side stars-left" aria-hidden="true">
        <StarField className="sway-1" />
        <StarField className="sway-2" />
        <StarField className="sway-3" />
        <StarField className="sway-4" />
      </div>
      <div className="stars-side stars-right" aria-hidden="true">
        <StarField className="sway-5" />
        <StarField className="sway-6" />
        <StarField className="sway-7" />
        <StarField className="sway-8" />
      </div>
    </>
  );
}
