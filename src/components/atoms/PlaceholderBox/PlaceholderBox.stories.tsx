import type { Meta, StoryObj } from '@storybook/react-vite';
import { PlaceholderBox } from './PlaceholderBox';

const meta: Meta<typeof PlaceholderBox> = {
  title: 'Atoms/PlaceholderBox',
  component: PlaceholderBox,
  parameters: {
    docs: {
      description: {
        component:
          'Stands in for imagery the prototype does not carry: delivery photographs, signature captures, map tiles. The crossed box is deliberately obvious, so nobody reviewing the prototype mistakes a placeholder for a broken image.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof PlaceholderBox>;

export const DeliveryPhoto: Story = { args: { label: 'Delivery photograph' } };
export const Signature: Story = { args: { label: 'Recipient signature', size: 'sm' } };
export const MapTile: Story = { args: { label: 'Route map', size: 'lg' } };
export const Square: Story = {
  args: { label: 'Parcel photograph', size: 'square' },
  render: args => (
    <div style={{ inlineSize: 'var(--s-8)' }}>
      <PlaceholderBox {...args} />
    </div>
  ),
};
