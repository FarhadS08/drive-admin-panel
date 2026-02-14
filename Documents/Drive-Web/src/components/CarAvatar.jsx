'use client';

// Car avatar with different facial expressions based on seed
// Each teacher gets a unique expression based on their ID

const EXPRESSIONS = [
  'happy',
  'cool',
  'wink',
  'surprised',
  'sleepy',
  'excited',
  'confident',
  'friendly'
];

// Simple hash function to get consistent expression per ID
function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash);
}

// Get expression based on ID
function getExpression(id) {
  const hash = hashString(id || 'default');
  return EXPRESSIONS[hash % EXPRESSIONS.length];
}

// Get color variation based on ID (different shades of blue)
function getCarColor(id) {
  const hash = hashString(id || 'default');
  const colors = [
    '#2563eb', // blue-600
    '#3b82f6', // blue-500
    '#1d4ed8', // blue-700
    '#2323b6', // brand blue
    '#1e40af', // blue-800
    '#3730a3', // indigo-700
    '#4f46e5', // indigo-600
    '#6366f1', // indigo-500
  ];
  return colors[hash % colors.length];
}

export default function CarAvatar({ id, name, size = 200, className = '' }) {
  const expression = getExpression(id);
  const carColor = getCarColor(id);

  // Eye styles based on expression
  const getEyes = () => {
    switch (expression) {
      case 'cool':
        // Sunglasses
        return (
          <>
            <rect x="55" y="58" width="25" height="10" rx="2" fill="#1f2937" />
            <rect x="85" y="58" width="25" height="10" rx="2" fill="#1f2937" />
            <line x1="80" y1="63" x2="85" y2="63" stroke="#1f2937" strokeWidth="2" />
            <line x1="50" y1="63" x2="55" y2="63" stroke="#1f2937" strokeWidth="2" />
            <line x1="110" y1="63" x2="115" y2="63" stroke="#1f2937" strokeWidth="2" />
          </>
        );
      case 'wink':
        return (
          <>
            <circle cx="67" cy="62" r="6" fill="#1f2937" />
            <circle cx="69" cy="60" r="2" fill="white" />
            <path d="M90 62 Q97 58 104 62" stroke="#1f2937" strokeWidth="3" fill="none" strokeLinecap="round" />
          </>
        );
      case 'surprised':
        return (
          <>
            <circle cx="67" cy="62" r="8" fill="#1f2937" />
            <circle cx="70" cy="59" r="3" fill="white" />
            <circle cx="97" cy="62" r="8" fill="#1f2937" />
            <circle cx="100" cy="59" r="3" fill="white" />
          </>
        );
      case 'sleepy':
        return (
          <>
            <path d="M58 62 Q67 66 76 62" stroke="#1f2937" strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M88 62 Q97 66 106 62" stroke="#1f2937" strokeWidth="3" fill="none" strokeLinecap="round" />
          </>
        );
      case 'excited':
        return (
          <>
            <ellipse cx="67" cy="60" rx="7" ry="9" fill="#1f2937" />
            <circle cx="70" cy="57" r="3" fill="white" />
            <ellipse cx="97" cy="60" rx="7" ry="9" fill="#1f2937" />
            <circle cx="100" cy="57" r="3" fill="white" />
          </>
        );
      case 'confident':
        return (
          <>
            <ellipse cx="67" cy="62" rx="6" ry="5" fill="#1f2937" />
            <circle cx="69" cy="60" r="2" fill="white" />
            <ellipse cx="97" cy="62" rx="6" ry="5" fill="#1f2937" />
            <circle cx="99" cy="60" r="2" fill="white" />
            <path d="M55 55 L62 58" stroke="#1f2937" strokeWidth="2" strokeLinecap="round" />
            <path d="M109 55 L102 58" stroke="#1f2937" strokeWidth="2" strokeLinecap="round" />
          </>
        );
      case 'friendly':
        return (
          <>
            <circle cx="67" cy="62" r="5" fill="#1f2937" />
            <circle cx="69" cy="60" r="2" fill="white" />
            <circle cx="97" cy="62" r="5" fill="#1f2937" />
            <circle cx="99" cy="60" r="2" fill="white" />
          </>
        );
      case 'happy':
      default:
        return (
          <>
            <circle cx="67" cy="62" r="6" fill="#1f2937" />
            <circle cx="69" cy="60" r="2" fill="white" />
            <circle cx="97" cy="62" r="6" fill="#1f2937" />
            <circle cx="99" cy="60" r="2" fill="white" />
          </>
        );
    }
  };

  // Mouth styles based on expression
  const getMouth = () => {
    switch (expression) {
      case 'cool':
        return <path d="M72 78 Q82 84 92 78" stroke="#1f2937" strokeWidth="3" fill="none" strokeLinecap="round" />;
      case 'wink':
        return <path d="M70 78 Q82 86 94 78" stroke="#1f2937" strokeWidth="3" fill="none" strokeLinecap="round" />;
      case 'surprised':
        return <ellipse cx="82" cy="82" rx="8" ry="10" fill="#1f2937" />;
      case 'sleepy':
        return <path d="M75 80 L89 80" stroke="#1f2937" strokeWidth="3" strokeLinecap="round" />;
      case 'excited':
        return (
          <>
            <path d="M68 76 Q82 92 96 76" stroke="#1f2937" strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M70 78 Q82 88 94 78" fill="#1f2937" />
          </>
        );
      case 'confident':
        return <path d="M72 78 Q82 82 92 78" stroke="#1f2937" strokeWidth="3" fill="none" strokeLinecap="round" />;
      case 'friendly':
        return (
          <>
            <path d="M70 76 Q82 88 94 76" stroke="#1f2937" strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M72 78 Q82 84 92 78" fill="#fca5a5" />
          </>
        );
      case 'happy':
      default:
        return <path d="M70 78 Q82 88 94 78" stroke="#1f2937" strokeWidth="3" fill="none" strokeLinecap="round" />;
    }
  };

  // Cheeks/blush based on expression
  const getCheeks = () => {
    if (['happy', 'friendly', 'excited'].includes(expression)) {
      return (
        <>
          <ellipse cx="52" cy="72" rx="6" ry="4" fill="#fca5a5" opacity="0.6" />
          <ellipse cx="112" cy="72" rx="6" ry="4" fill="#fca5a5" opacity="0.6" />
        </>
      );
    }
    return null;
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 164 164"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label={name ? `${name}'s avatar` : 'Car avatar'}
    >
      {/* Background circle */}
      <circle cx="82" cy="82" r="82" fill="#e0e7ff" />

      {/* Car body - main shape */}
      <path
        d="M30 95 L30 85 Q30 75 40 75 L50 75 L60 55 Q65 48 75 48 L89 48 Q99 48 104 55 L114 75 L124 75 Q134 75 134 85 L134 95 Q134 100 129 100 L35 100 Q30 100 30 95 Z"
        fill={carColor}
      />

      {/* Car roof/windshield area */}
      <path
        d="M55 75 L63 55 Q66 50 75 50 L89 50 Q98 50 101 55 L109 75 Z"
        fill="#bfdbfe"
        stroke={carColor}
        strokeWidth="2"
      />

      {/* Window divider */}
      <line x1="82" y1="50" x2="82" y2="75" stroke={carColor} strokeWidth="2" />

      {/* Car front bumper */}
      <rect x="28" y="98" width="108" height="8" rx="3" fill={carColor} />

      {/* Headlights */}
      <ellipse cx="38" cy="88" rx="5" ry="4" fill="#fef08a" />
      <ellipse cx="126" cy="88" rx="5" ry="4" fill="#fef08a" />

      {/* Face area (white oval on car body) */}
      <ellipse cx="82" cy="72" rx="40" ry="28" fill="white" opacity="0.95" />

      {/* Eyes */}
      {getEyes()}

      {/* Mouth */}
      {getMouth()}

      {/* Cheeks */}
      {getCheeks()}

      {/* Wheels */}
      <circle cx="50" cy="108" r="14" fill="#374151" />
      <circle cx="50" cy="108" r="8" fill="#6b7280" />
      <circle cx="50" cy="108" r="3" fill="#374151" />

      <circle cx="114" cy="108" r="14" fill="#374151" />
      <circle cx="114" cy="108" r="8" fill="#6b7280" />
      <circle cx="114" cy="108" r="3" fill="#374151" />

      {/* Wheel shine */}
      <ellipse cx="46" cy="104" rx="2" ry="1" fill="white" opacity="0.3" />
      <ellipse cx="110" cy="104" rx="2" ry="1" fill="white" opacity="0.3" />

      {/* Car body shine */}
      <ellipse cx="45" cy="82" rx="8" ry="3" fill="white" opacity="0.2" />
    </svg>
  );
}

// Export a URL generator for use in img src (renders to data URL)
export function getCarAvatarUrl(id, size = 200) {
  const expression = getExpression(id);
  const carColor = getCarColor(id);

  // Generate SVG string based on expression
  const svgString = generateCarSvgString(id, expression, carColor, size);
  return `data:image/svg+xml,${encodeURIComponent(svgString)}`;
}

function generateCarSvgString(id, expression, carColor, size) {
  const eyesSvg = getEyesSvg(expression);
  const mouthSvg = getMouthSvg(expression);
  const cheeksSvg = getCheeksSvg(expression);

  return `<svg width="${size}" height="${size}" viewBox="0 0 164 164" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="82" cy="82" r="82" fill="#e0e7ff"/>
    <path d="M30 95 L30 85 Q30 75 40 75 L50 75 L60 55 Q65 48 75 48 L89 48 Q99 48 104 55 L114 75 L124 75 Q134 75 134 85 L134 95 Q134 100 129 100 L35 100 Q30 100 30 95 Z" fill="${carColor}"/>
    <path d="M55 75 L63 55 Q66 50 75 50 L89 50 Q98 50 101 55 L109 75 Z" fill="#bfdbfe" stroke="${carColor}" stroke-width="2"/>
    <line x1="82" y1="50" x2="82" y2="75" stroke="${carColor}" stroke-width="2"/>
    <rect x="28" y="98" width="108" height="8" rx="3" fill="${carColor}"/>
    <ellipse cx="38" cy="88" rx="5" ry="4" fill="#fef08a"/>
    <ellipse cx="126" cy="88" rx="5" ry="4" fill="#fef08a"/>
    <ellipse cx="82" cy="72" rx="40" ry="28" fill="white" opacity="0.95"/>
    ${eyesSvg}
    ${mouthSvg}
    ${cheeksSvg}
    <circle cx="50" cy="108" r="14" fill="#374151"/>
    <circle cx="50" cy="108" r="8" fill="#6b7280"/>
    <circle cx="50" cy="108" r="3" fill="#374151"/>
    <circle cx="114" cy="108" r="14" fill="#374151"/>
    <circle cx="114" cy="108" r="8" fill="#6b7280"/>
    <circle cx="114" cy="108" r="3" fill="#374151"/>
    <ellipse cx="46" cy="104" rx="2" ry="1" fill="white" opacity="0.3"/>
    <ellipse cx="110" cy="104" rx="2" ry="1" fill="white" opacity="0.3"/>
    <ellipse cx="45" cy="82" rx="8" ry="3" fill="white" opacity="0.2"/>
  </svg>`;
}

function getEyesSvg(expression) {
  switch (expression) {
    case 'cool':
      return `<rect x="55" y="58" width="25" height="10" rx="2" fill="#1f2937"/>
        <rect x="85" y="58" width="25" height="10" rx="2" fill="#1f2937"/>
        <line x1="80" y1="63" x2="85" y2="63" stroke="#1f2937" stroke-width="2"/>
        <line x1="50" y1="63" x2="55" y2="63" stroke="#1f2937" stroke-width="2"/>
        <line x1="110" y1="63" x2="115" y2="63" stroke="#1f2937" stroke-width="2"/>`;
    case 'wink':
      return `<circle cx="67" cy="62" r="6" fill="#1f2937"/>
        <circle cx="69" cy="60" r="2" fill="white"/>
        <path d="M90 62 Q97 58 104 62" stroke="#1f2937" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    case 'surprised':
      return `<circle cx="67" cy="62" r="8" fill="#1f2937"/>
        <circle cx="70" cy="59" r="3" fill="white"/>
        <circle cx="97" cy="62" r="8" fill="#1f2937"/>
        <circle cx="100" cy="59" r="3" fill="white"/>`;
    case 'sleepy':
      return `<path d="M58 62 Q67 66 76 62" stroke="#1f2937" stroke-width="3" fill="none" stroke-linecap="round"/>
        <path d="M88 62 Q97 66 106 62" stroke="#1f2937" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    case 'excited':
      return `<ellipse cx="67" cy="60" rx="7" ry="9" fill="#1f2937"/>
        <circle cx="70" cy="57" r="3" fill="white"/>
        <ellipse cx="97" cy="60" rx="7" ry="9" fill="#1f2937"/>
        <circle cx="100" cy="57" r="3" fill="white"/>`;
    case 'confident':
      return `<ellipse cx="67" cy="62" rx="6" ry="5" fill="#1f2937"/>
        <circle cx="69" cy="60" r="2" fill="white"/>
        <ellipse cx="97" cy="62" rx="6" ry="5" fill="#1f2937"/>
        <circle cx="99" cy="60" r="2" fill="white"/>
        <path d="M55 55 L62 58" stroke="#1f2937" stroke-width="2" stroke-linecap="round"/>
        <path d="M109 55 L102 58" stroke="#1f2937" stroke-width="2" stroke-linecap="round"/>`;
    case 'friendly':
      return `<circle cx="67" cy="62" r="5" fill="#1f2937"/>
        <circle cx="69" cy="60" r="2" fill="white"/>
        <circle cx="97" cy="62" r="5" fill="#1f2937"/>
        <circle cx="99" cy="60" r="2" fill="white"/>`;
    default:
      return `<circle cx="67" cy="62" r="6" fill="#1f2937"/>
        <circle cx="69" cy="60" r="2" fill="white"/>
        <circle cx="97" cy="62" r="6" fill="#1f2937"/>
        <circle cx="99" cy="60" r="2" fill="white"/>`;
  }
}

function getMouthSvg(expression) {
  switch (expression) {
    case 'cool':
      return `<path d="M72 78 Q82 84 92 78" stroke="#1f2937" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    case 'wink':
      return `<path d="M70 78 Q82 86 94 78" stroke="#1f2937" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    case 'surprised':
      return `<ellipse cx="82" cy="82" rx="8" ry="10" fill="#1f2937"/>`;
    case 'sleepy':
      return `<path d="M75 80 L89 80" stroke="#1f2937" stroke-width="3" stroke-linecap="round"/>`;
    case 'excited':
      return `<path d="M68 76 Q82 92 96 76" stroke="#1f2937" stroke-width="3" fill="none" stroke-linecap="round"/>
        <path d="M70 78 Q82 88 94 78" fill="#1f2937"/>`;
    case 'confident':
      return `<path d="M72 78 Q82 82 92 78" stroke="#1f2937" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    case 'friendly':
      return `<path d="M70 76 Q82 88 94 76" stroke="#1f2937" stroke-width="3" fill="none" stroke-linecap="round"/>
        <path d="M72 78 Q82 84 92 78" fill="#fca5a5"/>`;
    default:
      return `<path d="M70 78 Q82 88 94 78" stroke="#1f2937" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  }
}

function getCheeksSvg(expression) {
  if (['happy', 'friendly', 'excited'].includes(expression)) {
    return `<ellipse cx="52" cy="72" rx="6" ry="4" fill="#fca5a5" opacity="0.6"/>
      <ellipse cx="112" cy="72" rx="6" ry="4" fill="#fca5a5" opacity="0.6"/>`;
  }
  return '';
}
