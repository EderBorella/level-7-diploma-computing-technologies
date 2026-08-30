/**
 * Downloads and stitches OpenStreetMap standard basemap tiles into static
 * PNGs used by the prototype's map views, then recolours them to a paler,
 * desaturated look. Run with: npm run maps
 *
 * Tiles are served free of charge, without an API key, from OpenStreetMap's
 * own tile server. Per the OSM tile usage policy this script fetches
 * sequentially, with a short delay between requests, and identifies itself
 * with a genuine User-Agent. See public/maps/ATTRIBUTION.txt for the
 * licence terms and the required on-screen attribution string.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';

const TILE_SIZE = 256;
const GRID_COLS = 3;
const GRID_ROWS = 2;
const REQUEST_DELAY_MS = 250;
const USER_AGENT = 'FastDeliveryLogistics-Coursework/1.0 (ATHE L7 Unit 2 academic prototype)';

interface View {
  file: string;
  lat: number;
  lon: number;
  zoom: number;
}

const views: View[] = [
  { file: 'london-overview.png', lat: 51.5074, lon: -0.1278, zoom: 11 },
  { file: 'delivery-zone.png', lat: 51.4543, lon: -0.9781, zoom: 13 },
  { file: 'stop-closeup.png', lat: 51.4543, lon: -0.9781, zoom: 16 },
];

/** Converts latitude/longitude to fractional Web Mercator tile coordinates. */
function lonLatToTile(lon: number, lat: number, zoom: number): { x: number; y: number } {
  const latRad = (lat * Math.PI) / 180;
  const n = 2 ** zoom;
  const x = ((lon + 180) / 360) * n;
  const y = ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n;
  return { x, y };
}

/** Fetches a single tile PNG as a buffer from the OSM standard tile server. */
async function fetchTile(x: number, y: number, z: number): Promise<Buffer> {
  const url = `https://tile.openstreetmap.org/${z}/${x}/${y}.png`;
  const response = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
  if (!response.ok) {
    throw new Error(`Failed to fetch tile ${url}: HTTP ${response.status}`);
  }
  const arrayBuffer = await response.arrayBuffer();
  return Buffer.from(arrayBuffer);
}

/** A short pause so we do not hammer the tile server between requests. */
function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function buildView(view: View): Promise<void> {
  const { x: centreX, y: centreY } = lonLatToTile(view.lon, view.lat, view.zoom);
  const originX = Math.floor(centreX) - Math.floor(GRID_COLS / 2);
  const originY = Math.floor(centreY) - Math.floor(GRID_ROWS / 2);

  const composites: sharp.OverlayOptions[] = [];

  // Fetch strictly sequentially, with a delay, per the OSM tile usage policy.
  for (let row = 0; row < GRID_ROWS; row++) {
    for (let col = 0; col < GRID_COLS; col++) {
      const tileX = originX + col;
      const tileY = originY + row;
      const buffer = await fetchTile(tileX, tileY, view.zoom);
      composites.push({ input: buffer, left: col * TILE_SIZE, top: row * TILE_SIZE });
      await sleep(REQUEST_DELAY_MS);
    }
  }

  const width = GRID_COLS * TILE_SIZE;
  const height = GRID_ROWS * TILE_SIZE;
  const outPath = `public/maps/${view.file}`;

  const stitched = await sharp({
    create: {
      width,
      height,
      channels: 4,
      background: { r: 255, g: 255, b: 255, alpha: 1 },
    },
  })
    .composite(composites)
    .png()
    .toBuffer();

  // Recolour to a pale, desaturated basemap: cut saturation, lift brightness
  // a touch, then flatten contrast via a linear remap (slope 0.92, offset 18).
  const recoloured = await sharp(stitched)
    .modulate({ saturation: 0.18, brightness: 1.1 })
    .linear(0.92, 18)
    .png()
    .toBuffer();

  writeFileSync(outPath, recoloured);
  console.log(`Wrote ${outPath} (${width}x${height}, tiles x=${originX}..${originX + GRID_COLS - 1} y=${originY}..${originY + GRID_ROWS - 1} z=${view.zoom})`);
}

async function main(): Promise<void> {
  mkdirSync('public/maps', { recursive: true });

  for (const view of views) {
    await buildView(view);
  }

  console.log('Done. See public/maps/ATTRIBUTION.txt for the required on-screen attribution.');
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
