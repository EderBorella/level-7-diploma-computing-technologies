import type { Meta, StoryObj } from '@storybook/react-vite';
import { RouteBuilder } from './RouteBuilder';

const STOPS = [
  {
    orderId: 'ord-11',
    reference: 'FDL-2026-004831',
    address: { line1: '14 Kings Road', town: 'Reading', postcode: 'RG1 3AB' },
    eta: '09:10',
  },
  {
    orderId: 'ord-12',
    reference: 'FDL-2026-004832',
    address: { line1: '118 Basingstoke Road', town: 'Reading', postcode: 'RG2 0JH' },
    eta: '09:55',
  },
  {
    orderId: 'ord-13',
    reference: 'FDL-2026-004833',
    address: { line1: '7 Station Approach', town: 'Wokingham', postcode: 'RG40 2WD' },
    eta: '10:40',
  },
  {
    orderId: 'ord-14',
    reference: 'FDL-2026-004834',
    address: { line1: '52 Queens Walk', town: 'Bracknell', postcode: 'RG12 1BR' },
    eta: '11:25',
  },
];

const meta: Meta<typeof RouteBuilder> = {
  title: 'Organisms/RouteBuilder',
  component: RouteBuilder,
  decorators: [
    Story => (
      <div style={{ maxInlineSize: '52rem' }}>
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          'Puts the stops on a run in order. Reordering is done with Move up and Move down buttons, and there is no drag interaction at all, which is how WCAG 2.2 SC 2.5.7 is met here, by not offering a drag in the first place rather than by adding a keyboard alternative beside one.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof RouteBuilder>;

export const Default: Story = {
  args: { routeReference: 'RUN-2026-08-28-03', stops: STOPS },
};

export const WithSave: Story = {
  args: {
    routeReference: 'RUN-2026-08-28-03',
    stops: STOPS,
    onSave: () => {},
  },
};

export const SingleStop: Story = {
  args: { routeReference: 'RUN-2026-08-28-11', stops: [STOPS[0]] },
};

export const NoStopsYet: Story = {
  args: { routeReference: 'RUN-2026-08-28-12', stops: [] },
};
