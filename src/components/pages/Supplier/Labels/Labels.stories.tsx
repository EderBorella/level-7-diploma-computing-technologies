import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouter } from 'react-router-dom';
import { StoreProvider } from '../../../../store/storeContext';
import { Labels } from './Labels';

const meta: Meta<typeof Labels> = {
  title: 'Pages/Supplier/Labels',
  component: Labels,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          "Shipping label previews, one per parcel, each carrying its own unique reference. Only the signed-in account's parcels are drawn. Downloading is a mock control that produces no file, and the screen says so in three places rather than letting a viewer assume otherwise. Traces UR-02 / SR-02.",
      },
    },
  },
  decorators: [
    Story => (
      <StoreProvider>
        <MemoryRouter initialEntries={['/supplier/labels']}>
          <Story />
        </MemoryRouter>
      </StoreProvider>
    ),
  ],
};
export default meta;
type Story = StoryObj<typeof Labels>;

export const Default: Story = {
  parameters: {
    docs: {
      description: {
        story: [
          '**Purpose.** Shows the label that goes on each parcel before the van arrives, so a supplier can check the reference, the addresses and the contents line, and print a sheet of them. Every parcel gets its own reference, so two parcels from one collection are never confused on the van.',
          '',
          '**Links to.** Nowhere. This is the end of the supplier walkthrough; the primary navigation is how you leave it.',
          '**Linked from.** Consignments (the "Print labels" action beside the heading, and the "View labels" action on every row, which opens this screen narrowed to that consignment), Arrange a Collection (the "Print the labels for this collection" action on the confirmation), and the "Labels" entry in the primary navigation.',
          '',
          '**Click path.** /supplier → Print labels (1 click. Narrowed to a single consignment: /supplier → View labels on the row) 1 click.',
        ].join('\n'),
      },
    },
  },
};
