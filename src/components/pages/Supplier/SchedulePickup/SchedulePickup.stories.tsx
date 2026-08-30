import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouter } from 'react-router-dom';
import { StoreProvider } from '../../../../store/storeContext';
import { SchedulePickup } from './SchedulePickup';

const meta: Meta<typeof SchedulePickup> = {
  title: 'Pages/Supplier/SchedulePickup',
  component: SchedulePickup,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          "A supplier booking a bulk parcel collection. The collection address is the account's own and is shown rather than asked for; submitting puts a consignment on the board with the status Booked, raised against this supplier alone. Traces UR-01 / SR-01.",
      },
    },
  },
  decorators: [
    Story => (
      <StoreProvider>
        <MemoryRouter initialEntries={['/supplier/pickup']}>
          <Story />
        </MemoryRouter>
      </StoreProvider>
    ),
  ],
};
export default meta;
type Story = StoryObj<typeof SchedulePickup>;

export const Default: Story = {
  parameters: {
    docs: {
      description: {
        story: [
          '**Purpose.** Lets a supplier organise a bulk collection from their own premises (when the goods will be ready, how much is coming, and what handling the driver needs on site) and puts the request on the planner’s board straight away.',
          '',
          '**Links to.** Consignments (the breadcrumb, the Cancel button, and the "Back to your consignments" action on the confirmation), Labels (the "Print the labels for this collection" action on the confirmation).',
          '**Linked from.** Consignments (the "Arrange a collection" action beside the heading), and the "Arrange a collection" entry in the primary navigation.',
          '',
          '**Click path.** /supplier → Arrange a collection → fill the form → Submit pickup request, 2 clicks.',
        ].join('\n'),
      },
    },
  },
};
