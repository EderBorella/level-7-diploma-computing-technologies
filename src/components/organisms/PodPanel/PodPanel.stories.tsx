import type { Meta, StoryObj } from '@storybook/react-vite';
import { PodPanel } from './PodPanel';

const meta: Meta<typeof PodPanel> = {
  title: 'Organisms/PodPanel',
  component: PodPanel,
  decorators: [
    Story => (
      <div style={{ maxInlineSize: '24.5rem' }}>
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          'Proof of delivery captured without a keyboard. Who took the parcel is a set of preset buttons rather than a name field, and the signature is optional by design, signing is a drag, so confirming without one is an equal path rather than a grudging fallback.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof PodPanel>;

/**
 * The panel with its own confirm control. A recipient is already chosen, so
 * Confirm is live the moment the screen opens rather than after a tap that
 * exists only to satisfy the form.
 */
export const Default: Story = {
  args: { reference: 'FDL-2026-004833', onConfirm: () => {} },
};

export const WithCancel: Story = {
  args: { reference: 'FDL-2026-004833', onConfirm: () => {}, onCancel: () => {} },
};

/**
 * How the driver screen uses it. No confirm control is rendered here: the
 * proof is reported through `onChange`, and the caller puts Confirm in the
 * driver shell's bottom bar with every other screen's primary action.
 */
export const ConfirmedElsewhere: Story = {
  args: {
    reference: 'FDL-2026-004833',
    onChange: () => {},
  },
};
