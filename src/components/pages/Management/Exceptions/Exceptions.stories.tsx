import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouter } from 'react-router-dom';
import { Exceptions } from './Exceptions';
import { StoreProvider } from '../../../../store/storeContext';

const description = [
  '**Purpose.** The queue of everything reported against an order, filterable by reason and by whether it is already settled. Resolving an entry asks for confirmation first, because closing an exception by a stray tap would quietly lose the record of a failure, and then dispatches `resolve-exception` so the counts here and on every other management screen move with it.',
  '',
  '**Links to.** Performance, Customer service and Reports, each through the primary navigation in the app shell.',
  '**Linked from.** Performance, Customer service and Reports, through the same navigation.',
  '',
  '**Click path.** `/management` → Exceptions in the primary navigation → Resolve on the entry → Resolve in the confirmation. 3 clicks to settle an exception.',
].join('\n');

const meta: Meta<typeof Exceptions> = {
  title: 'Pages/Management/Exceptions',
  component: Exceptions,
  decorators: [
    Story => (
      <MemoryRouter initialEntries={['/management/exceptions']}>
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
type Story = StoryObj<typeof Exceptions>;

/** The nine exceptions the seed leaves open on the reference date. */
export const Default: Story = {};
