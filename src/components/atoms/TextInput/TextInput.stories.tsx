import type { Meta, StoryObj } from '@storybook/react-vite';
import { TextInput } from './TextInput';

const meta: Meta<typeof TextInput> = {
  title: 'Atoms/TextInput',
  component: TextInput,
  parameters: {
    docs: {
      description: {
        component:
          'A single-line text field. The label is required and always visible, because a placeholder disappears the moment somebody starts typing and leaves them with no idea what the box was for.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof TextInput>;

export const Default: Story = {
  args: { id: 'recipient-name', label: 'Recipient name', defaultValue: 'Amara Okafor' },
};

export const WithHint: Story = {
  args: {
    id: 'delivery-postcode',
    label: 'Delivery postcode',
    hint: 'UK postcode, for example RG1 8LS.',
    defaultValue: 'RG1 8LS',
  },
};

export const RequiredField: Story = {
  args: { id: 'collection-town', label: 'Collection town', required: true, defaultValue: 'Reading' },
};

export const WithError: Story = {
  args: {
    id: 'contact-phone',
    label: 'Contact telephone',
    error: 'Enter a telephone number so the driver can ring ahead.',
    defaultValue: '',
  },
};

export const Disabled: Story = {
  args: { id: 'order-reference', label: 'Order reference', disabled: true, defaultValue: 'FDL-2026-004821' },
};
