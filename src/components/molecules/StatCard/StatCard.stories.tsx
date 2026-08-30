import type { Meta, StoryObj } from '@storybook/react-vite';
import { StatCard } from './StatCard';

const meta: Meta<typeof StatCard> = {
  title: 'Molecules/StatCard',
  component: StatCard,
  parameters: {
    docs: {
      description: {
        component:
          'One headline figure for the management dashboard. The movement since last week is spelled out in words as well as shown with a glyph, so it still reads on a greyscale printout.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof StatCard>;

export const Default: Story = {
  args: { label: 'Deliveries completed today', value: '318', icon: 'tick' },
};

export const WithUnit: Story = {
  args: {
    label: 'Deliveries completed today',
    value: '318',
    unit: 'of 412 booked',
    icon: 'parcel',
  },
};

export const Improving: Story = {
  args: {
    label: 'On-time deliveries',
    value: '94%',
    icon: 'clock',
    change: { direction: 'up', label: '3 points on last week' },
  },
};

export const Worsening: Story = {
  args: {
    label: 'Failed deliveries',
    value: '11',
    icon: 'cross',
    change: { direction: 'down', label: '4 fewer than last week' },
  },
};

export const Steady: Story = {
  args: {
    label: 'Active drivers',
    value: '24',
    icon: 'users',
    change: { direction: 'steady', label: 'unchanged on last week' },
  },
};

export const Grid: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--s-4)', gridTemplateColumns: 'repeat(3, 1fr)' }}>
      <StatCard label="Orders booked" value="412" icon="parcel" />
      <StatCard
        label="On-time deliveries"
        value="94%"
        icon="clock"
        change={{ direction: 'up', label: '3 points on last week' }}
      />
      <StatCard
        label="Open exceptions"
        value="7"
        icon="alert"
        change={{ direction: 'down', label: '2 fewer than yesterday' }}
      />
    </div>
  ),
};
