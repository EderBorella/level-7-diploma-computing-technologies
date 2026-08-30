import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { StoreProvider } from '../../../../store/storeContext';
import { BookingDetail } from './BookingDetail';

/** A booked order from the seed, so the screen has real facts to show. */
const ORDER_ID = 'ord-02';

const meta: Meta<typeof BookingDetail> = {
  title: 'Pages/Admin/BookingDetail',
  component: BookingDetail,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Everything held against one booking, and the way to amend it. The screen reads first and edits second: the facts are a description list, and Amend swaps the panel for the form the booking was taken on. Traces UR-07 / SR-07.',
      },
    },
  },
  decorators: [
    Story => (
      <StoreProvider>
        <MemoryRouter initialEntries={[`/admin/order/${ORDER_ID}`]}>
          <Routes>
            <Route path="/admin/order/:id" element={<Story />} />
          </Routes>
        </MemoryRouter>
      </StoreProvider>
    ),
  ],
};
export default meta;
type Story = StoryObj<typeof BookingDetail>;

export const Default: Story = {
  parameters: {
    docs: {
      description: {
        story: [
          '**Purpose.** Shows everything held against one booking (customer, addresses, parcels, run and driver) and lets an administrator amend it or move its status on.',
          '',
          '**Links to.** Assign Driver (the "Assign driver" action beside the heading), Active deliveries (the breadcrumb). Amend opens the booking form in place.',
          '**Linked from.** Active Deliveries (the reference in each row), New Booking (the "Open this booking" action), Assign Driver (the breadcrumb and "Back to the booking").',
          '',
          '**Click path.** /admin → the reference in a row → Amend → Save changes. 3 clicks to amend an address.',
        ].join('\n'),
      },
    },
  },
};
