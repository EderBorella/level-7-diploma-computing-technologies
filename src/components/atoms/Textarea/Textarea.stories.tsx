import type { Meta, StoryObj } from '@storybook/react-vite';
import { Textarea } from './Textarea';

const meta: Meta<typeof Textarea> = {
  title: 'Atoms/Textarea',
  component: Textarea,
  parameters: {
    docs: {
      description: {
        component:
          'A multi-line field for the longer notes staff write by hand: delivery instructions, safe-place detail, and what actually happened when a drop failed.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof Textarea>;

export const Default: Story = {
  args: {
    id: 'delivery-notes',
    label: 'Delivery instructions',
    defaultValue: 'Side gate is unlocked until 6pm. Leave with the site office if nobody answers.',
  },
};

export const WithHint: Story = {
  args: {
    id: 'exception-detail',
    label: 'What happened?',
    hint: 'Enough detail for the depot to organise a redelivery.',
  },
};

export const WithError: Story = {
  args: {
    id: 'failure-reason',
    label: 'Reason for failure',
    error: 'Describe what stopped the delivery before you continue.',
    required: true,
  },
};
