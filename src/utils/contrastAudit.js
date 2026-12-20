export function hexToRgb(hex) {
  if (typeof hex !== 'string') return null;
  const normalized = hex.trim().replace(/^#/, '');
  const expanded = normalized.length === 3
    ? normalized.split('').map((character) => character + character).join('')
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

const PALETTE_PAIRS = [
  ['#0F172A', '#F4F6F9'],
  ['#475569', '#F4F6F9'],
  ['#0F172A', '#FFFFFF'],
  ['#475569', '#FFFFFF'],
  ['#FFFFFF', '#1D4ED8'],
  ['#FFFFFF', '#1E3A8A'],
  ['#FFFFFF', '#0F766E'],
  ['#FFFFFF', '#047857'],
  ['#FFFFFF', '#C2410C'],
  ['#FFFFFF', '#5B21B6'],
  ['#064E3B', '#ECFDF5'],
  ['#7C2D12', '#FFF7ED'],
  ['#4C1D95', '#F5F3FF'],
  ['#1E3A8A', '#EFF6FF'],
  ['#14532D', '#DCFCE7'], // mastery green badge
  ['#713F12', '#FEF3C7'], // mastery yellow badge
  ['#7F1D1D', '#FEE2E2'], // mastery red badge
];

export const PALETTE_AUDIT_REPORT = PALETTE_PAIRS.map(([foreground, background]) => {
  const ratio = contrastRatio(foreground, background);
  return {
    foreground,
    background,
    ratio: Number(ratio.toFixed(2)),
    minimumRatio: 4.5,
    wcagAACompliant: ratio >= 4.5,
  };
});

export const DARK_PALETTE_PAIRS = [
  ['#F8FAFC', '#0B1120'],
  ['#F8FAFC', '#141D2E'],
  ['#CBD5E1', '#0B1120'],
  ['#CBD5E1', '#141D2E'],
  ['#60A5FA', '#141D2E'],
  ['#34D399', '#141D2E'],
  ['#FBBF24', '#141D2E'],
  ['#FFFFFF', '#1D4ED8'],
  ['#FFFFFF', '#0F766E'],
  ['#FFFFFF', '#5B21B6'],
  ['#BBF7D0', '#14532D'], // mastery green badge
  ['#FEF3C7', '#713F12'], // mastery yellow badge
  ['#FECACA', '#7F1D1D'], // mastery red badge
];

export const DARK_PALETTE_AUDIT_REPORT = DARK_PALETTE_PAIRS.map(([foreground, background]) => {
  const ratio = contrastRatio(foreground, background);
  return {
    foreground,
    background,
    ratio: Number(ratio.toFixed(2)),
    minimumRatio: 4.5,
    wcagAACompliant: ratio >= 4.5,
  };
});
