import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouter } from 'react-router-dom';
import { Performance } from './Performance';
import { StoreProvider } from '../../../../store/storeContext';

const description = [
  '**Purpose.** The management landing screen: how the operation is running today and over the week behind it. Four headline figures (on-time rate, failed-delivery rate, deliveries completed and drivers out) then the two questions they raise: who is carrying the work, and whether the week is coping with the volume coming in. Every figure is counted from the store as the page renders, and both charts repeat their figures as a real table.',
  '',
  '**Links to.** Customer service, Reports and Exception handling, each through the primary navigation in the app shell.',
  '**Linked from.** The sign-in screen, which lands a management user here, and every other management screen through the primary navigation.',
  '',
  '**Click path.** Sign in as Management and you land here, 0 clicks from `/management`, and 1 click back to it from any other management screen.',
].join('\n');

const meta: Meta<typeof Performance> = {
  title: 'Pages/Management/Performance',
  component: Performance,
  decorators: [
    Story => (
      <MemoryRouter initialEntries={['/management']}>
        <StoreProvider>
          <Story />
        </StoreProvider>
      </MemoryRouter>
    ),
  ],
  parameters: {
    docs: { description: { component: description } },
  },
};
export default meta;
type Story = StoryObj<typeof Performance>;

/** The screen as management first sees it, on the seeded reference date. */
export const Default: Story = {};
