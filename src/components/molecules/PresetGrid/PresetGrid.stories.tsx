import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import type { RecipientKind } from '../../../types/domain';
import { FormField } from '../FormField/FormField';
import { PresetGrid, type PresetOption } from './PresetGrid';

const recipientOptions: PresetOption<RecipientKind>[] = [
  { value: 'resident', label: 'Resident', icon: 'user' },
  { value: 'neighbour', label: 'Neighbour', icon: 'users' },
  { value: 'reception', label: 'Reception', icon: 'user' },
  { value: 'safe-place', label: 'Safe place', icon: 'pin' },
];

const exceptionOptions: PresetOption[] = [
  { value: 'access-blocked', label: 'Access blocked', icon: 'cross' },
  { value: 'recipient-absent', label: 'Nobody in', icon: 'clock' },
  { value: 'parcel-damaged', label: 'Parcel damaged', icon: 'parcel' },
  { value: 'address-wrong', label: 'Wrong address', icon: 'pin' },
  { value: 'refused', label: 'Refused', icon: 'alert' },
  { value: 'vehicle-issue', label: 'Vehicle problem', icon: 'van' },
];

const meta: Meta<typeof PresetGrid> = {
  title: 'Molecules/PresetGrid',
  component: PresetGrid,
  parameters: {
    docs: {
      description: {
        component:
          'The driver taps instead of typing. Each option is a large button carrying a picture and a word, so it can be hit one-handed at the door, and the same buttons are reachable with Tab in the order they appear for anyone using a keyboard or a switch.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof PresetGrid>;

function Demo({
  options,
  label,
  columns,
}: {
  options: PresetOption[];
  label: string;
  columns?: 1 | 2 | 3;
}) {
  const [value, setValue] = useState<string | undefined>();
  return (
    <PresetGrid label={label} options={options} value={value} onSelect={setValue} columns={columns} />
  );
}

export const Recipient: Story = {
  render: () => (
    <Demo label="Who took the parcel?" options={recipientOptions as PresetOption[]} columns={2} />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const neighbour = canvas.getByRole('button', { name: 'Neighbour' });
    await expect(neighbour).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(neighbour);
    await expect(neighbour).toHaveAttribute('aria-pressed', 'true');
  },
};

export const ExceptionReasons: Story = {
  render: () => <Demo label="Why could you not deliver?" options={exceptionOptions} columns={3} />,
};

export const Selected: Story = {
  args: {
    label: 'Who took the parcel?',
    options: recipientOptions as PresetOption[],
    value: 'safe-place',
    onSelect: () => {},
  },
};

export const WithDescriptions: Story = {
  args: {
    label: 'How did you leave it?',
    columns: 1,
    options: [
      {
        value: 'handed-over',
        label: 'Handed over',
        icon: 'tick',
        description: 'Given straight to the person at the door.',
      },
      {
        value: 'porch',
        label: 'Left in porch',
        icon: 'pin',
        description: 'Out of sight from the pavement.',
      },
    ],
    onSelect: () => {},
  },
};

export const WithDisabledOption: Story = {
  args: {
    label: 'Who took the parcel?',
    options: [
      ...(recipientOptions as PresetOption[]).slice(0, 3),
      { value: 'safe-place', label: 'Safe place', icon: 'pin', disabled: true },
    ],
    onSelect: () => {},
  },
};

export const InsideFormField: Story = {
  render: () => (
    <FormField
      id="pod-recipient"
      label="Who took the parcel?"
      variant="group"
      hint="Tap one. You can add a note afterwards."
    >
      <PresetGrid
        label="Who took the parcel?"
        hideLabel
        options={recipientOptions as PresetOption[]}
        onSelect={() => {}}
      />
    </FormField>
  ),
};
