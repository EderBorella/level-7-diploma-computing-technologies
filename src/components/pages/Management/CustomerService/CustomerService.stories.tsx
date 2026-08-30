import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouter } from 'react-router-dom';
import { CustomerService } from './CustomerService';
import { StoreProvider } from '../../../../store/storeContext';

const description = [
  '**Purpose.** Complaints and repeat business over a period the reader chooses. A complaint is an exception raised against an order (whoever logged it, the customer felt it) and a repeat booking is one placed by a customer who booked with us more than once inside the same window. The donut breaks the complaints down by reason, and the table beneath names the customers behind them. Changing the period recounts every figure on the screen.',
  '',
  '**Links to.** Performance, Reports and Exception handling, each through the primary navigation in the app shell.',
  '**Linked from.** Performance, Reports and Exception handling, through the same navigation.',
  '',
  '**Click path.** `/management` → Customer service in the primary navigation. 1 click.',
].join('\n');

const meta: Meta<typeof CustomerService> = {
  title: 'Pages/Management/CustomerService',
  component: CustomerService,
  decorators: [
    Story => (
      <MemoryRouter initialEntries={['/management/service']}>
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
type Story = StoryObj<typeof CustomerService>;

/** The full working week, which is the period the screen opens on. */
export const Default: Story = {};
