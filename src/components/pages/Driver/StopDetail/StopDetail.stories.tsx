import type { Meta, StoryObj } from '@storybook/react-vite';
import { demoRun, driverStoryFrame } from '../storyFrame';
import { StopDetail } from './StopDetail';

const description = `**Purpose.** One stop, open on the screen while the driver is parked outside it. The address is the largest thing on the page because it is what gets checked against a door number, and beneath it sit the close-up map, the parcels to hand over and the three things a driver does at a door.

**Links to.** Proof of delivery, by "Delivered", or by "Amend proof" when the drop is already settled. Report a problem, by "Problem". The in-motion summary, by "Start leg". Today's run, by the header's run reference and the run sheet action.
**Linked from.** Today's run, by tapping a stop card or the "Next stop" action.

**Click path.** \`/driver\` → tap the stop card. 1 click.`;

const meta: Meta<typeof StopDetail> = {
  title: 'Pages/Driver/StopDetail',
  component: StopDetail,
  parameters: {
    layout: 'fullscreen',
    viewport: { defaultViewport: 'mobile1' },
    docs: { description: { component: description } },
  },
};
export default meta;
type Story = StoryObj<typeof StopDetail>;

/** A stop still to be worked. The primary action offers "Delivered". */
export const OpenStop: Story = {
  decorators: [
    driverStoryFrame({ path: '/driver/stop/:id', at: `/driver/stop/${demoRun.openOrderId}` }),
  ],
};

/** A stop already settled. The same control now amends the proof captured. */
export const SettledStop: Story = {
  decorators: [
    driverStoryFrame({ path: '/driver/stop/:id', at: `/driver/stop/${demoRun.settledOrderId}` }),
  ],
};

/** A stale link. The screen explains itself rather than going blank. */
export const StopNotOnThisRun: Story = {
  decorators: [driverStoryFrame({ path: '/driver/stop/:id', at: '/driver/stop/ord-not-on-this-run' })],
};
