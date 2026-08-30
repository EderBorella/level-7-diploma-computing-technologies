import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { StoreProvider } from '../../../../store/storeContext';
import { AssignDriver } from './AssignDriver';

/** A booked order from the seed, booked work deliberately has no driver. */
const ORDER_ID = 'ord-02';

const meta: Meta<typeof AssignDriver> = {
  title: 'Pages/Admin/AssignDriver',
  component: AssignDriver,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          "Choosing who takes a booking out. Hours already worked today are on every row against the nine hour daily driving limit, and a driver at the limit is flagged rather than hidden, the decision belongs to the planner. Traces UR-08 / SR-08.",
      },
    },
  },
  decorators: [
    Story => (
      <StoreProvider>
        <MemoryRouter initialEntries={[`/admin/assign/${ORDER_ID}`]}>
          <Routes>
            <Route path="/admin/assign/:id" element={<Story />} />
          </Routes>
        </MemoryRouter>
      </StoreProvider>
    ),
  ],
};
export default meta;
type Story = StoryObj<typeof AssignDriver>;

export const Default: Story = {
  parameters: {
    docs: {
      description: {
        story: [
          '**Purpose.** Puts a driver on one booking, showing the hours each driver has already worked today so the choice is never made blind.',
          '',
          '**Links to.** Booking Detail (the breadcrumb, and "Back to the booking" once a driver is assigned), Active deliveries (the breadcrumb).',
          '**Linked from.** Active Deliveries (the "Assign driver" action in each row) and Booking Detail (the "Assign driver" action beside the heading).',
          '',
          '**Click path.** /admin → Assign driver in the row → Assign beside a driver. 2 clicks, or 3 by way of the booking itself.',
        ].join('\n'),
      },
    },
  },
};
