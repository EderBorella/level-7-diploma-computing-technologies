import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { StoreProvider } from '../../../../store/storeContext';
import { ReportIssue } from './ReportIssue';

/** A collected order on the demo customer's own account, so the guard passes. */
const ORDER_ID = 'ord-53';

const meta: Meta<typeof ReportIssue> = {
  title: 'Pages/Customer/ReportIssue',
  component: ReportIssue,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          "Raising a problem against a delivery, from the same shared reason list the driver's screens use, so a problem reported by a customer and one reported at the door are counted as the same thing. The customer sees only the three a customer can report first hand: a locked gate or a breakdown is the driver's to report. Choosing a reason is what sends the report, which is what keeps the task inside three clicks. Traces UR-17 / SR-16.",
      },
    },
  },
  decorators: [
    Story => (
      <StoreProvider>
        <MemoryRouter initialEntries={[`/customer/issue/${ORDER_ID}`]}>
          <Routes>
            <Route path="/customer/issue/:id" element={<Story />} />
          </Routes>
        </MemoryRouter>
      </StoreProvider>
    ),
  ],
};
export default meta;
type Story = StoryObj<typeof ReportIssue>;

export const Default: Story = {
  parameters: {
    docs: {
      description: {
        story: [
          '**Purpose.** Lets a customer tell the depot what has gone wrong with a delivery without typing anything: an optional note first, then one of the three reasons a customer can speak to, and choosing the reason raises the exception. An order belonging to another account is not found here at all, so a guessed address discloses nothing.',
          '',
          '**Links to.** Track Delivery (the breadcrumb, Cancel, and the "Back to your deliveries" action once the report is sent).',
          '**Linked from.** Track Delivery (the "Report a problem with …" action) and History (the "Report a problem" action on each row).',
          '',
          '**Click path.** /customer → Report a problem → the reason. 2 clicks for the delivery being tracked, 3 if another delivery is picked from the list first.',
        ].join('\n'),
      },
    },
  },
};
