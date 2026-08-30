import type { Meta, StoryObj } from '@storybook/react-vite';
import { StatusPill } from './StatusPill';

const meta: Meta<typeof StatusPill> = {
  title: 'Atoms/StatusPill',
  component: StatusPill,
  parameters: {
    docs: {
      description: {
        component:
          'Shows where an order has got to. Every state carries its own word and its own glyph, never colour alone, so the five statuses stay apart on a greyscale screen, on a printout, or for a colour-blind reader.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof StatusPill>;

export const Booked: Story = { args: { status: 'booked' } };
export const Collected: Story = { args: { status: 'collected' } };
export const InTransit: Story = { args: { status: 'in-transit' } };
export const Delivered: Story = { args: { status: 'delivered' } };
export const Failed: Story = { args: { status: 'failed' } };

export const EveryStatus: Story = {
  parameters: {
    docs: { description: { story: 'All five side by side, to check they stay distinguishable.' } },
  },
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--s-3)' }}>
      <StatusPill status="booked" />
      <StatusPill status="collected" />
      <StatusPill status="in-transit" />
      <StatusPill status="delivered" />
      <StatusPill status="failed" />
    </div>
  ),
};
