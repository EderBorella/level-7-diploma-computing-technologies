import type { Meta, StoryObj } from '@storybook/react-vite';
import { driverStoryFrame } from '../storyFrame';
import { Profile } from './Profile';

const description = `**Purpose.** The driver's own screen rather than the round's: who they are, the vehicle and run against their name, hours driven against the nine hour daily limit, what the day amounts to, and the two things that belong to them rather than to the work, ringing the control room, and signing out.

It exists because the cab screens carry no navigation of their own. Every other driver screen is about the delivery in front of them, so there was nowhere to see their own details and no way to leave the session at all.

**Links to.** Today's run, by "Back to the run".
**Linked from.** Today's run, by the "Profile" action in the bottom bar.

**Click path.** \`/driver\` → Profile, 1 tap.

**Note.** The call is a confirmation rather than a \`tel:\` link. Nothing in this prototype places a real call, and a control that looked like it would is worse than one that says it will not.`;

const meta: Meta<typeof Profile> = {
  title: 'Pages/Driver/Profile',
  component: Profile,
  parameters: {
    layout: 'fullscreen',
    viewport: { defaultViewport: 'mobile1' },
    docs: { description: { component: description } },
  },
};
export default meta;
type Story = StoryObj<typeof Profile>;

/** The demo driver part way through the day. */
export const Default: Story = {
  decorators: [driverStoryFrame({ path: '/driver/profile', at: '/driver/profile' })],
};
