import type { Meta, StoryObj } from '@storybook/react-vite';
import { Text } from './Text';

const meta: Meta<typeof Text> = {
  title: 'Atoms/Text',
  component: Text,
  parameters: {
    docs: {
      description: {
        component:
          'Body copy. It keeps every paragraph, caption and hint on the same short list of sizes, weights and tones, so the interface does not drift into a dozen near-identical text styles.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof Text>;

export const Body: Story = {
  args: { children: 'The parcel was collected from the Reading depot this morning.' },
};

export const Muted: Story = {
  args: { tone: 'muted', size: 'sm', children: 'Last updated 28/08/2026 at 09:14.' },
};

export const Emphasis: Story = {
  args: { as: 'span', weight: 'bold', children: 'Due today' },
};

export const Small: Story = {
  args: { size: 'xs', tone: 'muted', children: 'Signed for by a neighbour at number 14.' },
};

export const Large: Story = {
  args: { size: 'lg', children: 'Three deliveries remain on this route.' },
};

export const Monospace: Story = {
  args: { as: 'span', mono: true, children: 'FDL-2026-004821' },
};
