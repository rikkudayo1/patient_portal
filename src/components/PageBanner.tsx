import type { LucideIcon } from "lucide-react";
import MotionReveal from "@/components/MotionReveal";

/** Page title banner, tinted per section: blue (appointments), green (results), amber (records). */
export default function PageBanner({ Icon, eyebrow, title, text, tone }: { Icon: LucideIcon; eyebrow: string; title: string; text: string; tone: "blue" | "mint" | "amber" }) {
  return (
    <MotionReveal>
      <section className={`page-banner page-banner-${tone}`}>
        <svg aria-hidden="true" className="page-banner-art" preserveAspectRatio="xMaxYMid slice" viewBox="0 0 800 200">
          <circle cx="730" cy="-20" r="170" />
          <g fill="none" strokeLinecap="round" strokeWidth="1.3">
            <path d="M820 140 C 740 146, 700 186, 708 230" />
            <path d="M820 110 C 720 118, 668 166, 676 230" />
            <path d="M820 80 C 700 90, 636 146, 644 230" />
            <path d="M560 -10 C 566 30, 610 52, 650 44 S 720 10, 730 -10" />
          </g>
          {[0, 1, 2, 3].flatMap((col) => [0, 1, 2].map((row) => <rect height="3.6" key={`${col}-${row}`} rx="1.8" width="3.6" x={598 + col * 12} y={140 + row * 12} />))}
        </svg>
        <span aria-hidden="true" className="page-banner-icon"><Icon size={24} /></span>
        <div className="page-banner-copy">
          <p className="page-banner-eyebrow">{eyebrow}</p>
          <h1>{title}</h1>
          <p className="page-banner-text">{text}</p>
        </div>
      </section>
    </MotionReveal>
  );
}
