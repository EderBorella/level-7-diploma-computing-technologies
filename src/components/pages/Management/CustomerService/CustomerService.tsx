import { useState } from 'react';
import { Heading, Select, Text } from '../../../atoms';
import { DataTable, DonutChart, KpiRow } from '../../../organisms';
import type { DataTableColumn } from '../../../organisms';
import { useStore } from '../../../../store/storeContext';
import {
  PERIODS,
  serviceFigures,
  type PeriodId,
  type ServiceCustomerRow,
} from '../analytics';
import styles from './CustomerService.module.css';

/**
 * Customer service (UR-05 / SR-05).
 *
 * Complaints and repeat business over a period the reader chooses. A
 * complaint is an exception raised against an order, whoever logged it, the
 * customer felt it, and a repeat booking is one placed by a customer who
 * booked with us more than once in the same window.
 *
 * Changing the period recounts everything on the screen, including the donut
 * and the table beneath it. No figure here is written down by hand.
 */
export function CustomerService() {
  const { state } = useStore();
  const [periodId, setPeriodId] = useState<PeriodId>('week');

  const figures = serviceFigures(state, periodId);

  const columns: DataTableColumn<ServiceCustomerRow>[] = [
    {
      key: 'name',
      header: 'Customer',
      rowHeader: true,
      render: row => row.name,
      sortValue: row => row.name,
    },
    {
      key: 'bookings',
      header: 'Bookings',
      align: 'end',
      render: row => String(row.bookings),
      sortValue: row => row.bookings,
    },
    {
      key: 'complaints',
      header: 'Complaints',
      align: 'end',
      render: row => String(row.complaints),
      sortValue: row => row.complaints,
    },
    {
      key: 'repeat',
      header: 'Repeat customer',
      render: row => (row.repeat ? 'Yes' : 'No'),
      sortValue: row => (row.repeat ? 'Yes' : 'No'),
    },
  ];

  return (
    <div className={styles.page}>
      <header className={styles.intro}>
        <Heading level={1}>Customer service</Heading>
        <Text as="p" tone="muted">
          What customers complained about, and how many of them came back and booked
          again inside the same period.
        </Text>
      </header>

      <div className={styles.controls}>
        <Select
          id="service-period"
          label="Period"
          hint="Every figure on this screen is recounted for the period chosen."
          value={periodId}
          options={PERIODS.map(period => ({ value: period.id, label: period.label }))}
          onChange={event => setPeriodId(event.target.value as PeriodId)}
        />
      </div>

      <KpiRow
        label={`Customer service over ${figures.period.blurb}`}
        headingLevel={2}
        items={[
          {
            label: 'Complaints logged',
            value: String(figures.complaintCount),
            unit: `${figures.affectedCustomers} customers affected`,
            icon: 'phone',
          },
          {
            label: 'Complaints settled',
            value: figures.resolvedRate,
            unit: `${figures.resolvedCount} of ${figures.complaintCount}`,
            icon: 'tick',
          },
          {
            label: 'Customers who came back',
            value: figures.repeatRate,
            unit: `${figures.repeatCustomers} of ${figures.bookingCustomers} booked again`,
            icon: 'parcel',
          },
          {
            label: 'Bookings taken',
            value: String(figures.bookings),
            unit: `${figures.repeatBookings} of them repeat business`,
            icon: 'chart',
          },
        ]}
      />

      <div className={styles.split}>
        <DonutChart
          className={styles.donut}
          title="Complaints by reason"
          description={`Every complaint logged over ${figures.period.blurb}.`}
          categoryLabel="Reason"
          valueLabel="Complaints"
          totalLabel="complaints"
          headingLevel={2}
          data={figures.byReason}
        />

        <section className={styles.tableCard} aria-labelledby="service-customers">
          <Heading level={2} size="xl" id="service-customers">
            Customers in the period
          </Heading>
          <Text as="p" size="sm" tone="muted">
            Sorted with the most complained-about first. Sort any column to reorganise it.
          </Text>
          <DataTable
            caption="Bookings and complaints by customer"
            columns={columns}
            rows={figures.rows}
            getRowKey={row => row.customerId}
            emptyTitle="No customer activity"
            emptyDescription="Nothing was booked and nothing was complained about in this period. Widen it and the rows will come back."
          />
        </section>
      </div>
    </div>
  );
}
