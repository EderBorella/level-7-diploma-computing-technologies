import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouter } from 'react-router-dom';
import type { Address } from '../../../types/domain';
import { StopCard } from './StopCard';

const address: Address = {
  line1: '14 Cranmer Road',
  town: 'Kingston upon Thames',
  postcode: 'KT2 6HZ',
};

const meta: Meta<typeof StopCard> = {
  title: 'Molecules/StopCard',
  component: StopCard,
  decorators: [
    Story => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          'One stop on a driver round. The whole card is the tap target and it is deliberately oversized, because it gets pressed at the kerbside, one-handed, often in the rain. Finished stops stay in the list, marked done rather than removed.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof StopCard>;

export const Next: Story = {
  args: {
    stop: { orderId: 'ord-4821', sequence: 6, eta: '14:20', completed: false },
    address,
    reference: 'FDL-2026-004821',
    parcelCount: 2,
  },
};

export const Completed: Story = {
  args: {
    stop: { orderId: 'ord-4770', sequence: 5, eta: '13:55', completed: true },
    address: { line1: '8 Wolsey Close', town: 'Kingston upon Thames', postcode: 'KT2 7AB' },
    reference: 'FDL-2026-004770',
    parcelCount: 1,
  },
};

export const WithoutParcelCount: Story = {
  args: {
    stop: { orderId: 'ord-4902', sequence: 7, eta: '14:45', completed: false },
    address: { line1: 'Unit 3, Sopwith Way', town: 'Kingston upon Thames', postcode: 'KT2 5AU' },
    reference: 'FDL-2026-004902',
  },
};

export const RoundList: Story = {
  render: () => (
    <ol style={{ display: 'grid', gap: 'var(--s-3)', margin: 0, padding: 0, listStyle: 'none' }}>
      <StopCard
        as="li"
        stop={{ orderId: 'ord-4770', sequence: 5, eta: '13:55', completed: true }}
        address={{ line1: '8 Wolsey Close', town: 'Kingston upon Thames', postcode: 'KT2 7AB' }}
        reference="FDL-2026-004770"
        parcelCount={1}
      />
      <StopCard
        as="li"
        stop={{ orderId: 'ord-4821', sequence: 6, eta: '14:20', completed: false }}
        address={address}
        reference="FDL-2026-004821"
        parcelCount={2}
      />
      <StopCard
        as="li"
        stop={{ orderId: 'ord-4902', sequence: 7, eta: '14:45', completed: false }}
        address={{ line1: 'Unit 3, Sopwith Way', town: 'Kingston upon Thames', postcode: 'KT2 5AU' }}
        reference="FDL-2026-004902"
        parcelCount={4}
      />
    </ol>
  ),
};
