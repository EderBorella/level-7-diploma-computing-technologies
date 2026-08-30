export type Fidelity = 'prototype' | 'wireframe';

/**
 * The single source of truth for colour.
 * scripts/build-tokens.ts turns this into CSS custom properties.
 * scripts/check-contrast.ts proves the prototype set meets WCAG 2.2 AA.
 */
export const colors: Record<Fidelity, Record<string, string>> = {
  prototype: {
    canvas: '#F4F6F8',
    surface: '#FFFFFF',
    surfaceAlt: '#EDF1F5',
    text: '#14202B',
    textMuted: '#4A5A69',
    border: '#75838F',
    borderSubtle: '#D5DDE4',
    borderStrong: '#586472',
    brand: '#0B4F6C',
    brandHover: '#093E56',
    onBrand: '#FFFFFF',
    focus: '#A85B00',
    okFg: '#1B6B3A',
    okBg: '#E6F3EA',
    transitFg: '#10557A',
    transitBg: '#E3EFF6',
    failFg: '#A32218',
    failBg: '#FBE9E7',
    warnFg: '#8A5300',
    warnBg: '#FCF0DC',
    idleFg: '#414F5C',
    idleBg: '#E9EDF1',
    annotation: 'transparent',
    annotationText: 'transparent',
  },
  // Greyscale only for content; the two annotation tokens intentionally carry
  // hue so annotation chrome reads as distinct from the design being annotated.
  wireframe: {
    canvas: '#FFFFFF',
    surface: '#FFFFFF',
    surfaceAlt: '#F0F0F0',
    text: '#1A1A1A',
    textMuted: '#5C5C5C',
    border: '#6B6B6B',
    borderSubtle: '#B8B8B8',
    borderStrong: '#3D3D3D',
    brand: '#3D3D3D',
    brandHover: '#1A1A1A',
    onBrand: '#FFFFFF',
    focus: '#1A1A1A',
    okFg: '#3D3D3D',
    okBg: '#E8E8E8',
    transitFg: '#3D3D3D',
    transitBg: '#E8E8E8',
    failFg: '#3D3D3D',
    failBg: '#E8E8E8',
    warnFg: '#3D3D3D',
    warnBg: '#E8E8E8',
    idleFg: '#3D3D3D',
    idleBg: '#E8E8E8',
    annotation: '#FFF3B0',
    annotationText: '#3D2E00',
  },
};

/** Borders that every box shows in wireframe mode and hides in prototype mode. */
export const boxBorder: Record<Fidelity, string> = {
  prototype: '0 solid transparent',
  wireframe: '1px solid #6B6B6B',
};

/** Imagery is suppressed in wireframe mode. */
export const imageDisplay: Record<Fidelity, string> = {
  prototype: 'block',
  wireframe: 'none',
};

/** Annotation labels are only visible in wireframe mode. */
export const annotationDisplay: Record<Fidelity, string> = {
  prototype: 'none',
  wireframe: 'inline-block',
};

// --- Shared across both fidelities ---

export const space: Record<string, string> = {
  '0': '0',
  '1': '0.25rem',
  '2': '0.5rem',
  '3': '0.75rem',
  '4': '1rem',
  '5': '1.5rem',
  '6': '2rem',
  '7': '3rem',
  '8': '4rem',
};

/** rem only. A px value here would break user font scaling. */
export const fontSize: Record<string, string> = {
  xs: '0.75rem',
  sm: '0.875rem',
  base: '1rem',
  lg: '1.125rem',
  xl: '1.375rem',
  '2xl': '1.75rem',
  '3xl': '2.25rem',
};

export const lineHeight: Record<string, string> = {
  tight: '1.25',
  normal: '1.5',
  loose: '1.7',
};

export const fontWeight: Record<string, string> = {
  regular: '400',
  medium: '500',
  bold: '700',
};

export const radius: Record<string, string> = {
  none: '0',
  sm: '0.1875rem',
  md: '0.375rem',
  lg: '0.625rem',
  pill: '999rem',
};

export const borderWidth: Record<string, string> = {
  hairline: '1px',
  thick: '2px',
};

export const touch: Record<string, string> = {
  /** 48px at a 16px root. The driver minimum. */
  min: '3rem',
  comfortable: '3.5rem',
};

export const fontFamily: Record<string, string> = {
  base: "system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
  mono: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
};
