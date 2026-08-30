import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouter } from 'react-router-dom';
import { StoreProvider } from '../../../../store/storeContext';
import { History } from './History';

const meta: Meta<typeof History> = {
  title: 'Pages/Customer/History',
  component: History,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Every booking made on the signed-in account, newest first, with how each one ended and whether proof of delivery was recorded against it. The count above the table names both figures (the account’s bookings and the total on the board) so the scoping is visible rather than merely claimed. Traces UR-13 / SR-12.',
      },
    },
  },
  decorators: [
    Story => (
      <StoreProvider>
        <MemoryRouter initialEntries={['/customer/history']}>
          <Story />
        </MemoryRouter>
      </StoreProvider>
    ),
  ],
};
export default meta;
type Story = StoryObj<typeof History>;

export const Default: Story = {
  parameters: {
    docs: {
      description: {
        story: [
          '**Purpose.** Gives a customer the record of what they have booked and what became of it (delivered, not delivered, or still on its way) sortable by any column and filtered by outcome.',
          '',
          '**Links to.** Track Delivery (the reference in each row), Report Issue (the "Report a problem" action on each row), Book Delivery (the action beside the heading).',
          '**Linked from.** Track Delivery (the "Previous deliveries" link) and the "Previous deliveries" entry in the primary navigation.',
          '',
          '**Click path.** /customer → Previous deliveries. 1 click.',
        ].join('\n'),
      },
    },
  },
};
