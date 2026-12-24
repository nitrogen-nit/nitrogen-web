import { particle, type ParticleKind } from './particles';
import {
  BOX_HEIGHT,
  BOX_WIDTH,
  type FlashFrame,
  type ParticleFrame,
} from './reactionEngine';

interface ParticleViewProps {
  particles: ParticleFrame[];
  flashes: FlashFrame[];
  flashColor?: string;
  liquidColor: string;
  label: string;
}

function ParticleShape({ kind }: { kind: ParticleKind }) {
  const { radius, fill, ink, label } = particle(kind);
  const stroke = 'rgba(33, 37, 41, 0.45)';
  const fontSize = kind === 'e' ? 10 : Math.min(13, (radius * 3.3) / Math.max(3, label.length));
  const isDark = ink === '#FFFFFF';

  return (
    <>
      {kind === 'H2' ? (
        <>
          <circle cx={-9} r={radius} fill={fill} stroke={stroke} />
          <circle cx={9} r={radius} fill={fill} stroke={stroke} />
          <circle cx={-9} r={radius} fill="url(#lab-sphere)" />
          <circle cx={9} r={radius} fill="url(#lab-sphere)" />
        </>
      ) : (
        <>
          <circle r={radius} fill={fill} stroke={stroke} />
          <circle r={radius} fill={isDark ? 'url(#lab-sphere-dark)' : 'url(#lab-sphere)'} />
        </>
      )}
      <text
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={fontSize}
        fontWeight={600}
        fill={ink}
      >
        {label}
      </text>
    </>
  );
}

export function ParticleView({ particles, flashes, flashColor = '#E08A00', liquidColor, label }: ParticleViewProps) {
  return (
    <svg
      viewBox={`0 0 ${BOX_WIDTH} ${BOX_HEIGHT}`}
      className="lab-svg"
      role="img"
      aria-label={label}
    >
      <defs>
        <radialGradient id="lab-sphere" cx="0.34" cy="0.28" r="0.8">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.85" />
          <stop offset="0.4" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="1" stopColor="#1B2530" stopOpacity="0.38" />
        </radialGradient>
        <radialGradient id="lab-sphere-dark" cx="0.32" cy="0.22" r="0.85">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.5" />
          <stop offset="0.35" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="1" stopColor="#0B1016" stopOpacity="0.5" />
        </radialGradient>
      </defs>
      <rect width={BOX_WIDTH} height={BOX_HEIGHT} fill={liquidColor} opacity={0.35} />
      {flashes.map((flash) => (
        <circle
          key={flash.id}
          cx={flash.x}
          cy={flash.y}
          r={24 + (1 - flash.strength) * 34}
          fill="none"
          stroke={flashColor}
          strokeWidth={4}
          opacity={flash.strength}
        />
      ))}
      {particles.map((item) => (
        <g key={item.id} transform={`translate(${item.x} ${item.y})`}>
          <ParticleShape kind={item.kind} />
        </g>
      ))}
    </svg>
  );
}
