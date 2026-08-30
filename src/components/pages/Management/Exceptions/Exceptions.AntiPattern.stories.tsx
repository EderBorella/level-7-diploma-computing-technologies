import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouter } from 'react-router-dom';
import { ExceptionsAntiPattern } from './Exceptions.AntiPattern';
import { StoreProvider } from '../../../../store/storeContext';

const description = [
  '> **This screen is deliberately wrong.** It is a teaching example kept beside the real exception queue so the two can be compared directly. Nothing here should be copied.',
  '',
  '**Purpose.** The same twenty exceptions, from the same store, as `Pages/Management/Exceptions`. Only the design differs.',
  '',
  '**What it gets wrong**',
  '',
  '| Principle | The real screen | This one |',
  '| --- | --- | --- |',
  '| Large amounts of text | A scannable list, one exception per row | One justified paragraph of all twenty |',
  '| No user interaction | Filter by reason, sort, resolve in three clicks | Read-only; nothing can be acted on |',
  '| Informative content | The open count leads the screen | The counts are buried mid-sentence |',
  '| Appropriate colours | Colour, wording and shape all carry status | Colour alone separates open from settled |',
  '| Easy to navigate | Headed, sortable table with a caption | A grid with no header row |',
  '| Legible content | Relative type at 4.5:1 or better | 12px fixed, grey on white |',
  '',
  '**Why it matters here.** Colour as the sole indicator is the clearest failure to point at: a manager with a colour vision deficiency cannot tell the open exceptions from the settled ones, and neither can anyone who prints the screen. It is also the failure that looks perfectly fine to the person who built it.',
  '',
  '**Try it.** Compare how long it takes to answer "how many are still open?" on each screen. The real one puts the number in a tile; this one requires reading every sentence.',
].join('\n');

const meta: Meta<typeof ExceptionsAntiPattern> = {
  title: 'Anti-patterns/Management Exceptions',
  component: ExceptionsAntiPattern,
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
    // Axe is expected to complain. That is the point of the example.
    a11y: { test: 'off' },
  },
};
export default meta;
type Story = StoryObj<typeof ExceptionsAntiPattern>;

/** The same queue the real screen shows, rendered without any of the design. */
export const HowNotToDoIt: Story = {};
