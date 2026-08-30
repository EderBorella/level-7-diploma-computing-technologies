import type { Meta, StoryObj } from '@storybook/react-vite';
import { Checkbox, Radio } from '../../atoms';
import { FormField } from './FormField';
import styles from './FormField.module.css';

const meta: Meta<typeof FormField> = {
  title: 'Molecules/FormField',
  component: FormField,
  parameters: {
    docs: {
      description: {
        component:
          'The wrapper every form control sits in. It shows the label, the hint and the error message, and joins them to the control so a screen reader reads the guidance out with the field instead of leaving it stranded beside it.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof FormField>;

export const Default: Story = {
  args: { id: 'collection-date', label: 'Collection date' },
  render: args => (
    <FormField {...args}>
      {aria => <input className={styles.control} type="date" {...aria} />}
    </FormField>
  ),
};

export const WithHint: Story = {
  args: {
    id: 'collection-window',
    label: 'Collection window',
    hint: 'Earliest the driver can be at the door.',
  },
  render: Default.render,
};

export const Required: Story = {
  args: { id: 'due-date', label: 'Due date', required: true },
  render: Default.render,
};

export const WithError: Story = {
  args: {
    id: 'due-date-invalid',
    label: 'Due date',
    hint: 'Deliveries are booked at least one working day ahead.',
    error: 'Enter a date on or after tomorrow.',
  },
  render: Default.render,
};

export const AsGroup: Story = {
  args: {
    id: 'recipient',
    label: 'Who took the parcel?',
    variant: 'group',
    hint: 'Pick the closest match. You can add a note afterwards.',
  },
  render: args => (
    <FormField {...args}>
      <Radio id="recipient-resident" name="recipient" label="Resident" defaultChecked />
      <Radio id="recipient-neighbour" name="recipient" label="Neighbour" />
      <Radio id="recipient-reception" name="recipient" label="Reception" />
      <Radio id="recipient-safe-place" name="recipient" label="Safe place" />
    </FormField>
  ),
};

export const GroupWithError: Story = {
  args: {
    id: 'confirmations',
    label: 'Before you close the round',
    variant: 'group',
    error: 'Confirm both items before finishing the round.',
  },
  render: args => (
    <FormField {...args}>
      <Checkbox id="confirm-parcels" label="All parcels are accounted for" />
      <Checkbox id="confirm-vehicle" label="Vehicle checked and locked" />
    </FormField>
  ),
};
