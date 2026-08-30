import { Heading, Text } from '../../../atoms';
import { DataPair } from '../../../molecules';
import { BarChart, DataTable, KpiRow, LineChart } from '../../../organisms';
import type { DataTableColumn } from '../../../organisms';
import { useStore } from '../../../../store/storeContext';
import {
  deliveriesByDriver,
  performanceByDriver,
  performanceByRoute,
  performanceFigures,
  weekSeries,
} from '../analytics';
import type { BreakdownRow } from '../analytics';
import styles from './Performance.module.css';

/**
 * How the operation is running (UR-04 / SR-04).
 *
 * The landing screen for management. Four headline figures, then the two
 * questions they raise: who is carrying the work, and whether this week is
 * going better or worse than the last few days. Every number on the page is
 * counted from the store when it renders: nothing here is written down.
 *
 * Both charts draw their figures as a picture and repeat them as a real
 * table, so the trend can be read as well as looked at.
 */
export function Performance() {
  const { state } = useStore();

  const figures = performanceFigures(state);
  const byDriver = deliveriesByDriver(state);
  const series = weekSeries(state);

  // UR-04 asks for the rates by driver and by route. Same columns for both,
  // because it is the same question asked of two different groupings.
  const breakdownColumns = (first: string): DataTableColumn<BreakdownRow>[] => [
    {
      key: 'name',
      header: first,
      rowHeader: true,
      sortValue: row => row.name,
      render: row => row.name,
    },
    {
      key: 'attempts',
      header: 'Attempted',
      align: 'end',
      sortValue: row => row.attempts,
      render: row => String(row.attempts),
    },
    {
      key: 'delivered',
      header: 'Delivered',
      align: 'end',
      sortValue: row => row.delivered,
      render: row => String(row.delivered),
    },
    {
      key: 'failed',
      header: 'Failed',
      align: 'end',
      sortValue: row => row.failed,
      render: row => String(row.failed),
    },
    {
      key: 'onTime',
      header: 'On-time rate',
      align: 'end',
      sortValue: row => Number.parseFloat(row.onTimeRate),
      render: row => row.onTimeRate,
    },
    {
      key: 'failedRate',
      header: 'Failed rate',
      align: 'end',
      sortValue: row => Number.parseFloat(row.failedRate),
      render: row => row.failedRate,
    },
  ];

  return (
    <div className={styles.page}>
      <header className={styles.intro}>
        <Heading level={1}>Performance</Heading>
        <Text as="p" tone="muted">
          {`The working week to ${figures.today}. On-time counts a drop completed at or before its planned time with no exception raised on the way to it.`}
        </Text>
      </header>

      <KpiRow
        label={`Service performance on ${figures.today}`}
        headingLevel={2}
        items={[
          {
            label: 'On-time rate',
            value: figures.onTimeRate,
            unit: `${figures.onTime} of ${figures.attempts} attempts`,
            icon: 'tick',
          },
          {
            label: 'Failed-delivery rate',
            value: figures.failedRate,
            unit: `${figures.failed} of ${figures.attempts} attempts`,
            icon: 'warning',
          },
          {
            label: 'Deliveries today',
            value: String(figures.delivered),
            unit: 'completed drops',
            icon: 'parcel',
          },
          {
            label: 'Active drivers',
            value: String(figures.activeDrivers),
            unit: `of ${figures.totalDrivers} on the books`,
            icon: 'van',
          },
        ]}
      />

      <div className={styles.charts}>
        <BarChart
          className={styles.chart}
          title="Deliveries by driver"
          description={`Completed drops for each driver on ${figures.today}.`}
          categoryLabel="Driver"
          valueLabel="Deliveries"
          headingLevel={2}
          data={byDriver}
        />

        <LineChart
          className={styles.chart}
          title="Bookings and exceptions this week"
          description="Orders taken each day against the exceptions raised on the same day."
          categoryLabel="Day"
          valueLabel="Count"
          headingLevel={2}
          series={series}
        />
      </div>

      <section className={styles.breakdowns} aria-labelledby="performance-breakdown">
        <Heading level={2} size="xl" id="performance-breakdown">
          Rates by driver and by run
        </Heading>
        <Text as="p" tone="muted">
          The same two rates as above, cut by who carried the work and by which run it was on.
          Only drivers and runs that attempted a delivery appear, because a row of zeroes says
          nothing.
        </Text>

        <DataTable
          caption="Performance by driver"
          columns={breakdownColumns('Driver')}
          rows={performanceByDriver(state)}
          getRowKey={row => row.id}
          defaultSort={{ key: 'attempts', direction: 'descending' }}
          emptyTitle="No deliveries have been attempted yet"
          emptyDescription="Rates appear here once a driver has settled a drop one way or the other."
        />

        <DataTable
          caption="Performance by run"
          columns={breakdownColumns('Run')}
          rows={performanceByRoute(state)}
          getRowKey={row => row.id}
          defaultSort={{ key: 'attempts', direction: 'descending' }}
          emptyTitle="No run has settled a delivery yet"
          emptyDescription="Rates appear here once a run has a delivery marked delivered or failed."
        />
      </section>

      <section className={styles.summary} aria-labelledby="performance-summary">
        <Heading level={2} size="xl" id="performance-summary">
          Where the work stands
        </Heading>
        <dl className={styles.pairs}>
          <DataPair term="Orders on the books">{`${state.orders.length} this week`}</DataPair>
          <DataPair term="Still moving">{`${figures.inFlight} collected or in transit`}</DataPair>
          <DataPair term="Attempted today">{`${figures.attempts} settled one way or the other`}</DataPair>
          <DataPair term="Runs under way">
            {`${figures.activeDrivers} of ${state.routes.length} planned`}
          </DataPair>
        </dl>
      </section>
    </div>
  );
}
