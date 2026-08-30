import { useId } from 'react';
import { Heading, Text } from '../../atoms';
import { useFidelity } from '../../../fidelity/fidelityContext';
import {
  ChartDataTable,
  axisTicks,
  formatNumber,
  niceMax,
  type ChartSeries,
} from '../charts/chartSupport';
import styles from './LineChart.module.css';

export type LineChartProps = {
  /** Names the chart. The SVG title, the visible heading and the table caption all use it. */
  title: string;
  /** One sentence saying what the reader is looking at. */
  description?: string;
  /** Heading of the category column in the table, e.g. "Day". */
  categoryLabel: string;
  /** Heading of the value axis, e.g. "Deliveries". */
  valueLabel: string;
  /** One entry per line. Every series must carry the same category labels. */
  series: ChartSeries[];
  unit?: string;
  headingLevel?: 2 | 3 | 4;
  className?: string;
};

const WIDTH = 480;
const HEIGHT = 260;
const PAD_LEFT = 44;
const PAD_RIGHT = 12;
const PAD_TOP = 12;
const PAD_BOTTOM = 44;
const PLOT_W = WIDTH - PAD_LEFT - PAD_RIGHT;
const PLOT_H = HEIGHT - PAD_TOP - PAD_BOTTOM;

/** Three lines is the sensible limit, so three marker shapes is enough. */
const SERIES_CLASS = [styles.seriesA, styles.seriesB, styles.seriesC];
const MARKERS = ['circle', 'square', 'triangle'] as const;

/**
 * A marker drawn at each reading. The shape changes with the series as well
 * as the colour, so the lines stay tellable apart in greyscale, in wireframe
 * mode and for anyone who does not see colour differences.
 */
function Marker({ shape, x, y, className }: {
  shape: (typeof MARKERS)[number];
  x: number;
  y: number;
  className: string;
}) {
  if (shape === 'square') {
    return <rect className={className} x={x - 4} y={y - 4} width={8} height={8} />;
  }
  if (shape === 'triangle') {
    return <polygon className={className} points={`${x},${y - 5} ${x + 5},${y + 4} ${x - 5},${y + 4}`} />;
  }
  return <circle className={className} cx={x} cy={y} r={4} />;
}

/**
 * A hand-drawn line chart. Nothing here comes from a charting library, and
 * the identical figures are repeated as a real table so the trend can be read
 * rather than only looked at.
 */
export function LineChart({
  title,
  description,
  categoryLabel,
  valueLabel,
  series,
  unit = '',
  headingLevel = 3,
  className,
}: LineChartProps) {
  const { copy } = useFidelity();
  const descriptionId = useId();

  const categories = series[0]?.points.map(point => point.label) ?? [];
  const max = niceMax(
    Math.max(0, ...series.flatMap(one => one.points.map(point => point.value))),
  );
  const ticks = axisTicks(max, 4);
  const baseline = PAD_TOP + PLOT_H;
  const step = categories.length > 1 ? PLOT_W / (categories.length - 1) : 0;
  const x = (index: number) =>
    categories.length > 1 ? PAD_LEFT + step * index : PAD_LEFT + PLOT_W / 2;
  const y = (value: number) => baseline - (value / max) * PLOT_H;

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

      <svg
        role="img"
        className={styles.canvas}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        aria-describedby={description ? descriptionId : undefined}
      >
        <title>{title}</title>

        {ticks.map(tick => (
          <g key={tick}>
            <line
              className={styles.grid}
              x1={PAD_LEFT}
              x2={WIDTH - PAD_RIGHT}
              y1={y(tick)}
              y2={y(tick)}
            />
            <text
              className={styles.tick}
              x={PAD_LEFT - 8}
              y={y(tick)}
              textAnchor="end"
              dominantBaseline="middle"
            >
              {formatNumber(tick)}
            </text>
          </g>
        ))}

        <line className={styles.axis} x1={PAD_LEFT} x2={PAD_LEFT} y1={PAD_TOP} y2={baseline} />
        <line
          className={styles.axis}
          x1={PAD_LEFT}
          x2={WIDTH - PAD_RIGHT}
          y1={baseline}
          y2={baseline}
        />

        {categories.map((label, index) => (
          <text
            key={label}
            className={styles.category}
            x={x(index)}
            y={baseline + 18}
            textAnchor="middle"
          >
            {label}
          </text>
        ))}

        {series.map((one, seriesIndex) => {
          const tone = SERIES_CLASS[seriesIndex % SERIES_CLASS.length];
          const shape = MARKERS[seriesIndex % MARKERS.length];
          const points = one.points
            .map((point, index) => `${x(index)},${y(point.value)}`)
            .join(' ');
          return (
            <g key={one.name}>
              <polyline className={[styles.line, tone].join(' ')} points={points} />
              {one.points.map((point, index) => (
                <Marker
                  key={`${one.name}-${point.label}`}
                  shape={shape}
                  x={x(index)}
                  y={y(point.value)}
                  className={[styles.marker, tone].join(' ')}
                />
              ))}
            </g>
          );
        })}
      </svg>

      <ul className={styles.legend}>
        {series.map((one, seriesIndex) => {
          const tone = SERIES_CLASS[seriesIndex % SERIES_CLASS.length];
          const shape = MARKERS[seriesIndex % MARKERS.length];
          return (
            <li key={one.name} className={styles.legendItem}>
              <svg className={styles.swatch} viewBox="0 0 24 12" aria-hidden="true" focusable="false">
                <line className={[styles.line, tone].join(' ')} x1={1} x2={23} y1={6} y2={6} />
                <Marker shape={shape} x={12} y={6} className={[styles.marker, tone].join(' ')} />
              </svg>
              <Text as="span" size="sm">
                {one.name}
              </Text>
            </li>
          );
        })}
      </ul>

      <ChartDataTable
        caption={title}
        headers={[categoryLabel, ...series.map(one => `${one.name} (${valueLabel})`)]}
        rows={categories.map((label, index) => ({
          header: label,
          cells: series.map(one => `${formatNumber(one.points[index]?.value ?? 0)}${unit}`),
        }))}
      />
    </figure>
  );
}
