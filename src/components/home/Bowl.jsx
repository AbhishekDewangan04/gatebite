export function BowlShapes() {
  return (
    <g>
      <path d="M87 274C95 380 160 470 280 470S465 380 473 274Z" fill="#F8E9D6" />
      <ellipse cx="280" cy="274" rx="193" ry="42" fill="#BEE33A" />
      <path
        d="M112 266C152 236 196 296 238 266S322 236 364 266S430 296 448 266"
        fill="none"
        stroke="#132D1A"
        strokeWidth="13"
        strokeLinecap="round"
      />
      <path
        d="M112 294C152 264 196 324 238 294S322 264 364 294S430 324 448 294"
        fill="none"
        stroke="#132D1A"
        strokeWidth="13"
        strokeLinecap="round"
      />
      <circle cx="268" cy="246" r="42" fill="#F8E9D6" stroke="#132D1A" strokeWidth="4" />
      <circle cx="268" cy="246" r="17" fill="#E10600" />
    </g>
  );
}

export function BowlMark({ className = "" }) {
  return (
    <svg viewBox="70 195 420 290" className={className} aria-hidden="true">
      <BowlShapes />
    </svg>
  );
}