import type { Meta, StoryObj } from '@storybook/react-vite';
import { DonutChart } from './DonutChart';

const meta: Meta<typeof DonutChart> = {
  title: 'Organisms/DonutChart',
  component: DonutChart,
  decorators: [
    Story => (
      <div style={{ maxInlineSize: '44rem' }}>
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          'A donut chart drawn by hand in SVG. The key beside the ring gives every figure and its share in words, and the same numbers appear again as an off-screen table.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof DonutChart>;

export const ComplaintsByReason: Story = {
  args: {
    title: 'Complaints by reason',
    description: 'Every complaint logged in the last thirty days, grouped by cause.',
    categoryLabel: 'Reason',
    valueLabel: 'Complaints',
    totalLabel: 'complaints',
    data: [
      { label: 'Nobody in', value: 18 },
      { label: 'Cannot access', value: 11 },
      { label: 'Parcel damaged', value: 7 },
      { label: 'Address wrong', value: 5 },
      { label: 'Refused', value: 3 },
      { label: 'Vehicle problem', value: 2 },
    ],
  },
};

export const RepeatBookings: Story = {
  args: {
    title: 'Repeat bookings against new customers',
    categoryLabel: 'Customer type',
    valueLabel: 'Bookings',
    totalLabel: 'bookings',
    data: [
      { label: 'Repeat customers', value: 42 },
      { label: 'New customers', value: 18 },
    ],
  },
};

export const SingleSegment: Story = {
  args: {
    title: 'Deliveries by depot',
    categoryLabel: 'Depot',
    valueLabel: 'Deliveries',
    totalLabel: 'deliveries',
    data: [{ label: 'Reading depot', value: 60 }],
  },
};
