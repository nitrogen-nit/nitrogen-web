import type { TopicIllustrationKey } from '../types/practice';

export function BookIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M2.5 3.25C2.5 2.836 2.836 2.5 3.25 2.5H6.5C7.328 2.5 8 3.172 8 4V13.25C8 12.698 7.552 12.25 7 12.25H3.25C2.836 12.25 2.5 11.914 2.5 11.5V3.25Z"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      <path
        d="M13.5 3.25C13.5 2.836 13.164 2.5 12.75 2.5H9.5C8.672 2.5 8 3.172 8 4V13.25C8 12.698 8.448 12.25 9 12.25H12.75C13.164 12.25 13.5 11.914 13.5 11.5V3.25Z"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ActiveMoleculeGraphic() {
  return (
    <svg
      className="active-band-graphic"
      width="248"
      height="132"
      viewBox="0 0 248 132"
      fill="none"
      aria-hidden="true"
    >
      {/* Subtle blueprint reference lines */}
      <line x1="16" y1="66" x2="232" y2="66" stroke="#CFE3F7" strokeWidth="1" strokeDasharray="3 4" />
      <line x1="124" y1="12" x2="124" y2="120" stroke="#CFE3F7" strokeWidth="1" strokeDasharray="3 4" />

      {/* Hexagonal molecular ring + branches */}
      <polygon
        points="124,24 160,45 160,87 124,108 88,87 88,45"
        stroke="#1F5F99"
        strokeWidth="1.75"
        fill="#FFFFFF"
        fillOpacity="0.6"
      />
      {/* Conjugated inner double bonds */}
      <line x1="124" y1="33" x2="152" y2="49" stroke="#639CD1" strokeWidth="1.4" />
      <line x1="152" y1="83" x2="124" y2="99" stroke="#639CD1" strokeWidth="1.4" />
      <line x1="96" y1="49" x2="96" y2="83" stroke="#639CD1" strokeWidth="1.4" />

      {/* Outer covalent bonds */}
      <line x1="160" y1="45" x2="198" y2="30" stroke="#1F5F99" strokeWidth="1.6" />
      <line x1="160" y1="87" x2="198" y2="102" stroke="#1F5F99" strokeWidth="1.6" />
      <line x1="88" y1="45" x2="50" y2="30" stroke="#1F5F99" strokeWidth="1.6" />
      <line x1="88" y1="87" x2="50" y2="102" stroke="#1F5F99" strokeWidth="1.6" />
      <line x1="198" y1="30" x2="222" y2="52" stroke="#639CD1" strokeWidth="1.4" />

      {/* Ring nodes */}
      <circle cx="124" cy="24" r="5" fill="#1F5F99" />
      <circle cx="160" cy="45" r="5" fill="#EDF6FF" stroke="#1F5F99" strokeWidth="1.8" />
      <circle cx="160" cy="87" r="5" fill="#1F5F99" />
      <circle cx="124" cy="108" r="5" fill="#EDF6FF" stroke="#1F5F99" strokeWidth="1.8" />
      <circle cx="88" cy="87" r="5" fill="#1F5F99" />
      <circle cx="88" cy="45" r="5" fill="#EDF6FF" stroke="#1F5F99" strokeWidth="1.8" />

      {/* Terminal atoms */}
      <circle cx="198" cy="30" r="6.5" fill="#1F5F99" />
      <circle cx="198" cy="102" r="4.5" fill="#FFFFFF" stroke="#1F5F99" strokeWidth="1.75" />
      <circle cx="50" cy="30" r="4.5" fill="#FFFFFF" stroke="#1F5F99" strokeWidth="1.75" />
      <circle cx="50" cy="102" r="6" fill="#639CD1" />
      <circle cx="222" cy="52" r="3.5" fill="#639CD1" />
    </svg>
  );
}

export function TopicIllustration({ kind }: { kind: TopicIllustrationKey }) {
  if (kind === 'atomic-structure') {
    return (
      <svg
        className="topic-svg"
        width="168"
        height="88"
        viewBox="0 0 168 88"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="84" cy="44" r="34" stroke="#B6D3EE" strokeWidth="1.2" strokeDasharray="3 3" />
        <ellipse
          cx="84"
          cy="44"
          rx="42"
          ry="16"
          transform="rotate(-26 84 44)"
          stroke="#1F5F99"
          strokeWidth="1.6"
        />
        <ellipse
          cx="84"
          cy="44"
          rx="42"
          ry="16"
          transform="rotate(26 84 44)"
          stroke="#1F5F99"
          strokeWidth="1.6"
          strokeOpacity="0.72"
        />
        <ellipse
          cx="84"
          cy="44"
          rx="42"
          ry="16"
          stroke="#639CD1"
          strokeWidth="1.35"
        />
        {/* Nucleus */}
        <circle cx="84" cy="44" r="6.5" fill="#1F5F99" />
        <circle cx="82" cy="42.5" r="1.8" fill="#EDF6FF" />
        {/* Electrons */}
        <circle cx="121.5" cy="25.5" r="3.2" fill="#1F5F99" />
        <circle cx="46.5" cy="62.5" r="3.2" fill="#1F5F99" />
        <circle cx="126" cy="44" r="2.8" fill="#639CD1" />
      </svg>
    );
  }

  if (kind === 'periodic-table') {
    return (
      <svg
        className="topic-svg"
        width="168"
        height="88"
        viewBox="0 0 168 88"
        fill="none"
        aria-hidden="true"
      >
        {/* Row 1 */}
        <rect x="26" y="14" width="18" height="18" stroke="#0F766E" strokeWidth="1.4" fill="#E6F4F1" />
        <rect x="124" y="14" width="18" height="18" stroke="#0F766E" strokeWidth="1.4" fill="#E6F4F1" />

        {/* Row 2 */}
        <rect x="26" y="34" width="18" height="18" stroke="#0F766E" strokeWidth="1.4" fill="#FFFFFF" />
        <rect x="46" y="34" width="18" height="18" stroke="#0F766E" strokeWidth="1.4" fill="#FFFFFF" />
        <rect x="84" y="34" width="18" height="18" stroke="#0F766E" strokeWidth="1.4" fill="#0F766E" />
        <rect x="104" y="34" width="18" height="18" stroke="#0F766E" strokeWidth="1.4" fill="#E6F4F1" />
        <rect x="124" y="34" width="18" height="18" stroke="#0F766E" strokeWidth="1.4" fill="#FFFFFF" />

        {/* Row 3 */}
        <rect x="26" y="54" width="18" height="18" stroke="#99CFC9" strokeWidth="1.3" fill="#FFFFFF" />
        <rect x="46" y="54" width="18" height="18" stroke="#99CFC9" strokeWidth="1.3" fill="#FFFFFF" />
        <rect x="65" y="54" width="18" height="18" stroke="#99CFC9" strokeWidth="1.3" fill="#E6F4F1" />
        <rect x="84" y="54" width="18" height="18" stroke="#99CFC9" strokeWidth="1.3" fill="#FFFFFF" />
        <rect x="104" y="54" width="18" height="18" stroke="#99CFC9" strokeWidth="1.3" fill="#FFFFFF" />
        <rect x="124" y="54" width="18" height="18" stroke="#99CFC9" strokeWidth="1.3" fill="#FFFFFF" />

        {/* Highlighted Nitrogen tile label (7 / N) */}
        <text
          x="93"
          y="46.5"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="10"
          fontWeight="600"
          fontFamily="IBM Plex Sans, system-ui, sans-serif"
        >
          N
        </text>
      </svg>
    );
  }

  return (
    <svg
      className="topic-svg"
      width="168"
      height="88"
      viewBox="0 0 168 88"
      fill="none"
      aria-hidden="true"
    >
      {/* Central covalent molecule diagram */}
      <line x1="84" y1="44" x2="50" y2="24" stroke="#6D28D9" strokeWidth="1.8" />
      <line x1="84" y1="44" x2="118" y2="24" stroke="#6D28D9" strokeWidth="1.8" />
      <line x1="84" y1="44" x2="84" y2="72" stroke="#6D28D9" strokeWidth="1.8" />
      {/* Double bond detail */}
      <line x1="118" y1="24" x2="138" y2="48" stroke="#A78BFA" strokeWidth="1.5" />
      <line x1="50" y1="24" x2="30" y2="48" stroke="#A78BFA" strokeWidth="1.5" />

      <circle cx="84" cy="44" r="8" fill="#6D28D9" />
      <circle cx="84" cy="44" r="3" fill="#F3EEFF" />

      <circle cx="50" cy="24" r="5.5" fill="#F3EEFF" stroke="#6D28D9" strokeWidth="1.8" />
      <circle cx="118" cy="24" r="5.5" fill="#F3EEFF" stroke="#6D28D9" strokeWidth="1.8" />
      <circle cx="84" cy="72" r="5.5" fill="#6D28D9" />
      <circle cx="138" cy="48" r="4" fill="#A78BFA" />
      <circle cx="30" cy="48" r="4" fill="#A78BFA" />
    </svg>
  );
}

