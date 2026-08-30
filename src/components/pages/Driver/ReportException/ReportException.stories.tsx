import type { Meta, StoryObj } from '@storybook/react-vite';
import { demoRun, driverStoryFrame } from '../storyFrame';
import { ReportException } from './ReportException';

const description = `**Purpose.** Recording why a delivery could not be completed. The six reasons come from the shared list in \`reference.ts\` ("Nobody in", "Cannot access" and the rest) so the driver, the office and the management exception queue all count the same words. The driver is offered every one of them, being the only person at the door; the customer's screen is narrowed to the three a customer can report first hand. There is no free-text note: a driver at a locked gate cannot type, and a preset the reporting can count is worth more than a sentence nobody reads.

**Links to.** Today's run, by "Save the problem", which raises the exception, marks the order failed and takes the stop off the run sheet. Stop detail, by "Back to the stop".
**Linked from.** Stop detail, by "Problem". Today's run, by the "Report a problem" action, which opens it against the next stop.

**Click path.** \`/driver\` → stop card → "Problem". 2 clicks, or 1 straight from the run sheet's "Report a problem".`;

const meta: Meta<typeof ReportException> = {
  title: 'Pages/Driver/ReportException',
  component: ReportException,
  parameters: {
    layout: 'fullscreen',
    viewport: { defaultViewport: 'mobile1' },
    docs: { description: { component: description } },
  },
};
export default meta;
type Story = StoryObj<typeof ReportException>;

/** Nothing chosen yet. "Save the problem" stays disabled until a reason is picked. */
export const ChoosingAReason: Story = {
  decorators: [
    driverStoryFrame({
      path: '/driver/exception/:id',
      at: `/driver/exception/${demoRun.openOrderId}`,
    }),
  ],
};

/** A stale link. The screen explains itself rather than going blank. */
export const StopNotOnThisRun: Story = {
  decorators: [
    driverStoryFrame({ path: '/driver/exception/:id', at: '/driver/exception/ord-not-on-this-run' }),
  ],
};
