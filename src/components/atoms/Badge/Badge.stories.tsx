import type { Meta, StoryObj } from '@storybook/react-vite';
import { Badge } from './Badge';

const meta: Meta<typeof Badge> = {
  title: 'Atoms/Badge',
  component: Badge,
  parameters: {
    docs: {
      description: {
        component:
          'A small chip for counts and short labels, such as the number of open exceptions on a route. The tone tints it, but the wording always carries the meaning so it still reads in greyscale.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof Badge>;

export const Neutral: Story = { args: { children: '12 orders' } };
export const Info: Story = { args: { tone: 'info', children: 'On route' } };
export const Success: Story = { args: { tone: 'success', children: 'Signed for' } };
export const Warning: Story = { args: { tone: 'warning', children: 'Due today' } };
export const Danger: Story = { args: { tone: 'danger', children: '3 exceptions' } };
export const WithIcon: Story = { args: { tone: 'warning', icon: 'clock', children: 'Running late' } };
