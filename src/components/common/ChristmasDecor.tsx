import React from 'react';

interface HolidayLightsStrandProps {
  className?: string;
}

const BULB_COUNT = 22;
const BULB_COLORS = [
  '#E6B84C', // Champagne Gold
  '#D93A3F', // Holly Cranberry
  '#F5DFA0', // Warm Starlight
  '#3A9A6B', // Pine Emerald
];

/**
 * Guirnalda minimalista de luces cálidas navideñas.
 * Respeta prefers-reduced-motion y no bloquea clics.
 */
export const HolidayLightsStrand: React.FC<HolidayLightsStrandProps> = ({
  className = '',
}) => {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none w-full overflow-hidden h-3.5 relative ${className}`}
    >
      <svg
        viewBox="0 0 1200 18"
        preserveAspectRatio="none"
        className="w-full h-full block"
      >
        <path
          d="M0 3 Q 75 11 150 3 T 300 3 T 450 3 T 600 3 T 750 3 T 900 3 T 1050 3 T 1200 3"
          fill="none"
          stroke="rgba(230, 184, 76, 0.35)"
          strokeWidth="1"
        />
        {Array.from({ length: BULB_COUNT }).map((_, i) => {
          const x = (i + 0.5) * (1200 / BULB_COUNT);
          const wave = Math.sin(((x % 300) / 300) * Math.PI * 2);
          const y = 6.5 + (wave > 0 ? wave * 2.8 : -wave * 0.4);
          const color = BULB_COLORS[i % BULB_COLORS.length];
          const delayClass = i % 3 === 0 ? 'bulb-twinkle-a' : i % 3 === 1 ? 'bulb-twinkle-b' : 'bulb-twinkle-c';
          return (
            <g key={i}>
              <circle cx={x} cy={y} r="4.5" fill={color} opacity="0.22" className={delayClass} />
              <circle cx={x} cy={y} r="2.2" fill={color} className={delayClass} />
            </g>
          );
        })}
      </svg>
    </div>
  );
};

interface HollyCornerAccentProps {
  position?: 'top-right' | 'bottom-right' | 'top-left';
  className?: string;
}

/**
 * Ramillete editorial de acebo y pino con bayas rojas y dorado champán.
 */
export const HollyCornerAccent: React.FC<HollyCornerAccentProps> = ({
  position = 'top-right',
  className = '',
}) => {
  const positionClass =
    position === 'top-left'
      ? 'top-0 left-0 -scale-x-100'
      : position === 'bottom-right'
      ? 'bottom-0 right-0 -scale-y-100'
      : 'top-0 right-0';

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 96 64"
      fill="none"
      className={`pointer-events-none select-none absolute w-20 h-14 sm:w-24 sm:h-16 opacity-90 ${positionClass} ${className}`}
    >
      {/* Ramas finas de pino */}
      <path
        d="M94 8 C 76 14, 58 18, 36 12"
        stroke="#2F7A54"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M92 6 C 82 22, 74 36, 70 52"
        stroke="#2F7A54"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      {/* Hoja de acebo izquierda */}
      <path
        d="M72 16 C 61 10, 50 13, 42 20 C 51 22, 60 28, 72 16 Z"
        fill="#1E5C3E"
        stroke="#4EA378"
        strokeWidth="0.9"
      />
      {/* Hoja de acebo inferior */}
      <path
        d="M76 20 C 84 31, 80 42, 73 50 C 70 40, 65 32, 76 20 Z"
        fill="#184C33"
        stroke="#4EA378"
        strokeWidth="0.9"
      />
      {/* Hoja de acebo superior derecha */}
      <path
        d="M76 14 C 84 6, 92 6, 96 10 C 90 16, 84 18, 76 14 Z"
        fill="#27734E"
        stroke="#57AE82"
        strokeWidth="0.8"
      />
      {/* Bayas navideñas */}
      <circle cx="72" cy="18" r="3.4" fill="#B52328" />
      <circle cx="79" cy="16" r="3" fill="#D13238" />
      <circle cx="75" cy="23.5" r="2.8" fill="#9E1D21" />
      {/* Destellos dorados mínimos */}
      <circle cx="70.8" cy="16.8" r="0.9" fill="#F6E2B3" />
      <circle cx="52" cy="9" r="1.4" fill="#E6B84C" opacity="0.85" />
      <circle cx="84" cy="36" r="1.2" fill="#E6B84C" opacity="0.7" />
      <circle cx="62" cy="30" r="1" fill="#E6B84C" opacity="0.65" />
    </svg>
  );
};

interface SnowflakeSpec {
  left: string;
  size: number;
  duration: string;
  delay: string;
  opacity: number;
}

const SNOWFLAKES: SnowflakeSpec[] = [
  { left: '4%', size: 4, duration: '11s', delay: '-2s', opacity: 0.45 },
  { left: '11%', size: 3, duration: '14s', delay: '-6s', opacity: 0.35 },
  { left: '18%', size: 5, duration: '12s', delay: '-1s', opacity: 0.4 },
  { left: '26%', size: 3, duration: '16s', delay: '-8s', opacity: 0.3 },
  { left: '34%', size: 4, duration: '13s', delay: '-4s', opacity: 0.38 },
  { left: '43%', size: 2.5, duration: '15s', delay: '-9s', opacity: 0.32 },
  { left: '52%', size: 4.5, duration: '11.5s', delay: '-3s', opacity: 0.42 },
  { left: '61%', size: 3, duration: '14.5s', delay: '-7s', opacity: 0.3 },
  { left: '69%', size: 5, duration: '12.5s', delay: '-5s', opacity: 0.38 },
  { left: '78%', size: 3.5, duration: '15.5s', delay: '-2s', opacity: 0.35 },
  { left: '86%', size: 4, duration: '10.5s', delay: '-4s', opacity: 0.45 },
  { left: '93%', size: 3, duration: '13.5s', delay: '-7s', opacity: 0.32 },
  { left: '22%', size: 2.5, duration: '17s', delay: '-11s', opacity: 0.25 },
  { left: '57%', size: 2.5, duration: '16.5s', delay: '-10s', opacity: 0.28 },
  { left: '81%', size: 2.5, duration: '14s', delay: '-9s', opacity: 0.26 },
];

/**
 * Caída sutil de nieve decorativa para la pantalla de bienvenida.
 */
export const FestiveSnowfall: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-10 pointer-events-none overflow-hidden"
    >
      {SNOWFLAKES.map((flake, idx) => (
        <span
          key={idx}
          className="absolute top-0 rounded-full bg-white snow-flake"
          style={{
            left: flake.left,
            width: `${flake.size}px`,
            height: `${flake.size}px`,
            opacity: flake.opacity,
            animationDuration: flake.duration,
            animationDelay: flake.delay,
          }}
        />
      ))}
    </div>
  );
};
