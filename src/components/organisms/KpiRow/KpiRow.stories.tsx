import type { Meta, StoryObj } from '@storybook/react-vite';
import { KpiRow } from './KpiRow';

const meta: Meta<typeof KpiRow> = {
  title: 'Organisms/KpiRow',
  component: KpiRow,
  decorators: [
    Story => (
      <div style={{ maxInlineSize: '62rem' }}>
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          'The band of headline figures at the top of a dashboard. It is marked up as a list so the count is announced, and the cards wrap instead of squashing when the text is made bigger.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof KpiRow>;

export const ServiceToday: Story = {
  args: {
    label: 'Service performance today',
    items: [
      {
        label: 'On-time rate',
        value: '92.4',
        unit: '%',
        icon: 'clock',
        change: { direction: 'up', label: '1.8 points on last week' },
      },
      { label: 'Failed deliveries', value: '6', unit: 'of 57', icon: 'warning' },
      { label: 'Deliveries completed', value: '51', unit: 'of 57', icon: 'parcel' },
      { label: 'Drivers on the road', value: '10', unit: 'of 12', icon: 'van' },
    ],
  },
};

export const TwoFigures: Story = {
  args: {
    label: 'Consignments this week',
    items: [
      { label: 'Collections booked', value: '18', icon: 'parcel' },
      { label: 'Awaiting a pickup slot', value: '3', icon: 'clock' },
    ],
  },
};
