import type { Meta, StoryObj } from '@storybook/react-vite';
import { buildSeed } from '../../../data/seed';
import { ConsignmentForm } from './ConsignmentForm';

const { suppliers } = buildSeed();

const meta: Meta<typeof ConsignmentForm> = {
  title: 'Organisms/ConsignmentForm',
  component: ConsignmentForm,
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
          'A supplier booking a bulk collection. The collection address is shown rather than asked for, because it is the account address and retyping it is how the wrong one ends up on a run sheet.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof ConsignmentForm>;

export const Default: Story = {
  args: { supplier: suppliers[0], onSubmit: () => {}, onCancel: () => {} },
};

export const DifferentAccount: Story = {
  args: { supplier: suppliers[3], onSubmit: () => {} },
};
