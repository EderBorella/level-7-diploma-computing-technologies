const WORDS = [
  'lorem', 'ipsum', 'dolor', 'sit', 'amet', 'consectetur', 'adipiscing',
  'elit', 'sed', 'eiusmod', 'tempor', 'incididunt', 'labore', 'magna',
];

/** Same word count as the real string, so layout is not flattered. */
export function loremFor(real: string): string {
  const count = real.trim().split(/\s+/).length;
  let seed = 0;
  for (let i = 0; i < real.length; i++) seed = (seed * 31 + real.charCodeAt(i)) >>> 0;

  const out: string[] = [];
  for (let i = 0; i < count; i++) {
    seed = (seed * 1103515245 + 12345) >>> 0;
    out.push(WORDS[seed % WORDS.length]);
  }
  const joined = out.join(' ');
  return joined.charAt(0).toUpperCase() + joined.slice(1);
}
