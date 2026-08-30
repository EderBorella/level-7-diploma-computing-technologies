export type ContrastRule = {
  fg: string;
  bg: string;
  min: 3 | 4.5;
  label: string;
};

/**
 * Every pair both token sets must satisfy. Checked by npm run test:contrast.
 *
 * The two sets share their token names, so the same rules are run over each.
 * The wireframe set is a deliverable in its own right, it produces the Task 3b
 * screenshots, so it is held to the same AA thresholds as the prototype set
 * rather than being treated as scaffolding.
 */
export const contrastRules: ContrastRule[] = [
  { fg: 'text', bg: 'canvas', min: 4.5, label: 'body on canvas' },
  { fg: 'text', bg: 'surface', min: 4.5, label: 'body on surface' },
  { fg: 'text', bg: 'surfaceAlt', min: 4.5, label: 'body on surface-alt' },
  { fg: 'textMuted', bg: 'canvas', min: 4.5, label: 'muted on canvas' },
  { fg: 'textMuted', bg: 'surface', min: 4.5, label: 'muted on surface' },
  { fg: 'textMuted', bg: 'surfaceAlt', min: 4.5, label: 'muted on surface-alt' },
  { fg: 'brand', bg: 'canvas', min: 4.5, label: 'brand text on canvas' },
  { fg: 'brand', bg: 'surface', min: 4.5, label: 'brand text on surface' },
  { fg: 'onBrand', bg: 'brand', min: 4.5, label: 'label on brand fill' },
  { fg: 'onBrand', bg: 'brandHover', min: 4.5, label: 'label on brand hover' },
  { fg: 'border', bg: 'surface', min: 3, label: 'control border on surface' },
  { fg: 'border', bg: 'canvas', min: 3, label: 'control border on canvas' },
  { fg: 'borderStrong', bg: 'surface', min: 3, label: 'strong border on surface' },
  { fg: 'focus', bg: 'surface', min: 3, label: 'focus ring on surface' },
  { fg: 'focus', bg: 'canvas', min: 3, label: 'focus ring on canvas' },
  { fg: 'okFg', bg: 'okBg', min: 4.5, label: 'delivered pill' },
  { fg: 'transitFg', bg: 'transitBg', min: 4.5, label: 'in-transit pill' },
  { fg: 'failFg', bg: 'failBg', min: 4.5, label: 'failed pill' },
  { fg: 'warnFg', bg: 'warnBg', min: 4.5, label: 'exception pill' },
  { fg: 'idleFg', bg: 'idleBg', min: 4.5, label: 'pending pill' },
  { fg: 'okFg', bg: 'surface', min: 4.5, label: 'delivered text on surface' },
  { fg: 'failFg', bg: 'surface', min: 4.5, label: 'failed text on surface' },
  { fg: 'warnFg', bg: 'surface', min: 4.5, label: 'exception text on surface' },
];

/**
 * Pairs that only mean anything in wireframe mode.
 *
 * Annotation chrome is deliberately the one place carrying hue, so that a note
 * about the design reads as separate from the design itself. It still has to be
 * legible, and in the prototype set both tokens are `transparent`, so the pair
 * cannot be checked there.
 */
export const wireframeOnlyRules: ContrastRule[] = [
  { fg: 'annotationText', bg: 'annotation', min: 4.5, label: 'annotation label' },
  { fg: 'annotationText', bg: 'surface', min: 4.5, label: 'annotation label on surface' },
];
