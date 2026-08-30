import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouter } from 'react-router-dom';
import { StoreProvider } from '../../../../store/storeContext';
import { BookDelivery } from './BookDelivery';

const meta: Meta<typeof BookDelivery> = {
  title: 'Pages/Customer/BookDelivery',
  component: BookDelivery,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'A customer booking their own delivery on the same form the depot takes a telephone booking on, so both arrive holding the same facts. The account is fixed to the signed-in customer and the delivery address is seeded from the account record. Traces UR-11 / SR-11.',
      },
    },
  },
  decorators: [
    Story => (
      <StoreProvider>
        <MemoryRouter initialEntries={['/customer/book']}>
          <Story />
        </MemoryRouter>
      </StoreProvider>
    ),
  ],
};
export default meta;
type Story = StoryObj<typeof BookDelivery>;

export const Default: Story = {
  parameters: {
    docs: {
      description: {
        story: [
          '**Purpose.** Lets a customer book a collection and a delivery themselves, capturing both addresses, the number of parcels, what is being sent and the date it is wanted, and puts it on the board as Booked.',
          '',
          '**Links to.** Track Delivery (the breadcrumb, Cancel, and the "Track this delivery" action once the booking is taken).',
          '**Linked from.** Track Delivery and History (the "Book a delivery" action beside the heading on each), and the "Book a delivery" entry in the primary navigation.',
          '',
          '**Click path.** /customer → Book a delivery → Book this delivery. 2 clicks to place a booking.',
        ].join('\n'),
      },
    },
  },
};
