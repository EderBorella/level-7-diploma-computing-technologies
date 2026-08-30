import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouter } from 'react-router-dom';
import { Breadcrumb } from './Breadcrumb';

const meta: Meta<typeof Breadcrumb> = {
  title: 'Molecules/Breadcrumb',
  component: Breadcrumb,
  decorators: [
    Story => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          'The trail back up to where you came from. The page you are already on sits at the end, marked as the current page rather than made into a link to itself.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof Breadcrumb>;

export const TwoLevels: Story = {
  args: {
    items: [
      { label: 'Orders', to: '/orders' },
      { label: 'FDL-2026-004821' },
    ],
  },
};

export const ThreeLevels: Story = {
  args: {
    items: [
      { label: 'Dashboard', to: '/' },
      { label: 'Rounds', to: '/routes' },
      { label: 'RTE-2026-0142' },
    ],
  },
};

export const DeepTrail: Story = {
  args: {
    items: [
      { label: 'Dashboard', to: '/' },
      { label: 'Rounds', to: '/routes' },
      { label: 'RTE-2026-0142', to: '/routes/RTE-2026-0142' },
      { label: 'Stop 6', to: '/routes/RTE-2026-0142/stops/6' },
      { label: 'Proof of delivery' },
    ],
  },
};
