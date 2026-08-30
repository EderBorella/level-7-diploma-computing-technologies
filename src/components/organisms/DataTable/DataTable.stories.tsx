import type { Meta, StoryObj } from '@storybook/react-vite';
import { StatusPill, Text } from '../../atoms';
import { DataTable } from './DataTable';
import type { DataTableColumn } from './DataTable';
import type { OrderStatus } from '../../../types/domain';

type Row = {
  id: string;
  reference: string;
  customer: string;
  town: string;
  status: OrderStatus;
  parcels: number;
};

const ROWS: Row[] = [
  { id: '1', reference: 'FDL-2026-004821', customer: 'Thameside Interiors Ltd', town: 'Reading', status: 'delivered', parcels: 2 },
  { id: '2', reference: 'FDL-2026-004822', customer: 'Kennet Valley Pharmacy', town: 'Newbury', status: 'in-transit', parcels: 1 },
  { id: '3', reference: 'FDL-2026-004823', customer: 'Bracknell Dental Centre', town: 'Bracknell', status: 'booked', parcels: 3 },
  { id: '4', reference: 'FDL-2026-004824', customer: 'Windsor Fine Foods', town: 'Windsor', status: 'failed', parcels: 1 },
  { id: '5', reference: 'FDL-2026-004825', customer: 'Loddon Print Works', town: 'Wokingham', status: 'collected', parcels: 2 },
];

const COLUMNS: DataTableColumn<Row>[] = [
  {
    key: 'reference',
    header: 'Reference',
    rowHeader: true,
    sortValue: row => row.reference,
    render: row => (
      <Text as="span" mono weight="medium">
        {row.reference}
      </Text>
    ),
  },
  {
    key: 'customer',
    header: 'Customer',
    sortValue: row => row.customer,
    render: row => row.customer,
  },
  { key: 'town', header: 'Town', sortValue: row => row.town, render: row => row.town },
  {
    key: 'parcels',
    header: 'Parcels',
    align: 'end',
    sortValue: row => row.parcels,
    render: row => row.parcels,
  },
  { key: 'status', header: 'Status', render: row => <StatusPill status={row.status} /> },
];

const meta: Meta<typeof DataTable<Row>> = {
  title: 'Organisms/DataTable',
  component: DataTable,
  decorators: [
    Story => (
      <div style={{ maxInlineSize: '58rem' }}>
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          'The list screen workhorse. It is a real table with a real caption and proper column and row headings, so a screen reader can read a row out in full. Columns that say how they sort get a sort button and report their state with aria-sort.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof DataTable<Row>>;

export const Default: Story = {
  args: {
    caption: 'Active deliveries, Friday 28 August 2026',
    columns: COLUMNS,
    rows: ROWS,
    getRowKey: row => row.id,
  },
};

export const SortedByCustomer: Story = {
  args: {
    caption: 'Active deliveries, sorted by customer',
    columns: COLUMNS,
    rows: ROWS,
    getRowKey: row => row.id,
    defaultSort: { key: 'customer', direction: 'ascending' },
  },
};

export const NothingToShow: Story = {
  args: {
    caption: 'Active deliveries matching your filters',
    columns: COLUMNS,
    rows: [],
    getRowKey: row => row.id,
    emptyTitle: 'No deliveries match those filters',
    emptyDescription: 'Try widening the status filter, or clear the search box.',
  },
};
