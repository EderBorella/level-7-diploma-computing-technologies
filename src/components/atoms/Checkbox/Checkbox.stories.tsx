import type { Meta, StoryObj } from '@storybook/react-vite';
import { Checkbox } from './Checkbox';

const meta: Meta<typeof Checkbox> = {
  title: 'Atoms/Checkbox',
  component: Checkbox,
  parameters: {
    docs: {
      description: {
        component:
          'A single yes/no choice. The label is required and clickable, and the whole row is tall enough to tap without looking closely.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof Checkbox>;

export const Default: Story = {
  args: { id: 'signature-required', label: 'Signature required on delivery' },
};

export const Checked: Story = {
  args: { id: 'photo-captured', label: 'Photo captured at the door', defaultChecked: true },
};

export const WithHint: Story = {
  args: {
    id: 'leave-safe-place',
    label: 'Leave in a safe place',
    hint: 'Only where the customer has agreed to it in advance.',
  },
};

export const Disabled: Story = {
  args: {
    id: 'proof-locked',
    label: 'Proof of delivery captured',
    defaultChecked: true,
    disabled: true,
  },
};
