// VidyaGram - Zero-Purple 4-Theme WCAG AA+ Contrast Audit
// Created by Team AROHA

export function hexToRgb(hex) {
  if (typeof hex !== 'string') return null;
  const normalized = hex.trim().replace(/^#/, '');
  const expanded =
    normalized.length === 3
      ? normalized
          .split('')
          .map((character) => character + character)
          .join('')
      : normalized;

  if (!/^[\da-f]{6}$/i.test(expanded)) return null;

  const value = Number.parseInt(expanded, 16);
  return {
    r: (value >> 16) & 255,
    g: (value >> 8) & 255,
    b: value & 255,
  };
}

export function relativeLuminance(color) {
  const rgb = typeof color === 'string' ? hexToRgb(color) : color;
  if (!rgb || !['r', 'g', 'b'].every((channel) => Number.isFinite(rgb[channel]))) {
    return Number.NaN;
  }

  const linearize = (channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };

  return 0.2126 * linearize(rgb.r) + 0.7152 * linearize(rgb.g) + 0.0722 * linearize(rgb.b);
}

export function contrastRatio(foreground, background) {
  const foregroundLuminance = relativeLuminance(foreground);
  const backgroundLuminance = relativeLuminance(background);
  if (!Number.isFinite(foregroundLuminance) || !Number.isFinite(backgroundLuminance)) {
    return Number.NaN;
  }

  const lighter = Math.max(foregroundLuminance, backgroundLuminance);
  const darker = Math.min(foregroundLuminance, backgroundLuminance);
  return (lighter + 0.05) / (darker + 0.05);
}

const audit = (pairs) =>
  pairs.map(([foreground, background]) => {
    const ratio = contrastRatio(foreground, background);
    return {
      foreground,
      background,
      ratio: Number(ratio.toFixed(2)),
      minimumRatio: 4.5,
      wcagAACompliant: ratio >= 4.5,
    };
  });

// Clean Light (#F2F2F7 / #FFFFFF) & Warm Chalk (#FAF8F5)
const PALETTE_PAIRS = [
  ['#000000', '#F2F2F7'],
  ['#48484A', '#F2F2F7'],
  ['#000000', '#FFFFFF'],
  ['#48484A', '#FFFFFF'],
  ['#FFFFFF', '#0062CC'],
  ['#FFFFFF', '#0F766E'],
  ['#FFFFFF', '#15803D'],
  ['#FFFFFF', '#B45309'],
  ['#064E3B', '#ECFDF5'],
  ['#7C2D12', '#FFFBEB'],
  ['#881337', '#FFF1F2'],
  ['#1E3A8A', '#EFF6FF'],
  // Warm Chalk
  ['#1C1917', '#FAF8F5'],
  ['#57534E', '#FAF8F5'],
  ['#166534', '#FAF8F5'],
];

// True Black (#000000 / #1C1C1E) & Deep Forest (#0D1110 / #151C1A)
export const DARK_PALETTE_PAIRS = [
  ['#FFFFFF', '#000000'],
  ['#FFFFFF', '#1C1C1E'],
  ['#98989F', '#000000'],
  ['#98989F', '#1C1C1E'],
  ['#64B5FF', '#1C1C1E'],
  ['#30D158', '#1C1C1E'],
  ['#FF9F0A', '#1C1C1E'],
  ['#FFFFFF', '#0062CC'],
  // Deep Forest
  ['#F2F7F5', '#0D1110'],
  ['#9CB0A8', '#151C1A'],
  ['#10B981', '#0D1110'],
  ['#34D399', '#151C1A'],
  ['#6EE7B7', '#0D1110'],
  // Traffic-light mastery badges (dark)
  ['#A7F3D0', '#0D2B26'],
  ['#FDE68A', '#2D1C10'],
  ['#FECDD3', '#2F121D'],
];

export const PALETTE_AUDIT_REPORT = audit(PALETTE_PAIRS);
export const DARK_PALETTE_AUDIT_REPORT = audit(DARK_PALETTE_PAIRS);
