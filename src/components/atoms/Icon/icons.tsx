/**
 * The complete icon set for the prototype. Every glyph is drawn on a 24x24
 * viewBox and uses `currentColor`, so icons inherit the surrounding text
 * colour and stay legible in both the prototype and wireframe palettes.
 *
 * Stroke presentation (width, caps, joins) is applied once by `Icon`, so the
 * shapes below carry geometry only.
 */
import type { ReactNode } from 'react';

export const icons = {
  parcel: (
    <>
      <path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z" />
      <path d="M3 7.5 12 12l9-4.5" />
      <path d="M12 12v9" />
    </>
  ),
  van: (
    <>
      <path d="M1.5 6h12v10h-12z" />
      <path d="M13.5 9.5h4L21.5 13v3h-8z" />
      <circle cx="6" cy="18" r="2" />
      <circle cx="17" cy="18" r="2" />
    </>
  ),
  route: (
    <>
      <circle cx="6" cy="5.5" r="2.5" />
      <circle cx="18" cy="18.5" r="2.5" />
      <path d="M8.5 5.5h4a3.5 3.5 0 0 1 0 7h-2a3 3 0 0 0 0 6h5" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2 20a7 7 0 0 1 14 0" />
      <path d="M16.5 5.2a3.5 3.5 0 0 1 0 5.6" />
      <path d="M18 14.4A7 7 0 0 1 22 20" />
    </>
  ),
  alert: (
    <>
      <path d="M6 10a6 6 0 0 1 12 0c0 4.5 2 6 2 6H4s2-1.5 2-6z" />
      <path d="M10 19.5a2 2 0 0 0 4 0" />
    </>
  ),
  tick: <path d="m4.5 12.5 5 5.5L19.5 6" />,
  cross: <path d="M6 6l12 12M18 6 6 18" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 6.5V12l4 2.5" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21.5s7-6.5 7-11.5a7 7 0 1 0-14 0c0 5 7 11.5 7 11.5z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),
  camera: (
    <>
      <path d="M3 8h4l1.5-2.5h7L17 8h4v11.5H3z" />
      <circle cx="12" cy="13.5" r="3.75" />
    </>
  ),
  signature: (
    <>
      <path d="M3 16.5c3 0 3-9 6-9s2 9 5 9 3.5-4 3.5-4" />
      <path d="M3 21h18" />
    </>
  ),
  phone: (
    <>
      <path d="M7 2.5h10v19H7z" />
      <path d="M10.5 18.5h3" />
    </>
  ),
  chart: (
    <>
      <path d="M4 3.5v17h17" />
      <path d="M8.5 17v-4.5M13 17V8M17.5 17V5.5" />
    </>
  ),
  download: (
    <>
      <path d="M12 3v11.5" />
      <path d="m7 9.5 5 5 5-5" />
      <path d="M4 20.5h16" />
    </>
  ),
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.5 15.5 4.5 4.5" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  'chevron-right': <path d="m9.5 5 7 7-7 7" />,
  'arrow-left': (
    <>
      <path d="M20 12H4" />
      <path d="m10 6-6 6 6 6" />
    </>
  ),
  warning: (
    <>
      <path d="M12 3.5 22 20.5H2z" />
      <path d="M12 10v4.5" />
      <path d="M12 17.5h.01" />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof icons;

/** Every icon name, handy for stories and pickers. */
export const iconNames = Object.keys(icons) as IconName[];
