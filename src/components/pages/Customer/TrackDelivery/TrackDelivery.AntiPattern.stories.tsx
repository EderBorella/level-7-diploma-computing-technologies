import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouter } from 'react-router-dom';
import { TrackDeliveryAntiPattern } from './TrackDelivery.AntiPattern';
import { StoreProvider } from '../../../../store/storeContext';

const description = [
  '> **This screen is deliberately wrong.** It is a teaching example kept beside the real tracking screen so the two can be compared directly. Nothing here should be copied.',
  '',
  '**Purpose.** The same delivery, on the same account, as `Pages/Customer/Track Delivery`. Only the design differs.',
  '',
  '**What it gets wrong**',
  '',
  '| Principle | The real screen | This one |',
  '| --- | --- | --- |',
  '| Mix of content types | A timeline, a map and text | Text only, no imagery at all |',
  '| Informative content | Plain English, "on its way, due today" | Raw field names and status codes |',
  '| Consistency across device and screen size | Reflows down to 390px | Fixed 720px; a phone scrolls sideways |',
  '| Interface clearly visible | The next action is a labelled button | A link the same colour as the prose, no underline |',
  '| Content prioritisation | The status answers the question first | Everything at one weight, buried in a paragraph |',
  '| Minimise data input | Nothing to read twice | The same record given twice, prose then dump |',
  '',
  '**Why it matters here.** This is the screen a customer opens to answer one question: where is my parcel. The real screen answers it in the first line with a timeline and a map. This one contains the same facts and answers nothing, because it is written for the database rather than for the person reading it.',
  '',
  '**Try it.** Narrow the viewport to a phone width on both. The real screen reflows; this one keeps its 720px and pushes the reader sideways.',
].join('\n');

const meta: Meta<typeof TrackDeliveryAntiPattern> = {
  title: 'Anti-patterns/Customer Tracking',
  component: TrackDeliveryAntiPattern,
  decorators: [
    Story => (
      <MemoryRouter initialEntries={['/customer']}>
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
type Story = StoryObj<typeof TrackDeliveryAntiPattern>;

/** The same delivery the real screen shows, rendered without any of the design. */
export const HowNotToDoIt: Story = {};
