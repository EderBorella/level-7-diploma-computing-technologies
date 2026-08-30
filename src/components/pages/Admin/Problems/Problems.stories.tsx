import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouter } from 'react-router-dom';
import { Problems } from './Problems';
import { StoreProvider } from '../../../../store/storeContext';

const description = [
  '**Purpose.** Everything reported against a delivery, in front of the administrator (UR-17 / SR-16). A driver\'s exception was reaching the store and appearing on the management queue, which is a different role with different screens, so the office could see that a delivery had failed without ever seeing why.',
  '',
  '**Read-only, deliberately.** Settling an exception belongs to management, whose screen already does it and counts it. Letting two roles close the same record would make the figures on both screens arguable. What the administrator needs is to know, and to be one click from the booking it happened to.',
  '',
  '**Links to.** The booking, by the reference in any row.',
  '**Linked from.** Every administrator screen, through Problems in the primary navigation.',
  '',
  '**Click path.** `/admin` → Problems in the navigation → the reference. 2 clicks to the booking behind a failure.',
].join('\n');

const meta: Meta<typeof Problems> = {
  title: 'Pages/Admin/Problems',
  component: Problems,
  decorators: [
    Story => (
      <MemoryRouter initialEntries={['/admin/problems']}>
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
type Story = StoryObj<typeof Problems>;

/** The nine the seed leaves open on the reference date. */
export const StillOpen: Story = {};
