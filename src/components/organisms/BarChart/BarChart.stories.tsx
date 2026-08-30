import type { Meta, StoryObj } from '@storybook/react-vite';
import { BarChart } from './BarChart';

const meta: Meta<typeof BarChart> = {
  title: 'Organisms/BarChart',
  component: BarChart,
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
          'A bar chart drawn by hand in SVG, with no charting library behind it. The picture and the off-screen table carry exactly the same figures, so the chart can be read by eye or by screen reader.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof BarChart>;

export const DeliveriesByDriver: Story = {
  args: {
    title: 'Deliveries by driver',
    description: 'Completed drops for each driver on Friday 28 August 2026.',
    categoryLabel: 'Driver',
    valueLabel: 'Deliveries',
    data: [
      { label: 'Aisha', value: 9 },
      { label: 'Callum', value: 7 },
      { label: 'Priya', value: 6 },
      { label: 'Gareth', value: 5 },
      { label: 'Nia', value: 4 },
      { label: 'Tomasz', value: 4 },
    ],
  },
};

export const LongCategoryNames: Story = {
  args: {
    title: 'Deliveries by town',
    description: 'Drops completed in each town this week.',
    categoryLabel: 'Town',
    valueLabel: 'Deliveries',
    data: [
      { label: 'Reading', value: 22 },
      { label: 'Bracknell', value: 14 },
      { label: 'Maidenhead', value: 11 },
      { label: 'High Wycombe', value: 8 },
      { label: 'Basingstoke', value: 6 },
    ],
  },
};

export const SingleBar: Story = {
  args: {
    title: 'Failed deliveries',
    categoryLabel: 'Day',
    valueLabel: 'Failures',
    data: [{ label: 'Friday', value: 6 }],
  },
};

/**
 * The tallest bar sits exactly on the axis maximum, which is where the value
 * label used to be drawn outside the viewBox and lost. The plot carries
 * headroom above the maximum so the figure stays inside the picture.
 */
export const PeakOnTheAxisMaximum: Story = {
  args: {
    title: 'Exceptions by reason',
    description: 'Reasons recorded against a failed or delayed drop this week.',
    categoryLabel: 'Reason',
    valueLabel: 'Exceptions',
    data: [
      { label: 'Absent', value: 5 },
      { label: 'Access', value: 3 },
      { label: 'Refused', value: 2 },
      { label: 'Damaged', value: 1 },
    ],
  },
};
