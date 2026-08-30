import type { Meta, StoryObj } from '@storybook/react-vite';
import { Divider } from './Divider';
import { Text } from '../Text/Text';

const meta: Meta<typeof Divider> = {
  title: 'Atoms/Divider',
  component: Divider,
  parameters: {
    docs: {
      description: {
        component:
          'A decorative rule that separates blocks of content. It is hidden from screen readers on purpose: the real structure is carried by headings and landmarks, so announcing a line as well would only add noise.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof Divider>;

export const Horizontal: Story = {
  render: args => (
    <div>
      <Text>Collection booked at the Reading depot.</Text>
      <Divider {...args} />
      <Text>Delivery due 29/08/2026, before 5pm.</Text>
    </div>
  ),
};

export const TightSpacing: Story = {
  args: { spacing: 'sm' },
  render: Horizontal.render,
};

export const Vertical: Story = {
  args: { orientation: 'vertical' },
  render: args => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--s-4)' }}>
      <Text as="span">14 delivered</Text>
      <Divider {...args} />
      <Text as="span">3 in transit</Text>
      <Divider {...args} />
      <Text as="span">1 failed</Text>
    </div>
  ),
};
