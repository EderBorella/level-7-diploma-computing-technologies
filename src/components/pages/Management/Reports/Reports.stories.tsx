import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouter } from 'react-router-dom';
import { Reports } from './Reports';
import { StoreProvider } from '../../../../store/storeContext';

const description = [
  '**Purpose.** The exports management would expect to pull, each one sized from the records actually behind it. Downloading is deliberately inert: this is a prototype for reviewing the interface, not a reporting engine. The notice above the table says so, every button repeats it to a screen reader, and pressing one confirms in words that no file was produced.',
  '',
  '**Links to.** Performance, Customer service and Exception handling, each through the primary navigation in the app shell.',
  '**Linked from.** Performance, Customer service and Exception handling, through the same navigation.',
  '',
  '**Click path.** `/management` → Reports in the primary navigation. 1 click, or 2 to press a Download CSV button and read the notice it produces.',
].join('\n');

const meta: Meta<typeof Reports> = {
  title: 'Pages/Management/Reports',
  component: Reports,
  decorators: [
    Story => (
      <MemoryRouter initialEntries={['/management/reports']}>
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
type Story = StoryObj<typeof Reports>;

/** The list of reports, with the prototype notice above it. */
export const Default: Story = {};
