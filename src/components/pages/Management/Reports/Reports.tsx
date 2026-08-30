import { useState } from 'react';
import { Button, Heading, Text, VisuallyHidden } from '../../../atoms';
import { Alert } from '../../../molecules';
import { DataTable } from '../../../organisms';
import type { DataTableColumn } from '../../../organisms';
import { useStore } from '../../../../store/storeContext';
import { reportRows, type ReportRow } from '../analytics';
import styles from './Reports.module.css';

/**
 * Reports (UR-06 / SR-06).
 *
 * The exports management would expect to pull, each one sized from the data
 * actually behind it, so the row counts move with the store rather than being
 * written down.
 *
 * Downloading is deliberately inert. This is a prototype for reviewing the
 * interface, not a reporting engine, and pretending otherwise would mislead
 * whoever is looking at it, so the notice above the table says so, every
 * button repeats it, and pressing one confirms in words that no file was
 * produced.
 */
export function Reports() {
  const { state } = useStore();
  const [requested, setRequested] = useState<ReportRow | null>(null);

  const rows = reportRows(state);

  const columns: DataTableColumn<ReportRow>[] = [
    {
      key: 'name',
      header: 'Report',
      rowHeader: true,
      render: row => row.name,
      sortValue: row => row.name,
    },
    {
      key: 'covers',
      header: 'What it covers',
      render: row => row.covers,
    },
    {
      key: 'period',
      header: 'Period',
      render: row => row.period,
      sortValue: row => row.period,
    },
    {
      key: 'rows',
      header: 'Rows',
      align: 'end',
      render: row => String(row.rows),
      sortValue: row => row.rows,
    },
    {
      key: 'download',
      header: 'Export',
      render: row => (
        <Button
          variant="secondary"
          icon="download"
          className={styles.download}
          onClick={() => setRequested(row)}
        >
          Download CSV
          <VisuallyHidden>{`for ${row.name}. Prototype control, no file is produced.`}</VisuallyHidden>
        </Button>
      ),
    },
  ];

  return (
    <div className={styles.page}>
      <header className={styles.intro}>
        <Heading level={1}>Reports</Heading>
        <Text as="p" tone="muted">
          The exports available to management, each one sized from the records behind it.
        </Text>
      </header>

      <Alert tone="info" title="Prototype control: downloading does nothing" headingLevel={2}>
        <Text as="p">
          Every Download CSV button on this screen is a mock-up. Nothing is generated and
          no file reaches your machine. The row counts are real: they are counted from the
          demonstration data the rest of the prototype uses.
        </Text>
      </Alert>

      <section className={styles.tableCard} aria-labelledby="reports-available">
        <Heading level={2} size="xl" id="reports-available">
          Available reports
        </Heading>
        <DataTable
          caption="Every report, what it covers and how many rows it would carry"
          columns={columns}
          rows={rows}
          getRowKey={row => row.id}
        />
      </section>

      {requested ? (
        <Alert
          tone="info"
          title={`No file was produced for "${requested.name}"`}
          headingLevel={2}
          onDismiss={() => setRequested(null)}
        >
          <Text as="p">
            {`In the finished system this would export ${requested.rows} rows covering ${requested.period}. In the prototype the button is here to show where the control sits, and nothing more.`}
          </Text>
        </Alert>
      ) : null}
    </div>
  );
}
