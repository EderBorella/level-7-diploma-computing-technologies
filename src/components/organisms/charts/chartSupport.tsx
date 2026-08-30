import { VisuallyHidden } from '../../atoms';

/** One labelled figure on a chart. */
export type ChartDatum = { label: string; value: number };

/** A named run of figures, for charts that draw more than one line. */
export type ChartSeries = { name: string; points: ChartDatum[] };

/**
 * Rounds an axis maximum up to a readable step, so the gridlines land on
 * whole numbers rather than on whatever the data happened to peak at.
 */
export function niceMax(value: number): number {
  if (!(value > 0)) return 1;
  const magnitude = 10 ** Math.floor(Math.log10(value));
  for (const step of [1, 2, 2.5, 5]) {
    const candidate = step * magnitude;
    if (value <= candidate) return candidate;
  }
  return 10 * magnitude;
}

/** Evenly spaced axis values from zero to `max`, inclusive of both ends. */
export function axisTicks(max: number, count = 4): number[] {
  return Array.from({ length: count + 1 }, (_, i) => (max / count) * i);
}

/** Trims a pointless trailing zero, so "12.0" reads as "12". */
export function formatNumber(value: number): string {
  return Number.isInteger(value) ? String(value) : String(Math.round(value * 10) / 10);
}

/** Whole percentages of a total, guarding against a total of nothing. */
export function percentOf(value: number, total: number): string {
  if (!(total > 0)) return '0%';
  return `${Math.round((value / total) * 1000) / 10}%`;
}

export type ChartTableRow = { header: string; cells: string[] };

export type ChartDataTableProps = {
  /** Must match the chart title exactly: the table is the chart, read out. */
  caption: string;
  /** Column headings. The first names the category column. */
  headers: string[];
  rows: ChartTableRow[];
};

/**
 * The same figures the chart draws, as a real table. It is placed off screen
 * rather than left out: a picture of numbers that nobody can read is not an
 * accessible chart, it is a decoration.
 */
export function ChartDataTable({ caption, headers, rows }: ChartDataTableProps) {
  return (
    <VisuallyHidden as="div">
      <table>
        <caption>{caption}</caption>
        <thead>
          <tr>
            {headers.map(header => (
              <th key={header} scope="col">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(row => (
            <tr key={row.header}>
              <th scope="row">{row.header}</th>
              {row.cells.map((cell, index) => (
                <td key={`${row.header}-${index}`}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </VisuallyHidden>
  );
}
