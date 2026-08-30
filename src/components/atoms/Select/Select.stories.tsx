import type { Meta, StoryObj } from '@storybook/react-vite';
import { Select } from './Select';

const drivers = [
  { value: 'DRV-01', label: 'Priya Nair' },
  { value: 'DRV-02', label: 'Tom Whitfield' },
  { value: 'DRV-03', label: 'Grace Adeyemi' },
  { value: 'DRV-04', label: 'Callum Reid (off shift)', disabled: true },
];

const meta: Meta<typeof Select> = {
  title: 'Atoms/Select',
  component: Select,
  parameters: {
    docs: {
      description: {
        component:
          'A native dropdown for picking one option from a known list, such as assigning a driver to a route. Native is deliberate: it behaves properly with a keyboard and on a phone.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof Select>;

export const Default: Story = {
  args: { id: 'assign-driver', label: 'Assign driver', options: drivers, defaultValue: 'DRV-02' },
};

export const WithPlaceholder: Story = {
  args: {
    id: 'assign-driver-empty',
    label: 'Assign driver',
    options: drivers,
    placeholder: 'Choose a driver',
    defaultValue: '',
  },
};

export const WithHint: Story = {
  args: {
    id: 'exception-reason',
    label: 'Reason',
    hint: 'The depot uses this to decide whether to organise a redelivery.',
    options: [
      { value: 'access-blocked', label: 'Access blocked' },
      { value: 'recipient-absent', label: 'Recipient absent' },
      { value: 'parcel-damaged', label: 'Parcel damaged' },
      { value: 'address-wrong', label: 'Address wrong' },
      { value: 'refused', label: 'Refused' },
      { value: 'vehicle-issue', label: 'Vehicle issue' },
    ],
    defaultValue: 'recipient-absent',
  },
};

export const WithError: Story = {
  args: {
    id: 'assign-driver-error',
    label: 'Assign driver',
    options: drivers,
    placeholder: 'Choose a driver',
    defaultValue: '',
    required: true,
    error: 'Choose a driver before releasing the route.',
  },
};

export const Disabled: Story = {
  args: { id: 'assign-driver-locked', label: 'Assign driver', options: drivers, defaultValue: 'DRV-01', disabled: true },
};
