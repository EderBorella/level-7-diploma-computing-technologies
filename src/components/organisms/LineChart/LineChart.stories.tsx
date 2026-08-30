import type { Meta, StoryObj } from '@storybook/react-vite';
import { LineChart } from './LineChart';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
const build = (values: number[]) =>
  values.map((value, index) => ({ label: DAYS[index], value }));

const meta: Meta<typeof LineChart> = {
  title: 'Organisms/LineChart',
  component: LineChart,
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
          'A line chart drawn by hand in SVG. Each line has its own dash pattern and marker shape as well as its own colour, and the same readings are repeated as an off-screen table.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof LineChart>;

export const DeliveriesThisWeek: Story = {
  args: {
    title: 'Deliveries over the week',
    description: 'Drops completed each day, Monday to Friday.',
    categoryLabel: 'Day',
    valueLabel: 'Deliveries',
    series: [{ name: 'Completed', points: build([46, 52, 49, 58, 57]) }],
  },
};

export const CompletedAgainstFailed: Story = {
  args: {
    title: 'Completed against failed deliveries',
    description: 'How the week went, with failures shown against completions.',
    categoryLabel: 'Day',
    valueLabel: 'Deliveries',
    series: [
      { name: 'Completed', points: build([46, 52, 49, 58, 57]) },
      { name: 'Failed', points: build([4, 3, 6, 2, 6]) },
      { name: 'Reorganised', points: build([2, 5, 3, 4, 1]) },
    ],
  },
};
