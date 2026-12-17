import { HeartPulse } from "lucide-react";

const dots = Array.from({ length: 24 }, (_, index) => ({ x: 404 + (index % 4) * 14, y: 36 + Math.floor(index / 4) * 14 }));
const plusSigns = [[300, 64], [464, 300], [40, 420], [250, 560]];

/** Blue welcome half of the sign-in and sign-up cards. */
export default function AuthPanel({ title, text }: { title: string; text: string }) {
  return (
    <div className="auth-panel">
      <svg aria-hidden="true" className="auth-panel-art" preserveAspectRatio="xMidYMid slice" viewBox="0 0 500 600">
        <circle cx="430" cy="110" fill="#fff" opacity=".07" r="200" />
        <circle cx="40" cy="600" fill="#fff" opacity=".06" r="190" />
        <g fill="none" stroke="#fff" strokeLinecap="round" strokeWidth="1.2">
          <g opacity=".38">
            <path d="M-20 170 C 50 160, 84 100, 72 46 S 104 -20, 160 -24" />
            <path d="M-20 136 C 36 128, 60 84, 52 40 S 80 -12, 124 -24" />
            <path d="M-20 102 C 24 96, 38 66, 32 32 S 54 -6, 90 -24" />
            <path d="M-20 68 C 10 64, 18 46, 14 24 S 28 -2, 56 -24" />
            <path d="M520 400 C 436 412, 392 466, 404 524 S 372 624, 318 624" />
            <path d="M520 436 C 452 446, 420 488, 428 536 S 404 624, 362 624" />
            <path d="M520 472 C 468 480, 446 512, 452 550 S 436 624, 404 624" />
            <path d="M520 508 C 484 514, 470 536, 474 564 S 466 624, 444 624" />
          </g>
          <path className="auth-panel-pulse" d="M0 470 H120 L132 470 L140 452 L148 470 H180 L188 480 L198 420 L208 516 L218 470 H262 L272 456 L282 470 H500" opacity=".5" strokeWidth="2" />
          <g opacity=".7" strokeWidth="2">
            {plusSigns.map(([x, y]) => <path d={`M${x} ${y - 8} v16 M${x - 8} ${y} h16`} key={`${x}-${y}`} />)}
            <circle cx="110" cy="250" r="6" />
            <circle cx="380" cy="470" r="8" />
          </g>
        </g>
        <g fill="#fff" opacity=".55">
          {dots.map(({ x, y }) => <circle cx={x} cy={y} key={`${x}-${y}`} r="2" />)}
        </g>
      </svg>

      <span className="brand auth-brand-light"><span className="brand-mark"><HeartPulse aria-hidden="true" size={20} /></span><span>BioCare</span></span>
      <div className="auth-panel-copy">
        <h2>{title}</h2>
        <p>{text}</p>
      </div>
    </div>
  );
}
