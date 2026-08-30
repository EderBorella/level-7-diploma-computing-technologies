import { useState, type ReactNode } from 'react';
import { Button, Icon, Text, VisuallyHidden } from '../../atoms';
import { EmptyState } from '../../molecules';
import styles from './DataTable.module.css';

export type DataTableSortDirection = 'ascending' | 'descending';
export type DataTableSort = { key: string; direction: DataTableSortDirection };

export type DataTableColumn<Row> = {
  /** Stable identifier for the column. */
  key: string;
  /** The visible column heading. */
  header: string;
  /** Draws the cell. Defaults to nothing, so give every column one. */
  render: (row: Row) => ReactNode;
  /** What the column sorts on. Omit it and the column cannot be sorted. */
  sortValue?: (row: Row) => string | number;
  /** Right-align figures, so digits line up. */
  align?: 'start' | 'end';
  /**
   * Marks the column that names the row. Exactly one column should, and it is
   * rendered as `th scope="row"` so every other cell is announced against it.
   */
  rowHeader?: boolean;
};

export type DataTableProps<Row> = {
  /** Says what the table lists. Always visible, and never optional. */
  caption: string;
  /**
   * Controls that act on this table, a search box, a status filter.
   *
   * They belong inside the table's own card, above the rows they narrow,
   * rather than floating somewhere else on the page: a planner filtering
   * sixty rows should not have to look away from the thing that is changing.
   * Outside the horizontal scroll container, so a wide table never drags its
   * own filters sideways.
   */
  toolbar?: ReactNode;
  columns: DataTableColumn<Row>[];
  rows: Row[];
  getRowKey: (row: Row) => string;
  /** Controlled sort. Leave unset to let the table look after itself. */
  sort?: DataTableSort;
  onSortChange?: (sort: DataTableSort) => void;
  defaultSort?: DataTableSort;
  emptyTitle?: string;
  emptyDescription?: string;
  className?: string;
};

function compare(a: string | number, b: string | number): number {
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return String(a).localeCompare(String(b), 'en-GB', { numeric: true });
}

/**
 * A real `table` with a real `caption` and `scope`-d headers, sortable by any
 * column that says how it sorts. Nothing here is a `div` wearing a table's
 * clothes: the relationship between a cell and its headings is in the markup,
 * which is what lets a screen reader read a row out sensibly.
 */
export function DataTable<Row>({
  caption,
  toolbar,
  columns,
  rows,
  getRowKey,
  sort,
  onSortChange,
  defaultSort,
  emptyTitle = 'Nothing to show',
  emptyDescription = 'Nothing matches the filters in use. Widen them and the rows will come back.',
  className,
}: DataTableProps<Row>) {
  const [internal, setInternal] = useState<DataTableSort | undefined>(defaultSort);
  const active = sort ?? internal;

  const change = (next: DataTableSort) => {
    if (sort === undefined) setInternal(next);
    onSortChange?.(next);
  };

  const toggle = (key: string) => {
    const direction: DataTableSortDirection =
      active?.key === key && active.direction === 'ascending' ? 'descending' : 'ascending';
    change({ key, direction });
  };

  const sorter = columns.find(column => column.key === active?.key)?.sortValue;
  const ordered =
    active && sorter
      ? rows
          .slice()
          .sort(
            (a, b) =>
              compare(sorter(a), sorter(b)) * (active.direction === 'ascending' ? 1 : -1),
          )
      : rows;

  return (
    <div className={[styles.card, className].filter(Boolean).join(' ')}>
      {toolbar ? <div className={styles.toolbar}>{toolbar}</div> : null}

      <div className={styles.wrapper}>
      <table className={styles.table}>
        <caption className={styles.caption}>{caption}</caption>
        <thead>
          <tr>
            {columns.map(column => {
              const sorted = active?.key === column.key ? active.direction : undefined;
              return (
                <th
                  key={column.key}
                  scope="col"
                  aria-sort={column.sortValue ? (sorted ?? 'none') : undefined}
                  className={column.align === 'end' ? styles.end : undefined}
                >
                  {column.sortValue ? (
                    <Button
                      variant="quiet"
                      className={styles.sortButton}
                      onClick={() => toggle(column.key)}
                    >
                      {column.header}
                      <Icon
                        name="chevron-right"
                        size="sm"
                        className={[
                          styles.sortIcon,
                          sorted === 'ascending' ? styles.ascending : undefined,
                          sorted === 'descending' ? styles.descending : undefined,
                        ]
                          .filter(Boolean)
                          .join(' ')}
                      />
                      <VisuallyHidden>
                        {sorted === 'ascending'
                          ? ', sorted A to Z. Activate to sort Z to A.'
                          : sorted === 'descending'
                            ? ', sorted Z to A. Activate to sort A to Z.'
                            : ', not sorted. Activate to sort A to Z.'}
                      </VisuallyHidden>
                    </Button>
                  ) : (
                    <span className={styles.plainHeader}>{column.header}</span>
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {ordered.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className={styles.emptyCell}>
                <EmptyState title={emptyTitle} description={emptyDescription} />
              </td>
            </tr>
          ) : (
            ordered.map(row => (
              <tr key={getRowKey(row)}>
                {columns.map(column =>
                  column.rowHeader ? (
                    <th
                      key={column.key}
                      scope="row"
                      className={column.align === 'end' ? styles.end : undefined}
                    >
                      {column.render(row)}
                    </th>
                  ) : (
                    <td
                      key={column.key}
                      className={column.align === 'end' ? styles.end : undefined}
                    >
                      {column.render(row)}
                    </td>
                  ),
                )}
              </tr>
            ))
          )}
        </tbody>
      </table>
      </div>

      <Text as="p" size="sm" tone="muted" className={styles.count}>
        {ordered.length === 1 ? '1 row' : `${ordered.length} rows`}
      </Text>
    </div>
  );
}
