import { BowlShapes } from "@/components/home/Bowl";

export default function HeroArt({ className = "" }) {
  return (
    <svg viewBox="0 0 580 560" className={className} aria-hidden="true">
      <defs>
        <clipPath id="hero-ring-clip">
          <rect x="0" y="0" width="559" height="553" />
        </clipPath>
      </defs>
      <circle cx="280" cy="273" r="266" fill="#E10600" />
      <circle cx="322" cy="298" r="265" fill="none" stroke="#132D1A" strokeWidth="3" clipPath="url(#hero-ring-clip)" />
      <BowlShapes />
      <path
        d="M385 128C420 95 490 90 520 138C490 175 420 175 385 128Z"
        fill="#BEE33A"
        stroke="#132D1A"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path d="M392 133L497 144" stroke="#132D1A" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}