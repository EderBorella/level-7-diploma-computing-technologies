import type { Meta, StoryObj } from '@storybook/react-vite';
import { DataPair } from './DataPair';

const meta: Meta<typeof DataPair> = {
  title: 'Molecules/DataPair',
  component: DataPair,
  decorators: [
    Story => (
      <dl style={{ margin: 0 }}>
        <Story />
      </dl>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          'One labelled fact on a detail screen, a term and its value. It renders a real description list pair, so the label belongs to the value in the markup and not only on the screen. Always place it inside a `dl`.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof DataPair>;

export const Default: Story = {
  args: { term: 'Customer', children: 'Meridian Office Supplies' },
};

export const Monospaced: Story = {
  args: { term: 'Order reference', mono: true, children: 'FDL-2026-004821' },
};

export const Inline: Story = {
  args: { term: 'Due by', inline: true, children: '28/08/2026, 16:00' },
};

export const FullList: Story = {
  render: () => (
    <>
      <DataPair term="Order reference" mono>
        FDL-2026-004821
      </DataPair>
      <DataPair term="Customer">Meridian Office Supplies</DataPair>
      <DataPair term="Delivery address">
        14 Cranmer Road, Kingston upon Thames, KT2 6HZ
      </DataPair>
      <DataPair term="Postcode" mono>
        KT2 6HZ
      </DataPair>
      <DataPair term="Vehicle" mono>
        LV71 XKD
      </DataPair>
    </>
  ),
};
