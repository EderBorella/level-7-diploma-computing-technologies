import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from './Button';

const meta: Meta<typeof Button> = {
  title: 'Atoms/Button',
  component: Button,
  parameters: {
    docs: {
      description: {
        component:
          'The action control used everywhere in the prototype. It always shows a text label, and the touch size meets the 48px minimum drivers need when tapping one-handed.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof Button>;

export const Primary: Story = { args: { variant: 'primary', children: 'Create booking' } };
export const Secondary: Story = { args: { variant: 'secondary', children: 'Cancel' } };
export const Quiet: Story = { args: { variant: 'quiet', children: 'Amend details' } };
export const Danger: Story = { args: { variant: 'danger', children: 'Mark as failed' } };
export const WithIcon: Story = { args: { variant: 'primary', icon: 'plus', children: 'New booking' } };
export const TouchSize: Story = {
  args: { size: 'touch', variant: 'primary', icon: 'tick', children: 'Delivered' },
};
export const FullWidth: Story = {
  args: { variant: 'secondary', fullWidth: true, children: 'Organise a redelivery' },
};
export const Disabled: Story = { args: { variant: 'primary', children: 'Delivered', disabled: true } };
