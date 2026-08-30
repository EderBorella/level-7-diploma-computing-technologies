import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouter } from 'react-router-dom';
import { TodaysRunAntiPattern } from './TodaysRun.AntiPattern';
import { StoreProvider } from '../../../../store/storeContext';

const description = [
  '> **This screen is deliberately wrong.** It is a teaching example kept beside the real run sheet so the two can be compared directly. Nothing here should be copied.',
  '',
  '**Purpose.** The same run, from the same store, as `Pages/Driver/Todays Run`, so the only thing that differs between the two is the design. Open them side by side.',
  '',
  '**What it gets wrong**',
  '',
  '| Principle | The real run sheet | This one |',
  '| --- | --- | --- |',
  '| Legible content | Relative type scale, 4.5:1 or better | 11px fixed, grey at about 2.1:1 |',
  '| Use of icons | Every action carries an icon and a label | No icons at all |',
  '| Touchscreen functions | 48px minimum tap targets | 22px, three crowded together |',
  '| Content prioritisation | The next stop leads; status is a coloured pill | One flat list, nothing emphasised |',
  '| Zoom and user control | Scales with the browser font setting | Fixed px ignores it entirely |',
  '| Interface clearly visible | Colour and shape both carry status | A grey word among grey words |',
  '| Provide user control | Focus is always visible | `outline: none` removes it |',
  '',
  '**Why it matters here.** This is the screen a driver reads at the kerbside, often in daylight and often one-handed. The accessibility duty under the Equality Act 2010 and the display-screen guidance both bear on it, and the three-tap rule the real screen holds to is unreachable when the targets are this small.',
  '',
  '**Try it.** Raise the browser font size to 200% on both screens. The real one reflows; this one does not move, which is the failure the fixed px scale causes.',
].join('\n');

const meta: Meta<typeof TodaysRunAntiPattern> = {
  title: 'Anti-patterns/Driver Run',
  component: TodaysRunAntiPattern,
  decorators: [
    Story => (
      <MemoryRouter initialEntries={['/driver']}>
        <StoreProvider>
          <Story />
        </StoreProvider>
      </MemoryRouter>
    ),
  ],
  parameters: {
    docs: { description: { component: description } },
    // The point of this story is that axe finds things. Failing the build on
    // them would mean the example could not exist at all.
    a11y: { test: 'off' },
  },
};
export default meta;
type Story = StoryObj<typeof TodaysRunAntiPattern>;

/** The same run the real screen shows, rendered without any of the design. */
export const HowNotToDoIt: Story = {};
