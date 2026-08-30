import { useId } from 'react';
import { Heading, Text } from '../../atoms';
import { useFidelity } from '../../../fidelity/fidelityContext';
import {
  ChartDataTable,
  formatNumber,
  percentOf,
  type ChartDatum,
} from '../charts/chartSupport';
import styles from './DonutChart.module.css';

export type DonutChartProps = {
  /** Names the chart. The SVG title, the visible heading and the table caption all use it. */
  title: string;
  /** One sentence saying what the reader is looking at. */
  description?: string;
  /** Heading of the category column in the table, e.g. "Reason". */
  categoryLabel: string;
  /** Heading of the value column in the table, e.g. "Complaints". */
  valueLabel: string;
  data: ChartDatum[];
  /** Word for the whole, shown in the middle, e.g. "complaints". */
  totalLabel?: string;
  headingLevel?: 2 | 3 | 4;
  className?: string;
};

const SIZE = 240;
const CENTRE = SIZE / 2;
const OUTER = 104;
const INNER = 60;

const SEGMENT_CLASS = [
  styles.segmentA,
  styles.segmentB,
  styles.segmentC,
  styles.segmentD,
  styles.segmentE,
  styles.segmentF,
];

/** Polar to cartesian, with twelve o'clock as zero so the ring reads clockwise. */
function point(radius: number, fraction: number) {
  const angle = fraction * Math.PI * 2 - Math.PI / 2;
  return { x: CENTRE + radius * Math.cos(angle), y: CENTRE + radius * Math.sin(angle) };
}

/** One ring segment, from `start` to `end` as fractions of the whole. */
function ringPath(start: number, end: number): string {
  // A full turn draws nothing, because its two ends land on the same point, so
  // a sole segment is clipped a hair short of the whole circle.
  const sweep = Math.min(end - start, 0.9999);
  const finish = start + sweep;
  const largeArc = sweep > 0.5 ? 1 : 0;
  const outerStart = point(OUTER, start);
  const outerEnd = point(OUTER, finish);
  const innerEnd = point(INNER, finish);
  const innerStart = point(INNER, start);
  return [
    `M ${outerStart.x} ${outerStart.y}`,
    `A ${OUTER} ${OUTER} 0 ${largeArc} 1 ${outerEnd.x} ${outerEnd.y}`,
    `L ${innerEnd.x} ${innerEnd.y}`,
    `A ${INNER} ${INNER} 0 ${largeArc} 0 ${innerStart.x} ${innerStart.y}`,
    'Z',
  ].join(' ');
}

/**
 * A hand-drawn donut chart. The ring is the picture; the key beside it spells
 * out every figure and its share in words, and the same numbers are repeated
 * as an off-screen table, so nothing here depends on telling one colour from
 * another.
 */
export function DonutChart({
  title,
  description,
  categoryLabel,
  valueLabel,
  data,
  totalLabel = 'in total',
  headingLevel = 3,
  className,
}: DonutChartProps) {
  const { copy } = useFidelity();
  const descriptionId = useId();

  const total = data.reduce((sum, datum) => sum + datum.value, 0);
  let cursor = 0;
  const segments = data.map((datum, index) => {
    const start = cursor;
    const fraction = total > 0 ? datum.value / total : 0;
    cursor += fraction;
    return { datum, start, end: start + fraction, index };
  });

  return (
    <figure className={[styles.chart, className].filter(Boolean).join(' ')}>
      <figcaption className={styles.caption}>
        <Heading level={headingLevel} size="lg">
          {title}
        </Heading>
        {description ? (
          <Text size="sm" tone="muted" id={descriptionId}>
            {copy(description)}
          </Text>
        ) : null}
      </figcaption>

      <div className={styles.body}>
        <svg
          role="img"
          className={styles.canvas}
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          aria-describedby={description ? descriptionId : undefined}
        >
          <title>{title}</title>
          {total > 0 ? (
            segments.map(segment => (
              <path
                key={segment.datum.label}
                className={[
                  styles.segment,
                  SEGMENT_CLASS[segment.index % SEGMENT_CLASS.length],
                ].join(' ')}
                d={ringPath(segment.start, segment.end)}
              />
            ))
          ) : (
            <circle className={styles.empty} cx={CENTRE} cy={CENTRE} r={(OUTER + INNER) / 2} />
          )}
          <text className={styles.total} x={CENTRE} y={CENTRE - 4} textAnchor="middle">
            {formatNumber(total)}
          </text>
          <text className={styles.totalLabel} x={CENTRE} y={CENTRE + 16} textAnchor="middle">
            {totalLabel}
          </text>
        </svg>

        <ul className={styles.key}>
          {segments.map(segment => (
            <li key={segment.datum.label} className={styles.keyItem}>
              <span
                className={[
                  styles.swatch,
                  SEGMENT_CLASS[segment.index % SEGMENT_CLASS.length],
                ].join(' ')}
                aria-hidden="true"
              />
              <Text as="span" size="sm" className={styles.keyLabel}>
                {segment.datum.label}
              </Text>
              <Text as="span" size="sm" weight="medium" className={styles.keyValue}>
                {`${formatNumber(segment.datum.value)} (${percentOf(segment.datum.value, total)})`}
              </Text>
            </li>
          ))}
        </ul>
      </div>

      <ChartDataTable
        caption={title}
        headers={[categoryLabel, valueLabel, 'Share']}
        rows={data.map(datum => ({
          header: datum.label,
          cells: [formatNumber(datum.value), percentOf(datum.value, total)],
        }))}
      />
    </figure>
  );
}
