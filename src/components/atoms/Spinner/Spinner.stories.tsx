import type { Meta, StoryObj } from '@storybook/react-vite';
import { Spinner } from './Spinner';

const meta: Meta<typeof Spinner> = {
  title: 'Atoms/Spinner',
  component: Spinner,
  parameters: {
    docs: {
      description: {
        component:
          'Shown while something is being fetched or saved. It pairs the dial with wording in a live status region, so a screen reader user is told what is happening rather than left in silence. Motion stops for anyone who has asked to reduce it.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof Spinner>;

export const Default: Story = {};
export const Small: Story = { args: { size: 'sm', label: 'Saving\u2026' } };
export const Large: Story = { args: { size: 'lg', label: 'Optimising the route\u2026' } };
export const SpecificWording: Story = { args: { label: 'Loading today\u2019s deliveries\u2026' } };
