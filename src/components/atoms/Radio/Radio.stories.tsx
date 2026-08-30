import type { Meta, StoryObj } from '@storybook/react-vite';
import { Radio } from './Radio';

const meta: Meta<typeof Radio> = {
  title: 'Atoms/Radio',
  component: Radio,
  parameters: {
    docs: {
      description: {
        component:
          'One option in a set of mutually exclusive choices, such as who took receipt of a parcel. Group them inside a fieldset with a legend so the question itself is announced.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof Radio>;

export const Default: Story = {
  args: { id: 'recipient-resident', name: 'recipient-kind', label: 'The resident', value: 'resident' },
};

export const Selected: Story = {
  args: {
    id: 'recipient-neighbour',
    name: 'recipient-kind-selected',
    label: 'A neighbour',
    value: 'neighbour',
    defaultChecked: true,
  },
};

export const WithHint: Story = {
  args: {
    id: 'recipient-safe-place',
    name: 'recipient-kind-hint',
    label: 'Left in a safe place',
    value: 'safe-place',
    hint: 'Record where you left it, so the depot can answer any query.',
  },
};

export const Group: Story = {
  parameters: {
    docs: { description: { story: 'The intended shape: a fieldset with a legend around the options.' } },
  },
  render: () => (
    <fieldset style={{ border: 'var(--box-border)', margin: 0, padding: 0 }}>
      <legend style={{ fontWeight: 'var(--fw-medium)', padding: 0 }}>Who took the parcel?</legend>
      <Radio id="who-resident" name="who" value="resident" label="The resident" defaultChecked />
      <Radio id="who-neighbour" name="who" value="neighbour" label="A neighbour" />
      <Radio id="who-reception" name="who" value="reception" label="A reception or post room" />
      <Radio id="who-safe" name="who" value="safe-place" label="Left in a safe place" />
    </fieldset>
  ),
};
