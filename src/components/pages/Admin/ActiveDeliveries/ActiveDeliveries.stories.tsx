import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouter } from 'react-router-dom';
import { StoreProvider } from '../../../../store/storeContext';
import { ActiveDeliveries } from './ActiveDeliveries';

const meta: Meta<typeof ActiveDeliveries> = {
  title: 'Pages/Admin/ActiveDeliveries',
  component: ActiveDeliveries,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The administrator landing screen. Every delivery on the board in one real table, filtered by status and by a free text search, with the delivery zone alongside it. Traces UR-10 / SR-10.',
      },
    },
  },
  decorators: [
    Story => (
      <StoreProvider>
        <MemoryRouter initialEntries={['/admin']}>
          <Story />
        </MemoryRouter>
      </StoreProvider>
    ),
  ],
};
export default meta;
type Story = StoryObj<typeof ActiveDeliveries>;

export const Default: Story = {
  parameters: {
    docs: {
      description: {
        story: [
          '**Purpose.** Lists every active delivery with its status, driver and due time, and gives the planner the two things they reach for from the board: opening a booking, and putting a driver on one.',
          '',
          '**Links to.** Booking Detail (the reference in each row), Assign Driver (the row action), New Booking (the "Take a booking" action beside the heading).',
          '**Linked from.** Sign-in as Administrator, and the "Active deliveries" entry in the primary navigation. This is the Administrator landing screen.',
          '',
          '**Click path.** Landing screen, 0 clicks.',
        ].join('\n'),
      },
    },
  },
};
