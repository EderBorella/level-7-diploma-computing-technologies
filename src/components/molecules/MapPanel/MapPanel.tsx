import { PlaceholderBox, Text, VisuallyHidden } from '../../atoms';
import { useFidelity } from '../../../fidelity/fidelityContext';
import styles from './MapPanel.module.css';

/**
 * The attribution the map tiles are licensed under. It is displayed with every
 * map, in every fidelity, without exception, that is the licence condition,
 * not a design preference.
 */
export const MAP_ATTRIBUTION = 'Map data © OpenStreetMap contributors (ODbL). Tiles recoloured.';

export type MapImage = 'london-overview' | 'delivery-zone' | 'stop-closeup';

/**
 * A point marked on the map.
 *
 * `x` and `y` are percentages of the image, not coordinates. The maps are
 * static pictures rather than a live map service, so nothing here is
 * surveyed: the positions are chosen to sit on the right part of the
 * picture and are illustrative. The caption says so on screen.
 */
export type MapMarker = {
  x: number;
  y: number;
  /** What is at this point, for anyone not looking at the picture. */
  label: string;
  /** Shown inside the pin. A stop's place in the run, usually. */
  badge?: string | number;
  /** `done` for a completed stop, `next` for where the van is heading. */
  tone?: 'default' | 'done' | 'next';
};

/** An area rather than a point: drawn as a circle, because it is not precise. */
export type MapZone = {
  x: number;
  y: number;
  /** Diameter, as a percentage of the image width. */
  size: number;
  label: string;
};

export type MapPanelProps = {
  /** Which of the three prepared static maps to show. */
  image: MapImage;
  /** Describes what the map shows. Required: a map is not decoration here. */
  alt: string;
  /** Optional line above the attribution, e.g. "Round RTE-2026-0142". */
  caption?: string;
  /** Points to mark. Each is also listed in text beneath the picture. */
  markers?: MapMarker[];
  /** An area to shade, for a delivery zone rather than a single address. */
  zone?: MapZone;
  className?: string;
};

/**
 * A static map image. The maps are pictures, not a live map service, the
 * prototype makes no network calls, and each one carries its attribution
 * beneath it, including in wireframe mode where the image itself is replaced
 * by a placeholder.
 *
 * Anything marked on the map is also written out beneath it. A pin is a
 * picture, and a picture is unavailable to a screen reader and to anyone who
 * cannot pick a small coloured dot out of a grey street map, so the marks are
 * a second way of reading the same thing rather than the only way.
 */
export function MapPanel({
  image,
  alt,
  caption,
  markers = [],
  zone,
  className,
}: MapPanelProps) {
  const { isWireframe } = useFidelity();
  // BASE_URL carries the deployment prefix and always ends in a slash.
  const src = `${import.meta.env.BASE_URL}maps/${image}.png`;
  /*
   * The written-out key earns its place only when the picture carries more
   * than one mark. A single pin, or a single shaded zone, is already described
   * by the alt text, and repeating it puts the same address twice into a
   * screen reader, and into any test that looks for it once.
   */
  const needsKey = markers.length > 1;

  return (
    <figure className={[styles.panel, className].filter(Boolean).join(' ')}>
      {isWireframe ? (
        <PlaceholderBox size="lg" label={`Map: ${alt}`} className={styles.placeholder} />
      ) : (
        <div className={styles.canvas}>
          <img src={src} alt={alt} className={styles.image} loading="lazy" />

          {zone ? (
            <span
              aria-hidden="true"
              className={styles.zone}
              style={{
                insetInlineStart: `${zone.x}%`,
                insetBlockStart: `${zone.y}%`,
                inlineSize: `${zone.size}%`,
                aspectRatio: '1',
              }}
            />
          ) : null}

          {markers.map(marker => (
            <span
              key={`${marker.label}-${marker.x}-${marker.y}`}
              aria-hidden="true"
              className={[
                styles.marker,
                marker.tone === 'done' ? styles.markerDone : '',
                marker.tone === 'next' ? styles.markerNext : '',
              ]
                .filter(Boolean)
                .join(' ')}
              style={{ insetInlineStart: `${marker.x}%`, insetBlockStart: `${marker.y}%` }}
            >
              {marker.badge ?? ''}
            </span>
          ))}
        </div>
      )}

      <figcaption className={styles.caption}>
        {caption ? (
          <Text as="span" size="sm" className={styles.captionText}>
            {caption}
          </Text>
        ) : null}
        <Text as="span" size="xs" tone="muted" className={styles.attribution}>
          {MAP_ATTRIBUTION}
        </Text>
      </figcaption>

      {/*
        * The marks in words, for a picture with several of them. The pins are
        * aria-hidden, so this is the same information said once properly
        * rather than twice badly.
        */}
      {needsKey ? (
        <VisuallyHidden>
          <ul className={styles.key}>
            {zone ? <li>{zone.label}</li> : null}
            {markers.map(marker => (
              <li key={`key-${marker.label}-${marker.x}`}>
                {marker.badge ? `${marker.badge}. ${marker.label}` : marker.label}
              </li>
            ))}
          </ul>
        </VisuallyHidden>
      ) : null}
    </figure>
  );
}
