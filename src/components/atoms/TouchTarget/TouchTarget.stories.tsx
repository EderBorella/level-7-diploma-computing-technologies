import type { Meta, StoryObj } from '@storybook/react-vite';
import { TouchTarget } from './TouchTarget';
import { Button } from '../Button/Button';

const meta: Meta<typeof TouchTarget> = {
  title: 'Atoms/TouchTarget',
  component: TouchTarget,
  parameters: {
    docs: {
      description: {
        component:
          'A wrapper that guarantees a tappable area of at least 48px in both directions. Drivers use the handheld screens one-handed, in poor light and in a hurry, so a small control gets padded out rather than made harder to hit.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof TouchTarget>;

export const AroundASmallControl: Story = {
  render: args => (
    <TouchTarget {...args}>
      <Button variant="quiet" icon="cross">
        Dismiss
      </Button>
    </TouchTarget>
  ),
};

export const Comfortable: Story = {
  args: { size: 'comfortable' },
  render: AroundASmallControl.render,
};

export const FullWidth: Story = {
  args: { block: true, size: 'comfortable' },
  render: args => (
    <TouchTarget {...args}>
      <Button variant="primary" size="touch" icon="tick" fullWidth>
        Mark as delivered
      </Button>
    </TouchTarget>
  ),
};
