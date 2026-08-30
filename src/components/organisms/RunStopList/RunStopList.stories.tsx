import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouter } from 'react-router-dom';
import { buildSeed } from '../../../data/seed';
import { RunStopList } from './RunStopList';

const { routes, orders } = buildSeed();
const started = routes[0];
const notStarted = routes[5];

const meta: Meta<typeof RunStopList> = {
  title: 'Organisms/RunStopList',
  component: RunStopList,
  decorators: [
    Story => (
      <MemoryRouter>
        <div style={{ maxInlineSize: '24.5rem' }}>
          <Story />
        </div>
      </MemoryRouter>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          'The driver run sheet, in the order it is to be driven. It is an ordered list, so the sequence is real rather than only drawn on the cards, and every stop is one large tap target sized for use at the kerbside.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof RunStopList>;

export const PartWayThrough: Story = {
  args: { route: started, orders },
};

export const NotStartedYet: Story = {
  args: { route: notStarted, orders },
};

export const NoStopsPlanned: Story = {
  args: { route: { ...notStarted, stops: [] }, orders },
};
