import React from "react";

interface MillonlookLogoProps {
  tone?: "dark" | "light" | "crimson";
  showTagline?: boolean;
  className?: string;
}

export function MillonlookLogo({
  tone = "dark",
  showTagline = false,
  className = "h-7 w-auto",
}: MillonlookLogoProps) {
  const fg =
    tone === "light" ? "#FFFFFF" : tone === "crimson" ? "#D90416" : "#111111";

  return (
    <svg
      viewBox={showTagline ? "0 0 676 165" : "0 0 676 120"}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="MILLONLOOK"
      role="img"
    >
      {/* Minimalist Hanger Perched Above the M */}
      <g stroke={fg} strokeWidth="5.2" strokeLinecap="round" strokeLinejoin="round">
        {/* Hook */}
        <path d="M84 26 C84 14, 96 8, 104 14 C111 19, 108 29, 97 33 L97 39" />
        {/* Hanger shoulders */}
        <path d="M97 39 L44 63" />
        <path d="M97 39 L150 63" />
      </g>

      {/* Stylized "M" */}
      <path
        d="M28 112 L28 60 L44 60 L90 95 L136 60 L152 60 L152 112 L135 112 L135 79 L90 112 L45 79 L45 112 Z"
        fill={fg}
      />

      {/* Lowercase "i" */}
      <circle cx="171" cy="59" r="6.8" fill={fg} />
      <rect x="163.5" y="72" width="15" height="40" fill={fg} />

      {/* "LL" */}
      <path d="M192 60 H208 V100 H233 V112 H192 V60 Z" fill={fg} />
      <path d="M242 60 H258 V100 H283 V112 H242 V60 Z" fill={fg} />

      {/* "O" */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M316 59 C297 59 285 71 285 86 C285 101 297 113 316 113 C335 113 347 101 347 86 C347 71 335 59 316 59 Z M316 71 C326 71 332 77 332 86 C332 95 326 101 316 101 C306 101 300 95 300 86 C300 77 306 71 316 71 Z"
        fill={fg}
      />

      {/* "N" */}
      <path
        d="M357 112 V60 H373 L401 94 V60 H416 V112 H401 L372 78 V112 H357 Z"
        fill={fg}
      />

      {/* "L" */}
      <path d="M428 60 H444 V100 H469 V112 H428 V60 Z" fill={fg} />

      {/* Signature Stylized "O" with Negative-Space Female Silhouette Profile */}
      <g>
        <circle cx="497" cy="84" r="31" fill={fg} />
        {/* Hair flow & female facial profile cut out in transparent/background negative space */}
        <path
          d="M494 53 C481 55 470 67 470 83 C470 97 478 109 489 113 C481 104 479 92 483 80 C487 69 494 61 499 57 C496 63 491 71 490 81 C489 92 494 102 503 108 C497 99 496 89 499 79 C502 70 506 64 510 60 C515 62 518 67 518 72 L522 76 L519 79 L521 82 L517 85 C516 88 518 90 515 92 C511 94 507 95 507 100 L507 112 C518 109 528 98 528 84 C528 67 514 53 497 53 Z"
          fill="currentColor"
          className="text-white"
          style={{
            fill:
              tone === "light"
                ? "#111111"
                : tone === "crimson"
                  ? "#FFFFFF"
                  : "#FFFFFF",
          }}
        />
      </g>

      {/* "O" */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M559 59 C540 59 528 71 528 86 C528 101 540 113 559 113 C578 113 590 101 590 86 C590 71 578 59 559 59 Z M559 71 C569 71 575 77 575 86 C575 95 569 101 559 101 C549 101 543 95 543 86 C543 77 549 71 559 71 Z"
        fill={fg}
      />

      {/* "K" */}
      <path
        d="M598 60 H614 V82 L634 60 H653 L629 85 L655 112 H634 L614 90 V112 H598 V60 Z"
        fill={fg}
      />

      {/* Optional Tagline: FASHION • STYLE • YOU */}
      {showTagline && (
        <g>
          <line
            x1="28"
            y1="146"
            x2="186"
            y2="146"
            stroke={fg}
            strokeWidth="2"
          />
          <text
            x="338"
            y="151"
            textAnchor="middle"
            fill={fg}
            fontSize="16"
            letterSpacing="7"
            fontFamily="var(--font-inter), sans-serif"
            fontWeight="400"
          >
            FASHION • STYLE • YOU
          </text>
          <line
            x1="490"
            y1="146"
            x2="648"
            y2="146"
            stroke={fg}
            strokeWidth="2"
          />
        </g>
      )}
    </svg>
  );
}
