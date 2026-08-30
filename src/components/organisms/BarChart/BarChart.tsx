import { useId } from 'react';
import { Heading, Text } from '../../atoms';
import { useFidelity } from '../../../fidelity/fidelityContext';
import {
  ChartDataTable,
  axisTicks,
  formatNumber,
  niceMax,
  type ChartDatum,
} from '../charts/chartSupport';
import styles from './BarChart.module.css';

export type BarChartProps = {
  /** Names the chart. The SVG title, the visible heading and the table caption all use it. */
  title: string;
  /** One sentence saying what the reader is looking at. */
  description?: string;
  /** Heading of the category column in the table, e.g. "Driver". */
  categoryLabel: string;
  /** Heading of the value column in the table, e.g. "Deliveries". */
  valueLabel: string;
  data: ChartDatum[];
  /** Appended to every figure in the table, e.g. "%". */
  unit?: string;
  /** Heading level for the title, so the chart fits the page outline. */
  headingLevel?: 2 | 3 | 4;
  className?: string;
};

const WIDTH = 480;
const HEIGHT = 260;
const PAD_LEFT = 44;
const PAD_RIGHT = 8;
/**
 * Headroom above the axis maximum. Each bar carries its value above its own
 * top edge, so a bar that reaches the maximum, which happens whenever the
 * data peaks on a round number, would otherwise push its label off the top
 * of the viewBox and lose it. The gap is the label's own line height plus a
 * little air, so the figure stays inside the picture at every size.
 */
const VALUE_LABEL_HEADROOM = 18;
const PAD_TOP = 10 + VALUE_LABEL_HEADROOM;
const PAD_BOTTOM = 52;
const PLOT_W = WIDTH - PAD_LEFT - PAD_RIGHT;
const PLOT_H = HEIGHT - PAD_TOP - PAD_BOTTOM;

/**
 * A hand-drawn bar chart. No charting library is involved, which keeps the
 * markup ours: an `svg` labelled by its own `title`, and the identical
 * figures repeated as a real table for anyone who cannot see the picture.
 */
export function BarChart({
  title,
  description,
  categoryLabel,
  valueLabel,
  data,
  unit = '',
  headingLevel = 3,
  className,
}: BarChartProps) {
  const { copy } = useFidelity();
  const descriptionId = useId();

  const max = niceMax(Math.max(0, ...data.map(datum => datum.value)));
  const ticks = axisTicks(max, 4);
  const band = data.length > 0 ? PLOT_W / data.length : PLOT_W;
  const barWidth = band * 0.6;
  const baseline = PAD_TOP + PLOT_H;
  const y = (value: number) => baseline - (value / max) * PLOT_H;
  const tilt = data.some(datum => datum.label.length > 7);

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

        <line
          className={styles.axis}
          x1={PAD_LEFT}
          x2={PAD_LEFT}
          y1={PAD_TOP}
          y2={baseline}
        />
        <line
          className={styles.axis}
          x1={PAD_LEFT}
          x2={WIDTH - PAD_RIGHT}
          y1={baseline}
          y2={baseline}
        />

        {data.map((datum, index) => {
          const centre = PAD_LEFT + band * index + band / 2;
          const top = y(datum.value);
          const labelY = baseline + 18;
          return (
            <g key={datum.label}>
              <rect
                className={styles.bar}
                x={centre - barWidth / 2}
                y={top}
                width={barWidth}
                height={Math.max(0, baseline - top)}
              />
              <text className={styles.value} x={centre} y={top - 6} textAnchor="middle">
                {formatNumber(datum.value)}
              </text>
              <text
                className={styles.category}
                x={centre}
                y={labelY}
                textAnchor={tilt ? 'end' : 'middle'}
                transform={tilt ? `rotate(-35 ${centre} ${labelY})` : undefined}
              >
                {datum.label}
              </text>
            </g>
          );
        })}
      </svg>

      <ChartDataTable
        caption={title}
        headers={[categoryLabel, valueLabel]}
        rows={data.map(datum => ({
          header: datum.label,
          cells: [`${formatNumber(datum.value)}${unit}`],
        }))}
      />
    </figure>
  );
}
