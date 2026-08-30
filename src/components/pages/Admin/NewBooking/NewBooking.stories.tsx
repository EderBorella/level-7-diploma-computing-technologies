import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouter } from 'react-router-dom';
import { StoreProvider } from '../../../../store/storeContext';
import { NewBooking } from './NewBooking';

const meta: Meta<typeof NewBooking> = {
  title: 'Pages/Admin/NewBooking',
  component: NewBooking,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The form a booking is taken on over the telephone. It is the same form the amend screen uses, so a booking is read back in exactly the shape it was taken. Traces UR-07 / SR-07.',
      },
    },
  },
  decorators: [
    Story => (
      <StoreProvider>
        <MemoryRouter initialEntries={['/admin/new']}>
          <Story />
        </MemoryRouter>
      </StoreProvider>
    ),
  ],
};
export default meta;
type Story = StoryObj<typeof NewBooking>;

export const Default: Story = {
  parameters: {
    docs: {
      description: {
        story: [
          '**Purpose.** Takes a delivery booking over the telephone and puts it straight onto the board with the status Booked, waiting for a driver.',
          '',
          '**Links to.** Booking Detail (the "Open this booking" action in the success message), Active deliveries (Cancel, and the breadcrumb).',
          '**Linked from.** Active Deliveries (the "Take a booking" action) and the "New booking" entry in the primary navigation.',
          '',
          '**Click path.** /admin → New booking → fill the form → Create booking. 2 clicks.',
        ].join('\n'),
      },
    },
  },
};
