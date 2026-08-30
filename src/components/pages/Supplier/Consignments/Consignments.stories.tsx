import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouter } from 'react-router-dom';
import { StoreProvider } from '../../../../store/storeContext';
import { Consignments } from './Consignments';

const meta: Meta<typeof Consignments> = {
  title: 'Pages/Supplier/Consignments',
  component: Consignments,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          "The supplier landing screen. Every consignment the signed-in account has handed over, with live status, filtered by status and by a free text search. The list is gathered by the account's own supplier id, so no other supplier's work reaches the screen. Traces UR-03 / SR-03, and demonstrates SR-18.",
      },
    },
  },
  decorators: [
    Story => (
      <StoreProvider>
        <MemoryRouter initialEntries={['/supplier']}>
          <Story />
        </MemoryRouter>
      </StoreProvider>
    ),
  ],
};
export default meta;
type Story = StoryObj<typeof Consignments>;

export const Default: Story = {
  parameters: {
    docs: {
      description: {
        story: [
          "**Purpose.** Shows a supplier every consignment raised under their own account and where each one has got to, and gives them the two things they reach for from here: arranging the next collection, and printing the labels for a consignment.",
          '',
          '**Links to.** Arrange a Collection (the "Arrange a collection" action beside the heading), Labels (the "Print labels" action beside the heading, and the "View labels" action on every row, which opens Labels already narrowed to that consignment).',
          '**Linked from.** Sign-in as Supplier, and the "Consignments" entry in the primary navigation. This is the Supplier landing screen.',
          '',
          '**Click path.** Landing screen, 0 clicks from /supplier.',
        ].join('\n'),
      },
    },
  },
};
