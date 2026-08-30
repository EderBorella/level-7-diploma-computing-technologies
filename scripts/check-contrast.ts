import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { colors } from '../src/tokens/tokens.js';
import type { Fidelity } from '../src/tokens/tokens.js';
import { contrastRules, wireframeOnlyRules } from '../src/tokens/contrast-rules.js';

const channel = (c: number) => {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};

const luminance = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return 0.2126 * channel((n >> 16) & 255)
       + 0.7152 * channel((n >> 8) & 255)
       + 0.0722 * channel(n & 255);
};

export const contrastRatio = (a: string, b: string) => {
  const x = luminance(a);
  const y = luminance(b);
  const [hi, lo] = x > y ? [x, y] : [y, x];
  return (hi + 0.05) / (lo + 0.05);
};

let failures = 0;

// Both sets are checked. The wireframe set is not scaffolding — it produces the
// Task 3b screenshots, so it is held to the same AA thresholds as the prototype.
const SETS: Fidelity[] = ['prototype', 'wireframe'];

for (const set of SETS) {
  console.log(`WCAG 2.2 contrast — ${set} token set\n`);
  const rules = set === 'wireframe' ? [...contrastRules, ...wireframeOnlyRules] : contrastRules;

  for (const rule of rules) {
    const fg = colors[set][rule.fg];
    const bg = colors[set][rule.bg];
    if (!fg || !bg) {
      console.log(`FAIL  unknown token in rule "${rule.label}" (${rule.fg} / ${rule.bg})`);
      failures++;
      continue;
    }
    // Some tokens are deliberately `transparent` in one set — annotation chrome
    // is invisible in prototype mode — and a ratio against nothing is meaningless.
    if (!fg.startsWith('#') || !bg.startsWith('#')) {
      console.log(`SKIP   not a colour in this set  ${rule.label}  ${fg} on ${bg}`);
      continue;
    }
    const ratio = contrastRatio(fg, bg);
    const pass = ratio >= rule.min;
    if (!pass) failures++;
    console.log(
      `${pass ? 'PASS' : 'FAIL'}  ${ratio.toFixed(2).padStart(5)}:1 (min ${rule.min})  ` +
      `${rule.label}  ${fg} on ${bg}`
    );
  }
  console.log('');
}

// No px font sizes anywhere — user font scaling must work.
const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap(entry => {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) return walk(full);
    return full.endsWith('.css') ? [full] : [];
  });

console.log('\nFont scaling — no px font sizes\n');
const pxFont = /font-size\s*:\s*[^;]*\d(\.\d+)?px/gi;

const hasPxFont = (file: string) => {
  pxFont.lastIndex = 0;
  return readFileSync(file, 'utf8')
    .split('\n')
    .some(line => {
      const found = pxFont.test(line);
      pxFont.lastIndex = 0;
      return found;
    });
};

/**
 * The anti-pattern stories are the one exception, and a deliberate one.
 *
 * They exist to show what the prototype does not do — a fixed px type scale
 * being the clearest example, because it is what defeats a reader who has
 * turned their browser font up. So they are held to the opposite standard:
 * excluded from the rule, and required to break it, or the teaching example
 * has quietly stopped teaching anything.
 */
const isAntiPattern = (file: string) => file.includes('.AntiPattern.');

const styleFiles = walk('src');
const antiPatterns = styleFiles.filter(isAntiPattern);

for (const file of styleFiles.filter(f => !isAntiPattern(f))) {
  const text = readFileSync(file, 'utf8');
  for (const line of text.split('\n')) {
    if (pxFont.test(line)) {
      console.log(`FAIL  px font-size in ${file}: ${line.trim()}`);
      failures++;
    }
    pxFont.lastIndex = 0;
  }
}
console.log(
  failures === 0
    ? `PASS  no px font sizes found (${antiPatterns.length} anti-pattern file(s) excluded)`
    : '',
);

if (antiPatterns.length > 0) {
  console.log('\nAnti-patterns — must demonstrate the defect they name\n');
  for (const file of antiPatterns) {
    const demonstrates = hasPxFont(file);
    if (!demonstrates) failures++;
    console.log(
      `${demonstrates ? 'PASS' : 'FAIL'}  ${demonstrates ? 'uses' : 'no longer uses'} ` +
      `a fixed px type scale  ${file}`,
    );
  }
}

console.log(failures ? `\n${failures} failure(s)` : '\nAll checks pass');
process.exit(failures ? 1 : 0);
