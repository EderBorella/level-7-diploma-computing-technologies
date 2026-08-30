import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouter } from 'react-router-dom';
import { StoreProvider } from '../../../../store/storeContext';
import { TrackDelivery } from './TrackDelivery';

const meta: Meta<typeof TrackDelivery> = {
  title: 'Pages/Customer/TrackDelivery',
  component: TrackDelivery,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          "The customer landing screen. One delivery's progress through booked, collected, on its way and delivered, the time it is expected, and the part of town it is coming to. Everything shown belongs to the signed-in account and nothing else does. Traces UR-12 / SR-03.",
      },
    },
  },
  decorators: [
    Story => (
      <StoreProvider>
        <MemoryRouter initialEntries={['/customer']}>
          <Story />
        </MemoryRouter>
      </StoreProvider>
    ),
  ],
};
export default meta;
type Story = StoryObj<typeof TrackDelivery>;

export const Default: Story = {
  parameters: {
    docs: {
      description: {
        story: [
          '**Purpose.** Answers the only question a recipient has (where is my delivery, and when will it arrive) with a status timeline, the expected time, and a map of the delivery point. The driver is identified by first name and vehicle registration alone, which is enough to recognise the van without handing an employee’s contact details to a member of the public.',
          '',
          '**Links to.** Report Issue (the "Report a problem with …" action), Book Delivery (the "Book a delivery" action beside the heading), History (the "Previous deliveries" link). The other deliveries on the account each link back to this screen with that delivery tracked instead.',
          '**Linked from.** Sign-in as Customer, the "Track a delivery" entry in the primary navigation, the reference in each History row, and the "Track this delivery" action on Book Delivery. This is the Customer landing screen.',
          '',
          '**Click path.** Landing screen, 0 clicks.',
        ].join('\n'),
      },
    },
  },
};
