import type { Meta, StoryObj } from '@storybook/react-vite';
import { buildSeed } from '../../../data/seed';
import { OrderForm } from './OrderForm';

const { customers, suppliers, orders } = buildSeed();

const meta: Meta<typeof OrderForm> = {
  title: 'Organisms/OrderForm',
  component: OrderForm,
  decorators: [
    Story => (
      <div style={{ maxInlineSize: '52rem' }}>
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          'One form for booking work and for amending it. Booking and amending ask for the same facts, so they are the same form, only the heading and the submit wording change.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof OrderForm>;

export const NewBooking: Story = {
  args: { mode: 'create', customers, suppliers, onSubmit: () => {}, onCancel: () => {} },
};

export const AmendExisting: Story = {
  args: {
    mode: 'amend',
    customers,
    suppliers,
    order: orders[0],
    onSubmit: () => {},
    onCancel: () => {},
  },
};
