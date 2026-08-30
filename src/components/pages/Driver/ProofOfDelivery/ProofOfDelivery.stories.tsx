import type { Meta, StoryObj } from '@storybook/react-vite';
import { demoRun, driverStoryFrame } from '../storyFrame';
import { ProofOfDelivery } from './ProofOfDelivery';

const description = `**Purpose.** Capturing who took the parcel, without a keyboard. The recipient comes from \`RECIPIENT_PRESETS\` as a grid of buttons, so UR-16 is met without a keyboard. The signature is optional by design (signing is a drag and WCAG 2.2 SC 2.5.7 does not allow an essential action to depend on one) and the photograph is mocked.

**Links to.** Today's run, by "Confirm delivery", which records the proof and settles the stop. Stop detail, by "Back to the stop".
**Linked from.** Stop detail, by "Delivered" on an open stop or "Amend proof" on a settled one.

**Click path.** \`/driver\` → stop card → "Delivered". 2 clicks to reach it; the third, "Confirm delivery", completes the drop.`;

const meta: Meta<typeof ProofOfDelivery> = {
  title: 'Pages/Driver/ProofOfDelivery',
  component: ProofOfDelivery,
  parameters: {
    layout: 'fullscreen',
    viewport: { defaultViewport: 'mobile1' },
    docs: { description: { component: description } },
  },
};
export default meta;
type Story = StoryObj<typeof ProofOfDelivery>;

/** Handing over at the door. "Resident" is pre-chosen and still changeable. */
export const AtTheDoor: Story = {
  decorators: [
    driverStoryFrame({ path: '/driver/pod/:id', at: `/driver/pod/${demoRun.openOrderId}` }),
  ],
};

/** Amending the proof already captured against a settled stop. */
export const AmendingASettledDrop: Story = {
  decorators: [
    driverStoryFrame({ path: '/driver/pod/:id', at: `/driver/pod/${demoRun.settledOrderId}` }),
  ],
};
