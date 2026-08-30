import type { Meta, StoryObj } from '@storybook/react-vite';
import { driverStoryFrame } from '../storyFrame';
import { TodaysRun } from './TodaysRun';

const description = `**Purpose.** The driver's landing screen: the run they are on, how many drops are left, and every stop in the order it is to be driven. Nothing here is typed: each stop is one large card sized to be pressed one-handed at the kerbside.

**Links to.** Stop detail, by tapping a stop card or the "Next stop" action. Report a problem, by the "Report a problem" action. The in-motion summary, by "Start run" or the header's vehicle toggle.
**Linked from.** The login screen, by signing in as Driver. Every other driver screen, by the "Run sheet" action, and automatically after a delivery or a problem is saved.

**Click path.** \`/driver\` is where signing in as Driver lands, 0 clicks.`;

const meta: Meta<typeof TodaysRun> = {
  title: 'Pages/Driver/TodaysRun',
  component: TodaysRun,
  parameters: {
    layout: 'fullscreen',
    viewport: { defaultViewport: 'mobile1' },
    docs: { description: { component: description } },
  },
};
export default meta;
type Story = StoryObj<typeof TodaysRun>;

/** The run part way through the day, three drops settled and one still open. */
export const PartWayThrough: Story = {
  decorators: [driverStoryFrame({ path: '/driver', at: '/driver' })],
};

/**
 * The same screen with the vehicle moving. `DriverShell` replaces the run
 * sheet with the summary and withdraws the action bar, so the only control
 * left is the call to the control room.
 */
export const VehicleInMotion: Story = {
  decorators: [driverStoryFrame({ path: '/driver', at: '/driver', motion: 'in-motion' })],
};
