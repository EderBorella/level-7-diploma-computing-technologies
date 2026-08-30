import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../../atoms';
import { EmptyState } from './EmptyState';

const meta: Meta<typeof EmptyState> = {
  title: 'Molecules/EmptyState',
  component: EmptyState,
  parameters: {
    docs: {
      description: {
        component:
          'What a list shows when there is nothing in it. A blank panel reads as a fault, so this always names what is missing, explains why, and offers the next step.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof EmptyState>;

export const NoOrders: Story = {
  args: {
    icon: 'parcel',
    title: 'No orders yet',
    description: 'Orders you book will appear here, newest first.',
    action: <Button icon="plus">Book a delivery</Button>,
  },
};

export const NoResults: Story = {
  args: {
    icon: 'search',
    title: 'No orders match that search',
    description: 'Check the reference, or clear the filters and try again.',
    action: <Button variant="secondary">Clear filters</Button>,
  },
};

export const NoExceptions: Story = {
  args: {
    icon: 'tick',
    title: 'Nothing outstanding',
    description: 'Every exception raised today has been resolved.',
  },
};

export const RoundFinished: Story = {
  args: {
    icon: 'van',
    title: 'Round complete',
    description: 'All 18 stops are done. Return the vehicle and sign off for the day.',
    action: <Button size="touch" icon="tick">Finish for the day</Button>,
  },
};
